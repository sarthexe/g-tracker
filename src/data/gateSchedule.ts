import { DayPlan, StudyBlockTemplate, WeekMeta } from '../types';

export const GATE_EXAM_DATE = '2027-02-06';
export const SPRINT_START_DATE = '2026-11-29';

export const GATE_EXAM_WINDOW = [
  '2027-02-06',
  '2027-02-07',
  '2027-02-13',
  '2027-02-14',
  '2027-02-20',
  '2027-02-21',
];

export const GOAPS_ALERT = {
  id: 'goaps-2026',
  title: 'GOAPS application scrutiny closes Nov 30, 2026',
  body: 'Verify GOAPS application status — scrutiny defect rectification closes Nov 30, 2026.',
  lastVisibleDate: '2026-11-30',
};

export const WEEKDAY_BLOCKS: StudyBlockTemplate[] = [
  {
    key: 'morning',
    label: 'Morning',
    window: '2–2.5 hrs',
    minutes: 150,
    focus: 'Core Concept Learning',
  },
  {
    key: 'commute',
    label: 'Commute / Breaks',
    window: '1 hr',
    minutes: 60,
    focus: '25m GA + 35m Short Notes',
  },
  {
    key: 'night',
    label: 'Night',
    window: '45–60 mins',
    minutes: 55,
    focus: 'GateOverflow PYQs (2010–2026)',
  },
];

export const WEEKEND_BLOCKS: StudyBlockTemplate[] = [
  {
    key: 'morning',
    label: 'Morning',
    window: '3 hrs',
    minutes: 180,
    focus: 'Core Concept Learning',
  },
  {
    key: 'afternoon',
    label: 'Afternoon',
    window: '3 hrs',
    minutes: 180,
    focus: 'Remaining Concepts + Topic PYQs',
  },
  {
    key: 'evening',
    label: 'Evening',
    window: '2–3 hrs',
    minutes: 150,
    focus: 'Weekly PYQ Backlog + Short Notes',
  },
];

export const WEEKS: WeekMeta[] = [
  {
    week: 1,
    range: 'Nov 29 – Dec 6',
    domain: 'C, DS & Algorithms',
    title: 'C Programming, Data Structures & Algorithms',
    focus: 'Establish the PYQ engine: 165 targeted questions in week 1.',
  },
  {
    week: 2,
    range: 'Dec 7 – Dec 13',
    domain: 'Engineering & Discrete Math',
    title: 'Engineering & Discrete Mathematics',
    focus: 'Proof-heavy week — convert formulas into one-page recall sheets.',
  },
  {
    week: 3,
    range: 'Dec 14 – Dec 20',
    domain: 'TOC & Compiler',
    title: 'Theory of Computation & Compiler Design',
    focus: 'Closure tables and parsing tables are the highest-yield artefacts.',
  },
  {
    week: 4,
    range: 'Dec 21 – Dec 27',
    domain: 'OS & DBMS',
    title: 'Operating Systems & DBMS',
    focus: 'Numeric drills: scheduling, paging, serializability, B+ tree order.',
  },
  {
    week: 5,
    range: 'Dec 28 – Dec 31',
    domain: 'Digital Logic, COA & CN',
    title: 'Digital Logic + High-Yield COA & CN',
    focus: 'Only cache, pipelining, subnetting and TCP — nothing else.',
  },
];

export const DAY_PLANS: DayPlan[] = [
  // ---------------- Week 1 ----------------
  {
    date: '2026-11-29',
    weekday: 'Sun',
    week: 1,
    dayType: 'weekend',
    subject: 'C Programming',
    topic: 'Pointers, Arrays, Strings, Storage Classes, Recursion',
    deliverable: 'Set up GateOverflow + Short Notes notebook; solve 25 C PYQs',
    gaDrill: 'Set up GA tracker — baseline 10-question diagnostic',
    pyqTarget: 25,
    startNote: 'Start Today 1 PM',
  },
  {
    date: '2026-11-30',
    weekday: 'Mon',
    week: 1,
    dayType: 'weekday',
    subject: 'C Programming',
    topic: 'Function Pointers, Structs, Output-Tracing & Edge Cases',
    deliverable: '15 C PYQs',
    gaDrill: 'Percentages & Ratios',
    pyqTarget: 15,
  },
  {
    date: '2026-12-01',
    weekday: 'Tue',
    week: 1,
    dayType: 'weekday',
    subject: 'Data Structures',
    topic: 'Linked Lists, Stacks (Infix/Postfix) & Queues',
    deliverable: '15 DS PYQs',
    gaDrill: 'Time, Speed & Distance',
    pyqTarget: 15,
  },
  {
    date: '2026-12-02',
    weekday: 'Wed',
    week: 1,
    dayType: 'weekday',
    subject: 'Data Structures',
    topic: 'Binary Trees, Traversals, BST & AVL Rotation Basics',
    deliverable: '15 Trees PYQs',
    gaDrill: 'Time & Work',
    pyqTarget: 15,
  },
  {
    date: '2026-12-03',
    weekday: 'Thu',
    week: 1,
    dayType: 'weekday',
    subject: 'Data Structures',
    topic: 'Binary Heaps (Build-Heap, Heapify) & Hashing (Chaining, Open Addressing)',
    deliverable: '15 Heap/Hash PYQs',
    gaDrill: 'Number Systems',
    pyqTarget: 15,
  },
  {
    date: '2026-12-04',
    weekday: 'Fri',
    week: 1,
    dayType: 'weekday',
    subject: 'Algorithms',
    topic: 'Asymptotic Notation (O, Ω, Θ) & Recurrence Relations (Master Theorem)',
    deliverable: '15 Complexity PYQs',
    gaDrill: 'Logarithms & Powers',
    pyqTarget: 15,
  },
  {
    date: '2026-12-05',
    weekday: 'Sat',
    week: 1,
    dayType: 'weekend',
    subject: 'Algorithms',
    topic:
      'Sorting & Searching (Quick, Merge, Counting) + Divide & Conquer + Greedy (Huffman, MST, Dijkstra)',
    deliverable: '35–40 Algo PYQs',
    gaDrill: 'Verbal (Grammar & Vocab)',
    pyqTarget: 40,
  },
  {
    date: '2026-12-06',
    weekday: 'Sun',
    week: 1,
    dayType: 'weekend',
    subject: 'Algorithms',
    topic:
      'Dynamic Programming (LCS, Matrix Chain, 0/1 Knapsack) + Graph Traversals (BFS, DFS, Topological Sort)',
    deliverable: 'Clear Week 1 PYQ backlog + 1-hour C/DS/Algo notes revision',
    gaDrill: 'Mixed GA catch-up',
    pyqTarget: 25,
  },

  // ---------------- Week 2 ----------------
  {
    date: '2026-12-07',
    weekday: 'Mon',
    week: 2,
    dayType: 'weekday',
    subject: 'Discrete Math',
    topic: 'Propositional Logic & First-Order Logic (Quantifiers, Equivalences)',
    deliverable: '15 Logic PYQs',
    gaDrill: 'Permutations & Combinations',
    pyqTarget: 15,
  },
  {
    date: '2026-12-08',
    weekday: 'Tue',
    week: 2,
    dayType: 'weekday',
    subject: 'Discrete Math',
    topic: 'Sets, Relations (Equivalence, Partial Orders), Functions & Lattices',
    deliverable: '15 Set/Relation PYQs',
    gaDrill: 'Probability Basics',
    pyqTarget: 15,
  },
  {
    date: '2026-12-09',
    weekday: 'Wed',
    week: 2,
    dayType: 'weekday',
    subject: 'Discrete Math',
    topic:
      'Combinatorics — Counting, Pigeonhole Principle, Recurrences & Generating Functions',
    deliverable: '15 Combinatorics PYQs',
    gaDrill: 'Data Interpretation',
    pyqTarget: 15,
  },
  {
    date: '2026-12-10',
    weekday: 'Thu',
    week: 2,
    dayType: 'weekday',
    subject: 'Discrete Math',
    topic:
      'Graph Theory — Handshaking, Connectivity, Coloring, Matching, Planar & Euler/Hamilton Graphs',
    deliverable: '15 Graph Theory PYQs',
    gaDrill: 'Spatial Aptitude',
    pyqTarget: 15,
  },
  {
    date: '2026-12-11',
    weekday: 'Fri',
    week: 2,
    dayType: 'weekday',
    subject: 'Linear Algebra',
    topic: 'Matrices, Determinants, Rank & Systems of Linear Equations',
    deliverable: '15 Linear Algebra PYQs',
    gaDrill: 'Averages & Mixtures',
    pyqTarget: 15,
  },
  {
    date: '2026-12-12',
    weekday: 'Sat',
    week: 2,
    dayType: 'weekend',
    subject: 'Linear Algebra & Calculus',
    topic:
      'Eigenvalues, Eigenvectors, LU Decomposition + Calculus (Limits, Continuity, Maxima/Minima, MVT, Integration)',
    deliverable: '35–40 LA & Calculus PYQs',
    gaDrill: 'Reading Comprehension',
    pyqTarget: 40,
  },
  {
    date: '2026-12-13',
    weekday: 'Sun',
    week: 2,
    dayType: 'weekend',
    subject: 'Probability & Statistics',
    topic:
      "Conditional Probability, Bayes' Theorem, Random Variables & Distributions (Uniform, Normal, Binomial, Poisson, Exponential)",
    deliverable: 'Clear Week 2 PYQ backlog + consolidate all Math formulas',
    gaDrill: 'Mixed GA catch-up',
    pyqTarget: 25,
  },

  // ---------------- Week 3 ----------------
  {
    date: '2026-12-14',
    weekday: 'Mon',
    week: 3,
    dayType: 'weekday',
    subject: 'Theory of Computation',
    topic: 'DFA, NFA, Minimization, Regular Expressions & Equivalence',
    deliverable: '15 FA/RE PYQs',
    gaDrill: 'Clocks & Calendars',
    pyqTarget: 15,
  },
  {
    date: '2026-12-15',
    weekday: 'Tue',
    week: 3,
    dayType: 'weekday',
    subject: 'Theory of Computation',
    topic: 'Closure Properties of Regular Languages, Pumping Lemma, Myhill-Nerode',
    deliverable: '15 Regular Language PYQs',
    gaDrill: 'Series & Sequences',
    pyqTarget: 15,
  },
  {
    date: '2026-12-16',
    weekday: 'Wed',
    week: 3,
    dayType: 'weekday',
    subject: 'Theory of Computation',
    topic: 'Context-Free Grammars (CFG), Ambiguity, CNF & Pushdown Automata (PDA)',
    deliverable: '15 CFG/PDA PYQs',
    gaDrill: 'Venn Diagrams & Syllogisms',
    pyqTarget: 15,
  },
  {
    date: '2026-12-17',
    weekday: 'Thu',
    week: 3,
    dayType: 'weekday',
    subject: 'Theory of Computation',
    topic: "Turing Machines, Decidability, Undecidability (Rice's Theorem) & Master Closure Table",
    deliverable: '15 Undecidability PYQs',
    gaDrill: 'Blood Relations & Coding',
    pyqTarget: 15,
  },
  {
    date: '2026-12-18',
    weekday: 'Fri',
    week: 3,
    dayType: 'weekday',
    subject: 'Compiler Design',
    topic: 'Lexical Analysis, Top-Down Parsing (LL(1), First & Follow sets)',
    deliverable: '15 Parsing PYQs',
    gaDrill: 'Geometry & Mensuration',
    pyqTarget: 15,
  },
  {
    date: '2026-12-19',
    weekday: 'Sat',
    week: 3,
    dayType: 'weekend',
    subject: 'Compiler Design',
    topic:
      'Bottom-Up Parsing (LR(0), SLR, LALR, CLR) & Syntax-Directed Translation (SDT)',
    deliverable: '35–40 Compiler PYQs',
    gaDrill: 'Mixed 15-mark PYQ set',
    pyqTarget: 40,
  },
  {
    date: '2026-12-20',
    weekday: 'Sun',
    week: 3,
    dayType: 'weekend',
    subject: 'Compiler Design',
    topic:
      'Intermediate Code (3-Address Code, DAG), Runtime Environments & Data Flow Analysis (Liveness, Constant Propagation, CSE)',
    deliverable: 'Clear Week 3 PYQ backlog + revise TOC/CD + Week 1–2 short notes',
    gaDrill: 'Mixed GA catch-up',
    pyqTarget: 25,
  },

  // ---------------- Week 4 ----------------
  {
    date: '2026-12-21',
    weekday: 'Mon',
    week: 4,
    dayType: 'weekday',
    subject: 'Operating Systems',
    topic: 'Processes, Threads, System Calls (fork), CPU Scheduling (FCFS, SJF, SRTF, RR)',
    deliverable: '15 Scheduling/fork PYQs',
    gaDrill: 'Mixed PYQs',
    pyqTarget: 15,
  },
  {
    date: '2026-12-22',
    weekday: 'Tue',
    week: 4,
    dayType: 'weekday',
    subject: 'Operating Systems',
    topic: "Concurrency, Synchronization (Semaphores, Peterson's) & Deadlocks (Banker's, RAG)",
    deliverable: '15 Sync/Deadlock PYQs',
    gaDrill: 'Mixed PYQs',
    pyqTarget: 15,
  },
  {
    date: '2026-12-23',
    weekday: 'Wed',
    week: 4,
    dayType: 'weekday',
    subject: 'Operating Systems',
    topic: 'Memory Management (Contiguous, Paging, Multilevel Paging, TLB, Effective Access Time)',
    deliverable: '15 Paging PYQs',
    gaDrill: 'Mixed PYQs',
    pyqTarget: 15,
  },
  {
    date: '2026-12-24',
    weekday: 'Thu',
    week: 4,
    dayType: 'weekday',
    subject: 'Operating Systems',
    topic: 'Virtual Memory (Page Replacement: LRU, FIFO, Optimal; Thrashing) & File Systems (Inodes)',
    deliverable: '15 VM/File PYQs',
    gaDrill: 'Mixed PYQs',
    pyqTarget: 15,
  },
  {
    date: '2026-12-25',
    weekday: 'Fri',
    week: 4,
    dayType: 'weekday',
    subject: 'DBMS',
    topic: 'ER Model, Relational Algebra & Tuple Relational Calculus',
    deliverable: '20 ER/RA PYQs + quick OS revision',
    gaDrill: 'Mixed PYQs',
    pyqTarget: 20,
  },
  {
    date: '2026-12-26',
    weekday: 'Sat',
    week: 4,
    dayType: 'weekend',
    subject: 'DBMS',
    topic:
      'SQL (Joins, Nested/Correlated Queries, Group By/Having) + Functional Dependencies & Normalization (1NF–BCNF, Lossless Join, Dependency Preservation)',
    deliverable: '40 SQL & Normalization PYQs',
    gaDrill: 'Mixed 15-mark set',
    pyqTarget: 40,
  },
  {
    date: '2026-12-27',
    weekday: 'Sun',
    week: 4,
    dayType: 'weekend',
    subject: 'DBMS',
    topic:
      'Transactions, Conflict/View Serializability, Recoverability, Concurrency Control (2PL, Timestamp) + Indexing (B and B+ Trees)',
    deliverable: 'Clear Week 4 PYQ backlog + full OS & DBMS short-note review',
    gaDrill: 'Mixed GA catch-up',
    pyqTarget: 25,
  },

  // ---------------- Week 5 ----------------
  {
    date: '2026-12-28',
    weekday: 'Mon',
    week: 5,
    dayType: 'weekday',
    subject: 'Digital Logic',
    topic: "Number Representation (2's Complement, IEEE 754 Floating Point), Boolean Algebra & K-Maps",
    deliverable: '20 Digital Logic PYQs',
    gaDrill: 'Mixed PYQs',
    pyqTarget: 20,
  },
  {
    date: '2026-12-29',
    weekday: 'Tue',
    week: 5,
    dayType: 'weekday',
    subject: 'Digital Logic',
    topic: 'Combinational Circuits (MUX, Decoders, Adders) & Sequential Circuits (Flip-Flops, Counters)',
    deliverable: '20 Circuit PYQs',
    gaDrill: 'Mixed PYQs',
    pyqTarget: 20,
  },
  {
    date: '2026-12-30',
    weekday: 'Wed',
    week: 5,
    dayType: 'weekday',
    subject: 'COA High-Yield',
    topic:
      'Memory Hierarchy, Cache Mapping (Direct, Set-Associative, Fully Associative) & Instruction Pipelining (Hazards, Speedup, Stalls)',
    deliverable: '20 Cache & Pipelining PYQs',
    gaDrill: 'Mixed PYQs',
    pyqTarget: 20,
  },
  {
    date: '2026-12-31',
    weekday: 'Thu',
    week: 5,
    dayType: 'weekday',
    subject: 'Computer Networks High-Yield',
    topic:
      'IPv4 Addressing, CIDR Subnetting, Fragmentation, NAT + TCP Flow & Congestion Control (Sliding Window, AIMD)',
    deliverable: '20 Subnetting & TCP PYQs + Jan 1 Mock Phase setup',
    gaDrill: 'Mixed PYQs',
    pyqTarget: 20,
  },
];


export function getWeekMeta(week: number): WeekMeta {
  return WEEKS.find((w) => w.week === week) ?? WEEKS[0];
}

export function getBlocksForDay(plan: DayPlan): StudyBlockTemplate[] {
  return plan.dayType === 'weekend' ? WEEKEND_BLOCKS : WEEKDAY_BLOCKS;
}

export function getBlockDetail(plan: DayPlan, blockKey: string): string {
  switch (blockKey) {
    case 'morning':
      return plan.topic;
    case 'commute':
      return `25m GA: ${plan.gaDrill} · 35m short notes`;
    case 'night':
      return `GateOverflow PYQs on ${plan.subject} — today's topic only`;
    case 'afternoon':
      return `Finish ${plan.topic} + topic-wise PYQs`;
    case 'evening':
      return plan.deliverable;
    default:
      return plan.topic;
  }
}
