'use client';

import { type ReactNode, useEffect, useId, useRef } from 'react';
import { cn } from '@/shared/utils/cn';
import { Button } from './button';

interface DialogProps {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmVariant?: 'primary' | 'danger';
  onConfirm?: () => void;
  onCancel: () => void;
  loading?: boolean;
  className?: string;
  children?: ReactNode;
}

export function Dialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  confirmVariant = 'primary',
  onConfirm,
  onCancel,
  loading,
  className,
  children,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const uid = useId();
  const titleId = `${uid}-title`;
  const descId = `${uid}-desc`;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open) {
      if (!el.open) el.showModal();
    } else {
      if (el.open) el.close();
    }
  }, [open]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if ('closedBy' in HTMLDialogElement.prototype) return;

    const onBackdropClick = (e: MouseEvent) => {
      if (e.target !== el) return;
      const rect = el.getBoundingClientRect();
      const inside =
        rect.top <= e.clientY &&
        e.clientY <= rect.top + rect.height &&
        rect.left <= e.clientX &&
        e.clientX <= rect.left + rect.width;
      if (!inside) el.close();
    };

    el.addEventListener('click', onBackdropClick);
    return () => el.removeEventListener('click', onBackdropClick);
  }, []);

  return (
    <dialog
      ref={ref}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      className={cn(
        'w-full max-w-[520px] rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)] p-8 shadow-[var(--shadow-3)]',
        'backdrop:bg-[rgba(14,14,17,.55)] backdrop:backdrop-blur-[6px]',
        'open:animate-[modal-in_280ms_cubic-bezier(0.34,1.56,0.64,1)]',
        className,
      )}
      onClose={onCancel}
    >
      <h2 id={titleId} className="font-semibold text-[var(--color-text-primary)] text-lg">
        {title}
      </h2>
      {description && (
        <p id={descId} className="mt-2 text-[var(--color-text-secondary)] text-sm">
          {description}
        </p>
      )}
      {children ?? (
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="ghost" onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button variant={confirmVariant} onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </div>
      )}
    </dialog>
  );
}
