import { questions } from './bank';
import type { Answer, CIA, DisciplineId, Question, Role } from './types';

export type Severity = 'critical' | 'high' | 'medium' | 'low';

export interface Risk {
  id: string; // e.g. R-SEC-02
  questionId: string;
  discipline: DisciplineId;
  title: string;
  likelihood: number; // 1 to 5
  impact: number; // 1 to 5
  score: number; // likelihood × impact, 1 to 25
  severity: Severity;
  cia: CIA[];
  framework: string;
  cause: string; // the answer that raised it
  mitigation: string;
  owner: Role;
  unsure: boolean;
}

export const SEVERITY_ORDER: Severity[] = ['critical', 'high', 'medium', 'low'];

export function severityFor(score: number): Severity {
  if (score >= 15) return 'critical';
  if (score >= 10) return 'high';
  if (score >= 5) return 'medium';
  return 'low';
}

/**
 * Likelihood comes from the answer: no control at all is very likely to bite,
 * a partial control is likely, and "Not sure" is treated as no control,
 * because a control nobody can confirm cannot be relied on.
 */
export function likelihoodFor(answer: Answer | undefined): number | null {
  if (!answer) return null;
  if (answer.unsure) return 4;
  if (answer.level === 0) return 4;
  if (answer.level === 1) return 3;
  return null; // levels 2 and 3 are treated as controlled
}

/** Larger organisations have more people, devices and accounts exposed, so impact rises by one at 50+ people. */
export function impactFor(q: Question, people: number): number {
  const base = q.risk?.impact ?? 2;
  return Math.min(5, base + (people >= 50 ? 1 : 0));
}

export function riskRegister(answers: Record<string, Answer>, people: number): Risk[] {
  const out: Risk[] = [];
  for (const q of questions) {
    if (!q.risk) continue;
    const a = answers[q.id];
    const likelihood = likelihoodFor(a);
    if (likelihood === null) continue;
    const impact = impactFor(q, people);
    const score = likelihood * impact;
    out.push({
      id: `R-${q.id}`,
      questionId: q.id,
      discipline: q.discipline,
      title: q.risk.title,
      likelihood,
      impact,
      score,
      severity: severityFor(score),
      cia: q.risk.cia ?? [],
      framework: q.framework,
      cause: a?.unsure ? 'Not sure' : q.options[a?.level ?? 0],
      mitigation: q.fix,
      owner: q.story.owner,
      unsure: Boolean(a?.unsure),
    });
  }
  return out.sort((x, y) => y.score - x.score || y.impact - x.impact || x.id.localeCompare(y.id));
}

/** 5×5 heat grid: cells[impact-1][likelihood-1] holds the risk ids in that cell. */
export function heatGrid(risks: Risk[]): string[][][] {
  const grid: string[][][] = Array.from({ length: 5 }, () => Array.from({ length: 5 }, () => [] as string[]));
  for (const r of risks) grid[r.impact - 1]![r.likelihood - 1]!.push(r.id);
  return grid;
}
