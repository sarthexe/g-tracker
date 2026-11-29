import React from 'react';
import { X } from 'lucide-react';
import { GOAPS_ALERT } from '../data/gateSchedule';

interface AlertBannerProps {
  visible: boolean;
  onDismiss: () => void;
}

export const AlertBanner: React.FC<AlertBannerProps> = ({ visible, onDismiss }) => {
  if (!visible) return null;

  return (
    <div className="mb-5 flex items-start gap-3 border-l-2 border-accent pl-3">
      <p className="min-w-0 flex-1 text-[13px] leading-relaxed text-ink">
        <span className="font-medium">{GOAPS_ALERT.title}.</span>{' '}
        <span className="text-secondary">{GOAPS_ALERT.body}</span>
      </p>
      <button
        type="button"
        onClick={onDismiss}
        className="-mr-1 -mt-1 p-2 text-muted hover:text-ink"
        aria-label="Dismiss alert"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};
