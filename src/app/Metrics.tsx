import { useMemo, useState } from 'react';
import { kpiTree } from '../engine';
import { useTitle } from '../ui/router';
import { useStore } from '../ui/store';
import { useToast } from '../ui/toast';
import { KpiTreeView } from '../ui/viz';

export function Metrics() {
  const { current, active, setNorthStar } = useStore();
  const toast = useToast();
  useTitle('Metrics');
  const tree = useMemo(() => {
    if (!current) return null;
    const t = kpiTree(current.answers, current.profile.sector);
    if (active?.northStar) t.northStar = active.northStar;
    return t;
  }, [current, active?.northStar]);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: '', definition: '', target: '' });
  if (!current || !tree) return null;

  return (
    <div className="page">
      <header className="page-top">
        <h1 className="h-page">Metrics</h1>
        <p className="muted">One north-star metric that says whether {current.profile.name} is succeeding, and one driver per discipline that moves it. Blue drivers track a gap from your answers.</p>
      </header>
      <figure>
        <KpiTreeView tree={tree} />
        <figcaption className="fig">
          <span>
            <b>Fig. 1</b> Metric tree for a {current.profile.sector.toLowerCase()} organisation.
          </span>
          <span>Review weekly drivers at the weekly meeting; the rest monthly</span>
        </figcaption>
      </figure>

      <section className="section ns-edit no-print" aria-labelledby="ns-h">
        <div className="section-head">
          <h2 id="ns-h" className="h-section">Your north star</h2>
          {!editing && (
            <button
              type="button"
              className="btn btn-ghost btn-small"
              onClick={() => {
                setForm({ ...tree.northStar });
                setEditing(true);
              }}
            >
              Rename or redefine
            </button>
          )}
        </div>
        {editing ? (
          <form
            className="ns-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (!form.name.trim()) return;
              setNorthStar({ name: form.name.trim(), definition: form.definition.trim(), target: form.target.trim() });
              setEditing(false);
              toast('North star saved.');
            }}
          >
            <label className="field">
              <span>Metric</span>
              <input className="input" value={form.name} maxLength={160} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </label>
            <label className="field">
              <span>How it’s calculated</span>
              <input className="input" value={form.definition} maxLength={400} onChange={(e) => setForm({ ...form, definition: e.target.value })} />
            </label>
            <label className="field">
              <span>Target</span>
              <input className="input" value={form.target} maxLength={160} onChange={(e) => setForm({ ...form, target: e.target.value })} />
            </label>
            <div className="ns-actions">
              <button type="submit" className="btn btn-chalk btn-small">
                Save
              </button>
              <button type="button" className="link-btn" onClick={() => setEditing(false)}>
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <p className="muted">A good north star is something customers would recognise as value, that the whole team can influence, and that you can count every week or month. Write exactly how it is calculated so nobody argues about the number.</p>
        )}
      </section>
    </div>
  );
}
