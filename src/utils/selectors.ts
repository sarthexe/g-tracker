import { DAY_PLANS, getBlockDetail, getBlocksForDay } from '../data/gateSchedule';
import { SYLLABUS_BLUEPRINT } from '../data/gateSyllabus';
import { DayPlan, DayProgress, GateState } from '../types';
import { getTodayISO } from './date';

export type DayStatus = 'done' | 'partial' | 'backlog' | 'upcoming' | 'today';

export interface ResolvedBlock {
  key: string;
  label: string;
  window: string;
  minutes: number;
  focus: string;
  detail: string;
}

export function getProgress(state: GateState, date: string): DayProgress {
  return state.progress[date] ?? { completedBlocks: [], pyqSolved: 0, accuracy: 'untagged' };
}

export function getBlockKeys(plan: DayPlan): string[] {
  return getBlocksForDay(plan).map((block) => block.key);
}

export function resolveBlocks(plan: DayPlan): ResolvedBlock[] {
  return getBlocksForDay(plan).map((block) => ({
    ...block,
    detail: getBlockDetail(plan, block.key),
  }));
}

export function getDayStatus(
  state: GateState,
  plan: DayPlan,
  today: string = getTodayISO()
): DayStatus {
  const progress = getProgress(state, plan.date);
  const blockKeys = getBlockKeys(plan);
  const completed = blockKeys.filter((key) => progress.completedBlocks.includes(key)).length;

  if (blockKeys.length > 0 && completed >= blockKeys.length) return 'done';
  if (plan.date === today) return 'today';
  if (plan.date > today) return completed > 0 ? 'partial' : 'upcoming';
  return completed > 0 ? 'partial' : 'backlog';
}

export function getSprintDayNumber(date: string): number {
  const index = DAY_PLANS.findIndex((plan) => plan.date === date);
  return index === -1 ? 0 : index + 1;
}

export function getWeekStats(state: GateState, week: number) {
  const plans = DAY_PLANS.filter((plan) => plan.week === week);
  const pyqTarget = plans.reduce((acc, plan) => acc + plan.pyqTarget, 0);
  const pyqSolved = plans.reduce((acc, plan) => acc + getProgress(state, plan.date).pyqSolved, 0);

  const daysDone = plans.filter((plan) => getDayStatus(state, plan) === 'done').length;
  const blocksTotal = plans.reduce((acc, plan) => acc + getBlockKeys(plan).length, 0);
  const blocksDone = plans.reduce((acc, plan) => {
    const progress = getProgress(state, plan.date);
    return acc + getBlockKeys(plan).filter((key) => progress.completedBlocks.includes(key)).length;
  }, 0);

  return {
    pyqTarget,
    pyqSolved,
    daysDone,
    daysTotal: plans.length,
    blocksDone,
    blocksTotal,
    completionPct: blocksTotal > 0 ? Math.round((blocksDone / blocksTotal) * 100) : 0,
  };
}


/**
 * Backlog guardrail: previous sprint days that still have unchecked blocks.
 */
export function getBacklogDays(state: GateState, today: string = getTodayISO()): DayPlan[] {
  return DAY_PLANS.filter((plan) => {
    if (plan.date >= today) return false;
    const progress = getProgress(state, plan.date);
    return getBlockKeys(plan).some((key) => !progress.completedBlocks.includes(key));
  });
}

export function getProjectedMarks(state: GateState) {
  let projected = 0;
  let targetMin = 0;
  let targetMax = 0;

  for (const row of SYLLABUS_BLUEPRINT) {
    const mastery = state.mastery[row.key];
    const ratio = typeof mastery === 'number' ? mastery / 100 : 0;
    projected += ratio * ((row.targetMin + row.targetMax) / 2);
    targetMin += row.targetMin;
    targetMax += row.targetMax;
  }

  return {
    projected: Math.round(projected * 10) / 10,
    targetMin,
    targetMax,
  };
}

export function getSyllabusCoverage(state: GateState): number {
  const values = SYLLABUS_BLUEPRINT.map((row) => state.mastery[row.key] ?? 0);
  const total = values.reduce((acc, value) => acc + value, 0);
  return Math.round((total / (values.length * 100)) * 100);
}

export interface TierProgress {
  key: string;
  label: string;
  mastery: number;
  targetMin: number;
  targetMax: number;
  projected: number;
}

/** Per-tier rollup used by the projected-marks gauge. */
export function getTierProgress(state: GateState): TierProgress[] {
  const groups: Array<{ key: string; label: string; tiers: string[] }> = [
    { key: 'ga', label: 'General Aptitude', tiers: ['Non-negotiable'] },
    { key: 'tier1', label: 'Tier 1', tiers: ['Tier 1'] },
    { key: 'tier2', label: 'Tier 2', tiers: ['Tier 2'] },
    { key: 'selective', label: 'High-Yield Only', tiers: ['Selective'] },
  ];

  return groups.map((group) => {
    const rows = SYLLABUS_BLUEPRINT.filter((row) => group.tiers.includes(row.tier));
    const masterySum = rows.reduce((acc, row) => acc + (state.mastery[row.key] ?? 0), 0);
    const targetMin = rows.reduce((acc, row) => acc + row.targetMin, 0);
    const targetMax = rows.reduce((acc, row) => acc + row.targetMax, 0);
    const projected = rows.reduce(
      (acc, row) =>
        acc + ((state.mastery[row.key] ?? 0) / 100) * ((row.targetMin + row.targetMax) / 2),
      0
    );

    return {
      key: group.key,
      label: group.label,
      mastery: rows.length > 0 ? Math.round(masterySum / rows.length) : 0,
      targetMin,
      targetMax,
      projected: Math.round(projected * 10) / 10,
    };
  });
}
