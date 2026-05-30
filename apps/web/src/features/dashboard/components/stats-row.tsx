import { StatCard } from '@/shared/ui';

type Props = {
  user: { points?: number; currentStreak?: number; level?: number } | undefined;
  isLoading: boolean;
  isError: boolean;
};

const SKELETON_KEYS = ['a', 'b', 'c'];

export function StatsRow({ user, isLoading, isError }: Props) {
  if (isError) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-3">
        {SKELETON_KEYS.map((key) => (
          <div
            key={key}
            className="h-[84px] animate-pulse rounded-[var(--radius-lg)] bg-surface-sunken"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <StatCard value={(user?.points ?? 0).toLocaleString('uk-UA')} label="Очки" />
      <StatCard value={`${user?.currentStreak ?? 0}`} label="Стрік, днів" />
      <StatCard value={`${user?.level ?? 1}`} label="Рівень" />
    </div>
  );
}
