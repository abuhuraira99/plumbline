import { useEffect, useState } from 'react';
import { defaultCharter, question, type TeamCharter } from '../engine';
import { Copy } from '../ui/icons';
import { useTitle } from '../ui/router';
import { copyText, useStore } from '../ui/store';
import { useToast } from '../ui/toast';

// Google's research on team effectiveness found five dynamics; each maps to one team question.
const DYNAMICS: [string, string, string][] = [
  ['Psychological safety', 'TEAM-01', 'People can take risks and admit mistakes without fear.'],
  ['Dependability', 'TEAM-02', 'People finish quality work on time.'],
  ['Structure and clarity', 'TEAM-03', 'Roles, goals and plans are clear.'],
  ['Meaning', 'TEAM-04', 'The work matters to the people doing it.'],
  ['Impact', 'TEAM-07', 'People believe their work changes things beyond the team.'],
];

export function Team() {
  const { current, active, setCharter } = useStore();
  const toast = useToast();
  useTitle('Team');
  const [c, setC] = useState<TeamCharter>(() => active?.charter ?? defaultCharter(current?.profile.name ?? ''));
  const [dirty, setDirty] = useState(false);
  useEffect(() => {
    setC(active?.charter ?? defaultCharter(current?.profile.name ?? ''));
    setDirty(false);
  }, [active?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!current) return null;

  const update = (patch: Partial<TeamCharter>) => {
    setC((x) => ({ ...x, ...patch }));
    setDirty(true);
  };
  const text = `${current.profile.name}: team charter\n\nPurpose\n${c.purpose}\n\nHow we work\n${c.norms.map((n) => `- ${n}`).join('\n')}\n\nHow decisions are made\n${c.decisions}\n\nRhythm\n${c.cadence}`;

  return (
    <div className="page">
      <header className="page-top">
        <h1 className="h-page">Team</h1>
        <p className="muted">How your team works, read from your answers against the five dynamics of effective teams, and a charter to write down how you want to work.</p>
      </header>

      <section className="dyn" aria-label="Five dynamics">
        {DYNAMICS.map(([name, qid, line]) => {
          const a = current.answers[qid];
          const level = a?.unsure ? 0 : a?.level;
          const q = question(qid);
          return (
            <div key={name} className="dyn-row">
              <div>
                <h2>{name}</h2>
                <p className="meta">{line}</p>
              </div>
              <ol className="dyn-scale" aria-label={`${name}: ${level === undefined || level === null ? 'not answered' : q.options[level]}`}>
                {[0, 1, 2, 3].map((l) => (
                  <li key={l} className={level !== undefined && level !== null && l <= level ? 'on' : ''} />
                ))}
              </ol>
              <p className="dyn-answer">{level === undefined || level === null ? <span className="meta">Not answered</span> : `“${q.options[level]}”`}</p>
            </div>
          );
        })}
      </section>

      <section className="section charter" aria-labelledby="charter-h">
        <div className="section-head">
          <h2 id="charter-h" className="h-section">Team charter</h2>
          <div className="charter-actions no-print">
            <button
              type="button"
              className="btn btn-small btn-chalk"
              disabled={!dirty}
              onClick={() => {
                setCharter({ ...c, norms: c.norms.filter((n) => n.trim()) });
                setDirty(false);
                toast('Charter saved.');
              }}
            >
              Save charter
            </button>
            <button type="button" className="btn btn-small btn-ghost" onClick={async () => toast((await copyText(text)) ? 'Charter copied.' : 'Copy failed.')}>
              <Copy /> Copy
            </button>
          </div>
        </div>
        <div className="charter-grid">
          <label className="field">
            <span>Purpose</span>
            <textarea className="textarea" value={c.purpose} maxLength={600} onChange={(e) => update({ purpose: e.target.value })} />
          </label>
          <fieldset className="field norms">
            <legend className="label meta">How we work</legend>
            {c.norms.map((n, i) => (
              <div key={i} className="norm">
                <input className="input" value={n} maxLength={240} aria-label={`Norm ${i + 1}`} onChange={(e) => update({ norms: c.norms.map((x, j) => (j === i ? e.target.value : x)) })} />
                <button type="button" className="link-btn" onClick={() => update({ norms: c.norms.filter((_, j) => j !== i) })} aria-label={`Remove norm ${i + 1}`}>
                  Remove
                </button>
              </div>
            ))}
            {c.norms.length < 12 && (
              <button type="button" className="link-btn" onClick={() => update({ norms: [...c.norms, ''] })}>
                Add a norm
              </button>
            )}
          </fieldset>
          <label className="field">
            <span>How decisions are made</span>
            <textarea className="textarea" value={c.decisions} maxLength={600} onChange={(e) => update({ decisions: e.target.value })} />
          </label>
          <label className="field">
            <span>Rhythm</span>
            <textarea className="textarea" value={c.cadence} maxLength={600} onChange={(e) => update({ cadence: e.target.value })} />
          </label>
        </div>
      </section>
    </div>
  );
}
