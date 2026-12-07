import { useMemo } from 'react';
import { analyse, compare, disciplines, question, readout, sampleWorkspace } from '../engine';
import { SiteFooter, SiteHeader } from '../ui/Chrome';
import { Elevation, coursesFor } from '../ui/Elevation';
import { Arrow, Lock } from '../ui/icons';
import { Link, useTitle } from '../ui/router';
import { StartForm } from '../ui/StartForm';
import { HeatGrid, KpiTreeView, ScoreIndex, SprintStrip } from '../ui/viz';

const MODULES: [string, string][] = [
  ['Readout', 'Eight scores, your lean off true, and the three moves to make first.'],
  ['Risk register', 'Every weak answer scored for likelihood and impact, mapped to confidentiality, integrity and availability.'],
  ['90-day plan', 'Gaps become stories, sized and ordered by value over effort, filled into six two-week sprints.'],
  ['Board', 'To do, doing, done. Exports to Trello, Jira or a spreadsheet as CSV.'],
  ['Metrics', 'A north-star metric for your sector and one driver per discipline, each with a target and a rhythm.'],
  ['Prompt kit', 'A five-step AI prompt for every open story, plus a one-page AI use policy.'],
  ['Team', 'A team charter and the five dynamics of effective teams, read from your answers.'],
  ['Runbooks', 'Step-by-step responses for phishing, lost devices, ransomware and everyday IT faults.'],
  ['Board report', 'One printable document for the people who fund and govern you.'],
];

export function Landing() {
  useTitle('');
  const ws = useMemo(() => sampleWorkspace(), []);
  const [q3, q4] = [ws.assessments[0]!, ws.assessments[1]!];
  const an = useMemo(() => analyse(q4, ws), [q4, ws]);
  const before = useMemo(() => readout(q3), [q3]);
  const deltas = useMemo(() => Object.fromEntries(compare(q3, q4).map((d) => [d.id, d.change])), [q3, q4]);
  const backup = question('SEC-02');
  const backupRisk = an.risks.find((r) => r.questionId === 'SEC-02');
  const backupSprint = an.plan.sprints.find((s) => s.stories.some((x) => x.id === 'SEC-02'));

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main">
        {/* ── Hero ─────────────────────────────────────── */}
        <section className="hero">
          <div className="wrap hero-in">
            <div className="hero-copy">
              <h1 className="display hero-title">Is your organisation standing straight?</h1>
              <p className="hero-sub">
                Plumbline measures how a small organisation really runs, from passwords to people, and turns every weak point into a risk, a task and a number to watch. Nothing leaves your browser.
              </p>
              <StartForm />
            </div>
            <div className="hero-figure">
              <Elevation
                courses={coursesFor(an.readout.disciplines)}
                lean={an.readout.lean}
                overall={an.readout.overall}
                title={`Elevation of a sample organisation: eight courses of a wall leaning ${an.readout.lean} degrees off a plumb line. Overall index ${an.readout.overall}.`}
              />
              <p className="fig">
                <span>
                  <b>Fig. 0</b> Tavrel Family Clinic, a sample organisation. Drag the bob.
                </span>
                <span>Readings illustrative · computed in your browser</span>
              </p>
            </div>
          </div>
        </section>

        {/* ── Eight courses ────────────────────────────── */}
        <section className="band" aria-labelledby="courses-h">
          <div className="wrap split">
            <div className="split-lead">
              <h2 id="courses-h" className="h2">Eight courses, one wall.</h2>
              <p className="muted">
                Each discipline is a course of the wall. A weak course doesn’t fall on its own; it pushes everything above it off true. That’s why Plumbline measures all eight together, and why it starts at the foundation.
              </p>
              <Link to="/method" className="btn btn-ghost">
                Read the method <Arrow />
              </Link>
            </div>
            <ol className="courses">
              {disciplines.map((d) => (
                <li key={d.id} className="course">
                  <span className="course-idx">{d.index}</span>
                  <div>
                    <h3 className="course-name">{d.name}</h3>
                    <p className="course-q">{d.question}</p>
                    <p className="meta course-frame">{d.frame}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ── Answer to Monday ─────────────────────────── */}
        <section className="band band-rule" aria-labelledby="chain-h">
          <div className="wrap">
            <div className="split-lead narrow">
              <h2 id="chain-h" className="h2">One answer becomes Monday’s work.</h2>
              <p className="muted">A score you frame on the wall changes nothing. In Plumbline every weak answer is carried through to a risk you can rank, a task with an owner, and a number that tells you when it’s fixed.</p>
            </div>
            <ol className="chain" aria-label="How one answer flows through Plumbline">
              <li className="chain-step">
                <span className="label">Answer · {backup.id}</span>
                <p className="chain-q">{backup.prompt}</p>
                <p className="chain-a">“{backup.options[q4.answers['SEC-02']?.level ?? 1]}”</p>
              </li>
              <li className="chain-step">
                <span className="label">Risk · {backupRisk?.id ?? 'R-SEC-02'}</span>
                <p className="chain-title">{backup.risk?.title}</p>
                <p className="chain-calc num">
                  Likelihood {backupRisk?.likelihood ?? 3} × impact {backupRisk?.impact ?? 5} = <strong>{backupRisk?.score ?? 15}</strong>, {backupRisk?.severity ?? 'critical'}
                </p>
              </li>
              <li className="chain-step">
                <span className="label">Task · Sprint {backupSprint?.number ?? 1}</span>
                <p className="chain-title">{backup.story.title}</p>
                <p className="meta">
                  {backup.story.points} points · owner: {backup.story.owner}
                </p>
              </li>
              <li className="chain-step">
                <span className="label">Metric</span>
                <p className="chain-title">{backup.metric?.name}</p>
                <p className="meta">Target: {backup.metric?.target}</p>
              </li>
            </ol>
            <p className="fig">
              <span>
                <b>Fig. 1</b> The backup question, traced from answer to metric.
              </span>
              <span>Framework: {backup.framework}</span>
            </p>
          </div>
        </section>

        {/* ── What you leave with ──────────────────────── */}
        <section className="band" aria-labelledby="leave-h">
          <div className="wrap">
            <h2 id="leave-h" className="h2 wide-h">What you leave with.</h2>
            <div className="leave">
              <ol className="modules">
                {MODULES.map(([name, line], i) => (
                  <li key={name}>
                    <span className="label meta">{String(i + 1).padStart(2, '0')}</span>
                    <div>
                      <h3>{name}</h3>
                      <p className="muted">{line}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="leave-figs">
                <figure>
                  <ScoreIndex scores={an.readout.disciplines} />
                  <figcaption className="fig">
                    <span>
                      <b>Fig. 2</b> Readout, sample organisation.
                    </span>
                    <span>Index {an.readout.overall} of 100</span>
                  </figcaption>
                </figure>
                <figure>
                  <HeatGrid risks={an.risks} />
                  <figcaption className="fig">
                    <span>
                      <b>Fig. 3</b> Risk register: {an.risks.length} open risks by likelihood and impact.
                    </span>
                    <span>Denser hatching, higher risk</span>
                  </figcaption>
                </figure>
              </div>
            </div>
            <figure className="leave-wide">
              <SprintStrip plan={an.plan} limit={3} />
              <figcaption className="fig">
                <span>
                  <b>Fig. 4</b> The first six weeks of the 90-day plan. Blue stories close a risk.
                </span>
                <span>
                  {an.stories.length} stories · {an.plan.capacity} points per sprint
                </span>
              </figcaption>
            </figure>
            <figure className="leave-wide">
              <KpiTreeView tree={an.kpis} />
              <figcaption className="fig">
                <span>
                  <b>Fig. 5</b> Metric tree: one north star, one driver per discipline. Blue drivers track an open gap.
                </span>
                <span>Sector: healthcare</span>
              </figcaption>
            </figure>
          </div>
        </section>

        {/* ── Re-measure ───────────────────────────────── */}
        <section className="band band-rule" aria-labelledby="again-h">
          <div className="wrap again">
            <div className="split-lead">
              <h2 id="again-h" className="h2">Measure again. Watch it straighten.</h2>
              <p className="muted">
                Re-measuring each quarter starts from your last answers, so you only change what changed. The sample clinic moved from {before.overall} to {an.readout.overall} in one quarter, and its lean dropped from {before.lean}° to {an.readout.lean}°.
              </p>
            </div>
            <div className="again-pair">
              <figure>
                <Elevation courses={coursesFor(before.disciplines)} lean={before.lean} overall={before.overall} title={`September: leaning ${before.lean} degrees, index ${before.overall}.`} interactive={false} build={false} />
                <figcaption className="fig">
                  <span>
                    <b>September</b> index {before.overall}
                  </span>
                  <span>{before.lean}° off true</span>
                </figcaption>
              </figure>
              <figure>
                <Elevation courses={coursesFor(an.readout.disciplines)} lean={an.readout.lean} overall={an.readout.overall} title={`December: leaning ${an.readout.lean} degrees, index ${an.readout.overall}.`} interactive={false} build={false} />
                <figcaption className="fig">
                  <span>
                    <b>December</b> index {an.readout.overall}
                  </span>
                  <span>{an.readout.lean}° off true</span>
                </figcaption>
              </figure>
            </div>
            <div className="again-deltas">
              <ScoreIndex scores={an.readout.disciplines} deltas={deltas} />
            </div>
          </div>
        </section>

        {/* ── Privacy ──────────────────────────────────── */}
        <section className="night" aria-labelledby="private-h">
          <div className="wrap night-in">
            <div>
              <Lock width={28} height={28} />
              <h2 id="private-h" className="h2">Your weak points stay yours.</h2>
              <p>
                An honest measurement needs honest answers, and nobody admits their backups are untested to a stranger’s server. So Plumbline has no server to admit it to. The site is a set of static files; everything you enter lives in this browser.
              </p>
              <Link to="/privacy" className="btn btn-ghost night-btn">
                How privacy works <Arrow />
              </Link>
            </div>
            <dl className="ledger">
              <div>
                <dt>Your answers</dt>
                <dd>Stored in this browser only</dd>
              </div>
              <div>
                <dt>Our server</dt>
                <dd>Serves static files. Never receives answers.</dd>
              </div>
              <div>
                <dt>Accounts</dt>
                <dd>None. Nothing to sign up for, nothing to breach.</dd>
              </div>
              <div>
                <dt>Share links</dt>
                <dd>Carried after the # in the address, which browsers never send.</dd>
              </div>
              <div>
                <dt>Backups</dt>
                <dd>Export a JSON file whenever you like, and import it on another machine.</dd>
              </div>
              <div className="ledger-total">
                <dt>Answers sent to anyone</dt>
                <dd className="num">0 bytes</dd>
              </div>
            </dl>
          </div>
        </section>

        {/* ── Assessors ────────────────────────────────── */}
        <section className="band" aria-labelledby="assess-h">
          <div className="wrap split">
            <div className="split-lead">
              <h2 id="assess-h" className="h2">Run it for your clients.</h2>
              <p className="muted">
                IT consultants, managed-service providers and fractional COOs use the same instrument as a structured assessment. Keep one workspace per client on your machine, put your name on the report, and hand over a plan the client can start on the next morning.
              </p>
            </div>
            <div className="assess-form">
              <StartForm compact assessorField />
            </div>
          </div>
        </section>

        {/* ── Close ────────────────────────────────────── */}
        <section className="close">
          <div className="wrap close-in">
            <p className="display close-title">Find true vertical. Then build on it.</p>
            <div className="close-actions">
              <Link to="/app" className="btn btn-chalk">
                Open the instrument <Arrow />
              </Link>
              <Link to="/app/sample" className="btn btn-ghost">
                Explore the sample readout <Arrow />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
