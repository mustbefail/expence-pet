'use client';

import { Line, LineChart, ResponsiveContainer, XAxis, YAxis } from 'recharts';

const DATA = [
  { m: 'Січ', spent: 11200 },
  { m: 'Лют', spent: 13400 },
  { m: 'Бер', spent: 9800 },
  { m: 'Кві', spent: 15200 },
  { m: 'Тра', spent: 12600 },
  { m: 'Чер', spent: 14100 },
];

export const LineChartDemo = () => (
  <ResponsiveContainer width="100%" height={200}>
    <LineChart data={DATA}>
      <XAxis dataKey="m" />
      <YAxis />
      <Line type="monotone" dataKey="spent" />
    </LineChart>
  </ResponsiveContainer>
);
