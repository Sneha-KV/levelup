import { UseCase } from '@/types/domain'

export const designComponentLibraryFe: UseCase = {
  slug: 'design-component-library-fe',
  name: 'Design Component Library (Frontend)',
  description: 'Design the architecture of a production component library — covering API design, theming system, tree-shaking, accessibility, and documentation.',
  difficulty: 'intermediate',
  estimatedMinutes: 45,
  company: ['Any'],
  relatedTopics: ['design-systems', 'api-design', 'accessibility', 'bundling'],
  tags: ['component-library', 'design-system', 'theming', 'tree-shaking', 'accessibility', 'api-design'],
  flow: {
    requirements: {
      functional: [
        'Core primitives: Button, Input, Select, Modal, Tooltip, Table, Tabs',
        'Theming: light/dark mode, custom brand tokens, runtime theme switching',
        'Composition API: components composable via slots/children patterns',
        'Form integration: controlled and uncontrolled modes, validation hooks',
        'Animation system: enter/exit transitions, motion preferences respected',
        'Icon system: tree-shakeable icon imports',
      ],
      nonFunctional: [
        'Tree-shakeable: importing Button adds < 5KB to bundle (not entire library)',
        'Accessible: WCAG 2.1 AA for all components out of the box',
        'TypeScript: full type safety with autocomplete for all props',
        'Performance: no unnecessary re-renders; components are memoized appropriately',
        'Browser support: last 2 versions of major browsers',
        'SSR-compatible: no window/document access during server render',
      ],
      clarifyingQuestions: [
        'Framework target? (Answer: React primary, framework-agnostic tokens)',
        'Styling approach? (Answer: CSS-in-JS with zero-runtime option)',
        'Bundle format? (Answer: ESM + CJS, side-effect-free for tree-shaking)',
        'Versioning strategy? (Answer: Semantic versioning, no breaking changes in minor)',
        'Documentation? (Answer: Storybook with live playground)',
      ],
    },
    estimation: {
      assumptions: [
        'Core library: 30 components',
        'Average component size: 3-5KB minified + gzipped',
        'Theme token count: ~200 tokens (colors, spacing, typography, radii)',
        'Consumer apps: 50+ internal teams using the library',
      ],
      calculations: [
        { label: 'Full library size (all components)', value: '30 * 4KB = 120KB gzipped' },
        { label: 'Typical app usage (10 components)', value: '10 * 4KB = 40KB gzipped' },
        { label: 'Theme CSS custom properties', value: '200 tokens * 30B = 6KB (injected once)' },
        { label: 'Bundle savings from tree-shaking', value: '120KB - 40KB = 80KB saved (67%)' },
      ],
    },
    highLevel: {
      components: [
        'Component Primitives (headless logic hooks)',
        'Styling Layer (CSS custom properties + utility classes)',
        'Theme Provider (context + CSS variable injection)',
        'Accessibility Primitives (focus trap, announce, keyboard nav)',
        'Build Pipeline (Rollup/tsup, ESM/CJS output)',
        'Documentation (Storybook + MDX)',
        'Testing Infrastructure (unit + visual regression + a11y audit)',
        'Versioning & Changelog (changesets)',
      ],
      description: 'The library uses a headless + styled layer architecture. Headless hooks (useDialog, useCombobox) contain all logic, state, and accessibility wiring. Styled components compose these hooks with the theming system. Consumers can use either layer. The theme is expressed as CSS custom properties (zero-runtime), injected by a ThemeProvider at the root. Each component is a separate entry point in package.json exports for optimal tree-shaking.',
      diagram: `Consumer App -> import { Button } from 'lib/button' (tree-shaken entry)
                     |
              ThemeProvider (injects CSS variables) -> Component renders with tokens
                     |
              Headless Hook (useButton) -> Manages state, ARIA, keyboard
                     |
              Styled Layer -> Applies theme tokens via CSS custom properties
                     |
              Build Output: ESM (tree-shake) + CJS (legacy) + types (.d.ts)`,
    },
    deepDive: {
      sections: [
        {
          title: 'Component API Design Principles',
          content: `Three rules for component APIs: (1) Composition over configuration — prefer <Dialog><Dialog.Title/><Dialog.Body/></Dialog> over <Dialog title="..." body="..."/>. Compound components give consumers flexibility without prop explosion. (2) Sensible defaults with escape hatches — components work with zero config but accept overrides via style props, className, and render props. (3) Uncontrolled by default, controllable when needed — <Select> manages its own state unless value+onChange are provided. This reduces boilerplate for simple cases while supporting complex form integrations.`,
        },
        {
          title: 'Theming Architecture',
          content: `The theme system uses CSS custom properties (not CSS-in-JS runtime). A ThemeProvider component injects variables at a root element: --color-primary, --space-md, --radius-sm, etc. Components reference these variables in their styles. Theme switching is instant (swap a class on <html>). This approach has zero runtime cost (browser resolves variables natively), works with SSR (variables are in static CSS), and allows consumers to override any token locally via CSS specificity. Design tokens are defined in a shared JSON format and compiled to CSS, TypeScript types, and Figma tokens.`,
        },
        {
          title: 'Tree-Shaking and Bundle Architecture',
          content: `Package.json uses "exports" field with per-component entry points: { "./button": "./dist/button/index.mjs" }. Each component is built as a separate chunk with no shared runtime dependency (avoid barrel files that import everything). Mark the package as "sideEffects": false. CSS is co-located: each component imports its own CSS module, and bundlers can tree-shake unused component CSS. For icons, each icon is a separate file — import { CheckIcon } from 'lib/icons/check' adds only that SVG (< 1KB).`,
        },
        {
          title: 'Accessibility by Default',
          content: `Every component ships with correct ARIA attributes, keyboard interaction, and focus management built in. Implementation via headless primitives: useButton adds role, disabled state, keyboard enter/space handling. useDialog adds aria-modal, focus trap, Escape to close, and returns focus on unmount. useCombobox implements the full WAI-ARIA combobox pattern (arrow keys, typeahead, aria-activedescendant). These hooks are tested against axe-core in CI. Consumers get accessibility for free without needing to add ARIA attributes manually.`,
        },
      ],
    },
    tradeoffs: {
      decisions: [
        {
          decision: 'Styling approach',
          option1: 'CSS custom properties (zero runtime, SSR-safe, fast)',
          option2: 'CSS-in-JS runtime (dynamic, co-located, larger bundle)',
          chosen: 'CSS custom properties',
          why: 'Zero runtime cost, works with SSR without hydration mismatch, and consumers can override via standard CSS',
        },
        {
          decision: 'Component architecture',
          option1: 'Headless hooks + styled layer (flexible, more code)',
          option2: 'Opinionated styled-only components (simpler, less flexible)',
          chosen: 'Headless + styled layers',
          why: 'Teams with custom designs use headless hooks directly; teams wanting speed use styled components — serves both audiences',
        },
        {
          decision: 'Monorepo vs single package',
          option1: 'Single package with per-component exports (simpler versioning)',
          option2: 'Monorepo with separate packages per component (independent versioning)',
          chosen: 'Single package with exports field',
          why: 'Consumers prefer one install; exports field gives tree-shaking; avoids version matrix hell across 30 packages',
        },
      ],
    },
    scalability: {
      bottlenecks: [
        'Breaking changes affecting 50+ consumer teams',
        'Component prop APIs growing unwieldy over time',
        'Visual regression across themes and viewports',
        'Adoption friction for new components',
      ],
      solutions: [
        'Strict semver + codemods for migrations; deprecate before removing; maintain an upgrade guide per major',
        'Use composition (compound components) to add features without new props; enforce prop budget (max 15 per component)',
        'Chromatic or Percy visual regression testing across light/dark themes and 3 viewport sizes in CI',
        'Storybook docs with copy-paste examples; starter templates; eslint plugin that suggests library components over raw HTML',
      ],
    },
  },
  externalLinks: [
    { title: 'Radix UI - Headless Components', url: 'https://www.radix-ui.com/', type: 'documentation' },
    { title: 'Designing APIs for Component Libraries', url: 'https://www.youtube.com/watch?v=xa0jGBo_LiE', type: 'video' },
    { title: 'Package Exports (Node.js docs)', url: 'https://nodejs.org/api/packages.html#package-entry-points', type: 'documentation' },
  ],
}
