import { useMemo, useState } from 'react';
import { backlog, backlogCsv, boardColumns, defaultCapacity, discipline, plan, type StoryState } from '../engine';
import { Download } from '../ui/icons';
import { useTitle } from '../ui/router';
import { download, slug, useStore } from '../ui/store';
import { useToast } from '../ui/toast';
import { SprintStrip } from '../ui/viz';

const COLS: [StoryState, string][] = [
  ['todo', 'To do'],
  ['doing', 'Doing'],
  ['done', 'Done'],
];

export function PlanView() {
  const { current, active, setCapacity, setStory } = useStore();
  const toast = useToast();
  const [view, setView] = useState<'timeline' | 'board'>('timeline');
  useTitle('90-day plan');
  const stories = useMemo(() => (current ? backlog(current.answers) : []), [current]);
  const capacity = active?.capacity ?? defaultCapacity(current?.profile.people ?? 10);
  const p = useMemo(() => plan(stories, capacity), [stories, capacity]);
  if (!current || !active) return null;

  const cols = boardColumns(stories, active.board);
  const doneCount = cols.done.length;

  return (
    <div className="page">
      <header className="page-top split-top">
        <div>
          <h1 className="h-page">90-day plan</h1>
          <p className="muted">
            {stories.length} stories from your gaps, ordered by value over effort and filled into six two-week sprints. {doneCount} done.
          </p>
        </div>
        <div className="plan-tools no-print">
          <label className="field cap-field">
            <span>Points per sprint</span>
            <input
              className="input"
              type="number"
              min={1}
              max={200}
              value={capacity}
              onChange={(e) => {
                const n = Number(e.target.value);
                if (Number.isFinite(n) && n >= 1) setCapacity(n);
              }}
            />
          </label>
          <button
            type="button"
            className="btn btn-ghost btn-small"
            onClick={() => {
              download(`plan-${slug(current.profile.name)}.csv`, backlogCsv(p, active.board), 'text/csv');
              toast('Backlog exported. It imports into Trello, Jira, Asana or a spreadsheet.');
            }}
            disabled={stories.length === 0}
          >
            <Download /> Export CSV
          </button>
        </div>
      </header>

      {stories.length === 0 ? (
        <p className="empty">Nothing to plan: every answer is at the strongest level.</p>
      ) : (
        <>
          <div className="seg no-print" role="tablist" aria-label="Plan view">
            <button type="button" role="tab" aria-selected={view === 'timeline'} className={view === 'timeline' ? 'is-on' : ''} onClick={() => setView('timeline')}>
              Timeline
            </button>
            <button type="button" role="tab" aria-selected={view === 'board'} className={view === 'board' ? 'is-on' : ''} onClick={() => setView('board')}>
              Board
            </button>
          </div>

          {view === 'timeline' ? (
            <>
              <figure>
                <SprintStrip plan={p} />
                <figcaption className="fig">
                  <span>
                    <b>Fig. 1</b> Six sprints, {capacity} points each. Blue stories close an open risk.
                  </span>
                  <span>
                    {p.totalPoints} points in total · {p.later.length} stories wait for later
                  </span>
                </figcaption>
              </figure>
              {p.later.length > 0 && (
                <section className="section" aria-labelledby="later-h">
                  <h2 id="later-h" className="h-section">Later</h2>
                  <ul className="later">
                    {p.later.map((s) => (
                      <li key={s.id}>
                        <span className="label meta">{s.id}</span> {s.title} <span className="meta">· {s.points} pts</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </>
          ) : (
            <div className="board">
              {COLS.map(([state, label]) => (
                <section key={state} className="board-col" aria-labelledby={`col-${state}`}>
                  <h2 id={`col-${state}`} className="label">
                    {label} <span className="meta">{cols[state].length}</span>
                  </h2>
                  <ol>
                    {cols[state].map((s) => (
                      <li key={s.id} className={`card${s.fromRisk ? ' is-risk' : ''}`}>
                        <p className="label meta">
                          {s.id} · {discipline(s.discipline).name} · {s.points} pts
                        </p>
                        <h3>{s.title}</h3>
                        <p className="meta">Owner: {s.owner}</p>
                        <details>
                          <summary>Acceptance</summary>
                          <p>{s.acceptance}</p>
                        </details>
                        <div className="card-moves">
                          {COLS.filter(([st]) => st !== state).map(([st, l]) => (
                            <button key={st} type="button" className="btn btn-small btn-ghost" onClick={() => setStory(s.id, st)}>
                              Move to {l.toLowerCase()}
                            </button>
                          ))}
                        </div>
                      </li>
                    ))}
                    {cols[state].length === 0 && <li className="meta board-empty">Nothing here.</li>}
                  </ol>
                </section>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
