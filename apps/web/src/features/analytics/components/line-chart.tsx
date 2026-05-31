'use client';

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart as RechartsLineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export type TrendPoint = {
  month: string;
  spent: string;
  budget: string | null;
};

type Props = {
  data: TrendPoint[];
  ariaLabel: string;
};

export function LineChart({ data, ariaLabel }: Props) {
  const points = data.map((d) => ({
    month: d.month,
    spent: Number(d.spent),
    budget: d.budget === null ? null : Number(d.budget),
  }));

  return (
    <div role="img" aria-label={ariaLabel} className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RechartsLineChart data={points} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid stroke="var(--color-border)" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="var(--color-text-muted)" />
          <YAxis tick={{ fontSize: 12 }} stroke="var(--color-text-muted)" width={48} />
          <Tooltip
            contentStyle={{
              background: 'var(--color-surface-elevated)',
              border: '1px solid var(--color-border-strong)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--color-text-primary)',
            }}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="spent"
            name="Витрати"
            stroke="var(--color-accent)"
            strokeWidth={2}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="budget"
            name="Бюджет"
            stroke="var(--color-text-muted)"
            strokeWidth={2}
            strokeDasharray="4 4"
            dot={false}
            connectNulls
          />
        </RechartsLineChart>
      </ResponsiveContainer>
    </div>
  );
}
