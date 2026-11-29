import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  Moon,
  RotateCcw,
  ShieldAlert,
  Sun,
  Upload,
} from 'lucide-react';
import { GateState } from '../../types';
import { downloadBackup, getLegacyKeyCount, getStorageBytes, parseBackup } from '../../data/storage';
import { Theme } from '../../hooks/useTheme';
import { Sheet } from '../ui/Sheet';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  state: GateState;
  onImport: (state: GateState) => void;
  onReset: () => void;
  theme: Theme;
  onSetTheme: (theme: Theme) => void;
}

type Feedback = { type: 'success' | 'error'; text: string } | null;

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  onClose,
  state,
  onImport,
  onReset,
  theme,
  onSetTheme,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);

  const legacyKeys = getLegacyKeyCount();
  const storageKb = (getStorageBytes() / 1024).toFixed(1);
  const progressDays = Object.keys(state.progress).length;

  const handleExport = () => {
    downloadBackup(state);
    setFeedback({ type: 'success', text: 'Backup downloaded — keep it in Drive or iCloud.' });
  };

  const handleFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = parseBackup(String(reader.result));
      if (result.ok) {
        onImport(result.state);
        setFeedback({ type: 'success', text: `Imported "${file.name}".` });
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
    <Sheet
      open={open}
      onClose={onClose}
      title="Backup & settings"
      description="Everything is stored on this device. Export a JSON snapshot to move it."
    >
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2.5">
          <div className="inset px-3 py-2.5">
            <div className="flex items-center gap-1.5">
              <Database className="h-3.5 w-3.5 text-accent" />
              <span className="eyebrow">Storage used</span>
            </div>
            <div className="num mt-1 text-[15px] font-bold text-ink">{storageKb} KB</div>
          </div>
          <div className="inset px-3 py-2.5">
            <span className="eyebrow">Days tracked</span>
            <div className="num mt-1 text-[15px] font-bold text-ink">
              {progressDays}
              <span className="text-[11px] font-medium text-faint"> / 33</span>
            </div>
          </div>
        </div>

        <div className="rounded-control border border-hairline px-3 py-2.5">
          <span className="eyebrow">Appearance</span>
          <div className="mt-1.5 grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onSetTheme('dark')}
              className={`smooth inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-[10px] border text-[12px] font-semibold active:scale-[0.98] ${
                theme === 'dark'
                  ? 'border-accent-border bg-accent-soft text-accent'
                  : 'border-hairline bg-inset text-muted'
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
              Dark
            </button>
            <button
              type="button"
              onClick={() => onSetTheme('light')}
              className={`smooth inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-[10px] border text-[12px] font-semibold active:scale-[0.98] ${
                theme === 'light'
                  ? 'border-accent-border bg-accent-soft text-accent'
                  : 'border-hairline bg-inset text-muted'
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
              Light
            </button>
          </div>
        </div>

        <div className="flex gap-2">
          <button type="button" onClick={handleExport} className="btn flex-1">
            <Download className="h-4 w-4" />
            Export
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn-ghost flex-1"
          >
            <Upload className="h-4 w-4" />
            Import
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={handleFile}
          />
        </div>

        <div className="rounded-control border border-danger-border bg-danger-soft px-3 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[12.5px] font-semibold text-ink">Reset progress</div>
              <p className="text-[11px] text-muted">
                Clears checkboxes, PYQs, mastery, mistakes and mocks.
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {confirmReset && (
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="btn-ghost h-9 min-h-[36px] px-2.5 text-[11.5px]"
                >
                  Cancel
                </button>
              )}
              <button
                type="button"
                onClick={handleReset}
                className={`smooth inline-flex h-9 min-h-[36px] items-center gap-1.5 rounded-control px-2.5 text-[11.5px] font-semibold active:scale-[0.97] ${
                  confirmReset
                    ? 'bg-danger text-white'
                    : 'border border-danger-border bg-card text-danger'
                }`}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {confirmReset ? 'Confirm reset' : 'Reset'}
              </button>
            </div>
          </div>
        </div>

        {legacyKeys > 0 && (
          <div className="flex items-start gap-2 rounded-control border border-warn-border bg-warn-soft px-3 py-2 text-[11px] leading-relaxed text-muted">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warn" />
            <span>
              {legacyKeys} legacy key(s) from the previous app are present. They are ignored — clear
              site data if you want them gone.
            </span>
          </div>
        )}

        <div className="rounded-control border border-hairline px-3 py-2.5">
          <span className="eyebrow">Keyboard</span>
          <div className="mt-1.5 space-y-1 text-[11.5px] text-muted">
            <div className="flex items-center justify-between">
              <span>Switch views</span>
              <span className="num text-ink">1 – 5</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Close panels</span>
              <span className="num text-ink">Esc</span>
            </div>
          </div>
        </div>

        {feedback && (
          <div
            className={`flex items-start gap-2 rounded-control border px-3 py-2 text-[11.5px] ${
              feedback.type === 'success'
                ? 'border-success-border bg-success-soft text-success'
                : 'border-danger-border bg-danger-soft text-danger'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            ) : (
              <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}
      </div>
    </Sheet>
  );
};
