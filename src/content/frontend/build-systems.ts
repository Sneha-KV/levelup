import { Topic } from '@/types/domain'

export const buildSystems: Topic = {
  slug: 'build-systems',
  name: 'Build Systems & Bundling',
  description: 'Understand Webpack, Vite, Turbopack, and esbuild — code splitting, tree shaking, HMR, bundle analysis, and optimization strategies for production builds',
  domainSlug: 'frontend',
  category: 'tooling',
  difficulty: 'intermediate',
  estimatedMinutes: 35,
  prerequisites: ['performance', 'component-architecture'],
  relatedTopics: ['micro-frontends', 'design-systems', 'data-fetching'],
  tags: ['webpack', 'vite', 'esbuild', 'turbopack', 'code-splitting', 'tree-shaking', 'HMR', 'bundling'],
  learn: {
    sections: [
      {
        id: 'bundler-landscape',
        title: 'The Modern Bundler Landscape',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Webpack',
              description: 'The original module bundler. Extremely configurable with a vast plugin ecosystem. Handles JS, CSS, images, fonts — everything is a module. Webpack 5 introduced Module Federation, persistent caching, and improved tree shaking.',
              pros: ['Most mature ecosystem — plugin for everything', 'Module Federation for micro-frontends', 'Handles complex scenarios (multi-entry, dynamic imports, loaders)'],
              cons: ['Slow development builds (full bundle on change)', 'Complex configuration', 'Large dependency tree'],
              bestFor: 'Large enterprise applications with complex requirements, micro-frontends (Module Federation), and teams with existing Webpack investment',
            },
            {
              name: 'Vite',
              description: 'Uses native ES modules in development (no bundling needed) and Rollup for production builds. Dev server starts instantly regardless of app size because modules are loaded on-demand by the browser.',
              pros: ['Instant dev server start (no bundling in dev)', 'Fast HMR (updates only changed module)', 'Simple configuration (sensible defaults)', 'Rollup-based production build is well-optimized'],
              cons: ['Dev/prod discrepancy (different systems)', 'Rollup production builds slower than esbuild', 'Fewer plugins than Webpack (growing rapidly)'],
              bestFor: 'New projects, framework-based apps (React, Vue, Svelte), teams that value DX and fast iteration',
            },
            {
              name: 'Turbopack',
              description: 'Webpack successor built in Rust by the Webpack creator (Tobias Koppers) at Vercel. Designed for incremental computation — only recomputes what changed. Integrated into Next.js.',
              pros: ['700x faster than Webpack for large apps (incremental + Rust)', 'Drop-in Webpack compatibility (gradually)', 'Native Next.js integration'],
              cons: ['Early stage (not yet fully stable for production)', 'Next.js-centric (less standalone usage)', 'Limited plugin ecosystem currently'],
              bestFor: 'Next.js applications seeking maximum development speed. Will likely become the default for the Next.js ecosystem.',
            },
            {
              name: 'esbuild',
              description: 'Extremely fast bundler written in Go. Handles TypeScript and JSX natively. Used internally by Vite for development transforms. Limited plugin API by design.',
              pros: ['10-100x faster than Webpack/Rollup for builds', 'Built-in TypeScript/JSX support', 'Minimal configuration'],
              cons: ['Limited code splitting support', 'No HMR (designed as a build tool, not dev server)', 'Intentionally limited plugin API'],
              bestFor: 'Library bundling, CI builds where speed matters, and as a transform layer inside other tools (Vite uses it for dev)',
            },
          ],
        },
      },
      {
        id: 'code-splitting',
        title: 'Code Splitting Strategies',
        type: 'text',
        content: {
          body: 'Code splitting breaks your application into smaller chunks loaded on demand. Instead of downloading the entire app upfront, users only download the code needed for the current view — reducing initial load time dramatically for large applications.',
          keyPoints: [
            'Route-based splitting: each route is a separate chunk. When the user navigates, the route chunk is loaded. This is the highest-impact, lowest-effort split. Implemented via React.lazy() + dynamic import().',
            'Component-based splitting: heavy components (charts, editors, maps) loaded only when visible. Use Intersection Observer or user interaction as trigger.',
            'Vendor splitting: separate vendor libraries (React, lodash) into a chunk with long cache lifetime. App code changes often; vendors change rarely — separate caching strategies.',
            'Dynamic imports: import("./module") returns a Promise. Webpack/Vite create a separate chunk automatically. Name chunks with magic comments: import(/* webpackChunkName: "editor" */ "./Editor").',
            'Prefetching: <link rel="prefetch" href="chunk.js"> loads chunks during idle time. Prefetch likely next routes. Vite generates prefetch hints automatically for dynamic imports.',
          ],
          realWorld: 'Next.js automatically code-splits per page. Spotify Web Player splits the main player, playlist view, and search into separate chunks — the initial load is just the shell + current view. Facebook splits by route and lazy-loads heavy components (comment editor, reactions picker).',
        },
      },
      {
        id: 'tree-shaking',
        title: 'Tree Shaking & Dead Code Elimination',
        type: 'text',
        content: {
          body: 'Tree shaking eliminates unused exports from the final bundle. If you import { Button } from a library with 100 components, only Button (and its dependencies) should end up in the bundle. This requires ES module syntax and careful authoring.',
          keyPoints: [
            'ES modules required: tree shaking works with import/export (statically analyzable). CommonJS require() cannot be tree-shaken because dependencies are determined at runtime.',
            'sideEffects field: package.json "sideEffects": false tells the bundler that unused imports can be safely removed (no global side effects). Without this, bundlers keep all imports as a precaution.',
            'Barrel file problem: index.ts that re-exports everything (export * from "./Button") can prevent tree shaking if the bundler cannot trace through the re-export chain. Prefer direct imports.',
            'Bundler support: Webpack (good, respects sideEffects), Rollup/Vite (excellent, aggressive tree shaking), esbuild (good but less aggressive on cross-module analysis).',
            'Verification: use webpack-bundle-analyzer or vite-plugin-visualizer to inspect the final bundle. If unused code appears, investigate barrel files, CommonJS deps, or missing sideEffects declarations.',
          ],
          realWorld: 'Lodash ships as both lodash (CommonJS, not tree-shakable — importing one function pulls the whole library) and lodash-es (ES modules, tree-shakable). MUI provides per-component entry points (@mui/material/Button) to guarantee tree shaking works.',
        },
      },
      {
        id: 'hmr',
        title: 'Hot Module Replacement (HMR)',
        type: 'text',
        content: {
          body: 'HMR updates modules in the browser without a full page reload, preserving application state. This dramatically improves the development feedback loop — change a CSS color and see it instantly; change a component and it updates while keeping form inputs filled.',
          keyPoints: [
            'How it works: file changes detected -> bundler recompiles ONLY the changed module -> WebSocket notifies browser -> runtime replaces the old module with the new one without reloading.',
            'React Fast Refresh: React-specific HMR that preserves component state. Only re-renders components whose code changed. Handles hooks correctly (resets state only when hooks change).',
            'CSS HMR: CSS changes are applied instantly without any state loss (style sheets are swapped). This works in Webpack (style-loader), Vite, and most modern setups.',
            'Vite HMR advantage: because Vite serves individual ES modules to the browser, HMR only needs to invalidate and refetch the single changed file — not rebuild a bundle. Updates in <50ms regardless of app size.',
            'HMR boundaries: when a module update cannot be applied (e.g., exported value used in many places), the update "bubbles up" to the nearest HMR boundary. If it reaches the root, a full reload occurs.',
          ],
          realWorld: 'Vite achieves <50ms HMR for any file change regardless of project size. Webpack achieves 200ms-2s depending on project size and configuration. Next.js uses Turbopack (Rust-based) to achieve near-instant HMR in development.',
        },
      },
      {
        id: 'production-optimization',
        title: 'Production Build Optimization',
        type: 'text',
        content: {
          body: 'Production builds differ fundamentally from development builds. They prioritize output size, loading performance, and caching — while development prioritizes build speed and debugging experience.',
          keyPoints: [
            'Minification: remove whitespace, shorten variable names, dead code elimination. Terser (JS), cssnano (CSS), swc/esbuild minify (faster alternatives to Terser).',
            'Compression: gzip (universal support) and Brotli (20-30% smaller, modern browsers). Configure at build time (pre-compressed files) or server time (on-the-fly).',
            'Content hashing: filename includes hash of content (main.a1b2c3.js). Enables aggressive caching (Cache-Control: max-age=31536000) — when content changes, hash changes, cache busts.',
            'Bundle analysis: webpack-bundle-analyzer and vite-plugin-visualizer generate treemaps showing what is in your bundle. Identify unexpectedly large dependencies (moment.js locale files, full lodash).',
            'Performance budgets: set size limits per chunk in CI (e.g., entry chunk <200KB, route chunks <100KB). Fail the build if exceeded. Prevents gradual bundle bloat.',
          ],
          realWorld: 'Vercel enforces bundle size limits on their dashboard — any PR that increases the JavaScript bundle triggers a warning with the exact size impact. Shopify uses performance budgets in CI: if a chunk exceeds 150KB compressed, the build fails.',
        },
      },
    ],
  },
  visualize: {
    type: 'bundle-diagram',
    description: 'Visualize the bundling process: module graph, chunk splitting, tree shaking, and final output',
    controls: [
      {
        id: 'bundler',
        type: 'select',
        label: 'Bundler',
        options: ['webpack', 'vite', 'esbuild', 'turbopack'],
        defaultValue: 'vite',
      },
      {
        id: 'optimization',
        type: 'select',
        label: 'Optimization Focus',
        options: ['code-splitting', 'tree-shaking', 'hmr-flow', 'full-pipeline'],
        defaultValue: 'code-splitting',
      },
      {
        id: 'app-size',
        type: 'slider',
        label: 'App Size (modules)',
        min: 10,
        max: 500,
        defaultValue: 100,
      },
      {
        id: 'show-sizes',
        type: 'toggle',
        label: 'Show chunk sizes',
        defaultValue: true,
      },
    ],
    scenarios: [
      {
        name: 'Route-Based Code Splitting',
        description: 'See how dynamic imports create separate chunks per route',
        config: { bundler: 'vite', optimization: 'code-splitting', appSize: 100, showSizes: true },
      },
      {
        name: 'Tree Shaking Visualization',
        description: 'Compare bundle size with and without tree shaking enabled',
        config: { bundler: 'webpack', optimization: 'tree-shaking', appSize: 50, showSizes: true },
      },
      {
        name: 'Vite HMR Flow',
        description: 'Trace how a file change propagates through the module graph to the browser',
        config: { bundler: 'vite', optimization: 'hmr-flow', appSize: 100, showSizes: false },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'build-optimization',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'You are optimizing the build pipeline for a large React SPA. Current state: Webpack 4 with a single 2.5MB bundle, 45-second production builds, 8-second HMR updates, and no code splitting. Users report slow initial loads (5s+ on 4G). Design a comprehensive build optimization plan.',
        requirements: [
          'Design a code splitting strategy: identify what to split (routes, vendors, heavy components) and the expected impact on initial load time',
          'Evaluate bundler migration: should the team migrate from Webpack 4 to Webpack 5, Vite, or another tool? Justify with trade-offs and migration effort.',
          'Implement tree shaking improvements: identify common tree shaking blockers and how to fix them (barrel files, CommonJS deps, missing sideEffects)',
          'Design a caching strategy: content hashing, chunk naming, long-term caching headers, and how vendor chunks maximize cache hits across deploys',
          'Set up monitoring: bundle analysis in CI, performance budgets, and alerts when bundle size regresses',
        ],
        hints: [
          'A 2.5MB single bundle means no code splitting at all. Route-based splitting alone (React.lazy for each route) typically reduces initial load by 60-80% since most apps have 5-15 routes.',
          'Webpack 4 -> 5 migration is lower risk than Webpack -> Vite for an existing app. Webpack 5 adds persistent caching (10x faster rebuilds), improved tree shaking, and Module Federation. Vite migration is bigger but gives better DX long-term.',
          'Common tree shaking killers: importing from barrel index files (import { x } from "utils/index"), using CommonJS libraries (moment, lodash), and components with side effects in module scope (global CSS imports, event listeners).',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'monorepo-build-system',
        difficulty: 'advanced',
        question: 'You are designing the build system for a frontend monorepo containing: a main customer-facing app (Next.js), an admin dashboard (Vite + React), a shared component library, a utility package, and 3 micro-frontend remotes. Requirements: development builds must start in <5 seconds, production builds in <2 minutes, HMR in <100ms, and the CI pipeline must only rebuild packages affected by the change. Design the complete build architecture.',
        rubric: [
          { dimension: 'Build Tool Selection', criteria: 'Chooses appropriate tools for each package type (Next.js constraints, Vite for dashboard, library bundling tool). Justifies choices based on requirements and constraints. Addresses interop between different build systems.' },
          { dimension: 'Incremental & Affected-Only Builds', criteria: 'Uses Turborepo/Nx or similar for task orchestration and caching. Only rebuilds affected packages on change. Remote caching for CI. Explains dependency graph analysis for change detection.' },
          { dimension: 'Module Federation Integration', criteria: 'Designs Module Federation setup for micro-frontends. Shared dependencies, version negotiation, dev server composition. Explains how local development works when editing both host and remote.' },
          { dimension: 'Caching Strategy', criteria: 'Multi-layer caching: filesystem cache, remote CI cache, browser caching with content hashing. Explains cache invalidation and how builds stay fast despite monorepo size.' },
          { dimension: 'Developer Experience', criteria: 'Fast dev server start (<5s), instant HMR, watch mode across packages, clear error messages. Explains how developers work on multiple packages simultaneously without friction.' },
        ],
        referenceSolution: `**Build Tool Selection:**

- Main app (Next.js): Next.js built-in (Turbopack in dev, Webpack/SWC in production). Cannot easily swap — Next.js controls its own build.
- Admin dashboard (Vite + React): Vite for development (instant start, fast HMR), Rollup for production builds.
- Shared component library: tsup (esbuild-based, fast, outputs ESM + CJS + types). Built once, consumed by all apps.
- Utility package: tsup with ESM output only. Tree-shakable by consumers.
- Micro-frontend remotes: Webpack 5 with Module Federation plugin (production) + dev server for standalone development.

**Monorepo Orchestration (Turborepo):**

turbo.json:
{
  "pipeline": {
    "build": { "dependsOn": ["^build"], "outputs": ["dist/**", ".next/**"] },
    "dev": { "cache": false, "persistent": true },
    "test": { "dependsOn": ["build"] },
    "lint": {}
  }
}

- Turborepo task graph: build tasks respect package dependency order (library builds before apps that import it)
- Affected-only: turbo run build --filter=...[HEAD^1] — only rebuilds packages changed since last commit
- Remote caching: Vercel Remote Cache or self-hosted (S3 + CloudFront). CI shares cache with local dev — if CI already built, local gets cache hit.

**Module Federation Setup:**

- Host (main app): consumes remotes at runtime via ModuleFederationPlugin
  - shared: { react: { singleton: true }, 'react-dom': { singleton: true }, '@company/design-system': { singleton: true } }
- Remotes: each exposes specific entry points (./App, ./Widget)
- Dev workflow: run host + one remote locally; other remotes served from staging CDN
  - Override mechanism: devServer.headers allows localhost remote to override staging remote for active development
- Fallback: if a remote fails to load, ErrorBoundary renders a skeleton UI with retry button

**Caching Architecture:**

Layer 1 - Filesystem (local):
- Turborepo caches build outputs in .turbo/ per task hash
- Next.js persistent cache (.next/cache) for Turbopack incremental builds
- Vite pre-bundles dependencies (node_modules/.vite) — only re-bundles when deps change

Layer 2 - Remote (CI <-> local):
- Turborepo Remote Cache: same task with same inputs = cache hit (regardless of machine)
- CI outputs cached artifacts to S3; local dev pulls cache hits for unchanged packages
- Cache key: hash of source files + dependencies + build config

Layer 3 - Browser:
- Content-hashed filenames: main.[hash].js (immutable caching)
- Vendor chunk: react + react-dom + design-system (changes rarely, long cache TTL)
- Runtime chunk: Webpack runtime manifest (small, changes on each deploy)

**Developer Experience:**

Dev server startup (<5s):
- Vite dashboard: instant (serves ESM modules directly, no bundling)
- Next.js main app: <5s with Turbopack (incremental, only compiles visited routes)
- Library in watch mode: tsup --watch (rebuilds in <200ms on change)

HMR (<100ms):
- Vite: native ESM HMR (only refetch changed module). Consistently <50ms.
- Next.js + Turbopack: Rust-based, incremental. <100ms for component changes.
- Cross-package HMR: library change triggers rebuild (tsup watch, <200ms) -> consuming app detects change -> HMR applies (additional 50ms). Total: <300ms.

Multi-package development:
- pnpm workspaces: packages reference each other via workspace:* protocol
- TypeScript project references: IDE understands cross-package types without building
- VS Code multi-root workspace: one window, all packages, go-to-definition works across boundaries

**CI Pipeline:**

1. Change detection: determine affected packages (Turborepo --filter)
2. Parallel lint/typecheck: all packages in parallel (no dependencies between these tasks)
3. Build (affected only): topological order, remote cache hits for unchanged packages
4. Test (affected only): unit + integration tests for changed packages
5. Bundle analysis: compare chunk sizes against budgets and previous commit
6. Deploy previews: deploy affected apps to preview URLs for PR review

Total CI time target: <2 minutes (with remote caching warming after first run)`,
        keyPoints: [
          'Monorepo build orchestration (Turborepo/Nx) with remote caching is essential for keeping builds fast as the codebase grows',
          'Different packages deserve different build tools — Next.js controls its own build, Vite excels for SPAs, tsup/esbuild for libraries',
          'Module Federation enables micro-frontend composition but requires careful shared dependency management and graceful fallback handling',
          'Multi-layer caching (filesystem, remote, browser) is the key to sub-second development feedback and sub-2-minute CI builds',
          'Affected-only builds (change detection via dependency graph) prevent linear CI time growth as the monorepo adds packages',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Vite Documentation', url: 'https://vitejs.dev/guide/', type: 'documentation' },
    { title: 'Webpack Documentation', url: 'https://webpack.js.org/concepts/', type: 'documentation' },
    { title: 'Turborepo Documentation', url: 'https://turbo.build/repo/docs', type: 'documentation' },
    { title: 'esbuild - An Extremely Fast Bundler', url: 'https://esbuild.github.io/', type: 'documentation' },
  ],
}
