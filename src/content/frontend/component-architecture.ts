import { Topic } from '@/types/domain'

export const componentArchitecture: Topic = {
  slug: 'component-architecture',
  name: 'Component Architecture',
  description: 'Design scalable component systems using composition, compound components, headless patterns, and design system principles',
  domainSlug: 'frontend',
  category: 'architecture',
  difficulty: 'intermediate',
  estimatedMinutes: 30,
  prerequisites: ['react-fundamentals', 'javascript-essentials'],
  relatedTopics: ['state-management', 'performance', 'rendering-strategies'],
  tags: ['components', 'composition', 'design systems', 'headless UI', 'patterns', 'architecture'],
  learn: {
    sections: [
      {
        id: 'composition-over-inheritance',
        title: 'Composition Over Inheritance',
        type: 'text',
        content: {
          body: 'React explicitly favors composition over inheritance. Components are combined like building blocks — each doing one thing well — rather than extending base classes. This principle guides every architectural decision in modern frontend: prefer small, composable primitives over large, configurable monoliths.',
          keyPoints: [
            'Inheritance creates rigid hierarchies — changing the base class affects all descendants unpredictably',
            'Composition via props.children: a component controls its frame/behavior, caller controls content',
            'Slot pattern: named composition points (header, body, footer) for complex layouts without prop explosion',
            'Specialization via wrapping: a PrimaryButton composes Button with specific props — not extends it',
            'Inversion of Control: parent decides WHAT to render, child decides WHEN/WHERE — maximizes flexibility',
          ],
          realWorld: 'The React team explicitly states "we have not found any use cases where we would recommend creating component inheritance hierarchies." Material UI, Chakra, and Radix all use pure composition — zero class inheritance.',
        },
      },
      {
        id: 'compound-components',
        title: 'Compound Component Pattern',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Monolithic Component (Anti-pattern)',
              description: 'A single component with dozens of props controlling every aspect of its behavior and appearance.',
              pros: ['Simple API for basic use cases', 'All logic in one place'],
              cons: ['Prop explosion (30+ props)', 'Impossible to customize layout/order of sub-elements', 'Every new feature = more props', 'Rigid and brittle'],
              bestFor: 'Extremely simple components with fixed structure (Badge, Chip) — never for complex UI',
            },
            {
              name: 'Compound Components',
              description: 'A set of components that work together, sharing implicit state via context. The parent manages state, children consume it. Caller controls structure.',
              pros: ['Flexible layout/ordering', 'Declarative API', 'Each sub-component is independently stylable', 'Easy to extend with new sub-components'],
              cons: ['More verbose for simple cases', 'Implicit state can be confusing without good docs', 'Requires understanding the component family'],
              bestFor: 'Complex multi-part UI: Tabs, Accordion, Select, Menu, Dialog, Combobox',
            },
            {
              name: 'Headless Components (Render Props / Hooks)',
              description: 'Provides behavior and state logic with zero UI. Consumer provides all rendering. Maximum customization at the cost of more work.',
              pros: ['Complete styling freedom', 'Framework-agnostic logic', 'Works with any design system', 'Tiny bundle (no UI shipped)'],
              cons: ['Consumer must build all UI', 'More boilerplate for common cases', 'Accessibility must be handled per implementation (or provided as props)'],
              bestFor: 'Libraries consumed by many teams with different design systems — Headless UI, Downshift, TanStack Table, React Aria',
            },
            {
              name: 'Hybrid: Headless Core + Styled Layer',
              description: 'Headless logic layer provides behavior/a11y, a styled layer on top provides default UI. Users can use the styled version or drop down to headless.',
              pros: ['Works out of the box AND fully customizable', 'Accessibility guaranteed by headless layer', 'Styling layer is swappable', 'Best DX for both simple and complex cases'],
              cons: ['More architecture to maintain', 'Two API surfaces to document', 'Risk of leaky abstraction between layers'],
              bestFor: 'Design system libraries: Radix (headless) + shadcn/ui (styled), React Aria + Adobe Spectrum',
            },
          ],
        },
      },
      {
        id: 'hooks-patterns',
        title: 'Custom Hooks as Architecture',
        type: 'text',
        content: {
          body: 'Custom hooks are not just for reuse — they are an architectural tool for separating concerns. A well-designed hook encapsulates a single responsibility (data fetching, keyboard navigation, form validation) and exposes a minimal interface. Components become thin rendering shells that compose hooks.',
          keyPoints: [
            'Separation pattern: useComponentLogic() returns state/handlers, component handles only JSX rendering',
            'Composition of hooks: useCombobox() internally composes useFilter(), useKeyboardNavigation(), useAriaAttributes()',
            'State machine hooks: useStateMachine(config) encapsulates complex state transitions (better than scattered useStates)',
            'Ref-based hooks: useResizeObserver(), useIntersectionObserver() encapsulate imperative browser APIs into declarative interfaces',
            'Convention: hooks return [state, actions] or { state, handlers, refs } — mirrors the useState pattern for familiarity',
          ],
          realWorld: 'React Aria by Adobe provides hooks like useButton(), useDialog(), useCombobox() — each encapsulates full WAI-ARIA compliance. Teams compose these hooks with their own JSX/styling, getting accessibility without design constraints.',
        },
      },
      {
        id: 'design-system-architecture',
        title: 'Design System Architecture',
        type: 'text',
        content: {
          body: 'A design system is more than a component library — it is a contract between design and engineering. The architecture must support: consistency across products, independent versioning, theme customization, accessibility by default, and adoption without lock-in.',
          keyPoints: [
            'Token layer: design tokens (colors, spacing, typography) as CSS custom properties or JS constants. Single source of truth shared between Figma and code.',
            'Primitive layer: unstyled building blocks (Box, Text, Stack, Grid) providing layout and responsive utilities.',
            'Component layer: composed from primitives + tokens. Each component is accessible, themed, and documented with Storybook.',
            'Pattern layer: higher-order compositions solving UX patterns (auth forms, data tables, navigation) built from components.',
            'Distribution: monorepo with per-component packages OR single package with tree-shaking. Versioned independently from consuming apps.',
          ],
          realWorld: 'shadcn/ui took a radically different approach: instead of a package dependency, it copies component source code into your project. You own the code, customize freely, and never fight the library. This "open components" model trades automatic updates for maximum flexibility.',
        },
      },
      {
        id: 'component-api-design',
        title: 'Designing Component APIs',
        type: 'text',
        content: {
          body: 'A component API is a user interface for developers. The same UX principles apply: progressive disclosure (simple things simple, complex things possible), consistency, and minimal surprise. The API you design determines whether your component gets adopted or worked around.',
          keyPoints: [
            'Progressive disclosure: common cases require minimal props, advanced cases unlock via optional props or composition slots',
            'Consistent prop naming: onChange for all controlled inputs, onOpenChange for disclosure components, size/variant for visual variants',
            'Polymorphic "as" prop: <Button as="a" href="..."> renders as anchor with button styles — avoids wrapper-div nesting',
            'Forwarding refs and spreading props: components should forward refs (for imperative access) and rest-spread unknown props to the root DOM element',
            'Accessibility as default: focus management, ARIA attributes, keyboard navigation built-in — not opt-in. Users should not be able to create inaccessible variants without effort.',
          ],
          realWorld: 'Chakra UI popularized the as prop and style props (px, mt, bg) enabling rapid prototyping without CSS files. Radix UI demonstrated that compound components with implicit context create the most flexible yet type-safe APIs for complex widgets.',
        },
      },
    ],
  },
  visualize: {
    type: 'component-viz',
    description: 'Visualize component composition trees, data flow between compound components, and the impact of different patterns on re-render boundaries',
    controls: [
      {
        id: 'pattern',
        type: 'select',
        label: 'Component Pattern',
        options: ['monolithic', 'compound', 'headless-hooks', 'hybrid'],
        defaultValue: 'compound',
      },
      {
        id: 'complexity',
        type: 'slider',
        label: 'Component Complexity',
        min: 1,
        max: 5,
        defaultValue: 3,
      },
      {
        id: 'show-context-flow',
        type: 'toggle',
        label: 'Show context/state flow',
        defaultValue: true,
      },
    ],
    scenarios: [
      {
        name: 'Tabs Component - Compound',
        description: 'See how Tabs, TabList, Tab, TabPanel share state via context without prop drilling',
        config: { pattern: 'compound', complexity: 3, showContextFlow: true },
      },
      {
        name: 'Select - Monolithic vs Compound',
        description: 'Compare a 30-prop monolithic Select vs a composed compound Select with the same features',
        config: { pattern: 'monolithic', complexity: 4, showContextFlow: true },
      },
      {
        name: 'Headless Combobox',
        description: 'Logic layer (hooks) fully separated from render layer — see how behavior and UI decouple',
        config: { pattern: 'headless-hooks', complexity: 5, showContextFlow: true },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'modal-system',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'Design a reusable, accessible modal/dialog system for a design system used by 10+ product teams. The system must support: simple confirmation dialogs, complex multi-step forms inside modals, nested modals (modal opens another modal), modals triggered from anywhere in the component tree (not just near the trigger button), custom animations, and full keyboard/screen-reader accessibility. Design the component API, state management approach, and architecture.',
        requirements: [
          'Design the component API (compound component pattern) — show the JSX usage for simple and complex cases',
          'Handle focus management: trap focus inside modal, restore focus to trigger on close, handle nested modal focus stacks',
          'Design a portal-based rendering strategy that avoids z-index and overflow:hidden issues from parent containers',
          'Address the "modal from anywhere" problem — how can deeply nested components open modals without prop drilling triggers',
          'Include accessibility: ARIA roles/attributes, ESC key close, click-outside dismiss, scroll lock on body, announce to screen readers',
        ],
        hints: [
          'A compound component API might look like: <Dialog><Dialog.Trigger>Open</Dialog.Trigger><Dialog.Portal><Dialog.Overlay /><Dialog.Content><Dialog.Title /><Dialog.Description />...</Dialog.Content></Dialog.Portal></Dialog>. The Dialog root manages open/closed state, children consume via context.',
          'For "modal from anywhere": consider an imperative API (dialog.open(<Component />)) backed by a context provider + portal at the app root. Radix does this with portals; Headless UI uses a stack-based approach for nested dialogs.',
          'Focus management: use a focus-trap library or implement with MutationObserver. Maintain a stack of focus contexts for nested modals — each modal pushes its context, popping restores the previous one.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'component-library-architecture',
        difficulty: 'advanced',
        question: 'You are tasked with architecting a component library for a company with 15 product teams, 3 different design themes (consumer app, admin dashboard, marketing site), and requirements for: React and React Native support (shared logic), accessibility compliance (WCAG 2.1 AA), independent versioning per component, theme customization without forking, and gradual adoption (teams can adopt one component at a time). Design the complete architecture: layer structure, theming system, cross-platform strategy, build/distribution model, and developer experience. Address how you prevent breaking changes from propagating across all 15 teams simultaneously.',
        rubric: [
          { dimension: 'Layer architecture', criteria: 'Clear separation into token/primitive/component/pattern layers. Headless logic layer shared cross-platform, styled layer per platform (React DOM vs React Native).' },
          { dimension: 'Theming system', criteria: 'Token-based theming that supports 3 themes without component code changes. CSS custom properties or runtime theme context with compile-time optimization. Theme switching without re-mount.' },
          { dimension: 'Cross-platform strategy', criteria: 'Shared logic via hooks/headless layer. Platform-specific rendering in separate packages. Does not force RN patterns on web or vice versa.' },
          { dimension: 'Distribution & versioning', criteria: 'Per-component packages or tree-shakeable monolith. Semver with independent versioning. Codemods for breaking changes. Canary/beta channels for early feedback.' },
          { dimension: 'Adoption & DX', criteria: 'Progressive adoption story (one component at a time). Storybook docs, TypeScript types, copy-paste examples. Migration guides and ESLint rules for deprecated patterns.' },
        ],
        referenceSolution: `**Layer Architecture:**
1. Tokens layer (@company/tokens):
   - Design tokens as JSON (color, spacing, typography, motion, breakpoints)
   - Generated into: CSS custom properties (web), StyleSheet constants (RN), Figma variables (design)
   - 3 theme token sets: consumer, admin, marketing — same token names, different values
   - Semantic tokens: color-action-primary, spacing-content-gap (not blue-500)

2. Core/Headless layer (@company/core):
   - Pure TypeScript — zero framework/platform dependencies
   - Exports hooks and state machines: useDialog(), useCombobox(), useTooltip()
   - Encapsulates: state management, keyboard navigation, ARIA attribute computation, focus management
   - Tested against WAI-ARIA APG — accessibility is verified at this layer
   - Works identically on web and native (no DOM/RN APIs — only state + attribute computation)

3. React DOM layer (@company/react):
   - Imports @company/core hooks, renders DOM elements with computed ARIA attributes
   - Styled with CSS custom properties from @company/tokens
   - Compound component API: <Select><Select.Trigger /><Select.Content>...</Select.Content></Select>
   - Each component = separate entry point (tree-shakeable) or separate package

4. React Native layer (@company/react-native):
   - Imports same @company/core hooks, renders RN primitives (View, Text, Pressable)
   - Styled with token constants via StyleSheet
   - Same API shape as web where possible (Select.Trigger, Select.Content)

5. Pattern layer (@company/patterns):
   - Higher-order compositions: AuthForm, DataTable, Navigation
   - Built from component layer — platform-specific packages
   - More opinionated, less customizable — teams can use components directly for custom patterns

**Theming System:**
- CSS custom properties at :root, overridden by [data-theme="admin"] selector
- Theme provider component sets data-theme attribute on container
- Runtime switching: change attribute, all components re-theme instantly (no re-mount)
- Compile-time optimization: CSS layers per theme, only active theme styles apply
- Component-level overrides: <Button variant="primary" css={{ backgroundColor: 'var(--custom-brand)' }}>
- Token override API: <ThemeProvider overrides={{ colorActionPrimary: '#custom' }}>

**Distribution & Versioning:**
- Monorepo (Turborepo/Nx) with per-component packages: @company/react-button, @company/react-select
- Shared version policy: major bumps together (consistency) but patch/minor independent
- Breaking changes: major version bump + automated codemod (jscodeshift) published alongside
- Canary channel: nightly builds from main, teams opt-in for early feedback
- Stable channel: monthly releases, changelog, migration guide
- Peer dependency on React (not bundled) — works with any React version 18+
- Bundle: ESM + CJS, CSS as separate importable file (not CSS-in-JS runtime)

**Preventing Breaking Change Propagation:**
- Range-based semver: teams pin to ^2.0.0, get non-breaking updates automatically
- Major versions: old major maintained (security patches) for 6 months — migration window
- Codemods: npx @company/codemod button-v3 automatically transforms usage
- ESLint plugin: @company/eslint-plugin warns on deprecated patterns, suggests updates
- Visual regression testing: Chromatic/Percy on every PR — no visual changes without explicit approval

**Developer Experience:**
- Storybook with per-theme/per-viewport/per-a11y-scenario stories
- TypeScript: strict generic typing, autocomplete for variant/size values, exhaustive prop docs
- Copy-paste starter: each component has a "Quick Start" code snippet
- CLI: npx @company/cli add select — copies component source (shadcn model) for teams wanting full ownership
- Figma ↔ code parity: component props match Figma component properties 1:1
- Accessibility audit in CI: axe-core on all Storybook stories, fails build on violations

**Adoption Strategy:**
- Zero-config: install package, import component, it works (tokens bundled as CSS file)
- Progressive: teams start with Button/Input, add complex components as needed
- Escape hatch: asChild prop (Radix pattern) allows components to merge behavior onto custom elements
- Migration: compatibility adapters wrap old components with new API during transition
- Metrics: track adoption per team, component usage analytics (privacy-safe), satisfaction surveys`,
        keyPoints: [
          'Headless core layer shared between platforms ensures behavior/a11y consistency while allowing platform-native rendering',
          'Token-based theming via CSS custom properties enables runtime theme switching without component re-mount or JS runtime overhead',
          'Per-component packages with independent versioning prevent a single breaking change from cascading to all 15 teams simultaneously',
          'Automated codemods published alongside major versions transform the upgrade from manual work to a single CLI command',
          'Accessibility enforced at the headless layer (not the styled layer) guarantees compliance regardless of which platform or theme is used',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Composition vs Inheritance - React Documentation', url: 'https://react.dev/learn/thinking-in-react', type: 'documentation' },
    { title: 'Radix UI Primitives', url: 'https://www.radix-ui.com/primitives/docs/overview/introduction', type: 'documentation' },
    { title: 'Compound Components Pattern - Smashing Magazine', url: 'https://www.smashingmagazine.com/2021/08/compound-components-react/', type: 'article' },
  ],
}
