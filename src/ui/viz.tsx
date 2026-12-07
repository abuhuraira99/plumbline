import { discipline, SPRINT_DAYS, type DisciplineScore, type KpiTree, type Plan, type Risk } from '../engine';

/** Severity is drawn with hatching density, never with red: dense ink is critical, open paper is low. */
export function hatchClass(score: number): string {
  if (score >= 15) return 'h-critical';
  if (score >= 10) return 'h-high';
  if (score >= 5) return 'h-medium';
  return 'h-low';
}

/** Eight disciplines as a ruled index with dot leaders and a ruler bar. */
export function ScoreIndex({ scores, deltas, onPick }: { scores: DisciplineScore[]; deltas?: Record<string, number>; onPick?: (id: string) => void }) {
  return (
    <ol className="score-index">
      {scores.map((s) => {
        const d = discipline(s.id);
        const delta = deltas?.[s.id];
        const Row = onPick ? 'button' : 'div';
        return (
          <li key={s.id}>
            <Row className="score-row" {...(onPick ? { type: 'button' as const, onClick: () => onPick(s.id) } : {})}>
              <span className="score-idx">{d.index}</span>
              <span className="score-name">{d.name}</span>
              <span className="score-rule" aria-hidden>
                <span className="score-fill" style={{ width: `${s.answered ? s.score : 0}%` }} />
                <span className="score-ticks" />
              </span>
              <span className="score-val">
                {s.answered ? s.score : '—'}
                {delta !== undefined && delta !== 0 && <span className={`score-delta ${delta > 0 ? 'up' : 'down'}`}>{delta > 0 ? `+${delta}` : delta}</span>}
              </span>
            </Row>
          </li>
        );
      })}
    </ol>
  );
}

/** 5 × 5 likelihood × impact grid. */
export function HeatGrid({ risks, selected, onSelect }: { risks: Risk[]; selected?: string | null; onSelect?: (id: string) => void }) {
  const cells: Risk[][][] = Array.from({ length: 5 }, () => Array.from({ length: 5 }, () => []));
  risks.forEach((r) => cells[5 - r.impact]![r.likelihood - 1]!.push(r));
  return (
    <div className="heat" role="group" aria-label="Risk heat grid: impact rows by likelihood columns">
      <div className="heat-y label" aria-hidden>
        Impact
      </div>
      <div className="heat-grid">
        {cells.map((row, ri) =>
          row.map((cell, ci) => {
            const impact = 5 - ri;
            const likelihood = ci + 1;
            const score = impact * likelihood;
            return (
              <div key={`${ri}-${ci}`} className={`heat-cell ${hatchClass(score)}`} title={`Likelihood ${likelihood} × impact ${impact} = ${score}`}>
                <span className="heat-corner">{score}</span>
                <span className="heat-chips">
                  {cell.map((r) =>
                    onSelect ? (
                      <button key={r.id} type="button" className={`heat-chip${selected === r.id ? ' is-on' : ''}`} onClick={() => onSelect(r.id)} aria-label={`${r.title}, score ${r.score}`}>
                        {r.questionId}
                      </button>
                    ) : (
                      <span key={r.id} className="heat-chip">
                        {r.questionId}
                      </span>
                    ),
                  )}
                </span>
              </div>
            );
          }),
        )}
      </div>
      <div className="heat-x label" aria-hidden>
        <span>Rare</span>
        <span>Likelihood</span>
        <span>Almost certain</span>
      </div>
    </div>
  );
}

/** Twelve-week plan drawn as a timeline: six sprint lanes, stories as bars. */
export function SprintStrip({ plan, limit }: { plan: Plan; limit?: number }) {
  const sprints = limit ? plan.sprints.slice(0, limit) : plan.sprints;
  return (
    <div className="strip" style={{ ['--n' as string]: sprints.length }}>
      {sprints.map((sp) => (
        <section key={sp.number} className="strip-col" aria-label={`Sprint ${sp.number}`}>
          <header className="strip-head">
            <span className="label">Sprint {sp.number}</span>
            <span className="meta num">
              Day {sp.startDay + 1}–{sp.startDay + SPRINT_DAYS} · {sp.points}/{plan.capacity} pts
            </span>
          </header>
          <span className="strip-load" aria-hidden>
            <span style={{ width: `${Math.min(100, (sp.points / plan.capacity) * 100)}%` }} />
          </span>
          <ol>
            {sp.stories.map((s) => (
              <li key={s.id} className={s.fromRisk ? 'is-risk' : undefined}>
                <span className="strip-id">{s.id}</span>
                <span className="strip-title">{s.title}</span>
                <span className="meta strip-pts">{s.points}</span>
              </li>
            ))}
            {sp.stories.length === 0 && <li className="meta">Spare capacity</li>}
          </ol>
        </section>
      ))}
    </div>
  );
}

/** North star on top, eight drivers below, joined by dashed connectors. */
export function KpiTreeView({ tree }: { tree: KpiTree }) {
  return (
    <div className="tree">
      <div className="tree-root">
        <span className="label">North star</span>
        <strong>{tree.northStar.name}</strong>
        <span className="muted">{tree.northStar.definition}</span>
        <span className="meta">Target: {tree.northStar.target}</span>
      </div>
      <svg className="tree-wires" viewBox="0 0 800 60" preserveAspectRatio="none" aria-hidden>
        {Array.from({ length: 8 }, (_, i) => {
          const x = 50 + i * 100;
          return <path key={i} d={`M400 0 V30 H${x} V60`} fill="none" stroke="#15171a" strokeWidth="1.2" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />;
        })}
      </svg>
      <ol className="tree-drivers">
        {tree.drivers.map((n) => {
          const d = discipline(n.discipline);
          return (
            <li key={n.discipline} className={n.gap ? 'is-gap' : undefined}>
              <span className="label">
                {d.index} {d.name}
              </span>
              <strong>{n.metric.name}</strong>
              <span className="meta">
                {n.metric.target} · {n.metric.cadence}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
