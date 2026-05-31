const CARD_KEYS = ['a', 'b', 'c'];

export default function ProfileLoading() {
  return (
    <div className="max-w-lg space-y-6">
      <div className="h-8 w-28 animate-pulse rounded-full bg-surface-sunken" />
      {CARD_KEYS.map((key) => (
        <div
          key={key}
          className="h-40 animate-pulse rounded-[var(--radius-lg)] bg-surface-sunken"
        />
      ))}
    </div>
  );
}
