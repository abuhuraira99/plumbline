import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { encodeShare, progress, readout } from '../engine';
import { Download, Mark, Print, Share, Upload } from '../ui/icons';
import { Link, navigate, usePath } from '../ui/router';
import { copyText, download, slug, useStore } from '../ui/store';
import { useToast } from '../ui/toast';
import { Measure } from './Measure';
import { Readout } from './Readout';
import { Risks } from './Risks';
import { PlanView } from './Plan';
import { Metrics } from './Metrics';
import { Prompts } from './Prompts';
import { Team } from './Team';
import { Runbooks } from './Runbooks';
import { Report } from './Report';
import { Workspaces, Welcome } from './Workspaces';

const NAV: [string, string, string][] = [
  ['readout', 'Readout', '01'],
  ['measure', 'Measure', '02'],
  ['risks', 'Risks', '03'],
  ['plan', 'Plan', '04'],
  ['metrics', 'Metrics', '05'],
  ['prompts', 'Prompts', '06'],
  ['team', 'Team', '07'],
  ['runbooks', 'Runbooks', '08'],
  ['report', 'Report', '09'],
];

export function AppRoot() {
  const path = usePath();
  const { active, openSample, store } = useStore();
  const section = path.replace(/^\/app\/?/, '').split('/')[0] || '';

  // /app/sample opens the labelled sample organisation.
  useEffect(() => {
    if (section === 'sample') {
      openSample();
      navigate('/app/readout', { replace: true });
    }
  }, [section, openSample]);

  if (section === 'sample') return null;
  if (section === 'workspaces') return <Shell section="workspaces"><Workspaces /></Shell>;
  if (!active) return <Welcome hasAny={store.workspaces.length > 0} />;

  let page: ReactNode;
  switch (section) {
    case '':
    case 'readout':
      page = <Readout />;
      break;
    case 'measure':
      page = <Measure />;
      break;
    case 'risks':
      page = <Risks />;
      break;
    case 'plan':
      page = <PlanView />;
      break;
    case 'metrics':
      page = <Metrics />;
      break;
    case 'prompts':
      page = <Prompts />;
      break;
    case 'team':
      page = <Team />;
      break;
    case 'runbooks':
      page = <Runbooks />;
      break;
    case 'report':
      page = <Report />;
      break;
    default:
      page = <Readout />;
  }
  return <Shell section={section || 'readout'}>{page}</Shell>;
}

function Shell({ section, children }: { section: string; children: ReactNode }) {
  const { active, current, store, setActive, importJson, exportJson, saveOk } = useStore();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const done = current ? progress(current.answers) : { answered: 0, total: 56 };
  const r = current ? readout(current) : null;

  const share = async () => {
    if (!current) return;
    const url = `${window.location.origin}/r#${encodeShare(current)}`;
    const ok = await copyText(url);
    toast(ok ? 'Read-only link copied. It carries the answers, so share it like the report.' : 'Copy failed. Your browser blocked clipboard access.');
  };

  const onImport = async (f: File | undefined) => {
    if (!f) return;
    if (f.size > 5_000_000) return toast('That file is too large to be a Plumbline export.');
    const res = importJson(await f.text());
    toast(res.message);
    if (fileRef.current) fileRef.current.value = '';
  };

  return (
    <div className="app">
      <a className="skip" href="#app-main">
        Skip to content
      </a>
      <aside className="rail no-print" aria-label="Instrument">
        <Link to="/" className="wordmark rail-mark" aria-label="Plumbline home">
          <Mark /> <span>Plumbline</span>
        </Link>
        {active && current && (
          <div className="rail-org">
            <label className="field">
              <span>Workspace</span>
              <select
                className="select"
                value={active.id}
                onChange={(e) => {
                  if (e.target.value === '__all') navigate('/app/workspaces');
                  else setActive(e.target.value);
                }}
              >
                {store.workspaces.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.assessments[w.assessments.length - 1]!.profile.name || 'Untitled'}
                    {w.sample ? ' (sample)' : ''}
                  </option>
                ))}
                <option value="__all">All workspaces…</option>
              </select>
            </label>
            {r && (
              <div className="rail-reading">
                <span className="rail-index num">{r.overall}</span>
                <span className="meta">
                  index · {r.lean}° off true
                  <br />
                  {done.answered}/{done.total} answered
                </span>
              </div>
            )}
          </div>
        )}
        <nav className="rail-nav" aria-label="Modules">
          {NAV.map(([id, label, idx]) => (
            <Link key={id} to={`/app/${id}`} aria-current={section === id ? 'page' : undefined}>
              <span className="rail-idx">{idx}</span>
              {label}
            </Link>
          ))}
        </nav>
        <div className="rail-tools">
          <button type="button" className="rail-tool" onClick={share} disabled={!current}>
            <Share /> Share read-only link
          </button>
          <button
            type="button"
            className="rail-tool"
            onClick={() => {
              download(`plumbline-${slug(current?.profile.name ?? 'export')}-${new Date().toISOString().slice(0, 10)}.json`, exportJson());
              toast('Exported every workspace as a JSON file.');
            }}
          >
            <Download /> Export all (JSON)
          </button>
          <button type="button" className="rail-tool" onClick={() => fileRef.current?.click()}>
            <Upload /> Import
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => onImport(e.target.files?.[0])} />
          <Link to="/app/report" className="rail-tool">
            <Print /> Board report
          </Link>
        </div>
        <p className="rail-private meta">{saveOk ? 'Saved in this browser. Nothing is sent anywhere.' : 'This browser is blocking storage (private mode or full). Export a copy so you don’t lose work.'}</p>
      </aside>
      <main id="app-main" className="app-main">
        {active?.sample && (
          <p className="sample-note no-print">
            You’re viewing a fictional sample organisation. <Link to="/app/workspaces">Start your own measurement</Link>.
          </p>
        )}
        {children}
      </main>
    </div>
  );
}
