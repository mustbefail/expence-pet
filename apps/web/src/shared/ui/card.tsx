import { clsx } from 'clsx';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: 'sm' | 'md' | 'lg';
}

const paddingMap = { sm: 'p-3', md: 'p-5', lg: 'p-6' };

export function Card({ padding = 'md', className, children, ...props }: CardProps) {
  return (
    <div
      {...props}
      className={clsx(
        'rounded-lg border border-border bg-surface shadow-sm',
        paddingMap[padding],
        className,
      )}
    >
      {children}
    </div>
  );
}
