import { useMemo, useState } from 'react';
import { SEVERITY_ORDER, discipline, disciplines, riskRegister, type Severity } from '../engine';
import { Arrow, Download } from '../ui/icons';
import { Link, useTitle } from '../ui/router';
import { download, slug, useStore } from '../ui/store';
import { HeatGrid, hatchClass } from '../ui/viz';

const CIA_NAMES: Record<string, string> = { C: 'Confidentiality', I: 'Integrity', A: 'Availability' };

export function Risks() {
  const { current } = useStore();
  useTitle('Risk register');
  const risks = useMemo(() => (current ? riskRegister(current.answers, current.profile.people) : []), [current]);
  const [sev, setSev] = useState<Severity | 'all'>('all');
  const [disc, setDisc] = useState<string>('all');
  const [selected, setSelected] = useState<string | null>(null);
  if (!current) return null;

  const shown = risks.filter((r) => (sev === 'all' || r.severity === sev) && (disc === 'all' || r.discipline === disc));
  const counts = Object.fromEntries(SEVERITY_ORDER.map((s) => [s, risks.filter((r) => r.severity === s).length])) as Record<Severity, number>;

  const csv = () => {
    const rows = [['ID', 'Risk', 'Severity', 'Score', 'Likelihood', 'Impact', 'CIA', 'Framework', 'Cause', 'Mitigation', 'Owner']];
    risks.forEach((r) => rows.push([r.id, r.title, r.severity, String(r.score), String(r.likelihood), String(r.impact), r.cia.join(''), r.framework, r.cause, r.mitigation, r.owner]));
    download(`risk-register-${slug(current.profile.name)}.csv`, rows.map((row) => row.map((c) => (/[",\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c)).join(',')).join('\n'), 'text/csv');
  };

  return (
    <div className="page">
      <header className="page-top split-top">
        <div>
          <h1 className="h-page">Risk register</h1>
          <p className="muted">
            {risks.length} open risks from weak or uncertain answers, scored likelihood × impact. Critical {counts.critical} · high {counts.high} · medium {counts.medium} · low {counts.low}.
          </p>
        </div>
        <button type="button" className="btn btn-ghost btn-small no-print" onClick={csv} disabled={risks.length === 0}>
          <Download /> Export CSV
        </button>
      </header>

      {risks.length === 0 ? (
        <p className="empty">No open risks. Every question with a known failure mode is answered at a controlled level. <Link to="/app/plan">See the improvement plan</Link>.</p>
      ) : (
        <>
          <div className="risk-top">
            <figure>
              <HeatGrid risks={risks} selected={selected} onSelect={(id) => setSelected((s) => (s === id ? null : id))} />
              <figcaption className="fig">
                <span>
                  <b>Fig. 1</b> Heat grid. Select a risk to find it below.
                </span>
                <span>Denser hatching, higher risk</span>
              </figcaption>
            </figure>
            <div className="filters no-print" role="group" aria-label="Filter risks">
              <label className="field">
                <span>Severity</span>
                <select className="select" value={sev} onChange={(e) => setSev(e.target.value as Severity | 'all')}>
                  <option value="all">All severities</option>
                  {SEVERITY_ORDER.map((s) => (
                    <option key={s} value={s}>
                      {s[0]!.toUpperCase() + s.slice(1)} ({counts[s]})
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Discipline</span>
                <select className="select" value={disc} onChange={(e) => setDisc(e.target.value)}>
                  <option value="all">All disciplines</option>
                  {disciplines.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </label>
              <p className="meta">Likelihood comes from your answer (no control 4, partial control 3, not sure 4). Impact comes from the question and rises by one at 50+ people.</p>
            </div>
          </div>

          <ol className="risk-list">
            {shown.map((r) => (
              <li key={r.id} id={r.id} className={selected === r.id ? 'is-on' : undefined}>
                <div className={`risk-score ${hatchClass(r.score)}`}>
                  <span className="num">{r.score}</span>
                </div>
                <div className="risk-body">
                  <p className="label meta">
                    {r.id} · {r.severity} · {discipline(r.discipline).name}
                  </p>
                  <h2>{r.title}</h2>
                  <p className="muted">
                    Because: “{r.cause}”{r.unsure ? ' (nobody could confirm a control)' : ''}
                  </p>
                  <p>
                    <span className="label">Mitigation</span> {r.mitigation}
                  </p>
                </div>
                <dl className="risk-facts">
                  <div>
                    <dt>Likelihood × impact</dt>
                    <dd className="num">
                      {r.likelihood} × {r.impact}
                    </dd>
                  </div>
                  <div>
                    <dt>Threatens</dt>
                    <dd>{r.cia.length ? r.cia.map((c) => CIA_NAMES[c]).join(', ') : 'Operations'}</dd>
                  </div>
                  <div>
                    <dt>Owner</dt>
                    <dd>{r.owner}</dd>
                  </div>
                  <div>
                    <dt>Framework</dt>
                    <dd>{r.framework}</dd>
                  </div>
                </dl>
              </li>
            ))}
            {shown.length === 0 && <li className="empty">No risks match these filters.</li>}
          </ol>
          <Link to="/app/plan" className="btn btn-chalk no-print">
            Turn these into a 90-day plan <Arrow />
          </Link>
        </>
      )}
    </div>
  );
}
