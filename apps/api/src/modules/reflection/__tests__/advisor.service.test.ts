import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NotFoundError } from '@/shared/errors';
import type { AdviceRepository } from '../advice.repository';
import { AdvisorService } from '../advisor.service';

vi.mock('@/config/env', () => ({
  env: {
    DEEPSEEK_API_KEY: 'x',
    DEEPSEEK_BASE_URL: 'https://x',
    DEEPSEEK_MODEL: 'x',
    DEEPSEEK_ADVISOR_MODEL: 'x',
  },
}));

const mockCreate = vi.hoisted(() => vi.fn());

vi.mock('openai', () => ({
  default: class {
    chat = { completions: { create: mockCreate } };
  },
}));

const mockFindUsableCategory = vi.fn();
const mockFindUserPersona = vi.fn();
const mockCreateAdvice = vi.fn();
const mockFindAdviceOwned = vi.fn();
const mockFindOwnedExpense = vi.fn();
const mockUpdateOutcome = vi.fn();
const mockListByUser = vi.fn();
const mockWithheldSum = vi.fn();

const mockRepository = {
  findUsableCategory: mockFindUsableCategory,
  findUserPersona: mockFindUserPersona,
  createAdvice: mockCreateAdvice,
  findAdviceOwned: mockFindAdviceOwned,
  findOwnedExpense: mockFindOwnedExpense,
  updateOutcome: mockUpdateOutcome,
  listByUser: mockListByUser,
  withheldSum: mockWithheldSum,
} as unknown as AdviceRepository;

const mockLog = { error: vi.fn() };

const mockUser = {
  name: 'Тест',
  currency: 'UAH',
  aiPersonality: 'NEUTRAL',
  agentName: null,
  agentGender: 'MALE',
};

const mockCategory = { id: 1, title: 'Кава' };

describe('AdvisorService.getAdvice', () => {
  let service: AdvisorService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new AdvisorService(mockRepository, mockLog);
    mockFindUsableCategory.mockResolvedValue(mockCategory);
    mockFindUserPersona.mockResolvedValue(mockUser);
  });

  it('happy path: content JSON → returns id, adviceText, verdict OK', async () => {
    mockCreate.mockResolvedValue({
      choices: [
        { message: { content: JSON.stringify({ adviceText: 'Хороша покупка.', verdict: 'OK' }) } },
      ],
    });
    mockCreateAdvice.mockResolvedValue({
      id: 'advice-1',
      amount: '50',
      categoryId: 1,
      description: null,
      adviceText: 'Хороша покупка.',
      verdict: 'OK',
      outcome: 'PENDING',
      createdAt: new Date(),
      resolvedAt: null,
    });

    const result = await service.getAdvice('user-1', { amount: 50, categoryId: 1 });

    expect(result).toEqual({ id: 'advice-1', adviceText: 'Хороша покупка.', verdict: 'OK' });
    expect(mockCreateAdvice).toHaveBeenCalledWith(
      'user-1',
      expect.objectContaining({ verdict: 'OK', adviceText: 'Хороша покупка.' }),
    );
  });

  it('fallback: prose content with no JSON → verdict CAUTION, non-empty fallback adviceText, log.error called, still saves', async () => {
    mockCreate.mockResolvedValue({
      choices: [{ message: { content: 'Це просто текст без JSON.' } }],
    });
    mockCreateAdvice.mockResolvedValue({
      id: 'advice-2',
      amount: '50',
      categoryId: 1,
      description: null,
      adviceText: 'Не вдалося оцінити покупку. Радимо подумати двічі перед витратою.',
      verdict: 'CAUTION',
      outcome: 'PENDING',
      createdAt: new Date(),
      resolvedAt: null,
    });

    const result = await service.getAdvice('user-1', { amount: 50, categoryId: 1 });

    expect(result.verdict).toBe('CAUTION');
    expect(result.adviceText.length).toBeGreaterThan(0);
    expect(mockCreateAdvice).toHaveBeenCalledWith(
      'user-1',
      expect.objectContaining({ verdict: 'CAUTION' }),
    );
    expect(mockLog.error).toHaveBeenCalled();
  });

  it('fenced JSON: ```json {...} ``` stripped and parsed correctly → verdict OK', async () => {
    const fenced = '```json\n{"adviceText": "Розумна витрата.", "verdict": "OK"}\n```';
    mockCreate.mockResolvedValue({
      choices: [{ message: { content: fenced } }],
    });
    mockCreateAdvice.mockResolvedValue({
      id: 'advice-3',
      amount: '50',
      categoryId: 1,
      description: null,
      adviceText: 'Розумна витрата.',
      verdict: 'OK',
      outcome: 'PENDING',
      createdAt: new Date(),
      resolvedAt: null,
    });

    const result = await service.getAdvice('user-1', { amount: 50, categoryId: 1 });

    expect(result.verdict).toBe('OK');
    expect(result.adviceText).toBe('Розумна витрата.');
    expect(mockLog.error).not.toHaveBeenCalled();
  });

  it('invalid verdict field: verdict "MAYBE" → fallback CAUTION', async () => {
    mockCreate.mockResolvedValue({
      choices: [
        { message: { content: JSON.stringify({ adviceText: 'Порада.', verdict: 'MAYBE' }) } },
      ],
    });
    mockCreateAdvice.mockResolvedValue({
      id: 'advice-4',
      amount: '50',
      categoryId: 1,
      description: null,
      adviceText: 'Не вдалося оцінити покупку. Радимо подумати двічі перед витратою.',
      verdict: 'CAUTION',
      outcome: 'PENDING',
      createdAt: new Date(),
      resolvedAt: null,
    });

    const result = await service.getAdvice('user-1', { amount: 50, categoryId: 1 });

    expect(result.verdict).toBe('CAUTION');
    expect(mockLog.error).toHaveBeenCalled();
  });

  it('category guard: findUsableCategory returns null → NotFoundError, create NOT called', async () => {
    mockFindUsableCategory.mockResolvedValue(null);

    await expect(
      service.getAdvice('user-1', { amount: 50, categoryId: 99 }),
    ).rejects.toBeInstanceOf(NotFoundError);
    expect(mockCreate).not.toHaveBeenCalled();
    expect(mockCreateAdvice).not.toHaveBeenCalled();
  });
});

describe('AdvisorService.resolveOutcome', () => {
  let service: AdvisorService;

  const mockAdvice = {
    id: 'advice-1',
    userId: 'user-1',
    amount: '100',
    categoryId: 1,
    description: null,
    adviceText: 'Текст.',
    verdict: 'OK',
    outcome: 'PENDING',
    createdAt: new Date(),
    resolvedAt: null,
    linkedExpenseId: null,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    service = new AdvisorService(mockRepository, mockLog);
  });

  it('owned advice + valid linkedExpense → updateOutcome called with resolvedAt Date and linkedExpenseId', async () => {
    mockFindAdviceOwned.mockResolvedValue(mockAdvice);
    mockFindOwnedExpense.mockResolvedValue({ id: 'expense-1' });
    mockUpdateOutcome.mockResolvedValue({
      ...mockAdvice,
      outcome: 'BOUGHT',
      linkedExpenseId: 'expense-1',
      resolvedAt: new Date(),
    });

    await service.resolveOutcome('user-1', 'advice-1', {
      outcome: 'BOUGHT',
      linkedExpenseId: 'expense-1',
    });

    expect(mockUpdateOutcome).toHaveBeenCalledWith(
      'advice-1',
      expect.objectContaining({
        outcome: 'BOUGHT',
        linkedExpenseId: 'expense-1',
        resolvedAt: expect.any(Date),
      }),
    );
  });

  it('owned advice + linkedExpenseId not owned → NotFoundError', async () => {
    mockFindAdviceOwned.mockResolvedValue(mockAdvice);
    mockFindOwnedExpense.mockResolvedValue(null);

    await expect(
      service.resolveOutcome('user-1', 'advice-1', {
        outcome: 'BOUGHT',
        linkedExpenseId: 'expense-x',
      }),
    ).rejects.toBeInstanceOf(NotFoundError);
    expect(mockUpdateOutcome).not.toHaveBeenCalled();
  });

  it('advice not owned → NotFoundError', async () => {
    mockFindAdviceOwned.mockResolvedValue(null);

    await expect(
      service.resolveOutcome('user-1', 'advice-x', { outcome: 'WITHHELD' }),
    ).rejects.toBeInstanceOf(NotFoundError);
    expect(mockUpdateOutcome).not.toHaveBeenCalled();
  });

  it('anti-gaming boundary: resolving outcome calls ONLY repository.updateOutcome — no other mutating repo method invoked', async () => {
    // This test pins that PurchaseAdvice resolution never touches User.points, expenses, or
    // other mutable domain state. Behavioral points-isolation will be verified once the points
    // engine exists; here we assert at the repository call level.
    mockFindAdviceOwned.mockResolvedValue(mockAdvice);
    mockUpdateOutcome.mockResolvedValue({
      ...mockAdvice,
      outcome: 'WITHHELD',
      resolvedAt: new Date(),
    });

    await service.resolveOutcome('user-1', 'advice-1', { outcome: 'WITHHELD' });

    expect(mockUpdateOutcome).toHaveBeenCalledTimes(1);
    expect(mockCreateAdvice).not.toHaveBeenCalled();
    expect(mockFindUserPersona).not.toHaveBeenCalled();
    expect(mockListByUser).not.toHaveBeenCalled();
    expect(mockWithheldSum).not.toHaveBeenCalled();
  });
});

describe('AdvisorService.listAdvice', () => {
  let service: AdvisorService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new AdvisorService(mockRepository, mockLog);
  });

  it('withheldSum returns a numeric-like value → withheldTotal formatted to 2 decimals', async () => {
    mockListByUser.mockResolvedValue([]);
    mockWithheldSum.mockResolvedValue('12.5');

    const result = await service.listAdvice('user-1');

    expect(result.withheldTotal).toBe('12.50');
  });

  it('withheldSum returns null → withheldTotal is 0.00', async () => {
    mockListByUser.mockResolvedValue([]);
    mockWithheldSum.mockResolvedValue(null);

    const result = await service.listAdvice('user-1');

    expect(result.withheldTotal).toBe('0.00');
  });
});
