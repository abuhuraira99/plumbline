# Contributing

Thanks for taking an interest. Plumbline is small on purpose, so changes are easiest to accept when they keep it that way.

## Before you start

- Open an issue first for anything larger than a typo, so we can agree on the approach.
- Questions live in `src/engine/bank.json`. A new or changed question needs four answers written as observable practice (what people actually do), a one-sentence reason, a first fix a non-specialist can do this week, and a framework reference.

## Workflow

```bash
npm install
npm run dev
npm test           # engine unit tests
npm run e2e        # browser tests (run `npx playwright install` once)
npm run test:py    # Python toolkit tests
```

All three suites must pass. `npm run build` runs the TypeScript check.

## Style

- The engine stays free of React and the DOM.
- Every number shown to a user must be explainable from an answer and a rule on the Method page.
- Copy is plain and specific: name the thing, give the fact, skip the adjectives.
- Keep the visual system in `docs/DESIGN.md`: one accent, hairlines instead of shadows, hatching (not red) for severity.
