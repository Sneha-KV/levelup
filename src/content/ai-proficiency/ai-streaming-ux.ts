import { Topic } from '@/types/domain'

export const aiStreamingUx: Topic = {
  slug: 'ai-streaming-ux',
  name: 'Streaming & AI UX',
  description: 'Build responsive AI interfaces with token streaming, progressive rendering, and graceful error recovery',
  domainSlug: 'ai-proficiency',
  category: 'production',
  difficulty: 'intermediate',
  estimatedMinutes: 35,
  prerequisites: ['prompt-engineering', 'model-selection'],
  relatedTopics: ['ai-observability', 'agent-architecture'],
  tags: ['streaming', 'sse', 'ux', 'latency', 'vercel-ai-sdk', 'progressive-rendering', 'error-recovery'],
  learn: {
    sections: [
      {
        id: 'streaming-fundamentals',
        title: 'Token Streaming: SSE, WebSockets, and Protocol Choices',
        type: 'text',
        content: {
          body: 'LLM inference generates tokens sequentially at 30-100 tokens/second. Without streaming, users wait 5-30 seconds for a complete response. Token streaming delivers tokens as they are generated, providing immediate feedback and reducing perceived latency by 80%+. The primary protocol is Server-Sent Events (SSE) over HTTP — simpler than WebSockets, natively supports the unidirectional flow of LLM generation, and works through CDNs and proxies without special configuration.',
          keyPoints: [
            'SSE (Server-Sent Events): HTTP-based, unidirectional (server → client), auto-reconnects, supports event types. The standard for LLM streaming — used by OpenAI, Anthropic, and most providers. Content-Type: text/event-stream',
            'Time-to-first-token (TTFT) is the critical UX metric: the time from request to first visible token. Typically 200ms-2s depending on model, prompt length, and provider load. Optimization: prompt caching, smaller models, edge routing',
            'Streaming format: each SSE event carries a delta (partial token or chunk). The client accumulates deltas into the full response. Events include: content delta, tool_use start/delta/stop, message_start, message_stop',
            'WebSocket alternative: necessary for bidirectional communication (voice, real-time collaboration) but overkill for standard chat. Adds connection management complexity. Use SSE unless you need client-to-server streaming.',
          ],
          realWorld: 'ChatGPT, Claude.ai, and Gemini all use SSE for token streaming. The Anthropic Messages API streams via SSE with structured events (content_block_start, content_block_delta, content_block_stop). Vercel AI SDK abstracts streaming protocols behind a unified interface.',
        },
      },
      {
        id: 'progressive-rendering',
        title: 'Progressive Rendering and Perceived Latency',
        type: 'text',
        content: {
          body: 'Streaming tokens is only the transport layer — how those tokens are rendered into a responsive UI determines the user experience. Progressive rendering techniques include: immediate Markdown parsing as tokens arrive, smooth character-by-character animation, skeleton states for structured outputs, and optimistic UI for predictable response patterns. The goal is to make the AI feel fast and alive, even when total generation takes 10+ seconds.',
          keyPoints: [
            'Incremental Markdown rendering: parse Markdown progressively as tokens stream in — headings, bold, code blocks render as soon as their syntax is complete. Libraries like react-markdown handle partial Markdown gracefully',
            'Character animation: buffer a few tokens and render with slight delay (20-50ms/character) for a natural typing effect — this smooths out token delivery jitter and creates a more human feel',
            'Skeleton states for structured output: when generating JSON, tables, or code, show a skeleton/placeholder that fills in progressively. Users perceive structure immediately even before content arrives',
            'Perceived latency reduction: show a blinking cursor or typing indicator within 100ms of request. Users perceive the system as responsive even before the first token arrives (TTFT). The threshold for "feels instant" is <200ms to first visual feedback.',
          ],
          realWorld: 'ChatGPT renders Markdown progressively with smooth character animation. Notion AI shows a shimmering skeleton while generating. GitHub Copilot shows inline ghost text that appears character-by-character. Claude.ai renders code blocks with syntax highlighting as tokens stream.',
        },
      },
      {
        id: 'streaming-with-tool-use',
        title: 'Streaming with Tool Use and Multi-Step Flows',
        type: 'text',
        content: {
          body: 'AI agents that use tools create a UX challenge: the model generates a tool call, execution pauses while the tool runs, then the model continues with the result. Naive implementations show nothing during tool execution — a dead pause that confuses users. Good streaming UX shows the tool call intent immediately, provides progress indication during execution, and resumes text streaming seamlessly after the tool result returns.',
          keyPoints: [
            'Tool call streaming: stream the tool name and arguments as they generate ("Searching for..."), show a spinner/progress bar during tool execution, then resume streaming the response that incorporates tool results',
            'Parallel tool calls: when the model requests multiple tools simultaneously, show all tool calls in parallel with individual progress indicators. Render results as they complete (not waiting for all to finish)',
            'Agentic loops: for multi-step agent workflows (think → tool → observe → think → tool...), show a collapsible "thinking" section that reveals the agent reasoning process. Users should see progress even during complex reasoning.',
            'Vercel AI SDK streamUI: renders React components progressively — tool calls can render custom UI widgets (search results cards, data tables, charts) that stream into the conversation, not just text',
          ],
          realWorld: 'Claude.ai shows tool use as expandable cards inline with the response — you see "Using web search" with a spinner, then results appear. Perplexity shows source citations streaming in as the response generates. ChatGPT Canvas shows the document being edited in real-time as the tool executes.',
        },
      },
      {
        id: 'cancellation-error-recovery',
        title: 'Cancellation, Timeouts, and Error Recovery Mid-Stream',
        type: 'text',
        content: {
          body: 'Production AI UX must handle the unhappy paths gracefully: users cancel mid-generation, API connections drop, rate limits hit, or the model enters a degenerate loop. Each failure mode requires specific UX treatment that preserves user trust and enables recovery without losing context.',
          keyPoints: [
            'User cancellation: provide a visible "Stop generating" button. On click: abort the SSE connection (AbortController), preserve partial output rendered so far, and enable "Continue from here" or "Regenerate". Do NOT discard the partial response — users often cancel because they see enough',
            'Connection drops: detect SSE disconnection (onerror event), show "Connection interrupted — retrying..." with exponential backoff. If reconnection succeeds, ideally resume from the last received token (requires server-side session state or idempotent retry with offset)',
            'Rate limit handling: on 429 responses, show "High demand — your request is queued" with estimated wait time. Implement client-side request queuing with user-visible position. Never silently retry in a tight loop.',
            'Degenerate output detection: monitor for repetitive token patterns (model stuck in a loop), excessive length (runaway generation), or safety-filtered content. Auto-stop and offer "Try again with different approach" rather than showing garbage output.',
          ],
          realWorld: 'Claude.ai preserves partial responses on stop and offers "Continue" to resume. ChatGPT shows "Network error" with a "Regenerate" button that retries the full request. Cursor handles connection drops gracefully with automatic retry and diff recovery in its code editing UI.',
        },
      },
      {
        id: 'ai-ux-patterns',
        title: 'AI UX Design Patterns and Interaction Models',
        type: 'text',
        content: {
          body: 'Beyond streaming mechanics, great AI UX requires thoughtful interaction design: setting appropriate expectations about AI capabilities, providing transparency into the generation process, enabling user control over output, and gracefully handling the boundary between AI confidence and uncertainty. These patterns apply across chat interfaces, code assistants, writing tools, and embedded AI features.',
          keyPoints: [
            'Confidence communication: surface model uncertainty visually — use language like "I think" vs "I am confident" or visual indicators (confidence bars, citation counts). Never present uncertain information with the same confidence as well-grounded facts.',
            'Regeneration and branching: allow users to regenerate from any point in the conversation (not just the last message). Support branching — try multiple approaches simultaneously and pick the best one. This maps to temperature/sampling variations.',
            'Inline editing and refinement: after generation completes, allow users to highlight specific sections and request changes ("make this more concise", "add an example here") without regenerating the entire response. Vercel AI SDK supports this with experimental_output.',
            'Progressive disclosure of complexity: start with simple output and allow users to drill deeper. Show a summary first, then "Show more detail" or "Show sources". This reduces cognitive load while maintaining access to full information.',
          ],
          realWorld: 'Notion AI allows inline selection and "Ask AI" to modify specific paragraphs. GitHub Copilot shows multiple suggestions on Tab that users can cycle through. Anthropic Claude artifacts render full applications inline with the ability to iterate on specific parts.',
        },
      },
    ],
  },
  visualize: {
    type: 'streaming-ux-viz',
    description: 'Compare different streaming and rendering strategies side-by-side, seeing how they affect perceived responsiveness and user experience',
    controls: [
      {
        id: 'rendering-mode',
        type: 'select',
        label: 'Rendering Strategy',
        options: ['no-streaming', 'raw-token-stream', 'animated-characters', 'progressive-markdown'],
        defaultValue: 'progressive-markdown',
      },
      {
        id: 'ttft-ms',
        type: 'slider',
        label: 'Time to First Token (ms)',
        min: 100,
        max: 3000,
        defaultValue: 500,
      },
      {
        id: 'tokens-per-second',
        type: 'slider',
        label: 'Tokens per Second',
        min: 10,
        max: 150,
        defaultValue: 60,
      },
      {
        id: 'show-tool-calls',
        type: 'toggle',
        label: 'Include Tool Use',
        defaultValue: false,
      },
    ],
    scenarios: [
      {
        name: 'Fast Chat (Small Model)',
        description: 'Low latency, high throughput — minimal streaming benefit but animation adds polish',
        config: { renderingMode: 'animated-characters', ttftMs: 200, tokensPerSecond: 120, showToolCalls: false },
      },
      {
        name: 'Complex Reasoning (Large Model)',
        description: 'Higher TTFT and slower generation — streaming is critical for perceived responsiveness',
        config: { renderingMode: 'progressive-markdown', ttftMs: 1500, tokensPerSecond: 40, showToolCalls: false },
      },
      {
        name: 'Agent with Tool Use',
        description: 'Multi-step flow with pauses for tool execution — requires progress indicators and status updates',
        config: { renderingMode: 'progressive-markdown', ttftMs: 800, tokensPerSecond: 60, showToolCalls: true },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-streaming-architecture',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'Design the frontend streaming architecture for an AI writing assistant (similar to Notion AI or Jasper). The assistant supports: (1) inline text generation (continue writing from cursor), (2) selection-based commands (rewrite, expand, summarize selected text), (3) full document generation from outline, and (4) chat-based revisions ("make the intro more engaging"). The app is built with Next.js and must work on mobile (3G connections) and desktop. Users report that the current prototype feels "laggy and unresponsive" with a 3-second blank stare before anything appears. Design the streaming UX that makes it feel instant and responsive.',
        requirements: [
          'Design the streaming protocol and client architecture: SSE connection management, token buffering, and progressive rendering pipeline',
          'Specify UX for each of the four interaction modes — how streaming manifests differently for inline completion vs full document generation vs chat',
          'Handle mobile/poor-network gracefully: connection resilience, offline detection, partial content preservation, and bandwidth-adaptive rendering',
          'Design the cancellation and error recovery UX for each mode — what happens when users stop, network drops, or the model outputs something unexpected',
          'Define performance budgets: time-to-first-visual-feedback, time-to-first-token rendered, and perceived responsiveness targets that make the system feel "instant"',
        ],
        hints: [
          'For the 3-second blank stare: immediately show a typing indicator or skeleton (within 100ms of request). Buffer the first few tokens and animate them smoothly rather than popping in a chunk all at once.',
          'For inline completion: render ghost text (semi-transparent) that the user can accept with Tab — similar to Copilot. Stream tokens into the ghost text progressively.',
          'For mobile/3G: implement a token buffer that smooths delivery jitter. On 3G, tokens may arrive in bursts. Buffer 200ms of tokens and render them at a consistent animation rate rather than showing bursts and pauses.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'streaming-ux-tradeoffs',
        difficulty: 'intermediate',
        question: 'You are building an AI code assistant (IDE extension) that streams code completions inline. The completion appears as ghost text that the user accepts with Tab. Current problems: (1) On slow connections, ghost text appears in visible chunks (3-5 tokens at a time) creating a distracting flickering effect, (2) When the model generates multi-line completions (10+ lines), users cannot see what is being generated below the fold, (3) Users frequently cancel (40% cancellation rate) because completions go in unwanted directions but they do not realize early enough, and (4) Tool-augmented completions (that reference other files) have a 2-second pause with no feedback while the tool runs. Propose solutions for each problem and design the overall streaming UX that balances responsiveness, clarity, and user control.',
        rubric: [
          { dimension: 'Flickering Solution', criteria: 'Proposes token buffering with smooth animation: accumulate tokens for 100-200ms and render at a fixed rate (character-by-character or word-by-word) regardless of network delivery pattern. This eliminates jitter without adding perceptible delay.' },
          { dimension: 'Multi-Line Visibility', criteria: 'Proposes progressive reveal: show first 2-3 lines inline, with a subtle indicator (e.g., "▼ 8 more lines") that the user can preview with a hover/shortcut. Alternatively, show a minimap/preview window for long completions.' },
          { dimension: 'Early Cancellation', criteria: 'Proposes confidence/direction signals: show the "intent" of the completion early (e.g., first line appears faster with slight delay before continuing). Let users see the direction and cancel before full generation. Consider showing the first complete logical unit (statement/expression) before continuing.' },
          { dimension: 'Tool Use Feedback', criteria: 'Shows what tool is running and why: "Reading utils.ts for context..." with a subtle inline indicator. If possible, stream partial results from the tool to show progress. Never leave a 2-second gap with zero feedback.' },
          { dimension: 'Holistic UX Design', criteria: 'Addresses the system as a whole: performance budgets (TTFT < 300ms, cancel-to-clear < 50ms), keyboard-driven workflow (Tab accept, Esc cancel, Alt+] for next suggestion), and graceful degradation on poor connections.' },
        ],
        referenceSolution: `**Problem 1: Flickering Ghost Text**
Solution: Client-side token buffer with smooth rendering
- Implement a 150ms buffer that accumulates incoming tokens before rendering
- Render buffered tokens at a fixed rate: 1 character per 15ms (approximately 66 chars/second, matching a fast typing speed)
- This completely eliminates network jitter from the visual output
- On fast connections (tokens arrive faster than render rate): buffer grows slightly, rendering stays smooth
- On slow connections (tokens arrive slower than render rate): buffer empties, rendering pauses briefly then resumes when new tokens arrive
- Visual effect: smooth, consistent character-by-character appearance regardless of network conditions
- Implementation: requestAnimationFrame loop that pulls from a token queue at a fixed rate

**Problem 2: Multi-Line Completion Visibility**
Solution: Progressive reveal with peek preview
- Initially show only the first 3 lines of ghost text inline at the cursor position
- Below line 3, show a subtle "⋯ +N lines" indicator in the gutter
- Keyboard shortcut (Ctrl+Shift+Space or hover) expands a floating preview panel showing the full completion with syntax highlighting
- The preview panel appears below/beside the current viewport, not obscuring existing code
- Accept behavior: Tab accepts all lines, Ctrl+Tab accepts only the visible lines (partial accept)
- Alternative approach: show a minimap-style preview in the editor margin that gives a structural overview of the full completion

**Problem 3: High Cancellation Rate (40%)**
Solution: Early intent signaling + partial accept
- Phase 1: Stream and render the first complete statement/expression as fast as possible (skip the 150ms buffer for the first logical unit)
- Phase 2: After the first statement renders, add a 300ms pause before continuing generation — this gives users time to evaluate the direction
- Visual signal: after the first logical unit, show a subtle dimming or "..." indicating "more coming" — users can Tab to accept what is shown or Esc to cancel
- Partial accept: Tab accepts the current visible ghost text. If more is being generated, the accepted text becomes real and generation continues from the new position
- Direction preview: show the next line in even lighter ghost text (30% opacity vs 50%) as a "preview of what is coming" — users can cancel before it fully renders
- Result: users cancel earlier (less wasted computation) and can accept partial completions (useful completions even from "wrong direction" starts)

**Problem 4: Tool Execution Pause (2s)**
Solution: Progressive tool feedback inline
- When tool call starts: immediately show inline annotation "⟳ Reading utils.ts..." in a subtle inline widget at the ghost text position
- After 500ms: if tool is still running, expand to show "⟳ Reading utils.ts (analyzing 3 relevant functions...)" — show progress
- Tool result streaming: if the tool supports partial results, start showing ghost text as soon as partial context is available (speculative generation)
- Timeout handling: if tool takes >3s, show "Taking longer than usual..." with option to skip tool and generate without external context
- Implementation: the tool execution runs in parallel with a "warming" generation using only local context. If the tool completes quickly, discard the speculative generation and use the tool-augmented one. If slow, show the speculative generation as a fallback.

**Holistic UX Performance Budgets:**
- Time to first visual feedback: <100ms (show cursor blink change or subtle indicator)
- Time to first ghost character: <300ms (first character of completion visible)
- Cancel-to-clear latency: <16ms (single frame — ghost text disappears instantly on Esc)
- Accept-to-real latency: <16ms (ghost text becomes normal text instantly on Tab)
- Smooth rendering rate: 60-80 characters/second (matches fast human typing, feels natural)
- Maximum render lag (buffer fullness): 500ms (never more than 500ms behind the generation)

**Keyboard-Driven Workflow:**
- Tab: accept visible completion (or partial if multi-line)
- Esc: cancel and dismiss ghost text
- Alt+]: show next alternative suggestion (sample with different temperature)
- Ctrl+→: accept next word only (word-by-word acceptance for cautious users)
- Ctrl+Shift+Space: peek full multi-line completion in preview panel`,
        keyPoints: [
          'Token buffering with fixed-rate rendering eliminates network jitter — the visual experience should be independent of network conditions',
          'Multi-line completions need progressive disclosure: show the beginning inline, let users preview the rest on demand',
          'High cancellation rates indicate users see the wrong direction too late — stream the first logical unit faster and add a micro-pause for evaluation',
          'Tool execution pauses need immediate visual feedback — 2 seconds of nothing feels broken; 2 seconds with progress indication feels acceptable',
          'Performance budgets should be defined in terms of user perception thresholds: 100ms for feedback, 300ms for content, 16ms for direct manipulation responses',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Vercel AI SDK Documentation: Streaming', url: 'https://sdk.vercel.ai/docs/ai-sdk-ui/streaming', type: 'documentation' },
    { title: 'Anthropic API: Streaming Messages', url: 'https://docs.anthropic.com/en/api/messages-streaming', type: 'documentation' },
    { title: 'MDN: Server-Sent Events (SSE)', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events', type: 'documentation' },
    { title: 'Nielsen Norman Group: AI UX Design Patterns', url: 'https://www.nngroup.com/articles/ai-tools-ux/', type: 'article' },
    { title: 'Guillermo Rauch: Why Streaming LLMs Matters for UX', url: 'https://vercel.com/blog/ai-sdk-3-generative-ui', type: 'article' },
  ],
}
