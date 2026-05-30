export default function AgentLoading() {
  return (
    <div className="space-y-6">
      <div className="h-8 w-24 animate-pulse rounded-full bg-surface-sunken" />
      <div className="grid gap-6 md:grid-cols-[200px_1fr]">
        <div className="h-48 animate-pulse rounded-[var(--radius-lg)] bg-surface-sunken" />
        <div className="h-72 animate-pulse rounded-[var(--radius-lg)] bg-surface-sunken" />
      </div>
    </div>
  );
}
