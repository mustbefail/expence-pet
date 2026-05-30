import { ThresholdBar } from '@/shared/ui';

const BUDGET_THRESHOLDS: [number, number] = [80, 100];

type Props = {
  spent: number;
  limit: number;
  big?: boolean;
  label?: string;
  className?: string;
};

export const BudgetBar = ({ spent, limit, big, label, className }: Props) => (
  <ThresholdBar
    value={spent}
    max={limit}
    thresholds={BUDGET_THRESHOLDS}
    big={big}
    label={label}
    className={className}
  />
);
