import { useMemo, useState } from 'react';
import { AI_POLICY_TEMPLATE, backlog, discipline, promptFor } from '../engine';
import { Copy } from '../ui/icons';
import { useTitle } from '../ui/router';
import { copyText, useStore } from '../ui/store';
import { useToast } from '../ui/toast';

export function Prompts() {
  const { current } = useStore();
  const toast = useToast();
  useTitle('Prompt kit');
  const cards = useMemo(() => (current ? backlog(current.answers).slice(0, 12).map((s) => ({ ...promptFor(s, current.profile), discipline: s.discipline })) : []), [current]);
  const [open, setOpen] = useState<string | null>(null);
  if (!current) return null;

  const copy = async (text: string, what: string) => toast((await copyText(text)) ? `${what} copied.` : 'Copy failed. Select the text and copy it by hand.');

  return (
    <div className="page">
      <header className="page-top">
        <h1 className="h-page">Prompt kit</h1>
        <p className="muted">
          A ready-made prompt for each of your top open stories, built on the five-step framework: task, context, references, evaluate, iterate. Paste one into any AI assistant. Never paste personal data, and check what comes back before you use it.
        </p>
      </header>

      <section className="framework" aria-label="The five steps">
        {[
          ['Task', 'Say what you want, with a persona and an output format.'],
          ['Context', 'Give the background the assistant can’t know.'],
          ['References', 'Show examples of what good looks like.'],
          ['Evaluate', 'Check the output against what you needed.'],
          ['Iterate', 'Refine until it’s right; first drafts rarely are.'],
        ].map(([t, d], i) => (
          <div key={t}>
            <span className="label meta">{i + 1}</span>
            <h2>{t}</h2>
            <p className="muted">{d}</p>
          </div>
        ))}
      </section>

      {cards.length === 0 && <p className="empty">No open stories, so no prompts to suggest. The AI policy below still applies.</p>}

      <ol className="prompt-list">
        {cards.map((c) => {
          const s = c.storyId;
          const isOpen = open === c.id;
          return (
            <li key={c.id} className="prompt">
              <div className="prompt-head">
                <div>
                  <p className="label meta">
                    {s} · {discipline(c.discipline).name}
                  </p>
                  <h2>{c.title}</h2>
                </div>
                <div className="prompt-actions">
                  <button type="button" className="btn btn-small btn-chalk" onClick={() => copy(c.text, 'Prompt')}>
                    <Copy /> Copy prompt
                  </button>
                  <button type="button" className="link-btn" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : c.id)}>
                    {isOpen ? 'Hide' : 'Read it'}
                  </button>
                </div>
              </div>
              {isOpen && (
                <div className="prompt-body">
                  <pre className="prompt-text">{c.text}</pre>
                  <div className="prompt-side">
                    <h3 className="label">Evaluate</h3>
                    <ul>
                      {c.evaluate.map((e) => (
                        <li key={e}>{e}</li>
                      ))}
                    </ul>
                    <h3 className="label">If the answer misses, iterate</h3>
                    <ul>
                      {c.iterate.map((e) => (
                        <li key={e}>{e}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <section className="section policy" aria-labelledby="policy-h">
        <div className="section-head">
          <h2 id="policy-h" className="h-section">One-page AI use policy</h2>
          <button type="button" className="btn btn-small btn-ghost" onClick={() => copy(AI_POLICY_TEMPLATE(current.profile.name), 'Policy')}>
            <Copy /> Copy policy
          </button>
        </div>
        <pre className="policy-text">{AI_POLICY_TEMPLATE(current.profile.name)}</pre>
      </section>
    </div>
  );
}

