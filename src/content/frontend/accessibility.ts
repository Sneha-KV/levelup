import { Topic } from '@/types/domain'

export const accessibility: Topic = {
  slug: 'accessibility',
  name: 'Accessibility Architecture',
  description: 'Design inclusive interfaces with ARIA, focus management, keyboard navigation, screen reader compatibility, and automated accessibility testing',
  domainSlug: 'frontend',
  category: 'quality',
  difficulty: 'intermediate',
  estimatedMinutes: 35,
  prerequisites: ['component-architecture'],
  relatedTopics: ['design-systems', 'testing-strategies', 'performance'],
  tags: ['accessibility', 'a11y', 'ARIA', 'keyboard-navigation', 'screen-reader', 'focus-management', 'WCAG'],
  learn: {
    sections: [
      {
        id: 'a11y-foundations',
        title: 'Accessibility Principles & WCAG',
        type: 'text',
        content: {
          body: 'Web accessibility ensures that people with disabilities can perceive, understand, navigate, and interact with web applications. The Web Content Accessibility Guidelines (WCAG) define success criteria organized around four principles: Perceivable, Operable, Understandable, and Robust (POUR).',
          keyPoints: [
            'WCAG 2.1 levels: A (minimum), AA (standard target for most organizations and legal compliance), AAA (highest — rarely required for entire sites)',
            'Disabilities served: visual (blind, low vision, color blind), motor (cannot use mouse, limited dexterity), cognitive (learning disabilities, attention), auditory (deaf, hard of hearing)',
            'Semantic HTML is the foundation: native elements (button, nav, heading, table) convey meaning to assistive tech without ARIA. ARIA is a supplement, not a replacement.',
            'The first rule of ARIA: "If you can use a native HTML element that has the semantics and behavior you require, do so — do not re-purpose a div."',
            'Legal requirements: Section 508 (US government), ADA (US private sector), EAA (European Accessibility Act, effective 2025) — non-compliance is a legal risk.',
          ],
          realWorld: 'GOV.UK sets the gold standard: every page passes WCAG 2.1 AA, is tested with screen readers, and works without JavaScript. Apple builds accessibility into their design system — VoiceOver support is a shipping requirement for all Apple.com pages.',
        },
      },
      {
        id: 'aria-roles-states',
        title: 'ARIA Roles, States & Properties',
        type: 'text',
        content: {
          body: 'ARIA (Accessible Rich Internet Applications) bridges the gap between custom UI components and assistive technology. Roles define what an element is, states describe its current condition, and properties provide additional semantics.',
          keyPoints: [
            'Landmark roles (banner, navigation, main, complementary, contentinfo): define page structure. Screen readers use these for quick navigation. Map to HTML5 elements (header, nav, main, aside, footer).',
            'Widget roles (button, checkbox, dialog, tab, menu, combobox, slider): tell assistive tech what interaction pattern to expect. Must implement all required keyboard interactions for the role.',
            'States (aria-expanded, aria-checked, aria-selected, aria-disabled, aria-hidden): communicate dynamic UI state changes to screen readers. Update these on interaction.',
            'Live regions (aria-live="polite|assertive", role="status", role="alert"): announce dynamic content changes. "polite" waits for idle; "assertive" interrupts. Use for notifications, form errors, loading states.',
            'Common mistakes: aria-label on a div (not announced without a role), aria-hidden="true" on focusable content (trap), redundant ARIA (role="button" on a <button>), missing required properties.',
          ],
          realWorld: 'Slack uses aria-live regions to announce new messages. Discord uses role="dialog" with aria-modal="true" for modals, properly trapping focus and managing aria-hidden on background content.',
        },
      },
      {
        id: 'focus-management',
        title: 'Focus Management & Keyboard Navigation',
        type: 'text',
        content: {
          body: 'Focus management determines which element receives keyboard input and in what order. Proper focus management is critical for keyboard-only users and screen reader users who navigate sequentially through the page.',
          keyPoints: [
            'Tab order: follows DOM order by default. Use tabindex="0" to add non-interactive elements to tab order. tabindex="-1" makes elements programmatically focusable but not in tab sequence. Avoid tabindex > 0.',
            'Focus trapping (modals, dialogs): when a modal opens, focus moves to the first focusable element inside. Tab cycles within the modal only. On close, focus returns to the trigger element.',
            'Focus management for SPAs: route changes should move focus to the main content heading or a skip-link target. Without this, screen reader users are stranded at the top of the page after navigation.',
            'Roving tabindex pattern (toolbars, tab lists): only one item in the group is in the tab order (tabindex="0"). Arrow keys move focus between items (updating tabindex). Tab/Shift+Tab exits the group.',
            'Focus visible: :focus-visible CSS targets keyboard focus without showing focus rings on click. Essential for aesthetic + accessible UI.',
          ],
          realWorld: 'Gmail uses roving tabindex in the email list — arrow keys navigate between emails, Enter opens the selected one. The compose dialog traps focus and returns it to the inbox on close.',
        },
      },
      {
        id: 'screen-reader-compatibility',
        title: 'Screen Reader Compatibility',
        type: 'text',
        content: {
          body: 'Screen readers (VoiceOver, NVDA, JAWS) consume the accessibility tree — a parallel representation of the DOM built by the browser from semantic HTML + ARIA. Designing for screen readers means ensuring the accessibility tree accurately represents the UI and its state.',
          keyPoints: [
            'Accessibility tree: browser constructs it from DOM. Elements with roles, names, states, and relationships form nodes. Hidden elements (display:none, aria-hidden="true") are excluded.',
            'Accessible names: computed from content (button text), aria-label, aria-labelledby, alt text, or title (last resort). Every interactive element MUST have an accessible name.',
            'Announcements for dynamic content: use aria-live regions for content that changes without user action. Toast notifications = role="status" or aria-live="polite". Errors = role="alert" or aria-live="assertive".',
            'Grouping and relationships: aria-describedby links help text to inputs. fieldset/legend groups related form fields. aria-owns re-parents elements in the accessibility tree (useful for portals).',
            'Testing methodology: manual testing with VoiceOver (macOS) or NVDA (Windows) is essential. Automated tools catch ~30% of issues. Test critical flows with a screen reader at least once per sprint.',
          ],
          realWorld: 'Apple requires all web experiences on apple.com to pass VoiceOver testing on Safari, Chrome, and Firefox. GitHub tested their new code review UI with blind engineers before launch, discovering focus management issues that automated tests missed.',
        },
      },
      {
        id: 'a11y-testing',
        title: 'Accessibility Testing & Automation',
        type: 'text',
        content: {
          body: 'Automated accessibility testing catches structural issues (missing alt text, color contrast, missing labels) but cannot evaluate the full user experience. A comprehensive strategy combines automated scanning, manual keyboard testing, and screen reader testing.',
          keyPoints: [
            'axe-core (Deque): the industry-standard accessibility rules engine. Zero false positives guarantee. Integrates with Jest (@axe-core/react), Playwright, Storybook, and browser extensions.',
            'Automated in CI: run axe-core on every component render in integration tests. Catch regressions before merge. Example: expect(await axe(container)).toHaveNoViolations()',
            'Pa11y: command-line accessibility testing tool. Runs against URLs and reports WCAG violations. Good for testing deployed pages in CI pipelines.',
            'Storybook a11y addon: runs axe checks on every story in real-time during development. Developers see violations immediately while building components.',
            'Manual testing checklist: tab through the page (is everything reachable?), use only keyboard for all interactions, test with screen reader (are all elements announced correctly?), zoom to 200% (does layout break?), test in high contrast mode.',
          ],
          realWorld: 'Shopify runs axe-core in every component integration test and blocks PRs that introduce violations. Their Polaris design system includes accessibility requirements in every component spec, with automated regression testing via Storybook.',
        },
      },
    ],
  },
  visualize: {
    type: 'accessibility-tree',
    description: 'Visualize the accessibility tree alongside the visual DOM — see how ARIA attributes and semantic HTML map to screen reader announcements',
    controls: [
      {
        id: 'component',
        type: 'select',
        label: 'Component Pattern',
        options: ['modal-dialog', 'combobox', 'tab-panel', 'data-table', 'form-with-errors'],
        defaultValue: 'modal-dialog',
      },
      {
        id: 'assistive-tech',
        type: 'select',
        label: 'Assistive Technology',
        options: ['voiceover', 'nvda', 'keyboard-only', 'switch-device'],
        defaultValue: 'voiceover',
      },
      {
        id: 'show-a11y-tree',
        type: 'toggle',
        label: 'Show accessibility tree',
        defaultValue: true,
      },
      {
        id: 'show-focus-order',
        type: 'toggle',
        label: 'Show focus order',
        defaultValue: true,
      },
    ],
    scenarios: [
      {
        name: 'Modal Dialog Focus Trap',
        description: 'See focus management in a modal — trapping, escape key, and return focus',
        config: { component: 'modal-dialog', assistiveTech: 'keyboard-only', showA11yTree: true, showFocusOrder: true },
      },
      {
        name: 'Combobox with VoiceOver',
        description: 'Autocomplete input with screen reader announcements for suggestions',
        config: { component: 'combobox', assistiveTech: 'voiceover', showA11yTree: true, showFocusOrder: true },
      },
      {
        name: 'Form Validation Errors',
        description: 'Error messages announced via aria-live when form is submitted',
        config: { component: 'form-with-errors', assistiveTech: 'nvda', showA11yTree: true, showFocusOrder: false },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'accessible-design-system',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'You are designing the accessibility architecture for a component library that will be used across 10+ product teams. The library includes: modal dialogs, combobox/autocomplete, tab panels, data tables with sorting, and toast notifications. Define the accessibility requirements, ARIA patterns, keyboard interactions, and testing strategy for each component.',
        requirements: [
          'Define the ARIA roles, states, and properties for each component — specify what is announced to screen readers at each interaction point',
          'Design keyboard interaction patterns for each component following WAI-ARIA Authoring Practices (which keys do what, tab stops, roving tabindex)',
          'Specify focus management: where focus goes when components open/close, how focus is trapped in modals, how focus is restored',
          'Design the automated testing strategy: what axe-core rules cover, what requires manual testing, and how to enforce accessibility in CI',
          'Address dynamic content announcements: how toast notifications, table sort changes, and autocomplete suggestions are communicated to screen readers',
        ],
        hints: [
          'For the combobox: role="combobox" on the input, role="listbox" on the dropdown, role="option" on items. aria-expanded, aria-activedescendant for the highlighted option, aria-autocomplete. Arrow keys navigate, Enter selects, Escape closes.',
          'Toast notifications should use role="status" (polite) for success messages and role="alert" (assertive) for errors. Position them in a live region container that exists in DOM from page load — injecting a new live region may not trigger announcements.',
          'For the data table: when a column sort is activated, announce the change via aria-sort on the th and an aria-live region: "Table sorted by Name, ascending". This gives screen reader users feedback without them having to re-read the table.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'a11y-retrofit',
        difficulty: 'advanced',
        question: 'You are tasked with making an existing complex dashboard application (built with custom components, not a design system) meet WCAG 2.1 AA compliance within 3 months. The app has: drag-and-drop widgets, complex data visualizations (charts), real-time updating data tables, custom date pickers, and multi-level dropdown navigation. Current state: no semantic HTML, all divs with click handlers, no ARIA, custom styling that fails contrast checks. Design the remediation plan including prioritization, technical approach for each component type, and testing methodology.',
        rubric: [
          { dimension: 'Prioritization & Risk Assessment', criteria: 'Prioritizes based on user impact and frequency: navigation and core workflows first, then data access, then nice-to-haves. Identifies legal risk areas. Creates a phased plan that delivers incremental value.' },
          { dimension: 'Semantic & ARIA Architecture', criteria: 'Replaces div+onClick with semantic elements. Applies correct ARIA patterns for complex widgets (drag-and-drop, combobox, grid). Understands when to use ARIA vs when native elements suffice.' },
          { dimension: 'Keyboard & Focus Strategy', criteria: 'Defines keyboard equivalents for all interactions (including drag-and-drop alternatives). Focus management plan for dynamic content. Addresses SPA navigation focus.' },
          { dimension: 'Data Visualization Accessibility', criteria: 'Provides multiple representations of chart data (data tables, text summaries). SVG charts with role="img" and descriptive aria-labels. Handles real-time updates without overwhelming screen reader users.' },
          { dimension: 'Testing & Governance', criteria: 'Multi-layer testing: automated (axe-core CI), manual keyboard/SR testing, user testing with disabled users. Defines accessibility gates for new features. Ongoing monitoring plan post-launch.' },
        ],
        referenceSolution: `**Prioritization (Phase Approach):**

Phase 1 (Month 1) - Critical Path:
- Navigation (multi-level dropdown): users cannot access the app without it
- Core data tables: the primary interaction surface
- Form controls (date picker): required for data input
- Color contrast fixes across all text

Phase 2 (Month 2) - Content Access:
- Data visualizations: alternative representations
- Drag-and-drop widgets: keyboard alternatives
- Real-time updates: live region management
- Focus management for SPA route changes

Phase 3 (Month 3) - Polish & Governance:
- Edge cases and secondary workflows
- Screen reader announcements for all dynamic content
- Comprehensive testing with disabled users
- Accessibility governance documentation

**Technical Remediation:**

Navigation (multi-level dropdown):
- Replace div structure with: <nav aria-label="Main"> / <ul> / <li> / <a> or <button>
- Submenus: button with aria-expanded + aria-haspopup="true"
- Keyboard: arrow keys between items (roving tabindex), Enter/Space opens submenu, Escape closes
- Mobile: expand/collapse on tap (no hover-dependent behavior)

Data Tables:
- Replace div grid with <table>, <thead>, <th scope="col">, <tbody>, <tr>, <td>
- Sortable columns: <th aria-sort="ascending|descending|none"><button>Column Name</button></th>
- Sort announcement: aria-live region announces "Sorted by {column}, {direction}" on change
- Pagination: announce "Page 2 of 10, showing rows 11-20" on page change
- Real-time updates: batch updates every 5 seconds, announce via aria-live="polite" only if user is focused on the table

Date Picker:
- Use role="dialog" for the calendar popup with aria-modal="true"
- Grid pattern (role="grid"): arrow keys navigate days, Enter selects, Escape closes
- Announce month/year changes: aria-live region on month navigation
- Allow manual text input as alternative (YYYY-MM-DD format with input validation)
- Announce selected date: "Selected date: June 15, 2025"

Data Visualizations (Charts):
- SVG charts: role="img" + aria-label with summary ("Line chart showing revenue growth from $2M to $5M over 12 months")
- Provide data table alternative: toggle button "View as table" below each chart
- For interactive charts: role="application" with custom keyboard handling (arrow keys move between data points, announce value)
- Screen reader summary: hidden text below chart with key insights ("Revenue peaked in March at $5.2M, lowest in January at $2.1M")

Drag-and-Drop:
- Provide keyboard alternative: select item with Space, arrow keys to move, Space to drop
- OR: use aria-describedby to explain "Press Space to grab, arrow keys to reposition, Space to release"
- Alternative: provide a "Move to position" button that opens a dialog with position options
- Announce position changes: "Widget moved from position 2 to position 3"

**Testing Methodology:**

Automated (every PR):
- axe-core integration tests: zero violations policy for new code
- eslint-plugin-jsx-a11y: catch missing ARIA at lint time
- Lighthouse accessibility score: block if drops below 90

Manual (weekly during sprint):
- Keyboard walkthrough of new features (all interactions reachable, focus visible, logical order)
- VoiceOver + Safari testing (macOS) for each new component
- NVDA + Chrome testing for Windows compatibility

User Testing (monthly):
- Partner with disability community (AbilityNet, Fable) for usability sessions
- Test with actual screen reader users, keyboard-only users, and voice control users
- Incorporate feedback into the next sprint

Governance (ongoing):
- Definition of Done includes accessibility checklist
- New components require ARIA spec review before development
- Accessibility champions in each team (trained, responsible for reviews)
- Quarterly WCAG audit by external accessibility consultancy`,
        keyPoints: [
          'Semantic HTML is the foundation — most accessibility issues stem from div+onClick patterns that native elements solve for free',
          'Complex widgets (combobox, drag-and-drop, data grid) require specific ARIA patterns AND keyboard interactions defined by WAI-ARIA Authoring Practices',
          'Focus management is critical for SPAs and dynamic content — screen reader users must be informed of context changes and never lose their place',
          'Data visualizations need multiple representations: visual chart + data table + text summary to serve all users',
          'Automated testing catches ~30% of issues — manual keyboard testing and screen reader testing are essential for full coverage',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'WAI-ARIA Authoring Practices', url: 'https://www.w3.org/WAI/ARIA/apg/', type: 'documentation' },
    { title: 'axe-core - Accessibility Testing Engine', url: 'https://github.com/dequelabs/axe-core', type: 'documentation' },
    { title: 'WebAIM WCAG Checklist', url: 'https://webaim.org/standards/wcag/checklist', type: 'documentation' },
    { title: 'Inclusive Components - Heydon Pickering', url: 'https://inclusive-components.design/', type: 'article' },
    { title: 'GOV.UK Design System Accessibility', url: 'https://design-system.service.gov.uk/accessibility/', type: 'documentation' },
  ],
}
