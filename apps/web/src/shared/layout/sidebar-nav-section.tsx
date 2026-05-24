interface SidebarNavSectionProps {
  label: string;
}

export function SidebarNavSection({ label }: SidebarNavSectionProps) {
  return (
    <p className="px-3 pt-[18px] pb-2 font-semibold text-[11px] text-[var(--color-text-muted)] uppercase tracking-[0.08em]">
      {label}
    </p>
  );
}
