import { useMemo, useState } from 'react';
import { BANDS, analyse, compare, discipline, progress } from '../engine';
import { Elevation, coursesFor } from '../ui/Elevation';
import { Arrow } from '../ui/icons';
import { Link, navigate, useTitle } from '../ui/router';
import { useStore } from '../ui/store';
import { ScoreIndex } from '../ui/viz';

export function Readout() {
  const { current, active, remeasure } = useStore();
  const [confirm, setConfirm] = useState(false);
  useTitle(`Readout · ${current?.profile.name ?? ''}`);
  const an = useMemo(() => (current && active ? analyse(current, active) : null), [current, active]);
  const prev = active && active.assessments.length > 1 ? active.assessments[active.assessments.length - 2]! : null;
  const deltas = useMemo(() => (prev && current ? Object.fromEntries(compare(prev, current).map((d) => [d.id, d.change])) : undefined), [prev, current]);
  if (!current || !active || !an) return null;

  const p = progress(current.answers);
  const r = an.readout;
  const band = BANDS[r.band];
  const date = new Date(current.completedAt ?? current.createdAt);

  if (p.answered === 0) {
    return (
      <div className="page">
        <header className="page-top">
          <h1 className="h-page">{current.profile.name}</h1>
          <p className="muted">Nothing measured yet. The readout appears as soon as you answer the first questions.</p>
        </header>
        <Link to="/app/measure" className="btn btn-chalk">
          Begin measurement <Arrow />
        </Link>
      </div>
    );
  }

  return (
    <div className="page readout">
      <header className="readout-head">
        <div className="readout-title">
          <p className="meta">
            {current.profile.sector} · {current.profile.people} people · measured {date.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}
            {current.profile.assessor ? ` · assessor: ${current.profile.assessor}` : ''}
          </p>
          <h1 className="display readout-name">{current.profile.name}</h1>
        </div>
        <div className="readout-figures">
          <div>
            <span className="label meta">Index</span>
            <span className="readout-big num">{r.overall}</span>
          </div>
          <div>
            <span className="label meta">Lean</span>
            <span className="readout-big num">{r.lean}°</span>
          </div>
          <div>
            <span className="label meta">Reading</span>
            <span className="readout-band">{band.label}</span>
          </div>
        </div>
      </header>

      {p.answered < p.total && (
        <p className="notice">
          {p.total - p.answered} of {p.total} questions are still unanswered and are left out of these scores. <Link to="/app/measure">Continue measuring</Link>.
        </p>
      )}

      <div className="readout-grid">
        <figure className="readout-elev">
          <Elevation courses={coursesFor(r.disciplines)} lean={r.lean} overall={r.overall} title={`${current.profile.name}: eight courses leaning ${r.lean} degrees off true; index ${r.overall}, ${band.label}.`} />
          <figcaption className="fig">
            <span>
              <b>Fig. 1</b> Elevation. Denser hatching marks a weaker course. Drag the bob.
            </span>
            <span>{band.note}</span>
          </figcaption>
        </figure>
        <section className="readout-side" aria-labelledby="moves-h">
          <h2 id="moves-h" className="h-section">First three moves</h2>
          <ol className="moves">
            {an.firstMoves.map((m, i) => (
              <li key={m.title}>
                <span className="moves-n display">{i + 1}</span>
                <div>
                  <h3>{m.title}</h3>
                  <p className="muted">{m.why}</p>
                  <p className="meta">{m.discipline}</p>
                </div>
              </li>
            ))}
            {an.firstMoves.length === 0 && <li className="meta">No open gaps. Re-measure next quarter to keep it that way.</li>}
          </ol>
          <div className="readout-links">
            <Link to="/app/risks" className="btn btn-ghost btn-small">
              {an.risks.length} risks <Arrow />
            </Link>
            <Link to="/app/plan" className="btn btn-ghost btn-small">
              {an.stories.length} stories <Arrow />
            </Link>
            <Link to="/app/report" className="btn btn-ghost btn-small">
              Board report <Arrow />
            </Link>
          </div>
        </section>
      </div>

      <section className="section" aria-labelledby="disc-h">
        <div className="section-head">
          <h2 id="disc-h" className="h-section">By discipline</h2>
          {prev && <p className="meta">Change since {new Date(prev.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</p>}
        </div>
        <ScoreIndex scores={r.disciplines} deltas={deltas} onPick={(id) => navigate(`/app/measure?d=${id}`)} />
        <p className="fig">
          <span>
            <b>Fig. 2</b> Scores out of 100. Select a discipline to review its answers.
          </span>
          <span>
            Strongest: {r.strongest.map((s) => discipline(s.id).name).join(', ')}
          </span>
        </p>
      </section>

      <section className="section remeasure no-print" aria-labelledby="again-h">
        <div>
          <h2 id="again-h" className="h-section">Measure again next quarter</h2>
          <p className="muted">A new measurement starts from today’s answers, so you only change what changed. This one stays in the history for comparison.</p>
        </div>
        {confirm ? (
          <div className="remeasure-confirm">
            <button
              type="button"
              className="btn btn-chalk"
              onClick={() => {
                remeasure();
                navigate('/app/measure');
              }}
            >
              Start measurement {active.assessments.length + 1} <Arrow />
            </button>
            <button type="button" className="link-btn" onClick={() => setConfirm(false)}>
              Not yet
            </button>
          </div>
        ) : (
          <button type="button" className="btn btn-ghost" onClick={() => setConfirm(true)}>
            Re-measure <Arrow />
          </button>
        )}
      </section>
    </div>
  );
}
