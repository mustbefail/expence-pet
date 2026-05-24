export function SidebarLogo() {
  return (
    <div className="flex items-center gap-2.5 px-2.5 pt-1.5 pb-[22px]">
      <div
        className="grid size-8 shrink-0 place-items-center rounded-[9px] text-white"
        style={{
          background: 'linear-gradient(135deg, var(--color-accent) 0%, #B07DFF 100%)',
          boxShadow: '0 4px 12px -2px rgba(107,91,255,.4)',
        }}
      >
        <svg
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5 8L3 4L8 6M19 8L21 4L16 6M5 8C5 12 8 16 12 16S19 12 19 8 M9 11h.01M15 11h.01" />
        </svg>
      </div>
      <span className="font-bold text-[15px] text-[var(--color-text-primary)] tracking-[-0.01em]">
        Expense Pet
      </span>
    </div>
  );
}
