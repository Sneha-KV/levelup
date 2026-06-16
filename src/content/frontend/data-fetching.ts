import { Topic } from '@/types/domain'

export const dataFetching: Topic = {
  slug: 'data-fetching',
  name: 'Data Fetching Patterns',
  description: 'Master data fetching architectures: waterfall elimination, render-as-you-fetch, Suspense, streaming, stale-while-revalidate, and request deduplication',
  domainSlug: 'frontend',
  category: 'data-communication',
  difficulty: 'intermediate',
  estimatedMinutes: 35,
  prerequisites: ['state-management', 'rendering-strategies'],
  relatedTopics: ['real-time', 'performance', 'offline-first'],
  tags: ['data-fetching', 'Suspense', 'React-Query', 'SWR', 'streaming', 'prefetching', 'AbortController', 'waterfall'],
  learn: {
    sections: [
      {
        id: 'fetching-patterns',
        title: 'The Data Fetching Spectrum',
        type: 'text',
        content: {
          body: 'How and when data is fetched determines perceived performance. The evolution from fetch-on-render (waterfalls) to render-as-you-fetch (parallel) to streaming (progressive) reflects the industry learning that data should arrive as early as possible, in parallel, and never block the entire page.',
          keyPoints: [
            'Fetch-on-render (waterfall): component mounts, triggers fetch, shows spinner, renders when data arrives. Nested components create sequential waterfalls (parent fetches -> child renders -> child fetches -> grandchild renders).',
            'Fetch-then-render: fetch all data before rendering anything. Avoids waterfalls but delays first paint until ALL data is ready (slowest request determines total wait).',
            'Render-as-you-fetch: start fetching and rendering simultaneously. Components render immediately with suspense/loading states. Data fills in as it arrives. No artificial serialization.',
            'Streaming: server begins sending HTML as soon as data is available. Early-resolved data appears immediately; late-resolving data streams in later. User sees progressive content.',
            'The key insight: decouple data fetching from component rendering lifecycle. Fetching should start as early as possible (on route match, not component mount).',
          ],
          realWorld: 'Next.js App Router implements render-as-you-fetch via React Server Components — data fetching is colocated with components but executed in parallel on the server. Remix loaders fetch data for all nested routes in parallel before rendering.',
        },
      },
      {
        id: 'suspense-and-streaming',
        title: 'React Suspense & Streaming',
        type: 'text',
        content: {
          body: 'React Suspense decouples loading states from data fetching logic. A component can "suspend" (pause rendering) while awaiting data — React shows the nearest Suspense boundary fallback until the data resolves. Combined with streaming, this enables progressive page delivery.',
          keyPoints: [
            'Suspense boundaries: <Suspense fallback={<Skeleton />}><DataComponent /></Suspense>. When DataComponent suspends, Skeleton is shown. Multiple boundaries enable independent loading of page sections.',
            'Streaming with Suspense: server sends the shell immediately (layout, nav, static content). Suspended sections are replaced inline when their data resolves — no client-side re-render needed.',
            'Error Boundaries: companion to Suspense. Catch data fetching errors and render fallback UI. <ErrorBoundary fallback={<Error />}><Suspense>...</Suspense></ErrorBoundary>.',
            'Nested Suspense: outer boundary shows skeleton for entire section; inner boundaries provide granular loading states. Strategically place boundaries to minimize layout shift.',
            'Use with data libraries: React Query, SWR, and Relay all support Suspense mode — throw a promise during render, resolve data, re-render with data.',
          ],
          realWorld: 'The Next.js App Router uses Suspense streaming by default. Each loading.tsx file defines a Suspense boundary. Vercel.com dashboard streams the navigation shell instantly while dashboard data resolves progressively.',
        },
      },
      {
        id: 'stale-while-revalidate',
        title: 'Stale-While-Revalidate & Caching',
        type: 'text',
        content: {
          body: 'Stale-while-revalidate (SWR) is the most impactful caching pattern for data fetching: serve cached data immediately (fast UI), then revalidate in the background and swap with fresh data if changed. The user sees instant content with eventual freshness.',
          keyPoints: [
            'SWR flow: cache hit -> render immediately (stale data) -> background refetch -> if data changed, update UI seamlessly. User never sees a spinner for cached routes.',
            'Cache invalidation triggers: window focus (refetch on tab return), network reconnect, interval polling, manual invalidation after mutations, component mount.',
            'Optimistic updates: after a mutation, update the cache optimistically (assume success) -> send request -> if fails, rollback to previous cache value. Instant UI feedback.',
            'Cache key design: typically [endpoint, params] tuple. Same key across components = shared cache = no duplicate requests. Different keys = independent cache entries.',
            'Smart refetching: deduplicate concurrent requests to the same endpoint. If 5 components request /api/user simultaneously, only 1 network request is made; all 5 get the result.',
          ],
          realWorld: 'React Query and SWR (Vercel) both implement stale-while-revalidate as their core caching strategy. GitHub uses SWR throughout their site — navigate to a repo, leave, come back: the page renders instantly from cache while fresh data loads behind the scenes.',
        },
      },
      {
        id: 'request-management',
        title: 'Request Deduplication & Cancellation',
        type: 'text',
        content: {
          body: 'Production applications must manage the lifecycle of network requests: deduplicating identical requests, cancelling obsolete ones, and handling race conditions where responses arrive out of order.',
          keyPoints: [
            'Deduplication: if multiple components request the same data simultaneously, batch into a single network request. React Query does this automatically based on query keys.',
            'AbortController: cancel in-flight requests when they become irrelevant (user navigates away, types in search input, unmounts component). Prevents state updates on unmounted components.',
            'Race conditions: user types "abc" in search -> fetches for "a", "ab", "abc" fire. If "ab" response arrives AFTER "abc" response, you must discard it. Solution: track request ID, only apply the latest.',
            'Request waterfall elimination: fetch data at the router level (loaders), not inside components. This prevents sequential fetch -> render -> fetch chains that add latency.',
            'Prefetching: start fetching data before the user needs it — on link hover (router.prefetch), on likely navigation prediction, or during idle time. Data is warm in cache when needed.',
          ],
          realWorld: 'Remix loaders run in parallel for all matched routes — a deeply nested route tree with 4 levels of data requirements fetches all 4 in parallel (not sequentially). React Query prefetches data on link hover via queryClient.prefetchQuery().',
        },
      },
      {
        id: 'library-comparison',
        title: 'Data Fetching Libraries Compared',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'React Query (TanStack Query)',
              description: 'Full-featured async state management. Handles caching, deduplication, background refetching, pagination, infinite scroll, optimistic updates, and offline support. Framework-agnostic (React, Vue, Svelte, Solid).',
              pros: ['Most comprehensive feature set', 'Excellent DevTools', 'Automatic garbage collection of unused cache', 'Mutation side effects (invalidateQueries)'],
              cons: ['Adds ~13KB to bundle', 'Learning curve for advanced patterns', 'Can be overkill for simple apps'],
              bestFor: 'Applications with complex data requirements: mutations, optimistic updates, pagination, real-time invalidation. The default choice for most React apps.',
            },
            {
              name: 'SWR (Vercel)',
              description: 'Lightweight data fetching with stale-while-revalidate caching. Simpler API than React Query, fewer features, smaller bundle. Built by the Next.js team.',
              pros: ['Tiny bundle (~4KB)', 'Simple API (useSWR hook)', 'Built-in revalidation on focus/reconnect', 'Next.js integration'],
              cons: ['Less powerful mutation handling than React Query', 'No built-in pagination/infinite scroll', 'Fewer DevTools'],
              bestFor: 'Simpler apps or read-heavy apps where the lightweight API and small bundle matter more than advanced mutation features.',
            },
            {
              name: 'Relay (Meta)',
              description: 'GraphQL client purpose-built for React. Compiler-driven: analyzes queries at build time, generates optimized network requests, and fragments colocated with components.',
              pros: ['Compiler eliminates overfetching', 'Automatic fragment colocation', 'Built for massive scale (Facebook)', 'Streaming + Suspense first-class'],
              cons: ['GraphQL only (no REST)', 'Steep learning curve', 'Requires build step (Relay compiler)', 'Heavy investment'],
              bestFor: 'Large React + GraphQL applications that need maximum network efficiency and component-query colocation. Worth the investment at scale.',
            },
            {
              name: 'Framework Loaders (Remix/Next.js)',
              description: 'Data fetching at the route level — colocated with routes, not components. Server-side execution eliminates client waterfalls. Data is available before rendering.',
              pros: ['Zero client-side waterfalls', 'Server-side execution (fast, secure)', 'Progressive enhancement (works without JS)', 'Parallel loading for nested routes'],
              cons: ['Coupled to framework routing', 'Less granular than component-level fetching', 'Requires server runtime for dynamic data'],
              bestFor: 'Apps using Next.js or Remix where route-level data loading eliminates waterfall problems by design.',
            },
          ],
        },
      },
    ],
  },
  visualize: {
    type: 'waterfall-diagram',
    description: 'Visualize data fetching timelines: see waterfalls, parallel loading, streaming, and the impact of caching strategies',
    controls: [
      {
        id: 'pattern',
        type: 'select',
        label: 'Fetching Pattern',
        options: ['fetch-on-render', 'fetch-then-render', 'render-as-you-fetch', 'streaming'],
        defaultValue: 'fetch-on-render',
      },
      {
        id: 'caching',
        type: 'select',
        label: 'Caching Strategy',
        options: ['none', 'swr', 'cache-first', 'network-only'],
        defaultValue: 'none',
      },
      {
        id: 'nesting-depth',
        type: 'slider',
        label: 'Component Nesting Depth',
        min: 1,
        max: 5,
        defaultValue: 3,
      },
      {
        id: 'show-network',
        type: 'toggle',
        label: 'Show network requests',
        defaultValue: true,
      },
    ],
    scenarios: [
      {
        name: 'Waterfall Problem',
        description: 'Nested components each fetch on mount — see how latency compounds at each level',
        config: { pattern: 'fetch-on-render', caching: 'none', nestingDepth: 4, showNetwork: true },
      },
      {
        name: 'SWR Cache Hit',
        description: 'Return visit with stale-while-revalidate — instant render from cache, background refresh',
        config: { pattern: 'render-as-you-fetch', caching: 'swr', nestingDepth: 3, showNetwork: true },
      },
      {
        name: 'Streaming SSR with Suspense',
        description: 'Server streams HTML progressively as data resolves — no single blocking fetch',
        config: { pattern: 'streaming', caching: 'none', nestingDepth: 3, showNetwork: true },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'data-layer-design',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'You are designing the data fetching architecture for a social media dashboard. The dashboard shows: a feed of posts (infinite scroll), user profile with stats, notifications (real-time), and a composer with auto-save. Multiple views share some data (user profile appears everywhere). Design the data fetching layer addressing caching, mutations, real-time updates, and performance.',
        requirements: [
          'Design the caching architecture: what is cached, cache keys, invalidation strategy, and how shared data (user profile) is deduplicated across views',
          'Handle the infinite scroll feed: pagination strategy (cursor vs offset), how new items appear (prepend vs notification), and prefetching next page on scroll approach',
          'Design mutation handling: when a user creates a post, how does the cache update (optimistic vs refetch), how are other views invalidated, and how are errors rolled back',
          'Address real-time updates: how notifications arrive (WebSocket), how to merge real-time data with cached data, and how to avoid duplicates between polled and pushed data',
          'Handle request lifecycle: cancellation when navigating away, deduplication of concurrent requests, and race condition prevention in the search/filter feature',
        ],
        hints: [
          'For shared data like user profile: use a normalized cache or a shared query key. React Query automatically deduplicates requests with the same key — all components using useQuery(["user", id]) share one cache entry and one network request.',
          'Infinite scroll with cursor pagination: each page has a query key like ["feed", { cursor }]. Use useInfiniteQuery (React Query) which manages page arrays. Prefetch the next page when the user scrolls to 80% of current page.',
          'Optimistic updates for post creation: immediately add the new post to the feed cache (with a temporary ID). On success, replace temp ID with server ID. On failure, remove from cache and show error toast. Use queryClient.setQueryData for direct cache manipulation.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'data-architecture-at-scale',
        difficulty: 'advanced',
        question: 'You are architecting the data fetching layer for a large e-commerce platform (think Amazon product pages). A single product page requires data from 8+ microservices: product details, pricing, inventory, reviews, recommendations, seller info, shipping estimates, and Q&A. Current state: all 8 requests fire sequentially (waterfall), the page takes 3+ seconds to become interactive, and users see a full-page spinner until ALL data loads. Design a data fetching architecture that achieves sub-1-second meaningful content display. Address: parallel fetching, streaming, priority-based loading, caching strategy, and graceful degradation when services are slow or down.',
        rubric: [
          { dimension: 'Waterfall Elimination', criteria: 'Demonstrates how to fetch all 8 services in parallel (not sequential). Uses route-level loading, server-side orchestration, or render-as-you-fetch. Shows understanding of critical vs non-critical data separation.' },
          { dimension: 'Progressive Loading', criteria: 'Implements priority-based rendering: critical data (product title, price, image) shows first; secondary data (reviews, recommendations) streams in. Uses Suspense boundaries strategically. Defines what "meaningful content" means.' },
          { dimension: 'Caching Architecture', criteria: 'Multi-layer caching: CDN for static product data, in-memory for session-scoped data (cart state), SWR for semi-dynamic data (reviews). Addresses cache invalidation for price/inventory changes.' },
          { dimension: 'Resilience & Degradation', criteria: 'Handles slow and failed services gracefully: timeouts per service, fallback content, skeleton UIs. A slow review service should not block product display. Circuit breaker patterns.' },
          { dimension: 'Performance Budget', criteria: 'Defines measurable targets (LCP, FCP, TTI). Shows how the architecture achieves sub-1s meaningful content. Addresses: prefetching, preloading critical assets, and minimizing client-side JS for initial render.' },
        ],
        referenceSolution: `**Data Priority Classification:**

Critical (must display in <500ms):
- Product title, images, price -> immediate render
- Inventory status (in stock / out of stock) -> affects CTA button

Secondary (display in <1s):
- Seller information
- Shipping estimates
- Basic rating (stars + count)

Deferred (stream in after initial render):
- Full reviews list
- Recommendations ("Customers also bought")
- Q&A section
- Related products

**Architecture: Server-Side Orchestration + Streaming**

Server handler (BFF or Edge Function):
1. On request, immediately start ALL 8 service calls in parallel (Promise.allSettled)
2. Stream the HTML shell + critical data as soon as critical services resolve (~200ms)
3. Suspense boundaries for secondary and deferred sections stream in as their data resolves
4. If a service hasn't responded in 2s, stream its fallback (skeleton + "Loading..." or cached stale data)

Implementation (Next.js App Router with RSCs):
- layout.tsx: renders nav, breadcrumbs, page shell (static, cached at CDN)
- page.tsx: fetches critical data (product details + price + inventory) — renders product hero
- Suspense boundary 1: reviews component (server component fetching reviews API)
- Suspense boundary 2: recommendations component (server component)
- Suspense boundary 3: Q&A component (server component)
- Each boundary is independent — fast services show first, slow services don't block others

**Caching Strategy:**

CDN layer (CloudFront/Fastly):
- Product details (title, description, images): CDN cached, 5-min TTL, on-demand invalidation via webhook on product update
- Static assets (images): immutable cache, content-hashed URLs

Application cache (Redis/in-memory):
- Price + inventory: short TTL (30 seconds) — must be fresh but can tolerate brief staleness
- Reviews summary (avg rating, count): 5-min cache (individual review additions don't need instant reflection)
- Recommendations: 1-hour cache (ML model updates infrequently)

Client-side (React Query/SWR):
- SWR for all data: on return visit, show cached product page instantly, revalidate in background
- Cache key: ["product", productId, section] — granular invalidation per section
- Prefetch: on product card hover, prefetch product details for instant navigation

**Request Management:**

Parallel fetching (server-side):
const [product, price, inventory, reviews, recommendations, seller, shipping, qa] =
  await Promise.allSettled([
    fetchProduct(id),        // Critical
    fetchPrice(id),          // Critical
    fetchInventory(id),      // Critical
    fetchReviews(id),        // Deferred (Suspense)
    fetchRecommendations(id), // Deferred (Suspense)
    fetchSeller(id),         // Secondary
    fetchShipping(id, zip),  // Secondary
    fetchQA(id),             // Deferred (Suspense)
  ])

Service timeouts:
- Critical services: 500ms timeout. If exceeded, serve from stale cache (even if expired).
- Secondary services: 1s timeout. If exceeded, show skeleton + retry on client.
- Deferred services: 2s timeout. If exceeded, show "Load more" button (lazy user-initiated).

**Graceful Degradation:**

Per-service fallbacks:
- Reviews service down: show cached review summary (even if stale) + "Reviews temporarily unavailable"
- Recommendations down: hide the section entirely (non-essential)
- Price service down: show "Price unavailable — Add to cart to see price" (Amazon-style)
- Inventory service down: assume in-stock (optimistic) with disclaimer

Circuit breaker:
- Track failure rate per downstream service
- If >50% failure rate in 30s window, stop calling that service (open circuit)
- Serve fallback content for the circuit-broken service
- Attempt recovery every 10 seconds (half-open state)

**Performance Budget & Metrics:**

Targets:
- LCP (Largest Contentful Paint): <1.0s (product image + title)
- FCP (First Contentful Paint): <0.5s (shell + nav streamed from CDN cache)
- TTI (Time to Interactive): <1.5s (add-to-cart button clickable)
- CLS (Cumulative Layout Shift): <0.05 (skeleton UIs reserve space for deferred content)

How achieved:
- FCP <0.5s: static shell + nav cached at CDN. Streamed immediately.
- LCP <1.0s: product image preloaded (<link rel="preload">), critical data fetched server-side in parallel
- TTI <1.5s: minimal client-side JS for initial view (RSCs render on server). Only hydrate interactive elements (add-to-cart button, image carousel).
- CLS <0.05: Suspense fallbacks are same-height skeletons matching final content dimensions.

**Client-Side Enhancements:**

- Prefetch on hover: when user hovers a product link, prefetch its data + preload hero image
- AbortController: if user navigates away mid-load, cancel all in-flight requests
- Request deduplication: React Query's staleTime prevents re-fetching data already in cache
- Background refresh: when user returns to product page from cart, revalidate price/inventory (may have changed) without spinner`,
        keyPoints: [
          'Parallel server-side fetching eliminates waterfalls — all service calls fire simultaneously, never sequentially',
          'Suspense boundaries enable progressive streaming: critical content renders first, deferred content streams in as it resolves',
          'Stale-while-revalidate provides instant page loads on return visits while ensuring data freshness in the background',
          'Graceful degradation per service (timeouts, fallbacks, circuit breakers) ensures one slow microservice never blocks the entire page',
          'Performance budgets with specific LCP/FCP/TTI targets make "fast" measurable and enforceable in CI',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'TanStack Query (React Query) Documentation', url: 'https://tanstack.com/query/latest', type: 'documentation' },
    { title: 'SWR - React Hooks for Data Fetching', url: 'https://swr.vercel.app/', type: 'documentation' },
    { title: 'Data Fetching Patterns - Next.js', url: 'https://nextjs.org/docs/app/building-your-application/data-fetching/patterns', type: 'documentation' },
    { title: 'AbortController - MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/API/AbortController', type: 'documentation' },
    { title: 'New Suspense SSR Architecture in React 18', url: 'https://github.com/reactwg/react-18/discussions/37', type: 'article' },
  ],
}
