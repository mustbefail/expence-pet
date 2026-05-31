const ITEM_KEYS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

export default function ShopLoading() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="h-8 w-32 animate-pulse rounded-full bg-surface-sunken" />
        <div className="h-8 w-24 animate-pulse rounded-[var(--radius-md)] bg-surface-sunken" />
      </div>
      <div className="flex gap-3">
        <div className="h-9 w-56 animate-pulse rounded-[var(--radius-md)] bg-surface-sunken" />
        <div className="h-9 w-72 animate-pulse rounded-[var(--radius-md)] bg-surface-sunken" />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {ITEM_KEYS.map((key) => (
          <div
            key={key}
            className="h-40 animate-pulse rounded-[var(--radius-lg)] bg-surface-sunken"
          />
        ))}
      </div>
    </div>
  );
}
