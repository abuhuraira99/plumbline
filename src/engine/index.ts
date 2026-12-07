import { discipline } from './bank';
import { backlog, defaultCapacity, plan } from './roadmap';
import type { Plan, Story } from './roadmap';
import { riskRegister } from './risks';
import type { Risk } from './risks';
import { readout } from './scoring';
import type { Readout } from './scoring';
import { kpiTree } from './kpis';
import type { KpiTree } from './kpis';
import type { Assessment, Workspace } from './types';

export * from './types';
export * from './bank';
export * from './scoring';
export * from './risks';
export * from './roadmap';
export * from './kpis';
export * from './prompts';
export * from './runbooks';
export * from './share';
export * from './store';
export * from './sample';

export interface Analysis {
  readout: Readout;
  risks: Risk[];
  stories: Story[];
  plan: Plan;
  kpis: KpiTree;
  /** The three first moves, in plain words, for the top of the report. */
  firstMoves: { title: string; why: string; discipline: string }[];
}

export function analyse(a: Assessment, ws?: Pick<Workspace, 'capacity' | 'northStar'>): Analysis {
  const r = readout(a);
  const risks = riskRegister(a.answers, a.profile.people);
  const stories = backlog(a.answers);
  const capacity = ws?.capacity ?? defaultCapacity(a.profile.people);
  const p = plan(stories, capacity);
  const kpis = kpiTree(a.answers, a.profile.sector);
  if (ws?.northStar) kpis.northStar = ws.northStar;
  const firstMoves = stories.slice(0, 3).map((s) => ({ title: s.title, why: s.why, discipline: discipline(s.discipline).name }));
  return { readout: r, risks, stories, plan: p, kpis, firstMoves };
}
