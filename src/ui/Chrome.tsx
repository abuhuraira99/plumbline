import { Mark } from './icons';
import { Link, usePath } from './router';

export function SiteHeader() {
  const path = usePath();
  const item = (to: string, label: string) => (
    <Link to={to} aria-current={path === to ? 'page' : undefined}>
      {label}
    </Link>
  );
  return (
    <header className="site-head">
      <div className="wrap site-head-in">
        <Link to="/" className="wordmark" aria-label="Plumbline home">
          <Mark /> <span>Plumbline</span>
        </Link>
        <nav aria-label="Site" className="site-nav">
          {item('/method', 'Method')}
          {item('/privacy', 'Privacy')}
          <Link to="/app/sample">Sample readout</Link>
          <Link to="/app" className="site-nav-app">
            Open the instrument
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-foot">
      <div className="wrap site-foot-in">
        <div>
          <Link to="/" className="wordmark" aria-label="Plumbline home">
            <Mark /> <span>Plumbline</span>
          </Link>
          <p className="muted site-foot-note">An operational health instrument for small organisations. Runs entirely in your browser; your answers never reach a server.</p>
        </div>
        <nav aria-label="Footer" className="site-foot-nav">
          <Link to="/method">Method</Link>
          <Link to="/privacy">Privacy</Link>
          <Link to="/app">Open the instrument</Link>
          <Link to="/app/sample">Sample readout</Link>
          <a href="https://github.com/abuhuraira99/plumbline" rel="noopener">
            Source code
          </a>
        </nav>
        <p className="meta site-foot-credit">
          Method drawn from frameworks taught in twelve Google Career Certificate courses: NIST CSF, the data life cycle, PACE, the five-step prompting framework, user-centred design, Agile and Google’s research on effective teams. Plumbline is independent and not affiliated with Google. Designed and built by Abu Huraira, {new Date().getFullYear()}.
        </p>
      </div>
    </footer>
  );
}
