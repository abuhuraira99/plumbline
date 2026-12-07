import { useEffect, useMemo, useState } from 'react';
import { analyse, decodeShare, type Assessment } from '../engine';
import { Arrow, Mark, Print } from '../ui/icons';
import { Link, useTitle } from '../ui/router';
import { ReportDoc } from './Report';

/** Read-only readout from a share link: /r#<token>. The token never reaches a server. */
export function Shared() {
  const [hash, setHash] = useState(() => window.location.hash.slice(1));
  useEffect(() => {
    const on = () => setHash(window.location.hash.slice(1));
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const shared = useMemo(() => decodeShare(hash), [hash]);
  useTitle(shared ? `Shared readout · ${shared.profile.name}` : 'Shared readout');

  const view = useMemo(() => {
    if (!shared) return null;
    const a: Assessment = { id: 'shared', createdAt: shared.date ? `${shared.date}T12:00:00.000Z` : new Date().toISOString(), profile: shared.profile, answers: shared.answers };
    return { a, an: analyse(a) };
  }, [shared]);

  return (
    <div className="shared">
      <header className="site-head no-print">
        <div className="wrap site-head-in">
          <Link to="/" className="wordmark" aria-label="Plumbline home">
            <Mark /> <span>Plumbline</span>
          </Link>
          <div className="shared-actions">
            {view && (
              <button type="button" className="btn btn-small btn-ghost" onClick={() => window.print()}>
                <Print /> Print
              </button>
            )}
            <Link to="/app" className="btn btn-small btn-chalk">
              Measure your own <Arrow />
            </Link>
          </div>
        </div>
      </header>
      <main className="wrap shared-main" id="main">
        {view ? (
          <>
            <p className="notice no-print">A read-only copy shared with you. It was decoded in your browser from the link itself; nothing was fetched from a server.</p>
            <ReportDoc a={view.a} an={view.an} />
          </>
        ) : (
          <div className="page-head">
            <h1 className="display">This link can’t be read.</h1>
            <p>It may have been cut off when it was copied. Ask the sender for the full link, or start your own measurement.</p>
            <p>
              <Link to="/app" className="btn btn-chalk">
                Begin measurement <Arrow />
              </Link>
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
