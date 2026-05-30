import { Dialog } from '@/shared/ui';
import { budgetPct } from '../utils/threshold-check';

type Props = {
  open: boolean;
  amount: number;
  budgetLimit: number;
  onConfirm: () => void;
  onCancel: () => void;
};

export function StopScreenModal({ open, amount, budgetLimit, onConfirm, onCancel }: Props) {
  const pct = Math.round(budgetPct(amount, budgetLimit));

  return (
    <Dialog
      open={open}
      title="Стоп. Подумаємо 🐾"
      description={`Ця витрата — ${pct}% твого місячного бюджету. Великі покупки варто обдумати: записати її зараз?`}
      confirmLabel="Все одно додати"
      cancelLabel="Змінити суму"
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
}
