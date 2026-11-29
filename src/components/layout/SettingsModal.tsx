import React, { useRef, useState } from 'react';
import { GateState } from '../../types';
import {
  downloadBackup,
  getLegacyKeyCount,
  getStorageBytes,
  parseBackup,
} from '../../data/storage';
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

type Feedback = { ok: boolean; text: string } | null;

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
    setFeedback({ ok: true, text: 'Backup downloaded.' });
  };

  const handleFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = parseBackup(String(reader.result));
      if (result.ok) {
        onImport(result.state);
        setFeedback({ ok: true, text: `Imported ${file.name}.` });
        setConfirmReset(false);
      } else {
        setFeedback({ ok: false, text: result.error });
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
    setFeedback({ ok: true, text: 'Progress cleared. Seed plan restored.' });
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Data"
      description="Everything stays on this device. Export a file to move it."
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1 border-y border-rule py-2.5">
          <span className="num text-[10.5px] uppercase tracking-[0.08em] text-muted">
            Storage <span className="text-ink">{storageKb} KB</span>
          </span>
          <span className="num text-[10.5px] uppercase tracking-[0.08em] text-muted">
            Days <span className="text-ink">{progressDays}/33</span>
          </span>
          <span className="num ml-auto text-[10.5px] uppercase tracking-[0.08em] text-muted">
            v2 ledger
          </span>
        </div>

        <div className="flex items-baseline justify-between gap-3">
          <span className="eyebrow">Theme</span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onSetTheme('paper')}
              className={`num text-[11px] uppercase tracking-[0.08em] ${
                theme === 'paper' ? 'font-semibold text-ink' : 'text-muted hover:text-secondary'
              }`}
            >
              Paper
            </button>
            <span className="num text-[11px] text-rule">/</span>
            <button
              type="button"
              onClick={() => onSetTheme('ink')}
              className={`num text-[11px] uppercase tracking-[0.08em] ${
                theme === 'ink' ? 'font-semibold text-ink' : 'text-muted hover:text-secondary'
              }`}
            >
              Ink
            </button>
          </div>
        </div>

        <div className="flex gap-2">
          <button type="button" onClick={handleExport} className="btn-line flex-1">
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn-line flex-1"
          >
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

        <div className="border-l-2 border-accent pl-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <div className="text-[13px] font-medium text-ink">Reset progress</div>
              <p className="text-[11.5px] text-secondary">
                Clears blocks, PYQs, mastery, mistakes and mocks.
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {confirmReset && (
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="text-[12px] text-secondary hover:text-ink"
                >
                  Cancel
                </button>
              )}
              <button
                type="button"
                onClick={handleReset}
                className="min-h-[36px] border border-rule px-2.5 text-[12px] font-medium text-ink transition-colors duration-150 ease-out hover:border-ink"
                style={{ borderRadius: '3px' }}
              >
                {confirmReset ? 'Confirm reset' : 'Reset'}
              </button>
            </div>
          </div>
        </div>

        {legacyKeys > 0 && (
          <p className="text-[11px] leading-relaxed text-muted">
            {legacyKeys} old key(s) from a previous version are present and ignored. Clear site data
            to remove them.
          </p>
        )}

        <div className="border-t border-rule pt-3">
          <div className="flex items-baseline justify-between">
            <span className="eyebrow">Switch views</span>
            <span className="num text-[11px] text-ink">1 – 5</span>
          </div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="eyebrow">Close panels</span>
            <span className="num text-[11px] text-ink">Esc</span>
          </div>
        </div>

        {feedback && (
          <p className="border-t border-rule pt-3 text-[12px] text-ink">{feedback.text}</p>
        )}
      </div>
    </Sheet>
  );
};
