import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  RotateCcw,
  ShieldAlert,
  Upload,
  X,
} from 'lucide-react';
import { GateState } from '../../types';
import {
  downloadBackup,
  getLegacyKeyCount,
  getStorageBytes,
  parseBackup,
} from '../../data/storage';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  state: GateState;
  onImport: (state: GateState) => void;
  onReset: () => void;
}

type Feedback = { type: 'success' | 'error'; text: string } | null;

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  onClose,
  state,
  onImport,
  onReset,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);

  if (!open) return null;

  const legacyKeys = getLegacyKeyCount();
  const storageKb = (getStorageBytes() / 1024).toFixed(1);
  const progressDays = Object.keys(state.progress).length;

  const handleExport = () => {
    downloadBackup(state);
    setFeedback({ type: 'success', text: 'Backup downloaded. Keep it in Drive/iCloud.' });
  };

  const handleFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = parseBackup(String(reader.result));
      if (result.ok) {
        onImport(result.state);
        setFeedback({ type: 'success', text: `Imported "${file.name}" successfully.` });
        setConfirmReset(false);
      } else {
        setFeedback({ type: 'error', text: result.error });
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    onReset();
    setConfirmReset(false);
    setFeedback({ type: 'success', text: 'All progress cleared. Seed plan restored.' });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-zinc-800 bg-[#18181b] p-5 shadow-2xl sm:rounded-2xl sm:p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-zinc-800 pb-4">
          <div>
            <h2 className="text-lg font-semibold text-zinc-100">Backup & Settings</h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              Everything is stored locally on this device. Export a JSON snapshot to move it.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
            aria-label="Close settings"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-3">
            <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
              <Database className="h-3.5 w-3.5 text-emerald-400" />
              Storage used
            </div>
            <div className="mt-1 font-mono text-base font-semibold text-zinc-100">{storageKb} KB</div>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-3">
            <div className="text-[11px] text-zinc-500">Days tracked</div>
            <div className="mt-1 font-mono text-base font-semibold text-zinc-100">
              {progressDays} <span className="text-xs font-normal text-zinc-500">/ 33</span>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
          <button type="button" onClick={handleExport} className="war-btn-primary flex-1">
            <Download className="h-4 w-4" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="war-btn-secondary flex-1"
          >
            <Upload className="h-4 w-4" />
            Import JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={handleFile}
          />
        </div>

        <div className="mt-3 rounded-xl border border-rose-500/25 bg-rose-500/[0.06] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div>
              <div className="text-sm font-medium text-zinc-200">Reset progress</div>
              <p className="text-[11px] text-zinc-500">
                Clears checkboxes, PYQ counts, mastery, mistakes and mocks.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {confirmReset && (
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-lg border border-zinc-700 px-2.5 py-1.5 text-xs text-zinc-300 hover:bg-zinc-800"
                >
                  Cancel
                </button>
              )}
              <button
                type="button"
                onClick={handleReset}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  confirmReset
                    ? 'bg-rose-500 text-white hover:bg-rose-400'
                    : 'border border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20'
                }`}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {confirmReset ? 'Confirm reset' : 'Reset'}
              </button>
            </div>
          </div>
        </div>

        {legacyKeys > 0 && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-500/[0.07] px-3 py-2.5 text-[11px] text-amber-200/90">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              {legacyKeys} legacy <span className="font-mono">warroom:*</span> keys detected from the
              old app. They are ignored and never read — clear site data to remove them.
            </span>
          </div>
        )}

        <div className="mt-4 rounded-xl border border-zinc-800/80 bg-zinc-950/40 p-3.5">
          <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            Keyboard shortcuts
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-zinc-400">
            <div className="flex items-center justify-between">
              <span>Switch views</span>
              <span className="font-mono text-zinc-200">
                <kbd className="rounded border border-zinc-700 bg-zinc-900 px-1.5 py-0.5">1</kbd> –{' '}
                <kbd className="rounded border border-zinc-700 bg-zinc-900 px-1.5 py-0.5">5</kbd>
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>Close modal</span>
              <kbd className="rounded border border-zinc-700 bg-zinc-900 px-1.5 py-0.5 font-mono text-zinc-200">
                Esc
              </kbd>
            </div>
          </div>
        </div>

        {feedback && (
          <div
            className={`mt-4 flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
              feedback.type === 'success'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}
      </div>
    </div>
  );
};
