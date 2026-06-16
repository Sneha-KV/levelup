import { UseCase } from '@/types/domain'

export const designFormBuilderFe: UseCase = {
  slug: 'design-form-builder-fe',
  name: 'Design Form Builder (Frontend)',
  description: 'Design the frontend of a dynamic form builder — covering schema-driven rendering, drag-and-drop editor, validation engine, and conditional logic.',
  difficulty: 'intermediate',
  estimatedMinutes: 45,
  company: ['Typeform', 'Google', 'Microsoft'],
  relatedTopics: ['drag-and-drop', 'schema-design', 'validation', 'state-management'],
  tags: ['form-builder', 'drag-and-drop', 'json-schema', 'validation', 'conditional-logic', 'accessibility'],
  flow: {
    requirements: {
      functional: [
        'Drag-and-drop editor to compose forms from field primitives',
        'Field types: text, number, select, date, file upload, rating, matrix',
        'Conditional logic: show/hide fields based on other answers',
        'Real-time preview of the form as it is being built',
        'Form submission with client and server validation',
        'Multi-page forms with progress indicator and navigation',
      ],
      nonFunctional: [
        'Builder handles 100+ fields without lag in drag operations',
        'Form render from schema in < 200ms for 50-field forms',
        'Validation feedback appears within 100ms of blur/submit',
        'Accessible: all form controls operable via keyboard and screen reader',
        'Schema portable — JSON export/import for form definitions',
        'Undo/redo in builder with < 16ms response',
      ],
      clarifyingQuestions: [
        'How complex is conditional logic? (Answer: If-then rules on field values, nested AND/OR)',
        'Is the form renderer separate from the builder? (Answer: Yes, renderer is a standalone component)',
        'Validation types? (Answer: Required, regex, min/max, custom async validators)',
        'Multi-tenant? (Answer: Yes, each tenant has their own forms)',
        'Theming? (Answer: Yes, custom colors, fonts, and layout per form)',
      ],
    },
    estimation: {
      assumptions: [
        'Average form: 20-30 fields, complex forms up to 100',
        'Form schema size: ~500 bytes per field = 50KB for 100-field form',
        'Drag-and-drop events: ~60/sec during active drag',
        'Conditional logic rules: up to 50 per form',
      ],
      calculations: [
        { label: 'Schema parse + render (50 fields)', value: '50 fields * 2ms each = 100ms initial render' },
        { label: 'Drag event processing', value: '60 events/sec, each needs < 5ms for smooth 60fps' },
        { label: 'Validation on submit (50 fields)', value: '50 * sync validators < 10ms total' },
        { label: 'Conditional logic evaluation', value: '50 rules * 0.1ms each = 5ms per change' },
      ],
    },
    highLevel: {
      components: [
        'Form Schema (JSON DSL defining structure)',
        'Builder Canvas (drag-and-drop field arrangement)',
        'Field Registry (pluggable field type system)',
        'Conditional Logic Engine (rule evaluator)',
        'Validation Engine (sync + async validators)',
        'Form Renderer (schema -> React components)',
        'Undo/Redo Manager (command pattern)',
        'Preview Panel (live form preview)',
      ],
      description: 'The system is driven by a JSON schema that describes the form structure, fields, validation rules, and conditional logic. The Builder UI allows drag-and-drop composition and outputs this schema. The Renderer consumes the schema and produces a live form. Both share the same Field Registry (pluggable components for each field type) and Validation Engine. Conditional logic is evaluated reactively — when any field value changes, all rules are re-evaluated to determine visibility.',
      diagram: `Builder UI (DnD) -> Form Schema (JSON) -> Renderer (live preview)
                     |                      |                    |
              Field Registry         Conditional Logic      Validation Engine
              (text, select,         Engine (rules ->       (required, regex,
               date, file...)        show/hide fields)      async validators)
                     |
              Undo/Redo Stack (command pattern)`,
    },
    deepDive: {
      sections: [
        {
          title: 'Schema-Driven Architecture',
          content: `The form schema is a JSON document: { pages: [{ fields: [{ id, type, label, validation, conditions }] }] }. The renderer is a pure function of (schema, values, errors) -> UI. This separation means the schema can be stored, versioned, exported, and rendered by any client (web, mobile, PDF). Field types are registered in a plugin map: { text: TextFieldComponent, select: SelectFieldComponent, ... }. Adding a new field type requires only registering a component and a validator — no changes to core logic.`,
        },
        {
          title: 'Drag-and-Drop Implementation',
          content: `I would use a library like dnd-kit (lightweight, accessible, keyboard-friendly) rather than HTML5 DnD API (inconsistent cross-browser). The builder maintains an ordered list of field IDs. Drag operations produce reorder intents that update the schema immutably. During drag, a placeholder shows the drop position. For performance with 100+ fields, the field list is virtualized — only visible fields render full DOM. Drag handles are keyboard-accessible (arrow keys to reorder when focused).`,
        },
        {
          title: 'Conditional Logic Engine',
          content: `Rules are defined as: { if: { fieldId, operator, value }, then: { action: 'show'|'hide'|'require', targetFieldId } }. The engine builds a dependency graph at schema load time. When a field value changes, only downstream dependents are re-evaluated (not all rules). Circular dependencies are detected at build time and prevented in the UI. Complex conditions support AND/OR grouping: { all: [condition1, condition2] } or { any: [...] }. Evaluation is memoized — same inputs skip re-computation.`,
        },
        {
          title: 'Validation Architecture',
          content: `Validation runs at three levels: (1) Field-level on blur — immediate feedback. (2) Page-level on next — prevent progression with errors. (3) Form-level on submit — full re-validation including async (e.g., uniqueness check). Validators are composable functions: required(), minLength(5), pattern(/regex/), custom(asyncFn). Each returns { valid: boolean, message?: string }. The validation engine collects all errors into a Map<fieldId, string[]> that the renderer uses to display inline errors. Accessibility: errors are linked via aria-describedby and announced via aria-live region.`,
        },
      ],
    },
    tradeoffs: {
      decisions: [
        {
          decision: 'Form definition format',
          option1: 'Custom JSON DSL (flexible, compact, domain-specific)',
          option2: 'JSON Schema standard (interoperable, verbose, limited UX features)',
          chosen: 'Custom JSON DSL',
          why: 'Need to express conditional logic, multi-page flow, and UI hints that JSON Schema does not natively support',
        },
        {
          decision: 'DnD library',
          option1: 'dnd-kit (lightweight, accessible, React-focused)',
          option2: 'react-beautiful-dnd (mature, opinionated, heavier)',
          chosen: 'dnd-kit',
          why: 'Better accessibility (keyboard DnD), smaller bundle, and more flexible for custom drag behaviors',
        },
        {
          decision: 'Validation timing',
          option1: 'Validate on change (immediate, noisy for new fields)',
          option2: 'Validate on blur (balanced, standard UX)',
          chosen: 'Validate on blur + on submit',
          why: 'On-change validation frustrates users typing into empty fields; blur gives feedback at the right moment',
        },
      ],
    },
    scalability: {
      bottlenecks: [
        'Large forms (100+ fields) making the builder sluggish',
        'Complex conditional logic creating cascading re-evaluations',
        'Undo history growing unbounded in long editing sessions',
        'Custom async validators creating submission latency',
      ],
      solutions: [
        'Virtualize the builder field list — only render fields in/near viewport during editing',
        'Topological sort of dependency graph; evaluate only affected subtree on change',
        'Cap undo history at 100 entries; compress sequential same-field edits into single undo step',
        'Run async validators in parallel with Promise.allSettled; cache results for unchanged values',
      ],
    },
  },
  externalLinks: [
    { title: 'React Hook Form - Performance', url: 'https://react-hook-form.com/advanced-usage', type: 'documentation' },
    { title: 'dnd-kit - Accessible DnD', url: 'https://dndkit.com/', type: 'documentation' },
    { title: 'Form Design Patterns (Smashing)', url: 'https://www.smashingmagazine.com/2018/10/form-design-patterns-release/', type: 'article' },
  ],
}
