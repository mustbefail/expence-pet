import type { ReactNode } from 'react';
import type { PetGender } from './pet.types';

const GENDER_ACCENT_BY_KEY: Record<PetGender, ReactNode> = {
  female: (
    <g transform="translate(150, 50)">
      <path d="M 0 0 L 14 -8 L 14 8 Z" fill="#FF6B9F" />
      <path d="M 0 0 L -14 -8 L -14 8 Z" fill="#FF6B9F" />
      <circle cx="0" cy="0" r="3" fill="#D946EF" />
    </g>
  ),
  male: null,
  neutral: null,
};

export const PetGenderAccent = ({ gender }: { gender: PetGender }) => GENDER_ACCENT_BY_KEY[gender];
