import type { AgentConfig } from '@expense-pet/shared';
import type { PetGender, PetOutfit, PetState } from './components/pet';

type Personality = AgentConfig['aiPersonality'];
type Gender = AgentConfig['agentGender'];
type Outfit = AgentConfig['agentOutfit'];

export const PERSONALITY_LABELS: Record<Personality, string> = {
  SARCASTIC: 'Саркастичний',
  FRIENDLY: 'Дружній',
  STRICT: 'Суворий',
  NEUTRAL: 'Нейтральний',
  BITTER: 'Їдка',
  UNHINGED: 'Без цензури (18+)',
};

export const GENDER_LABELS: Record<Gender, string> = {
  MALE: 'Чоловічий',
  FEMALE: 'Жіночий',
  NON_BINARY: 'Нейтральний',
};

export const OUTFIT_LABELS: Record<Outfit, string> = {
  DEFAULT: 'Стандарт',
  CASUAL: 'Кежуал',
  FORMAL: 'Формальний',
  SPORTY: 'Спортивний',
  FUTURISTIC: 'Футуризм',
  VINTAGE: 'Вінтаж',
};

export const GENDER_TO_PET: Record<Gender, PetGender> = {
  MALE: 'male',
  FEMALE: 'female',
  NON_BINARY: 'neutral',
};

export const OUTFIT_TO_PET: Record<Outfit, PetOutfit> = {
  DEFAULT: 'default',
  CASUAL: 'casual',
  FORMAL: 'formal',
  SPORTY: 'sporty',
  FUTURISTIC: 'futuristic',
  VINTAGE: 'vintage',
};

export const PREVIEW_STATE: PetState = 'happy';
