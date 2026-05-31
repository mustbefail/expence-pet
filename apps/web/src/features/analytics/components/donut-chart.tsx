'use client';

import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';
import { DONUT_COLORS } from '../analytics.constants';

export type DonutSlice = {
  label: string;
  total: string;
};

type Props = {
  data: DonutSlice[];
  ariaLabel: string;
};

export function DonutChart({ data, ariaLabel }: Props) {
  const slices = data.map((d) => ({ name: d.label, value: Number(d.total) }));

  return (
    <div role="img" aria-label={ariaLabel} className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={slices}
            dataKey="value"
            nameKey="name"
            innerRadius={56}
            outerRadius={88}
            paddingAngle={2}
            strokeWidth={0}
          >
            {slices.map((slice, i) => (
              <Cell key={slice.name} fill={DONUT_COLORS[i % DONUT_COLORS.length]} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
