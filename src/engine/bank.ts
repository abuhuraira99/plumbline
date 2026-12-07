import raw from './bank.json' with { type: 'json' };
import type { Bank, Discipline, DisciplineId, Question } from './types';

export const bank = raw as unknown as Bank;

export const disciplines: Discipline[] = bank.disciplines;
export const questions: Question[] = bank.questions;

const byId = new Map(questions.map((q) => [q.id, q]));
const disciplineById = new Map(disciplines.map((d) => [d.id, d]));

export function question(id: string): Question {
  const q = byId.get(id);
  if (!q) throw new Error(`Unknown question ${id}`);
  return q;
}

export function discipline(id: DisciplineId): Discipline {
  const d = disciplineById.get(id);
  if (!d) throw new Error(`Unknown discipline ${id}`);
  return d;
}

export function questionsFor(id: DisciplineId): Question[] {
  return questions.filter((q) => q.discipline === id);
}
