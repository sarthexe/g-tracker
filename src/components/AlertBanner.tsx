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
    <div className="mb-5 rounded-xl border border-amber-500/30 bg-amber-500/[0.08] px-3.5 py-3">
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
        <div className="min-w-0 flex-1">
          <div className="text-sm font-medium text-amber-200">{GOAPS_ALERT.title}</div>
          <p className="mt-0.5 text-xs leading-relaxed text-amber-200/75">{GOAPS_ALERT.body}</p>
          <p className="mt-1.5 font-mono text-[10px] uppercase tracking-wider text-amber-300/70">
            Check the GOAPS portal · closes Nov 30, 2026
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="rounded-md p-1 text-amber-300/70 transition-colors hover:bg-amber-500/10 hover:text-amber-200"
          aria-label="Dismiss alert"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
