import { useCallback, useMemo } from 'react';
import {
  AccuracyTag,
  DayProgress,
  GateState,
  MistakeEntry,
  MockEntry,
} from '../types';
import {
  GATE_STORAGE_KEY,
  createInitialState,
  normalizeState,
  writeState,
} from '../data/storage';
import { usePersistedState } from './usePersistedState';

const ACCURACY_CYCLE: AccuracyTag[] = ['untagged', 'high', 'mixed', 'low'];

const DEFAULT_PROGRESS: DayProgress = {
  completedBlocks: [],
  pyqSolved: 0,
  accuracy: 'untagged',
};

export interface GateActions {
  toggleBlock: (date: string, blockKey: string) => void;
  bumpPyq: (date: string, delta: number) => void;
  setPyq: (date: string, value: number) => void;
  cycleAccuracy: (date: string) => void;
  setMastery: (subjectKey: string, value: number) => void;
  addMistake: (entry: MistakeEntry) => void;
  toggleMistakeRevision: (id: string) => void;
  deleteMistake: (id: string) => void;
  addMock: (entry: MockEntry) => void;
  deleteMock: (id: string) => void;
  toggleMilestone: (id: string) => void;
  dismissAlert: () => void;
  resetProgress: () => void;
  importState: (next: GateState) => void;
}

export interface GateStore {
  state: GateState;
  actions: GateActions;
  getDayProgress: (date: string) => DayProgress;
}

export function useGateStore(): GateStore {
  const [state, setState] = usePersistedState<GateState>(
    GATE_STORAGE_KEY,
    createInitialState,
    normalizeState
  );

  const mutate = useCallback(
    (updater: (prev: GateState) => GateState) => {
      setState((prev) => {
        const next = updater(prev);
        writeState(next);
        return next;
      });
    },
    [setState]
  );

  const actions = useMemo<GateActions>(
    () => ({
      toggleBlock: (date, blockKey) =>
        mutate((prev) => {
          const current = prev.progress[date] ?? DEFAULT_PROGRESS;
          const completed = current.completedBlocks.includes(blockKey)
            ? current.completedBlocks.filter((key) => key !== blockKey)
            : [...current.completedBlocks, blockKey];
          return {
            ...prev,
            progress: {
              ...prev.progress,
              [date]: { ...current, completedBlocks: completed },
            },
          };
        }),

      bumpPyq: (date, delta) =>
        mutate((prev) => {
          const current = prev.progress[date] ?? DEFAULT_PROGRESS;
          const nextValue = Math.max(0, current.pyqSolved + delta);
          return {
            ...prev,
            progress: {
              ...prev.progress,
              [date]: { ...current, pyqSolved: nextValue },
            },
          };
        }),

      setPyq: (date, value) =>
        mutate((prev) => {
          const current = prev.progress[date] ?? DEFAULT_PROGRESS;
          return {
            ...prev,
            progress: {
              ...prev.progress,
              [date]: { ...current, pyqSolved: Math.max(0, value) },
            },
          };
        }),

      cycleAccuracy: (date) =>
        mutate((prev) => {
          const current = prev.progress[date] ?? DEFAULT_PROGRESS;
          const index = ACCURACY_CYCLE.indexOf(current.accuracy);
          const nextAccuracy = ACCURACY_CYCLE[(index + 1) % ACCURACY_CYCLE.length];
          return {
            ...prev,
            progress: {
              ...prev.progress,
              [date]: { ...current, accuracy: nextAccuracy },
            },
          };
        }),

      setMastery: (subjectKey, value) =>
        mutate((prev) => ({
          ...prev,
          mastery: { ...prev.mastery, [subjectKey]: Math.min(100, Math.max(0, value)) },
        })),

      addMistake: (entry) =>
        mutate((prev) => ({ ...prev, mistakes: [entry, ...prev.mistakes] })),

      toggleMistakeRevision: (id) =>
        mutate((prev) => ({
          ...prev,
          mistakes: prev.mistakes.map((item) =>
            item.id === id ? { ...item, needsRevision: !item.needsRevision } : item
          ),
        })),

      deleteMistake: (id) =>
        mutate((prev) => ({
          ...prev,
          mistakes: prev.mistakes.filter((item) => item.id !== id),
        })),

      addMock: (entry) => mutate((prev) => ({ ...prev, mocks: [entry, ...prev.mocks] })),

      deleteMock: (id) =>
        mutate((prev) => ({ ...prev, mocks: prev.mocks.filter((item) => item.id !== id) })),

      toggleMilestone: (id) =>
        mutate((prev) => ({
          ...prev,
          phase2Milestones: {
            ...prev.phase2Milestones,
            [id]: !prev.phase2Milestones[id],
          },
        })),

      dismissAlert: () => mutate((prev) => ({ ...prev, alertDismissed: true })),

      resetProgress: () => mutate(() => createInitialState()),

      importState: (next) => mutate(() => normalizeState(next)),
    }),
    [mutate]
  );

  const getDayProgress = useCallback(
    (date: string): DayProgress => state.progress[date] ?? DEFAULT_PROGRESS,
    [state.progress]
  );

  return { state, actions, getDayProgress };
}
