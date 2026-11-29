import { GateState, WarRoomBackup } from '../types';

export const GATE_STORAGE_KEY = 'gate2027_warroom_v2';
export const SCHEMA_VERSION = 2;
const LEGACY_PREFIX = 'warroom:';

const emptyState: GateState = {
  schemaVersion: SCHEMA_VERSION,
  alertDismissed: false,
  progress: {},
  mastery: {},
  mistakes: [],
  mocks: [],
  phase2Milestones: {},
};

export function createInitialState(): GateState {
  return {
    ...emptyState,
    progress: {},
    mastery: {},
    mistakes: [],
    mocks: [],
    phase2Milestones: {},
  };
}

export function readStoredState(): GateState {
  try {
    const raw = window.localStorage.getItem(GATE_STORAGE_KEY);
    if (!raw) return createInitialState();
    return normalizeState(JSON.parse(raw));
  } catch {
    return createInitialState();
  }
}

/** Defensive merge so partial/corrupt payloads never crash a render. */
export function normalizeState(candidate: unknown): GateState {
  const base = createInitialState();
  if (!candidate || typeof candidate !== 'object') return base;
  const value = candidate as Partial<GateState>;

  if (value.schemaVersion !== SCHEMA_VERSION) return base;

  return {
    schemaVersion: SCHEMA_VERSION,
    alertDismissed: Boolean(value.alertDismissed),
    progress: value.progress && typeof value.progress === 'object' ? value.progress : {},
    mastery: value.mastery && typeof value.mastery === 'object' ? value.mastery : {},
    mistakes: Array.isArray(value.mistakes) ? value.mistakes : [],
    mocks: Array.isArray(value.mocks) ? value.mocks : [],
    phase2Milestones:
      value.phase2Milestones && typeof value.phase2Milestones === 'object'
        ? value.phase2Milestones
        : {},
  };
}

export function writeState(state: GateState): void {
  try {
    window.localStorage.setItem(GATE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can fail in private mode or when over quota; state still lives in memory.
  }
}

export function buildBackup(state: GateState): WarRoomBackup {
  return {
    app: 'gate-cse-2027-war-room',
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    state,
  };
}

export function parseBackup(raw: string): { ok: true; state: GateState } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: 'That file is not valid JSON.' };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'Backup file is empty or malformed.' };
  }

  const candidate = parsed as Partial<WarRoomBackup> & { data?: unknown };

  if (candidate.app && candidate.app !== 'gate-cse-2027-war-room') {
    return { ok: false, error: 'This backup belongs to a different app.' };
  }

  if (candidate.state) {
    return { ok: true, state: normalizeState(candidate.state) };
  }

  // Importing a raw state object is also accepted.
  const rawCandidate = candidate as Partial<GateState>;
  if (Array.isArray(rawCandidate.mistakes) || rawCandidate.progress) {
    return { ok: true, state: normalizeState(rawCandidate) };
  }

  return { ok: false, error: 'No recognizable GATE state found in this file.' };
}

export function downloadBackup(state: GateState): void {
  const blob = new Blob([JSON.stringify(buildBackup(state), null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `gate-cse-2027-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

/** Number of keys left behind by the previous app version (never read). */
export function getLegacyKeyCount(): number {
  try {
    return Object.keys(window.localStorage).filter((key) => key.startsWith(LEGACY_PREFIX)).length;
  } catch {
    return 0;
  }
}

export function getStorageBytes(): number {
  try {
    const raw = window.localStorage.getItem(GATE_STORAGE_KEY);
    return raw ? raw.length * 2 : 0;
  } catch {
    return 0;
  }
}
