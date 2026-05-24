import type { CategoryKey } from '@/shared/category';
import { CATEGORY_META } from '@/shared/category';
import { cn } from '@/shared/utils/cn';

export type Props = { cat: CategoryKey; size?: number; className?: string };

export const CategoryIcon = ({ cat, size = 36, className }: Props) => {
  const meta = CATEGORY_META[cat] ?? CATEGORY_META.other;
  const svgSize = Math.round(size * 0.55);
  const radiusClass = size <= 28 ? 'rounded-md' : size >= 48 ? 'rounded-2xl' : 'rounded-xl';

  return (
    <div
      className={cn(
        'inline-flex flex-shrink-0 items-center justify-center',
        radiusClass,
        className,
      )}
      style={{
        width: size,
        height: size,
        backgroundColor: meta.bg,
        color: meta.fg,
      }}
    >
      <svg
        width={svgSize}
        height={svgSize}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d={meta.path} />
      </svg>
    </div>
  );
};
