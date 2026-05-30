import OpenAI from 'openai';
import { env } from '@/config/env';
import { NotFoundError } from '@/shared/errors';
import {
  ACTIVE_WEIGHT_THRESHOLD,
  DORMANT_WEIGHT_THRESHOLD,
  MAX_COMMENT_TOKENS,
  MAX_DESCRIPTION_TAGS,
  MIN_TAG_WORD_LENGTH,
  SAVE_OBSERVATIONS_TOOL,
  SAVE_OBSERVATIONS_TOOL_NAME,
} from './ai.constants';
import type { AiRepository } from './ai.repository';
import { aiMessagesUkr } from './aiMessagesUkr';

type ObservationAction = 'create' | 'update' | 'ignore';
interface ObservationInput {
  tag: string;
  summary: string;
  action: ObservationAction;
}

export class AiService {
  private openai: OpenAI;

  constructor(
    private repo: AiRepository,
    private log: { error: (err: unknown, msg: string) => void },
  ) {
    this.openai = new OpenAI({ apiKey: env.DEEPSEEK_API_KEY, baseURL: env.DEEPSEEK_BASE_URL });
  }

  async streamComment(
    expenseId: string,
    userId: string,
    onText: (text: string) => void,
  ): Promise<void> {
    const expense = await this.repo.findExpenseForComment(expenseId, userId);
    if (!expense) throw new NotFoundError('Expense not found');

    const user = await this.repo.findUserForComment(userId);
    if (!user) throw new NotFoundError('User not found');

    const tags = this.extractTags(expense.category.title, expense.description);
    const matchedObservations = await this.repo.findObservationsByTags(userId, tags);
    const activeObservations = await this.repo.getActiveObservations(userId);

    const systemPrompt = this.buildSystemPrompt(user);
    const userMessage = this.buildUserMessage(
      expense,
      user,
      matchedObservations,
      activeObservations,
    );

    const stream = this.openai.chat.completions.stream({
      model: env.DEEPSEEK_MODEL,
      max_tokens: MAX_COMMENT_TOKENS,
      tools: [SAVE_OBSERVATIONS_TOOL],
      tool_choice: 'auto',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
    });

    let fullComment = '';

    stream.on('content', (delta) => {
      fullComment += delta;
      onText(delta);
    });

    const finalCompletion = await stream.finalChatCompletion();

    if (fullComment) {
      await this.repo.saveComment(expenseId, fullComment);
    }

    const toolCall = finalCompletion.choices[0]?.message.tool_calls?.find(
      (tc) => tc.type === 'function' && tc.function.name === SAVE_OBSERVATIONS_TOOL_NAME,
    );
    if (toolCall?.type === 'function') {
      const observations = this.parseObservations(toolCall.function.arguments);
      if (observations) {
        this.processObservations(userId, observations, matchedObservations).catch((err) =>
          this.log.error(err, 'Failed to process AI observations'),
        );
      }
    }
  }

  async getComment(expenseId: string, userId: string) {
    const expense = await this.repo.findExpenseOwnership(expenseId, userId);
    if (!expense) throw new NotFoundError('Expense not found');

    return this.repo.getCommentByExpenseId(expenseId);
  }

  async decayWeights() {
    return this.repo.decayAllWeights();
  }

  async getAllObservations(userId: string) {
    return this.repo.getAllObservations(userId);
  }

  private buildSystemPrompt(user: {
    name: string;
    aiPersonality: string;
    agentName: string | null;
    agentGender: string;
  }): string {
    const { personalityPrompts, genderPronouns, systemPrompt } = aiMessagesUkr;
    const personality = personalityPrompts[user.aiPersonality] ?? personalityPrompts.NEUTRAL;
    const genderNote = genderPronouns[user.agentGender] ?? '';

    return [
      personality,
      user.agentName ? systemPrompt.agentName(user.agentName) : '',
      systemPrompt.gender(genderNote),
      user.name ? systemPrompt.userName(user.name) : '',
      systemPrompt.onlyUkrainian,
      systemPrompt.briefComment,
      systemPrompt.mustCallTool,
    ]
      .filter(Boolean)
      .join(' ');
  }

  private buildUserMessage(
    expense: {
      amount: { toString(): string };
      description: string | null;
      date: Date;
      category: { title: string };
    },
    user: { currency: string },
    matchedObs: Array<{ tag: string; summary: string; weight: number }>,
    activeObs: Array<{ tag: string; summary: string; weight: number }>,
  ): string {
    const { userMessage } = aiMessagesUkr;
    const parts: string[] = [];

    const dormantMatched = matchedObs.filter((o) => o.weight <= DORMANT_WEIGHT_THRESHOLD);
    const activeMatched = matchedObs.filter((o) => o.weight > ACTIVE_WEIGHT_THRESHOLD);

    if (activeObs.length) {
      parts.push(userMessage.activeHabits);
      activeObs.forEach((o) => {
        parts.push(userMessage.observationLine(o.tag, o.weight, o.summary));
      });
    }

    if (activeMatched.length) {
      parts.push(`\n${userMessage.relatedObservations}`);
      activeMatched.forEach((o) => {
        parts.push(userMessage.observationLine(o.tag, o.weight, o.summary));
      });
    }

    if (dormantMatched.length) {
      parts.push(`\n${userMessage.dormantHabits}`);
      dormantMatched.forEach((o) => {
        parts.push(userMessage.observationLine(o.tag, o.weight, o.summary));
      });
    }

    parts.push(
      `\n${userMessage.newExpense(
        expense.amount.toString(),
        user.currency,
        expense.category.title,
        expense.description,
      )}`,
    );

    return parts.join('\n');
  }

  private extractTags(categoryTitle: string, description: string | null): string[] {
    const tags: string[] = [categoryTitle.toLowerCase().trim()];
    if (description) {
      const words = description
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => w.length > MIN_TAG_WORD_LENGTH);
      tags.push(...words.slice(0, MAX_DESCRIPTION_TAGS));
    }
    return [...new Set(tags)];
  }

  private async processObservations(
    userId: string,
    observations: ObservationInput[],
    existingMatched: Array<{ tag: string }>,
  ) {
    const existingTags = new Set(existingMatched.map((o) => o.tag));

    for (const obs of observations) {
      if (obs.action === 'ignore') continue;

      const action = existingTags.has(obs.tag) ? 'update' : obs.action;
      await this.repo.upsertObservation(userId, obs.tag, obs.summary, action);
    }

    for (const matched of existingMatched) {
      const alreadyProcessed = observations.some((o) => o.tag === matched.tag);
      if (!alreadyProcessed) {
        await this.repo.upsertObservation(userId, matched.tag, '', 'create');
      }
    }
  }

  private parseObservations(rawArguments: string): ObservationInput[] | null {
    try {
      const parsed = JSON.parse(rawArguments) as { observations?: ObservationInput[] };
      return Array.isArray(parsed.observations) ? parsed.observations : null;
    } catch (err) {
      this.log.error(err, 'Failed to parse AI tool arguments');
      return null;
    }
  }
}
