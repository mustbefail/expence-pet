import { Children, cloneElement, isValidElement, type ReactElement, useId } from 'react';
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
  const autoId = useId();

  const childArray = Children.toArray(children);
  const firstElement = childArray.find(isValidElement) as
    | ReactElement<Record<string, unknown>>
    | undefined;

  const childId = firstElement?.props?.id as string | undefined;
  const controlId = htmlFor ?? childId ?? autoId;
  const labelId = `${controlId}-label`;
  const errorId = `${controlId}-error`;
  const helperId = `${controlId}-helper`;

  const describedByParts = [
    firstElement?.props?.['aria-describedby'] as string | undefined,
    error ? errorId : undefined,
    !error && helper ? helperId : undefined,
  ].filter(Boolean);
  const describedBy = describedByParts.length > 0 ? describedByParts.join(' ') : undefined;

  let cloned = false;
  const wiredChildren = Children.map(children, (child) => {
    if (cloned || !isValidElement(child)) return child;
    cloned = true;
    const el = child as ReactElement<Record<string, unknown>>;
    return cloneElement(el, {
      id: (el.props.id as string | undefined) ?? controlId,
      'aria-describedby': describedBy,
      'aria-required': required || (el.props['aria-required'] as boolean | undefined),
    });
  });

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label
        id={labelId}
        htmlFor={controlId}
        className="font-medium text-[var(--color-text-secondary)] text-sm"
      >
        {label}
        {required && <span className="ml-0.5 text-[var(--color-danger)]">*</span>}
      </label>
      {wiredChildren}
      {error ? (
        <p
          id={errorId}
          role="alert"
          aria-live="polite"
          className="text-[var(--color-danger)] text-xs"
        >
          {error}
        </p>
      ) : helper ? (
        <p id={helperId} className="text-[var(--color-text-muted)] text-xs">
          {helper}
        </p>
      ) : null}
    </div>
  );
}
