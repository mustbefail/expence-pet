import type { ReactNode } from 'react';
import type { PetGender, PetOutfit, PetSize, PetState } from './pet.types';
import { PetFace } from './pet-face';
import { PetGenderAccent } from './pet-gender-accent';
import { PetOutfitOverlay } from './pet-outfit';

const SIZE_MAP: Record<'sm' | 'md' | 'lg' | 'full', string> = {
  sm: '96px',
  md: '160px',
  lg: '240px',
  full: '100%',
};

const TAIL_BY_STATE: Record<PetState, ReactNode> = {
  sleeping: (
    <path
      d="M 180 218 Q 200 200 190 180 Q 178 178 178 200"
      stroke="var(--cat-body, #6B5BFF)"
      strokeWidth="14"
      fill="none"
      strokeLinecap="round"
    />
  ),
  happy: (
    <path
      d="M 180 220 Q 210 200 205 175 Q 198 170 195 185"
      stroke="var(--cat-body, #6B5BFF)"
      strokeWidth="14"
      fill="none"
      strokeLinecap="round"
    />
  ),
  neutral: (
    <path
      d="M 180 220 Q 210 200 205 175 Q 198 170 195 185"
      stroke="var(--cat-body, #6B5BFF)"
      strokeWidth="14"
      fill="none"
      strokeLinecap="round"
    />
  ),
  grumpy: (
    <path
      d="M 180 220 Q 210 200 205 175 Q 198 170 195 185"
      stroke="var(--cat-body, #6B5BFF)"
      strokeWidth="14"
      fill="none"
      strokeLinecap="round"
    />
  ),
};

type Props = {
  state: PetState;
  outfit?: PetOutfit;
  gender?: PetGender;
  size?: PetSize;
  className?: string;
  animated?: boolean;
};

export const PetCat = ({
  state,
  outfit = 'default',
  gender = 'neutral',
  size = 'full',
  className,
  animated = true,
}: Props) => {
  const resolvedSize = typeof size === 'number' ? `${size}px` : SIZE_MAP[size];
  const animClass = animated ? 'pet-svg breath' : 'pet-svg';
  const combinedClass = [animClass, className].filter(Boolean).join(' ');

  return (
    <svg
      viewBox="0 0 220 260"
      className={combinedClass}
      style={{ width: resolvedSize }}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`Кіт у стані ${state}, outfit: ${outfit}, gender: ${gender}`}
    >
      <defs>
        <radialGradient id="bodyGrad" cx="40%" cy="30%" r="80%">
          <stop offset="0%" stopColor="var(--cat-body-light, #9588FF)" />
          <stop offset="100%" stopColor="var(--cat-body, #6B5BFF)" />
        </radialGradient>
        <linearGradient id="bellyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Body shadow */}
      <ellipse
        cx="110"
        cy="210"
        rx="80"
        ry="42"
        fill="var(--cat-body-dark, #5847f5)"
        opacity="0.92"
      />

      {/* Tail */}
      {TAIL_BY_STATE[state]}

      {/* Ears */}
      <path d="M 50 95 L 38 50 L 80 75 Z" fill="var(--cat-body, #6B5BFF)" />
      <path d="M 170 95 L 182 50 L 140 75 Z" fill="var(--cat-body, #6B5BFF)" />
      {/* Inner ear */}
      <path d="M 58 85 L 50 60 L 73 75 Z" fill="var(--cat-inner, #FFDFE0)" opacity="0.85" />
      <path d="M 162 85 L 170 60 L 147 75 Z" fill="var(--cat-inner, #FFDFE0)" opacity="0.85" />

      {/* Head */}
      <ellipse cx="110" cy="125" rx="68" ry="60" fill="url(#bodyGrad)" />
      {/* Head highlight */}
      <ellipse cx="92" cy="100" rx="40" ry="22" fill="#FFFFFF" opacity="0.18" />

      {/* Outfit overlay */}
      <PetOutfitOverlay outfit={outfit} />

      {/* Gender accent */}
      <PetGenderAccent gender={gender} />

      {/* Face */}
      <PetFace state={state} />

      {/* Whiskers */}
      <g stroke="#1A1A22" strokeWidth="1.5" strokeLinecap="round" opacity="0.5">
        <line x1="50" y1="130" x2="72" y2="132" />
        <line x1="50" y1="138" x2="72" y2="138" />
        <line x1="170" y1="130" x2="148" y2="132" />
        <line x1="170" y1="138" x2="148" y2="138" />
      </g>
    </svg>
  );
};
