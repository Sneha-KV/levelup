import { Topic } from '@/types/domain'

export const internationalization: Topic = {
  slug: 'internationalization',
  name: 'Internationalization',
  description: 'Architect i18n systems with compile-time vs runtime translation loading, RTL support, ICU message format, and the Intl API for numbers, dates, and pluralization',
  domainSlug: 'frontend',
  category: 'tooling',
  difficulty: 'intermediate',
  estimatedMinutes: 30,
  prerequisites: ['component-architecture', 'build-systems'],
  relatedTopics: ['accessibility', 'performance', 'design-systems'],
  tags: ['i18n', 'internationalization', 'localization', 'RTL', 'Intl-API', 'ICU', 'pluralization', 'translation'],
  learn: {
    sections: [
      {
        id: 'i18n-architecture-overview',
        title: 'i18n Architecture Decisions',
        type: 'text',
        content: {
          body: 'Internationalization (i18n) is the architecture that enables localization (l10n). The key architectural decision is when translations are resolved: at build time (smaller bundles, faster runtime) or at runtime (dynamic locale switching, easier translation management). Most production apps use a hybrid approach.',
          keyPoints: [
            'Compile-time i18n (LinguiJS, next-intl with RSC): translations are inlined during build. Each locale produces a separate bundle or route. Zero runtime overhead, but changing translations requires a new build.',
            'Runtime i18n (react-intl, i18next): translations loaded as JSON at runtime. Supports dynamic locale switching without page reload. Adds bundle size (library + locale data) and async loading complexity.',
            'Hybrid: compile-time for static content (headings, labels); runtime for dynamic content (user-generated, CMS-driven). Maximizes performance while maintaining flexibility.',
            'Locale loading strategies: eager (all locales in bundle — small apps only), lazy per-route (load translations for current route + locale), prefetch next-likely locale.',
            'Key management: flat keys (common.submit) vs namespaced (checkout.payment.submitButton). Namespaced scales better but requires conventions.',
          ],
          realWorld: 'Airbnb uses react-intl with route-based locale chunk loading — only translations for the current page + locale are downloaded. Next.js with App Router enables per-route locale segments (/en/about, /fr/about) with compile-time optimization.',
        },
      },
      {
        id: 'icu-message-format',
        title: 'ICU Message Format & Pluralization',
        type: 'text',
        content: {
          body: 'ICU (International Components for Unicode) Message Format is the industry standard for complex translations. It handles pluralization, gender, date/number formatting, and select patterns — all within a single message string that translators can work with.',
          keyPoints: [
            'Plural rules: "{count, plural, =0 {No items} one {# item} other {# items}}" — handles zero, one, two, few, many, other categories. Rules vary by locale (Arabic has 6 plural forms).',
            'Select (gender/enum): "{gender, select, male {He} female {She} other {They}} liked your post" — branch messages by enum value.',
            'Nested patterns: plural inside select (or vice versa) for complex sentences: "You have {count, plural, one {# notification} other {# notifications}} from {gender, select, male {him} female {her} other {them}}"',
            'Number/date formatting within messages: "{price, number, currency}" and "{date, date, medium}" use locale-aware formatting automatically.',
            'Rich text: support for HTML/React elements within messages: "<bold>Welcome</bold>, {name}" with tag mapping in the rendering layer.',
          ],
          realWorld: 'Facebook handles 100+ languages using ICU Message Format. Their translation pipeline sends ICU strings to translators who adapt plural rules and word order — the same message ID handles all locale variations.',
        },
      },
      {
        id: 'intl-api',
        title: 'The Intl API: Numbers, Dates & Lists',
        type: 'text',
        content: {
          body: 'The browser Intl API provides locale-aware formatting for numbers, dates, relative times, and lists without external libraries. It is the foundation upon which i18n libraries build — understanding it helps you choose between library abstractions and direct API usage.',
          keyPoints: [
            'Intl.NumberFormat: currency (USD, EUR, JPY), percentages, compact notation (1.2K), unit formatting (5 km). Handles grouping separators (1,000 vs 1.000) per locale.',
            'Intl.DateTimeFormat: locale-specific date/time formatting. Options: dateStyle ("full", "long", "medium", "short"), timeStyle, individual components (weekday, month, day).',
            'Intl.RelativeTimeFormat: "3 days ago", "in 2 hours", "yesterday". Numeric ("1 day ago") vs auto ("yesterday") modes.',
            'Intl.ListFormat: join arrays with locale-appropriate conjunctions. English: "A, B, and C". Spanish: "A, B y C". Japanese: "A、B、C".',
            'Intl.PluralRules: returns the plural category (zero, one, two, few, many, other) for a number in a given locale. Foundation for ICU plural messages.',
          ],
          realWorld: 'Stripe Dashboard uses Intl.NumberFormat for all monetary amounts — displaying "$1,234.56" in en-US vs "1.234,56 $" in de-DE. They avoid libraries like numeral.js entirely since the Intl API handles all their formatting needs natively.',
        },
      },
      {
        id: 'rtl-support',
        title: 'Right-to-Left (RTL) Layout Support',
        type: 'text',
        content: {
          body: 'Supporting RTL languages (Arabic, Hebrew, Persian, Urdu) requires more than flipping text direction. The entire layout, icons, and interaction patterns must be mirrored. CSS logical properties make this manageable without maintaining separate stylesheets.',
          keyPoints: [
            'CSS logical properties: margin-inline-start (replaces margin-left), padding-block-end (replaces padding-bottom), inset-inline-start (replaces left). These auto-flip in RTL context.',
            'dir="rtl" on <html> or container elements triggers logical property flipping. Set via locale detection or user preference.',
            'Icons that imply direction (arrows, back/forward, progress indicators) must be mirrored in RTL. Use CSS transform: scaleX(-1) or direction-aware icon components.',
            'Bidirectional text (BiDi): mixing LTR content (code, URLs, numbers) within RTL text requires Unicode BiDi algorithm awareness. Use <bdi> element or dir="auto" for user-generated content.',
            'Testing: set dir="rtl" and verify all layouts manually. Automated visual regression tests comparing LTR vs RTL renders catch layout issues. Test with actual Arabic/Hebrew text (not just reversed English).',
          ],
          realWorld: 'Airbnb supports Arabic (RTL) with CSS logical properties — a single stylesheet handles both directions. Twitter/X uses the dir attribute dynamically based on tweet content language, handling mixed-direction timelines.',
        },
      },
      {
        id: 'translation-management',
        title: 'Translation Management & Workflow',
        type: 'text',
        content: {
          body: 'At scale, managing translations across dozens of locales and hundreds of pages requires dedicated tooling, processes, and automation. The workflow from developer to translator to shipped translation is as important as the technical architecture.',
          keyPoints: [
            'Extraction: tools scan source code for translation function calls (t("key")) and extract them into message catalogs (JSON/PO files). LinguiJS and FormatJS have CLI extractors.',
            'Translation Memory (TM): stores previously translated segments. When a new string is similar to a past translation, translators get suggestions (reduces cost and improves consistency).',
            'Continuous localization: push new strings to translation platform (Crowdin, Lokalise, Phrase) on merge to main. Pull completed translations on a schedule or via webhook. Avoid release-blocking on translations.',
            'Pseudo-localization: generate fake translations that preserve length and use accented characters ("Sübmit") to detect i18n issues (hardcoded strings, layout overflow, concatenation) without actual translations.',
            'Context for translators: provide screenshots, component context, and character limits. "Submit" in a button vs a legal document requires different translations in many languages.',
          ],
          realWorld: 'Netflix uses a continuous localization pipeline: engineers merge code with English strings -> extraction pushes to their translation platform -> professional translators work in parallel -> translated strings flow back into the build within 48 hours.',
        },
      },
    ],
  },
  visualize: {
    type: 'i18n-flow',
    description: 'Visualize the i18n data flow: from source extraction through translation management to runtime rendering',
    controls: [
      {
        id: 'architecture',
        type: 'select',
        label: 'i18n Architecture',
        options: ['compile-time', 'runtime', 'hybrid'],
        defaultValue: 'runtime',
      },
      {
        id: 'locale',
        type: 'select',
        label: 'Active Locale',
        options: ['en-US', 'de-DE', 'ja-JP', 'ar-SA'],
        defaultValue: 'en-US',
      },
      {
        id: 'show-loading',
        type: 'toggle',
        label: 'Show locale loading strategy',
        defaultValue: true,
      },
      {
        id: 'show-rtl',
        type: 'toggle',
        label: 'Show RTL layout changes',
        defaultValue: false,
      },
    ],
    scenarios: [
      {
        name: 'Runtime Locale Switch',
        description: 'User switches locale — see lazy loading of translation files and UI update',
        config: { architecture: 'runtime', locale: 'de-DE', showLoading: true, showRtl: false },
      },
      {
        name: 'RTL Layout Transformation',
        description: 'Switch to Arabic — see how CSS logical properties mirror the entire layout',
        config: { architecture: 'runtime', locale: 'ar-SA', showLoading: true, showRtl: true },
      },
      {
        name: 'Compile-Time Optimization',
        description: 'See how translations are inlined at build time with no runtime loading',
        config: { architecture: 'compile-time', locale: 'ja-JP', showLoading: false, showRtl: false },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'i18n-ecommerce',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'You are architecting the internationalization system for an e-commerce platform expanding from US-only to 12 markets (including Japan, Germany, Saudi Arabia, Brazil). The app has: product pages with dynamic pricing, a checkout flow, user reviews, and email notifications. Design the complete i18n architecture addressing translation loading, formatting, RTL, and the translation workflow.',
        requirements: [
          'Choose and justify the i18n architecture (compile-time vs runtime vs hybrid). Address how translations are loaded without impacting initial load time.',
          'Design the number and currency formatting strategy: how product prices, percentages, and dates are displayed correctly per locale using the Intl API',
          'Address RTL support for Arabic markets: CSS strategy (logical properties), component-level changes, and bidirectional text handling in reviews',
          'Design the translation workflow: how developers author translatable strings, how they reach translators, and how translations flow back into the build',
          'Handle dynamic content: user reviews (user-generated, language mixed), product descriptions (CMS-managed, may differ per market), and locale-specific legal text',
        ],
        hints: [
          'For e-commerce with 12 locales: lazy-load translations per route per locale. A product page in Japanese only needs Japanese product-page translations — not all Japanese translations or all product-page locale translations.',
          'Price formatting: ALWAYS use Intl.NumberFormat with style: "currency" and the locale currency code. Never format currencies manually — $1,234.56 (en-US) vs 1.234,56 EUR (de-DE) vs 1,234 yen (ja-JP) vs 1.234,56 R$ (pt-BR).',
          'User reviews are user-generated content (UGC): do not translate them. Detect review language (server-side), set dir="auto" on the review container, and optionally offer "translate" button (machine translation with disclaimer).',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'i18n-at-scale',
        difficulty: 'advanced',
        question: 'You are the frontend architect for a SaaS product launching in 25 languages across 40 countries. The application has 500+ pages with 15,000+ translatable strings. Current challenges: translation files are 2MB+ per locale (loaded eagerly, killing performance), adding new languages takes months, RTL support is broken, and developers frequently ship hardcoded English strings. Design a comprehensive i18n architecture overhaul addressing performance, developer workflow, quality, and scaling to new markets.',
        rubric: [
          { dimension: 'Performance Architecture', criteria: 'Eliminates 2MB eager load. Designs route-based or component-based lazy loading. Addresses cache strategy for translation files. Measures and sets budgets for translation load impact on LCP.' },
          { dimension: 'Developer Workflow', criteria: 'Makes i18n the path of least resistance: extraction tooling, lint rules for hardcoded strings, IDE integration, pseudo-localization in dev mode. Developers cannot accidentally ship untranslated strings.' },
          { dimension: 'Translation Pipeline', criteria: 'Continuous localization: automated extraction, push to TMS, parallel translation, pull back on schedule. Addresses context for translators, review process, and how to handle missing translations gracefully.' },
          { dimension: 'RTL & Complex Formatting', criteria: 'CSS logical properties strategy, bidirectional text handling, RTL testing automation. Correctly uses ICU format for plurals, dates, numbers across diverse locales (Arabic plurals, Japanese counters, etc.).' },
          { dimension: 'Quality & Governance', criteria: 'Pseudo-localization catches issues early. Visual regression for each locale. Missing translation monitoring. Graceful fallback chain. Metrics: translation coverage, time-to-market for new locale.' },
        ],
        referenceSolution: `**Performance Architecture:**

Route-based lazy loading:
- Split translations by route/feature: checkout.json, dashboard.json, settings.json (per locale)
- Load pattern: on route entry, load locale + route translation file (typically 5-30KB each instead of 2MB)
- Cache strategy: translation files content-hashed (translations.checkout.fr.[hash].json), cached with immutable headers
- Preloading: prefetch translation file for the next likely route on idle (based on navigation patterns)
- Fallback chain: requested locale -> base language (fr-CA -> fr) -> English -> translation key ID (never show blank)

Implementation (Next.js App Router + next-intl):
- Locale in URL segment: /fr/checkout, /ar/dashboard
- Translations loaded server-side in layout.tsx — no client-side async wait
- Client-side navigation: prefetch locale chunk via <link rel="prefetch"> on route link hover
- Target: <50ms translation load time (CDN-served, gzipped 5-30KB files)

**Developer Workflow:**

Lint enforcement:
- eslint-plugin-i18n: flags raw string literals in JSX. Auto-fixable: "Submit" -> t("common.submit")
- Pre-commit hook: extraction runs on staged files, warns if new keys have no default message
- TypeScript: generated types from message catalog — t("nonexistent.key") is a compile error

Development mode:
- Pseudo-localization enabled by default in dev: "Submit" renders as "[Sůbmíţ!!]" (accented + padded)
- Makes untranslated strings visually obvious (no accent = missed i18n)
- Length expansion: pseudo-locale adds 30% character padding to surface overflow bugs early

IDE integration:
- VS Code extension: hover translation keys to see all locale values
- Inline completion: autocomplete existing translation keys
- Warning markers on components missing i18n context

**Translation Pipeline (Continuous Localization):**

Flow:
1. Developer merges code with new translation keys (English default messages provided inline)
2. CI runs extraction: new/changed keys pushed to TMS (Phrase/Crowdin) via API
3. Context automation: screenshot bot captures the component in context, attaches to TMS entry
4. Translators work in parallel (typical turnaround: 24-72 hours for priority strings)
5. Webhook from TMS triggers PR with new translations -> auto-merged if CI passes
6. Missing translations: fallback to English with monitoring alert. Never block deployment.

Quality controls:
- Translation review: native speaker review before merge (not just machine translation)
- Character limit validation: TMS enforces max length per key (prevents UI overflow)
- Variable validation: TMS checks that all {variables} in source exist in translation
- Glossary: shared terminology database ensures consistency (e.g., "workspace" always translates the same way)

**RTL Architecture:**

CSS strategy:
- All new CSS uses logical properties exclusively: margin-inline-start, padding-block-end, inset-inline, border-inline
- Migration: codemod converts existing physical properties to logical equivalents (postcss-logical or stylelint-use-logical)
- Flexbox/Grid: direction automatically handled by dir attribute — no code changes needed for flex layouts
- Exceptions: data visualizations, charts (LTR numbers even in RTL contexts)

Component-level:
- Icon direction: icons with directional semantics (arrow-right, reply) have rtl variants loaded conditionally
- Animation direction: slide-in-from-left becomes slide-in-from-inline-start
- Third-party components: audit for RTL compliance, add dir="ltr" wrapper for components that break

Testing:
- Visual regression: run Chromatic/Percy screenshot comparison for every component in both LTR and RTL
- Automated layout validation: check that no element overflows container bounds in RTL mode
- Real-device testing: physical right-to-left reading flow validation with Arabic/Hebrew QA team

**ICU Message Format Usage:**

Pluralization:
- Arabic: 6 plural forms (zero, one, two, few, many, other) — all used in production
- Japanese: no grammatical plural (other only) but counters require different message structure
- Example: "{count, plural, =0 {No results} one {# result} other {# results}} found"

Complex messages:
- Relative dates: use Intl.RelativeTimeFormat where possible; ICU format for complex sentences
- Currency with context: "Total: {total, number, currency}" (Intl.NumberFormat under the hood)
- Ordinals: "Your {position, selectordinal, one {#st} two {#nd} few {#rd} other {#th}} order"

**Quality & Governance:**

Metrics dashboard:
- Translation coverage per locale per route (target: >98% for Tier 1 locales)
- Time-to-market for new locale: from decision to full launch (target: <4 weeks)
- Hardcoded string escape rate: strings reaching production without i18n wrapping (target: 0)
- Translation quality score: post-launch user reports of incorrect translations per locale

Monitoring:
- Client-side logging: log when fallback chain activates (translation key missing for locale)
- Alert: if fallback rate exceeds 5% for any Tier 1 locale, page support team
- Monthly audit: sample 50 screens per locale, human review for quality and context accuracy`,
        keyPoints: [
          'Route-based lazy loading of translations eliminates the multi-MB eager load problem — each page loads only its translations for the current locale',
          'Developer workflow enforcement (lint rules + pseudo-localization) prevents hardcoded strings from reaching production',
          'Continuous localization (automated extraction -> TMS -> automated PR) decouples translation from release cycles',
          'CSS logical properties are the foundation of RTL support — they eliminate the need for separate directional stylesheets',
          'ICU Message Format handles the full complexity of human language (plurals, gender, ordinals) in a translator-friendly format',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Intl API - MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl', type: 'documentation' },
    { title: 'ICU Message Format', url: 'https://unicode-org.github.io/icu/userguide/format_parse/messages/', type: 'documentation' },
    { title: 'next-intl Documentation', url: 'https://next-intl-docs.vercel.app/', type: 'documentation' },
    { title: 'CSS Logical Properties - MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_logical_properties_and_values', type: 'documentation' },
  ],
}
