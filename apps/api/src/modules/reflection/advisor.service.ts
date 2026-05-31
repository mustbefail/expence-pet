import type { AdviceOutcome } from '@expense-pet/shared';
import OpenAI from 'openai';
import { env } from '@/config/env';
import { aiMessagesUkr } from '@/modules/ai/aiMessagesUkr';
import { buildPersonaPrompt } from '@/modules/ai/persona';
import { Prisma } from '@/prisma/client';
import { NotFoundError } from '@/shared/errors';
import type { AdviceRepository } from './advice.repository';
import { MAX_ADVICE_TOKENS } from './advisor.constants';

const VALID_VERDICTS = new Set(['CAUTION', 'OK']);

export class AdvisorService {
  private openai: OpenAI;

  constructor(
    private repository: AdviceRepository,
    private log: { error: (obj: unknown, msg: string) => void },
  ) {
    this.openai = new OpenAI({ apiKey: env.DEEPSEEK_API_KEY, baseURL: env.DEEPSEEK_BASE_URL });
  }

  private parseAdvice(content: string): { adviceText: string; verdict: 'CAUTION' | 'OK' } {
    const stripped = content
      .trim()
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    const parsed = JSON.parse(stripped) as { adviceText?: string; verdict?: string };
    const adviceText = parsed.adviceText;
    const verdict = parsed.verdict;
    if (!adviceText || adviceText.length === 0) throw new Error('adviceText empty');
    if (!verdict || !VALID_VERDICTS.has(verdict)) throw new Error(`invalid verdict: ${verdict}`);
    return { adviceText, verdict: verdict as 'CAUTION' | 'OK' };
  }

  async getAdvice(
    userId: string,
    input: { amount: number; categoryId: number; description?: string },
  ) {
    const category = await this.repository.findUsableCategory(userId, input.categoryId);
    if (!category) throw new NotFoundError('Category not found');

    const user = await this.repository.findUserPersona(userId);
    if (!user) throw new NotFoundError('User not found');

    const systemPrompt = [buildPersonaPrompt(user), aiMessagesUkr.advisor.instructions].join(' ');
    const userMessage = aiMessagesUkr.advisor.userMessage(
      String(input.amount),
      user.currency,
      category.title,
      input.description,
    );

    const completion = await this.openai.chat.completions.create({
      model: env.DEEPSEEK_ADVISOR_MODEL,
      max_tokens: MAX_ADVICE_TOKENS,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
    });

    let adviceText: string = aiMessagesUkr.advisor.fallbackAdvice;
    let verdict: 'CAUTION' | 'OK' = 'CAUTION';

    try {
      const result = this.parseAdvice(completion.choices[0]?.message.content ?? '');
      adviceText = result.adviceText;
      verdict = result.verdict;
    } catch (err) {
      this.log.error(err, 'Failed to parse advisor JSON response');
    }

    const advice = await this.repository.createAdvice(userId, {
      amount: input.amount,
      categoryId: input.categoryId,
      description: input.description ?? null,
      adviceText,
      verdict,
    });

    return { id: advice.id, adviceText, verdict };
  }

  async resolveOutcome(
    userId: string,
    adviceId: string,
    input: { outcome: AdviceOutcome; linkedExpenseId?: string },
  ) {
    const advice = await this.repository.findAdviceOwned(userId, adviceId);
    if (!advice) throw new NotFoundError('Advice not found');

    if (input.linkedExpenseId) {
      const expense = await this.repository.findOwnedExpense(userId, input.linkedExpenseId);
      if (!expense) throw new NotFoundError('Linked expense not found');
    }

    return this.repository.updateOutcome(adviceId, {
      outcome: input.outcome,
      linkedExpenseId: input.linkedExpenseId ?? null,
      resolvedAt: new Date(),
    });
  }

  async listAdvice(userId: string) {
    const advices = await this.repository.listByUser(userId);
    const sum = await this.repository.withheldSum(userId);
    return {
      advices,
      withheldTotal: new Prisma.Decimal(sum ?? 0).toFixed(2),
    };
  }
}
