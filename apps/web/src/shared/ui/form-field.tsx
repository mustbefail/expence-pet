import { cn } from '@/shared/utils/cn';

interface FormFieldProps {
  label: string;
  htmlFor?: string;
  error?: string;
  helper?: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function FormField({
  label,
  htmlFor,
  error,
  helper,
  required,
  className,
  children,
}: FormFieldProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={htmlFor} className="font-medium text-[var(--color-text-secondary)] text-sm">
        {label}
        {required && <span className="ml-0.5 text-[var(--color-danger)]">*</span>}
      </label>
      {children}
      {error ? (
        <p className="text-[var(--color-danger)] text-xs">{error}</p>
      ) : helper ? (
        <p className="text-[var(--color-text-muted)] text-xs">{helper}</p>
      ) : null}
    </div>
  );
}
