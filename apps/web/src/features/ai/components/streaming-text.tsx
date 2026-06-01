'use client';

import { memo, useEffect, useMemo, useRef, useState } from 'react';

interface StreamingTextProps {
  text: string;
  speed?: number;
  onDone?: () => void;
}

type Word = { key: string; text: string; index: number };

function StreamingTextInner({ text, speed = 60, onDone }: StreamingTextProps) {
  const [shown, setShown] = useState(0);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const words = useMemo<Word[]>(
    () =>
      text.split(' ').map((t, index) => ({
        key: `${index}-${t}`,
        text: t,
        index,
      })),
    [text],
  );

  useEffect(() => {
    setShown(0);
    if (!text) return;
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setShown(i);
      if (i >= words.length) {
        clearInterval(id);
        onDoneRef.current?.();
      }
    }, speed);
    return () => clearInterval(id);
  }, [text, speed, words.length]);

  return (
    <span>
      {words.slice(0, shown).map((w) => (
        <span
          key={w.key}
          style={{
            display: 'inline-block',
            animation: 'fadeWord 0.18s ease both',
            animationDelay: `${w.index * 0.02}s`,
          }}
        >
          {w.text}
          {w.index < words.length - 1 ? ' ' : ''}
        </span>
      ))}
      {shown < words.length && <TypingDots />}
    </span>
  );
}

export const StreamingText = memo(
  StreamingTextInner,
  (prev, next) => prev.text === next.text && prev.speed === next.speed,
);

function TypingDots() {
  return (
    <span className="ml-1 inline-flex items-end gap-px" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="block h-1 w-1 rounded-full bg-current opacity-40"
          style={{
            animation: 'pulse 1.2s ease-in-out infinite',
            animationDelay: `${i * 0.2}s`,
          }}
        />
      ))}
    </span>
  );
}
