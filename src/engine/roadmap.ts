import { questions } from './bank';
import { likelihoodFor } from './risks';
import type { Answer, DisciplineId, Role, StoryState } from './types';

export interface Story {
  id: string; // the question id it came from
  discipline: DisciplineId;
  title: string;
  owner: Role;
  points: number;
  /** Value of closing the gap: weight × gap × risk impact. */
  value: number;
  /** value ÷ points, the order in which work is pulled (cost of delay over size). */
  priority: number;
  acceptance: string;
  why: string;
  fromRisk: boolean;
}

export interface Sprint {
  number: number;
  startDay: number; // day offset from plan start
  stories: Story[];
  points: number;
}

export interface Plan {
  capacity: number;
  sprints: Sprint[];
  later: Story[];
  totalPoints: number;
}

export const SPRINT_DAYS = 14;
export const SPRINT_COUNT = 6; // 12 weeks: a 90-day plan

/**
 * Default capacity in story points per two-week sprint. Small organisations have
 * little spare time for improvement work, so it grows slowly with headcount.
 */
export function defaultCapacity(people: number): number {
  return Math.max(5, Math.min(21, Math.round(5 + Math.sqrt(Math.max(1, people)) * 1.6)));
}

export function backlog(answers: Record<string, Answer>): Story[] {
  const out: Story[] = [];
  for (const q of questions) {
    const a = answers[q.id];
    if (!a) continue;
    const level = a.unsure ? 0 : a.level;
    if (level === null || level === undefined || level >= 3) continue;
    const gap = 3 - level;
    const fromRisk = Boolean(q.risk) && likelihoodFor(a) !== null;
    const impact = q.risk?.impact ?? 2;
    const value = q.weight * gap * impact;
    out.push({
      id: q.id,
      discipline: q.discipline,
      title: q.story.title,
      owner: q.story.owner,
      points: q.story.points,
      value,
      priority: Math.round((value / q.story.points) * 100) / 100,
      acceptance: q.fix,
      why: q.why,
      fromRisk,
    });
  }
  return out.sort((x, y) => y.priority - x.priority || y.value - x.value || x.id.localeCompare(y.id));
}

/** Greedy fill: highest priority first, each sprint up to capacity; anything left goes to "Later". */
export function plan(stories: Story[], capacity: number): Plan {
  const sprints: Sprint[] = Array.from({ length: SPRINT_COUNT }, (_, i) => ({
    number: i + 1,
    startDay: i * SPRINT_DAYS,
    stories: [],
    points: 0,
  }));
  const later: Story[] = [];
  for (const s of stories) {
    const target = sprints.find((sp) => sp.points + s.points <= capacity);
    if (target) {
      target.stories.push(s);
      target.points += s.points;
    } else {
      later.push(s);
    }
  }
  return { capacity, sprints, later, totalPoints: stories.reduce((n, s) => n + s.points, 0) };
}

export function boardColumns(stories: Story[], board: Record<string, StoryState>): Record<StoryState, Story[]> {
  const cols: Record<StoryState, Story[]> = { todo: [], doing: [], done: [] };
  for (const s of stories) cols[board[s.id] ?? 'todo'].push(s);
  return cols;
}

function csvCell(v: string | number): string {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** CSV that imports into Trello, Jira, Asana or a spreadsheet. */
export function backlogCsv(p: Plan, board: Record<string, StoryState>): string {
  const rows: (string | number)[][] = [['Summary', 'Sprint', 'Owner', 'Story points', 'Priority', 'Status', 'Acceptance', 'Discipline', 'Source']];
  for (const sp of p.sprints) {
    for (const s of sp.stories) rows.push([s.title, `Sprint ${sp.number}`, s.owner, s.points, s.priority, board[s.id] ?? 'todo', s.acceptance, s.discipline, s.id]);
  }
  for (const s of p.later) rows.push([s.title, 'Later', s.owner, s.points, s.priority, board[s.id] ?? 'todo', s.acceptance, s.discipline, s.id]);
  return rows.map((r) => r.map(csvCell).join(',')).join('\n');
}
