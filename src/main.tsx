import { StrictMode, Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/base.css';
import './styles/site.css';
import './styles/viz.css';
import './styles/app.css';
import { Landing } from './site/Landing';
import { Method, NotFound, Privacy } from './site/Pages';
import { AppRoot } from './app/App';
import { Shared } from './app/Shared';
import { usePath } from './ui/router';
import { StoreProvider } from './ui/store';
import { ToastProvider } from './ui/toast';

function Routes() {
  const path = usePath().replace(/\/+$/, '') || '/';
  if (path === '/') return <Landing />;
  if (path === '/method') return <Method />;
  if (path === '/privacy') return <Privacy />;
  if (path === '/r') return <Shared />;
  if (path === '/app' || path.startsWith('/app/')) return <AppRoot />;
  return <NotFound />;
}

/** Last line of defence: a render error shows a recovery screen instead of a blank page. */
class Boundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Plumbline error', error, info.componentStack);
  }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <main className="wrap crash">
        <h1 className="display">Something went out of true.</h1>
        <p>Your saved work is still in this browser. Reload the page; if this keeps happening, export your data from the instrument and open an issue on GitHub.</p>
        <p>
          <button type="button" className="btn btn-chalk" onClick={() => window.location.reload()}>
            Reload
          </button>
        </p>
      </main>
    );
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Boundary>
      <StoreProvider>
        <ToastProvider>
          <Routes />
        </ToastProvider>
      </StoreProvider>
    </Boundary>
  </StrictMode>,
);
