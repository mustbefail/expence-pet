const CARD_KEYS = ['a', 'b', 'c'];

export default function AppLoading() {
  return (
    <div className="space-y-6">
      <div className="h-8 w-48 animate-pulse rounded-full bg-surface-sunken" />
      <div className="h-32 animate-pulse rounded-[var(--radius-lg)] bg-surface-sunken" />
      <div className="grid gap-4 sm:grid-cols-3">
        {CARD_KEYS.map((key) => (
          <div
            key={key}
            className="h-20 animate-pulse rounded-[var(--radius-lg)] bg-surface-sunken"
          />
        ))}
      </div>
    </div>
  );
}
