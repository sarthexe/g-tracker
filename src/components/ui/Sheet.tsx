import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
}

/** Flat panel: bottom drawer on mobile, centred panel on desktop. No blur, no shadow. */
export const Sheet: React.FC<SheetProps> = ({ open, onClose, title, description, children }) => {
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      style={{ backgroundColor: 'rgba(24, 23, 21, 0.32)' }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-panel border border-rule bg-canvas px-5 py-5 sm:max-w-[560px] sm:rounded-panel sm:px-6 sm:py-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-rule pb-3">
          <div>
            <h2 className="display text-[21px] leading-tight text-ink">{title}</h2>
            {description && <p className="mt-1 text-[12.5px] text-secondary">{description}</p>}
          </div>
          <button type="button" onClick={onClose} className="icon-line" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="pt-4">{children}</div>
      </div>
    </div>
  );
};
