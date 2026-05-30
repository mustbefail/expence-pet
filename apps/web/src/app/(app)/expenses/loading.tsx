const ROW_KEYS = ['a', 'b', 'c', 'd', 'e'];

export default function ExpensesLoading() {
  return (
    <div className="space-y-6">
      <div className="h-8 w-40 animate-pulse rounded-full bg-surface-sunken" />
      <div className="h-10 animate-pulse rounded-[var(--radius-lg)] bg-surface-sunken" />
      <div className="space-y-2 rounded-[var(--radius-lg)] border border-border bg-surface p-4 shadow-1">
        {ROW_KEYS.map((key) => (
          <div
            key={key}
            className="h-12 animate-pulse rounded-[var(--radius-md)] bg-surface-sunken"
          />
        ))}
      </div>
    </div>
  );
}
