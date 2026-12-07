// Core domain types. The question bank (bank.json) is the single source of truth
// shared with the Python toolkit in /tools, so these types mirror its shape.

export type DisciplineId =
  | 'security'
  | 'itops'
  | 'data'
  | 'insight'
  | 'ai'
  | 'customer'
  | 'delivery'
  | 'team';

export type Role = 'Owner' | 'Operations' | 'IT lead' | 'Analyst' | 'Designer' | 'Project lead' | 'Team lead';

/** Answer levels map to the four options of a question, 0 (weakest) to 3 (strongest). */
export type Level = 0 | 1 | 2 | 3;

export type CIA = 'C' | 'I' | 'A';

export interface Discipline {
  id: DisciplineId;
  index: string;
  name: string;
  short: string;
  question: string;
  frame: string;
  course: string;
}

export interface Question {
  id: string;
  discipline: DisciplineId;
  weight: 1 | 2 | 3;
  prompt: string;
  options: [string, string, string, string];
  why: string;
  framework: string;
  fix: string;
  risk?: { title: string; impact: 1 | 2 | 3 | 4 | 5; cia?: CIA[] };
  story: { title: string; points: 1 | 2 | 3 | 5 | 8; owner: Role };
  metric?: { name: string; target: string };
}

export interface Bank {
  version: string;
  roles: Role[];
  disciplines: Discipline[];
  questions: Question[];
}

/** One answer. `unsure` means the person picked "Not sure", which scores as level 0. */
export interface Answer {
  level: Level | null;
  unsure?: boolean;
  note?: string;
}

export const SECTORS = [
  'Healthcare',
  'Education',
  'Non-profit',
  'Retail',
  'Professional services',
  'Software',
  'Manufacturing',
  'Hospitality',
  'Logistics',
  'Finance',
  'Other',
] as const;
export type Sector = (typeof SECTORS)[number];

export interface OrgProfile {
  name: string;
  people: number;
  sector: Sector;
  measuredBy: string;
  assessor?: string;
}

export interface Assessment {
  id: string;
  createdAt: string; // ISO date-time
  completedAt?: string;
  profile: OrgProfile;
  answers: Record<string, Answer>;
}

export type StoryState = 'todo' | 'doing' | 'done';

export interface Workspace {
  id: string;
  createdAt: string;
  assessments: Assessment[];
  /** Board state keyed by story id (the question id the story came from). */
  board: Record<string, StoryState>;
  /** Sprint capacity in story points per two-week sprint. */
  capacity?: number;
  northStar?: { name: string; definition: string; target: string };
  charter?: TeamCharter;
  sample?: boolean;
}

export interface TeamCharter {
  purpose: string;
  norms: string[];
  decisions: string;
  cadence: string;
}

export interface Store {
  version: number;
  activeId: string | null;
  workspaces: Workspace[];
}
