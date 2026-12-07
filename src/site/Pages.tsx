import { BANDS, MAX_LEAN, disciplines, questions } from '../engine';
import { SiteFooter, SiteHeader } from '../ui/Chrome';
import { Arrow } from '../ui/icons';
import { Link, useTitle } from '../ui/router';

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
    </>
  );
}

export function Method() {
  useTitle('Method');
  return (
    <Shell>
      <header className="page-head">
        <div className="wrap">
          <h1 className="display">How the measurement works.</h1>
          <p>Every number Plumbline shows can be traced back to an answer and a rule on this page. No black box, no hidden weighting.</p>
        </div>
      </header>
      <div className="wrap band">
        <div className="prose">
          <h2>Eight disciplines, seven questions each</h2>
          <p>
            Plumbline asks {questions.length} questions. Each has four answers written as observable practice, from weakest to strongest, plus “Not sure”. The disciplines and the frameworks behind them:
          </p>
        </div>
        <table className="method-table">
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">Discipline</th>
              <th scope="col">Framework</th>
              <th scope="col">Course it comes from</th>
            </tr>
          </thead>
          <tbody>
            {disciplines.map((d) => (
              <tr key={d.id}>
                <td>{d.index}</td>
                <td>
                  <strong>{d.name}</strong>
                  <br />
                  <span className="muted">{d.question}</span>
                </td>
                <td>{d.frame}</td>
                <td className="muted">{d.course}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="prose">
          <h2>Scores</h2>
          <p>
            Answers score 0, ⅓, ⅔ or 1. A discipline’s score is the weighted mean of its answered questions, times 100. Questions that matter more (two-step sign-in, backups, personal data) carry a weight of 3; most carry 1 or 2. <strong>“Not sure” scores 0</strong>, because a control nobody can confirm cannot be relied on. Unanswered questions are left out and shown as missing.
          </p>
          <p>The overall index is the mean of the eight discipline scores. It falls into one of four bands:</p>
          <ul>
            {(Object.keys(BANDS) as (keyof typeof BANDS)[]).map((b) => (
              <li key={b}>
                <strong>{BANDS[b].label}</strong>, {BANDS[b].min} and above: {BANDS[b].note}
              </li>
            ))}
          </ul>
          <h2>Lean</h2>
          <p>
            The elevation draws each discipline as a course of a wall. A course drifts sideways in proportion to its gap from 100, and the drift accumulates up the wall. The lean in degrees is (100 − index) ÷ 100 × {MAX_LEAN}°, so a perfect index stands plumb and an index of zero leans {MAX_LEAN}°.
          </p>
          <h2>Risks</h2>
          <p>
            Questions with a known failure mode carry a risk. A risk opens when the answer is at level 0, level 1 or “Not sure”. Likelihood is 4 for no control or not sure, and 3 for a partial control. Impact comes from the question (1 to 5) and rises by one for organisations of 50 people or more, because more people, devices and accounts are exposed. Severity is likelihood × impact: 15 and above is critical, 10 high, 5 medium, anything lower low. Each risk records which parts of the CIA triad it threatens (confidentiality, integrity, availability) and the NIST Cybersecurity Framework function where that applies.
          </p>
          <h2>The 90-day plan</h2>
          <p>
            Every answer below the strongest level becomes a story with an owner and a size in story points. Value is weight × gap × impact; priority is value ÷ points, which puts quick, high-value fixes first (a lightweight version of weighted shortest job first). Stories fill six two-week sprints up to a capacity that starts at 5 + 1.6 × √people points per sprint, adjustable in the plan. Anything that doesn’t fit goes to “Later”.
          </p>
          <h2>Metrics</h2>
          <p>
            Each sector gets a suggested north-star metric that you can rename. Each discipline gets one driver metric: the metric attached to its weakest answer where one exists, otherwise a sensible default with a target, a source and a rhythm.
          </p>
          <h2>Prompts and runbooks</h2>
          <p>
            Each open story gets a ready-to-paste prompt built on the five-step framework (task, context, references, evaluate, iterate), with your organisation’s details filled in and a reminder never to paste personal data. Runbooks follow help-desk troubleshooting practice: ask questions, isolate the problem, start with the quickest step and record what you did.
          </p>
          <h2>Limits</h2>
          <p>
            Plumbline is a structured self-assessment, not an audit or a certification. It measures what you report. Answer as things are, not as they should be; the plan is only as honest as the answers.
          </p>
          <p>
            <Link to="/app" className="btn btn-chalk">
              Begin measurement <Arrow />
            </Link>
          </p>
        </div>
      </div>
    </Shell>
  );
}

export function Privacy() {
  useTitle('Privacy');
  return (
    <Shell>
      <header className="page-head">
        <div className="wrap">
          <h1 className="display">Private by construction.</h1>
          <p>This page describes how the software works, not a promise layered on top of it.</p>
        </div>
      </header>
      <div className="wrap band">
        <div className="prose">
          <h2>Where your data lives</h2>
          <p>Everything you enter (organisation details, answers, notes, plans, charters) is saved in your browser’s local storage on this device. Plumbline has no database, no accounts and no backend that could receive it.</p>
          <h2>What the server does</h2>
          <p>The site is a set of static files (HTML, CSS, JavaScript and fonts) served from Cloudflare’s network. Like any web server, it sees standard request details such as your IP address when it delivers those files. It never receives your answers, because the app never sends them.</p>
          <h2>Share links</h2>
          <p>A share link stores a read-only copy of one assessment after the “#” in the address. Browsers do not send that part of an address to any server. Anyone you give the link to can read the readout, so share it as you would share the report itself.</p>
          <h2>Backups and moving machines</h2>
          <p>Use Export in the app to download a JSON file of your workspaces, and Import to load it on another computer. Clearing your browser data deletes your workspaces, so export first.</p>
          <h2>Analytics</h2>
          <p>None. No trackers, no third-party scripts, no fonts loaded from other domains.</p>
          <h2>AI</h2>
          <p>Plumbline does not call any AI service. The prompt kit gives you text to paste into an assistant of your choice, and reminds you not to include personal data.</p>
          <p>
            <Link to="/app" className="btn btn-chalk">
              Open the instrument <Arrow />
            </Link>
          </p>
        </div>
      </div>
    </Shell>
  );
}

export function NotFound() {
  useTitle('Not found');
  return (
    <Shell>
      <header className="page-head">
        <div className="wrap">
          <h1 className="display">This page is out of true.</h1>
          <p>The address doesn’t match anything in Plumbline. It may have been mistyped, or the link may be old.</p>
          <p>
            <Link to="/" className="btn btn-ghost">
              Back to the start <Arrow />
            </Link>
          </p>
        </div>
      </header>
    </Shell>
  );
}
