import { UseCase } from '@/types/domain'

export const designDashboardFe: UseCase = {
  slug: 'design-dashboard-fe',
  name: 'Design Real-Time Dashboard (Frontend)',
  description: 'Design the frontend of an observability dashboard — covering real-time chart rendering, data streaming, time-series visualization, and configurable layouts.',
  difficulty: 'advanced',
  estimatedMinutes: 50,
  company: ['Datadog', 'Grafana', 'New Relic'],
  relatedTopics: ['data-visualization', 'websockets', 'performance', 'streaming'],
  tags: ['real-time-charts', 'time-series', 'streaming', 'canvas-rendering', 'dashboard-layout', 'web-workers'],
  flow: {
    requirements: {
      functional: [
        'Display multiple chart types: line, area, bar, heatmap, tables',
        'Real-time data updates (1-second refresh for live metrics)',
        'Time range selector with zoom, pan, and custom ranges',
        'Configurable dashboard layout with drag-and-drop widget arrangement',
        'Alert thresholds rendered as visual overlays on charts',
        'Query builder for selecting metrics, aggregations, and group-by',
      ],
      nonFunctional: [
        '60fps chart rendering with 10K+ data points per chart',
        'Dashboard with 20+ charts loads in < 3s',
        'Streaming updates do not cause frame drops or memory leaks',
        'Responsive layout adapting from 4K monitors to laptop screens',
        'Support 50+ concurrent dashboards open across tabs',
        'Chart interactions (hover tooltip, zoom) respond in < 16ms',
      ],
      clarifyingQuestions: [
        'Update frequency? (Answer: 1s for live view, 15s for overview dashboards)',
        'Data point density? (Answer: Up to 10K points per chart, 1-minute resolution over 7 days)',
        'How many widgets per dashboard? (Answer: 5-30 typical, up to 50)',
        'Custom chart types needed? (Answer: Standard library plus extensible plugin system)',
        'Collaboration features? (Answer: Shared dashboards, not real-time co-editing)',
      ],
    },
    estimation: {
      assumptions: [
        'Each chart widget: 10K data points * 16 bytes = 160KB',
        '20 charts per dashboard: 3.2MB total data',
        'Streaming update per chart per second: ~200 bytes (single new point)',
        'Canvas chart render: ~5ms per chart at 10K points',
      ],
      calculations: [
        { label: 'Total render time (20 charts)', value: '20 * 5ms = 100ms (needs staggering)' },
        { label: 'Streaming bandwidth', value: '20 charts * 200B/s = 4KB/s (negligible)' },
        { label: 'Memory per dashboard', value: '3.2MB data + 20 canvas contexts (~40MB GPU)' },
        { label: 'Tooltip calculation', value: 'Binary search on 10K sorted points = ~14 comparisons (<1ms)' },
      ],
    },
    highLevel: {
      components: [
        'Chart Engine (Canvas 2D with offscreen rendering)',
        'Data Streaming Manager (WebSocket/SSE)',
        'Time Series Store (ring buffer per chart)',
        'Dashboard Layout Engine (grid-based, drag-and-drop)',
        'Query Builder UI',
        'Tooltip / Crosshair Overlay',
        'Web Worker Pool (data processing)',
        'Theme / Responsive Container',
      ],
      description: 'Each chart widget receives streaming data via a shared WebSocket connection. Data is processed in a Web Worker (downsampling, aggregation) to keep the main thread free. The chart engine renders on Canvas 2D using requestAnimationFrame, batching updates across all visible charts. The dashboard layout uses a CSS Grid with drag-and-drop repositioning. Tooltips use a shared crosshair that syncs across charts on the same time axis.',
      diagram: `WebSocket (streaming) -> Data Router -> Per-Chart Ring Buffer
                                                          |
                                              Web Worker (downsample, aggregate)
                                                          |
                                              Chart Engine (Canvas 2D) -> requestAnimationFrame
                                                          |
                                              Dashboard Grid Layout (drag-and-drop)
                                                          |
                                              Crosshair Manager (synced tooltips)`,
    },
    deepDive: {
      sections: [
        {
          title: 'Canvas Rendering for Performance',
          content: `Charts use Canvas 2D (not SVG) because SVG DOM nodes become prohibitively expensive at 10K+ data points. Each chart renders into its own canvas element. The render pipeline: (1) Clear canvas. (2) Draw axes and grid lines. (3) Draw data series as a single path (ctx.beginPath -> moveTo/lineTo for all points -> stroke). (4) Draw threshold overlays. (5) Draw tooltip crosshair if active. For 10K points, this completes in ~3-5ms. We use requestAnimationFrame to batch all chart redraws within the same frame, staggering heavy charts across frames if total exceeds 12ms.`,
        },
        {
          title: 'Data Streaming and Ring Buffers',
          content: `Each chart maintains a ring buffer (typed Float64Array) of fixed size (e.g., 10K slots). New data points overwrite the oldest entry. This gives O(1) append with bounded memory. When the time window changes (user zooms out to 7 days), we fetch historical data from the API and populate a new buffer. The streaming connection sends differential updates — only new points since the last push. On disconnect/reconnect, the client sends its latest timestamp and receives a backfill.`,
        },
        {
          title: 'Web Worker Data Processing',
          content: `Raw time-series data often exceeds what can be meaningfully rendered (100K points for a 7-day view at 1s resolution). A dedicated Web Worker performs: (1) Downsampling via LTTB (Largest Triangle Three Buckets) algorithm — reduces to viewport-width number of points while preserving visual shape. (2) Aggregation (avg, max, p99) for group-by queries. (3) Anomaly detection for alert threshold evaluation. The worker communicates via transferable ArrayBuffers to avoid serialization overhead.`,
        },
        {
          title: 'Synchronized Crosshair and Tooltips',
          content: `When hovering over one chart, all charts on the same time axis show a crosshair at the corresponding timestamp. Implementation: a shared CrosshairManager listens to mousemove on any chart canvas, converts pixel X to timestamp, and broadcasts to all chart instances. Each chart performs a binary search to find the nearest data point and renders its own tooltip. This happens within a single requestAnimationFrame to avoid staggered rendering. The tooltip overlay is a separate lightweight canvas layer above the data canvas.`,
        },
      ],
    },
    tradeoffs: {
      decisions: [
        {
          decision: 'Chart rendering technology',
          option1: 'Canvas 2D (fast, pixel-level control, no DOM overhead)',
          option2: 'SVG (accessible, styleable, but slow at high point counts)',
          chosen: 'Canvas 2D',
          why: '10K+ data points per chart makes SVG impractical; Canvas renders the same data in 5ms vs 500ms for SVG DOM manipulation',
        },
        {
          decision: 'Data processing location',
          option1: 'Web Worker (off-main-thread, no jank, transfer overhead)',
          option2: 'Main thread (simpler, but blocks rendering)',
          chosen: 'Web Worker',
          why: 'Downsampling 100K points takes 50-100ms — unacceptable on main thread; transfer overhead of ArrayBuffers is negligible',
        },
        {
          decision: 'Streaming protocol',
          option1: 'WebSocket (bidirectional, multiplexed across charts)',
          option2: 'SSE (simpler, HTTP-native, one-directional)',
          chosen: 'WebSocket',
          why: 'Need to subscribe/unsubscribe to specific metrics dynamically as user adds/removes widgets; bidirectional control is essential',
        },
      ],
    },
    scalability: {
      bottlenecks: [
        'GPU memory exhaustion with 50+ canvas contexts',
        'Main thread congestion when all charts update simultaneously',
        'Memory leaks from chart instances not properly disposed',
        'Network bandwidth when dashboards have many high-frequency metrics',
      ],
      solutions: [
        'Render only visible charts (IntersectionObserver); offscreen charts pause rendering and release canvas context',
        'Stagger chart renders across frames — max 5 charts per requestAnimationFrame cycle',
        'Implement strict dispose lifecycle — clear buffers, terminate workers, release canvas on widget removal',
        'Server-side aggregation at appropriate resolution; client requests 1s data only for live view, 1min for historical',
      ],
    },
  },
  externalLinks: [
    { title: 'Grafana Frontend Architecture', url: 'https://grafana.com/blog/2019/03/06/the-story-of-how-we-migrated-grafana-frontend-from-angular-to-react/', type: 'article' },
    { title: 'Canvas Performance Tips (MDN)', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas', type: 'documentation' },
    { title: 'LTTB Downsampling Algorithm', url: 'https://skemman.is/bitstream/1946/15343/3/SS_MSthesis.pdf', type: 'article' },
  ],
}
