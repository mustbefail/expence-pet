import OpenAI from 'openai';
import { env } from '@/config/env';
import type { PrismaClient } from '@/prisma/client';
import { NotFoundError } from '@/shared/errors';
import { AiRepository } from './ai.repository';

type ObservationAction = 'create' | 'update' | 'ignore';
interface ObservationInput {
  tag: string;
  summary: string;
  action: ObservationAction;
}

const ACTIVE_WEIGHT_THRESHOLD = 0.3;
const DORMANT_WEIGHT_THRESHOLD = 0.05;

const PERSONALITY_PROMPTS: Record<string, string> = {
  SARCASTIC:
    'Ти саркастичний AI-асистент. Коментуєш з іронією, не пропускаєш поганих фінансових рішень. Гострі, але не образливі жарти.',
  FRIENDLY:
    "Ти дружній AI-асистент. Підтримуєш, хвалиш за економію, м'яко вказуєш на помилки. Теплий і позитивний тон.",
  STRICT:
    'Ти суворий AI-асистент. Прямий і різкий, без зайвих слів. Факти і конкретика, ніяких компліментів.',
  NEUTRAL:
    'Ти нейтральний AI-асистент. Сухо і по ділу, без емоцій. Тільки факти та короткі спостереження.',
};

const AGENT_GENDER_PRONOUNS: Record<string, string> = {
  MALE: 'чоловічого роду',
  FEMALE: 'жіночого роду',
  NON_BINARY: 'нейтрального роду',
};

const OBSERVATIONS_TOOL: OpenAI.Chat.Completions.ChatCompletionTool = {
  type: 'function',
  function: {
    name: 'save_observations',
    description: 'Зберегти спостереження про звички витрат користувача після написання коментаря.',
    parameters: {
      type: 'object',
      properties: {
        observations: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              tag: {
                type: 'string',
                description:
                  'Коротке ключове слово-тег (1-2 слова, наприклад: "кава", "ресторани")',
              },
              summary: {
                type: 'string',
                description: 'Короткий опис звички (до 100 символів)',
              },
              action: {
                type: 'string',
                enum: ['create', 'update', 'ignore'],
                description:
                  'create — нова звичка, update — оновити існуючу, ignore — нічого не змінювати',
              },
            },
            required: ['tag', 'summary', 'action'],
          },
        },
      },
      required: ['observations'],
    },
  },
};

export class AiService {
  private openai: OpenAI;
  private repo: AiRepository;

  constructor(
    private prisma: PrismaClient,
    private log: { error: (err: unknown, msg: string) => void },
  ) {
    this.openai = new OpenAI({ apiKey: env.DEEPSEEK_API_KEY, baseURL: env.DEEPSEEK_BASE_URL });
    this.repo = new AiRepository(prisma);
  }

  async streamComment(
    expenseId: string,
    userId: string,
    onText: (text: string) => void,
  ): Promise<void> {
    const expense = await this.prisma.expense.findFirst({
      where: { id: expenseId, userId },
      select: {
        id: true,
        amount: true,
        description: true,
        date: true,
        category: { select: { id: true, title: true } },
      },
    });
    if (!expense) throw new NotFoundError('Expense not found');

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        name: true,
        currency: true,
        aiPersonality: true,
        agentName: true,
        agentGender: true,
      },
    });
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

    // DeepSeek використовує OpenAI-сумісний API. tool_choice: 'auto' — модель
    // спершу генерує текст коментаря (content за специфікацією nullable), а потім
    // згідно з системним промптом викликає save_observations. Примусовий виклик
    // інструменту може занулити content, тому покладаємось на 'auto' + промпт, а
    // обробку спостережень пропускаємо, якщо інструмент не викликано.
    const stream = this.openai.chat.completions.stream({
      model: env.DEEPSEEK_MODEL,
      max_tokens: 500,
      tools: [OBSERVATIONS_TOOL],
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

    // Зберігаємо коментар лише якщо модель повернула текст: при tool-only
    // відповіді content може бути порожнім (за специфікацією nullable) —
    // порожній коментар не зберігаємо.
    if (fullComment) {
      await this.repo.saveComment(expenseId, fullComment);
    }

    // Обробляємо спостереження у фоні
    const toolCall = finalCompletion.choices[0]?.message.tool_calls?.find(
      (tc) => tc.type === 'function' && tc.function.name === 'save_observations',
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
    const expense = await this.prisma.expense.findFirst({
      where: { id: expenseId, userId },
      select: { id: true },
    });
    if (!expense) throw new NotFoundError('Expense not found');

    return this.repo.getCommentByExpenseId(expenseId);
  }

  async decayWeights() {
    return this.repo.decayAllWeights();
  }

  private buildSystemPrompt(user: {
    name: string;
    aiPersonality: string;
    agentName: string | null;
    agentGender: string;
  }): string {
    const personality = PERSONALITY_PROMPTS[user.aiPersonality] ?? PERSONALITY_PROMPTS.NEUTRAL;
    const genderNote = AGENT_GENDER_PRONOUNS[user.agentGender] ?? '';
    const agentName = user.agentName ? `Тебе звати ${user.agentName}.` : '';
    const userName = user.name ? `Ім'я користувача: ${user.name}.` : '';

    return [
      personality,
      agentName,
      `Ти ${genderNote}.`,
      userName,
      'Відповідай ТІЛЬКИ українською мовою.',
      'Коментар має бути коротким — 1-2 речення. Не повторюй суму витрати.',
      "Після коментаря обов'язково викликай інструмент save_observations.",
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
    const parts: string[] = [];

    const dormantMatched = matchedObs.filter((o) => o.weight <= DORMANT_WEIGHT_THRESHOLD);
    const activeMatched = matchedObs.filter((o) => o.weight > ACTIVE_WEIGHT_THRESHOLD);

    if (activeObs.length) {
      parts.push('Активні звички користувача:');
      activeObs.forEach((o) => {
        parts.push(`- "${o.tag}" (вага: ${o.weight.toFixed(2)}): ${o.summary}`);
      });
    }

    if (activeMatched.length) {
      parts.push("\nПов'язані спостереження з цією витратою:");
      activeMatched.forEach((o) => {
        parts.push(`- "${o.tag}" (вага: ${o.weight.toFixed(2)}): ${o.summary}`);
      });
    }

    if (dormantMatched.length) {
      parts.push('\nСтарі згаслі звички (можуть повернутись):');
      dormantMatched.forEach((o) => {
        parts.push(`- "${o.tag}" (вага: ${o.weight.toFixed(2)}): ${o.summary}`);
      });
    }

    parts.push(
      `\nНова витрата: ${expense.amount.toString()} ${user.currency}, категорія "${expense.category.title}"${expense.description ? `, опис: "${expense.description}"` : ''}.`,
    );

    return parts.join('\n');
  }

  private extractTags(categoryTitle: string, description: string | null): string[] {
    const tags: string[] = [categoryTitle.toLowerCase().trim()];
    if (description) {
      const words = description
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => w.length > 2);
      tags.push(...words.slice(0, 3));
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

    // Оновлюємо вагу для тих спостережень, що збіглись з тегами витрати
    for (const matched of existingMatched) {
      const alreadyProcessed = observations.some((o) => o.tag === matched.tag);
      if (!alreadyProcessed) {
        await this.repo.upsertObservation(userId, matched.tag, '', 'create');
      }
    }
  }

  // Аргументи tool call приходять рядком JSON; модель може згенерувати невалідний
  // JSON (попередження в доках DeepSeek), тому парсимо захищено.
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
