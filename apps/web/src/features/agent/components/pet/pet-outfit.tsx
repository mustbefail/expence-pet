import type { ReactNode } from 'react';
import type { PetOutfit } from './pet.types';

const OUTFIT_BY_KEY: Record<PetOutfit, ReactNode> = {
  default: (
    <path
      d="M 60 195 Q 110 215 160 195 L 165 230 Q 110 245 55 230 Z"
      fill="var(--cat-body-dark, #5847f5)"
    />
  ),
  casual: <path d="M 60 195 Q 110 215 160 195 L 165 230 Q 110 245 55 230 Z" fill="#FBBF24" />,
  formal: (
    <g>
      <path d="M 60 195 Q 110 215 160 195 L 165 230 Q 110 245 55 230 Z" fill="#1A1A22" />
      <path d="M 95 188 L 110 195 L 95 202 Z" fill="#EF4444" />
      <path d="M 125 188 L 110 195 L 125 202 Z" fill="#EF4444" />
      <rect x="106" y="190" width="8" height="10" rx="2" fill="#B91C1C" />
    </g>
  ),
  sporty: (
    <g>
      <path d="M 60 195 Q 110 215 160 195 L 165 230 Q 110 245 55 230 Z" fill="#22C55E" />
      <rect x="60" y="72" width="100" height="10" fill="#22C55E" rx="3" />
    </g>
  ),
  futuristic: (
    <g>
      <path d="M 60 195 Q 110 215 160 195 L 165 230 Q 110 245 55 230 Z" fill="#0E0E11" />
      <rect x="60" y="100" width="100" height="20" rx="10" fill="#8A7DFF" opacity="0.7" />
    </g>
  ),
  vintage: (
    <g>
      <path d="M 60 195 Q 110 215 160 195 L 165 230 Q 110 245 55 230 Z" fill="#A16207" />
      <rect x="80" y="40" width="60" height="35" fill="#1A1A22" rx="2" />
      <rect x="70" y="73" width="80" height="6" fill="#1A1A22" rx="2" />
      <rect x="80" y="50" width="60" height="4" fill="#EF4444" />
    </g>
  ),
};

export const PetOutfitOverlay = ({ outfit }: { outfit: PetOutfit }) => OUTFIT_BY_KEY[outfit];
