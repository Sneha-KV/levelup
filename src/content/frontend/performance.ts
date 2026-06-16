import { Topic } from '@/types/domain'

export const performance: Topic = {
  slug: 'performance',
  name: 'Performance & Web Vitals',
  description: 'Master Core Web Vitals, critical rendering path, code splitting, lazy loading, and bundle optimization for production-grade web performance',
  domainSlug: 'frontend',
  category: 'performance',
  difficulty: 'intermediate',
  estimatedMinutes: 35,
  prerequisites: ['html-css-fundamentals', 'javascript-essentials', 'rendering-strategies'],
  relatedTopics: ['rendering-strategies', 'component-architecture', 'state-management'],
  tags: ['performance', 'Core Web Vitals', 'LCP', 'CLS', 'INP', 'code splitting', 'optimization'],
  learn: {
    sections: [
      {
        id: 'core-web-vitals',
        title: 'Core Web Vitals: The Metrics That Matter',
        type: 'text',
        content: {
          body: 'Core Web Vitals are Google\'s standardized metrics for measuring real-user experience. They directly impact SEO rankings and correlate strongly with conversion rates. Understanding what they measure and what influences them is fundamental to frontend performance work.',
          keyPoints: [
            'LCP (Largest Contentful Paint): time until the largest visible element renders. Target: < 2.5s. Affected by server response time, resource load time, render-blocking resources, and client-side rendering.',
            'CLS (Cumulative Layout Shift): total unexpected layout shifts during page lifetime. Target: < 0.1. Caused by images without dimensions, dynamic content injection, web fonts causing FOIT/FOUT, and late-loading ads.',
            'INP (Interaction to Next Paint): latency from user input to next visual update. Target: < 200ms. Affected by long tasks on main thread, heavy JS execution, forced synchronous layouts, and large DOM size.',
            'TTFB (Time to First Byte): server responsiveness. Not a Core Web Vital but foundational — slow TTFB makes good LCP impossible.',
            'These are field metrics (measured on real users via CrUX) not just lab metrics — the 75th percentile of real user experiences determines your score.',
          ],
          realWorld: 'Pinterest reduced LCP from 4.7s to 2.6s and saw a 44% increase in organic search traffic and a 15% increase in sign-ups. Every 100ms of latency improvement corresponded to a measurable conversion gain.',
        },
      },
      {
        id: 'critical-rendering-path',
        title: 'Critical Rendering Path',
        type: 'text',
        content: {
          body: 'The critical rendering path is the sequence of steps the browser takes to convert HTML, CSS, and JS into pixels on screen. Optimizing this path means getting meaningful content visible as fast as possible — before all resources have loaded.',
          keyPoints: [
            'Steps: HTML parse → DOM construction → CSSOM construction → Render tree → Layout → Paint → Composite',
            'Render-blocking resources: CSS in <head> blocks rendering until parsed. JS without async/defer blocks HTML parsing.',
            'Critical CSS: inline the CSS needed for above-the-fold content. Defer the rest via media queries or loadCSS pattern.',
            'Preload critical resources: <link rel="preload"> for fonts, hero images, critical JS. Preconnect to third-party origins.',
            'Font optimization: font-display: swap (prevents invisible text), preload font files, use variable fonts to reduce requests.',
          ],
          realWorld: 'Walmart found that for every 1 second improvement in page load time, conversions increased by 2%. Their critical rendering path optimization focused on inlining critical CSS and deferring all non-essential JS.',
        },
      },
      {
        id: 'code-splitting-strategies',
        title: 'Code Splitting & Bundle Optimization',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Route-based Splitting',
              description: 'Each route/page becomes its own JS chunk. Users only download code for the page they visit.',
              pros: ['Natural split boundaries', 'Automatic with frameworks (Next.js, Remix)', 'Biggest impact for multi-page apps'],
              cons: ['Route transitions may flash/stall while chunk loads', 'Shared code duplicated across chunks without optimization'],
              bestFor: 'Multi-page applications — the default and most impactful starting point',
            },
            {
              name: 'Component-based Splitting (React.lazy)',
              description: 'Heavy components loaded on demand — modals, charts, editors split into separate chunks.',
              pros: ['Fine-grained control', 'Reduces initial bundle significantly', 'Pairs well with Suspense fallbacks'],
              cons: ['Requires identifying heavy components', 'Over-splitting adds HTTP request overhead', 'SSR compatibility needs care'],
              bestFor: 'Pages with heavy optional components — rich text editors, chart libraries, admin panels',
            },
            {
              name: 'Vendor/Library Splitting',
              description: 'Third-party libraries bundled separately from application code. Better cache hit rates since vendor code changes less frequently.',
              pros: ['Vendor chunk is long-term cacheable', 'App code deploys do not invalidate vendor cache', 'Smaller app chunks on redeploy'],
              cons: ['Large vendor chunk still blocks first visit', 'Must balance chunk count vs cache efficiency'],
              bestFor: 'Apps with heavy dependencies (lodash, moment, chart libs) that update less than app code',
            },
            {
              name: 'Tree Shaking + Dead Code Elimination',
              description: 'Bundler statically analyzes imports and removes unused exports. Only works with ES modules (import/export).',
              pros: ['Automatic with modern bundlers', 'No code changes required', 'Significant for large libraries'],
              cons: ['Requires ES module format (not CommonJS)', 'Side effects in modules prevent elimination', 'Dynamic imports opaque to static analysis'],
              bestFor: 'Reducing bloat from utility libraries — import only what you use from lodash-es, date-fns, etc.',
            },
          ],
        },
      },
      {
        id: 'lazy-loading-patterns',
        title: 'Lazy Loading & Resource Prioritization',
        type: 'text',
        content: {
          body: 'Lazy loading defers the loading of non-critical resources until they are needed. Combined with resource prioritization hints, you control exactly what loads when — ensuring critical content appears first while deferring heavy assets.',
          keyPoints: [
            'Images: loading="lazy" for below-fold images, fetchpriority="high" for hero/LCP image. Use srcset for responsive sizing.',
            'Intersection Observer: trigger loading of components/data when they scroll into (or near) the viewport. Buffer with rootMargin for preloading before visible.',
            'Import on interaction: heavy libraries loaded only when user interacts (e.g., load chart library on tab click, load editor on focus).',
            'Priority Hints API: fetchpriority="high|low|auto" on <img>, <script>, <link> to override browser heuristics for resource scheduling.',
            'Prefetch vs preload: preload = needed THIS page (current navigation), prefetch = likely needed NEXT page (future navigation). prefetch is low-priority.',
          ],
          realWorld: 'YouTube lazy-loads video recommendations below the fold using Intersection Observer with a 200px rootMargin. The initial page loads only the video player and metadata — recommendations load as users scroll, saving 500KB+ of images and data on initial load.',
        },
      },
      {
        id: 'performance-monitoring',
        title: 'Measuring & Monitoring Performance',
        type: 'text',
        content: {
          body: 'Performance optimization without measurement is guesswork. A robust performance strategy combines lab testing (controlled, reproducible) with field data (real users, real conditions) and continuous monitoring with regression detection.',
          keyPoints: [
            'Lab tools: Lighthouse, WebPageTest, Chrome DevTools Performance tab. Controlled, reproducible, but not real-world conditions.',
            'Field data (RUM): web-vitals library, CrUX (Chrome User Experience Report), SpeedCurve, Datadog RUM. Measures real users on real devices/networks.',
            'Performance budgets: set thresholds (bundle < 200KB, LCP < 2.5s) and fail CI if exceeded. Tools: bundlesize, Lighthouse CI, size-limit.',
            'Attribution: web-vitals attribution build identifies WHAT caused poor metrics (which element for LCP, which shift for CLS, which interaction for INP).',
            'Continuous monitoring: track p75 of Core Web Vitals over time. Alert on regressions. Compare metrics before/after deploys.',
          ],
          realWorld: 'Shopify runs Lighthouse CI on every PR with performance budgets. If a change increases bundle size by >5KB or regresses LCP, the PR is blocked until addressed. Their RUM dashboard tracks p75 vitals per-page-type across all merchant stores.',
        },
      },
    ],
  },
  visualize: {
    type: 'performance-viz',
    description: 'Visualize the browser rendering timeline, resource waterfall, and impact of optimizations on Core Web Vitals',
    controls: [
      {
        id: 'optimization',
        type: 'select',
        label: 'Optimization Applied',
        options: ['none', 'code-splitting', 'lazy-loading', 'critical-css', 'all-optimizations'],
        defaultValue: 'none',
      },
      {
        id: 'network',
        type: 'select',
        label: 'Network Condition',
        options: ['slow-3g', 'fast-3g', '4g', 'wifi'],
        defaultValue: '4g',
      },
      {
        id: 'device',
        type: 'select',
        label: 'Device',
        options: ['low-end-mobile', 'mid-range-mobile', 'desktop'],
        defaultValue: 'mid-range-mobile',
      },
    ],
    scenarios: [
      {
        name: 'Unoptimized Product Page',
        description: 'Large bundle, render-blocking CSS/JS, unoptimized images — see the waterfall bottlenecks',
        config: { optimization: 'none', network: 'fast-3g', device: 'mid-range-mobile' },
      },
      {
        name: 'Code Splitting Impact',
        description: 'Route-based splitting reduces initial JS by 60% — watch LCP and TTI improve',
        config: { optimization: 'code-splitting', network: '4g', device: 'mid-range-mobile' },
      },
      {
        name: 'Fully Optimized',
        description: 'All optimizations applied — critical CSS inlined, images lazy-loaded, code split, fonts preloaded',
        config: { optimization: 'all-optimizations', network: '4g', device: 'mid-range-mobile' },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'optimize-product-page',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'You are given a slow-loading e-commerce product page. Current metrics: LCP 5.2s, CLS 0.35, INP 450ms. The page includes: a hero product image (2MB unoptimized), a product description, price, 20 thumbnail images in a carousel, a reviews section with 50 reviews rendered, a recommendation widget (loads 3rd party script), and a sticky add-to-cart bar. Design a performance optimization plan to bring all Core Web Vitals to "good" thresholds (LCP < 2.5s, CLS < 0.1, INP < 200ms).',
        requirements: [
          'Identify the likely LCP element and provide a specific optimization plan to reduce LCP below 2.5s',
          'Identify all probable CLS sources and provide fixes with explicit dimensions/containment strategies',
          'Diagnose the INP issue and propose main-thread optimization strategies (task splitting, workers, etc.)',
          'Design a resource loading priority plan — what loads immediately, what is deferred, what is lazy',
          'Include a measurement plan: how you verify improvements and prevent regressions in CI/CD',
        ],
        hints: [
          'The LCP element is almost certainly the hero product image. Optimize: serve modern formats (WebP/AVIF), responsive srcset, fetchpriority="high", preload the image, and ensure no render-blocking resources delay it.',
          'CLS sources: hero image without width/height, carousel thumbnails loading and shifting layout, web font swap causing text reflow, sticky bar appearing late and pushing content. Fix each with explicit dimensions, aspect-ratio CSS, font-display: optional, and CSS containment.',
          'INP of 450ms suggests long tasks blocking the main thread. Likely culprits: rendering 50 reviews at once (virtualize or paginate), 3rd-party recommendation script running synchronously (defer/lazy load), and event handlers doing heavy computation (debounce, move to worker).',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'dashboard-performance',
        difficulty: 'advanced',
        question: 'You are the frontend performance lead for a real-time analytics dashboard used by enterprise customers. The dashboard displays: 12 chart widgets with live-updating data (WebSocket, 1-second intervals), a data table with 10,000 rows (sortable, filterable), a navigation sidebar with nested drill-downs, and global filters that update all widgets simultaneously. Users report: initial load takes 8 seconds, interactions feel sluggish (especially filtering), and the page becomes unresponsive after 30 minutes of use. Design a comprehensive performance strategy covering initial load, runtime performance, and memory management. Include specific technical solutions, not just general principles.',
        rubric: [
          { dimension: 'Initial load optimization', criteria: 'Addresses bundle size (code-split chart libraries), progressive loading (skeleton → data), and resource prioritization. Achieves meaningful paint within 2-3 seconds.' },
          { dimension: 'Runtime rendering performance', criteria: 'Solves live-update re-render storms — batching, virtualization for 10K rows, requestAnimationFrame scheduling, avoiding layout thrashing from chart redraws.' },
          { dimension: 'Main thread management', criteria: 'Moves heavy computation off main thread — Web Workers for data transformation/filtering, time-slicing for large renders, priority scheduling.' },
          { dimension: 'Memory management', criteria: 'Diagnoses the 30-min degradation (memory leak). Addresses: unbounded data arrays, detached DOM nodes from chart re-renders, event listener cleanup, garbage collection pressure.' },
          { dimension: 'Measurement & guardrails', criteria: 'Specific monitoring: long task API, memory heap snapshots over time, performance observer for INP, budgets and alerting for regressions.' },
        ],
        referenceSolution: `**Initial Load Strategy:**
- Code-split each chart widget — only the visible viewport charts load immediately
- Chart library (D3/Recharts) loaded once as shared vendor chunk, individual chart types split
- Skeleton UI rendered server-side (or from SSG shell): layout visible in <1s
- Data fetching waterfall eliminated: parallel fetch all widget data in a single batched API call
- Progressive enhancement: static snapshot image of charts as placeholder until JS hydrates
- Critical path: HTML shell → critical CSS (inlined) → chart framework → visible widget data → render
- Below-fold widgets: Intersection Observer triggers load when scrolled into view
- Target: First Meaningful Paint <2s, fully interactive <4s

**Runtime Rendering Performance:**
- WebSocket updates batched using requestAnimationFrame — max 1 render per frame (60fps)
- Chart updates: diff incoming data vs previous, only re-render changed data points (not full redraw)
- React.memo + useMemo on chart components — prevent cascade re-renders when one widget updates
- Data table: virtualized rendering (TanStack Virtual) — only 50 visible rows rendered in DOM regardless of dataset size
- Global filter update strategy:
  1. Debounce filter input (150ms)
  2. Web Worker computes filtered dataset
  3. Results streamed back, charts update progressively (not all at once)
  4. Use startTransition (React) to mark filter updates as non-urgent — keep UI responsive during computation

**Main Thread Management:**
- Dedicated Web Worker for data transformation:
  - Receives raw WebSocket data
  - Computes aggregations, filters, sorts
  - Sends only the delta (changed rows/points) to main thread
  - Handles 10K row sort/filter in <50ms without blocking UI
- Time-slicing for initial render: render charts in batches of 4 using scheduler (React concurrent features or manual requestIdleCallback)
- Long tasks broken up: if a single filter operation takes >50ms, yield to browser between chunks
- requestAnimationFrame for visual updates — never force layout in a loop

**Memory Management (30-min degradation fix):**
- Root cause: unbounded WebSocket data arrays — 1 update/sec × 12 widgets × 30 min = 21,600 data points retained
- Fix: ring buffer for each widget — keep last N minutes of data, evict oldest
- Chart library cleanup: on widget unmount or data refresh, explicitly destroy chart instance (D3 selections, canvas contexts)
- Detached DOM audit: WeakRef for cached DOM nodes, periodic check for detached nodes
- Event listener cleanup: AbortController for all WebSocket listeners, cleanup in useEffect return
- Object pooling for frequently created/destroyed data point objects
- Monitoring: PerformanceObserver for longtask, periodic performance.memory checks, alert if heap grows >200MB

**Measurement & Guardrails:**
- PerformanceObserver tracks long tasks — alert if >100ms task frequency increases
- Custom INP tracking: measure time from filter interaction → visual update complete
- Memory regression tests: Playwright script runs dashboard for 30 min, asserts heap <150MB
- Bundle budget in CI: chart library chunks <100KB gzipped each, total initial JS <300KB
- Real User Monitoring: track p75 of widget-interaction-to-render-complete, alert on regression >50ms
- Performance dashboard: graphs of heap size, long task count, INP p75 over deployment timeline`,
        keyPoints: [
          'Real-time dashboards need render batching (requestAnimationFrame) to prevent update storms from overwhelming the main thread',
          'Virtualization is mandatory for large datasets — rendering 10K DOM nodes destroys performance; render only the visible viewport',
          'Web Workers should handle data transformation/filtering so the main thread stays free for rendering and user interaction',
          'Memory leaks from unbounded arrays and un-cleaned DOM/listeners cause the 30-minute degradation — implement ring buffers and explicit cleanup',
          'Performance budgets in CI (bundle size, long task thresholds, heap limits) prevent regressions before they reach production',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Web Vitals - web.dev', url: 'https://web.dev/articles/vitals', type: 'documentation' },
    { title: 'Performance Budgets 101 - web.dev', url: 'https://web.dev/articles/performance-budgets-101', type: 'article' },
    { title: 'Chrome DevTools Performance Panel', url: 'https://developer.chrome.com/docs/devtools/performance', type: 'documentation' },
  ],
}
