import { Topic } from '@/types/domain'

export const renderingStrategies: Topic = {
  slug: 'rendering-strategies',
  name: 'Rendering Strategies',
  description: 'Understand CSR, SSR, SSG, ISR, streaming SSR, and partial hydration to choose the right rendering approach for any application',
  domainSlug: 'frontend',
  category: 'rendering',
  difficulty: 'intermediate',
  estimatedMinutes: 35,
  prerequisites: ['html-css-fundamentals', 'javascript-essentials'],
  relatedTopics: ['performance', 'component-architecture', 'state-management'],
  tags: ['rendering', 'SSR', 'SSG', 'hydration', 'Next.js', 'performance'],
  learn: {
    sections: [
      {
        id: 'rendering-overview',
        title: 'The Rendering Spectrum',
        type: 'text',
        content: {
          body: 'Rendering strategy determines when and where your HTML is generated. The choice impacts Time to First Byte (TTFB), First Contentful Paint (FCP), Time to Interactive (TTI), and SEO. Modern frameworks let you mix strategies per route or even per component.',
          keyPoints: [
            'Client-Side Rendering (CSR): browser downloads a minimal HTML shell, then JS builds the DOM',
            'Server-Side Rendering (SSR): server generates full HTML per request, sent to the client',
            'Static Site Generation (SSG): HTML is pre-built at build time, served from CDN',
            'Incremental Static Regeneration (ISR): static pages re-generated in the background after a configured interval',
            'Streaming SSR: server sends HTML in chunks as data resolves, reducing TTFB',
          ],
          realWorld: 'Next.js pioneered per-route rendering strategies. Vercel.com uses SSG for marketing pages, SSR for the dashboard, and streaming for data-heavy views — all in one app.',
        },
      },
      {
        id: 'csr-vs-ssr',
        title: 'CSR vs SSR Trade-offs',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Client-Side Rendering (CSR)',
              description: 'The server sends a nearly empty HTML file with a JS bundle. React/Vue hydrates in the browser and builds the UI.',
              pros: ['Rich interactivity after load', 'Lower server cost (static hosting)', 'Smooth SPA transitions'],
              cons: ['Blank screen until JS loads/executes', 'Poor SEO without workarounds', 'Large JS bundles hurt mobile users'],
              bestFor: 'Authenticated dashboards, internal tools, highly interactive apps where SEO is irrelevant',
            },
            {
              name: 'Server-Side Rendering (SSR)',
              description: 'The server executes component code on every request, generating full HTML. The client then hydrates to attach event listeners.',
              pros: ['Fast FCP (content visible before JS executes)', 'SEO-friendly by default', 'Data-fetching happens on fast server networks'],
              cons: ['Higher TTFB (server must render each request)', 'Full hydration still required for interactivity', 'Server compute cost scales with traffic'],
              bestFor: 'Dynamic, personalized content that needs SEO — product pages, news articles, social feeds',
            },
            {
              name: 'Static Site Generation (SSG)',
              description: 'Pages are rendered to HTML at build time. The static files are deployed to a CDN for instant delivery.',
              pros: ['Fastest TTFB (CDN-served)', 'Zero server runtime cost', 'Inherently secure (no server-side execution)'],
              cons: ['Stale content until next build', 'Build times grow with page count', 'Cannot show user-specific content without client fetch'],
              bestFor: 'Marketing sites, documentation, blogs — content that changes infrequently',
            },
            {
              name: 'Incremental Static Regeneration (ISR)',
              description: 'Serves stale static page immediately, triggers a background re-generation after a revalidation interval.',
              pros: ['CDN speed with near-real-time freshness', 'No full rebuilds for large sites', 'Graceful fallback for new pages'],
              cons: ['First visitor after interval gets stale content', 'Cache invalidation complexity', 'Framework-specific (primarily Next.js)'],
              bestFor: 'Large content sites (e-commerce catalogs, news) needing SSG speed with reasonable freshness',
            },
          ],
        },
      },
      {
        id: 'streaming-and-partial-hydration',
        title: 'Streaming SSR & Partial Hydration',
        type: 'text',
        content: {
          body: 'Streaming SSR sends HTML progressively as data resolves — users see content immediately while slower parts load. Partial hydration (also called selective or islands hydration) only ships JS for interactive components, leaving static content as plain HTML.',
          keyPoints: [
            'Streaming uses HTTP chunked transfer encoding or ReadableStream to flush HTML in pieces',
            'React 18 Suspense boundaries define streaming chunk boundaries — each resolves independently',
            'Partial hydration (Astro islands, Qwik resumability) avoids hydrating static content entirely',
            'Progressive hydration delays hydrating off-screen or low-priority components until needed',
            'Combined: stream the shell + static content first, hydrate only interactive islands — best of both worlds',
          ],
          realWorld: 'Remix and Next.js App Router use React Suspense streaming by default. Astro renders zero JS unless a component opts in with client:load or client:visible directives.',
        },
      },
      {
        id: 'framework-approaches',
        title: 'Framework Implementations',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Next.js (App Router)',
              description: 'React Server Components by default. Server components never ship JS to the client. Client components opt in with "use client" directive.',
              pros: ['Automatic code splitting', 'Streaming built-in via Suspense', 'Supports SSG, SSR, ISR per route'],
              cons: ['Learning curve for Server vs Client component boundary', 'Vendor lock-in to Vercel for optimal ISR/edge'],
              bestFor: 'Full-stack React apps needing flexibility across rendering strategies',
            },
            {
              name: 'Remix',
              description: 'Nested routes with loaders/actions. Always SSR, uses progressive enhancement. No static generation built-in.',
              pros: ['Excellent progressive enhancement', 'Nested data loading eliminates waterfalls', 'Works without JS'],
              cons: ['No built-in SSG/ISR', 'Always requires a server runtime', 'Smaller ecosystem than Next.js'],
              bestFor: 'Apps prioritizing progressive enhancement and nested layouts with parallel data loading',
            },
            {
              name: 'Astro',
              description: 'Static-first with islands architecture. Ships zero JS by default. Bring your own framework (React, Vue, Svelte) for interactive islands.',
              pros: ['Near-zero JS by default', 'Framework-agnostic islands', 'Excellent for content sites'],
              cons: ['Not ideal for highly interactive SPAs', 'Islands communicate via events/stores, not props', 'Younger ecosystem'],
              bestFor: 'Content-heavy sites (blogs, docs, marketing) where most content is static',
            },
          ],
        },
      },
      {
        id: 'choosing-a-strategy',
        title: 'Decision Framework',
        type: 'text',
        content: {
          body: 'Choosing a rendering strategy is not binary — modern apps combine multiple strategies. The decision depends on content dynamism, personalization needs, SEO requirements, and interactivity level.',
          keyPoints: [
            'Ask: Does the content change per user? Per request? Per hour? Rarely? Never?',
            'SEO-critical public pages: SSG or SSR (search engines need HTML)',
            'Personalized pages behind auth: CSR or SSR with streaming (SEO irrelevant)',
            'High-traffic, semi-dynamic: ISR (stale-while-revalidate semantics)',
            'Mixed: use SSG for shell/layout, stream dynamic content, hydrate only interactive islands',
          ],
          realWorld: 'Shopify Hydrogen uses streaming SSR for product pages (personalized pricing/inventory) and SSG for static marketing pages — both in the same Remix-based app.',
        },
      },
    ],
  },
  visualize: {
    type: 'rendering-viz',
    description: 'Visualize the timeline of different rendering strategies — see when HTML, CSS, JS, and data load relative to user-visible content',
    controls: [
      {
        id: 'strategy',
        type: 'select',
        label: 'Rendering Strategy',
        options: ['csr', 'ssr', 'ssg', 'isr', 'streaming-ssr'],
        defaultValue: 'ssr',
      },
      {
        id: 'network-speed',
        type: 'select',
        label: 'Network Speed',
        options: ['fast-3g', '4g', 'wifi'],
        defaultValue: '4g',
      },
      {
        id: 'page-complexity',
        type: 'slider',
        label: 'Page Complexity',
        min: 1,
        max: 5,
        defaultValue: 3,
      },
      {
        id: 'show-hydration',
        type: 'toggle',
        label: 'Show hydration phase',
        defaultValue: true,
      },
    ],
    scenarios: [
      {
        name: 'E-commerce Product Page',
        description: 'Dynamic pricing + inventory, SEO-critical — compare SSR vs ISR vs streaming',
        config: { strategy: 'streaming-ssr', networkSpeed: '4g', pageComplexity: 4, showHydration: true },
      },
      {
        name: 'Marketing Landing Page',
        description: 'Static content, maximum speed — SSG shines',
        config: { strategy: 'ssg', networkSpeed: '4g', pageComplexity: 2, showHydration: false },
      },
      {
        name: 'Dashboard on Slow Network',
        description: 'CSR on 3G — demonstrates the blank-screen problem',
        config: { strategy: 'csr', networkSpeed: 'fast-3g', pageComplexity: 5, showHydration: true },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'ecommerce-rendering',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'Design the rendering architecture for a large e-commerce site (think Amazon scale). The site has: a homepage with personalized recommendations, category pages with filters, product detail pages (SEO-critical), a shopping cart, and a checkout flow. Choose the optimal rendering strategy for each page type and justify your decisions.',
        requirements: [
          'Assign a rendering strategy (CSR, SSR, SSG, ISR, streaming) to each page type with justification',
          'Address SEO requirements — which pages must be indexable and how rendering supports that',
          'Handle personalization (recommendations, pricing) without sacrificing performance',
          'Design a caching strategy that works with your chosen rendering approaches',
          'Plan for graceful degradation — what happens if JS fails to load or hydration is slow',
        ],
        hints: [
          'Product pages are SEO-critical but have dynamic inventory — ISR with on-demand revalidation or streaming SSR are strong choices. Consider what data is static (description, images) vs dynamic (price, stock).',
          'The homepage has personalized sections — you can SSG the shell/layout and CSR the personalized widgets, or use streaming SSR with Suspense boundaries around personalized content.',
          'Cart and checkout are authenticated flows — SEO is irrelevant. CSR is fine, but SSR with streaming can improve perceived performance on slow devices.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'news-aggregator-rendering',
        difficulty: 'advanced',
        question: 'You are architecting a news aggregator (like Google News or Apple News) that serves 10M daily users. Content comes from 500+ publisher feeds updated every few minutes. Pages include: a personalized homepage feed, topic pages (technology, sports, etc.), individual article pages (hosted content), and a trending section updated every 5 minutes. Design the complete rendering architecture. Address: which strategy for each page type, how you handle content freshness vs performance, your hydration approach, and how the architecture scales globally.',
        rubric: [
          { dimension: 'Strategy selection', criteria: 'Correctly maps rendering strategy to each page type with clear justification based on dynamism, personalization, and SEO needs' },
          { dimension: 'Freshness vs Performance', criteria: 'Articulates the stale-while-revalidate trade-off. Uses ISR or streaming to balance freshness with CDN cacheability' },
          { dimension: 'Hydration approach', criteria: 'Minimizes client-side JS through partial hydration, islands, or RSCs. Only hydrates interactive elements (share buttons, infinite scroll)' },
          { dimension: 'Global scalability', criteria: 'CDN strategy, edge rendering, or regional SSR to serve 10M users across geographies with low latency' },
          { dimension: 'Progressive enhancement', criteria: 'Content is accessible without JS. Considers core web vitals, accessibility, and works on low-end devices' },
        ],
        referenceSolution: `**Page Strategy Mapping:**
- Homepage (personalized feed): Streaming SSR with Suspense
  - Stream the shell + trending/top stories immediately (cacheable)
  - Suspend on personalized recommendations (user-specific, fast server fetch)
  - Hydrate only interactive elements: infinite scroll trigger, bookmark buttons
- Topic pages (technology, sports): ISR with 5-minute revalidation
  - Content changes frequently but not per-user — perfect for stale-while-revalidate
  - CDN serves stale page instantly, background regeneration keeps content fresh
  - On-demand revalidation webhook from publisher feed ingestion pipeline
- Article pages: SSG at ingest time + ISR for updates
  - When a new article is ingested, trigger static generation immediately
  - ISR handles corrections/updates without full rebuild
  - Structured data (JSON-LD) rendered server-side for SEO/rich snippets
- Trending section: Edge-side includes (ESI) or streaming chunk
  - Updated every 5 min — separate cache key with short TTL
  - Injected into pages as a streaming chunk or edge-computed fragment

**Hydration Strategy:**
- Astro-style islands or React Server Components
- Static content (article text, images, metadata): zero JS, pure HTML/CSS
- Interactive islands: share buttons, comment section, infinite scroll, save/bookmark
- Progressive hydration: below-fold islands hydrate on scroll (Intersection Observer)
- Total JS budget target: <100KB compressed for article pages

**Global Scalability:**
- Multi-region CDN (CloudFront/Fastly) with edge caching
- ISR pages cached at edge with stale-while-revalidate headers
- Streaming SSR runs at edge (Cloudflare Workers / Vercel Edge) for personalized pages
- Publisher feed ingestion is centralized; static generation is distributed to edge regions
- Fallback: if edge function fails, serve last cached version (graceful degradation)

**Freshness Mechanism:**
- Publisher webhook → invalidate specific article/topic ISR cache
- Trending: recomputed every 5 min by background worker, pushed to edge KV store
- Personalization: user signals processed at edge, fed into streaming SSR

**Progressive Enhancement:**
- All content readable without JS (articles are pure HTML)
- Infinite scroll degrades to pagination links (works for SEO too)
- Share buttons fallback to native Web Share API or copy-link
- Tested on 2G/low-end Android — content visible within 1.5s`,
        keyPoints: [
          'No single rendering strategy fits all pages — mix SSG, ISR, streaming SSR based on dynamism and personalization',
          'ISR with on-demand revalidation solves the freshness-vs-CDN-speed trade-off for semi-dynamic content',
          'Partial/selective hydration dramatically reduces JS — most news content needs zero client-side JS',
          'Edge rendering (streaming SSR at edge) enables personalization without sacrificing global latency',
          'Progressive enhancement ensures content accessibility regardless of JS loading state',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Rendering - Next.js Documentation', url: 'https://nextjs.org/docs/app/building-your-application/rendering', type: 'documentation' },
    { title: 'Rendering on the Web - web.dev', url: 'https://web.dev/articles/rendering-on-the-web', type: 'article' },
    { title: 'Astro Islands Architecture', url: 'https://docs.astro.build/en/concepts/islands/', type: 'documentation' },
  ],
}
