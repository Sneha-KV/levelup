import { Topic } from '@/types/domain'

export const webWorkers: Topic = {
  slug: 'web-workers',
  name: 'Web Workers & Multi-Threading',
  description: 'Leverage dedicated workers, shared workers, and off-main-thread architectures to keep the UI responsive while performing heavy computation',
  domainSlug: 'frontend',
  category: 'advanced',
  difficulty: 'advanced',
  estimatedMinutes: 35,
  prerequisites: ['javascript-essentials', 'performance'],
  relatedTopics: ['performance', 'real-time', 'build-systems'],
  tags: ['web-workers', 'multi-threading', 'Comlink', 'SharedArrayBuffer', 'Atomics', 'off-main-thread'],
  learn: {
    sections: [
      {
        id: 'workers-fundamentals',
        title: 'The Single-Threaded Problem',
        type: 'text',
        content: {
          body: 'JavaScript runs on a single main thread that handles both UI rendering and computation. Any task blocking the main thread for >50ms causes jank — dropped frames, unresponsive inputs, and poor user experience. Web Workers provide true OS-level threads that run JS in parallel without blocking the UI.',
          keyPoints: [
            'The main thread handles DOM updates, event handlers, layout, paint, and JS execution — all competing for the same 16ms frame budget',
            'Web Workers run in a separate thread with their own event loop — no access to DOM, window, or document',
            'Communication between main thread and worker happens via postMessage (structured clone) or transferable objects (zero-copy)',
            'Workers have their own global scope (self/DedicatedWorkerGlobalScope) and can import scripts/modules',
            'Use cases: data parsing, image processing, crypto, search/filter over large datasets, WebAssembly computation',
          ],
          realWorld: 'Figma runs its entire canvas rendering engine in a Web Worker using WebAssembly. The main thread handles only UI chrome and input events, which is why Figma stays responsive even while rendering complex designs with thousands of layers.',
        },
      },
      {
        id: 'worker-types',
        title: 'Types of Workers',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Dedicated Workers',
              description: 'A worker thread owned by a single page/script. Created with new Worker(). Most common type — used for offloading computation from a specific page.',
              pros: ['Simple 1:1 relationship with creator', 'Full postMessage API', 'Can use ES modules (type: "module")', 'Supported in all modern browsers'],
              cons: ['Cannot be shared across tabs/windows', 'Each instance consumes OS thread resources', 'Communication overhead for small tasks'],
              bestFor: 'CPU-intensive tasks within a single page: data parsing, image manipulation, complex calculations',
            },
            {
              name: 'Shared Workers',
              description: 'A single worker instance shared across multiple tabs/windows/iframes of the same origin. Communication via MessagePort.',
              pros: ['Single instance serves all tabs — saves resources', 'Enables cross-tab state synchronization', 'Persistent across page navigations within same origin'],
              cons: ['More complex port-based communication', 'Debugging is harder (no DevTools per-tab visibility)', 'Limited browser support (no Safari until recently)'],
              bestFor: 'Cross-tab coordination: shared WebSocket connection, synchronized state, shared cache layer',
            },
            {
              name: 'Service Workers',
              description: 'A proxy worker that intercepts network requests. Lives independently of any page. Primarily used for offline/caching but can perform computation.',
              pros: ['Intercepts all network requests (fetch event)', 'Persists even when all tabs are closed', 'Enables offline support and push notifications', 'Background sync capability'],
              cons: ['Cannot access DOM', 'Lifecycle complexity (install/activate/fetch)', 'Only runs over HTTPS', 'Not designed for heavy computation'],
              bestFor: 'Network proxying, caching strategies, offline support, push notifications — not general computation',
            },
          ],
        },
      },
      {
        id: 'comlink-and-abstractions',
        title: 'Comlink & Developer Ergonomics',
        type: 'text',
        content: {
          body: 'Raw postMessage is verbose and error-prone — you manually serialize data, match request/response pairs, and handle errors. Comlink (by Google Chrome team) uses Proxy to make workers feel like async local objects, eliminating the boilerplate entirely.',
          keyPoints: [
            'Comlink wraps a worker and exposes its exports as async functions — calling worker.calculate(data) feels like a local call',
            'Under the hood, Comlink uses postMessage + MessageChannel + Proxy to map function calls to messages',
            'Transferable objects (ArrayBuffer, ImageBitmap, OffscreenCanvas) can be moved to workers with zero-copy transfer',
            'Comlink.transfer() marks objects for transfer instead of clone — the sender loses access but avoids copy overhead',
            'Alternative patterns: worker-loader (webpack), Partytown (offload third-party scripts), workerize-loader',
          ],
          realWorld: 'Google Sheets uses workers extensively for formula evaluation and cell recalculation. The UI thread never blocks while computing complex spreadsheet formulas across millions of cells.',
        },
      },
      {
        id: 'shared-memory',
        title: 'SharedArrayBuffer & Atomics',
        type: 'text',
        content: {
          body: 'SharedArrayBuffer allows multiple workers and the main thread to share the same memory region — true shared-memory parallelism. Atomics provides thread-safe operations (compare-and-swap, wait/notify) to coordinate access without race conditions.',
          keyPoints: [
            'SharedArrayBuffer is a fixed-length raw binary buffer accessible from multiple threads simultaneously',
            'Requires cross-origin isolation headers: Cross-Origin-Opener-Policy: same-origin and Cross-Origin-Embedder-Policy: require-corp',
            'Atomics.wait() blocks a worker until another thread calls Atomics.notify() — enables synchronization primitives',
            'Atomics.compareExchange() provides lock-free concurrent data structure building blocks',
            'Use cases: real-time audio processing, physics simulations, parallel data processing, WebAssembly multi-threading',
          ],
          realWorld: 'Figma uses SharedArrayBuffer with WebAssembly to share the document model between the render worker and the main thread. This avoids copying the entire document on every frame, enabling 60fps rendering of complex designs.',
        },
      },
      {
        id: 'off-main-thread-architecture',
        title: 'Off-Main-Thread Architectures',
        type: 'text',
        content: {
          body: 'An off-main-thread (OMT) architecture moves all business logic, state management, and data processing to workers. The main thread becomes a thin rendering layer that only handles DOM updates and user input — similar to a game engine architecture.',
          keyPoints: [
            'Main thread responsibilities: DOM rendering, event capture, animation frames — nothing else',
            'Worker responsibilities: state management, API calls, data transformation, validation, routing logic',
            'The main thread sends input events to the worker; the worker sends DOM patches/instructions back',
            'Frameworks exploring OMT: Partytown (third-party scripts), Neo.mjs (full app in worker), React off-screen rendering',
            'Trade-off: added latency for each message hop (typically <1ms) vs guaranteed UI responsiveness',
          ],
          realWorld: 'Google Maps uses an OMT architecture — tile decoding, route calculation, and geocoding all happen in workers. The main thread only manages the canvas rendering and touch/mouse input handling.',
        },
      },
    ],
  },
  visualize: {
    type: 'web-workers-viz',
    description: 'Visualize main thread vs worker thread execution — see how offloading computation prevents UI jank and dropped frames',
    controls: [
      {
        id: 'task-duration',
        type: 'slider',
        label: 'Task Duration (ms)',
        min: 10,
        max: 2000,
        defaultValue: 500,
      },
      {
        id: 'execution-mode',
        type: 'select',
        label: 'Execution Mode',
        options: ['main-thread', 'dedicated-worker', 'shared-worker', 'worker-pool'],
        defaultValue: 'dedicated-worker',
      },
      {
        id: 'transfer-mode',
        type: 'select',
        label: 'Data Transfer',
        options: ['structured-clone', 'transferable', 'shared-array-buffer'],
        defaultValue: 'structured-clone',
      },
      {
        id: 'show-frame-drops',
        type: 'toggle',
        label: 'Show frame drops',
        defaultValue: true,
      },
    ],
    scenarios: [
      {
        name: 'Image Processing Pipeline',
        description: 'Apply filters to a large image — compare main-thread blocking vs worker offloading',
        config: { taskDuration: 1000, executionMode: 'dedicated-worker', transferMode: 'transferable', showFrameDrops: true },
      },
      {
        name: 'Large Dataset Sort',
        description: 'Sort 1M records — see UI freeze on main thread vs smooth worker execution',
        config: { taskDuration: 800, executionMode: 'dedicated-worker', transferMode: 'structured-clone', showFrameDrops: true },
      },
      {
        name: 'Shared Memory Coordination',
        description: 'Multiple workers reading/writing shared buffer — visualize Atomics synchronization',
        config: { taskDuration: 200, executionMode: 'worker-pool', transferMode: 'shared-array-buffer', showFrameDrops: false },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'worker-architecture',
        type: 'canvas',
        difficulty: 'advanced',
        prompt: 'Design an off-main-thread architecture for a collaborative spreadsheet application (like Google Sheets). The app must handle: formula evaluation across 1M+ cells, real-time collaboration (multiple users editing simultaneously), undo/redo history, and cell formatting/rendering. Design how you split responsibilities between main thread and workers, how workers communicate, and how you handle shared state.',
        requirements: [
          'Define the worker topology: which workers exist, what each is responsible for, and how they communicate',
          'Design the formula evaluation engine — how it parallelizes across cells and handles dependency chains',
          'Handle real-time collaboration: how edits from other users are processed without blocking the UI',
          'Address data transfer strategy: when to use structured clone vs transferable objects vs SharedArrayBuffer',
          'Plan for graceful degradation: what happens if SharedArrayBuffer is unavailable (no cross-origin isolation)',
        ],
        hints: [
          'Consider a worker topology with: 1) Formula worker (evaluates cell expressions), 2) Collaboration worker (handles OT/CRDT and WebSocket), 3) Rendering worker (computes visible cell layout). Main thread only paints and captures input.',
          'Formula dependency graphs can be partitioned — independent cell clusters can be evaluated in parallel across a worker pool. Use topological sort to determine evaluation order within a dependency chain.',
          'For SharedArrayBuffer: store the cell data grid as a typed array in shared memory. Workers read directly, use Atomics for write coordination. Fallback: use transferable ArrayBuffers with ownership passing.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'omt-design-challenge',
        difficulty: 'advanced',
        question: 'You are building a browser-based video editor (like CapCut or Clipchamp). The editor must: decode and render video frames at 30fps in a preview window, apply real-time visual effects (color grading, transitions), handle timeline scrubbing without lag, and export the final video — all without freezing the UI. Design the complete multi-threaded architecture. Address: which operations run in which workers, how you handle video frame data transfer (frames are ~8MB each at 4K), how you coordinate the rendering pipeline, and how you manage memory pressure when working with large video files.',
        rubric: [
          { dimension: 'Worker architecture', criteria: 'Clear separation of concerns across workers: decode, effects processing, preview rendering, export. Main thread is thin UI layer only' },
          { dimension: 'Frame data management', criteria: 'Uses transferable objects (ArrayBuffer) or SharedArrayBuffer for frame data. Explains why structured clone is impractical for 8MB frames at 30fps' },
          { dimension: 'Pipeline coordination', criteria: 'Describes a frame pipeline with double/triple buffering, producer-consumer coordination between decode and render workers' },
          { dimension: 'Memory management', criteria: 'Addresses memory pressure: frame pooling, eager release of decoded frames, streaming decode (not loading entire video into memory)' },
          { dimension: 'Graceful performance scaling', criteria: 'Adapts quality/framerate based on device capability. Drops preview quality before dropping frames' },
        ],
        referenceSolution: `**Worker Architecture:**
- Main Thread: UI chrome (timeline, controls, panels), input events, requestAnimationFrame for preview canvas
- Decode Worker: Uses WebCodecs VideoDecoder to decode compressed video frames on demand
- Effects Worker Pool (2-4 workers): Apply visual effects to decoded frames using OffscreenCanvas + WebGL
- Audio Worker: AudioWorklet for real-time audio processing and waveform generation
- Export Worker: Encodes final output using VideoEncoder, writes to File System Access API

**Frame Data Pipeline:**
1. User scrubs timeline → main thread sends target timestamp to Decode Worker
2. Decode Worker decodes frame → transfers ArrayBuffer (zero-copy) to Effects Worker
3. Effects Worker applies color grading, transitions via WebGL on OffscreenCanvas → transfers result to main thread
4. Main thread draws to preview canvas via transferControlToOffscreen or ImageBitmap

**Data Transfer Strategy:**
- Frame data (4K = ~8MB/frame): MUST use Transferable (ArrayBuffer transfer) — structured clone at 30fps = 240MB/s copying = impossible
- For effects pipeline: use OffscreenCanvas transferred to worker — GPU operations stay in worker thread
- Timeline metadata (small): structured clone is fine (<1KB)
- For export: SharedArrayBuffer ring buffer between decode and encode workers to avoid transfer overhead during batch processing

**Memory Management:**
- Frame pool: pre-allocate 10 ArrayBuffers, recycle them (producer-consumer ring buffer)
- Decode on demand: only decode frames within ±2s of playhead. Evict frames outside this window
- Large files: stream from disk via File System Access API + ReadableStream. Never load full video into memory
- Memory budget: cap at 500MB. If exceeded, reduce decode-ahead buffer and drop preview resolution
- Use WeakRef for cached decoded frames — allow GC to reclaim under memory pressure

**Performance Scaling:**
- Tier 1 (powerful): 4K decode, full effects pipeline, 30fps preview
- Tier 2 (mid): 1080p decode, reduced effects (skip expensive filters), 30fps
- Tier 3 (weak): 720p decode, minimal effects, 24fps, skip frames if behind
- Detect capability: benchmark a test frame decode+effect pass on init
- During playback: monitor frame delivery timing. If consistently late, drop to lower tier dynamically

**Graceful Degradation:**
- No SharedArrayBuffer: use Transferable ArrayBuffers with explicit ownership passing (slightly more coordination code)
- No WebCodecs: fall back to MediaSource Extensions or ffmpeg.wasm (slower)
- No OffscreenCanvas: apply effects on main thread at reduced resolution/framerate
- Single-core device: serialize pipeline (decode → effect → render) at reduced framerate`,
        keyPoints: [
          'Video editing requires true parallelism — a single main thread cannot decode, process effects, and render at 30fps simultaneously',
          'Frame data must use Transferable objects or SharedArrayBuffer — structured clone of 8MB frames 30x/second is infeasible',
          'A frame pool with pre-allocated buffers prevents GC pressure from constant allocation/deallocation',
          'The pipeline should gracefully degrade based on device capability rather than dropping frames or freezing the UI',
          'OffscreenCanvas enables GPU-accelerated effects in workers without main-thread involvement',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Using Web Workers - MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers', type: 'documentation' },
    { title: 'Comlink - Google Chrome Labs', url: 'https://github.com/GoogleChromeLabs/comlink', type: 'documentation' },
    { title: 'Off-main-thread Architecture - surma.dev', url: 'https://surma.dev/things/is-postmessage-slow/', type: 'article' },
    { title: 'SharedArrayBuffer and Atomics - MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer', type: 'documentation' },
  ],
}
