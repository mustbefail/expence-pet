import type { AgentConfig } from '@expense-pet/shared';
import type { PetGender, PetOutfit, PetState } from './components/pet';

type Background = NonNullable<AgentConfig['agentBackground']>;

export const BACKGROUND_STYLES: Record<Background, string> = {
  MEADOW: 'linear-gradient(135deg, #a8e063 0%, #56ab2f 100%)',
  CITY_NIGHT: 'linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)',
  SPACE: 'linear-gradient(135deg, #0d0221 0%, #2c0654 50%, #16003b 100%)',
  COZY_ROOM: 'linear-gradient(135deg, #f5c98a 0%, #e0956e 100%)',
  BEACH: 'linear-gradient(135deg, #f7e9c0 0%, #72d6e0 100%)',
};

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
