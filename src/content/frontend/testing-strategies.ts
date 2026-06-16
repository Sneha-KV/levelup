import { Topic } from '@/types/domain'

export const testingStrategies: Topic = {
  slug: 'testing-strategies',
  name: 'Testing Strategies',
  description: 'Master the testing trophy — unit, integration, and E2E testing with React Testing Library, MSW, Playwright, and visual regression for confidence in frontend code',
  domainSlug: 'frontend',
  category: 'quality',
  difficulty: 'intermediate',
  estimatedMinutes: 35,
  prerequisites: ['component-architecture', 'state-management'],
  relatedTopics: ['accessibility', 'design-systems', 'performance'],
  tags: ['testing', 'React Testing Library', 'MSW', 'Playwright', 'visual-regression', 'integration-testing', 'E2E'],
  learn: {
    sections: [
      {
        id: 'testing-philosophy',
        title: 'The Testing Trophy & Testing Philosophy',
        type: 'text',
        content: {
          body: 'Kent C. Dodds\' "Testing Trophy" (vs the traditional pyramid) emphasizes integration tests as the highest-value layer for frontend applications. The principle: "Write tests. Not too many. Mostly integration." Tests should give confidence that the app works for users, not that implementation details are correct.',
          keyPoints: [
            'Testing Trophy layers: Static Analysis (TypeScript, ESLint) -> Unit Tests (pure functions, hooks) -> Integration Tests (component interactions, API flows) -> E2E Tests (critical user journeys)',
            'Integration tests provide the best ROI: they test components together with realistic interactions, catching bugs that unit tests miss without E2E cost',
            'Test behavior, not implementation: avoid testing state variables, internal methods, or component instance internals. Test what the user sees and does.',
            'The more your tests resemble the way software is used, the more confidence they give — this is the guiding principle of React Testing Library',
            'Cost curve: static analysis is cheapest and fastest; E2E is most expensive and slowest. Optimize by having many integration tests and fewer E2E tests for critical paths only.',
          ],
          realWorld: 'Shopify runs thousands of integration tests via React Testing Library that test full page flows (rendering, user interactions, API calls mocked via MSW) — these catch 90% of regressions. E2E tests cover only critical checkout and payment flows.',
        },
      },
      {
        id: 'unit-testing',
        title: 'Unit Testing: When & What',
        type: 'text',
        content: {
          body: 'Unit tests are ideal for pure logic: utility functions, custom hooks with complex state machines, reducers, and data transformers. They are fast, deterministic, and easy to write — but alone they cannot verify that components work correctly together.',
          keyPoints: [
            'Best candidates: date formatters, validation logic, state reducers, custom hooks (via renderHook), math/algorithm utilities',
            'Avoid unit testing: React component rendering in isolation (use integration tests instead), trivial getters/setters, implementation details',
            'renderHook (from @testing-library/react): test custom hooks by rendering them in a minimal wrapper. Assert on returned values and act() on state changes.',
            'Snapshot tests: low-confidence, high-maintenance. Avoid for component output. Acceptable for serialized data structures or API response shapes.',
            'Test characteristics: each test should be independent, deterministic, fast (<50ms), and test one behavior. Use describe blocks for grouping.',
          ],
          realWorld: 'Stripe tests their payment amount formatting utilities with hundreds of unit tests covering locale-specific edge cases (currency symbols, decimal separators, rounding). These are pure functions with clear inputs/outputs — perfect unit test candidates.',
        },
      },
      {
        id: 'integration-testing',
        title: 'Integration Testing with RTL & MSW',
        type: 'text',
        content: {
          body: 'Integration tests render a component tree (often an entire page), simulate user interactions, and verify the resulting UI changes. Mock Service Worker (MSW) intercepts network requests at the service worker level — tests use real fetch calls, MSW responds with controlled data.',
          keyPoints: [
            'React Testing Library (RTL) queries: getByRole > getByLabelText > getByText > getByTestId. Prefer accessible queries that reflect how users/assistive tech find elements.',
            'User interactions: use @testing-library/user-event (not fireEvent) — it simulates full interaction sequences (click = pointerdown + pointerup + click, type = focus + keydown + keypress + input + keyup per character)',
            'MSW (Mock Service Worker): intercepts fetch/XHR at the network level. Define handlers: rest.get("/api/users", (req, res, ctx) => res(ctx.json(users))). Tests use real fetch — no mocking axios or fetch.',
            'Async assertions: use waitFor and findBy queries for elements that appear after async operations. Avoid arbitrary delays.',
            'Test structure: Arrange (render component with providers) -> Act (simulate user interactions) -> Assert (verify UI state and MSW request assertions)',
          ],
          realWorld: 'The React Testing Library docs explicitly discourage testing implementation details (state values, lifecycle methods). Shopify and Atlassian both standardized on RTL + MSW for all frontend integration tests.',
        },
      },
      {
        id: 'e2e-testing',
        title: 'E2E Testing with Playwright',
        type: 'text',
        content: {
          body: 'End-to-end tests run against a real browser with a real (or realistic) backend. They verify critical user journeys end-to-end: signup, purchase, onboarding. Use sparingly — they are slow, flaky, and expensive to maintain, but provide irreplaceable confidence for business-critical flows.',
          keyPoints: [
            'Playwright: modern E2E framework from Microsoft. Auto-wait for elements, network idle, and animations. Supports Chromium, Firefox, WebKit in parallel.',
            'Test critical paths only: signup, login, checkout, payment, data export. Do NOT E2E test every feature — that is what integration tests are for.',
            'Page Object Model: encapsulate page interactions in classes (LoginPage.login(user, pass)). Reduces duplication and isolates selector changes.',
            'Flakiness mitigation: use Playwright auto-waiting (no explicit waits), retry failed tests once, use test.describe.serial for dependent flows, and keep tests independent.',
            'CI strategy: run E2E against a deployed preview environment (not localhost). Parallelize with sharding. Set timeout budgets (fail if suite exceeds 15 minutes).',
          ],
          realWorld: 'Stripe runs Playwright E2E tests against their dashboard for critical flows: creating a payment link, issuing a refund, and viewing analytics. Each PR gets a preview deployment that E2E tests run against.',
        },
      },
      {
        id: 'visual-regression',
        title: 'Visual Regression & What to Test Where',
        type: 'text',
        content: {
          body: 'Visual regression testing captures screenshots of components/pages and compares them against baselines. It catches unintended CSS changes, layout shifts, and styling regressions that functional tests miss.',
          keyPoints: [
            'Tools: Chromatic (Storybook-based, catches component visual changes), Percy (BrowserStack), Playwright visual comparisons (built-in toHaveScreenshot)',
            'Component-level visual tests: use Storybook + Chromatic. Each story is a visual test case. CI flags visual diffs for human review.',
            'Threshold: pixel-perfect comparison fails on anti-aliasing differences. Use perceptual diffing with a small threshold (0.1-1%) to avoid false positives.',
            'What to test at each level: Static (types + lint) catches typos and type errors. Unit tests catch logic bugs. Integration tests catch interaction and integration bugs. E2E tests catch end-to-end flow breaks. Visual tests catch CSS/layout regressions.',
            'Testing patterns: test loading states, error states, empty states, and boundary conditions — not just the happy path.',
          ],
          realWorld: 'GitHub uses Chromatic for their Primer design system — every component change generates visual diffs reviewed by designers before merging. This catches subtle spacing and color regressions.',
        },
      },
    ],
  },
  visualize: {
    type: 'testing-pyramid',
    description: 'Visualize the testing trophy with cost, speed, and confidence trade-offs at each layer',
    controls: [
      {
        id: 'framework',
        type: 'select',
        label: 'Testing Framework',
        options: ['react-testing-library', 'playwright', 'cypress', 'vitest'],
        defaultValue: 'react-testing-library',
      },
      {
        id: 'layer',
        type: 'select',
        label: 'Test Layer Focus',
        options: ['static', 'unit', 'integration', 'e2e', 'visual'],
        defaultValue: 'integration',
      },
      {
        id: 'app-complexity',
        type: 'slider',
        label: 'App Complexity',
        min: 1,
        max: 5,
        defaultValue: 3,
      },
      {
        id: 'show-examples',
        type: 'toggle',
        label: 'Show code examples',
        defaultValue: true,
      },
    ],
    scenarios: [
      {
        name: 'E-commerce Checkout',
        description: 'Integration tests for cart interactions, E2E for payment flow',
        config: { framework: 'react-testing-library', layer: 'integration', appComplexity: 4, showExamples: true },
      },
      {
        name: 'Design System Components',
        description: 'Visual regression tests for component library consistency',
        config: { framework: 'react-testing-library', layer: 'visual', appComplexity: 3, showExamples: true },
      },
      {
        name: 'Form Validation Logic',
        description: 'Unit tests for validation functions, integration tests for form interactions',
        config: { framework: 'vitest', layer: 'unit', appComplexity: 2, showExamples: true },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'testing-strategy-design',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'You are establishing the testing strategy for a new SaaS dashboard application. The app has: authentication (OAuth), a data table with sorting/filtering/pagination, a form wizard (multi-step), real-time notifications, and a chart/analytics view. Define the testing strategy including what to test at each layer, tooling choices, and CI integration.',
        requirements: [
          'Define which features are tested at which layer (unit, integration, E2E, visual) with clear justification for each choice',
          'Design the MSW mock layer: which API endpoints to mock, how to handle different response states (success, error, loading, empty)',
          'Specify the E2E test suite: which critical user journeys warrant E2E coverage, how many tests, and how they run in CI',
          'Address test data management: how test fixtures are created, shared, and kept in sync with API contract changes',
          'Define CI pipeline integration: when each test type runs (pre-commit, PR, merge), parallelization strategy, and failure policies',
        ],
        hints: [
          'The multi-step form wizard is best tested with integration tests: render the full wizard, simulate user filling each step, and verify the final submission payload matches expectations. MSW captures the submission request.',
          'Data table sorting/filtering: test the interaction (click column header -> verify row order changes) not the sort algorithm. The sort algorithm is a unit test candidate separately.',
          'For CI: run unit + integration tests on every PR (fast, <3 minutes). Run E2E tests only on merge to main or on a schedule (slower, more expensive). Visual regression runs on PRs that touch component files.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'testing-overhaul',
        difficulty: 'advanced',
        question: 'You join a team with a large React application (200+ components) that has poor test coverage: 80% of existing tests are shallow render snapshots (most auto-approved without review), a few brittle Cypress E2E tests that fail randomly in CI, and no integration tests. The team ships regressions frequently because tests do not catch real bugs. Design a comprehensive plan to overhaul the testing strategy. Address: which tests to delete, what to replace them with, how to prioritize what to test first, tooling migration, and how to measure improvement.',
        rubric: [
          { dimension: 'Diagnosis & Prioritization', criteria: 'Correctly identifies why snapshot tests fail to catch bugs (approved blindly, test implementation not behavior). Prioritizes testing based on business risk and change frequency — not just coverage percentage.' },
          { dimension: 'Integration Test Strategy', criteria: 'Defines a clear approach to writing integration tests: render with providers, use RTL accessible queries, MSW for API mocking. Provides a concrete example pattern that the team can follow.' },
          { dimension: 'E2E Rationalization', criteria: 'Reduces E2E scope to critical flows only. Migrates from Cypress to Playwright (or justifies staying). Addresses flakiness with auto-waiting, retries, and environment stability.' },
          { dimension: 'Migration Plan', criteria: 'Incremental approach — does not propose rewriting all tests at once. Defines a "new test" standard and a "legacy test migration" backlog prioritized by bug frequency and code churn.' },
          { dimension: 'Measurement & Culture', criteria: 'Defines meaningful metrics: regression escape rate (bugs reaching production that tests should have caught), test suite execution time, flake rate. Builds testing culture through pairing, documentation, and PR review standards.' },
        ],
        referenceSolution: `**Diagnosis:**
- Snapshot tests provide near-zero confidence: they test that output hasn't changed, not that it's correct. Developers auto-approve snapshot updates without review.
- Brittle E2E tests create false negatives: the team ignores test failures, eroding trust in the suite.
- Missing integration layer means the only safety net is manual QA or the flaky E2E suite.

**Phase 1: Stop the Bleeding (Week 1-2)**
- Establish the "new test standard": all new code must include integration tests (RTL + MSW). No new snapshot tests. PR template includes test plan.
- Set up MSW in the test environment: define handlers for all critical API endpoints with response factories (createUser(), createOrder())
- Delete the worst offenders: remove snapshot tests for components that change frequently and always get auto-approved. This reduces CI time and noise.
- Fix or delete the flakiest E2E tests: if a test has >10% flake rate, delete it. Better no test than a test no one trusts.

**Phase 2: Build the Integration Layer (Week 3-8)**
- Prioritize by risk: identify the 20 most critical user flows (login, checkout, data table operations, form submissions). Write integration tests for these first.
- Pattern library: create 3-5 "golden example" tests that demonstrate the team's testing patterns:
  - Component with API call (MSW mock, loading/error/success states)
  - Form submission with validation
  - Interactive component (sort, filter, paginate)
  - Component with auth context
- Each week, one engineer migrates 5-10 legacy snapshot tests to proper integration tests (prioritized by bug history in that component).
- Integration tests run on every PR (<3 minutes total).

**Phase 3: Rationalize E2E (Week 4-6)**
- Migrate from Cypress to Playwright: auto-waiting eliminates most flakiness. Parallel execution across browsers. Better CI integration.
- Scope E2E to 5-10 critical journeys only: signup, login, checkout, key dashboard operations, data export.
- Run E2E against deployed preview environments (not localhost) — eliminates "works on my machine" issues.
- Run E2E on merge to main (not every PR) — fast feedback from integration tests, E2E is the safety net.

**Phase 4: Visual Regression (Week 6-8)**
- Adopt Chromatic for the design system / shared components.
- Add Storybook stories for all shared components (if not already present).
- Visual changes require designer approval in Chromatic before merge.

**Measurement:**
- Regression escape rate: track bugs that reach production that a test *should* have caught. Target: <2 per sprint.
- Test confidence score: survey developers monthly — "How confident are you that passing tests mean the feature works?" (1-5 scale)
- CI time: integration suite must stay under 3 minutes. E2E under 15 minutes.
- Flake rate: track per-test flake rate. Any test with >5% flake rate is quarantined and fixed within 1 sprint.
- Coverage: measure *critical path* coverage (are our top 20 flows tested?), not line coverage percentage.

**Culture:**
- Test review in PRs: reviewers check that tests verify behavior, not implementation. "Would this test fail if the feature broke?"
- Testing guild: weekly 30-min session where team members share testing patterns and review tricky test scenarios.
- Definition of Done includes: integration test for new features, regression test for bug fixes.`,
        keyPoints: [
          'Snapshot tests are almost always low-value — they test that output has not changed, not that it is correct. Replace with behavior-focused integration tests.',
          'The Testing Trophy prioritizes integration tests because they provide the best confidence-to-cost ratio for frontend applications',
          'MSW (Mock Service Worker) enables realistic API mocking at the network level — tests use real fetch calls, making them more realistic than function-level mocks',
          'E2E tests should cover only critical business flows — everything else is better served by faster integration tests',
          'Meaningful metrics focus on escaped regressions and developer confidence, not arbitrary code coverage percentages',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Testing Library Guiding Principles', url: 'https://testing-library.com/docs/guiding-principles', type: 'documentation' },
    { title: 'Mock Service Worker (MSW)', url: 'https://mswjs.io/', type: 'documentation' },
    { title: 'Playwright Documentation', url: 'https://playwright.dev/docs/intro', type: 'documentation' },
    { title: 'Write Tests. Not Too Many. Mostly Integration. - Kent C. Dodds', url: 'https://kentcdodds.com/blog/write-tests', type: 'article' },
  ],
}
