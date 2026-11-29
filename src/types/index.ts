export type ViewId = 'today' | 'calendar' | 'syllabus' | 'mistakes' | 'phase2';

export type DayType = 'weekday' | 'weekend';

export type AccuracyTag = 'untagged' | 'high' | 'mixed' | 'low';

export type MockType = 'Subject' | 'FLT';

export type QuestionType = 'MCQ' | 'NAT' | 'MSQ';

export type FailureReason =
  | 'Concept Gap'
  | 'Silly Calc'
  | 'Missed Edge Case'
  | 'MSQ Trap';

export type SyllabusTier =
  | 'Non-negotiable'
  | 'Tier 1'
  | 'Tier 2'
  | 'Selective';

export interface StudyBlockTemplate {
  key: 'morning' | 'commute' | 'night' | 'afternoon' | 'evening';
  label: string;
  window: string;
  minutes: number;
  focus: string;
}

export interface DayPlan {
  /** IST calendar date, YYYY-MM-DD */
  date: string;
  weekday: string;
  week: 1 | 2 | 3 | 4 | 5;
  dayType: DayType;
  subject: string;
  headline: string;
  subtopics: string[];
  deliverable: string;
  gaDrill: string;
  pyqTarget: number;
  startNote?: string;
}

export interface WeekMeta {
  week: 1 | 2 | 3 | 4 | 5;
  range: string;
  domain: string;
  title: string;
  focus: string;
}

export interface DayProgress {
  completedBlocks: string[];
  pyqSolved: number;
  accuracy: AccuracyTag;
}

export interface MistakeEntry {
  id: string;
  createdAt: string;
  subject: string;
  source: string;
  questionType: QuestionType;
  reason: FailureReason;
  takeaway: string;
  needsRevision: boolean;
}

export interface MockEntry {
  id: string;
  date: string;
  name: string;
  type: MockType;
  score: number;
  accuracy: number;
  attempted: number;
  mcq: number;
  nat: number;
  msq: number;
}

export interface SyllabusBlueprintRow {
  key: string;
  subject: string;
  weight: string;
  targetMin: number;
  targetMax: number;
  tier: SyllabusTier;
  note: string;
}

export interface Phase2Milestone {
  id: string;
  window: string;
  title: string;
  detail: string;
  items: string[];
}

export interface GateState {
  schemaVersion: number;
  alertDismissed: boolean;
  progress: Record<string, DayProgress>;
  mastery: Record<string, number>;
  mistakes: MistakeEntry[];
  mocks: MockEntry[];
  phase2Milestones: Record<string, boolean>;
}

export interface WarRoomBackup {
  app: string;
  schemaVersion: number;
  exportedAt: string;
  state: GateState;
}
