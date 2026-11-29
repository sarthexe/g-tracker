import React from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { GOAPS_ALERT } from '../data/gateSchedule';

interface AlertBannerProps {
  visible: boolean;
  onDismiss: () => void;
}

export const AlertBanner: React.FC<AlertBannerProps> = ({ visible, onDismiss }) => {
  if (!visible) return null;

  return (
    <div className="mb-4 flex items-start gap-2.5 rounded-control border border-warn-border bg-warn-soft px-3 py-2.5">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warn" />
      <p className="min-w-0 flex-1 text-[12.5px] leading-relaxed text-ink">
        <span className="font-semibold">{GOAPS_ALERT.title}.</span>{' '}
        <span className="text-muted">{GOAPS_ALERT.body}</span>
      </p>
      <button
        type="button"
        onClick={onDismiss}
        className="smooth -m-2 shrink-0 rounded-lg p-3 text-muted hover:text-ink active:scale-95"
        aria-label="Dismiss alert"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};
