'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface ComponentVizProps {
  pattern: string
  complexity: number
  showContextFlow: boolean
}

interface ComponentNode {
  id: string
  label: string
  type: 'parent' | 'child' | 'hook' | 'context' | 'prop'
  props?: string[]
  highlighted?: boolean
}

interface Connection {
  from: string
  to: string
  label: string
  type: 'prop' | 'context' | 'hook' | 'render' | 'event'
}

function getPatternData(pattern: string, complexity: number): {
  nodes: ComponentNode[]
  connections: Connection[]
  codeExample: string
  description: string
} {
  switch (pattern) {
    case 'monolithic': {
      const propsCount = Math.min(complexity * 6, 30)
      const propsList = [
        'items', 'onSelect', 'selectedValue', 'placeholder', 'disabled',
        'size', 'variant', 'label', 'error', 'helperText',
        'isOpen', 'onOpenChange', 'onSearch', 'searchable', 'clearable',
        'multi', 'maxItems', 'renderItem', 'filterFn', 'groupBy',
        'loading', 'loadingText', 'emptyText', 'className', 'position',
        'offset', 'boundary', 'portal', 'closeOnSelect', 'virtualScroll',
      ].slice(0, propsCount)

      return {
        nodes: [
          { id: 'select', label: 'Select', type: 'parent', props: propsList, highlighted: true },
          { id: 'internal-trigger', label: '(internal trigger)', type: 'child' },
          { id: 'internal-list', label: '(internal list)', type: 'child' },
          { id: 'internal-item', label: '(internal item)', type: 'child' },
          { id: 'internal-search', label: '(internal search)', type: 'child' },
        ],
        connections: [
          { from: 'select', to: 'internal-trigger', label: `${propsCount} props`, type: 'prop' },
          { from: 'select', to: 'internal-list', label: 'internal', type: 'prop' },
          { from: 'select', to: 'internal-item', label: 'internal', type: 'prop' },
          { from: 'select', to: 'internal-search', label: 'internal', type: 'prop' },
        ],
        codeExample: `<Select
  items={items}
  onSelect={handleSelect}
  selectedValue={value}
  placeholder="Choose..."
  searchable
  clearable
  multi
  maxItems={5}
  size="md"
  variant="outline"
  error={errors.field}
  loading={isLoading}
  /* ...${propsCount - 12} more props */
/>`,
        description: `Monolithic: ${propsCount} props controlling every aspect. Adding a feature = adding another prop. Cannot customize internal layout or order of elements.`,
      }
    }

    case 'compound': {
      const nodes: ComponentNode[] = [
        { id: 'select-root', label: 'Select', type: 'parent', highlighted: true },
        { id: 'select-trigger', label: 'Select.Trigger', type: 'child', highlighted: true },
        { id: 'select-content', label: 'Select.Content', type: 'child', highlighted: true },
        { id: 'select-item', label: 'Select.Item', type: 'child', highlighted: true },
      ]
      if (complexity >= 3) {
        nodes.push({ id: 'select-search', label: 'Select.Search', type: 'child', highlighted: true })
        nodes.push({ id: 'select-empty', label: 'Select.Empty', type: 'child' })
      }
      if (complexity >= 4) {
        nodes.push({ id: 'select-group', label: 'Select.Group', type: 'child' })
        nodes.push({ id: 'select-separator', label: 'Select.Separator', type: 'child' })
      }
      nodes.push({ id: 'context', label: 'SelectContext', type: 'context' })

      const connections: Connection[] = [
        { from: 'select-root', to: 'context', label: 'provides state', type: 'context' },
        { from: 'context', to: 'select-trigger', label: 'open, value', type: 'context' },
        { from: 'context', to: 'select-content', label: 'open, items', type: 'context' },
        { from: 'context', to: 'select-item', label: 'selected, onSelect', type: 'context' },
      ]

      return {
        nodes,
        connections,
        codeExample: `<Select value={value} onValueChange={setValue}>
  <Select.Trigger>
    <Select.Value placeholder="Choose..." />
  </Select.Trigger>
  <Select.Content>
    ${complexity >= 3 ? '<Select.Search />\n    ' : ''}<Select.Item value="react">React</Select.Item>
    <Select.Item value="vue">Vue</Select.Item>
    <Select.Item value="svelte">Svelte</Select.Item>
  </Select.Content>
</Select>`,
        description: 'Compound: Components share implicit state via context. Caller controls structure and order. Each piece is independently stylable and replaceable.',
      }
    }

    case 'headless-hooks': {
      const nodes: ComponentNode[] = [
        { id: 'use-select', label: 'useSelect()', type: 'hook', highlighted: true },
        { id: 'use-filter', label: 'useFilter()', type: 'hook' },
        { id: 'use-keyboard', label: 'useKeyboardNav()', type: 'hook' },
        { id: 'use-aria', label: 'useAriaProps()', type: 'hook' },
        { id: 'consumer', label: 'YourComponent', type: 'parent', highlighted: true },
        { id: 'your-trigger', label: '<your trigger>', type: 'child' },
        { id: 'your-list', label: '<your listbox>', type: 'child' },
        { id: 'your-option', label: '<your option>', type: 'child' },
      ]

      if (complexity >= 4) {
        nodes.push({ id: 'use-virtual', label: 'useVirtual()', type: 'hook' })
        nodes.push({ id: 'use-async', label: 'useAsyncLoad()', type: 'hook' })
      }

      const connections: Connection[] = [
        { from: 'use-select', to: 'use-filter', label: 'composes', type: 'hook' },
        { from: 'use-select', to: 'use-keyboard', label: 'composes', type: 'hook' },
        { from: 'use-select', to: 'use-aria', label: 'composes', type: 'hook' },
        { from: 'consumer', to: 'use-select', label: 'calls', type: 'hook' },
        { from: 'use-select', to: 'your-trigger', label: 'triggerProps', type: 'render' },
        { from: 'use-select', to: 'your-list', label: 'listProps', type: 'render' },
        { from: 'use-select', to: 'your-option', label: 'optionProps', type: 'render' },
      ]

      return {
        nodes,
        connections,
        codeExample: `function MySelect({ items }) {
  const {
    isOpen,
    selectedItem,
    getToggleButtonProps,
    getMenuProps,
    getItemProps,
    highlightedIndex,
  } = useSelect({ items })

  return (
    <div>
      <button {...getToggleButtonProps()}>
        {selectedItem || 'Select...'}
      </button>
      <ul {...getMenuProps()}>
        {isOpen && items.map((item, i) => (
          <li
            key={item}
            {...getItemProps({ item, index: i })}
            className={i === highlightedIndex ? 'highlighted' : ''}
          >
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}`,
        description: 'Headless: Hook provides all behavior (state, keyboard nav, ARIA) with zero UI. You render everything yourself. Maximum flexibility, works with any design system.',
      }
    }

    case 'hybrid': {
      const nodes: ComponentNode[] = [
        { id: 'headless-core', label: 'Headless Core', type: 'hook', highlighted: true },
        { id: 'use-select-core', label: 'useSelectCore()', type: 'hook' },
        { id: 'use-a11y', label: 'useA11y()', type: 'hook' },
        { id: 'styled-layer', label: 'Styled Layer', type: 'parent', highlighted: true },
        { id: 'styled-select', label: 'Select (styled)', type: 'child', highlighted: true },
        { id: 'styled-trigger', label: 'Trigger (styled)', type: 'child' },
        { id: 'styled-content', label: 'Content (styled)', type: 'child' },
        { id: 'custom-layer', label: 'Custom Override', type: 'parent' },
        { id: 'custom-component', label: 'MyBrandSelect', type: 'child' },
      ]

      const connections: Connection[] = [
        { from: 'headless-core', to: 'use-select-core', label: 'exports', type: 'hook' },
        { from: 'headless-core', to: 'use-a11y', label: 'exports', type: 'hook' },
        { from: 'styled-layer', to: 'headless-core', label: 'imports core', type: 'hook' },
        { from: 'styled-select', to: 'use-select-core', label: 'uses', type: 'hook' },
        { from: 'custom-layer', to: 'headless-core', label: 'imports core directly', type: 'hook' },
        { from: 'custom-component', to: 'use-select-core', label: 'uses (custom UI)', type: 'hook' },
      ]

      return {
        nodes,
        connections,
        codeExample: `// Option A: Use the styled component (quick start)
import { Select } from '@company/ui'
<Select items={items} onSelect={handleSelect} />

// Option B: Drop down to headless for full control
import { useSelectCore } from '@company/core'
function MyBrandSelect() {
  const select = useSelectCore({ items })
  return <MyCustomUI {...select.props} />
}

// Architecture:
// @company/core  → headless hooks (behavior + a11y)
// @company/ui    → styled components using core
// Your code      → use either layer depending on needs`,
        description: 'Hybrid: Headless core provides behavior/a11y, styled layer provides defaults. Teams use styled version for speed, drop to headless for custom needs. Best of both worlds.',
      }
    }

    default:
      return { nodes: [], connections: [], codeExample: '', description: '' }
  }
}

export function ComponentViz({ pattern, complexity, showContextFlow }: ComponentVizProps) {
  const [activeNode, setActiveNode] = useState<string | null>(null)
  const [animatingConnections, setAnimatingConnections] = useState(false)
  const { nodes, connections, codeExample, description } = getPatternData(pattern, complexity)

  useEffect(() => {
    setActiveNode(null)
    setAnimatingConnections(false)
  }, [pattern, complexity])

  const triggerFlow = () => {
    setAnimatingConnections(true)
    setTimeout(() => setAnimatingConnections(false), 2000)
  }

  const hookNodes = nodes.filter((n) => n.type === 'hook')
  const contextNodes = nodes.filter((n) => n.type === 'context')
  const parentNodes = nodes.filter((n) => n.type === 'parent')
  const childNodes = nodes.filter((n) => n.type === 'child')

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex items-center justify-between">
        <button
          onClick={triggerFlow}
          className="rounded-lg px-4 py-2 text-sm font-medium transition-all bg-green-500/10 text-green-400 hover:bg-green-500/20"
        >
          {showContextFlow ? 'Animate Data Flow' : 'Show Pattern'}
        </button>
        <div className="text-xs text-muted-foreground">
          {description}
        </div>
      </div>

      {/* Visual */}
      <div className="rounded-xl border bg-card/50 p-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            {pattern.replace('-', ' ')} Pattern
          </span>
          <span className="text-xs text-muted-foreground">
            Complexity: {complexity}/5
          </span>
        </div>

        <div className="flex gap-6 min-h-[280px]">
          {/* Left: Hooks/Logic Layer */}
          {hookNodes.length > 0 && (
            <div className="flex flex-col gap-2 justify-center">
              <div className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-1 text-center">
                Logic Layer
              </div>
              {hookNodes.map((node) => (
                <motion.div
                  key={node.id}
                  className={`rounded-lg border-2 px-3 py-2 cursor-pointer transition-colors ${
                    node.highlighted
                      ? 'border-purple-500/60 bg-purple-500/10'
                      : 'border-purple-500/30 bg-purple-500/5'
                  } ${activeNode === node.id ? 'ring-2 ring-purple-400' : ''}`}
                  onClick={() => setActiveNode(node.id === activeNode ? null : node.id)}
                  whileHover={{ scale: 1.02 }}
                  animate={
                    animatingConnections && node.highlighted
                      ? { borderColor: ['rgb(168,85,247,0.6)', 'rgb(168,85,247,1)', 'rgb(168,85,247,0.6)'] }
                      : {}
                  }
                  transition={{ duration: 0.8, repeat: animatingConnections ? 2 : 0 }}
                >
                  <div className="text-[10px] font-mono text-purple-400">{node.label}</div>
                </motion.div>
              ))}
            </div>
          )}

          {/* Middle: Context / Flow arrows */}
          {showContextFlow && (hookNodes.length > 0 || contextNodes.length > 0) && (
            <div className="flex flex-col items-center justify-center gap-2 px-2">
              {contextNodes.map((node) => (
                <motion.div
                  key={node.id}
                  className="rounded-full border-2 border-cyan-500/40 bg-cyan-500/10 px-3 py-1"
                  animate={
                    animatingConnections
                      ? { scale: [1, 1.1, 1], borderColor: ['rgb(6,182,212,0.4)', 'rgb(6,182,212,1)', 'rgb(6,182,212,0.4)'] }
                      : {}
                  }
                  transition={{ duration: 1, repeat: animatingConnections ? 2 : 0 }}
                >
                  <div className="text-[9px] font-mono text-cyan-400">{node.label}</div>
                </motion.div>
              ))}
              {/* Flow arrows */}
              <AnimatePresence>
                {animatingConnections && (
                  <motion.div
                    className="flex flex-col items-center gap-1"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    {connections.slice(0, 3).map((conn, i) => (
                      <motion.div
                        key={i}
                        className="text-[8px] text-primary bg-primary/10 px-1.5 py-0.5 rounded"
                        initial={{ x: -10, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: i * 0.3 }}
                      >
                        {conn.label}
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
              {!contextNodes.length && hookNodes.length > 0 && (
                <div className="flex flex-col gap-1">
                  <motion.div
                    className="text-muted-foreground/40"
                    animate={animatingConnections ? { opacity: [0.4, 1, 0.4] } : {}}
                    transition={{ duration: 0.8, repeat: animatingConnections ? 3 : 0 }}
                  >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <path d="M5 12h14M14 7l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </motion.div>
                </div>
              )}
            </div>
          )}

          {/* Right: Component Tree */}
          <div className="flex-1 flex flex-col gap-2 justify-center">
            <div className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-1 text-center">
              Component Tree
            </div>
            {/* Parent components */}
            {parentNodes.map((node) => (
              <motion.div
                key={node.id}
                className={`rounded-lg border-2 px-3 py-2 cursor-pointer ${
                  node.highlighted
                    ? 'border-blue-500/60 bg-blue-500/10'
                    : 'border-blue-500/30 bg-blue-500/5'
                } ${activeNode === node.id ? 'ring-2 ring-blue-400' : ''}`}
                onClick={() => setActiveNode(node.id === activeNode ? null : node.id)}
                whileHover={{ scale: 1.02 }}
              >
                <div className="text-[11px] font-medium text-blue-400">{node.label}</div>
                {node.props && (
                  <div className="mt-1 flex flex-wrap gap-0.5">
                    {node.props.slice(0, 8).map((prop) => (
                      <span key={prop} className="text-[8px] bg-blue-500/10 text-blue-300 px-1 rounded">
                        {prop}
                      </span>
                    ))}
                    {node.props.length > 8 && (
                      <span className="text-[8px] text-red-400 font-medium">
                        +{node.props.length - 8} more props
                      </span>
                    )}
                  </div>
                )}
              </motion.div>
            ))}

            {/* Child components */}
            <div className="ml-4 space-y-1.5 border-l-2 border-border pl-3">
              {childNodes.map((node, i) => (
                <motion.div
                  key={node.id}
                  className={`rounded-md border px-2.5 py-1.5 cursor-pointer text-[10px] ${
                    node.highlighted
                      ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400'
                      : 'border-border bg-muted/20 text-muted-foreground'
                  } ${activeNode === node.id ? 'ring-1 ring-emerald-400' : ''}`}
                  onClick={() => setActiveNode(node.id === activeNode ? null : node.id)}
                  whileHover={{ scale: 1.02 }}
                  animate={
                    animatingConnections && node.highlighted
                      ? { backgroundColor: ['rgba(16,185,129,0.1)', 'rgba(16,185,129,0.2)', 'rgba(16,185,129,0.1)'] }
                      : {}
                  }
                  transition={{ duration: 0.6, delay: i * 0.15, repeat: animatingConnections ? 2 : 0 }}
                >
                  {node.label}
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Code Example */}
      <div className="rounded-lg border bg-card/50 p-4">
        <p className="text-xs font-medium text-muted-foreground mb-2">Usage Pattern</p>
        <pre className="text-[11px] font-mono text-foreground/80 overflow-x-auto whitespace-pre-wrap leading-relaxed">
          {codeExample}
        </pre>
      </div>

      {/* Explanation Panel */}
      <ComponentExplanation
        pattern={pattern}
        complexity={complexity}
        showContextFlow={showContextFlow}
        animatingConnections={animatingConnections}
        totalNodes={nodes.length}
      />
    </div>
  )
}

function ComponentExplanation({
  pattern,
  complexity,
  showContextFlow,
  animatingConnections,
  totalNodes,
}: {
  pattern: string
  complexity: number
  showContextFlow: boolean
  animatingConnections: boolean
  totalNodes: number
}) {
  const explanations: Record<string, { title: string; how: string; observation: string; tradeoff: string; realWorld: string }> = {
    monolithic: {
      title: 'Monolithic Component (Anti-pattern)',
      how: 'A single component accepts dozens of props controlling every aspect: appearance, behavior, data, callbacks, accessibility, positioning, and animation. Internally, it renders a fixed structure. Customization is limited to what props are exposed.',
      observation: 'Count the props — each new feature requires another prop. Want to reorder trigger and list? Cannot. Want a custom item renderer? Need a renderItem prop. Want to add a footer? Need a footer prop. The API surface grows unboundedly. TypeScript autocomplete becomes useless with 30+ props.',
      tradeoff: 'Simple for basic cases (one component, one import). But: impossible to customize layout/structure, every feature = more props, brittle when requirements change, and testing requires mocking huge prop objects. Fine for simple components (Badge, Avatar), disastrous for complex ones.',
      realWorld: 'Early Material UI v0-v3 was mostly monolithic. The upgrade to v4/v5 introduced compound patterns. Ant Design still uses monolithic Select/Table with 50+ props — leading to constant GitHub issues asking "how do I customize X?"',
    },
    compound: {
      title: 'Compound Components',
      how: 'A family of components shares implicit state via React Context. The root component (Select) manages state and provides it to children (Select.Trigger, Select.Content, Select.Item). The consumer controls structure, order, and which sub-components to include.',
      observation: 'The context provider (SelectContext) distributes state without prop drilling. Each child consumes only what it needs. You can reorder children, add custom elements between them, or omit optional ones — the compound contract is flexible. Adding features means adding new sub-components, not more props to root.',
      tradeoff: 'Flexible composition, declarative API, each part independently stylable and replaceable. But: implicit state can confuse newcomers, requires understanding which components belong together, and context overhead for very simple use cases where a single component would suffice.',
      realWorld: 'Radix UI (Select, Dialog, Tabs), Headless UI (Listbox, Menu), Reach UI, and shadcn/ui all use compound components. This is the modern standard for complex interactive widgets in React.',
    },
    'headless-hooks': {
      title: 'Headless Components (Hooks Pattern)',
      how: 'A custom hook encapsulates all behavior: state management, keyboard navigation, ARIA attributes, focus management. It returns prop-getters (getToggleButtonProps, getMenuProps) that the consumer spreads onto their own elements. Zero UI is provided — the hook is the component.',
      observation: 'The hook layer (useSelect) composes smaller hooks (useFilter, useKeyboardNav, useAriaProps). The consumer renders ANY UI they want — the hook does not care if it is a <div>, <button>, or a completely custom component. Behavior and presentation are fully decoupled.',
      tradeoff: 'Maximum flexibility — works with any design system, any styling approach, any UI framework. But: more boilerplate per usage (consumer builds all UI), harder to get started quickly (no defaults), and accessibility depends on correctly spreading prop-getters.',
      realWorld: 'Downshift (useSelect, useCombobox) by Kent C. Dodds. React Aria by Adobe (useButton, useDialog). TanStack Table (useTable). Used when a library must work across many teams with different design languages.',
    },
    hybrid: {
      title: 'Hybrid: Headless Core + Styled Layer',
      how: 'Architecture has two layers: (1) a headless core package exporting hooks with behavior and accessibility, and (2) a styled package that wraps the hooks in pre-built, themed components. Users choose their entry point: import styled components for quick usage, or import hooks directly for full customization.',
      observation: 'The headless core is shared by both the styled components AND custom implementations. This means accessibility and behavior are guaranteed regardless of which layer you use. The styled layer is just one possible consumer of the core — teams can build their own.',
      tradeoff: 'Best developer experience: works out-of-the-box (styled) AND fully customizable (headless). But: two packages to maintain, two API surfaces to document, and risk of the styled layer masking headless capabilities or introducing constraints not present in the core.',
      realWorld: 'Radix Primitives (headless) + shadcn/ui (styled). React Aria (headless) + Adobe Spectrum (styled). Mantine uses this internally. This is the architecture recommended for design system libraries serving multiple teams.',
    },
  }

  const info = explanations[pattern] || explanations.monolithic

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
      {animatingConnections && (
        <div className="mt-4 space-y-2 border-t border-border pt-3">
          <p className="text-xs font-medium uppercase tracking-wider text-primary">Live Insights</p>
          <div className="space-y-1.5 text-xs text-muted-foreground">
            {pattern === 'monolithic' && (
              <>
                <p className="text-red-400">
                  With complexity={complexity}, this component has ~{complexity * 6} props. TypeScript inference slows noticeably above 20 props. Autocomplete becomes unusable.
                </p>
                <p>
                  Interview tip: Identify when a monolithic component needs to be refactored into compound components. The signal is prop explosion or requests to customize internal structure.
                </p>
              </>
            )}
            {pattern === 'compound' && (
              <>
                <p className="text-green-400">
                  Context provides state without prop drilling. {showContextFlow ? 'Watch how data flows from root → context → children without passing through intermediate components.' : 'Toggle "Show context flow" to visualize the data path.'}
                </p>
                <p>
                  Interview tip: Explain how compound components use context for implicit state sharing, and how this enables flexible composition while maintaining type safety.
                </p>
              </>
            )}
            {pattern === 'headless-hooks' && (
              <>
                <p className="text-purple-400">
                  The hook layer has zero rendering responsibility. It returns prop-getters ({totalNodes - 4}+ hooks composing together) that spread ARIA attributes and event handlers onto your elements.
                </p>
                <p>
                  Interview tip: Discuss why prop-getters (getButtonProps()) are superior to render props for this use case — they compose better and avoid wrapper component nesting.
                </p>
              </>
            )}
            {pattern === 'hybrid' && (
              <>
                <p className="text-cyan-400">
                  Two entry points for two audiences: styled components for speed, headless hooks for control. Both share the same accessibility guarantees from the core layer.
                </p>
                <p>
                  Interview tip: This is the architecture pattern interviewers expect for "design a component library for N teams" questions. Show you understand the layering and why it matters.
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
