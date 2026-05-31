const ITEM_KEYS = ['a', 'b', 'c', 'd'];

export default function InventoryLoading() {
  return (
    <div className="space-y-6">
      <div className="h-8 w-32 animate-pulse rounded-full bg-surface-sunken" />
      <div className="h-9 w-56 animate-pulse rounded-[var(--radius-md)] bg-surface-sunken" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {ITEM_KEYS.map((key) => (
          <div
            key={key}
            className="h-48 animate-pulse rounded-[var(--radius-lg)] bg-surface-sunken"
          />
        ))}
      </div>
    </div>
  );
}
