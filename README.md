# GP Chronic Condition Management Plan FHIR Implementation Guide

## Questionnaire tests

Use Node.js 24 (`nvm use`) and npm:

```sh
npm ci
npm run typecheck
npm test
npx playwright install chromium   # once, for the browser tests
npm run test:browser
```

`typecheck`, `test` and `test:browser` first run SUSHI against this repository's FSH and test the generated
`fsh-generated/resources/Questionnaire-GPChronicConditionManagementPlan.json`. Generation clears
previous output and stops on compiler errors or a missing or invalid Questionnaire. Java and the IG
Publisher are not needed. To run one file: `npm test -- test/population.test.tsx`.

The tests use the published `@aehrc/questionnaire-test-toolkit` and `@aehrc/smart-forms-renderer`
pinned in `package.json`; `package-lock.json` pins everything else, including the SDC operation
packages. Update them together and run the complete suite.

### What is covered

- `test/` (Vitest and jsdom, 213 tests in 10 files): calculations, enable-when and conditional
  display, constraints, hidden and read-only items, repeating groups and questions, item controls,
  tab navigation, and population from patient, practitioner, PractitionerRole and clinical data.
  `test/support.test.tsx` checks the test helpers themselves.
- `test/clinicalQueryResponses.test.tsx` checks the exact clinical requests, what population does
  when each one returns no results or fails, and the shape of the saved QuestionnaireResponse. The
  toolkit fails the render on any failed request, so these tests call `@aehrc/sdc-populate` directly.
- `test/COVERAGE.md` maps each of the 71 initial expressions, 4 launch contexts and 7 population
  contexts to its source and to the tests that check it. A test fails if the table stops matching
  the Questionnaire.
- `browser/layout.spec.ts` (Playwright, Chromium): the form at 1280×900 (tabs) and 600×900 (smaller
  screen).

Tests find items by `linkId` and check the visible form, the QuestionnaireResponse, or both.

### Repeatable runs

- **Clock:** `useFormEnvironment` (`test/support/environment.ts`) sets the date to
  2026-08-17 12:00 Australia/Sydney. Only `Date` is faked, and it keeps advancing, so the
  renderer's debounced updates still run. Fixture dates are fixed (for example, the completed plan
  is dated 2026-02-18).
- **Timezone:** the npm scripts set `TZ=Australia/Sydney` with `cross-env`, so they also run on
  Windows, and form tests refuse to run in any other timezone.
- **Timeout:** each test may take up to 120 s. Most take 10–40 s on a laptop because each test
  renders the whole form. If a test times out on a slower machine, run
  `npm test -- --testTimeout=240000`.
- **Screen size:** each form suite sets its viewport (1280×900 by default, 600×900 for the
  smaller-screen cases).
- **Clinical requests:** the toolkit's `fetchResourceCallback` serves fixtures by exact query
  (`test/support/clinicalRequests.ts`). A request with no fixture fails the test.
- **Console output:** any console warning or error fails the test (`test/setup.ts`), except the
  renderer's known `react-beautiful-dnd` `defaultProps` warning, listed in
  `test/support/diagnostics.ts`.

Terminology is not mocked. Installation, SUSHI's FHIR package downloads and the tests need network
access: `choice` items expand their `answerValueSet`s against the public Ontoserver at
`https://r4.ontoserver.csiro.au/fhir`. If it is unreachable, the terminology-dependent tests fail.

Fixture responses show how the form populates from supplied data. They do not test a clinical
server's searches, persistence or SMART launch.

### CI

`.github/workflows/questionnaire-tests.yml` runs on pushes and pull requests. The `test` job
generates the Questionnaire, typechecks and runs `npm test` (about 20 minutes). The `browser` job
runs `npm run test:browser` and uploads `browser-results/` if it fails.

## Linting the Questionnaire

Use the Node.js version specified in `.nvmrc`, then run:

```sh
nvm use
npm ci
npm run lint
```

This compiles the IG with SUSHI and checks the Questionnaire's expressions with
[sdc-questionnaire-lint](https://aehrc.github.io/sdc-questionnaire-lint/) and its
Smart Forms plugin.

CI reports findings as annotations and a job summary. Findings do not fail the
check; installation, compilation and linter setup failures do.
