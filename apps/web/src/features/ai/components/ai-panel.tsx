'use client';

import type { AiComment, AiObservation } from '@expense-pet/shared';
import type { PetGender, PetOutfit, PetState } from '@/features/agent';
import { PetCat } from '@/features/agent';
import { BACKGROUND_STYLES, GENDER_TO_PET, OUTFIT_TO_PET } from '@/features/agent/agent.constants';
import { useAgent } from '@/features/agent/api';
import { useUiStore } from '@/shared/store/ui-store';
import { AICollapseButton } from './ai-collapse-button';
import { AICommentFeed } from './ai-comment-feed';

const PET_NAME = 'Пушок';

const STATE_LABEL: Record<PetState, string> = {
  happy: 'щасливий',
  grumpy: 'буркотливий',
  sleeping: 'спить',
  neutral: 'спокійний',
};

interface FeedItem {
  comment: AiComment;
  streaming?: boolean;
  streamText?: string;
  typing?: boolean;
}

interface AIPanelProps {
  petState?: PetState;
  petOutfit?: PetOutfit;
  petGender?: PetGender;
  streak?: number;
  points?: number;
  items?: FeedItem[];
  observations?: AiObservation[];
  onStreamDone?: (id: string) => void;
}

export function AIPanel({
  petState = 'neutral',
  petOutfit = 'default',
  petGender = 'neutral',
  streak = 0,
  points = 0,
  items = [],
  onStreamDone,
}: AIPanelProps) {
  const aiPanelVisible = useUiStore((s) => s.aiPanelVisible);
  const { data: agentData } = useAgent();
  const agentBackground = agentData?.agentBackground ?? null;
  const backgroundStyle = agentBackground ? BACKGROUND_STYLES[agentBackground] : null;
  const outfit = agentData ? OUTFIT_TO_PET[agentData.agentOutfit] : petOutfit;
  const gender = agentData ? GENDER_TO_PET[agentData.agentGender] : petGender;

  if (!aiPanelVisible) return null;

  return (
    <aside
      aria-label="AI панель"
      className="flex h-screen w-[360px] shrink-0 flex-col border-[var(--color-border)] border-l bg-[var(--color-bg)]"
    >
      {/* Header */}
      <div className="relative flex items-start justify-between px-5 pt-5 pb-4">
        <div className="absolute top-3 right-3">
          <AICollapseButton />
        </div>

        {/* Pet hero */}
        <div className="flex w-full flex-col items-center gap-2">
          <div className="relative">
            {backgroundStyle && (
              <div
                className="absolute inset-0 rounded-2xl opacity-60"
                style={{ background: backgroundStyle }}
                aria-hidden="true"
              />
            )}
            <div
              className="absolute inset-0 rounded-full opacity-30 blur-2xl"
              style={{ background: 'var(--color-accent)', transform: 'scale(0.8)' }}
              aria-hidden="true"
            />
            <PetCat state={petState} outfit={outfit} gender={gender} size="md" />
          </div>

          <div className="flex flex-col items-center gap-1">
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-[15px] text-[var(--color-text-primary)]">
                {PET_NAME}
              </span>
              <span className="rounded-full bg-[var(--color-surface-sunken)] px-2 py-0.5 font-medium text-[10px] text-[var(--color-text-secondary)]">
                {STATE_LABEL[petState]}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div
                className="flex items-center gap-1 rounded-full px-2.5 py-1"
                style={{
                  background:
                    streak > 0 ? 'var(--color-streak-soft)' : 'var(--color-surface-sunken)',
                  color: streak > 0 ? 'var(--color-streak)' : 'var(--color-text-muted)',
                }}
              >
                <span className="t-num font-bold text-[12px]">{streak}</span>
                <span className="font-medium text-[11px] opacity-70">днів</span>
              </div>
              <div
                className="flex items-center gap-1 rounded-full px-2.5 py-1"
                style={{
                  background: 'var(--color-accent-soft)',
                  color: 'var(--color-accent-fg)',
                }}
              >
                <span className="t-num font-bold text-[12px]">{points}</span>
                <span className="font-medium text-[11px] opacity-70">очок</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-4 h-px bg-[var(--color-border)]" />

      {/* Feed */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {items.length === 0 ? (
          <p className="text-center text-[13px] text-[var(--color-text-muted)]">
            Ще немає коментарів
          </p>
        ) : (
          <AICommentFeed items={items} onStreamDone={onStreamDone} />
        )}
      </div>
    </aside>
  );
}
