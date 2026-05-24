import { cn } from '@/shared/utils/cn';

export type Props = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  'aria-label': string;
  disabled?: boolean;
  className?: string;
};

export const ToggleSwitch = ({
  checked,
  onChange,
  'aria-label': ariaLabel,
  disabled = false,
  className,
}: Props) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={ariaLabel}
    disabled={disabled}
    onClick={() => onChange(!checked)}
    className={cn(
      'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent',
      'transition-colors duration-200 ease-in-out focus-visible:outline-none',
      'focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2',
      checked ? 'bg-accent' : 'bg-border-strong',
      disabled && 'cursor-not-allowed opacity-50',
      className,
    )}
  >
    <span
      className={cn(
        'pointer-events-none inline-block h-5 w-5 rounded-full bg-surface shadow-1',
        'transition-transform duration-200 ease-in-out',
        checked ? 'translate-x-5' : 'translate-x-0',
      )}
    />
  </button>
);
