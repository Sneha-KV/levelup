import { Topic } from '@/types/domain'

export const microFrontends: Topic = {
  slug: 'micro-frontends',
  name: 'Micro-Frontends',
  description: 'Architect independently deployable frontend applications using module federation, iframe isolation, and runtime composition for large-scale teams',
  domainSlug: 'frontend',
  category: 'architecture',
  difficulty: 'advanced',
  estimatedMinutes: 40,
  prerequisites: ['component-architecture', 'build-systems'],
  relatedTopics: ['design-systems', 'performance', 'state-management'],
  tags: ['micro-frontends', 'module-federation', 'webpack', 'iframe', 'routing', 'independent-deployment'],
  learn: {
    sections: [
      {
        id: 'mfe-fundamentals',
        title: 'Why Micro-Frontends?',
        type: 'text',
        content: {
          body: 'Micro-frontends extend microservice principles to the frontend: independently developed, tested, and deployed UI applications composed into a cohesive user experience. They solve organizational scaling problems where multiple teams own different business domains but must ship a unified product.',
          keyPoints: [
            'Each micro-frontend is owned by a cross-functional team aligned to a business domain (checkout, search, account)',
            'Independent deployment: one team can ship without coordinating releases with others',
            'Technology agnostic: teams can choose their own framework (React, Vue, Svelte) — though this has trade-offs',
            'Failure isolation: a crash in one micro-app should not break the entire page',
            'Trade-off: increased complexity in integration, shared dependencies, and consistent UX',
          ],
          realWorld: 'IKEA rebuilt their e-commerce site using micro-frontends — product listings, cart, and checkout are separate apps owned by different teams. Spotify uses micro-frontends for their desktop app (each panel is a separate app). Amazon product pages compose dozens of independently deployed fragments.',
        },
      },
      {
        id: 'integration-approaches',
        title: 'Build-Time vs Runtime Integration',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Build-Time Integration (npm packages)',
              description: 'Micro-apps are published as npm packages and composed at build time by a host application. The host installs specific versions and bundles everything together.',
              pros: ['Type safety across boundaries', 'Single optimized bundle', 'No runtime overhead'],
              cons: ['Coupled release cycles — host must rebuild to pick up changes', 'Defeats independent deployment', 'Lock-step versioning'],
              bestFor: 'Shared libraries, design systems — NOT recommended for true micro-frontend independence',
            },
            {
              name: 'Runtime via Module Federation',
              description: 'Webpack/Rspack Module Federation loads remote modules at runtime. Each micro-app exposes components; the host consumes them dynamically without rebuilding.',
              pros: ['True independent deployment', 'Shared dependencies (React loaded once)', 'No iframe performance overhead', 'Supports SSR'],
              cons: ['Webpack/Rspack lock-in', 'Shared dependency version conflicts', 'Complex dev environment setup'],
              bestFor: 'Large enterprise apps with multiple teams needing independent deployment while sharing a single page context',
            },
            {
              name: 'Runtime via iframe Isolation',
              description: 'Each micro-app runs in its own iframe with full DOM and JS isolation. Communication happens via postMessage.',
              pros: ['Complete isolation (CSS, JS, failures)', 'Framework-agnostic by nature', 'Security sandbox via iframe attributes'],
              cons: ['Performance overhead (separate browser context)', 'Accessibility challenges (focus management, screen readers)', 'No shared DOM — layout coordination is hard'],
              bestFor: 'Embedding untrusted third-party content, or when absolute isolation is more important than UX polish',
            },
            {
              name: 'Runtime via Web Components',
              description: 'Each micro-app exposes custom elements. The shell loads scripts and renders custom element tags. Shadow DOM provides style isolation.',
              pros: ['Framework-agnostic (standard browser API)', 'Style encapsulation via Shadow DOM', 'Clean integration API via attributes/events'],
              cons: ['SSR is complex (Declarative Shadow DOM has limited support)', 'Large framework bundles still loaded per app', 'Inter-component communication is primitive'],
              bestFor: 'Heterogeneous tech stacks where teams want strong style isolation without iframes',
            },
          ],
        },
      },
      {
        id: 'module-federation-deep-dive',
        title: 'Module Federation in Depth',
        type: 'text',
        content: {
          body: 'Webpack 5 Module Federation is the most popular runtime integration mechanism. It allows a JavaScript application to dynamically load code from another application at runtime, sharing dependencies to avoid duplication. The "host" consumes "remotes" which expose specific modules.',
          keyPoints: [
            'Expose/consume model: remotes declare what they expose (e.g., ./Button, ./CheckoutApp); hosts declare what they consume',
            'Shared dependencies: React, React-DOM, design system libraries are loaded once and shared across all micro-apps via singleton configuration',
            'Version negotiation: Module Federation picks the highest compatible version when multiple apps request different versions of a shared dependency',
            'Fallback handling: if a remote is unavailable, the host should gracefully degrade (error boundaries, skeleton UIs)',
            'Rspack and Vite (via vite-plugin-federation) now support Module Federation — it is no longer Webpack-exclusive',
          ],
          realWorld: 'Walmart uses Module Federation to compose their grocery, marketplace, and account experiences into a single page. Each domain team deploys independently multiple times per day.',
        },
      },
      {
        id: 'routing-and-communication',
        title: 'Routing & Inter-App Communication',
        type: 'text',
        content: {
          body: 'Cross-micro-app routing and communication are the hardest problems in micro-frontend architecture. The shell application typically owns the top-level router, while each micro-app manages its own internal routes. Communication must be decoupled to maintain independence.',
          keyPoints: [
            'Shell-owned routing: the host maps URL segments to micro-apps (e.g., /checkout/* loads the checkout remote). Internal navigation within a micro-app uses its own router instance.',
            'History API coordination: multiple routers can conflict on pushState — solutions include a shared router adapter or event-based route announcements',
            'Communication patterns: custom events (EventBus), shared state stores (observable atoms), or URL/query params for cross-app state',
            'Avoid direct imports between micro-apps — this creates coupling. Use contracts (TypeScript interfaces published as shared packages)',
            'Shared authentication: the shell manages auth tokens and passes them to micro-apps via a shared context or custom headers',
          ],
          realWorld: 'Spotify desktop app uses an internal event bus for communication between panels (playlist, player, library are separate micro-apps). Routing is managed by a shell that maps deeplinks to the correct micro-app.',
        },
      },
      {
        id: 'operational-concerns',
        title: 'Operational Challenges & Best Practices',
        type: 'text',
        content: {
          body: 'Micro-frontends shift complexity from code to operations. Success requires robust tooling for local development, testing the composed application, and monitoring independent deployments.',
          keyPoints: [
            'Local development: run the shell + one micro-app locally, mock others — or use a shared dev environment with remote overrides',
            'Testing: unit test each micro-app independently; integration test the composed app in a staging environment; contract testing between apps',
            'Shared dependency drift: pin major versions of shared libraries across teams; use automated upgrade tooling (Renovate/Dependabot)',
            'Performance: monitor total bundle size across all micro-apps; shared dependencies should only be loaded once; lazy-load micro-apps not visible on initial render',
            'Consistent UX: a shared design system (versioned, independently published) is essential — without it, the app feels like a Frankenstein of styles',
          ],
          realWorld: 'At Amazon, micro-frontend fragments include performance budgets enforced in CI. If a fragment exceeds its JS/CSS budget, the pipeline blocks deployment.',
        },
      },
    ],
  },
  visualize: {
    type: 'architecture-diagram',
    description: 'Visualize how micro-frontends compose at runtime — see the shell, remotes, shared dependencies, and communication channels',
    controls: [
      {
        id: 'integration-type',
        type: 'select',
        label: 'Integration Method',
        options: ['module-federation', 'iframe', 'web-components', 'build-time'],
        defaultValue: 'module-federation',
      },
      {
        id: 'num-micro-apps',
        type: 'slider',
        label: 'Number of Micro-Apps',
        min: 2,
        max: 6,
        defaultValue: 3,
      },
      {
        id: 'show-shared-deps',
        type: 'toggle',
        label: 'Show shared dependencies',
        defaultValue: true,
      },
      {
        id: 'show-communication',
        type: 'toggle',
        label: 'Show inter-app communication',
        defaultValue: true,
      },
    ],
    scenarios: [
      {
        name: 'E-commerce Platform',
        description: 'Shell + product catalog, cart, checkout, and account micro-apps via Module Federation',
        config: { integrationType: 'module-federation', numMicroApps: 4, showSharedDeps: true, showCommunication: true },
      },
      {
        name: 'Iframe Sandbox',
        description: 'Third-party widgets embedded via iframes with postMessage communication',
        config: { integrationType: 'iframe', numMicroApps: 3, showSharedDeps: false, showCommunication: true },
      },
      {
        name: 'Monorepo with Build-Time Composition',
        description: 'Shared packages composed at build time — simpler but coupled deployments',
        config: { integrationType: 'build-time', numMicroApps: 3, showSharedDeps: true, showCommunication: false },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'mfe-ecommerce-migration',
        type: 'canvas',
        difficulty: 'advanced',
        prompt: 'You are migrating a monolithic React e-commerce app to micro-frontends. The app has: product search, product detail pages, shopping cart, checkout, and user account sections. Three teams will own different domains. Design the micro-frontend architecture including integration approach, routing strategy, shared dependencies, and inter-app communication.',
        requirements: [
          'Define clear domain boundaries — which pages/features belong to which micro-app and team',
          'Choose and justify an integration approach (Module Federation, iframes, Web Components) with trade-off analysis',
          'Design the routing strategy: how the shell delegates URL segments to micro-apps and how deep-linking works',
          'Specify shared dependency management: what is shared (React, design system), version negotiation strategy, and fallback behavior',
          'Design inter-app communication for the cart (adding items from product pages, cart count in header) without tight coupling',
        ],
        hints: [
          'Module Federation is strongest when all teams use React — you can share React as a singleton and avoid duplicate framework downloads. If teams want different frameworks, Web Components or iframes become more attractive.',
          'For the cart, consider an event-based approach: product pages emit "add-to-cart" events; the cart micro-app subscribes. The shell can own a lightweight shared state atom for cart count.',
          'Migration can be incremental: start by extracting one section (e.g., account) as a micro-app while the rest remains a monolith. The "strangler fig" pattern works well here.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'mfe-platform-design',
        difficulty: 'advanced',
        question: 'You are the frontend architect for a financial services company building a customer portal. The portal includes: dashboard (real-time portfolio), trading interface, research/news, account management, and customer support chat. Five teams will own these domains. The app must meet strict security requirements (PCI-DSS for trading), have sub-second navigation between sections, and support independent deployment cadences (trading team deploys daily, research team deploys weekly). Design the complete micro-frontend architecture.',
        rubric: [
          { dimension: 'Domain Decomposition', criteria: 'Clear bounded contexts aligned to team ownership. Identifies shared kernel (auth, navigation, design system) vs domain-specific modules. Justifies where to draw boundaries.' },
          { dimension: 'Integration Strategy', criteria: 'Chooses appropriate integration mechanism with trade-off analysis. Addresses security isolation for PCI-DSS trading (likely iframe or strict CSP). Explains how independent deployment works technically.' },
          { dimension: 'Performance Architecture', criteria: 'Sub-second navigation via prefetching, shared dependency optimization, and lazy loading. Addresses bundle size across 5 micro-apps. Explains how to avoid a blank screen during micro-app loading.' },
          { dimension: 'Communication & Shared State', criteria: 'Designs decoupled communication (events, shared atoms, URL state). Handles cross-cutting concerns: authentication token propagation, real-time WebSocket connection sharing, error reporting.' },
          { dimension: 'Operational Maturity', criteria: 'Addresses local development experience, CI/CD per team, integration testing strategy, monitoring/observability per micro-app, and rollback strategy for failed deployments.' },
        ],
        referenceSolution: `**Domain Decomposition:**
- Shell (Platform team): top navigation, authentication, layout, design system
- Dashboard micro-app (Portfolio team): real-time positions, P&L, charts
- Trading micro-app (Trading team): order entry, order book, trade confirmations — isolated for PCI-DSS
- Research micro-app (Content team): news feed, analyst reports, watchlists
- Account micro-app (Account team): profile, statements, tax documents
- Chat widget (Support team): embedded overlay, available across all sections

**Integration Strategy:**
- Module Federation for Dashboard, Research, Account — same React version, shared design system
- Trading in a sandboxed iframe with strict CSP — PCI-DSS requires isolation of payment card data; postMessage API with typed contracts for communication
- Chat widget as a Web Component — framework-agnostic, lives in an overlay outside the main content area
- Shared dependencies (React 18, design system, auth SDK) declared as singletons in Module Federation config

**Routing:**
- Shell owns top-level router: /dashboard/*, /trading/*, /research/*, /account/*
- Each micro-app has its own internal router (e.g., /research/news, /research/reports)
- Prefetching: shell prefetches the next likely micro-app chunk on hover/focus of nav items
- Trading iframe loads proactively in hidden state for instant display on navigation

**Communication:**
- Shared auth: shell manages OAuth tokens, passes to Module Federation apps via shared context; trading iframe receives tokens via postMessage with origin validation
- Real-time data: single WebSocket connection owned by shell, events dispatched to relevant micro-apps via BroadcastChannel or custom event bus
- Cross-app events: "symbol-selected" event from research triggers trading pre-fill; uses CustomEvent on a shared EventTarget
- State sharing: lightweight observable store (nanostores) for cross-cutting state (selected account, theme)

**Performance:**
- Module Federation shared chunks: React + design system loaded once (~80KB gzip)
- Route-based code splitting within each micro-app
- Shell renders instantly with skeleton UIs for micro-app slots
- Trading iframe preloaded; dashboard micro-app prefetched during auth flow
- Target: <200ms navigation between sections (no network waterfall for cached micro-apps)

**Operational Model:**
- Each team has independent CI/CD pipeline deploying to their own CDN path
- Integration environment composes all micro-apps at latest versions — smoke tests run hourly
- Contract tests: shared TypeScript interfaces for events and shared state published as versioned packages
- Canary deployments: new micro-app versions served to 5% of users before full rollout
- Monitoring: each micro-app reports Web Vitals independently; shell tracks composition errors and fallback activations
- Rollback: CDN-based instant rollback by pointing to previous build artifact`,
        keyPoints: [
          'Security-sensitive sections (PCI-DSS) require hard isolation (iframe) — Module Federation shares a JS context which is insufficient for compliance',
          'Module Federation excels when teams share a framework and want seamless single-page navigation with shared dependencies',
          'Independent deployment requires independent CI/CD, independent CDN paths, and a shell that can compose any combination of versions',
          'Performance in micro-frontends requires proactive strategies: prefetching, shared dependency deduplication, and skeleton UIs during loading',
          'Communication must be contract-based and loosely coupled — direct imports between micro-apps destroy independence',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Micro Frontends - Martin Fowler', url: 'https://martinfowler.com/articles/micro-frontends.html', type: 'article' },
    { title: 'Module Federation Documentation', url: 'https://webpack.js.org/concepts/module-federation/', type: 'documentation' },
    { title: 'Micro Frontends in Action - Michael Geers', url: 'https://micro-frontends.org/', type: 'article' },
    { title: 'single-spa Framework', url: 'https://single-spa.js.org/', type: 'documentation' },
  ],
}
