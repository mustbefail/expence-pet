const CARD_KEYS = ['a', 'b', 'c', 'd'];

export default function AnalyticsLoading() {
  return (
    <div className="space-y-6">
      <div className="h-8 w-32 animate-pulse rounded-full bg-surface-sunken" />
      <div className="h-9 w-64 animate-pulse rounded-[var(--radius-md)] bg-surface-sunken" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {CARD_KEYS.map((key) => (
          <div
            key={key}
            className="h-20 animate-pulse rounded-[var(--radius-lg)] bg-surface-sunken"
          />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-[var(--radius-lg)] bg-surface-sunken" />
    </div>
  );
}
