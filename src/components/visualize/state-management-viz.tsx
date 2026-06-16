'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface StateManagementVizProps {
  pattern: string
  componentCount: number
  showRerenders: boolean
  mutationType: string
}

interface TreeNode {
  id: string
  label: string
  depth: number
  children: string[]
  subscribes: boolean
  rerendered: boolean
}

function buildTree(depth: number): TreeNode[] {
  const nodes: TreeNode[] = []
  const maxPerLevel = [1, 2, 3, 4, 4, 5, 5, 6]

  function addNode(currentDepth: number, parentId: string | null) {
    if (currentDepth > depth) return
    const id = `node-${nodes.length}`
    const labels = ['App', 'Layout', 'Sidebar', 'Content', 'Header', 'List', 'Item', 'Button', 'Card', 'Modal', 'Form', 'Input']
    const node: TreeNode = {
      id,
      label: labels[nodes.length % labels.length],
      depth: currentDepth,
      children: [],
      subscribes: false,
      rerendered: false,
    }
    nodes.push(node)
    if (parentId) {
      const parent = nodes.find((n) => n.id === parentId)
      if (parent) parent.children.push(id)
    }

    const childCount = currentDepth === 0 ? 2 : Math.min(maxPerLevel[currentDepth] || 2, currentDepth < depth - 1 ? 2 : 1)
    for (let i = 0; i < childCount && nodes.length < 12; i++) {
      addNode(currentDepth + 1, id)
    }
  }

  addNode(0, null)
  return nodes
}

function getPatternFlow(pattern: string, mutationType: string, nodes: TreeNode[]): {
  flowSteps: string[]
  rerenderedIds: Set<string>
  subscribedIds: Set<string>
  storePosition: 'top' | 'side' | 'external' | 'distributed'
  arrows: { from: string; to: string; label: string; type: 'dispatch' | 'state' | 'subscribe' | 'cache' }[]
} {
  const rerenderedIds = new Set<string>()
  const subscribedIds = new Set<string>()
  let flowSteps: string[] = []
  let storePosition: 'top' | 'side' | 'external' | 'distributed' = 'side'
  const arrows: { from: string; to: string; label: string; type: 'dispatch' | 'state' | 'subscribe' | 'cache' }[] = []

  switch (pattern) {
    case 'redux': {
      storePosition = 'side'
      // In Redux, dispatching causes all connected components to check
      subscribedIds.add(nodes[0]?.id || '')
      if (nodes[2]) subscribedIds.add(nodes[2].id)
      if (nodes[3]) subscribedIds.add(nodes[3].id)

      if (mutationType === 'global-update') {
        // All subscribers re-render, plus their children
        nodes.forEach((n) => {
          if (subscribedIds.has(n.id)) {
            rerenderedIds.add(n.id)
            // Children of re-rendered nodes also re-render
            n.children.forEach((cid) => rerenderedIds.add(cid))
          }
        })
        flowSteps = [
          '1. Component dispatches action: dispatch({ type: "UPDATE" })',
          '2. Action flows to reducer (pure function)',
          '3. Reducer computes new state',
          '4. Store notifies ALL connected components',
          '5. Each subscriber runs selector, re-renders if value changed',
          '6. Re-rendered parents cause child re-renders (cascade)',
        ]
      } else {
        if (nodes[3]) rerenderedIds.add(nodes[3].id)
        flowSteps = [
          '1. Local update: only the dispatching component',
          '2. Selector returns same reference for others',
          '3. Minimal re-render (if selectors are granular)',
        ]
      }
      arrows.push(
        { from: 'component', to: 'store', label: 'dispatch(action)', type: 'dispatch' },
        { from: 'store', to: 'reducer', label: 'action', type: 'dispatch' },
        { from: 'reducer', to: 'store', label: 'new state', type: 'state' },
        { from: 'store', to: 'subscribers', label: 'notify', type: 'subscribe' },
      )
      break
    }
    case 'atomic': {
      storePosition = 'distributed'
      // Only the atom subscriber re-renders
      if (nodes[3]) {
        subscribedIds.add(nodes[3].id)
        rerenderedIds.add(nodes[3].id)
      }
      if (nodes[5]) {
        subscribedIds.add(nodes[5].id)
        if (mutationType === 'global-update') rerenderedIds.add(nodes[5].id)
      }

      flowSteps = [
        '1. Component updates atom: setAtom(newValue)',
        '2. ONLY components subscribed to that specific atom re-render',
        '3. Parent components are NOT affected (no cascade)',
        '4. Derived atoms recompute if their dependency changed',
        '5. Siblings/unrelated components stay untouched',
      ]
      arrows.push(
        { from: 'component', to: 'atom', label: 'setAtom()', type: 'dispatch' },
        { from: 'atom', to: 'subscribers', label: 'notify subscribers only', type: 'subscribe' },
      )
      break
    }
    case 'server-state': {
      storePosition = 'external'
      if (nodes[1]) subscribedIds.add(nodes[1].id)
      if (nodes[3]) subscribedIds.add(nodes[3].id)

      if (mutationType === 'optimistic-update') {
        if (nodes[3]) rerenderedIds.add(nodes[3].id)
        flowSteps = [
          '1. Mutation triggered: mutate(newData)',
          '2. Cache updated OPTIMISTICALLY (instant UI update)',
          '3. Request sent to server in background',
          '4. On success: cache confirmed, no additional render',
          '5. On error: cache ROLLED BACK to previous value, component re-renders',
          '6. Related queries invalidated and refetched',
        ]
      } else if (mutationType === 'server-mutation') {
        if (nodes[1]) rerenderedIds.add(nodes[1].id)
        if (nodes[3]) rerenderedIds.add(nodes[3].id)
        flowSteps = [
          '1. Mutation sent to server: mutate(data)',
          '2. Loading state shown while waiting',
          '3. Server responds with new data',
          '4. Query cache updated with server response',
          '5. All components using that cache key re-render with fresh data',
          '6. Related queries auto-invalidated (stale → refetch)',
        ]
      } else {
        if (nodes[3]) rerenderedIds.add(nodes[3].id)
        flowSteps = [
          '1. Cache becomes stale (staleTime exceeded)',
          '2. Component refocuses or refetchOnWindowFocus triggers',
          '3. Background refetch happens (stale data still shown)',
          '4. Fresh data arrives, cache updated',
          '5. Components re-render with new data',
        ]
      }
      arrows.push(
        { from: 'component', to: 'cache', label: 'useQuery / mutate', type: 'cache' },
        { from: 'cache', to: 'server', label: 'fetch / POST', type: 'dispatch' },
        { from: 'server', to: 'cache', label: 'response', type: 'state' },
        { from: 'cache', to: 'subscribers', label: 'cache update', type: 'subscribe' },
      )
      break
    }
    case 'state-machine': {
      storePosition = 'side'
      if (nodes[0]) subscribedIds.add(nodes[0].id)
      if (nodes[1]) {
        subscribedIds.add(nodes[1].id)
        rerenderedIds.add(nodes[1].id)
      }

      flowSteps = [
        '1. Event sent to machine: send("SUBMIT")',
        '2. Machine checks current state + event → determines transition',
        '3. Guard conditions evaluated (can we transition?)',
        '4. If valid: state transitions (idle → loading → success)',
        '5. Side effects (actions) execute: fetch data, update context',
        '6. Components subscribed to machine state re-render',
        '7. Invalid events in current state are IGNORED (impossible states prevented)',
      ]
      arrows.push(
        { from: 'component', to: 'machine', label: 'send(event)', type: 'dispatch' },
        { from: 'machine', to: 'machine', label: 'transition', type: 'state' },
        { from: 'machine', to: 'subscribers', label: 'new state', type: 'subscribe' },
      )
      break
    }
  }

  return { flowSteps, rerenderedIds, subscribedIds, storePosition, arrows }
}

export function StateManagementViz({ pattern, componentCount, showRerenders, mutationType }: StateManagementVizProps) {
  const [nodes] = useState(() => buildTree(componentCount))
  const [isAnimating, setIsAnimating] = useState(false)
  const [activeStep, setActiveStep] = useState(-1)
  const [showResult, setShowResult] = useState(false)

  const { flowSteps, rerenderedIds, subscribedIds, storePosition } = getPatternFlow(pattern, mutationType, nodes)

  useEffect(() => {
    setActiveStep(-1)
    setShowResult(false)
    setIsAnimating(false)
  }, [pattern, componentCount, mutationType])

  const triggerAnimation = useCallback(() => {
    setIsAnimating(true)
    setActiveStep(0)
    setShowResult(false)

    let step = 0
    const interval = setInterval(() => {
      step++
      if (step >= flowSteps.length) {
        clearInterval(interval)
        setShowResult(true)
        setIsAnimating(false)
        setActiveStep(flowSteps.length - 1)
      } else {
        setActiveStep(step)
      }
    }, 800)

    return () => clearInterval(interval)
  }, [flowSteps.length])

  const getSubtreeWidth = (nodeId: string): number => {
    const node = nodes.find((n) => n.id === nodeId)
    if (!node || node.children.length === 0) return 70
    const childrenWidth = node.children.reduce((sum, cid) => sum + getSubtreeWidth(cid), 0)
    const gaps = (node.children.length - 1) * 16
    return Math.max(70, childrenWidth + gaps)
  }

  const renderTree = (nodeId: string, x: number, y: number) => {
    const node = nodes.find((n) => n.id === nodeId)
    if (!node) return null

    const isSubscribed = subscribedIds.has(nodeId)
    const isRerendered = showRerenders && showResult && rerenderedIds.has(nodeId)
    const verticalGap = 80

    const childWidths = node.children.map((cid) => getSubtreeWidth(cid))
    const totalChildWidth = childWidths.reduce((s, w) => s + w, 0) + (node.children.length - 1) * 16
    let childStartX = x - totalChildWidth / 2

    return (
      <g key={nodeId}>
        {/* Connection lines to children */}
        {node.children.map((childId, i) => {
          const childX = childStartX + childWidths[i] / 2
          const childY = y + verticalGap
          const thisChildX = childX
          childStartX += childWidths[i] + 16

          return (
            <g key={`group-${nodeId}-${childId}`}>
              <motion.line
                x1={x}
                y1={y + 16}
                x2={thisChildX}
                y2={childY - 16}
                stroke="currentColor"
                strokeOpacity={0.2}
                strokeWidth={1}
                strokeDasharray={isSubscribed ? '0' : '4 2'}
              />
            </g>
          )
        })}

        {/* Node */}
        <motion.g
          animate={isRerendered ? { scale: [1, 1.15, 1] } : {}}
          transition={{ duration: 0.5, repeat: isRerendered ? 2 : 0 }}
        >
          <motion.rect
            x={x - 30}
            y={y - 14}
            width={60}
            height={28}
            rx={6}
            className={
              isRerendered
                ? 'fill-red-500/30 stroke-red-400'
                : isSubscribed
                ? 'fill-primary/20 stroke-primary'
                : 'fill-muted/40 stroke-border'
            }
            strokeWidth={isSubscribed ? 1.5 : 1}
            animate={isRerendered ? { fill: ['rgba(239,68,68,0.3)', 'rgba(239,68,68,0.1)', 'rgba(239,68,68,0.3)'] } : {}}
            transition={{ duration: 0.8, repeat: isRerendered ? 2 : 0 }}
          />
          <text
            x={x}
            y={y + 3}
            textAnchor="middle"
            className="fill-foreground text-[9px] font-medium"
          >
            {node.label}
          </text>
          {isSubscribed && (
            <circle cx={x + 26} cy={y - 10} r={4} className="fill-primary" />
          )}
          {isRerendered && showRerenders && (
            <motion.circle
              cx={x + 26}
              cy={y - 10}
              r={4}
              className="fill-red-500"
              animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
              transition={{ duration: 0.6, repeat: 2 }}
            />
          )}
        </motion.g>

        {/* Render children */}
        {(() => {
          let cx = x - totalChildWidth / 2
          return node.children.map((childId, i) => {
            const childX = cx + childWidths[i] / 2
            const childY = y + verticalGap
            cx += childWidths[i] + 16
            return renderTree(childId, childX, childY)
          })
        })()}
      </g>
    )
  }

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex items-center justify-between">
        <button
          onClick={triggerAnimation}
          disabled={isAnimating}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
            isAnimating
              ? 'bg-muted text-muted-foreground cursor-not-allowed'
              : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'
          }`}
        >
          {isAnimating ? 'Animating...' : 'Trigger State Update'}
        </button>
        <div className="flex gap-3 text-xs">
          {showRerenders && (
            <>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-red-500" />
                <span className="text-muted-foreground">Re-rendered</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-primary" />
                <span className="text-muted-foreground">Subscribed</span>
              </span>
            </>
          )}
          <span className="rounded-full bg-blue-500/10 px-2 py-1 text-blue-400">
            Re-renders: {showResult ? rerenderedIds.size : '?'}
          </span>
        </div>
      </div>

      {/* Visualization */}
      <div className="rounded-xl border bg-card/50 p-6">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            {pattern.replace('-', ' ')} Pattern — {mutationType.replace(/-/g, ' ')}
          </span>
        </div>

        <div className="flex gap-6">
          {/* Component Tree */}
          <div className="flex-1 flex justify-center">
            {(() => {
              const maxDepth = Math.max(...nodes.map((n) => n.depth)) + 1
              const svgHeight = maxDepth * 80 + 50
              const rootWidth = nodes.length > 0 ? getSubtreeWidth(nodes[0].id) : 300
              const svgWidth = Math.max(rootWidth + 60, 320)
              return (
                <svg width={svgWidth} height={svgHeight} viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="text-muted-foreground overflow-visible">
                  {nodes.length > 0 && renderTree(nodes[0].id, svgWidth / 2, 35)}
                </svg>
              )
            })()}
          </div>

          {/* Store/Cache indicator */}
          <div className="w-36 flex flex-col gap-2">
            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
              {pattern === 'redux' && 'Global Store'}
              {pattern === 'atomic' && 'Atoms'}
              {pattern === 'server-state' && 'Query Cache'}
              {pattern === 'state-machine' && 'Machine'}
            </div>

            {pattern === 'redux' && (
              <motion.div
                className="rounded-lg border-2 border-primary/40 bg-primary/5 p-3 space-y-2"
                animate={isAnimating ? { borderColor: ['hsl(var(--primary))', 'hsl(var(--primary) / 0.2)', 'hsl(var(--primary))'] } : {}}
                transition={{ duration: 1, repeat: isAnimating ? Infinity : 0 }}
              >
                <div className="text-[10px] font-mono text-foreground/70">{'{ count: 0,'}</div>
                <div className="text-[10px] font-mono text-foreground/70">{'  user: {...},'}</div>
                <div className="text-[10px] font-mono text-foreground/70">{'  items: [...] }'}</div>
                <div className="mt-2 text-[9px] text-primary">Single source of truth</div>
              </motion.div>
            )}

            {pattern === 'atomic' && (
              <div className="space-y-1.5">
                {['countAtom', 'userAtom', 'themeAtom'].map((atom, i) => (
                  <motion.div
                    key={atom}
                    className="rounded border border-primary/30 bg-primary/5 px-2 py-1"
                    animate={isAnimating && i === 0 ? { scale: [1, 1.05, 1], borderColor: ['hsl(var(--primary) / 0.3)', 'hsl(var(--primary))', 'hsl(var(--primary) / 0.3)'] } : {}}
                    transition={{ duration: 0.8 }}
                  >
                    <div className="text-[10px] font-mono text-foreground/70">{atom}</div>
                  </motion.div>
                ))}
                <div className="text-[9px] text-primary mt-2">Independent atoms</div>
              </div>
            )}

            {pattern === 'server-state' && (
              <motion.div
                className="rounded-lg border-2 border-cyan-500/40 bg-cyan-500/5 p-3 space-y-2"
                animate={isAnimating ? { borderColor: ['rgb(6,182,212,0.4)', 'rgb(6,182,212,0.8)', 'rgb(6,182,212,0.4)'] } : {}}
                transition={{ duration: 1.5, repeat: isAnimating ? Infinity : 0 }}
              >
                <div className="text-[10px] font-mono text-foreground/70">Cache:</div>
                <div className="text-[10px] font-mono text-cyan-400">[&quot;users&quot;] → fresh</div>
                <div className="text-[10px] font-mono text-yellow-400">[&quot;posts&quot;] → stale</div>
                <div className="mt-2 flex items-center gap-1">
                  <div className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse" />
                  <span className="text-[9px] text-cyan-400">Server API</span>
                </div>
              </motion.div>
            )}

            {pattern === 'state-machine' && (
              <motion.div className="rounded-lg border-2 border-purple-500/40 bg-purple-500/5 p-3 space-y-2">
                <div className="text-[10px] font-mono text-foreground/70">States:</div>
                {['idle', 'loading', 'success', 'error'].map((state, i) => (
                  <motion.div
                    key={state}
                    className={`rounded px-1.5 py-0.5 text-[10px] font-mono ${
                      (activeStep >= 2 && i === 1) || (showResult && i === 2)
                        ? 'bg-purple-500/20 text-purple-400 ring-1 ring-purple-400/50'
                        : i === 0 && activeStep < 2
                        ? 'bg-purple-500/20 text-purple-400 ring-1 ring-purple-400/50'
                        : 'text-foreground/40'
                    }`}
                  >
                    {state}
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Flow Steps */}
      <div className="rounded-lg border bg-card/50 p-4">
        <p className="text-xs font-medium text-muted-foreground mb-2">Data Flow Steps</p>
        <div className="space-y-1">
          {flowSteps.map((step, i) => (
            <motion.div
              key={i}
              className={`text-xs px-2 py-1 rounded ${
                i <= activeStep
                  ? 'text-foreground bg-primary/5 border-l-2 border-primary'
                  : 'text-muted-foreground/50'
              }`}
              animate={i === activeStep ? { x: [0, 4, 0] } : {}}
              transition={{ duration: 0.3 }}
            >
              {step}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Explanation Panel */}
      <StateManagementExplanation
        pattern={pattern}
        mutationType={mutationType}
        rerenderedCount={rerenderedIds.size}
        totalNodes={nodes.length}
        showResult={showResult}
        isAnimating={isAnimating}
      />
    </div>
  )
}

function StateManagementExplanation({
  pattern,
  mutationType,
  rerenderedCount,
  totalNodes,
  showResult,
  isAnimating,
}: {
  pattern: string
  mutationType: string
  rerenderedCount: number
  totalNodes: number
  showResult: boolean
  isAnimating: boolean
}) {
  const explanations: Record<string, { title: string; how: string; observation: string; tradeoff: string; realWorld: string }> = {
    redux: {
      title: 'Redux / Flux (Unidirectional Data Flow)',
      how: 'A single global store holds all application state. Components dispatch actions (plain objects describing what happened). Reducers (pure functions) process actions and return new state. Connected components re-run their selectors and re-render if the selected slice changed.',
      observation: 'Watch how a global update causes multiple components to check their selectors. Without memoized selectors (reselect), every connected component re-renders. The cascade effect is visible — parent re-renders trigger child re-renders even if children do not use the changed data.',
      tradeoff: 'Maximum predictability (time-travel debugging, action replay, serializable state). But: verbose boilerplate, indirect updates (dispatch → reducer), and re-render cascades require careful selector optimization. Over-engineering risk for simple apps.',
      realWorld: 'Redux Toolkit (modern Redux) reduces boilerplate with createSlice. Used at scale by Netflix, Instagram (historically), and enterprise dashboards needing strict audit trails and undo/redo.',
    },
    atomic: {
      title: 'Atomic State (Jotai / Recoil / Zustand)',
      how: 'State is split into independent atoms — small, isolated pieces of state. Components subscribe directly to specific atoms. When an atom updates, ONLY the components subscribed to that exact atom re-render. No parent cascade, no global notification.',
      observation: 'Notice how few components re-render — only the direct subscribers. The parent App component does NOT re-render when a leaf atom changes. This is fine-grained reactivity without the overhead of a global store notification system.',
      tradeoff: 'Minimal re-renders, zero boilerplate, naturally code-splittable (atoms defined near components). But: state is scattered (harder to reason about globally), debugging requires tracing atom subscriptions, and large teams may lack guardrails that Redux provides.',
      realWorld: 'Jotai (by Poimandres) is used in Vercel dashboard. Zustand (also Poimandres) powers Figma plugin development. Recoil (Meta) was designed for Facebook features needing fine-grained reactivity without re-render storms.',
    },
    'server-state': {
      title: 'Server State (TanStack Query / SWR)',
      how: 'Treats server data as a remote cache, not owned state. useQuery(key, fetchFn) returns { data, isLoading, error } with automatic caching, background refetching, and garbage collection. Mutations (useMutation) can optimistically update the cache before the server confirms.',
      observation: 'Watch the optimistic update flow: the UI updates INSTANTLY on mutation, then the server response either confirms (no change) or rejects (rollback). The cache layer prevents redundant network requests and keeps all subscribers in sync automatically.',
      tradeoff: 'Eliminates 80% of "global state" that is really cached server data. Automatic loading/error states, deduplication, and background refetching. But: only handles async server data — you still need something for client-only state. Cache key design and invalidation can get complex.',
      realWorld: 'TanStack Query is the #1 data-fetching library in React. Adopted by Vercel, GitHub (partially), and most modern React apps. SWR (also by Vercel) is the lighter alternative with the same stale-while-revalidate semantics.',
    },
    'state-machine': {
      title: 'State Machines (XState)',
      how: 'State is modeled as a finite state machine with explicit states (idle, loading, success, error) and transitions (events that move between states). Invalid transitions are impossible by definition — you cannot go from "idle" directly to "success" without passing through "loading".',
      observation: 'Notice how the machine enforces valid transitions. The "SUBMIT" event only works in "idle" state — sending it during "loading" is ignored (no duplicate submits possible). This eliminates entire categories of bugs: impossible states, race conditions, and forgotten edge cases.',
      tradeoff: 'Eliminates impossible state combinations and makes logic visually documentable (state charts). But: steeper learning curve, verbose for simple toggles, and the team must understand FSM concepts. Best reserved for genuinely complex workflows.',
      realWorld: 'XState is used by Netflix (video player states), Stately.ai (visual state chart editor), and complex form/wizard flows. The state chart is both documentation and implementation — product managers can read the state diagram.',
    },
  }

  const info = explanations[pattern] || explanations.redux
  const rerenderPercent = totalNodes > 0 ? Math.round((rerenderedCount / totalNodes) * 100) : 0

  return (
    <div className="space-y-3 rounded-xl border bg-card/50 p-5">
      <div className="flex items-center gap-2">
        <div className="h-2.5 w-2.5 rounded-full bg-primary" />
        <h4 className="font-semibold">{info.title}</h4>
      </div>

      <div className="space-y-3 text-sm">
        <div>
          <p className="font-medium text-muted-foreground">How it works</p>
          <p className="mt-1 text-foreground/80">{info.how}</p>
        </div>
        <div>
          <p className="font-medium text-muted-foreground">What to observe</p>
          <p className="mt-1 text-foreground/80">{info.observation}</p>
        </div>
        <div>
          <p className="font-medium text-muted-foreground">Trade-off</p>
          <p className="mt-1 text-foreground/80">{info.tradeoff}</p>
        </div>
        <div>
          <p className="font-medium text-muted-foreground">Real-world usage</p>
          <p className="mt-1 text-foreground/80">{info.realWorld}</p>
        </div>
      </div>

      {/* Live Insights */}
      {(showResult || isAnimating) && (
        <div className="mt-4 space-y-2 border-t border-border pt-3">
          <p className="text-xs font-medium uppercase tracking-wider text-primary">Live Insights</p>
          <div className="space-y-1.5 text-xs text-muted-foreground">
            {showResult && (
              <p>
                Re-render efficiency: <span className={`font-semibold ${rerenderPercent < 30 ? 'text-green-400' : rerenderPercent < 60 ? 'text-yellow-400' : 'text-red-400'}`}>{rerenderPercent}%</span> of components re-rendered
                {rerenderPercent < 30 && ' — excellent! Fine-grained updates minimize wasted renders.'}
                {rerenderPercent >= 30 && rerenderPercent < 60 && ' — moderate cascade. Consider more granular selectors or splitting state.'}
                {rerenderPercent >= 60 && ' — significant cascade. This is a common Redux pitfall without memoized selectors.'}
              </p>
            )}
            {pattern === 'redux' && mutationType === 'global-update' && showResult && (
              <p className="text-yellow-400">
                Tip: Use createSelector (reselect) to memoize derived state. Only components whose selected slice ACTUALLY changed should re-render — not all connected components.
              </p>
            )}
            {pattern === 'atomic' && showResult && (
              <p className="text-green-400">
                Atomic patterns achieve fine-grained reactivity without manual memoization. Each atom is its own subscription — no wasted selector checks.
              </p>
            )}
            {pattern === 'server-state' && mutationType === 'optimistic-update' && (
              <p>
                Optimistic updates create instant perceived performance. The 200-400ms server round-trip becomes invisible to users because the UI already shows the expected result.
              </p>
            )}
            {pattern === 'state-machine' && (
              <p>
                State machines make impossible states unrepresentable. In a traditional useState approach, you could accidentally set isLoading=true AND isError=true simultaneously. A machine prevents this by design.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
