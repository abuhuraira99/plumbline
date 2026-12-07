# Product

## Platform

web

## Stack

Delegated: Vite + React + TypeScript, built to a static site and served by Cloudflare Workers static assets. There is no server state, so there is nothing at runtime that can fall over. The scoring engine is plain typed modules with unit tests, so the same logic can run in the browser and in CI.

## Users

The primary user runs a small organisation of 5 to 200 people without a CIO, COO or security lead: a founder, an operations or office manager, a clinic or school administrator, an NGO programme lead. They suspect things are fragile (shared passwords, no backups anyone has tested, a project that always slips, numbers nobody trusts) but cannot afford a consultant to tell them where to start. They sit down with the diagnostic for about half an hour, alone or with one colleague, and leave with a plan.

The secondary user is an assessor: an IT consultant, managed-service provider or fractional COO who runs the same diagnostic with a client, keeps one workspace per client organisation, and hands over the report under their own name.

## Product Purpose

Plumbline measures how well a small organisation actually runs across eight disciplines: security, IT operations, data, metrics and reporting, AI readiness, customer experience, delivery, and team health. It turns the answers into a scored readout, a risk register, a 90-day sprint roadmap, a KPI tree, an AI prompt kit fitted to the gaps, team charter tools, troubleshooting runbooks and a board-ready report.

Success is a leader who can say, after one sitting, which three things to fix first and why, and who comes back next quarter to re-measure and see the line move.

## Positioning

Free self-assessments exist for each discipline on its own: cyber questionnaires, AI-readiness quizzes, team-health surveys. Plumbline is one instrument across all eight. It links the findings, so a weak backup answer shows up as a risk, a roadmap story and a KPI at once. It also turns the gaps into work a team can start on Monday, not a score to frame. It runs entirely in the browser with no account, so a small organisation can be honest about its weaknesses without sending them to anyone.

## Operating Context

- Used on ordinary office laptops and desktops (Windows and Chrome dominate in the first market, Pakistan), often on modest hardware and patchy connections. Phones are used to read the report more than to take the assessment.
- The output travels as a printed or PDF board report, a CSV backlog imported into Trello, Jira or a spreadsheet, and a shareable read-only link.
- Organisations re-run the diagnostic quarterly; history and deltas matter.
- Assessors work across several client organisations, each in its own workspace on one machine.

## Capabilities and Constraints

- Local-first: all data lives in the browser (localStorage, versioned schema with migrations). Export and import as JSON. Share links encode the state in the URL fragment, so the server never sees it.
- No accounts, no backend database, no analytics that collect answers.
- The method comes from the Google course material the founder studied: NIST CSF functions and the CIA triad; troubleshooting and documentation practice; the data life cycle and the ask, prepare, process, analyse, share and act process; PACE; north-star metrics; the five-step prompting framework and responsible AI; user-centred design, accessibility and design sprints; the project life cycle, Agile values and Scrum/Kanban; Google's research on team effectiveness.
- A Python toolkit in the repository analyses exported assessments (benchmarks, trends) and validates the question bank.
- Undecided: pricing, hosted team sync, and integrations. None of these may be claimed on the site.

## Brand Commitments

Name: Plumbline. The metaphor is the builder's plumb line, finding true vertical and measuring drift. Voice: plain, exact, calm, never alarmist; it speaks to a busy owner, not to a security expert.

## Evidence on Hand

- The founder's 12 verified Google course certificates (University of Lahore programme, December 2026) and the course syllabi in `../COURSE-KNOWLEDGE.md`.
- No customers, testimonials, usage numbers, benchmarks or press yet. None may be invented. Demonstration organisations in the product must be labelled as sample data.

## Product Principles

1. Every score must explain itself: the answer that caused it, why it matters, and the first fix.
2. A finding is only useful when it becomes work: each gap maps to a risk, a story and a metric.
3. Private by construction: nothing leaves the device unless the user exports it.
4. Plain language first, framework names second, so the owner understands it and the expert trusts it.
5. Re-measure, don't re-start: history and deltas are first-class.

## Accessibility & Inclusion

WCAG 2.2 AA. Full keyboard operation of the assessment and every board. Works at 200% zoom and on 1280×720 office screens. Reduced-motion respected. Print styles for the report.
