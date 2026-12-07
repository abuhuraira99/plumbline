import { useMemo } from 'react';
import { BANDS, analyse, discipline, type Analysis, type Assessment } from '../engine';
import { Elevation, coursesFor } from '../ui/Elevation';
import { Print } from '../ui/icons';
import { useTitle } from '../ui/router';
import { useStore } from '../ui/store';
import { hatchClass } from '../ui/viz';

export function Report() {
  const { current, active } = useStore();
  useTitle(`Board report · ${current?.profile.name ?? ''}`);
  const an = useMemo(() => (current && active ? analyse(current, active) : null), [current, active]);
  if (!current || !an) return null;
  return (
    <div className="page">
      <div className="report-bar no-print">
        <p className="muted">A4 board report. Use Print and choose “Save as PDF” to send it.</p>
        <button type="button" className="btn btn-chalk" onClick={() => window.print()}>
          <Print /> Print or save as PDF
        </button>
      </div>
      <ReportDoc a={current} an={an} />
    </div>
  );
}

/** 'IT operations' stays as is; 'Team health' becomes 'team health'. Lists join with 'and'. */
function names(ids: string[]): string {
  const words = ids.map((id) => {
    const n = discipline(id as Parameters<typeof discipline>[0]).name;
    return /^[A-Z]{2}/.test(n) ? n : n.charAt(0).toLowerCase() + n.slice(1);
  });
  return words.length > 1 ? `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}` : (words[0] ?? '');
}

export function ReportDoc({ a, an }: { a: Assessment; an: Analysis }) {
  const r = an.readout;
  const date = new Date(a.completedAt ?? a.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
  return (
    <article className="report">
      <header className="report-cover">
        <div className="report-meta">
          <span className="label">Plumbline board report</span>
          <span className="meta">
            {date}
            {a.profile.assessor ? ` · prepared by ${a.profile.assessor}` : ''}
          </span>
        </div>
        <h1 className="display report-title">{a.profile.name}</h1>
        <p className="muted">
          {a.profile.sector} · {a.profile.people} people · {Math.round(r.coverage * 100)}% of questions answered
        </p>
        <div className="report-figs">
          <div>
            <span className="label meta">Index</span>
            <strong className="num">{r.overall}</strong>
          </div>
          <div>
            <span className="label meta">Lean</span>
            <strong className="num">{r.lean}°</strong>
          </div>
          <div>
            <span className="label meta">Reading</span>
            <strong>{BANDS[r.band].label}</strong>
          </div>
          <div>
            <span className="label meta">Open risks</span>
            <strong className="num">{an.risks.length}</strong>
          </div>
        </div>
      </header>

      <section className="report-sec report-two">
        <div>
          <h2>Summary</h2>
          <p>
            {a.profile.name} scores {r.overall} out of 100 across eight operating disciplines, a reading of “{BANDS[r.band].label.toLowerCase()}”: {BANDS[r.band].note.toLowerCase()} The strongest areas are{' '}
            {names(r.strongest.map((s) => s.id))}. The weakest are {names(r.weakest.map((s) => s.id))}, and they carry most of the {an.risks.length} open risks.
          </p>
          <h3>Recommended first moves</h3>
          <ol>
            {an.firstMoves.map((m) => (
              <li key={m.title}>
                <strong>{m.title}.</strong> {m.why}
              </li>
            ))}
          </ol>
        </div>
        <figure>
          <Elevation courses={coursesFor(r.disciplines)} lean={r.lean} overall={r.overall} title={`Elevation: ${r.lean} degrees off true.`} interactive={false} build={false} />
        </figure>
      </section>

      <section className="report-sec">
        <h2>Scores by discipline</h2>
        <table className="report-table">
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">Discipline</th>
              <th scope="col">Score</th>
              <th scope="col">Answered</th>
              <th scope="col">Framework</th>
            </tr>
          </thead>
          <tbody>
            {r.disciplines.map((s) => {
              const d = discipline(s.id);
              return (
                <tr key={s.id}>
                  <td>{d.index}</td>
                  <td>{d.name}</td>
                  <td className="num">
                    <strong>{s.answered ? s.score : '—'}</strong>
                  </td>
                  <td className="num">
                    {s.answered}/{s.total}
                    {s.unsure ? ` (${s.unsure} not sure)` : ''}
                  </td>
                  <td className="meta">{d.frame}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <section className="report-sec">
        <h2>Top risks</h2>
        <table className="report-table">
          <thead>
            <tr>
              <th scope="col">Score</th>
              <th scope="col">Risk</th>
              <th scope="col">Mitigation</th>
              <th scope="col">Owner</th>
            </tr>
          </thead>
          <tbody>
            {an.risks.slice(0, 8).map((rk) => (
              <tr key={rk.id}>
                <td>
                  <span className={`report-sev ${hatchClass(rk.score)}`}>{rk.score}</span>
                </td>
                <td>
                  <strong>{rk.title}</strong>
                  <br />
                  <span className="meta">
                    {rk.severity} · {rk.framework}
                  </span>
                </td>
                <td>{rk.mitigation}</td>
                <td>{rk.owner}</td>
              </tr>
            ))}
            {an.risks.length === 0 && (
              <tr>
                <td colSpan={4}>No open risks.</td>
              </tr>
            )}
          </tbody>
        </table>
      </section>

      <section className="report-sec">
        <h2>The next 90 days</h2>
        <div className="report-sprints">
          {an.plan.sprints.map((sp) => (
            <div key={sp.number}>
              <h3>
                Sprint {sp.number} <span className="meta">· {sp.points} pts</span>
              </h3>
              <ul>
                {sp.stories.map((s) => (
                  <li key={s.id}>{s.title}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="report-sec">
        <h2>Metrics to watch</h2>
        <p>
          <strong>North star:</strong> {an.kpis.northStar.name}. {an.kpis.northStar.definition}.
        </p>
        <ul className="report-kpis">
          {an.kpis.drivers.map((k) => (
            <li key={k.discipline}>
              <span className="meta">{discipline(k.discipline).name}</span> {k.metric.name} · target {k.metric.target}
            </li>
          ))}
        </ul>
      </section>

      <footer className="report-foot meta">
        Plumbline is a structured self-assessment, not an audit. Scores reflect the answers given on {date}. Method: scores are weighted means of answers on a four-level scale; risk severity is likelihood × impact; the plan orders work by value over effort.
      </footer>
    </article>
  );
}
