'use client';

import { useParams } from 'next/navigation';
import { BudgetMonthView } from '@/features/budgets';

export default function Page() {
  const { month } = useParams<{ month: string }>();
  return <BudgetMonthView month={month} />;
}
