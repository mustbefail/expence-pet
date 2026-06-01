'use client';

import type { AiComment } from '@expense-pet/shared';
import { StreamingText } from './streaming-text';
import { TypingIndicator } from './typing-indicator';

interface FeedItem {
  comment: AiComment;
  streaming?: boolean;
  streamText?: string;
  typing?: boolean;
}

interface AICommentFeedProps {
  items: FeedItem[];
  onStreamDone?: (id: string) => void;
}

export function AICommentFeed({ items, onStreamDone }: AICommentFeedProps) {
  return (
    <div
      role="log"
      aria-live="polite"
      aria-atomic="false"
      aria-label="AI коментарі"
      className="flex flex-col gap-3"
    >
      {items.map(({ comment, streaming, streamText, typing }) => (
        <div
          key={comment.id}
          className="rounded-[var(--radius-md)] bg-[var(--color-surface)] p-3 shadow-[var(--shadow-1)]"
          style={{ contain: 'content' }}
        >
          <div className="mb-1.5 text-[11px] text-[var(--color-text-muted)]">
            {new Date(comment.createdAt).toLocaleDateString('uk-UA', {
              day: 'numeric',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </div>
          <p className="text-[13px] text-[var(--color-text-primary)] leading-relaxed">
            {streaming && streamText ? (
              <StreamingText
                text={streamText}
                speed={60}
                onDone={() => onStreamDone?.(comment.id)}
              />
            ) : typing ? (
              <TypingIndicator />
            ) : (
              comment.content
            )}
          </p>
        </div>
      ))}
    </div>
  );
}
