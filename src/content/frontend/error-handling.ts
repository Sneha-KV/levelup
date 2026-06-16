import { Topic } from '@/types/domain'

export const errorHandling: Topic = {
  slug: 'error-handling',
  name: 'Error Handling & Resilience',
  description: 'Build resilient frontends with React error boundaries, graceful degradation patterns, retry UX, error reporting integration, and user-friendly fallback states',
  domainSlug: 'frontend',
  category: 'quality',
  difficulty: 'intermediate',
  estimatedMinutes: 30,
  prerequisites: ['component-architecture', 'state-management'],
  relatedTopics: ['testing-strategies', 'performance', 'accessibility'],
  tags: ['error-boundaries', 'resilience', 'error-reporting', 'Sentry', 'graceful-degradation', 'retry', 'fallback-UI'],
  learn: {
    sections: [
      {
        id: 'error-handling-philosophy',
        title: 'Frontend Resilience Philosophy',
        type: 'text',
        content: {
          body: 'Errors are inevitable — network failures, API changes, edge-case inputs, third-party script crashes. Resilient frontends anticipate failure at every boundary and degrade gracefully rather than showing white screens or cryptic error messages.',
          keyPoints: [
            'Errors happen at every boundary: network, parsing, rendering, third-party, user input, and state transitions',
            'The goal is never "prevent all errors" but "handle all errors gracefully" — users should always have a path forward',
            'Blast radius containment: an error in one component should not crash the entire application',
            'Error recovery: provide clear actions (retry, go back, contact support) rather than dead-end error screens',
            'Silent vs visible errors: not every error needs user-facing UI. Log non-critical errors, show critical ones with context',
          ],
          realWorld: 'Gmail shows inline error banners ("Something went wrong. Retry") when a single email fails to load, but the rest of the inbox remains functional. A failure in one component never takes down the entire app — each section is independently resilient.',
        },
      },
      {
        id: 'react-error-boundaries',
        title: 'React Error Boundaries',
        type: 'text',
        content: {
          body: 'Error boundaries are React components that catch JavaScript errors anywhere in their child component tree during rendering, lifecycle methods, and constructors. They prevent a single broken component from unmounting the entire app.',
          keyPoints: [
            'Error boundaries catch: render errors, lifecycle errors, constructor errors in descendants. They do NOT catch: event handlers, async code, SSR, or errors in the boundary itself',
            'Implement via componentDidCatch (logging) and getDerivedStateFromError (fallback UI) — class components only (no hooks equivalent yet)',
            'Place boundaries strategically: around routes (page-level), around independent widgets, around third-party components',
            'Granular boundaries = better UX: if a comment widget crashes, only that widget shows fallback, not the entire page',
            'Recovery pattern: error boundary with a "retry" button that resets error state and re-mounts children (key prop trick)',
          ],
          realWorld: 'Facebook wraps each News Feed story in its own error boundary. If a single story has a rendering bug (malformed data, missing component), that story shows a "Something went wrong" placeholder while all other stories render normally.',
        },
      },
      {
        id: 'graceful-degradation',
        title: 'Graceful Degradation Patterns',
        type: 'text',
        content: {
          body: 'Graceful degradation means providing reduced but functional experience when parts of the system fail. Rather than all-or-nothing, each feature independently degrades to its best possible fallback state.',
          keyPoints: [
            'Feature flags as circuit breakers: if a feature is causing errors at scale, disable it remotely without deployment',
            'Fallback content hierarchy: live data → cached data → skeleton → static placeholder → hidden entirely',
            'Third-party resilience: wrap analytics, chat widgets, and social embeds in error boundaries with silent failure',
            'Network degradation: detect connection quality (navigator.connection), progressively disable non-critical features',
            'Partial rendering: if one API call of three fails, render the page with available data and show inline error for the failed section',
          ],
          realWorld: 'Twitter/X degrades gracefully when their image service is down — tweets render with text content and a "media could not be loaded" placeholder instead of crashing the entire timeline.',
        },
      },
      {
        id: 'retry-and-recovery',
        title: 'Retry UX & Error Recovery',
        type: 'text',
        content: {
          body: 'Not all errors are permanent. Network glitches, server deploys, and rate limits are all transient. Smart retry logic (with exponential backoff) and clear recovery UX turn temporary failures into minor inconveniences.',
          keyPoints: [
            'Automatic retry with exponential backoff: 1s → 2s → 4s → 8s with jitter. Cap retries (3-5 attempts) to avoid infinite loops',
            'User-initiated retry: show a "Retry" button after automatic retries are exhausted. Reset error state on click',
            'Optimistic updates with rollback: show success immediately, revert if the server rejects. Show subtle "saving..." indicator',
            'Stale-while-error: show last known good data with a "failed to refresh" banner rather than replacing content with an error',
            'Progressive error escalation: first retry silently → then show subtle toast → then show inline error → finally show full error state',
          ],
          realWorld: 'Slack retries failed messages automatically with exponential backoff. If retries fail, the message shows a red exclamation mark with "Not sent. Click to retry." — the user always has a clear recovery action.',
        },
      },
      {
        id: 'error-reporting',
        title: 'Error Reporting & Observability',
        type: 'text',
        content: {
          body: 'You cannot fix errors you do not know about. Error reporting services (Sentry, Datadog RUM, Bugsnag) capture errors in production with full context: stack traces, user actions, device info, and session replay.',
          keyPoints: [
            'Capture: unhandled exceptions (window.onerror), unhandled promise rejections, React error boundary catches, manual captures',
            'Context enrichment: attach user ID, feature flags, route, component tree, breadcrumbs (user actions leading to error)',
            'Source maps: upload source maps to the error service so minified stack traces resolve to original source code',
            'Alerting: set thresholds (new error type, error spike >200% baseline) to get notified before users report issues',
            'Session replay: tools like Sentry replay record DOM + user interactions leading to the error for full reproduction context',
          ],
          realWorld: 'Sentry processes billions of error events monthly. Companies like Disney+, GitHub, and Cloudflare use it to detect regressions within minutes of deployment — often before a single user complaint reaches support.',
        },
      },
    ],
  },
  visualize: {
    type: 'error-handling-viz',
    description: 'Visualize error propagation through a component tree — see how error boundaries contain blast radius and how different error types are handled',
    controls: [
      {
        id: 'error-type',
        type: 'select',
        label: 'Error Type',
        options: ['render-error', 'network-error', 'async-error', 'third-party-crash'],
        defaultValue: 'render-error',
      },
      {
        id: 'boundary-placement',
        type: 'select',
        label: 'Boundary Placement',
        options: ['none', 'page-level', 'section-level', 'component-level'],
        defaultValue: 'section-level',
      },
      {
        id: 'recovery-strategy',
        type: 'select',
        label: 'Recovery Strategy',
        options: ['none', 'auto-retry', 'user-retry', 'fallback-content'],
        defaultValue: 'user-retry',
      },
      {
        id: 'show-propagation',
        type: 'toggle',
        label: 'Show error propagation path',
        defaultValue: true,
      },
    ],
    scenarios: [
      {
        name: 'No Error Boundaries (White Screen)',
        description: 'A single component error crashes the entire app — see the full blast radius',
        config: { errorType: 'render-error', boundaryPlacement: 'none', recoveryStrategy: 'none', showPropagation: true },
      },
      {
        name: 'Granular Boundaries (Contained)',
        description: 'Component-level boundaries contain the error to a single widget with fallback UI',
        config: { errorType: 'render-error', boundaryPlacement: 'component-level', recoveryStrategy: 'user-retry', showPropagation: true },
      },
      {
        name: 'Network Error with Auto-Retry',
        description: 'API call fails, automatic retry with backoff, then user-facing retry button',
        config: { errorType: 'network-error', boundaryPlacement: 'section-level', recoveryStrategy: 'auto-retry', showPropagation: false },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'resilient-dashboard',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'Design the error handling architecture for a real-time analytics dashboard (like Datadog or Grafana). The dashboard has: 6 independent chart widgets loading from different API endpoints, a real-time WebSocket connection for live updates, third-party map embed, user-configurable date range filters, and auto-refresh every 30 seconds. Design how the dashboard handles: individual widget API failures, WebSocket disconnection, third-party embed crashes, and stale data when refresh fails.',
        requirements: [
          'Design error boundary placement: which components get their own boundaries and what fallback UI each shows',
          'Handle partial failure: some widgets succeed while others fail — show available data with clear per-widget error states',
          'Design the WebSocket reconnection strategy with user-visible connection status indicator',
          'Implement stale data handling: when refresh fails, show last known good data with age indicator and manual refresh option',
          'Plan error reporting: what context to capture for each error type and how to deduplicate high-frequency errors',
        ],
        hints: [
          'Each chart widget gets its own error boundary. On failure: show "Failed to load [metric name]. Last updated 5 min ago. [Retry]" with the last successful data still visible (if available).',
          'WebSocket: implement reconnection with exponential backoff (1s → 2s → 4s, max 30s). Show connection status bar: green (connected), yellow (reconnecting...), red (disconnected — data may be stale). Fall back to polling if WebSocket is unavailable.',
          'For error reporting, deduplicate by grouping: same error + same widget + same time window = one event with count. Include: widget type, data range, request/response, user role, and dashboard configuration.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'resilience-at-scale',
        difficulty: 'advanced',
        question: 'You are building the error handling and resilience strategy for a large e-commerce platform (like Amazon) that serves 100M users. The platform has: a micro-frontend architecture with 8 independently deployed teams/modules (header, search, product cards, reviews, cart, recommendations, checkout, footer), shared state between modules, third-party integrations (payment, analytics, chat), and strict uptime requirements (99.9%). Design the complete resilience architecture. Address: how you prevent one team\'s module from crashing the entire page, how you handle cascading failures (recommendations API is slow → entire page is slow), how you implement circuit breakers at the frontend level, how you manage error budgets across teams, and how the error reporting system scales to 100M users without overwhelming the backend.',
        rubric: [
          { dimension: 'Isolation architecture', criteria: 'Explains how micro-frontends are isolated (error boundaries, iframes, Shadow DOM) so one module crash does not propagate to others' },
          { dimension: 'Cascading failure prevention', criteria: 'Implements timeouts, circuit breakers, and fallback rendering to prevent slow/failed modules from blocking the critical path' },
          { dimension: 'Error reporting at scale', criteria: 'Addresses sampling, deduplication, client-side rate limiting, and prioritization to handle 100M users without overwhelming error infrastructure' },
          { dimension: 'Recovery and degradation', criteria: 'Defines fallback hierarchy per module, automatic recovery mechanisms, and user-visible degradation states' },
          { dimension: 'Team accountability', criteria: 'Describes error budgets, ownership attribution, alerting per team, and SLO/SLI tracking for frontend reliability' },
        ],
        referenceSolution: `**Module Isolation Architecture:**
- Each micro-frontend runs in its own error boundary with independent React root
- Critical modules (header, search, cart, checkout): run in-page with strict error boundaries
- Non-critical modules (recommendations, reviews, footer): loaded via dynamic import with timeout
- If a module fails to load or crashes: its error boundary renders a minimal placeholder (not empty space — layout stability)
- Module communication via CustomEvents on a shared event bus — errors in handlers cannot propagate to the emitter

**Cascading Failure Prevention:**
- Timeout per module: each data-fetching module has a 3-second deadline. If exceeded, render fallback
- Circuit breaker pattern (client-side):
  - Track failure rate per module/API endpoint in sessionStorage
  - If failure rate > 50% in last 5 minutes: open circuit → skip API call entirely → render fallback
  - After 30 seconds: half-open → try one request → if success, close circuit
- Critical path protection: page shell + search + product info renders independently of recommendations/reviews
- Async module loading: non-critical modules load after LCP. If they fail, the page is already usable

**Error Reporting at Scale (100M users):**
- Client-side sampling: report 100% of new/unknown errors, 10% of known errors, 1% of high-frequency errors
- Deduplication: group by (error message + stack trace hash + module + route). One group = one issue
- Rate limiting: max 10 error reports per session per module. After limit, batch remaining into a single "X more errors" summary
- Priority queue: P0 (checkout/cart errors) → immediate report. P3 (analytics/non-critical) → batched every 60s
- Infrastructure: client → edge ingest (CDN worker) → Kafka → error processing pipeline. Edge absorbs traffic spikes

**Recovery and Degradation Hierarchy:**
Per module fallback chain:
1. Live data (normal operation)
2. Cached data (stale-while-error — show last successful response)
3. Skeleton with retry button (loading failed but structure preserved)
4. Static placeholder (module unavailable — show relevant static content)
5. Hidden (non-critical module completely removed from layout)

Automatic recovery:
- Every 30 seconds, retry failed modules in background (not visible to user)
- On successful retry, seamlessly replace fallback with live content (no page reload)
- User action on fallback ("Retry" click) → immediate retry with loading indicator

**Team Accountability & Error Budgets:**
- Each team owns modules → each module has its own error budget (e.g., 99.9% error-free sessions/month)
- SLIs per module: error rate, load time P95, crash rate, fallback render rate
- SLO: <0.1% of sessions see this module in error/fallback state per month
- Alerting: team Slack channel gets alert when their module exceeds error rate threshold (10x baseline for 5 min)
- Weekly reliability report: per-team error budget consumption, top errors, regression detection
- Error budget exhausted → team must prioritize reliability work over features (organizational policy)

**Global Error Infrastructure:**
- Sentry per team (project isolation) with cross-project issue linking
- Session replay sampled at 1% (increases to 100% for sessions with P0 errors)
- Source maps uploaded per team's deploy pipeline — each team manages their own
- Unified dashboard showing cross-team health: which modules are in degraded state right now`,
        keyPoints: [
          'Micro-frontend isolation ensures one team\'s bug cannot crash the entire page — error boundaries and timeouts are the first line of defense',
          'Client-side circuit breakers prevent repeated calls to known-failing services, reducing both user pain and server load',
          'Error reporting at 100M-user scale requires aggressive sampling, deduplication, and rate limiting to avoid overwhelming infrastructure',
          'Fallback hierarchies (live → cached → skeleton → placeholder → hidden) ensure every failure state has a planned UX',
          'Error budgets create team accountability — reliability becomes a measurable, enforceable goal rather than an afterthought',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Error Boundaries - React Documentation', url: 'https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary', type: 'documentation' },
    { title: 'Sentry JavaScript SDK', url: 'https://docs.sentry.io/platforms/javascript/', type: 'documentation' },
    { title: 'Patterns for Resilient Frontend Applications', url: 'https://www.patterns.dev/vanilla/error-handling', type: 'article' },
    { title: 'Building Resilient Frontend Architecture - Alex Moldovan', url: 'https://www.smashingmagazine.com/2021/08/build-resilient-javascript-ui/', type: 'article' },
  ],
}
