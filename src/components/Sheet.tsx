import { X } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

interface Props {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  /** Taller sheet for full-height content (exercise picker). */
  tall?: boolean;
}

/** Bottom sheet on mobile, centred dialog on desktop. */
export function Sheet({ open, onClose, title, children, footer, tall }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] animate-fade" onClick={onClose} />
      <div
        className={`relative flex w-full flex-col rounded-t-2xl bg-white shadow-2xl animate-sheet dark:bg-neutral-900 sm:max-w-lg sm:rounded-2xl ${
          tall ? 'h-[92dvh] sm:h-[85vh]' : 'max-h-[88dvh]'
        }`}
      >
        <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-neutral-300 dark:bg-neutral-700 sm:hidden" />
        <div className="flex items-center gap-2 px-4 pb-2 pt-2 sm:pt-4">
          <div className="min-w-0 flex-1 text-base font-semibold">{title}</div>
          <button onClick={onClose} className="icon-btn -mr-2" aria-label="Close">
            <X size={20} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4">{children}</div>
        {footer && (
          <div className="border-t border-neutral-200 px-4 pb-safe pt-3 dark:border-neutral-800">{footer}</div>
        )}
        {!footer && <div className="pb-safe" />}
      </div>
    </div>,
    document.body,
  );
}
