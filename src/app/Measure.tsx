import { useEffect, useMemo, useRef, useState } from 'react';
import { disciplines, levelValue, questions, questionsFor, type Answer, type Level } from '../engine';
import { Arrow, Back, Check } from '../ui/icons';
import { navigate, useTitle } from '../ui/router';
import { useStore } from '../ui/store';

function firstOpen(answers: Record<string, Answer>): number {
  const i = disciplines.findIndex((d) => questionsFor(d.id).some((q) => levelValue(answers[q.id]) === null));
  return i < 0 ? 0 : i;
}

export function Measure() {
  const { current, answer, complete, active } = useStore();
  const answers = current?.answers ?? {};
  const [di, setDi] = useState(() => {
    const want = new URLSearchParams(window.location.search).get('d');
    const i = disciplines.findIndex((d) => d.id === want);
    return i >= 0 ? i : firstOpen(answers);
  });
  const d = disciplines[di]!;
  const qs = useMemo(() => questionsFor(d.id), [d.id]);
  const topRef = useRef<HTMLHeadingElement>(null);
  useTitle(`Measure · ${d.name}`);

  const answeredAll = questions.filter((q) => levelValue(answers[q.id]) !== null).length;
  const answeredHere = qs.filter((q) => levelValue(answers[q.id]) !== null).length;

  useEffect(() => {
    topRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [di]);

  const go = (n: number) => setDi(Math.max(0, Math.min(disciplines.length - 1, n)));
  const finish = () => {
    complete();
    navigate('/app/readout');
  };

  if (!current) return null;
  const isLast = di === disciplines.length - 1;

  return (
    <div className="page measure">
      <div className="meter-wrap no-print">
        <ol className="meter" aria-label={`${answeredAll} of ${questions.length} questions answered`}>
          {questions.map((q) => {
            const on = levelValue(answers[q.id]) !== null;
            return <li key={q.id} className={`${on ? 'on' : ''}${q.discipline === d.id ? ' here' : ''}`} />;
          })}
        </ol>
        <span className="meta num">
          {answeredAll}/{questions.length}
        </span>
      </div>

      <nav className="dtabs no-print" aria-label="Disciplines">
        {disciplines.map((x, i) => {
          const n = questionsFor(x.id).filter((q) => levelValue(answers[q.id]) !== null).length;
          return (
            <button key={x.id} type="button" className={`dtab${i === di ? ' is-on' : ''}${n === 7 ? ' is-done' : ''}`} aria-current={i === di ? 'step' : undefined} onClick={() => go(i)}>
              <span className="dtab-idx">{x.index}</span>
              <span className="dtab-name">{x.name}</span>
              <span className="dtab-n num">{n === 7 ? <Check width={14} height={14} /> : `${n}/7`}</span>
            </button>
          );
        })}
      </nav>

      <header className="measure-head">
        <span className="measure-idx display" aria-hidden>
          {d.index}
        </span>
        <div>
          <h1 className="h-page" tabIndex={-1} ref={topRef}>
            {d.name}
          </h1>
          <p className="measure-q">{d.question}</p>
          <p className="meta">
            {d.frame} · {answeredHere} of 7 answered
          </p>
        </div>
      </header>

      <ol className="qlist">
        {qs.map((q, qi) => (
          <QuestionRow key={q.id} n={qi + 1} id={q.id} answer={answers[q.id]} onAnswer={(a) => answer(q.id, a)} />
        ))}
      </ol>

      <footer className="measure-foot">
        <button type="button" className="btn btn-ghost" onClick={() => go(di - 1)} disabled={di === 0}>
          <Back /> {di > 0 ? disciplines[di - 1]!.name : 'Previous'}
        </button>
        {isLast ? (
          <button type="button" className="btn btn-chalk" onClick={finish}>
            {answeredAll === questions.length ? 'See the readout' : `See the readout (${questions.length - answeredAll} unanswered)`} <Arrow />
          </button>
        ) : (
          <button type="button" className="btn btn-chalk" onClick={() => go(di + 1)}>
            Next: {disciplines[di + 1]!.name} <Arrow />
          </button>
        )}
      </footer>
      {active && answeredAll > 0 && !isLast && (
        <p className="meta measure-skip">
          <button type="button" className="link-btn" onClick={finish}>
            Skip to the readout now
          </button>{' '}
          (unanswered questions are left out of the scores)
        </p>
      )}
    </div>
  );
}

function QuestionRow({ id, n, answer, onAnswer }: { id: string; n: number; answer?: Answer; onAnswer: (a: Answer | null) => void }) {
  const q = questions.find((x) => x.id === id)!;
  const [open, setOpen] = useState(false);
  const name = `q-${id}`;
  const value = answer?.unsure ? 'u' : answer?.level ?? null;

  const onKey = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).tagName === 'TEXTAREA') return;
    if (['1', '2', '3', '4'].includes(e.key)) {
      onAnswer({ level: (Number(e.key) - 1) as Level, note: answer?.note });
    } else if (e.key.toLowerCase() === 'u') {
      onAnswer({ level: null, unsure: true, note: answer?.note });
    }
  };

  return (
    <li className={`qrow${value !== null ? ' is-answered' : ''}`} onKeyDown={onKey}>
      <fieldset>
        <legend className="qhead">
          <span className="qid label">
            {String(n).padStart(2, '0')} · {q.id}
          </span>
          <span className="qprompt">{q.prompt}</span>
        </legend>
        <div className="scale" role="presentation">
          {q.options.map((label, lv) => (
            <label key={lv} className={`scale-opt${value === lv ? ' is-on' : ''}`}>
              <input type="radio" name={name} checked={value === lv} onChange={() => onAnswer({ level: lv as Level, note: answer?.note })} />
              <span className="scale-tick" aria-hidden>
                {lv + 1}
              </span>
              <span className="scale-text">{label}</span>
            </label>
          ))}
        </div>
        <div className="qtools">
          <label className={`unsure${value === 'u' ? ' is-on' : ''}`}>
            <input type="radio" name={name} checked={value === 'u'} onChange={() => onAnswer({ level: null, unsure: true, note: answer?.note })} />
            Not sure
          </label>
          {value !== null && (
            <button type="button" className="link-btn meta" onClick={() => onAnswer(null)}>
              Clear
            </button>
          )}
          <button type="button" className="link-btn qwhy-btn" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            {open ? 'Hide why this matters' : 'Why this matters'}
          </button>
        </div>
        {open && (
          <div className="qwhy">
            <p>{q.why}</p>
            <p>
              <span className="label">First fix</span> {q.fix}
            </p>
            <p className="meta">{q.framework}</p>
            <label className="field">
              <span>Note (optional, stays on this device)</span>
              <textarea className="textarea" value={answer?.note ?? ''} maxLength={2000} onChange={(e) => answer && onAnswer({ ...answer, note: e.target.value })} disabled={!answer} placeholder={answer ? 'Who owns this, what you already tried…' : 'Answer first to add a note'} />
            </label>
          </div>
        )}
      </fieldset>
    </li>
  );
}
