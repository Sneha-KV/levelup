import { UseCase } from '@/types/domain'

export const designSpreadsheetFe: UseCase = {
  slug: 'design-spreadsheet-fe',
  name: 'Design Spreadsheet Application (Frontend)',
  description: 'Design the frontend of a web-based spreadsheet — covering canvas-based grid rendering, formula engine, cell virtualization, and collaborative editing.',
  difficulty: 'advanced',
  estimatedMinutes: 60,
  company: ['Google', 'Airtable', 'Microsoft'],
  relatedTopics: ['canvas-rendering', 'virtualization', 'data-structures', 'collaborative-editing'],
  tags: ['spreadsheet', 'canvas', 'formula-engine', 'virtualization', 'cell-rendering', 'dependency-graph'],
  flow: {
    requirements: {
      functional: [
        'Grid with columns A-ZZ (702) and 1M+ rows',
        'Formula support: arithmetic, references (A1, A1:B10), built-in functions (SUM, VLOOKUP)',
        'Cell formatting: fonts, colors, borders, number formats, merge',
        'Copy/paste with formula reference adjustment (relative/absolute)',
        'Row/column resize, insert, delete, freeze panes',
        'Collaborative editing with cell-level locking',
      ],
      nonFunctional: [
        '60fps scrolling across 1M rows with populated data',
        'Formula recalculation < 100ms for a chain of 1000 dependent cells',
        'Cell edit to render < 16ms (instant keystroke feedback)',
        'Initial load < 2s for a 10K-cell populated sheet',
        'Memory usage < 200MB for a sheet with 100K populated cells',
        'Undo/redo across all operations with instant response',
      ],
      clarifyingQuestions: [
        'Grid size? (Answer: Effectively infinite — 702 columns, 1M+ rows)',
        'Formula complexity? (Answer: Support 100+ functions, cross-sheet references)',
        'Collaboration model? (Answer: Cell-level locking, not character-level CRDT)',
        'Rendering approach? (Answer: Canvas for the grid, DOM overlays for editing)',
        'Data storage format? (Answer: Sparse — only store non-empty cells)',
      ],
    },
    estimation: {
      assumptions: [
        'Visible viewport: ~20 rows x 10 columns = 200 cells',
        'Each cell render: text measurement + draw = ~0.05ms',
        'Sparse storage: 100K populated cells * 200 bytes = 20MB',
        'Formula dependency graph: average 5 dependents per formula cell',
      ],
      calculations: [
        { label: 'Viewport render time', value: '200 cells * 0.05ms = 10ms per frame (fits in 16.6ms budget)' },
        { label: 'Full recalculation (1000 formulas)', value: '1000 * 0.05ms eval = 50ms (acceptable)' },
        { label: 'Memory for cell data', value: '100K cells * 200B = 20MB (well under budget)' },
        { label: 'Scroll update frequency', value: '60fps = new viewport render every 16.6ms' },
      ],
    },
    highLevel: {
      components: [
        'Canvas Grid Renderer (viewport-based drawing)',
        'Cell Data Store (sparse map: key = "row,col")',
        'Formula Engine (parser + evaluator + dependency graph)',
        'Viewport Manager (visible range calculation)',
        'Selection Manager (ranges, multi-select, copy/paste)',
        'Cell Editor (DOM overlay on active cell)',
        'Column/Row Header Renderer',
        'Collaboration Layer (cell locking + sync)',
      ],
      description: 'The grid is rendered entirely on a Canvas element — no DOM per cell. A Viewport Manager tracks which rows/columns are visible given scroll offset and renders only those cells. The Cell Data Store is a sparse structure (only populated cells exist in memory). The Formula Engine maintains a dependency graph; when a cell changes, it topologically sorts dependents and recalculates in order. Editing happens in a DOM input overlay positioned above the active cell for native text editing behavior.',
      diagram: `Scroll Events -> Viewport Manager -> Canvas Grid Renderer (draws visible cells)
                                                          |
                                              Cell Data Store (sparse map) <-> Formula Engine
                                                          |                        |
                                              Selection Manager              Dependency Graph
                                                          |                  (topological recalc)
                                              Cell Editor (DOM overlay)
                                                          |
                                              Collaboration (WebSocket + cell locks)`,
    },
    deepDive: {
      sections: [
        {
          title: 'Canvas-Based Grid Rendering',
          content: `Using DOM for 1M+ cells is impossible. The entire grid is a single <canvas> element. On each frame: (1) Calculate visible row/col range from scroll position. (2) Draw gridlines for visible area. (3) For each visible cell, draw background (if formatted), then text (ctx.fillText). (4) Draw selection highlight, frozen pane borders. Text measurement (ctx.measureText) is expensive, so we cache cell text widths. For smooth scrolling, we use a "buffer zone" — render 2 extra rows/columns outside viewport and translate the canvas, only redrawing when the buffer is exhausted. This eliminates per-frame full redraws during smooth scrolling.`,
        },
        {
          title: 'Formula Engine Architecture',
          content: `The formula engine has three stages: (1) Parser — tokenizes "=SUM(A1:A10)*B1" into an AST using a recursive descent parser. (2) Dependency extraction — walks the AST to find all cell/range references, adds edges to the dependency graph. (3) Evaluator — walks the AST, resolving references to cell values. When cell A1 changes, the engine finds all transitive dependents via the dependency graph (topological sort) and recalculates them in order. Circular references are detected during topological sort (cycle detection) and show #CIRCULAR error.`,
        },
        {
          title: 'Sparse Data Storage',
          content: `With 1M rows * 702 columns = 700M potential cells, we cannot allocate an array. The data store uses a Map<string, CellData> where key = "row,col". CellData = { value, formula?, format?, computed? }. This means empty cells cost zero memory. Range operations (SUM(A1:A1000)) iterate over the map checking membership, or use a supplementary row-index for range queries. Column/row insertions require remapping keys — we batch these and use a coordinate translation layer to avoid rewriting all keys immediately.`,
        },
        {
          title: 'Collaborative Cell Locking',
          content: `Unlike Google Docs (character-level CRDTs), spreadsheets use cell-level locking for simplicity. When a user starts editing a cell, the client acquires a lock via WebSocket. Other users see the cell highlighted with the editor's color and cannot edit it simultaneously. On commit (Enter/Tab), the lock is released and the new value broadcasts to all clients. This avoids the complexity of CRDTs while providing adequate collaboration for spreadsheet workflows where concurrent edits to the same cell are rare.`,
        },
      ],
    },
    tradeoffs: {
      decisions: [
        {
          decision: 'Rendering technology',
          option1: 'Canvas (handles 1M rows, pixel-level control)',
          option2: 'DOM virtualization (accessible, simpler, limited scale)',
          chosen: 'Canvas with DOM overlay for editing',
          why: 'DOM cannot handle the scale (even virtualized, 200+ cells with formatting is expensive); Canvas gives consistent performance',
        },
        {
          decision: 'Formula recalculation strategy',
          option1: 'Incremental (recalculate only dependents via topo-sort)',
          option2: 'Full recalculation (simpler, predictable)',
          chosen: 'Incremental via dependency graph',
          why: 'Full recalc of 100K formulas would take seconds; incremental limits work to the affected subgraph',
        },
        {
          decision: 'Collaboration granularity',
          option1: 'Cell-level locking (simple, sufficient for spreadsheets)',
          option2: 'Character-level CRDT (complex, better for text-heavy)',
          chosen: 'Cell-level locking',
          why: 'Spreadsheet edits are cell-atomic (users rarely co-edit the same cell); locking is simpler and avoids CRDT overhead',
        },
      ],
    },
    scalability: {
      bottlenecks: [
        'Formula dependency chains causing cascading recalculations',
        'Large paste operations (10K cells) blocking the main thread',
        'Memory pressure with 100K+ formatted cells',
        'Canvas re-render cost during rapid scrolling',
      ],
      solutions: [
        'Batch formula recalculation in chunks (100 cells per frame) using requestIdleCallback for non-critical dependents',
        'Process large paste operations in a Web Worker; stream results back in batches for progressive rendering',
        'Compress format data — use format IDs referencing a shared format table instead of per-cell format objects',
        'Double-buffer canvas rendering — draw to offscreen canvas, then blit to visible canvas in one operation',
      ],
    },
  },
  externalLinks: [
    { title: 'Google Sheets Engineering', url: 'https://www.youtube.com/watch?v=N2GmXFYntRQ', type: 'video' },
    { title: 'Building a Spreadsheet Engine', url: 'https://jrsinclair.com/articles/2023/spreadsheet-engine/', type: 'article' },
    { title: 'Canvas Rendering Performance', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas', type: 'documentation' },
  ],
}
