export default function ShopItemLoading() {
  return (
    <div className="mx-auto max-w-md space-y-6">
      <div className="h-60 animate-pulse rounded-[var(--radius-lg)] bg-surface-sunken" />
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="h-7 w-48 animate-pulse rounded-full bg-surface-sunken" />
          <div className="h-5 w-20 animate-pulse rounded-full bg-surface-sunken" />
        </div>
        <div className="h-12 animate-pulse rounded-[var(--radius-md)] bg-surface-sunken" />
      </div>
      <div className="h-24 animate-pulse rounded-[var(--radius-lg)] bg-surface-sunken" />
      <div className="h-12 animate-pulse rounded-[var(--radius-md)] bg-surface-sunken" />
    </div>
  );
}
