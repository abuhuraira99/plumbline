import { discipline } from './bank';
import type { OrgProfile } from './types';
import type { Story } from './roadmap';

/**
 * The prompt kit follows the five-step framework from Google Prompting Essentials:
 * Task, Context, References, Evaluate, Iterate. Each open story becomes a prompt the
 * team can paste into any AI assistant, with the privacy rule stated up front.
 */
export interface PromptCard {
  id: string;
  storyId: string;
  title: string;
  task: string;
  context: string;
  references: string;
  evaluate: string[];
  iterate: string[];
  text: string;
}

const ITERATE = [
  'Revisit the framework: add the context or reference that was missing.',
  'Split the request into shorter prompts, one step at a time.',
  'Rephrase it, or ask for an analogous task ("write it as a checklist for a new hire").',
  'Add a constraint: length, reading level, format or tone.',
];

const REFERENCE_HINTS: Record<string, string> = {
  security: 'a list of your accounts and devices (names only, never passwords)',
  itops: 'your current IT request list or the steps people follow today',
  data: 'the column headers of your main spreadsheet (no customer rows)',
  insight: 'the names of the reports you produce and who reads them',
  ai: 'a short description of the tasks your team repeats each week',
  customer: 'anonymised customer comments or complaint categories',
  delivery: 'your current project list with owners and dates',
  team: 'your team structure by role (no names needed)',
};

/** Lowercase a name for use mid-sentence, keeping acronyms: "AI readiness" stays, "Data" becomes "data". */
export function inSentence(name: string): string {
  return /^[A-Z]{2}/.test(name) ? name : name.charAt(0).toLowerCase() + name.slice(1);
}

export function promptFor(story: Story, profile: OrgProfile): PromptCard {
  const d = discipline(story.discipline);
  const task = `Act as an experienced ${inSentence(d.name)} adviser to small organisations. Help us ${story.title.charAt(0).toLowerCase()}${story.title.slice(1)}.`;
  const context = `We are ${profile.name || 'a small organisation'}, a ${profile.sector.toLowerCase()} organisation of ${profile.people} people with no dedicated specialist for this. ${story.why} The owner of this work is our ${inSentence(story.owner)}. Our first step will be: ${story.acceptance}`;
  const references = `I'll paste ${REFERENCE_HINTS[story.discipline] ?? 'relevant notes'}. Do not ask for or use personal data.`;
  const evaluate = [
    'Is every step something a non-specialist can do this week?',
    'Does it name who does what, and by when?',
    'Check any facts, product names or legal claims yourself before using them.',
  ];
  const text = [
    `Task: ${task}`,
    `Context: ${context}`,
    `References: ${references}`,
    'Output: a numbered plan of no more than 8 steps, then a one-paragraph summary I can send to the team.',
  ].join('\n\n');
  return { id: `P-${story.id}`, storyId: story.id, title: story.title, task, context, references, evaluate, iterate: ITERATE, text };
}

export const AI_POLICY_TEMPLATE = (org: string) => `${org || 'Our organisation'}: AI use policy (one page)

1. Approved tools: list the AI tools staff may use for work.
2. Never paste: customer, patient or staff personal data, passwords, financial account details, or anything marked confidential.
3. A person checks before it leaves: facts, figures, names and legal claims in AI-drafted text are verified by a person before they reach a customer or partner.
4. Say when it matters: tell the reader when a document was substantially drafted by AI if they would reasonably want to know.
5. Bias and fairness: do not use AI output alone for decisions about people (hiring, pricing, service eligibility).
6. Report problems: tell the AI champion about harmful, wrong or surprising output.
7. Review: this policy is reviewed every quarter, when the Plumbline measurement is repeated.`;
