import { useEffect, useRef } from 'react';
import Button from '../atoms/Button';

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  message: string;
  confirmText: string;
  cancelText?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

//In-app confirm dialog, because sandboxed viewers block window.confirm.
export default function ConfirmDialog({
  open,
  title,
  message,
  confirmText,
  cancelText = 'Cancelar',
  danger = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const cancelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCancel();
    window.addEventListener('keydown', onKey);
    cancelRef.current?.querySelector('button')?.focus();
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-end bg-menu/50 p-4 sm:place-items-center" onClick={onCancel}>
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        className="w-full max-w-md animate-rise rounded-3xl border-2 border-ink-300 bg-ink-50 p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="confirm-title" className="text-xl font-extrabold text-ink-950">
          {title}
        </h2>
        <p className="mt-2 text-ink-700">{message}</p>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <div ref={cancelRef} className="contents">
            <Button style="secondary" fnClick={onCancel}>
              {cancelText}
            </Button>
          </div>
          <Button style={danger ? 'danger' : 'primary'} fnClick={onConfirm}>
            {confirmText}
          </Button>
        </div>
      </div>
    </div>
  );
}
