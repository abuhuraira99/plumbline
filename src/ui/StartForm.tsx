import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import { SECTORS, type Sector } from '../engine';
import { Arrow } from './icons';
import { navigate } from './router';
import { useStore } from './store';

interface Props {
  compact?: boolean;
  assessorField?: boolean;
}

export function StartForm({ compact = false, assessorField = false }: Props) {
  const id = useId();
  const { createWorkspace } = useStore();
  const [name, setName] = useState('');
  const [people, setPeople] = useState('');
  const [sector, setSector] = useState<Sector | ''>('');
  const [assessor, setAssessor] = useState('');
  const [error, setError] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const n = Number(people);
    if (!name.trim()) return setError('Add the organisation’s name so the report knows who it is for.');
    if (!Number.isFinite(n) || n < 1 || n > 100000) return setError('People should be a number between 1 and 100,000.');
    if (!sector) return setError('Pick the sector closest to yours; it sets the suggested north-star metric.');
    setError('');
    createWorkspace({ name: name.trim(), people: Math.round(n), sector, measuredBy: assessor.trim() ? 'Assessor' : 'Owner', assessor: assessor.trim() || undefined });
    navigate('/app/measure');
  };

  return (
    <form className={`start${compact ? ' is-compact' : ''}`} onSubmit={submit} noValidate aria-describedby={error ? `${id}-err` : undefined}>
      <label className="field start-name">
        <span>Organisation</span>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Tavrel Family Clinic" autoComplete="organization" maxLength={120} />
      </label>
      <label className="field">
        <span>People</span>
        <input className="input" value={people} onChange={(e) => setPeople(e.target.value.replace(/[^0-9]/g, ''))} inputMode="numeric" placeholder="42" maxLength={6} />
      </label>
      <label className="field">
        <span>Sector</span>
        <select className="select" value={sector} onChange={(e) => setSector(e.target.value as Sector)}>
          <option value="" disabled>
            Choose
          </option>
          {SECTORS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>
      {assessorField && (
        <label className="field start-name">
          <span>Assessor (optional)</span>
          <input className="input" value={assessor} onChange={(e) => setAssessor(e.target.value)} placeholder="Your name or firm, shown on the report" maxLength={80} />
        </label>
      )}
      <button className="btn btn-chalk start-go" type="submit">
        Begin measurement <Arrow />
      </button>
      {error ? (
        <p className="error start-msg" id={`${id}-err`} role="alert">
          {error}
        </p>
      ) : (
        <p className="meta start-msg">56 questions, about 30 minutes. Saved on this device as you go.</p>
      )}
    </form>
  );
}
