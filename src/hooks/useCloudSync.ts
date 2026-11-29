import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { isCloudConfigured, supabase, SYNC_TABLE } from '../lib/supabase';
import { SCHEMA_VERSION } from '../data/storage';
import { GateState } from '../types';
import { stableStringify } from '../utils/stableStringify';

export type SyncStatus = 'disabled' | 'signed-out' | 'idle' | 'syncing' | 'synced' | 'error';

const META_KEY = 'gate2027_sync_meta';
const PUSH_DELAY_MS = 850;
const POLL_INTERVAL_MS = 40_000;

interface SyncMeta {
  deviceId: string;
  lastCloudUpdatedAt: string | null;
  lastSyncedAt: string | null;
}

function readMeta(): SyncMeta {
  try {
    const raw = window.localStorage.getItem(META_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SyncMeta>;
      if (parsed.deviceId) {
        return {
          deviceId: parsed.deviceId,
          lastCloudUpdatedAt: parsed.lastCloudUpdatedAt ?? null,
          lastSyncedAt: parsed.lastSyncedAt ?? null,
        };
      }
    }
  } catch {
    // corrupt meta — recreate below
  }

  const fresh: SyncMeta = {
    deviceId:
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `dev_${Math.random().toString(36).slice(2)}`,
    lastCloudUpdatedAt: null,
    lastSyncedAt: null,
  };
  try {
    window.localStorage.setItem(META_KEY, JSON.stringify(fresh));
  } catch {
    // best effort
  }
  return fresh;
}

function writeMeta(meta: SyncMeta): void {
  try {
    window.localStorage.setItem(META_KEY, JSON.stringify(meta));
  } catch {
    // best effort
  }
}

function deviceLabel(): string {
  return navigator.userAgent.includes('Mobile') ? 'phone' : 'desktop';
}

function isRemoteUsable(value: unknown): value is GateState {
  if (!value || typeof value !== 'object') return false;
  return (value as Partial<GateState>).schemaVersion === SCHEMA_VERSION;
}

export interface CloudSyncApi {
  status: SyncStatus;
  lastSyncedAt: string | null;
  error: string | null;
  syncNow: () => void;
  flush: () => void;
}

/**
 * Local-first sync: localStorage stays authoritative while you work.
 * Every state change is pushed ~850ms later; the other device pulls on
 * focus, on open, and every 40s. Last write wins.
 */
export function useCloudSync(
  user: User | null,
  state: GateState,
  applyRemote: (remote: GateState) => void
): CloudSyncApi {
  const hash = useMemo(() => stableStringify(state), [state]);

  const stateRef = useRef(state);
  const hashRef = useRef(hash);
  useEffect(() => {
    stateRef.current = state;
    hashRef.current = hash;
  }, [state, hash]);

  const [status, setStatus] = useState<SyncStatus>(() => {
    if (!isCloudConfigured) return 'disabled';
    return user ? 'idle' : 'signed-out';
  });
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(() => readMeta().lastSyncedAt);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [activeUserId, setActiveUserId] = useState<string | null>(null);

  const pushedHashRef = useRef<string | null>(null);
  const inFlightRef = useRef(false);
  const [revision, setRevision] = useState(0);

  const push = useCallback(async (userId: string): Promise<boolean> => {
    if (!supabase || inFlightRef.current) return false;    inFlightRef.current = true;
    setStatus('syncing');
    setError(null);

    const payload = stateRef.current;
    const payloadHash = hashRef.current;
    const nowIso = new Date().toISOString();

    const { data: row, error: upsertError } = await supabase
      .from(SYNC_TABLE)
      .upsert(
        {
          user_id: userId,
          data: payload,
          updated_at: nowIso,
          device_label: deviceLabel(),
        },
        { onConflict: 'user_id' }
      )
      .select('updated_at')
      .single();

    inFlightRef.current = false;

    if (upsertError) {
      setError(upsertError.message);
      setStatus('error');
      return false;
    }

    const serverTime = (row as { updated_at?: string } | null)?.updated_at ?? nowIso;
    pushedHashRef.current = payloadHash;

    const meta = readMeta();
    writeMeta({ ...meta, lastCloudUpdatedAt: serverTime, lastSyncedAt: serverTime });

    setLastSyncedAt(serverTime);
    setStatus('synced');
    // Re-run the debounce so taps that landed mid-flight are not stranded.
    setRevision((value) => value + 1);
    return true;
  }, []);

  const adopt = useCallback(
    (remote: GateState, updatedAt: string) => {
      applyRemote(remote);
      pushedHashRef.current = stableStringify(remote);

      const meta = readMeta();
      writeMeta({ ...meta, lastCloudUpdatedAt: updatedAt, lastSyncedAt: updatedAt });

      setLastSyncedAt(updatedAt);
      setStatus('synced');
      setError(null);
    },
    [applyRemote]
  );

  // Reconcile once per signed-in user.
  useEffect(() => {
    if (!isCloudConfigured || !supabase) {
      setStatus('disabled');
      return;
    }
    if (!user) {
      setStatus('signed-out');
      setReady(false);
      setActiveUserId(null);
      pushedHashRef.current = null;
      return;
    }
    if (activeUserId === user.id) return;

    setActiveUserId(user.id);
    const client = supabase;
    let cancelled = false;

    const reconcile = async () => {
      setStatus('syncing');
      setError(null);

      const { data: row, error: selectError } = await client
        .from(SYNC_TABLE)
        .select('data, updated_at')
        .eq('user_id', user.id)
        .maybeSingle();

      if (cancelled) return;

      if (selectError) {
        setError(selectError.message);
        setStatus('error');
        setReady(true);
        return;
      }

      const meta = readMeta();
      const remote = row?.data;
      const remoteTime = row ? Date.parse(row.updated_at as string) : 0;
      const lastKnown = meta.lastCloudUpdatedAt ? Date.parse(meta.lastCloudUpdatedAt) : 0;

      // No row, or a row from the old schema: local wins and seeds the cloud.
      if (!row || !isRemoteUsable(remote)) {
        await push(user.id);
      } else {
        const remoteHash = stableStringify(remote);

        if (remoteHash === hashRef.current) {
          pushedHashRef.current = remoteHash;
          writeMeta({
            ...meta,
            lastCloudUpdatedAt: row.updated_at as string,
            lastSyncedAt: row.updated_at as string,
          });
          setLastSyncedAt(row.updated_at as string);
          setStatus('synced');
        } else if (remoteTime > lastKnown) {
          adopt(remote, row.updated_at as string);
        } else {
          await push(user.id);
        }
      }

      if (!cancelled) setReady(true);
    };

    void reconcile();

    return () => {
      cancelled = true;
    };
  }, [user, activeUserId, push, adopt]);

  // Every local change is pushed shortly after you stop tapping.
  useEffect(() => {
    if (!isCloudConfigured || !user || !ready) return;
    if (hash === pushedHashRef.current) return;

    const timeoutId = window.setTimeout(() => {
      void push(user.id);
    }, PUSH_DELAY_MS);

    return () => window.clearTimeout(timeoutId);
  }, [hash, user, ready, push, revision]);

  const pullIfNewer = useCallback(async () => {
    if (!supabase || !user || !ready) return;
    if (inFlightRef.current) return;
    // Local unsynced edits win; the debounce above will push them.
    if (hashRef.current !== pushedHashRef.current) return;

    const { data: row, error: selectError } = await supabase
      .from(SYNC_TABLE)
      .select('data, updated_at')
      .eq('user_id', user.id)
      .maybeSingle();

    if (selectError || !row) return;

    const remote = row.data;
    if (!isRemoteUsable(remote)) return;

    const meta = readMeta();
    const lastKnown = meta.lastCloudUpdatedAt ? Date.parse(meta.lastCloudUpdatedAt) : 0;

    if (Date.parse(row.updated_at as string) > lastKnown + 400) {
      adopt(remote, row.updated_at as string);
    }
  }, [user, ready, adopt]);

  useEffect(() => {
    if (!isCloudConfigured || !user || !ready) return;

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') void pullIfNewer();
    }, POLL_INTERVAL_MS);

    const onVisible = () => {
      if (document.visibilityState === 'visible') void pullIfNewer();
    };

    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onVisible);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onVisible);
    };
  }, [user, ready, pullIfNewer]);

  const flush = useCallback(() => {
    if (!user || !ready) return;
    if (hashRef.current !== pushedHashRef.current) void push(user.id);
  }, [user, ready, push]);

  // Push the last tap before the tab is backgrounded or closed.
  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === 'hidden') flush();
    };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', flush);
    window.addEventListener('online', flush);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', flush);
      window.removeEventListener('online', flush);
    };
  }, [flush]);

  const syncNow = useCallback(() => {
    if (!user || !ready) return;
    if (hashRef.current !== pushedHashRef.current) void push(user.id);
    else void pullIfNewer();
  }, [user, ready, push, pullIfNewer]);

  return { status, lastSyncedAt, error, syncNow, flush };
}

export function describeSync(status: SyncStatus, lastSyncedAt: string | null): string {
  switch (status) {
    case 'disabled':
      return 'Not configured';
    case 'signed-out':
      return 'Off';
    case 'idle':
      return 'Ready';
    case 'syncing':
      return 'Syncing';
    case 'synced':
      return lastSyncedAt ? `Synced ${formatRelative(lastSyncedAt)}` : 'Synced';
    case 'error':
      return 'Sync error';
    default:
      return 'Idle';
  }
}

export function formatRelative(iso: string): string {
  const then = Date.parse(iso);
  if (Number.isNaN(then)) return 'just now';
  const seconds = Math.max(0, Math.round((Date.now() - then) / 1000));
  if (seconds < 40) return 'just now';
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}
