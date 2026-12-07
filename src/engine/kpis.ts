import { disciplines, questions } from './bank';
import type { Answer, DisciplineId, Sector } from './types';

export interface Metric {
  name: string;
  target: string;
  source: string; // where the number comes from
  cadence: 'Weekly' | 'Monthly' | 'Quarterly';
  questionId?: string;
}

export interface KpiNode {
  discipline: DisciplineId;
  metric: Metric;
  /** True when this metric tracks an open gap from the assessment. */
  gap: boolean;
}

export interface KpiTree {
  northStar: { name: string; definition: string; target: string };
  drivers: KpiNode[];
}

/** Suggested north-star metrics by sector. The organisation can rename it in the app. */
export const NORTH_STARS: Record<Sector, { name: string; definition: string }> = {
  Healthcare: { name: 'Patients seen without a repeat visit for the same issue', definition: 'Visits resolved first time ÷ all visits, per month' },
  Education: { name: 'Learners progressing to the next level on time', definition: 'Learners meeting the term goal ÷ enrolled learners' },
  'Non-profit': { name: 'People reached with a completed programme', definition: 'Participants completing the programme, per quarter' },
  Retail: { name: 'Repeat customers per month', definition: 'Customers with 2+ purchases in 90 days ÷ all customers' },
  'Professional services': { name: 'Projects delivered on time and on budget', definition: 'Projects closed within 10% of plan ÷ projects closed' },
  Software: { name: 'Weekly active customers', definition: 'Customer accounts with meaningful use in the last 7 days' },
  Manufacturing: { name: 'Orders shipped complete and on time', definition: 'On-time, in-full orders ÷ all orders' },
  Hospitality: { name: 'Guests who return or recommend', definition: 'Returning or referred guests ÷ all guests, per quarter' },
  Logistics: { name: 'Deliveries completed on the first attempt', definition: 'First-attempt deliveries ÷ all deliveries' },
  Finance: { name: 'Clients retained year on year', definition: 'Clients active this year who were active last year ÷ last year’s clients' },
  Other: { name: 'Customers whose problem you solved this month', definition: 'Count of resolved customer outcomes, per month' },
};

/** One default driver per discipline, used when no gap metric applies. */
const DEFAULT_DRIVERS: Record<DisciplineId, Metric> = {
  security: { name: 'Critical risks open', target: '0', source: 'Plumbline risk register', cadence: 'Monthly' },
  itops: { name: 'Median time to resolve an IT request', target: 'Under one working day', source: 'IT request log', cadence: 'Weekly' },
  data: { name: 'Records failing validation', target: 'Under 2%', source: 'System of record', cadence: 'Monthly' },
  insight: { name: 'Leadership decisions taken with a current dashboard', target: 'Every weekly review', source: 'Meeting notes', cadence: 'Weekly' },
  ai: { name: 'Hours saved per month by AI use cases', target: 'Set after the first month', source: 'Use-case log', cadence: 'Monthly' },
  customer: { name: 'Complaints resolved within a week', target: '90% or more', source: 'Feedback channel', cadence: 'Monthly' },
  delivery: { name: 'Work items finished on their planned date', target: '80% or more', source: 'Project board', cadence: 'Weekly' },
  team: { name: 'Team pulse: "I can raise a concern safely"', target: '4 of 5 or higher', source: 'Quarterly pulse survey', cadence: 'Quarterly' },
};

export function kpiTree(answers: Record<string, Answer>, sector: Sector): KpiTree {
  const ns = NORTH_STARS[sector];
  const drivers: KpiNode[] = disciplines.map((d) => {
    // Prefer a metric attached to the weakest answered question in this discipline that has one.
    const candidates = questions
      .filter((q) => q.discipline === d.id && q.metric)
      .map((q) => ({ q, a: answers[q.id] }))
      .filter(({ a }) => a && (a.unsure || (a.level !== null && a.level < 3)))
      .sort((x, y) => (x.a!.unsure ? 0 : x.a!.level!) - (y.a!.unsure ? 0 : y.a!.level!));
    const pick = candidates[0];
    if (pick?.q.metric) {
      return {
        discipline: d.id,
        gap: true,
        metric: { name: pick.q.metric.name, target: pick.q.metric.target, source: pick.q.framework, cadence: 'Monthly', questionId: pick.q.id },
      };
    }
    return { discipline: d.id, gap: false, metric: DEFAULT_DRIVERS[d.id] };
  });
  return { northStar: { ...ns, target: 'Set a baseline this month, then improve it each quarter' }, drivers };
}
