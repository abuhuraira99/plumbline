import { useState } from 'react';
import { latest, progress, readout } from '../engine';
import { Arrow, Mark } from '../ui/icons';
import { Link, navigate, useTitle } from '../ui/router';
import { StartForm } from '../ui/StartForm';
import { useStore } from '../ui/store';

export function Welcome({ hasAny }: { hasAny: boolean }) {
  useTitle('Begin');
  const { openSample } = useStore();
  return (
    <main className="welcome" id="app-main">
      <div className="welcome-in">
        <Link to="/" className="wordmark" aria-label="Plumbline home">
          <Mark /> <span>Plumbline</span>
        </Link>
        <h1 className="display welcome-title">Set up the measurement.</h1>
        <p className="muted welcome-sub">Three details, then 56 questions across eight disciplines. Everything stays in this browser, and you can stop and come back at any point.</p>
        <StartForm assessorField />
        <p className="welcome-alt">
          <button
            type="button"
            className="link-btn"
            onClick={() => {
              openSample();
              navigate('/app/readout');
            }}
          >
            Explore a sample organisation first
          </button>
          {hasAny && (
            <>
              {' · '}
              <Link to="/app/workspaces">Open an existing workspace</Link>
            </>
          )}
        </p>
      </div>
    </main>
  );
}

export function Workspaces() {
  useTitle('Workspaces');
  const { store, setActive, removeWorkspace } = useStore();
  const [confirm, setConfirm] = useState<string | null>(null);
  return (
    <div className="page">
      <header className="page-top">
        <h1 className="h-page">Workspaces</h1>
        <p className="muted">One workspace per organisation. Assessors can keep a workspace for each client on this machine.</p>
      </header>
      {store.workspaces.length === 0 && <p className="empty">No workspaces yet. Start one below.</p>}
      <ol className="ws-list">
        {store.workspaces.map((w) => {
          const a = latest(w);
          const r = readout(a);
          const p = progress(a.answers);
          return (
            <li key={w.id} className={w.id === store.activeId ? 'is-active' : undefined}>
              <div className="ws-main">
                <h2>
                  {a.profile.name || 'Untitled'} {w.sample && <span className="tag">Sample</span>}
                </h2>
                <p className="meta">
                  {a.profile.sector} · {a.profile.people} people · {w.assessments.length} measurement{w.assessments.length > 1 ? 's' : ''}
                  {a.profile.assessor ? ` · assessed by ${a.profile.assessor}` : ''}
                </p>
              </div>
              <div className="ws-reading">
                <span className="num ws-index">{p.answered ? r.overall : '—'}</span>
                <span className="meta">
                  {p.answered}/{p.total}
                </span>
              </div>
              <div className="ws-actions">
                <button
                  type="button"
                  className="btn btn-small"
                  onClick={() => {
                    setActive(w.id);
                    navigate(p.answered < p.total ? '/app/measure' : '/app/readout');
                  }}
                >
                  Open <Arrow />
                </button>
                {confirm === w.id ? (
                  <>
                    <button
                      type="button"
                      className="btn btn-small btn-ghost"
                      onClick={() => {
                        removeWorkspace(w.id);
                        setConfirm(null);
                      }}
                    >
                      Delete for good
                    </button>
                    <button type="button" className="link-btn" onClick={() => setConfirm(null)}>
                      Keep it
                    </button>
                  </>
                ) : (
                  <button type="button" className="link-btn" onClick={() => setConfirm(w.id)}>
                    Delete
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <section className="ws-new" aria-labelledby="ws-new-h">
        <h2 id="ws-new-h" className="h-section">New measurement</h2>
        <StartForm assessorField />
      </section>
    </div>
  );
}
