import React, { useRef, useState } from 'react';
import { GateState } from '../../types';
import { downloadBackup, getLegacyKeyCount, getStorageBytes, parseBackup } from '../../data/storage';
import { Theme } from '../../hooks/useTheme';
import { describeSync, SyncStatus } from '../../hooks/useCloudSync';
import { AuthResult } from '../../hooks/useAuth';
import { Sheet } from '../ui/Sheet';

export interface AccountPanel {
  configured: boolean;
  email: string | null;
  loading: boolean;
  status: SyncStatus;
  lastSyncedAt: string | null;
  error: string | null;
  onSignIn: (email: string, password: string) => Promise<AuthResult>;
  onSignUp: (email: string, password: string) => Promise<AuthResult>;
  onSignOut: () => void;
  onSyncNow: () => void;
}

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  state: GateState;
  onImport: (state: GateState) => void;
  onReset: () => void;
  theme: Theme;
  onSetTheme: (theme: Theme) => void;
  account: AccountPanel;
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
  account,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authInfo, setAuthInfo] = useState<string | null>(null);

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

  const handleAuth = async (kind: 'signin' | 'signup') => {
    if (!email.trim() || password.length < 6) {
      setAuthError('Email and a 6+ character password, please.');
      return;
    }

    setAuthBusy(true);
    setAuthError(null);
    setAuthInfo(null);

    const result =
      kind === 'signin' ? await account.onSignIn(email, password) : await account.onSignUp(email, password);

    setAuthBusy(false);

    if (result.error) {
      setAuthError(result.error);
      return;
    }
    if (result.needsConfirmation) {
      setAuthInfo(`Check ${email.trim()} for the confirmation link, then sign in.`);
      return;
    }
    setPassword('');
  };

  const syncLabel = describeSync(account.status, account.lastSyncedAt);

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Data"
      description="Local-first. Sign in to sync every change across devices."
    >
      <div className="space-y-5">
        {/* Account ------------------------------------------------------------ */}
        <section>
          <div className="flex items-baseline justify-between">
            <span className="eyebrow">Sync</span>
            <span
              className={`num text-[10px] uppercase tracking-[0.06em] ${
                account.status === 'error' ? 'text-accent' : 'text-muted'
              }`}
            >
              {syncLabel}
            </span>
          </div>

          {!account.configured && (
            <p className="mt-2 text-[12px] leading-relaxed text-secondary">
              Cloud sync is not configured in this build. Add{' '}
              <span className="num text-[11px] text-ink">VITE_SUPABASE_URL</span> and{' '}
              <span className="num text-[11px] text-ink">VITE_SUPABASE_ANON_KEY</span>, then redeploy.
            </p>
          )}

          {account.configured && account.email && (
            <div className="mt-2">
              <p className="num text-[12px] text-ink">{account.email}</p>
              <p className="mt-0.5 text-[11.5px] text-secondary">
                Every tap pushes within a second; the other device pulls when you open it.
              </p>
              {account.error && <p className="mt-1 text-[11.5px] text-accent">{account.error}</p>}

              <div className="mt-2.5 flex gap-2">
                <button type="button" onClick={account.onSyncNow} className="btn-line flex-1">
                  Sync now
                </button>
                <button
                  type="button"
                  onClick={account.onSignOut}
                  className="px-2 text-[12px] text-secondary hover:text-ink"
                >
                  Sign out
                </button>
              </div>
            </div>
          )}

          {account.configured && !account.email && (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void handleAuth('signin');
              }}
              className="mt-2 space-y-2"
            >
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                aria-label="Email"
                className="field"
                required
              />
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Password (6+ characters)"
                autoComplete="current-password"
                aria-label="Password"
                className="field"
                required
                minLength={6}
              />

              {authError && <p className="text-[11.5px] text-accent">{authError}</p>}
              {authInfo && <p className="text-[11.5px] text-secondary">{authInfo}</p>}

              <div className="flex gap-2 pt-0.5">
                <button type="submit" disabled={authBusy} className="btn flex-1">
                  {authBusy ? 'Working…' : 'Sign in'}
                </button>
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => void handleAuth('signup')}
                  className="btn-line flex-1"
                >
                  Create account
                </button>
              </div>
              <p className="pt-0.5 text-[11px] leading-relaxed text-muted">
                One account for laptop and phone. Progress stays on this device until you sign in,
                then the newer side wins.
              </p>
            </form>
          )}
        </section>

        <div className="border-t border-rule" />

        <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
          <span className="num text-[10.5px] uppercase tracking-[0.08em] text-muted">
            Storage <span className="text-ink">{storageKb} KB</span>
          </span>
          <span className="num text-[10.5px] uppercase tracking-[0.08em] text-muted">
            Days <span className="text-ink">{progressDays}/33</span>
          </span>
          <div className="ml-auto flex items-center gap-1">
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
                Clears blocks, PYQs, mastery, mistakes and mocks. Syncs that reset too.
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
