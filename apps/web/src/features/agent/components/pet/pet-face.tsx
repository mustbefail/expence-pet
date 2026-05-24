import type { ReactNode } from 'react';
import type { PetState } from './pet.types';

const FACE_BY_STATE: Record<PetState, ReactNode> = {
  sleeping: (
    <g>
      <path
        d="M 75 110 Q 85 115 95 110"
        stroke="#1A1A22"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M 125 110 Q 135 115 145 110"
        stroke="#1A1A22"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      <text
        x="160"
        y="78"
        fill="#1A1A22"
        fontSize="18"
        fontWeight="700"
        fontFamily="var(--font-display)"
        opacity="0.7"
      >
        z
      </text>
      <text
        x="172"
        y="62"
        fill="#1A1A22"
        fontSize="14"
        fontWeight="700"
        fontFamily="var(--font-display)"
        opacity="0.5"
      >
        z
      </text>
      <ellipse cx="110" cy="135" rx="6" ry="3" fill="#1A1A22" opacity="0.4" />
    </g>
  ),
  grumpy: (
    <g>
      <path
        d="M 65 92 L 95 100"
        stroke="#1A1A22"
        strokeWidth="3.5"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M 155 92 L 125 100"
        stroke="#1A1A22"
        strokeWidth="3.5"
        fill="none"
        strokeLinecap="round"
      />
      <ellipse cx="85" cy="113" rx="6" ry="4" fill="#1A1A22" />
      <ellipse cx="135" cy="113" rx="6" ry="4" fill="#1A1A22" />
      <path
        d="M 100 142 Q 110 138 120 142"
        stroke="#1A1A22"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M 105 128 L 115 128 L 110 134 Z" fill="#1A1A22" />
    </g>
  ),
  happy: (
    <g>
      <path
        d="M 75 113 Q 85 100 95 113"
        stroke="#1A1A22"
        strokeWidth="3.5"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M 125 113 Q 135 100 145 113"
        stroke="#1A1A22"
        strokeWidth="3.5"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M 100 135 Q 110 145 120 135"
        stroke="#1A1A22"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      <ellipse cx="68" cy="128" rx="7" ry="4" fill="#FF9F9F" opacity="0.55" />
      <ellipse cx="152" cy="128" rx="7" ry="4" fill="#FF9F9F" opacity="0.55" />
      <path d="M 105 124 L 115 124 L 110 130 Z" fill="#1A1A22" />
    </g>
  ),
  neutral: (
    <g>
      <ellipse cx="85" cy="113" rx="8" ry="11" fill="#FFFFFF" />
      <ellipse cx="135" cy="113" rx="8" ry="11" fill="#FFFFFF" />
      <ellipse cx="85" cy="115" rx="5" ry="8" fill="#1A1A22" />
      <ellipse cx="135" cy="115" rx="5" ry="8" fill="#1A1A22" />
      <circle cx="83" cy="111" r="1.6" fill="#FFFFFF" />
      <circle cx="133" cy="111" r="1.6" fill="#FFFFFF" />
      <path d="M 105 128 L 115 128 L 110 134 Z" fill="#1A1A22" />
      <path
        d="M 105 140 Q 110 142 115 140"
        stroke="#1A1A22"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  ),
};

export const PetFace = ({ state }: { state: PetState }) => FACE_BY_STATE[state];
