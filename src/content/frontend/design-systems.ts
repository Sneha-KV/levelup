import { Topic } from '@/types/domain'

export const designSystems: Topic = {
  slug: 'design-systems',
  name: 'Design System Architecture',
  description: 'Architect scalable design systems with design tokens, component APIs, theming strategies, versioning, and multi-package distribution',
  domainSlug: 'frontend',
  category: 'architecture',
  difficulty: 'advanced',
  estimatedMinutes: 35,
  prerequisites: ['component-architecture', 'accessibility'],
  relatedTopics: ['micro-frontends', 'build-systems', 'testing-strategies'],
  tags: ['design-system', 'design-tokens', 'theming', 'Storybook', 'component-API', 'versioning', 'CSS-variables'],
  learn: {
    sections: [
      {
        id: 'design-system-purpose',
        title: 'Why Design Systems?',
        type: 'text',
        content: {
          body: 'A design system is the single source of truth for UI implementation — shared components, tokens, patterns, and guidelines that ensure visual and behavioral consistency across products. At scale, it eliminates redundant work, enforces accessibility, and accelerates development.',
          keyPoints: [
            'Consistency: every button, modal, and form behaves identically across 50+ products. Users build muscle memory; engineers share patterns.',
            'Velocity: teams consume pre-built, tested, accessible components instead of reimplementing from scratch. New features ship faster.',
            'Quality gate: accessibility, responsiveness, and performance are baked into the system once — every consumer inherits them.',
            'Design-engineering alignment: tokens and components create a shared vocabulary. Designers reference the same primitives engineers use.',
            'Cost at scale: without a system, 10 teams build 10 date pickers with 10 different accessibility bugs. A system builds one, well, and distributes it.',
          ],
          realWorld: 'Shopify Polaris serves 100+ product teams. GitHub Primer powers all of github.com. Adobe Spectrum unifies Creative Cloud, Document Cloud, and Experience Cloud interfaces. All are open-source, well-documented, and versioned.',
        },
      },
      {
        id: 'design-tokens',
        title: 'Design Tokens & Token Architecture',
        type: 'text',
        content: {
          body: 'Design tokens are the atomic values of a design system: colors, spacing, typography, shadows, and motion. They are platform-agnostic (a single source generates CSS variables, iOS values, Android values) and form the foundation upon which components are built.',
          keyPoints: [
            'Token hierarchy: global tokens (color-blue-500) -> alias/semantic tokens (color-primary) -> component tokens (button-color-bg). Consumers use semantic tokens; raw values are implementation details.',
            'Platform output: tools like Style Dictionary or Tokens Studio compile token definitions (JSON/YAML) into CSS custom properties, SCSS variables, JS objects, iOS/Android values.',
            'Theming via tokens: light/dark mode is a token swap — color-primary resolves to different values per theme. CSS custom properties make this runtime-switchable without rebuilding.',
            'Naming conventions: category-property-variant-state (color-background-primary-hover). Consistent naming scales to thousands of tokens without confusion.',
            'Design-to-code sync: Figma Variables -> exported JSON -> Style Dictionary -> CSS/JS. Automation ensures designers and engineers always reference the same values.',
          ],
          realWorld: 'Salesforce Lightning Design System pioneered design tokens in 2015. Today, Figma Variables API enables direct token sync between Figma and code — GitHub Primer uses this workflow to keep design and implementation in lockstep.',
        },
      },
      {
        id: 'component-api-design',
        title: 'Component API Design Principles',
        type: 'text',
        content: {
          body: 'A design system component API is a contract: it must be intuitive for common cases, flexible for edge cases, and stable across versions. Good API design is the difference between a system that teams love and one they work around.',
          keyPoints: [
            'Composition over configuration: prefer <Dialog><Dialog.Header /><Dialog.Body /><Dialog.Footer /></Dialog> over <Dialog title="" body="" footer="">. Composition is more flexible and readable.',
            'Prop API principles: required props should be minimal; provide sensible defaults; use enums over booleans (size="sm|md|lg" vs isSmall + isMedium); avoid prop explosion.',
            'Polymorphism (as prop): <Button as="a" href="/link"> renders an anchor with button styling. Supports semantic HTML without duplicating components. TypeScript should infer props from the as target.',
            'Controlled vs uncontrolled: support both patterns. Components work uncontrolled (internal state) by default but accept value/onChange for controlled usage.',
            'Accessibility built-in: components handle ARIA automatically. A <Tabs> component manages role="tablist", role="tab", aria-selected, aria-controls, and keyboard navigation without consumers knowing.',
          ],
          realWorld: 'Radix UI primitives exemplify composition: headless, accessible components with no styling opinions. Consumers compose them with their own styling. Chakra UI and Shadcn/UI are built on this pattern.',
        },
      },
      {
        id: 'theming-architecture',
        title: 'Theming: CSS Variables vs Runtime',
        type: 'text',
        content: {
          body: 'Theming allows consumers to customize the design system appearance. The architecture choice between CSS custom properties and runtime theming (JS-in-CSS) has significant performance, DX, and capability implications.',
          keyPoints: [
            'CSS custom properties (recommended): define tokens as --color-primary: #0066ff; switch themes by changing variable values on :root or a container. Zero runtime cost, SSR-compatible, inherited by nested components.',
            'Runtime theming (styled-components ThemeProvider, Emotion): pass theme object via React context. Components read theme values at render time. Enables dynamic themes but adds runtime cost and cannot be cached as static CSS.',
            'Hybrid approach: use CSS variables for static tokens (colors, spacing) and runtime theme for dynamic values (user-customizable brand colors). Best of both worlds.',
            'Multi-brand support: CSS variable theming enables one component library to serve multiple brands — swap the token set (variables) per brand without changing component code.',
            'Dark mode implementation: prefer @media (prefers-color-scheme: dark) for system preference + data-theme attribute for user override. Tokens resolve differently per theme context.',
          ],
          realWorld: 'Adobe Spectrum uses CSS custom properties for theming — Express (creative) and Business (enterprise) themes swap 100+ tokens to transform the same components. GitHub Primer uses CSS variables with their Primer Primitives token package.',
        },
      },
      {
        id: 'distribution-versioning',
        title: 'Distribution, Versioning & Tree-Shaking',
        type: 'text',
        content: {
          body: 'How a design system is packaged, versioned, and distributed determines adoption friction and upgrade pain. The choice between mono-package and multi-package, versioning strategy, and bundle optimization all affect the consumer experience.',
          keyPoints: [
            'Mono-package (@company/design-system): simpler dependency management, single version to track. Downside: consumers import the whole package even if they use 3 components (unless tree-shaking works).',
            'Multi-package (@company/button, @company/dialog): consumers install only what they need. Downside: version matrix complexity (button@3 + dialog@2 — are they compatible?).',
            'Tree-shaking requirements: publish ES modules (not CommonJS), use sideEffects: false in package.json, avoid barrel files that prevent dead code elimination.',
            'Versioning strategy: semver with clear breaking change policy. Minor versions add features; patch versions fix bugs. Major versions are rare and include codemods for migration (jscodeshift).',
            'Documentation (Storybook): every component needs interactive documentation with props table, variants, accessibility notes, and copy-paste examples. Storybook is the de facto standard.',
          ],
          realWorld: 'Material UI (MUI) publishes a mono-package with per-component entry points (@mui/material/Button) for tree-shaking. Atlassian Design System uses multi-package with strict version compatibility contracts between packages.',
        },
      },
    ],
  },
  visualize: {
    type: 'token-architecture',
    description: 'Visualize design token hierarchy from global primitives to semantic aliases to component-specific tokens',
    controls: [
      {
        id: 'token-level',
        type: 'select',
        label: 'Token Level',
        options: ['global', 'semantic', 'component', 'all-levels'],
        defaultValue: 'all-levels',
      },
      {
        id: 'theme',
        type: 'select',
        label: 'Active Theme',
        options: ['light', 'dark', 'high-contrast', 'brand-b'],
        defaultValue: 'light',
      },
      {
        id: 'show-resolution',
        type: 'toggle',
        label: 'Show token resolution chain',
        defaultValue: true,
      },
      {
        id: 'show-output',
        type: 'toggle',
        label: 'Show compiled output (CSS/JS)',
        defaultValue: false,
      },
    ],
    scenarios: [
      {
        name: 'Token Resolution Chain',
        description: 'Trace how button-bg-primary resolves through semantic -> global tokens in light vs dark theme',
        config: { tokenLevel: 'all-levels', theme: 'light', showResolution: true, showOutput: true },
      },
      {
        name: 'Multi-Brand Theming',
        description: 'Same component with different brand token sets — see how tokens change the visual output',
        config: { tokenLevel: 'semantic', theme: 'brand-b', showResolution: true, showOutput: false },
      },
      {
        name: 'Dark Mode Token Swap',
        description: 'Visualize which tokens change between light and dark themes',
        config: { tokenLevel: 'semantic', theme: 'dark', showResolution: true, showOutput: true },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-system-architecture',
        type: 'canvas',
        difficulty: 'advanced',
        prompt: 'You are the lead architect for a new design system that will serve 15 product teams across web and React Native. The system needs to support: light/dark/high-contrast themes, two brands (consumer and enterprise), 50+ components, and must be accessible (WCAG 2.1 AA). Design the architecture including token strategy, component structure, theming, distribution, and governance.',
        requirements: [
          'Design the token architecture: hierarchy (global -> semantic -> component), naming convention, and how tokens are authored and compiled for web and React Native',
          'Define the component architecture: composition patterns, prop API conventions, and how accessibility is enforced at the system level',
          'Design the theming system: how themes are applied (CSS variables vs runtime), how multi-brand support works, and how consumers switch themes',
          'Plan the distribution strategy: mono-package vs multi-package, tree-shaking approach, versioning policy, and migration tooling for breaking changes',
          'Define governance: contribution process (how product teams contribute components back), quality gates, documentation requirements, and deprecation workflow',
        ],
        hints: [
          'For cross-platform (web + React Native): author tokens in a platform-agnostic format (JSON) and compile to CSS custom properties (web) and JS objects (React Native). Style Dictionary supports both outputs from one source.',
          'Multi-brand: define a base token set, then brand-specific overrides. On web: .theme-consumer and .theme-enterprise CSS classes swap variable values. Components never reference brand-specific tokens directly — only semantic aliases.',
          'Governance tip: define tiers — Tier 1 (core team maintains, highest quality), Tier 2 (product teams contribute with core team review), Tier 3 (experimental, not guaranteed stable). Components promote through tiers based on usage and stability.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'design-system-scale',
        difficulty: 'advanced',
        question: 'You maintain a design system used by 20 product teams (200+ engineers). The system has grown to 80+ components over 3 years. Current challenges: teams have forked components locally because the system moves too slowly for their needs, breaking changes in major versions cause months of migration pain across teams, bundle sizes have grown (teams import the full package), and there is no consistent approach to handling one-off customizations. Design a plan to address these architectural and organizational challenges.',
        rubric: [
          { dimension: 'Contribution Model', criteria: 'Designs a federated contribution model that empowers product teams to contribute without bottlenecking on the core team. Defines quality gates, review process, and the path from team-owned to system-owned component.' },
          { dimension: 'Breaking Change Strategy', criteria: 'Addresses migration pain: codemods, deprecation warnings, parallel major versions, adoption metrics. Defines a policy that balances evolution with stability (possibly per-component versioning).' },
          { dimension: 'Bundle Optimization', criteria: 'Solves bundle size: per-component entry points, tree-shaking audit, code splitting recommendations. Measures impact with bundle analysis in CI.' },
          { dimension: 'Extensibility Architecture', criteria: 'Provides escape hatches for one-off customizations without forking: style overrides via CSS variables/data attributes, compound components for structural flexibility, render props or slots for content injection.' },
          { dimension: 'Governance & Metrics', criteria: 'Defines success metrics: adoption rate, fork rate (should decrease), consumer satisfaction score, contribution velocity, time-to-merge for contributions. Establishes RFC process for significant changes.' },
        ],
        referenceSolution: `**Contribution Model (Federated Governance):**

Tier system:
- Core (maintained by design system team): Button, Input, Select, Modal, Layout primitives — highest quality bar, WCAG AA, full docs
- Community (contributed by product teams, reviewed by core): domain-specific components (DataTable, FileUploader, CodeEditor)
- Experimental (published under @company-labs/): no stability guarantee, fast iteration, graduates to Community after 3 months of stable usage by 2+ teams

Contribution workflow:
1. RFC: product team proposes component/change via RFC template (problem, API design, accessibility plan)
2. API review: core team reviews prop API for consistency with system conventions (48-hour SLA)
3. Implementation: product team implements, writes tests, docs, and Storybook stories
4. Quality gate: automated checks (axe-core, visual regression, bundle size budget, TypeScript strict mode)
5. Merge + publish: core team merges, automated release publishes new version

**Breaking Change Strategy:**

- Per-component versioning (a la Atlassian): @company/button@4, @company/dialog@3 — teams upgrade components independently, no big-bang migrations
- Deprecation policy: deprecated components continue to receive security/a11y fixes for 6 months. Console warnings in dev mode link to migration guide.
- Codemods for every breaking change: jscodeshift transforms that automatically update consumer code. Published alongside the new version.
- Adoption dashboard: track which teams are on which versions. Teams more than 2 majors behind get friendly nudges and dedicated migration support.
- Parallel support: major@N and major@N-1 both published and maintained simultaneously. Drop N-1 only when <5% of consumers remain.

**Bundle Optimization:**

- Per-component entry points: import { Button } from '@company/design-system/button' (NOT from barrel index)
- Audit and fix: run bundlephobia analysis, identify components pulling in unexpected dependencies
- sideEffects: false in all packages (verified by CI — test that unused imports are tree-shaken)
- CSS: ship CSS as per-component files (button.css) or CSS-in-JS with zero-runtime (vanilla-extract, Panda CSS)
- Bundle budget: each component has a size budget in CI. Exceeding it requires justification and core team approval.
- Consumer tooling: provide a babel/SWC plugin that transforms barrel imports to direct imports automatically

**Extensibility (Kill the Forks):**

- Style overrides via CSS custom properties: every component exposes --component-* variables for common customizations. Documented with examples.
- Compound components: <Card><Card.Header /><Card.Body /><Card.Footer /></Card> — consumers control structure and inject custom content at every point
- data-* attribute hooks: components render data attributes (data-state, data-variant) that consumers can target with CSS for edge cases
- Unstyled/headless variants: for components where teams need full visual control, publish headless versions (just behavior + accessibility, no styling). Similar to Radix UI.
- Slot pattern: components accept renderProp/slot for specific sections (e.g., Dialog accepts a custom close button via renderCloseButton prop)
- Explicit policy: "If you need to fork a component, open an RFC explaining why. If the customization makes sense as a feature, we'll add it. If not, we'll help you use the extensibility points."

**Governance & Metrics:**

Success metrics (tracked quarterly):
- Adoption rate: % of product code using system components vs custom implementations (target: >85%)
- Fork rate: number of locally forked components (target: decreasing quarter over quarter)
- Contribution velocity: time from RFC to published component (target: <4 weeks for Community tier)
- Consumer NPS: quarterly survey of consuming teams (target: >40)
- Bundle impact: median component size and total system size (target: not growing >10% per quarter)
- Accessibility coverage: % of components with full WCAG 2.1 AA certification (target: 100% for Core tier)

Process:
- Monthly design system office hours: product teams raise requests, discuss RFCs
- Quarterly roadmap: core team publishes planned work, community priorities
- Design system ADRs (Architecture Decision Records): document significant decisions for future context`,
        keyPoints: [
          'Federated governance (tiered contribution model) scales design system development beyond a single core team while maintaining quality',
          'Per-component versioning eliminates big-bang migration pain — teams upgrade at their own pace without blocking each other',
          'Extensibility through CSS variables, compound components, and headless variants eliminates the need to fork components',
          'Automated codemods for breaking changes make migration practical — without them, teams defer upgrades indefinitely',
          'Measuring fork rate and adoption rate (not just downloads) reveals whether the system is actually serving its consumers',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Shopify Polaris Design System', url: 'https://polaris.shopify.com/', type: 'documentation' },
    { title: 'GitHub Primer Design System', url: 'https://primer.style/', type: 'documentation' },
    { title: 'Design Tokens W3C Community Group', url: 'https://www.w3.org/community/design-tokens/', type: 'documentation' },
    { title: 'Style Dictionary - Token Compilation', url: 'https://amzn.github.io/style-dictionary/', type: 'documentation' },
    { title: 'Storybook Documentation', url: 'https://storybook.js.org/docs', type: 'documentation' },
  ],
}
