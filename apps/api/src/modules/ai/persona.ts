import { aiMessagesUkr } from './aiMessagesUkr';

type PersonaUser = {
  name: string;
  aiPersonality: string;
  agentName: string | null;
  agentGender: string;
};

export function buildPersonaPrompt(user: PersonaUser): string {
  const { personalityPrompts, genderPronouns, systemPrompt } = aiMessagesUkr;
  const personality = personalityPrompts[user.aiPersonality] ?? personalityPrompts.NEUTRAL;
  const genderNote = genderPronouns[user.agentGender] ?? '';

  return [
    personality,
    user.agentName ? systemPrompt.agentName(user.agentName) : '',
    systemPrompt.gender(genderNote),
    user.name ? systemPrompt.userName(user.name) : '',
    systemPrompt.onlyUkrainian,
  ]
    .filter(Boolean)
    .join(' ');
}

export function buildCommentSystemPrompt(user: PersonaUser): string {
  const { systemPrompt } = aiMessagesUkr;
  return [buildPersonaPrompt(user), systemPrompt.briefComment, systemPrompt.mustCallTool].join(' ');
}
