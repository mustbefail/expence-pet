'use client';

import type { AnalyticsActivity } from '@expense-pet/shared';

const CELL = 13;
const GAP = 3;
const WEEKS = 14;
const DAYS = 7;

const BUCKET_FILLS = [
  'var(--color-surface-sunken)',
  'var(--color-accent-soft)',
  'color-mix(in srgb, var(--color-accent) 45%, transparent)',
  'color-mix(in srgb, var(--color-accent) 70%, transparent)',
  'var(--color-accent)',
];

function bucket(count: number): number {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 9) return 3;
  return 4;
}

type Props = {
  data: AnalyticsActivity[];
};

export function ActivityHeatmap({ data }: Props) {
  const countByDate = new Map(data.map((d) => [d.date, d.count]));
  const today = new Date();
  const totalDays = WEEKS * DAYS;

  const cells: { date: string; count: number }[] = [];
  for (let i = totalDays - 1; i >= 0; i--) {
    const day = new Date(today);
    day.setUTCDate(day.getUTCDate() - i);
    const key = day.toISOString().slice(0, 10);
    cells.push({ date: key, count: countByDate.get(key) ?? 0 });
  }

  const width = WEEKS * CELL + (WEEKS - 1) * GAP;
  const height = DAYS * CELL + (DAYS - 1) * GAP;

  return (
    <svg
      role="img"
      aria-label="Теплова карта активності витрат за останні тижні"
      viewBox={`0 0 ${width} ${height}`}
      className="h-auto w-full max-w-md"
    >
      {cells.map((cell, i) => {
        const col = Math.floor(i / DAYS);
        const row = i % DAYS;
        return (
          <rect
            key={cell.date}
            x={col * (CELL + GAP)}
            y={row * (CELL + GAP)}
            width={CELL}
            height={CELL}
            rx={3}
            fill={BUCKET_FILLS[bucket(cell.count)]}
          >
            <title>{`${cell.date}: ${cell.count}`}</title>
          </rect>
        );
      })}
    </svg>
  );
}
