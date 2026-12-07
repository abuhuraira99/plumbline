import { decodeAnswers } from './share';
import type { Assessment, OrgProfile, TeamCharter, Workspace } from './types';

/**
 * A fictional sample organisation, always labelled as sample data in the UI.
 * Two quarters of answers show how re-measuring records progress.
 * The codes follow bank order (see share.ts): 7 questions per discipline.
 */
export const SAMPLE_PROFILE: OrgProfile = {
  name: 'Tavrel Family Clinic',
  people: 42,
  sector: 'Healthcare',
  measuredBy: 'Practice manager',
};

//                         SEC     IT      DAT     MET     AI      CX      DEL     TEAM
const Q3_CODE = ['1011u10', '1102121', '1213012', '0112101', '1011101', '2111012', '1221110', '2232121'].join('');
const Q4_CODE = ['2122121', '2213122', '2223112', '1222212', '2122111', '2211122', '2232211', '2232221'].join('');

export function sampleWorkspace(): Workspace {
  const q3: Assessment = {
    id: 'sample-q3',
    createdAt: '2026-09-08T10:00:00.000Z',
    completedAt: '2026-09-08T10:41:00.000Z',
    profile: SAMPLE_PROFILE,
    answers: decodeAnswers(Q3_CODE),
  };
  const q4: Assessment = {
    id: 'sample-q4',
    createdAt: '2026-12-01T09:30:00.000Z',
    completedAt: '2026-12-01T10:02:00.000Z',
    profile: SAMPLE_PROFILE,
    answers: decodeAnswers(Q4_CODE),
  };
  return {
    id: 'sample',
    createdAt: q3.createdAt,
    assessments: [q3, q4],
    board: { 'SEC-01': 'done', 'SEC-02': 'doing', 'MET-01': 'doing', 'DAT-04': 'done' },
    sample: true,
  };
}

export function defaultCharter(org: string): TeamCharter {
  return {
    purpose: `${org || 'We'} exist to serve our customers well, and this team exists to make that work reliable, safe and improving every quarter.`,
    norms: [
      'Raise a concern early; nobody is blamed for an honest mistake reported fast.',
      'Commitments go on the shared board, with an owner and a date.',
      'If you will miss a date, say so before it passes.',
      'Decisions and their reasons are written down where everyone can find them.',
      'Every two weeks we look back: what worked, what didn’t, one thing to change.',
    ],
    decisions: 'The owner decides on budget and hiring. Leads decide how work in their area is done. Anything affecting customers is discussed at the weekly review first.',
    cadence: 'Weekly 30-minute review of the board and metrics. Fortnightly one-to-ones. Retrospective at the end of each two-week sprint. Plumbline re-measure every quarter.',
  };
}
