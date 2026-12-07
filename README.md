<div align="center">

<img src="public/favicon.svg" width="56" alt="Plumbline mark: a datum line, a blue plumb line and a brass bob">

# Plumbline

**A business health check for small organisations.**
Eight disciplines, 56 questions, one sitting, and a 90-day plan at the end.
It runs in your browser and never sends your answers anywhere.

[![Live](https://img.shields.io/badge/live-plumbline.iamabuhuraira7.workers.dev-2340ff?style=flat-square)](https://plumbline.iamabuhuraira7.workers.dev)
[![CI](https://img.shields.io/github/actions/workflow/status/abuhuraira99/plumbline/ci.yml?branch=main&style=flat-square&label=tests)](https://github.com/abuhuraira99/plumbline/actions)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?style=flat-square&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19-149eca?style=flat-square&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?style=flat-square&logo=vite&logoColor=white)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-f38020?style=flat-square&logo=cloudflare&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.10%2B-3776ab?style=flat-square&logo=python&logoColor=white)
![Playwright](https://img.shields.io/badge/E2E-Playwright%20%C2%B7%203%20engines-2ead33?style=flat-square&logo=playwright&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-15171a?style=flat-square)

<img src="docs/screenshots/01-landing-hero.png" alt="Plumbline landing page: the headline 'Is your organisation standing straight?', the start form, and the elevation drawing of a wall of eight courses leaning 3.6 degrees off a plumb line" width="100%">

</div>

---

## Contents

- [Why it exists](#why-it-exists)
- [What it does](#what-it-does)
- [Screenshots](#screenshots)
- [How the measurement works](#how-the-measurement-works)
- [Architecture](#architecture)
- [Where each discipline comes from](#where-each-discipline-comes-from)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Testing](#testing)
- [The Python toolkit](#the-python-toolkit)
- [Deployment](#deployment)
- [Project structure](#project-structure)
- [Privacy and security](#privacy-and-security)
- [Design](#design)
- [Roadmap](#roadmap)
- [License](#license)

## Why it exists

Most organisations of 5 to 200 people have no CIO, no COO and no security lead. The owner or an office manager knows things are fragile: a password everyone shares, backups nobody has restored, numbers that never match, a project that always slips. What they don't know is where to start, and a consultant to tell them costs more than they can spend.

Free self-assessments exist, one discipline at a time: a cyber questionnaire here, an AI-readiness quiz there, a staff survey somewhere else. Each one ends with a score, and a score on its own changes nothing.

Plumbline measures all eight areas in one sitting and links the findings. A weak answer about backups becomes a ranked risk, a task with an owner in the first sprint, and a metric that tells you when it's fixed. Because it runs entirely in the browser with no account, a small organisation can be honest about its weak points without sending them to anyone.

The secondary user is the assessor: an IT consultant, managed-service provider or fractional COO who keeps one workspace per client and hands over a board report under their own name.

## What it does

| Module | What you get |
|---|---|
| **Measure** | 56 questions, seven per discipline. Each has four answers written as observable practice, plus "Not sure", a "why this matters" note and the first fix. Keys 1 to 4 and U answer the focused question. |
| **Readout** | An overall index out of 100, a band (Plumb, Mostly true, Drifting, Out of true), the lean in degrees, scores by discipline, and the three moves to make first. |
| **Elevation** | The signature drawing: each discipline is a course of a wall, drifting sideways by its gap. A physics-driven plumb line hangs beside it; drag the bob and it swings and settles on true vertical. |
| **Risk register** | Every weak or uncertain answer scored likelihood × impact (1 to 25), tagged with the CIA triad and the framework it comes from, drawn on a 5×5 heat grid where hatching density, not colour, carries severity. CSV export. |
| **90-day plan** | Gaps become stories sized in points and ordered by value over effort, filled into six two-week sprints at an adjustable capacity. Timeline and board views. CSV export for Trello, Jira, Asana or a spreadsheet. |
| **Metrics** | A north-star metric suggested for your sector (and editable), with one driver metric per discipline: target, source and rhythm. |
| **Prompt kit** | A ready-to-paste prompt for each open story, built on the five-step framework (task, context, references, evaluate, iterate), plus a one-page AI use policy. |
| **Team** | Your answers read against the five dynamics of effective teams, and an editable team charter. |
| **Runbooks** | First-hour responses to phishing, a lost device, ransomware, an internet outage, a lock-out and a slow computer, following help-desk troubleshooting practice. |
| **Board report** | One printable A4 document (Print, then Save as PDF). |
| **Re-measure** | Each quarter starts from the last answers, and every score shows its change. |
| **Workspaces** | One per organisation, for assessors. Export and import everything as JSON. |
| **Share links** | A read-only report carried after the `#` in the address, so no server ever sees it. |

## Screenshots

| | |
|---|---|
| <img src="docs/screenshots/07-readout.png" alt="Readout for the sample clinic: index 60, lean 3.6 degrees, Mostly true, the elevation and the first three moves"> | <img src="docs/screenshots/08-measure.png" alt="Measure page for Security: the 56-block progress meter, discipline tabs and a question with four answers"> |
| **Readout.** Index, lean, band, the elevation and the first three moves. | **Measure.** One discipline per page, a stepped meter and answers as a measuring scale. |
| <img src="docs/screenshots/09-risks.png" alt="Risk register: a 5 by 5 heat grid where denser hatching marks higher risk, with filters"> | <img src="docs/screenshots/10-plan.png" alt="90-day plan: six two-week sprints, stories that close a risk outlined in blue"> |
| **Risk register.** Severity drawn with hatching density. | **90-day plan.** Six sprints filled by value over effort. |
| <img src="docs/screenshots/11-prompts.png" alt="Prompt kit: the five-step framework and a ready prompt for publishing an AI use policy"> | <img src="docs/screenshots/12-board-report.png" alt="Board report: cover with index, lean, reading and open risks, a summary and the elevation"> |
| **Prompt kit.** Five-step prompts with the organisation filled in. | **Board report.** Printable A4 for the people who fund and govern you. |
| <img src="docs/screenshots/13-metrics.png" alt="Metric tree: a north-star metric above eight driver metrics joined by dashed connectors"> | <img src="docs/screenshots/14-team.png" alt="Team page: five dynamics of effective teams as four-step scales, and the team charter"> |
| **Metrics.** A north star and one driver per discipline. | **Team.** Five dynamics and a charter. |

<details>
<summary>More: the public site and phone layouts</summary>

| | |
|---|---|
| <img src="docs/screenshots/02-eight-disciplines.png" alt="Eight courses, one wall: the eight disciplines as an index"> | <img src="docs/screenshots/03-answer-to-work.png" alt="One answer becomes Monday's work: the backup question traced to a risk, a task and a metric"> |
| <img src="docs/screenshots/04-what-you-leave-with.png" alt="What you leave with: nine modules beside the readout and the heat grid"> | <img src="docs/screenshots/05-remeasure.png" alt="Measure again: September and December elevations side by side"> |
| <img src="docs/screenshots/06-privacy.png" alt="Privacy band: your weak points stay yours, with a ledger ending in 0 bytes sent"> | <img src="docs/screenshots/16-mobile-hero.png" width="49%" alt="Phone: the hero and start form"> <img src="docs/screenshots/15-mobile-elevation.png" width="49%" alt="Phone: the elevation drawing"> |

</details>

## How the measurement works

Every number on screen can be traced to an answer and one rule. The full rules are on the [Method page](https://plumbline.iamabuhuraira7.workers.dev/method); in short:

- **Scores.** Answers score 0, ⅓, ⅔ or 1. A discipline's score is the weighted mean of its answered questions × 100; the questions that matter most (two-step sign-in, backups, personal data) carry weight 3. **"Not sure" scores 0**, because a control nobody can confirm can't be relied on. The index is the mean of the eight discipline scores.
- **Bands.** 80+ Plumb, 60+ Mostly true, 40+ Drifting, below 40 Out of true.
- **Lean.** (100 − index) ÷ 100 × 9°. A perfect index stands plumb.
- **Risks.** Likelihood is 4 for no control or "not sure", 3 for a partial control. Impact comes from the question (1 to 5) and rises by one at 50+ people. Severity = likelihood × impact: 15+ critical, 10+ high, 5+ medium.
- **Plan.** Value = weight × gap × impact; priority = value ÷ story points. Stories fill six two-week sprints up to 5 + 1.6 × √people points each.

```mermaid
flowchart LR
    A["Answer<br/>SEC-02: 'Someone copies<br/>files now and then'"] --> R["Risk R-SEC-02<br/>likelihood 3 × impact 5 = 15<br/>critical · Availability, Integrity"]
    A --> S["Story, Sprint 1<br/>Set up and test-restore<br/>off-site backups · 5 pts · IT lead"]
    A --> M["Metric<br/>Days since last successful<br/>test restore · target ≤ 90"]
    S --> P["Prompt kit<br/>ready-to-paste five-step prompt"]
    R --> B["Board report"]
    S --> B
    M --> B
```

## Architecture

There is no backend. The site is static files on Cloudflare's network; the scoring engine, storage and every module run in the browser.

```mermaid
flowchart TB
    subgraph Edge["Cloudflare Workers · static assets"]
        H["index.html · hashed JS/CSS · fonts<br/>_headers: CSP, HSTS, no framing"]
    end
    subgraph Browser["The user's browser"]
        UI["React UI<br/>site pages · app modules · Elevation"]
        ENG["Engine (pure TypeScript)<br/>scoring · risks · roadmap · KPIs<br/>prompts · runbooks · share"]
        BANK[("bank.json<br/>56 questions · 8 disciplines")]
        LS[("localStorage<br/>versioned, validated store")]
        UI --> ENG
        ENG --> BANK
        UI <--> LS
    end
    subgraph Out["What leaves the device, only when the user chooses"]
        JSON["JSON export"]
        CSV["CSV: backlog · risk register"]
        PDF["Printed board report"]
        LINK["Share link #fragment"]
    end
    subgraph Py["Python toolkit (tools/)"]
        PY["validate · score · compare · benchmark"]
    end
    H -- "first load only" --> UI
    UI --> JSON & CSV & PDF & LINK
    JSON --> PY
    BANK --> PY
```

- **One source of truth.** `src/engine/bank.json` holds every question, option, weight, risk, story and metric. The TypeScript engine and the Python toolkit both read it, and tests check that they produce the same numbers.
- **Pure engine.** `src/engine/` has no React and no DOM. It's plain functions with 24 unit tests, so the logic is testable on its own.
- **Defensive storage.** Anything read from storage or an imported file goes through `migrate()`, which drops unknown fields and falls back to safe values. A corrupted or hand-edited file can't crash the app (and there's an end-to-end test that proves it).
- **Share links.** `1.<base64url profile>.<one character per question>`. The whole assessment fits in about 200 characters after the `#`, which browsers never send to a server.

```mermaid
sequenceDiagram
    actor U as Owner or assessor
    participant App as Plumbline (browser)
    participant Store as localStorage
    U->>App: Organisation, people, sector
    App->>Store: new workspace
    loop 56 questions
        U->>App: answer (1-4, Not sure)
        App->>Store: save immediately
    end
    App->>App: readout · risks · plan · metrics · prompts
    U->>App: Print board report / export CSV / share link
    Note over App,Store: Nothing is sent to any server at any step
    U->>App: Next quarter: Re-measure
    App->>Store: new assessment seeded from last answers
```

## Where each discipline comes from

Plumbline is the applied project from twelve Google Career Certificate courses I completed through the University of Lahore on Coursera. Each course became a working part of the product.

| # | Discipline / module | Built from | What it contributed |
|---|---|---|---|
| 01 | Security, risk register, incident runbooks | Foundations of Cybersecurity | NIST CSF functions, the CIA triad, controls, ethics |
| 02 | IT operations, support runbooks | Technical Support Fundamentals | Troubleshooting method, ticketing, documentation, hardware and networks |
| 03 | Data | Foundations: Data, Data, Everywhere | The data life cycle, fairness, the analysis process |
| 04 | Metrics & reporting, metric tree | Foundations of Business Intelligence | North-star metrics, stakeholder requirements, monitoring |
| 04 | Analysis workflow questions | Foundations of Data Science | PACE (Plan, Analyze, Construct, Execute), executive summaries |
| 05 | AI readiness | Introduction to AI | What AI can and can't do, using it as a working partner |
| 05 | Prompt kit, AI use policy | Start Writing Prompts like a Pro | The five-step framework, iteration methods, responsible use |
| 06 | Customer experience | Foundations of User Experience (UX) Design | User-centred and inclusive design, accessibility, design sprints |
| 07 | Delivery, 90-day plan | Foundations of Project Management | Project life cycle, methodologies, change management |
| 07 | Sprints, board, retrospectives | Foundations of Agile Project Management | Agile values and principles, Scrum, Kanban |
| 08 | Team health, team charter | Create a High-Performing Team | Google's research on team effectiveness, the manager mindset |
| — | Python toolkit | Crash Course on Python | The analysis and validation scripts in `tools/` |

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| UI | React 19, TypeScript (strict, `noUncheckedIndexedAccess`) | Many interactive modules sharing one state |
| Build | Vite 8 | Fast builds, hashed assets, small output |
| Styling | Hand-written CSS with design tokens | One visual system with no framework look |
| Type | Archivo (variable width and weight), self-hosted via Fontsource | One family from 62% condensed labels to 125% expanded display; no third-party requests |
| Graphics | Hand-drawn SVG (Elevation, heat grid, metric tree) | Crisp, accessible, no chart library |
| State | React context + `localStorage`, versioned and migrated | Local-first, no accounts |
| Hosting | Cloudflare Workers static assets | Global edge, SPA fallback, custom headers |
| Tests | Vitest (unit), Playwright (Chromium, Firefox, WebKit, phones), Python `unittest` | Logic, real browsers, toolkit parity |
| Toolkit | Python 3.10+, standard library only | Works on any machine with no installs |

## Getting started

Requirements: Node.js 20 or newer. Python 3.10+ only for the toolkit.

```bash
git clone https://github.com/abuhuraira99/plumbline.git
cd plumbline
npm install
npm run dev          # http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm run dev` | Development server with hot reload |
| `npm run build` | Typecheck and build to `dist/` |
| `npm run preview` | Serve the production build |
| `npm test` | Engine unit tests (Vitest) |
| `npm run e2e` | End-to-end tests in every browser project |
| `npm run test:py` | Python toolkit tests |
| `npm run deploy` | Build and deploy to Cloudflare |

## Testing

| Suite | Count | Covers |
|---|---|---|
| Engine unit tests | 24 | Bank integrity, scoring bounds, "Not sure" handling, risk severity, heat grid, sprint capacity, CSV, KPIs, prompts, share-link round trips with Unicode, tampered tokens, corrupted storage, the sample organisation |
| End-to-end | 16 scenarios × 6 projects (94 runs) | Landing with zero third-party requests, form validation, a full 56-question measurement through every module, keyboard answering, reload persistence, "Not sure" raising a risk, corrupted storage, export and import, share links, no sideways scroll, reduced motion |
| Python | 8 | Bank validation, **parity with the TypeScript engine**, CLI commands, bad input |

The browser projects are Desktop Chrome, Desktop Firefox, Desktop Safari (WebKit), Pixel 7, iPhone 14 and a 1280×720 office laptop. The same suite runs against the live deployment:

```bash
BASE_URL=https://plumbline.iamabuhuraira7.workers.dev npx playwright test
```

Lighthouse on the production build: Accessibility 100, Best Practices 100.

## The Python toolkit

For assessors who measure many organisations. It reads the same question bank and the app's JSON exports.

```bash
py -3 tools/plumbline.py validate                     # check the question bank
py -3 tools/plumbline.py score exports/clinic.json    # latest readout per workspace
py -3 tools/plumbline.py compare exports/clinic.json  # first vs latest measurement
py -3 tools/plumbline.py benchmark exports/*.json --csv benchmark.csv
```

```text
Clinic: 2 measurements
  Index 38 -> 60 (+22)
  Security                19 ->  52  +33
  IT operations           39 ->  67  +28
  Metrics & reporting     24 ->  55  +31
  ...
```

On macOS and Linux use `python3` in place of `py -3`.

## Deployment

The site deploys as a Cloudflare Worker serving static assets (`wrangler.jsonc`), with single-page-application fallback so deep links such as `/app/plan` load the app.

```bash
npx wrangler login
npm run deploy
```

`public/_headers` sets a strict Content Security Policy (`default-src 'self'`, no third-party scripts, styles, fonts or connections), HSTS, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, a locked-down Permissions-Policy, and year-long immutable caching for hashed assets.

## Project structure

```text
plumbline/
├── src/
│   ├── engine/                 # Pure TypeScript domain logic, no React
│   │   ├── bank.json           # The question bank: 56 questions, 8 disciplines (shared with Python)
│   │   ├── types.ts            # Domain types
│   │   ├── scoring.ts          # Discipline scores, index, bands, lean, comparisons
│   │   ├── risks.ts            # Risk register, severity, heat grid
│   │   ├── roadmap.ts          # Backlog, priority, sprint planning, CSV export
│   │   ├── kpis.ts             # North-star suggestions and driver metrics
│   │   ├── prompts.ts          # Five-step prompt kit and AI use policy
│   │   ├── runbooks.ts         # Incident and support runbooks
│   │   ├── share.ts            # Share-link encoding and decoding
│   │   ├── store.ts            # Storage, validation and migration
│   │   ├── sample.ts           # The fictional sample organisation
│   │   └── engine.test.ts      # Unit tests
│   ├── ui/                     # Shared UI: Elevation, charts, router, store, toast, icons
│   ├── site/                   # Public pages: landing, method, privacy, 404
│   ├── app/                    # The instrument: measure, readout, risks, plan, metrics,
│   │                           # prompts, team, runbooks, report, workspaces, shared view
│   ├── styles/                 # Tokens and component CSS
│   └── main.tsx                # Routes and the error boundary
├── e2e/                        # Playwright end-to-end tests
├── tools/                      # Python toolkit and its tests
├── public/                     # Favicon, security headers, robots.txt, llms.txt, share image
├── docs/                       # Screenshots, product brief, design system
├── wrangler.jsonc              # Cloudflare deployment
├── playwright.config.ts
└── vite.config.ts
```

## Privacy and security

- No accounts, no database, no analytics, no third-party requests.
- Answers live in `localStorage` on the user's device. Clearing browser data deletes them, so the app offers JSON export.
- Share links carry data in the URL fragment, which browsers never send to servers.
- The prompt kit never calls an AI service; it produces text for the user to paste, and tells them not to include personal data.
- Input from storage, files and share links is validated and length-limited before use.

Report a security issue as described in [SECURITY.md](SECURITY.md).

## Design

The visual idea is a surveyor's elevation drawing: the organisation drawn as a wall of eight courses and measured against a plumb line. Drafting-paper ground, graphite ink, one chalk-line blue reserved for true vertical and the main action, brass only on the bob, and severity shown by hatching density rather than red. One variable typeface covers everything, from condensed labels to expanded display figures. The full system is in [docs/DESIGN.md](docs/DESIGN.md).

## Roadmap

- Optional encrypted sync for teams that want to share a workspace
- Benchmarks by sector from anonymised, opt-in exports
- Urdu and Arabic interfaces with right-to-left layout
- More runbooks: payroll fraud, website outage, supplier breach

## License

[MIT](LICENSE) © 2026 Abu Huraira
