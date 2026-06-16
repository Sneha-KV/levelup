import { UseCase } from '@/types/domain'

export const designEcommerceFe: UseCase = {
  slug: 'design-ecommerce-fe',
  name: 'Design E-Commerce Storefront (Frontend)',
  description: 'Design the frontend architecture of a high-traffic e-commerce platform — covering SSR for SEO, cart state management, checkout flow, and performance optimization for conversion.',
  difficulty: 'advanced',
  estimatedMinutes: 50,
  company: ['Amazon', 'Shopify', 'Walmart'],
  relatedTopics: ['ssr', 'seo', 'performance', 'state-management', 'caching'],
  tags: ['ssr', 'seo', 'cart', 'checkout', 'core-web-vitals', 'edge-rendering', 'a-b-testing'],
  flow: {
    requirements: {
      functional: [
        'Product listing pages with filters, sorting, and pagination',
        'Product detail page with images, variants, reviews',
        'Shopping cart that persists across sessions and devices',
        'Multi-step checkout with address, payment, and confirmation',
        'Search with autocomplete and faceted filtering',
        'User authentication with social login and guest checkout',
      ],
      nonFunctional: [
        'LCP < 2.5s on product pages (Core Web Vitals)',
        'SEO: all product pages crawlable with structured data (JSON-LD)',
        'Cart operations < 100ms perceived latency',
        'Support 100K concurrent users during flash sales',
        'Accessible (WCAG 2.1 AA compliance)',
        'Works without JavaScript for basic browsing (progressive enhancement)',
      ],
      clarifyingQuestions: [
        'How many SKUs? (Answer: 10M+ products, but pages are template-driven)',
        'Rendering strategy? (Answer: SSR for SEO-critical pages, CSR for interactive flows)',
        'Cart persistence? (Answer: Server-side for logged-in, localStorage + sync for guests)',
        'A/B testing needs? (Answer: Yes, at edge level for zero-flicker experiments)',
        'Payment integrations? (Answer: Stripe, PayPal — handled via their SDKs)',
      ],
    },
    estimation: {
      assumptions: [
        'Product page HTML: ~50KB (SSR output)',
        'Average images per PDP: 6 images, 200KB each optimized',
        'Time to Interactive target: < 3.5s on mid-tier mobile',
        'Cart API response: < 50ms server-side',
      ],
      calculations: [
        { label: 'JS bundle (code-split PDP)', value: '~80KB gzipped (framework + page logic)' },
        { label: 'Total page weight (PDP)', value: '50KB HTML + 80KB JS + 200KB first image = 330KB critical' },
        { label: 'SSR response time target', value: '< 200ms TTFB (edge-cached for catalog pages)' },
        { label: 'Cart state size', value: '~2KB (50 items max with metadata)' },
      ],
    },
    highLevel: {
      components: [
        'SSR Framework (Next.js with App Router)',
        'Edge Cache Layer (CDN with stale-while-revalidate)',
        'Product Data Layer (RSC + streaming)',
        'Cart State Manager (server state + optimistic client)',
        'Search/Filter Engine (client-side with URL state)',
        'Checkout Flow (multi-step wizard with validation)',
        'A/B Testing Framework (edge-based assignment)',
        'Analytics & Conversion Tracking',
      ],
      description: 'Product and category pages are server-rendered at the edge using React Server Components with streaming. The CDN caches SSR output with stale-while-revalidate for instant page loads. Interactive elements (cart, filters, search) hydrate progressively. Cart state lives on the server but is mirrored client-side for optimistic updates. Checkout is a client-rendered flow (not SEO-critical) with step-by-step validation.',
      diagram: `Browser -> CDN (edge cache) -> SSR (React Server Components, streaming)
                     |                              |
              Hydration (progressive)     Product Data (DB/API)
                     |
         Client State: Cart (optimistic) <-> Cart API (server of record)
                     |
         Checkout Flow (CSR) -> Payment SDK (Stripe) -> Order API`,
    },
    deepDive: {
      sections: [
        {
          title: 'Rendering Strategy: Hybrid SSR + CSR',
          content: `Not all pages need the same rendering strategy. Product listing/detail pages use SSR (SEO-critical, must be crawlable). Use React Server Components to stream product data without shipping data-fetching code to the client. Category pages use ISR (regenerate every 60s) since inventory changes are not real-time critical. Cart and checkout are fully client-rendered (not crawled, highly interactive). This hybrid approach minimizes JS shipped while maximizing SEO coverage.`,
        },
        {
          title: 'Cart Architecture',
          content: `Cart is a distributed state problem. Server is the source of truth (handles pricing, inventory validation, promotions). Client maintains an optimistic copy for instant UI updates. On every cart mutation: (1) update local state immediately, (2) POST to server, (3) reconcile server response (price may differ due to promotions). For guest users, cart is stored in localStorage and synced to server on login. A CartProvider context wraps the app, exposing add/remove/update with built-in optimistic rollback.`,
        },
        {
          title: 'Performance for Conversion',
          content: `Every 100ms of latency costs 1% conversion. Key optimizations: (1) Critical CSS inlined in SSR response (no render-blocking stylesheets). (2) Images use responsive srcset with AVIF, lazy-loaded below fold, with aspect-ratio set to prevent CLS. (3) Third-party scripts (analytics, chat widgets) loaded after TTI via requestIdleCallback. (4) Route prefetching — hover on product card prefetches that PDP via <link rel="prefetch">. (5) Font subsetting and font-display: swap to eliminate FOIT.`,
        },
        {
          title: 'A/B Testing Without Flicker',
          content: `Traditional client-side A/B testing causes layout flicker (load page -> evaluate experiment -> re-render). Instead, assign experiment variants at the edge (CDN worker). The edge reads a cookie with the user's experiment bucket, selects the appropriate SSR variant, and caches per-variant. New users get assigned via a hash of their session ID. This gives zero-flicker experiments with no performance penalty.`,
        },
      ],
    },
    tradeoffs: {
      decisions: [
        {
          decision: 'Rendering approach for product pages',
          option1: 'SSR with streaming (fast TTFB, SEO, server cost)',
          option2: 'Static generation (fastest, but stale data)',
          chosen: 'SSR with edge caching + stale-while-revalidate',
          why: '10M+ products makes full static generation impractical; SSR + edge cache gives freshness with speed',
        },
        {
          decision: 'Cart state ownership',
          option1: 'Server-authoritative with client optimistic mirror',
          option2: 'Client-only with periodic server sync',
          chosen: 'Server-authoritative + optimistic client',
          why: 'Server must validate inventory/pricing; optimistic client ensures snappy UX',
        },
        {
          decision: 'URL state for filters',
          option1: 'URL params (shareable, SEO-friendly, SSR-compatible)',
          option2: 'Client state only (simpler, no URL noise)',
          chosen: 'URL params',
          why: 'Filtered category pages need to be indexable by search engines and shareable by users',
        },
      ],
    },
    scalability: {
      bottlenecks: [
        'Flash sale traffic spikes overwhelming SSR servers',
        'Cart API contention during checkout surges',
        'Third-party script overhead degrading performance',
        'Image CDN bandwidth during high-traffic product launches',
      ],
      solutions: [
        'Edge caching with short TTL (10s) during sales; graceful degradation to cached shell + client fetch',
        'Cart API rate limiting per user; queue-based checkout during extreme load',
        'Third-party script budget enforcement via Performance Observer; lazy-load all non-critical scripts',
        'Image CDN with auto-format negotiation and aggressive cache headers (immutable for hashed URLs)',
      ],
    },
  },
  externalLinks: [
    { title: 'Web Performance for E-Commerce', url: 'https://web.dev/performance-budgets-101/', type: 'article' },
    { title: 'Next.js Commerce Template', url: 'https://nextjs.org/commerce', type: 'documentation' },
    { title: 'Core Web Vitals for E-Commerce', url: 'https://www.youtube.com/watch?v=mdB-J6BRReo', type: 'video' },
  ],
}
