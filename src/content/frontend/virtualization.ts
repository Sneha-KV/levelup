import { Topic } from '@/types/domain'

export const virtualization: Topic = {
  slug: 'virtualization',
  name: 'Virtualization & Infinite Scroll',
  description: 'Master window/list virtualization techniques, IntersectionObserver-based infinite scrolling, and scroll performance optimization for rendering massive datasets efficiently',
  domainSlug: 'frontend',
  category: 'performance',
  difficulty: 'intermediate',
  estimatedMinutes: 30,
  prerequisites: ['performance', 'component-architecture'],
  relatedTopics: ['rendering-strategies', 'state-management', 'data-fetching'],
  tags: ['virtualization', 'infinite-scroll', 'react-window', 'react-virtual', 'IntersectionObserver', 'performance'],
  learn: {
    sections: [
      {
        id: 'virtualization-fundamentals',
        title: 'Why Virtualization Matters',
        type: 'text',
        content: {
          body: 'Rendering thousands of DOM nodes simultaneously destroys performance. Virtualization solves this by only rendering items currently visible in the viewport (plus a small overscan buffer), recycling DOM nodes as the user scrolls. This keeps the DOM lightweight regardless of dataset size.',
          keyPoints: [
            'DOM nodes are expensive — each carries layout, paint, and memory costs. 10,000 list items = 10,000+ DOM nodes without virtualization',
            'Windowing renders only visible items (typically 10-50) regardless of total list size',
            'The container maintains a scroll height matching the full list using spacer elements or CSS transforms',
            'Overscan renders extra items above/below the viewport to prevent flicker during fast scrolling',
            'Virtualization reduces initial render time from seconds to milliseconds for large datasets',
          ],
          realWorld: 'Twitter/X virtualizes the timeline feed — only ~20 tweets exist in the DOM at any time despite infinite scroll loading thousands. VS Code uses virtualization for its file explorer, terminal output, and editor lines.',
        },
      },
      {
        id: 'virtualization-libraries',
        title: 'Virtualization Libraries & Approaches',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'react-window',
              description: 'Lightweight windowing library by Brian Vaughn (bvaughn). Renders only visible rows/columns in fixed or variable-size lists and grids.',
              pros: ['Tiny bundle size (~6KB)', 'Simple API for fixed-size items', 'FixedSizeList and VariableSizeList components', 'Great performance with minimal configuration'],
              cons: ['Variable-size items require measuring or pre-known heights', 'No built-in infinite loading', 'Limited dynamic height support'],
              bestFor: 'Simple lists/grids with known or estimable item sizes — chat messages, file lists, data tables',
            },
            {
              name: '@tanstack/react-virtual',
              description: 'Headless virtualization hook by Tanner Linsley. Framework-agnostic core with React adapter. Measures items dynamically.',
              pros: ['Headless — full control over markup and styling', 'Dynamic measurement of item sizes', 'Supports horizontal, vertical, and grid layouts', 'Framework-agnostic core'],
              cons: ['More boilerplate than react-window', 'Requires manual scroll container setup', 'Dynamic measurement causes layout shifts if items resize'],
              bestFor: 'Complex layouts needing full styling control, dynamic heights, or non-React frameworks',
            },
            {
              name: 'Custom IntersectionObserver',
              description: 'Build infinite scroll without full virtualization using IntersectionObserver to detect when sentinel elements enter the viewport.',
              pros: ['Zero library dependency', 'Simple to implement for append-only lists', 'Native browser API with excellent performance', 'Works with any framework'],
              cons: ['Does not recycle DOM nodes — list grows unbounded', 'Not true virtualization (no windowing)', 'Memory grows linearly with loaded items'],
              bestFor: 'Simple infinite scroll where total item count is moderate (hundreds, not thousands)',
            },
          ],
        },
      },
      {
        id: 'dynamic-height-items',
        title: 'Handling Dynamic Height Items',
        type: 'text',
        content: {
          body: 'The hardest virtualization challenge is items with unknown or variable heights (e.g., social media posts with varying text, images, and embeds). Solutions range from estimated heights with post-render measurement to CSS containment and ResizeObserver.',
          keyPoints: [
            'Estimate heights initially, measure after render with ResizeObserver, then cache measured heights',
            'Use CSS contain: strict on items to prevent layout recalculation from propagating up the tree',
            'Maintain a height cache (Map<index, measuredHeight>) to avoid re-measuring on scroll',
            'Accept small scroll jumps when estimates are corrected — smooth them with scroll anchoring',
            'For images/media: reserve space with aspect-ratio or explicit dimensions to prevent layout shift',
          ],
          realWorld: 'Instagram and Facebook feeds handle posts of wildly varying heights using estimated virtualization with progressive measurement. They accept minor scroll position corrections over pixel-perfect scrollbar accuracy.',
        },
      },
      {
        id: 'scroll-restoration',
        title: 'Scroll Restoration & Positioning',
        type: 'text',
        content: {
          body: 'Users expect to return to their previous scroll position when navigating back to a virtualized list. This requires persisting scroll state (position or item index) and restoring it on remount, accounting for the fact that items above the viewport may not exist in the DOM.',
          keyPoints: [
            'Store scroll offset or first-visible-item index in session state (sessionStorage, React context, or URL)',
            'On remount, scroll to the stored position before paint using useLayoutEffect or scrollTo in the virtualizer',
            'Browser native scroll restoration (history.scrollRestoration) does not work with virtualized lists — handle manually',
            'For route transitions: save the scroll position on unmount, restore on mount with the same data',
            'Consider scroll-to-top vs scroll-restore behavior depending on navigation type (push vs pop)',
          ],
          realWorld: 'Twitter restores your exact feed position when you navigate back from a tweet detail view. YouTube maintains scroll position in the subscription feed across navigations.',
        },
      },
      {
        id: 'infinite-scroll-patterns',
        title: 'Infinite Scroll Implementation',
        type: 'text',
        content: {
          body: 'Infinite scroll combines virtualization with paginated data fetching. A sentinel element near the bottom of the visible list triggers the next page fetch via IntersectionObserver, while virtualization ensures only visible items consume DOM resources.',
          keyPoints: [
            'Place an IntersectionObserver sentinel 5-10 items before the end to prefetch before the user reaches the bottom',
            'Combine with cursor-based pagination (not offset) for consistent results as data changes',
            'Show skeleton/placeholder items while the next page loads to maintain scroll momentum',
            'Implement a loading state that prevents duplicate fetch requests (debounce or flag)',
            'Consider bidirectional infinite scroll (load older items above) for chat-like interfaces — requires scroll anchoring',
          ],
          realWorld: 'Reddit uses IntersectionObserver-triggered infinite scroll with virtualization. Discord implements bidirectional infinite scroll in message history — loading older messages above while maintaining scroll position.',
        },
      },
    ],
  },
  visualize: {
    type: 'virtualization-viz',
    description: 'Visualize how virtualization works — see which items exist in the DOM versus the full list, and how the visible window moves as you scroll',
    controls: [
      {
        id: 'total-items',
        type: 'slider',
        label: 'Total Items',
        min: 100,
        max: 10000,
        defaultValue: 1000,
      },
      {
        id: 'item-height-mode',
        type: 'select',
        label: 'Item Height',
        options: ['fixed', 'variable', 'dynamic'],
        defaultValue: 'fixed',
      },
      {
        id: 'overscan',
        type: 'slider',
        label: 'Overscan Count',
        min: 0,
        max: 20,
        defaultValue: 5,
      },
      {
        id: 'show-dom-count',
        type: 'toggle',
        label: 'Show DOM node count',
        defaultValue: true,
      },
    ],
    scenarios: [
      {
        name: 'Twitter-style Feed',
        description: 'Variable height posts with images — see how only visible posts are rendered',
        config: { totalItems: 5000, itemHeightMode: 'variable', overscan: 5, showDomCount: true },
      },
      {
        name: 'Data Table (Fixed Rows)',
        description: '10,000 fixed-height rows — compare DOM count with vs without virtualization',
        config: { totalItems: 10000, itemHeightMode: 'fixed', overscan: 3, showDomCount: true },
      },
      {
        name: 'Zero Overscan (Flicker Demo)',
        description: 'See blank flashes when scrolling fast without overscan buffer',
        config: { totalItems: 1000, itemHeightMode: 'fixed', overscan: 0, showDomCount: true },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'virtualized-feed',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'Design a virtualized social media feed (like Twitter) that supports: variable-height posts (text, images, videos), infinite scroll with cursor-based pagination, scroll position restoration on back-navigation, and smooth performance on mobile devices. Address the dynamic height measurement challenge and how you handle media loading.',
        requirements: [
          'Choose a virtualization approach and justify it (library vs custom, fixed vs variable height)',
          'Design the height estimation and measurement strategy for posts with mixed content types',
          'Implement infinite scroll with prefetching — describe the sentinel placement and fetch trigger',
          'Handle scroll restoration when navigating away and back to the feed',
          'Address mobile performance: touch scrolling, momentum, and memory constraints',
        ],
        hints: [
          '@tanstack/react-virtual with dynamic measurement is ideal for variable-height social posts. Estimate heights based on content type (text-only ~80px, image ~400px, video ~350px) and correct after measurement.',
          'Place the IntersectionObserver sentinel at the 80% mark (e.g., item N-10 of N visible) to prefetch before the user reaches the bottom. Use cursor-based pagination to handle new posts appearing at the top.',
          'For scroll restoration: store the first visible item ID and pixel offset within that item. On remount, scroll to that item and apply the offset. This is more reliable than storing absolute scroll position.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'large-scale-virtualization',
        difficulty: 'advanced',
        question: 'You are building a code editor (like VS Code in the browser) that needs to display files with 100,000+ lines. Each line can have syntax highlighting, inline widgets (error squiggles, git blame), and variable height (code folding). Design the virtualization architecture. Address: how you handle variable-height lines with code folding, how syntax highlighting interacts with virtualization (do you highlight off-screen lines?), how you handle extremely fast scrolling (keyboard Page Down), and how you optimize for accessibility (screen readers need access to all content, not just visible lines).',
        rubric: [
          { dimension: 'Virtualization strategy', criteria: 'Describes a windowing approach that handles 100K+ lines with variable heights due to folding, wrapping, and widgets' },
          { dimension: 'Syntax highlighting integration', criteria: 'Explains incremental tokenization strategy — highlight visible lines synchronously, background-tokenize nearby lines, use Web Worker for distant ranges' },
          { dimension: 'Fast scroll handling', criteria: 'Addresses keyboard-driven jumps: placeholder rendering, async detail fill, or pre-computed line positions for instant seek' },
          { dimension: 'Accessibility', criteria: 'Provides a strategy for screen reader access — ARIA attributes, virtual buffer, or hidden accessible DOM alongside virtualized visual DOM' },
          { dimension: 'Memory management', criteria: 'Discusses line height caching, syntax token disposal for far-off lines, and total memory budget for the editor' },
        ],
        referenceSolution: `**Virtualization Architecture:**
- Use a custom virtualizer optimized for text lines (not generic list virtualization)
- Maintain a line-height map: Map<lineNumber, height> pre-computed for all lines
- Default height = single line (20px). Adjust for: word wrap (measure text width vs viewport), code folding (collapsed = 0), inline widgets (+widget height)
- Render visible lines + 50-line overscan above/below
- For folded regions: update height map to 0 for hidden lines, adjust total scroll height

**Syntax Highlighting Strategy:**
- Incremental tokenization using a Web Worker (TextMate grammars or Tree-sitter WASM)
- Priority queue: 1) visible lines (synchronous, block render), 2) overscan lines (async, next frame), 3) background lines (idle callback)
- Cache tokens per line. Invalidate only changed lines + dependent lines (multi-line strings/comments)
- On fast scroll to distant position: render with default styling, highlight asynchronously as worker catches up

**Fast Scrolling:**
- Pre-compute cumulative line heights (prefix sum array) for O(1) scroll-position-to-line-number lookup
- On Page Down / Ctrl+End: immediately calculate target line from offset, render placeholder lines, fill in syntax highlighting async
- Use requestAnimationFrame batching to prevent layout thrashing during rapid scroll events
- Implement scroll velocity detection: if scrolling > 5000px/frame, show simplified rendering (line numbers + plain text) until scroll settles

**Accessibility:**
- Maintain an off-screen ARIA live region with the current visible line range context
- Use role="textbox" with aria-multiline, aria-rowcount for total lines
- On screen reader focus: expand a hidden DOM region with actual text content (not virtualized) for the focused area (~100 lines)
- Announce cursor position, selection, and fold state changes via aria-live regions
- Support ARIA line/column navigation landmarks

**Memory Management:**
- Line height cache: 100K entries x 4 bytes = ~400KB (acceptable)
- Syntax tokens: cache only for visible + 500 line buffer. Evict tokens for lines > 1000 lines away
- Editor model (text content) stored as a piece table/rope — efficient for edits, O(1) line access
- Total budget: ~50MB for 100K line file including undo history, tokens, and decorations`,
        keyPoints: [
          'Text editors need specialized virtualization — generic list virtualizers lack line-specific optimizations like prefix-sum height lookup',
          'Syntax highlighting must be decoupled from rendering: highlight visible lines first, background-process the rest',
          'Pre-computed cumulative heights enable O(1) scroll-to-line mapping for instant keyboard navigation',
          'Accessibility requires a parallel non-virtualized representation for screen readers',
          'Memory management means aggressively evicting cached data (tokens, decorations) for distant lines',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Virtualize large lists with react-window - web.dev', url: 'https://web.dev/articles/virtualize-long-lists-react-window', type: 'article' },
    { title: 'TanStack Virtual Documentation', url: 'https://tanstack.com/virtual/latest', type: 'documentation' },
    { title: 'IntersectionObserver API - MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API', type: 'documentation' },
    { title: 'Building a Virtualized List from Scratch', url: 'https://blog.logrocket.com/virtual-scrolling-core-principles-and-implementations/', type: 'article' },
  ],
}
