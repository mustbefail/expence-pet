import type { AgentBackground, AgentOutfit, AgentSound } from '@/prisma/client';

export const EQUIP_TARGET: Record<string, (v: string) => object> = {
  SKIN: (v: string) => ({ agentOutfit: v as AgentOutfit }),
  BACKGROUND: (v: string) => ({ agentBackground: v as AgentBackground }),
  SOUND: (v: string) => ({ agentSound: v as AgentSound }),
};

export const UNEQUIP_TARGET: Record<string, object> = {
  SKIN: { agentOutfit: 'DEFAULT' as AgentOutfit },
  BACKGROUND: { agentBackground: null },
  SOUND: { agentSound: null },
};

export const SKIN_BASELINE = 'DEFAULT';
export const BG_BASELINE = null;
export const SOUND_BASELINE = null;
