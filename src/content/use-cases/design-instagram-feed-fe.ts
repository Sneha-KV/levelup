import { UseCase } from '@/types/domain'

export const designInstagramFeedFe: UseCase = {
  slug: 'design-instagram-feed-fe',
  name: 'Design Instagram Feed (Frontend)',
  description: 'Design the frontend of a social media feed — covering infinite scroll, virtualization, optimistic UI updates, and image-heavy performance optimization.',
  difficulty: 'intermediate',
  estimatedMinutes: 45,
  company: ['Meta', 'TikTok', 'Twitter'],
  relatedTopics: ['virtualization', 'infinite-scroll', 'image-optimization', 'state-management'],
  tags: ['infinite-scroll', 'virtualization', 'optimistic-ui', 'lazy-loading', 'feed', 'intersection-observer'],
  flow: {
    requirements: {
      functional: [
        'Infinite scrolling feed with posts (images, videos, text)',
        'Like, comment, save, and share interactions with instant feedback',
        'Stories carousel at the top of feed',
        'Pull-to-refresh for new content',
        'Maintain scroll position on back navigation',
        'In-feed video autoplay when visible, pause when offscreen',
      ],
      nonFunctional: [
        'Initial feed load (above-the-fold) under 1.5s on 3G',
        'Smooth 60fps scrolling with no jank even with 1000+ posts loaded',
        'Memory usage stays bounded regardless of scroll depth',
        'Optimistic updates — likes reflect in < 50ms',
        'Images load progressively (blur-up placeholder -> full resolution)',
        'Offline: show cached feed with stale indicator',
      ],
      clarifyingQuestions: [
        'What is the mix of content types? (Answer: 70% images, 20% video, 10% text)',
        'How far back can users scroll? (Answer: Indefinitely, but we can unload offscreen)',
        'Do we need to restore scroll position across sessions? (Answer: Yes, within same session)',
        'Target devices? (Answer: Mobile-first, also desktop)',
        'Network conditions? (Answer: Must work well on slow 3G)',
      ],
    },
    estimation: {
      assumptions: [
        'Average post card height: 600px (mobile)',
        'Viewport height: 800px (shows ~1.3 posts)',
        'User scrolls through ~200 posts per session',
        'Average image size: 200KB (compressed), served as WebP/AVIF',
        'API page size: 10 posts per request',
      ],
      calculations: [
        { label: 'DOM nodes with virtualization', value: '~15 posts rendered (viewport + 5 buffer each side)' },
        { label: 'Without virtualization (200 posts)', value: '200 * ~50 nodes = 10,000 DOM nodes (too many)' },
        { label: 'Image data per session', value: '200 * 200KB = 40MB (lazy-loaded progressively)' },
        { label: 'API calls per session', value: '200 / 10 = 20 paginated requests' },
      ],
    },
    highLevel: {
      components: [
        'Virtualized Feed List (react-window or custom)',
        'Post Card Component (image/video/carousel)',
        'Intersection Observer Manager',
        'Image Loader with progressive enhancement',
        'Optimistic Update Layer (like/save/comment)',
        'Feed State Store (normalized cache)',
        'Prefetch Manager (next page + images)',
        'Video Autoplay Controller',
      ],
      description: 'The feed uses a virtualized list that only renders posts within/near the viewport. An IntersectionObserver triggers image lazy-loading and video autoplay. The feed store maintains a normalized cache of posts; optimistic updates modify local state immediately while API calls fire in the background. Pagination uses cursor-based fetching, triggered when the user approaches the end of loaded content.',
      diagram: `Scroll Events -> Virtualized List -> Visible Post Cards -> IntersectionObserver
                                                          |                        |
                                                   Render Images/Video    Trigger Prefetch
                                                          |
                                              Feed Store (normalized) <-> API (cursor pagination)
                                                          |
                                              Optimistic Update Queue -> Server Reconciliation`,
    },
    deepDive: {
      sections: [
        {
          title: 'Virtualization Strategy',
          content: `I would implement a custom virtualizer (or use react-virtual) since post heights are variable. Each post's height is measured once after first render and cached in a height map. The virtualizer calculates which indices are visible given the scroll offset, renders only those items plus a 5-item overscan buffer. This keeps DOM nodes at ~15 regardless of feed length. For smooth scroll, we use CSS transform: translateY() on a container to position items without layout recalculation.`,
        },
        {
          title: 'Image Loading Pipeline',
          content: `A 4-stage loading pipeline: (1) Inline a tiny 20x20 blurred placeholder (base64, <1KB) in the API response — renders instantly. (2) When the post enters the prefetch zone (2 viewports ahead), fetch the srcset. (3) Use <picture> with AVIF/WebP/JPEG fallback and sizes attribute for responsive images. (4) Decode off-main-thread via img.decode() before swapping to avoid jank. This gives perceived instant loading while actual bytes arrive progressively.`,
        },
        {
          title: 'Optimistic UI Pattern',
          content: `All interactions (like, save, comment) update local state immediately. The pattern: (1) Dispatch optimistic update to store. (2) Fire API request. (3) On success, reconcile with server response (usually a no-op). (4) On failure, rollback optimistic state and show error toast. The store uses an optimistic layer on top of server state — server responses overwrite optimistic values. This ensures the UI never flickers even under race conditions.`,
        },
        {
          title: 'Scroll Position Restoration',
          content: `On route change (clicking a post, then back), we must restore exact scroll position. Strategy: store the scroll offset and the first visible post ID in a session-level cache keyed by route. On back navigation, render the feed from the cached post, set scrollTop to the cached offset, then hydrate surrounding content. The virtualized list handles this gracefully since it can start rendering from any offset.`,
        },
      ],
    },
    tradeoffs: {
      decisions: [
        {
          decision: 'List rendering strategy',
          option1: 'Virtualization (fixed DOM, complex height management)',
          option2: 'Paginated load with DOM recycling (simpler, more DOM nodes)',
          chosen: 'Virtualization',
          why: 'Mobile memory constraints require bounded DOM; 10K+ nodes cause scroll jank on mid-tier devices',
        },
        {
          decision: 'State management for feed',
          option1: 'Normalized cache (entities by ID, fast updates)',
          option2: 'Array of post objects (simple, but O(n) updates)',
          chosen: 'Normalized cache',
          why: 'A liked post may appear in feed, profile, and explore — normalized cache updates all views at once',
        },
        {
          decision: 'Image format',
          option1: 'WebP/AVIF with JPEG fallback (smaller, needs <picture>)',
          option2: 'JPEG only (universal support, larger files)',
          chosen: 'WebP/AVIF with fallback',
          why: '30-50% size reduction directly impacts load time on 3G; <picture> element handles fallback transparently',
        },
      ],
    },
    scalability: {
      bottlenecks: [
        'Memory leaks from long scroll sessions (unreleased image blobs)',
        'API waterfall — each page request blocked on previous',
        'Video elements consuming GPU memory when many are loaded',
        'State store growing unbounded with thousands of posts',
      ],
      solutions: [
        'Revoke object URLs and nullify image refs when posts leave the virtualized window',
        'Prefetch next page when user is 3 posts from the end (eliminates perceived latency)',
        'Pool video elements — reuse a fixed set (3-5) and swap src as posts enter viewport',
        'Evict posts beyond a threshold (500) from store, keeping only cursor for re-fetch',
      ],
    },
  },
  externalLinks: [
    { title: 'Building the Instagram Feed (Meta Engineering)', url: 'https://engineering.fb.com/2015/03/10/production-engineering/web-performance-optimizing-the-critical-rendering-path/', type: 'article' },
    { title: 'Virtualizing Large Lists with react-window', url: 'https://web.dev/virtualize-long-lists-react-window/', type: 'article' },
    { title: 'Intersection Observer API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API', type: 'documentation' },
  ],
}
