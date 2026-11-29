import { Phase2Milestone, SyllabusBlueprintRow } from '../types';

export const TARGET_BAND = { min: 60, max: 70 };
export const TARGET_FLOOR = 65;

export const SYLLABUS_BLUEPRINT: SyllabusBlueprintRow[] = [
  {
    key: 'ga',
    subject: 'General Aptitude',
    weight: '15',
    targetMin: 13,
    targetMax: 14,
    tier: 'Non-negotiable',
    note: 'Daily 25m in the commute block. Never skip — cheapest 13 marks on the paper.',
  },
  {
    key: 'c-ds-algo',
    subject: 'C, DS & Algorithms',
    weight: '15–18',
    targetMin: 12,
    targetMax: 14,
    tier: 'Tier 1',
    note: 'Week 1. Code-tracing accuracy matters more than solving new problems.',
  },
  {
    key: 'math',
    subject: 'Engineering & Discrete Math',
    weight: '13–15',
    targetMin: 10,
    targetMax: 12,
    tier: 'Tier 1',
    note: 'Week 2. Formula sheet + Bayes/Master Theorem drills.',
  },
  {
    key: 'toc-cd',
    subject: 'TOC + Compiler Design',
    weight: '10–12',
    targetMin: 8,
    targetMax: 10,
    tier: 'Tier 1',
    note: 'Week 3. Closure table and First/Follow sets are guaranteed marks.',
  },
  {
    key: 'os',
    subject: 'Operating Systems',
    weight: '8–10',
    targetMin: 6,
    targetMax: 8,
    tier: 'Tier 2',
    note: 'Week 4. Scheduling + paging numerics carry the section.',
  },
  {
    key: 'dbms',
    subject: 'DBMS',
    weight: '7–9',
    targetMin: 6,
    targetMax: 7,
    tier: 'Tier 2',
    note: 'Week 4. Normalization, serializability, B+ tree order.',
  },
  {
    key: 'dl',
    subject: 'Digital Logic',
    weight: '5–6',
    targetMin: 4,
    targetMax: 5,
    tier: 'Tier 2',
    note: 'Week 5. K-maps, floating point, flip-flop counters.',
  },
  {
    key: 'coa-cn',
    subject: 'COA & CN (High-Yield Only)',
    weight: '15–18',
    targetMin: 3,
    targetMax: 5,
    tier: 'Selective',
    note: 'Only cache, pipelining, IPv4 subnetting and TCP. Everything else is skipped.',
  },
];

export const DROPPED_SYLLABUS = {
  skipped: [
    'Full COA outside Cache and Instruction Pipelining',
    'Full CN outside IPv4 Subnetting and TCP flow/congestion control',
    'Secondary storage, magnetic disks, disk scheduling derivations',
    'COA memory hierarchy deep-dives beyond cache mapping numerics',
  ],
  removedInGate2027: [
    'COA — Secondary Storage / Magnetic Disk',
    'CN — ARP, ICMP, DHCP',
    'CN — SMTP, FTP',
    'CN — UDP',
  ],
};

export const PHASE2_MILESTONES: Phase2Milestone[] = [
  {
    id: 'p2-a',
    window: 'Jan 1 – Jan 10',
    title: 'Subject-Wise Test Block',
    detail: 'Two subject tests per day, mistake notebook updated the same night.',
    items: [
      '2 subject-wise tests per day (morning + evening)',
      'Every wrong answer logged in Mistake Notebook within 10 minutes',
      'Benchmark Full-Length Mock on Jan 5',
      'Benchmark Full-Length Mock on Jan 10',
      'Rotate Tier 1 → Tier 2 subjects; no new Tier 3 topics',
    ],
  },
  {
    id: 'p2-b',
    window: 'Jan 11 – Jan 28',
    title: 'Alternate-Day FLT Sprint',
    detail: 'Strict 3-hour exam slot, then 3 hours of same-day analysis. No exceptions.',
    items: [
      '10–12 Full-Length Tests, alternate days, strict 3-hour slot',
      '3-hour same-day analysis: every error tagged and reworked',
      'Off-days: short notes, bookmarked PYQs, GA drills',
      'Track score trend against the 60–70 band',
      'Sleep cycle locked to the 9:30 AM shift rhythm',
    ],
  },
  {
    id: 'p2-c',
    window: 'Jan 29 – Exam Day',
    title: 'Lock-In & Exam Readiness',
    detail: 'Zero new topics. Only recall, formula sheets, and sleep alignment.',
    items: [
      'Zero new topics from Jan 29 onwards',
      '2× Mistake Notebook revision (full pass each time)',
      'Formula sheet revision every alternate day',
      'Re-attempt only bookmarked PYQs from Weeks 1–5',
      'Sleep-cycle alignment: wake 7:00 AM, sleep by 12:00 AM',
      'Exam-day logistics: admit card, ID, virtual calculator practice',
    ],
  },
];

export const BACKLOG_RULE =
  'Never carry >1 day of backlog — skip the lecture video and jump straight to GateOverflow solved PYQs.';

export const CALCULATOR_RULE = 'Use GATE Virtual Calculator only.';
