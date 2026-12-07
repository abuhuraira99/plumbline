import { disciplines, questions, questionsFor } from './bank';
import type { Answer, Assessment, DisciplineId } from './types';

export interface DisciplineScore {
  id: DisciplineId;
  /** 0 to 100, weighted by question weight. Unanswered questions are left out; "Not sure" counts as 0. */
  score: number;
  /** Share of the discipline's questions that have an answer, 0 to 1. */
  coverage: number;
  answered: number;
  total: number;
  unsure: number;
}

export interface Readout {
  overall: number;
  coverage: number;
  /** Degrees the organisation leans off true vertical; 0 is plumb. Drawn by the elevation. */
  lean: number;
  band: Band;
  disciplines: DisciplineScore[];
  weakest: DisciplineScore[];
  strongest: DisciplineScore[];
}

export type Band = 'plumb' | 'true' | 'drifting' | 'out';

export const BANDS: Record<Band, { label: string; min: number; note: string }> = {
  plumb: { label: 'Plumb', min: 80, note: 'Standing straight. Keep measuring.' },
  true: { label: 'Mostly true', min: 60, note: 'Sound, with a few courses to correct.' },
  drifting: { label: 'Drifting', min: 40, note: 'Leaning in places that will show under load.' },
  out: { label: 'Out of true', min: 0, note: 'Fragile. Start with the top three fixes.' },
};

export function bandFor(score: number): Band {
  if (score >= BANDS.plumb.min) return 'plumb';
  if (score >= BANDS.true.min) return 'true';
  if (score >= BANDS.drifting.min) return 'drifting';
  return 'out';
}

/** Maximum lean drawn for a score of 0, in degrees. */
export const MAX_LEAN = 9;

export function leanFor(score: number): number {
  const clamped = Math.max(0, Math.min(100, score));
  return Math.round(((100 - clamped) / 100) * MAX_LEAN * 10) / 10;
}

export function levelValue(a: Answer | undefined): number | null {
  if (!a) return null;
  if (a.unsure) return 0;
  if (a.level === null || a.level === undefined) return null;
  return a.level / 3;
}

export function scoreDiscipline(id: DisciplineId, answers: Record<string, Answer>): DisciplineScore {
  const qs = questionsFor(id);
  let weighted = 0;
  let weights = 0;
  let answered = 0;
  let unsure = 0;
  for (const q of qs) {
    const a = answers[q.id];
    const v = levelValue(a);
    if (v === null) continue;
    answered += 1;
    if (a?.unsure) unsure += 1;
    weighted += v * q.weight;
    weights += q.weight;
  }
  return {
    id,
    score: weights === 0 ? 0 : Math.round((weighted / weights) * 100),
    coverage: qs.length === 0 ? 0 : answered / qs.length,
    answered,
    total: qs.length,
    unsure,
  };
}

export function readout(assessment: Pick<Assessment, 'answers'>): Readout {
  const scores = disciplines.map((d) => scoreDiscipline(d.id, assessment.answers));
  const scored = scores.filter((s) => s.answered > 0);
  const overall = scored.length === 0 ? 0 : Math.round(scored.reduce((sum, s) => sum + s.score, 0) / scored.length);
  const answered = scores.reduce((n, s) => n + s.answered, 0);
  const sorted = [...scored].sort((a, b) => a.score - b.score);
  return {
    overall,
    coverage: answered / questions.length,
    lean: leanFor(overall),
    band: bandFor(overall),
    disciplines: scores,
    weakest: sorted.slice(0, 3),
    strongest: sorted.slice(-3).reverse(),
  };
}

export function progress(answers: Record<string, Answer>): { answered: number; total: number } {
  const answered = questions.filter((q) => levelValue(answers[q.id]) !== null).length;
  return { answered, total: questions.length };
}

export interface Delta {
  id: DisciplineId;
  before: number;
  after: number;
  change: number;
}

/** Compare two assessments discipline by discipline. */
export function compare(before: Pick<Assessment, 'answers'>, after: Pick<Assessment, 'answers'>): Delta[] {
  const a = readout(before);
  const b = readout(after);
  return disciplines.map((d, i) => {
    const x = a.disciplines[i]?.score ?? 0;
    const y = b.disciplines[i]?.score ?? 0;
    return { id: d.id, before: x, after: y, change: y - x };
  });
}
