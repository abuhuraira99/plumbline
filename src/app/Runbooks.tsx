import { useState } from 'react';
import { RUNBOOKS, runbookMarkdown } from '../engine';
import { Copy } from '../ui/icons';
import { useTitle } from '../ui/router';
import { copyText, useStore } from '../ui/store';
import { useToast } from '../ui/toast';

export function Runbooks() {
  const { current } = useStore();
  const toast = useToast();
  useTitle('Runbooks');
  const [id, setId] = useState(RUNBOOKS[0]!.id);
  const rb = RUNBOOKS.find((r) => r.id === id) ?? RUNBOOKS[0]!;

  return (
    <div className="page">
      <header className="page-top">
        <h1 className="h-page">Runbooks</h1>
        <p className="muted">What to do in the first hour, written so anyone on the team can follow it. Print them, or paste them into your knowledge base.</p>
      </header>
      <div className="rb">
        <nav className="rb-list" aria-label="Runbooks">
          {RUNBOOKS.map((r) => (
            <button key={r.id} type="button" className={r.id === id ? 'is-on' : ''} aria-current={r.id === id ? 'true' : undefined} onClick={() => setId(r.id)}>
              <span className="label meta">
                {r.id} · {r.kind}
              </span>
              {r.title}
            </button>
          ))}
        </nav>
        <article className="rb-doc">
          <div className="section-head">
            <p className="label meta">
              {rb.id} · {rb.kind} runbook
            </p>
            <button type="button" className="btn btn-small btn-ghost no-print" onClick={async () => toast((await copyText(runbookMarkdown(rb, current?.profile.name ?? ''))) ? 'Runbook copied as Markdown.' : 'Copy failed.')}>
              <Copy /> Copy
            </button>
          </div>
          <h2 className="rb-title">{rb.title}</h2>
          <p className="muted">When: {rb.when}</p>
          <ol className="rb-steps">
            {rb.steps.map((s) => (
              <li key={s.label}>
                <h3>{s.label}</h3>
                <p>{s.detail}</p>
              </li>
            ))}
          </ol>
          <h3 className="label">Record in the ticket</h3>
          <ul className="rb-record">
            {rb.record.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </article>
      </div>
    </div>
  );
}
