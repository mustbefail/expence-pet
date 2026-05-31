'use client';

import { Button } from '@/shared/ui';
import { currentMonth } from '../analytics.constants';
import { useAnalyticsCategories } from '../api';

const CSV_HEADER = ['categoryId', 'title', 'total', 'pct'];

function escapeCell(value: string | number): string {
  const str = String(value);
  return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

export function ExportSection() {
  const month = currentMonth();
  const { data } = useAnalyticsCategories(month);
  const rows = data ?? [];

  const onExport = () => {
    const lines = [
      CSV_HEADER.join(','),
      ...rows.map((r) => [r.categoryId, r.title, r.total, r.pct].map(escapeCell).join(',')),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics-categories-${month}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Button variant="secondary" size="sm" onClick={onExport} disabled={!rows.length}>
      Експорт CSV
    </Button>
  );
}
