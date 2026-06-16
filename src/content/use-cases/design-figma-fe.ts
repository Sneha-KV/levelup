import { UseCase } from '@/types/domain'

export const designFigmaFe: UseCase = {
  slug: 'design-figma-fe',
  name: 'Design Figma (Frontend)',
  description: 'Design the frontend architecture of a browser-based design tool — covering canvas rendering with WebGL, multiplayer collaboration, plugin system, and performance at scale.',
  difficulty: 'advanced',
  estimatedMinutes: 60,
  company: ['Figma', 'Canva', 'Miro'],
  relatedTopics: ['webgl', 'canvas-rendering', 'websockets', 'plugin-architecture'],
  tags: ['canvas', 'webgl', 'multiplayer', 'plugin-system', 'scene-graph', 'wasm'],
  flow: {
    requirements: {
      functional: [
        'Render vector shapes, text, images on a zoomable infinite canvas',
        'Real-time multiplayer — see other cursors and edits live',
        'Layer hierarchy with grouping, boolean operations, masks',
        'Plugin API allowing third-party extensions',
        'Export to PNG, SVG, PDF at arbitrary resolutions',
        'Component system with overrides and variants',
      ],
      nonFunctional: [
        '60fps pan/zoom even with 10,000+ objects on canvas',
        'Multiplayer latency < 100ms for edit propagation',
        'Initial file load < 3s for a 500-object design',
        'Undo/redo across all operations with < 16ms response',
        'Plugin execution sandboxed — cannot crash the main editor',
        'Works across Chrome, Firefox, Safari with consistent rendering',
      ],
      clarifyingQuestions: [
        'Rendering target? (Answer: WebGL for performance, Canvas 2D fallback)',
        'How many objects per file? (Answer: Typical 500-2000, stress test 50K)',
        'Plugin execution model? (Answer: Sandboxed iframe with message-passing API)',
        'Offline support needed? (Answer: No, requires connection for multiplayer)',
        'Target for text rendering? (Answer: Custom glyph rendering via signed distance fields)',
      ],
    },
    estimation: {
      assumptions: [
        'Scene graph: 2000 objects, each ~500 bytes metadata = 1MB',
        'Texture atlas for rendered objects: 50-200MB GPU memory',
        'WebSocket messages per edit: ~200 bytes',
        '10 concurrent editors: 50 ops/second',
      ],
      calculations: [
        { label: 'Draw calls per frame (naive)', value: '2000 objects = 2000 draw calls (too slow)' },
        { label: 'Draw calls with batching', value: 'Batch by material/type -> 20-50 draw calls (60fps achievable)' },
        { label: 'GPU memory for textures', value: '~100MB typical (within 512MB WebGL budget)' },
        { label: 'Frame budget', value: '16.6ms per frame at 60fps' },
      ],
    },
    highLevel: {
      components: [
        'WebGL Renderer (custom or via PixiJS)',
        'Scene Graph (ECS or tree-based)',
        'Viewport Manager (pan, zoom, culling)',
        'CRDT Sync Engine (multiplayer state)',
        'Undo/Redo Command Stack',
        'Plugin Sandbox (iframe + postMessage)',
        'UI Layer (React overlays for panels/toolbar)',
        'Export Pipeline (offscreen canvas)',
      ],
      description: 'The editor separates the rendering engine (WebGL) from the UI chrome (React). The scene graph holds all objects in a spatial data structure. On each frame, the viewport manager determines visible objects (frustum culling), the renderer batches them by type, and draws in a single pass. Multiplayer syncs the scene graph via CRDTs. The React UI layer floats above the canvas for toolbars, property panels, and layer lists.',
      diagram: `React UI (panels, toolbar) -- overlays on top of -->
Canvas (WebGL) <- Renderer <- Scene Graph (ECS)
                                    |
                         CRDT Sync (WebSocket) -> Server -> Other Clients
                                    |
                         Plugin Sandbox (iframe) <-> postMessage API`,
    },
    deepDive: {
      sections: [
        {
          title: 'Rendering Pipeline',
          content: `The renderer uses WebGL2 with instanced rendering. Objects are grouped into batches by type (rectangles, ellipses, paths, text, images). Each batch is drawn in a single instanced draw call — 2000 rectangles = 1 draw call, not 2000. For vector paths, we tessellate to triangles at zoom-dependent LOD and cache the geometry. Text uses signed distance field (SDF) rendering for crisp text at any zoom level without re-rasterization. Frame budget: culling (1ms) + sort/batch (1ms) + GPU draw (8ms) + compositing (2ms) = ~12ms, well within 16.6ms.`,
        },
        {
          title: 'Scene Graph and Spatial Indexing',
          content: `I would use an Entity-Component-System (ECS) pattern for the scene graph. Each object is an entity with components: Transform, Appearance, Constraints, etc. A spatial index (R-tree) enables O(log n) viewport queries — only objects intersecting the current viewport are sent to the renderer. On zoom/pan, we query the R-tree and update the render list. This makes 50K objects feasible since we only ever render the ~500 visible ones.`,
        },
        {
          title: 'Multiplayer with CRDTs',
          content: `Each property of each object is a CRDT register (last-writer-wins with vector clocks). Moving an object updates its transform register; changing fill updates appearance. Structural changes (add/remove/reorder layers) use a CRDT sequence type. This approach avoids conflicts at the property level — two users can edit different properties of the same object without conflict. The CRDT state is synced via a binary WebSocket protocol for compactness.`,
        },
        {
          title: 'Plugin Sandboxing',
          content: `Plugins run in a hidden iframe with a restricted CSP (no network access, no DOM access). They communicate with the main editor via a structured postMessage API that exposes a read/write interface to the scene graph. The API is async by design: plugin calls like figma.currentPage.selection return promises. A permissions model limits what plugins can access (read-only vs read-write, file-scoped vs page-scoped). Crashes in the iframe do not affect the editor.`,
        },
      ],
    },
    tradeoffs: {
      decisions: [
        {
          decision: 'Rendering technology',
          option1: 'WebGL (fast, complex, custom shaders)',
          option2: 'Canvas 2D (simpler, slower for complex scenes)',
          chosen: 'WebGL',
          why: 'Instanced rendering and custom shaders are essential for 60fps with thousands of objects; Canvas 2D cannot batch draw calls',
        },
        {
          decision: 'Scene graph structure',
          option1: 'ECS (flat, cache-friendly, fast iteration)',
          option2: 'Tree hierarchy (intuitive, matches layer panel)',
          chosen: 'Hybrid — ECS for rendering, tree for UI',
          why: 'ECS gives rendering performance; tree structure is needed for layer panel and group semantics',
        },
        {
          decision: 'Plugin execution model',
          option1: 'iframe sandbox (isolated, async, safe)',
          option2: 'Web Worker (faster, but shares origin)',
          chosen: 'iframe sandbox',
          why: 'Stronger isolation prevents plugins from accessing editor memory or user data; async overhead is acceptable for plugin use cases',
        },
      ],
    },
    scalability: {
      bottlenecks: [
        'GPU memory exhaustion with many high-res images',
        'Scene graph updates blocking the render loop',
        'WebSocket bandwidth with many concurrent editors making rapid changes',
        'Undo stack memory growth for long editing sessions',
      ],
      solutions: [
        'Texture streaming — load low-res thumbnails, fetch full-res on zoom-in; evict offscreen textures via LRU',
        'Move scene graph diffing to a Web Worker; post render-list to main thread each frame',
        'Server-side operation coalescing — batch rapid property changes (e.g., drag = many transform updates) into single broadcasts',
        'Compress undo stack — merge sequential same-property edits into a single undo entry',
      ],
    },
  },
  externalLinks: [
    { title: 'Figma - How We Built Multiplayer', url: 'https://www.figma.com/blog/how-figmas-multiplayer-technology-works/', type: 'article' },
    { title: 'WebGL Fundamentals', url: 'https://webglfundamentals.org/', type: 'documentation' },
    { title: 'Figma Engineering (Rendering)', url: 'https://www.figma.com/blog/building-a-professional-design-tool-on-the-web/', type: 'article' },
  ],
}
