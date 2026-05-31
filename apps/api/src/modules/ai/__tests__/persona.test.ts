import { describe, expect, it } from 'vitest';
import { aiMessagesUkr } from '../aiMessagesUkr';
import { buildCommentSystemPrompt, buildPersonaPrompt } from '../persona';

const fixtureWithAll = {
  name: 'Іван',
  aiPersonality: 'SARCASTIC',
  agentName: 'Мурчик',
  agentGender: 'MALE',
};

const fixtureMinimal = {
  name: '',
  aiPersonality: 'NEUTRAL',
  agentName: null,
  agentGender: 'MALE',
};

describe('buildCommentSystemPrompt', () => {
  it('equals an explicit expected string literal built from aiMessagesUkr parts', () => {
    const { personalityPrompts, genderPronouns, systemPrompt } = aiMessagesUkr;
    const expected = [
      personalityPrompts.SARCASTIC,
      systemPrompt.agentName('Мурчик'),
      systemPrompt.gender(genderPronouns.MALE),
      systemPrompt.userName('Іван'),
      systemPrompt.onlyUkrainian,
      systemPrompt.briefComment,
      systemPrompt.mustCallTool,
    ]
      .filter(Boolean)
      .join(' ');

    expect(buildCommentSystemPrompt(fixtureWithAll)).toBe(expected);
  });

  it('contains the save_observations / mustCallTool text', () => {
    const result = buildCommentSystemPrompt(fixtureWithAll);
    expect(result).toContain('save_observations');
    expect(result).toContain(aiMessagesUkr.systemPrompt.mustCallTool);
  });
});

describe('buildPersonaPrompt', () => {
  it('does not contain save_observations', () => {
    expect(buildPersonaPrompt(fixtureWithAll)).not.toContain('save_observations');
  });

  it('does not contain mustCallTool text', () => {
    expect(buildPersonaPrompt(fixtureWithAll)).not.toContain(
      aiMessagesUkr.systemPrompt.mustCallTool,
    );
  });

  it('does not contain briefComment text', () => {
    expect(buildPersonaPrompt(fixtureWithAll)).not.toContain(
      aiMessagesUkr.systemPrompt.briefComment,
    );
  });

  it('omits agentName and userName when they are null / empty', () => {
    const result = buildPersonaPrompt(fixtureMinimal);
    expect(result).not.toContain('Тебе звати');
    expect(result).not.toContain("Ім'я користувача");
  });
});
