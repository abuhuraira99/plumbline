import { describe, expect, it } from 'vitest';
import {
  analyse,
  backlog,
  backlogCsv,
  bandFor,
  bank,
  decodeShare,
  disciplines,
  encodeShare,
  heatGrid,
  kpiTree,
  leanFor,
  load,
  migrate,
  plan,
  promptFor,
  questions,
  readout,
  riskRegister,
  RUNBOOKS,
  sampleWorkspace,
  save,
  scoreDiscipline,
  severityFor,
  compare,
  newWorkspace,
  type Answer,
  type Level,
} from './index';

const all = (level: Level): Record<string, Answer> => Object.fromEntries(questions.map((q) => [q.id, { level }]));

describe('question bank', () => {
  it('has eight disciplines with seven questions each', () => {
    expect(disciplines).toHaveLength(8);
    for (const d of disciplines) expect(questions.filter((q) => q.discipline === d.id)).toHaveLength(7);
  });

  it('has unique ids, four options and a valid owner on every question', () => {
    expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length);
    for (const q of questions) {
      expect(q.options).toHaveLength(4);
      expect(bank.roles).toContain(q.story.owner);
      expect([1, 2, 3]).toContain(q.weight);
      expect(q.why.length).toBeGreaterThan(20);
      expect(q.fix.length).toBeGreaterThan(20);
    }
  });
});

describe('scoring', () => {
  it('scores all-strong answers as 100 and plumb', () => {
    const r = readout({ answers: all(3) });
    expect(r.overall).toBe(100);
    expect(r.band).toBe('plumb');
    expect(r.lean).toBe(0);
    expect(r.coverage).toBe(1);
  });

  it('scores all-weak answers as 0 and out of true', () => {
    const r = readout({ answers: all(0) });
    expect(r.overall).toBe(0);
    expect(r.band).toBe('out');
    expect(r.lean).toBe(9);
  });

  it('treats "Not sure" as zero but still counts it as answered', () => {
    const answers: Record<string, Answer> = { 'SEC-01': { level: null, unsure: true }, 'SEC-02': { level: 3 } };
    const s = scoreDiscipline('security', answers);
    expect(s.answered).toBe(2);
    expect(s.unsure).toBe(1);
    // weights 3 and 3: (0 + 1) / 2
    expect(s.score).toBe(50);
  });

  it('ignores unanswered questions and disciplines', () => {
    const r = readout({ answers: { 'SEC-01': { level: 3 } } });
    expect(r.overall).toBe(100);
    expect(r.coverage).toBeCloseTo(1 / questions.length);
  });

  it('maps bands at their boundaries', () => {
    expect(bandFor(80)).toBe('plumb');
    expect(bandFor(79)).toBe('true');
    expect(bandFor(60)).toBe('true');
    expect(bandFor(59)).toBe('drifting');
    expect(bandFor(40)).toBe('drifting');
    expect(bandFor(39)).toBe('out');
    expect(leanFor(150)).toBe(0);
    expect(leanFor(-20)).toBe(9);
  });
});

describe('risk register', () => {
  it('raises risks only for weak or unsure answers', () => {
    expect(riskRegister(all(2), 10)).toHaveLength(0);
    const risks = riskRegister(all(0), 10);
    expect(risks.length).toBe(questions.filter((q) => q.risk).length);
    expect(risks[0]!.score).toBeGreaterThanOrEqual(risks[risks.length - 1]!.score);
  });

  it('raises impact by one for organisations of 50 or more', () => {
    const small = riskRegister({ 'SEC-04': { level: 0 } }, 10)[0]!;
    const large = riskRegister({ 'SEC-04': { level: 0 } }, 80)[0]!;
    expect(large.impact).toBe(Math.min(5, small.impact + 1));
  });

  it('classifies severity', () => {
    expect(severityFor(20)).toBe('critical');
    expect(severityFor(12)).toBe('high');
    expect(severityFor(6)).toBe('medium');
    expect(severityFor(3)).toBe('low');
  });

  it('places every risk in the heat grid exactly once', () => {
    const risks = riskRegister(all(1), 30);
    const placed = heatGrid(risks).flat(2);
    expect(placed.sort()).toEqual(risks.map((r) => r.id).sort());
  });
});

describe('roadmap', () => {
  it('creates no stories when everything is strong', () => {
    expect(backlog(all(3))).toHaveLength(0);
  });

  it('never exceeds sprint capacity and keeps every story', () => {
    const stories = backlog(all(0));
    const p = plan(stories, 8);
    for (const s of p.sprints) expect(s.points).toBeLessThanOrEqual(8);
    const placed = p.sprints.flatMap((s) => s.stories).length + p.later.length;
    expect(placed).toBe(stories.length);
  });

  it('orders stories by priority', () => {
    const stories = backlog(all(1));
    for (let i = 1; i < stories.length; i++) expect(stories[i - 1]!.priority).toBeGreaterThanOrEqual(stories[i]!.priority);
  });

  it('exports CSV with a header and quoted commas', () => {
    const p = plan(backlog(all(0)), 10);
    const csv = backlogCsv(p, {});
    const lines = csv.split('\n');
    expect(lines[0]).toContain('Summary,Sprint,Owner');
    expect(lines.length).toBe(1 + p.sprints.reduce((n, s) => n + s.stories.length, 0) + p.later.length);
  });
});

describe('kpis and prompts', () => {
  it('produces one driver per discipline and a sector north star', () => {
    const t = kpiTree(all(1), 'Healthcare');
    expect(t.drivers).toHaveLength(8);
    expect(t.northStar.name).toMatch(/Patients/);
  });

  it('writes a five-step prompt with org context and no personal data', () => {
    const story = backlog(all(0))[0]!;
    const p = promptFor(story, { name: 'Acme', people: 12, sector: 'Retail', measuredBy: 'Owner' });
    expect(p.text).toContain('Task:');
    expect(p.text).toContain('Context:');
    expect(p.text).toContain('References:');
    expect(p.text).toContain('12 people');
    expect(p.iterate).toHaveLength(4);
  });

  it('ships runbooks with steps and records', () => {
    expect(RUNBOOKS.length).toBeGreaterThanOrEqual(6);
    for (const rb of RUNBOOKS) {
      expect(rb.steps.length).toBeGreaterThanOrEqual(4);
      expect(rb.record.length).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('share links', () => {
  it('round-trips an assessment, including unicode names and unsure answers', () => {
    const answers: Record<string, Answer> = { 'SEC-01': { level: 2 }, 'DAT-04': { level: null, unsure: true }, 'TEAM-07': { level: 3 } };
    const token = encodeShare({ profile: { name: 'رہبر کلینک — Ünïcode', people: 42, sector: 'Healthcare', measuredBy: 'Owner' }, answers, createdAt: '2026-12-07T10:00:00Z' });
    const back = decodeShare(token)!;
    expect(back.profile.name).toBe('رہبر کلینک — Ünïcode');
    expect(back.profile.people).toBe(42);
    expect(back.answers['SEC-01']).toEqual({ level: 2 });
    expect(back.answers['DAT-04']?.unsure).toBe(true);
    expect(back.answers['SEC-02']).toBeUndefined();
    expect(back.date).toBe('2026-12-07');
  });

  it('rejects malformed or tampered tokens without throwing', () => {
    expect(decodeShare('')).toBeNull();
    expect(decodeShare('2.abc.000')).toBeNull();
    expect(decodeShare('1.%%%.' + '0'.repeat(questions.length))).toBeNull();
    expect(decodeShare('1.e30.' + '9'.repeat(questions.length))).toBeNull();
    const ok = decodeShare('1.e30.' + '-'.repeat(questions.length));
    expect(ok?.profile.sector).toBe('Other');
  });
});

describe('storage', () => {
  it('survives garbage, wrong types and unknown question ids', () => {
    expect(migrate(null).workspaces).toHaveLength(0);
    expect(migrate('nope').workspaces).toHaveLength(0);
    const s = migrate({
      activeId: 'missing',
      workspaces: [
        { id: 'w1', assessments: [{ profile: { name: 7, people: 'many', sector: 'Mars' }, answers: { 'SEC-01': { level: 9 }, 'XX-1': { level: 1 }, 'IT-01': { level: 2 } } }], board: { 'SEC-01': 'flying', 'IT-01': 'done' } },
        { id: 'w2', assessments: [] },
      ],
    });
    expect(s.workspaces).toHaveLength(1);
    const a = s.workspaces[0]!.assessments[0]!;
    expect(a.profile.sector).toBe('Other');
    expect(a.profile.people).toBe(1);
    expect(Object.keys(a.answers)).toEqual(['IT-01']);
    expect(s.workspaces[0]!.board).toEqual({ 'IT-01': 'done' });
    expect(s.activeId).toBe('w1');
  });

  it('loads and saves through a storage object, and reports a full disk', () => {
    const mem = new Map<string, string>();
    const storage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
    const ws = newWorkspace({ name: 'X', people: 5, sector: 'Retail', measuredBy: 'Owner' });
    expect(save(storage, { version: 1, activeId: ws.id, workspaces: [ws] })).toBe(true);
    expect(load(storage).workspaces[0]!.id).toBe(ws.id);
    const full = { getItem: () => '{bad json', setItem: () => { throw new Error('QuotaExceeded'); } };
    expect(load(full).workspaces).toHaveLength(0);
    expect(save(full, load(full))).toBe(false);
  });
});

describe('sample organisation', () => {
  it('has two complete quarters and shows improvement', () => {
    const ws = sampleWorkspace();
    expect(ws.assessments).toHaveLength(2);
    for (const a of ws.assessments) expect(readout(a).coverage).toBe(1);
    const deltas = compare(ws.assessments[0]!, ws.assessments[1]!);
    expect(deltas.reduce((n, d) => n + d.change, 0)).toBeGreaterThan(0);
    const an = analyse(ws.assessments[1]!, ws);
    expect(an.firstMoves).toHaveLength(3);
    expect(an.risks.length).toBeGreaterThan(0);
  });
});

describe('prompt wording', () => {
  it('keeps acronyms in discipline names mid-sentence', async () => {
    const { inSentence } = await import('./prompts');
    expect(inSentence('AI readiness')).toBe('AI readiness');
    expect(inSentence('IT operations')).toBe('IT operations');
    expect(inSentence('Data')).toBe('data');
  });
});
