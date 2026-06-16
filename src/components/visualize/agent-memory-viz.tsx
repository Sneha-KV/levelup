'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface AgentMemoryVizProps {
  memoryArchitecture: string
  contextWindowSize: string
  conversationLength: number
  showRetrieval: boolean
}

const WINDOW_SIZES: Record<string, number> = { '8k': 8, '32k': 32, '128k': 128, '200k': 200 }

export function AgentMemoryViz({ memoryArchitecture, contextWindowSize, conversationLength, showRetrieval }: AgentMemoryVizProps) {
  const [activeStep, setActiveStep] = useState(-1)
  const maxTokensK = WINDOW_SIZES[contextWindowSize] || 128
  const usedTokensK = Math.min(conversationLength * 2.5, maxTokensK)
  const fillPercent = (usedTokensK / maxTokensK) * 100
  const overflows = usedTokensK >= maxTokensK * 0.9

  const handleStart = () => {
    setActiveStep(0)
    let step = 0
    const iv = setInterval(() => {
      step++
      if (step > 4) { clearInterval(iv); return }
      setActiveStep(step)
    }, 700)
  }

  const layers = [
    { label: 'Working Memory', desc: 'Active scratchpad', color: 'bg-yellow-500/20 border-yellow-500/40' },
    { label: 'Context Window', desc: `${contextWindowSize} tokens`, color: 'bg-blue-500/20 border-blue-500/40' },
    ...(memoryArchitecture !== 'context-only' ? [{ label: 'Vector Store', desc: 'Long-term facts', color: 'bg-purple-500/20 border-purple-500/40' }] : []),
    ...(memoryArchitecture === 'full-hierarchy' || memoryArchitecture === 'memgpt-style' ? [{ label: 'Episodic Memory', desc: 'Past experiences', color: 'bg-emerald-500/20 border-emerald-500/40' }] : []),
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button onClick={handleStart} className="rounded-lg px-4 py-2 text-sm font-medium bg-green-500/10 text-green-400 hover:bg-green-500/20">
          {activeStep >= 4 ? 'Replay' : 'Start Simulation'}
        </button>
        <span className="text-xs text-muted-foreground">{memoryArchitecture} | {conversationLength} turns</span>
      </div>

      <div className="rounded-xl border bg-card/50 p-6 space-y-4">
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">Memory Hierarchy</div>
        <div className="space-y-3">
          {layers.map((layer, i) => (
            <motion.div
              key={layer.label}
              className={`rounded-lg border-2 p-3 ${layer.color} ${activeStep >= i ? 'opacity-100' : 'opacity-40'}`}
              animate={{ opacity: activeStep >= i ? 1 : 0.4, scale: activeStep === i ? 1.02 : 1 }}
            >
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">{layer.label}</span>
                <span className="text-xs text-muted-foreground">{layer.desc}</span>
              </div>
              {layer.label === 'Context Window' && (
                <div className="mt-2 h-3 rounded-full bg-muted/30 overflow-hidden">
                  <motion.div
                    className={`h-full rounded-full ${overflows ? 'bg-red-400' : 'bg-blue-400'}`}
                    animate={{ width: `${fillPercent}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
              )}
            </motion.div>
          ))}
        </div>

        {showRetrieval && activeStep >= 2 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 mt-3 p-2 rounded-lg border border-dashed border-primary/30">
            <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
            <span className="text-xs text-muted-foreground">Retrieving relevant memories from vector store...</span>
          </motion.div>
        )}

        {memoryArchitecture === 'memgpt-style' && activeStep >= 3 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs p-2 rounded-lg bg-orange-500/10 border border-orange-500/30 text-orange-300">
            MemGPT: Paging out old context, paging in relevant memories (virtual memory model)
          </motion.div>
        )}
      </div>

      <div className="rounded-xl border bg-card/50 p-5 space-y-2">
        <h4 className="font-semibold text-sm">How it works</h4>
        <p className="text-sm text-foreground/80">
          {memoryArchitecture === 'context-only' && 'All conversation history stays in the context window. Simple but limited — once the window fills, old messages are lost.'}
          {memoryArchitecture === 'context-plus-vector' && 'Recent messages stay in context; older facts are stored in a vector database and retrieved when relevant.'}
          {memoryArchitecture === 'full-hierarchy' && 'Four-tier memory: working memory for active reasoning, context window for recent conversation, vector store for facts, episodic memory for past experiences.'}
          {memoryArchitecture === 'memgpt-style' && 'Treats context like virtual memory with explicit page-in/page-out operations. The agent decides what to keep in its limited context window.'}
        </p>
        {overflows && <p className="text-xs text-red-400">Context window is near capacity at {conversationLength} turns. Without external memory, older context will be lost.</p>}
      </div>
    </div>
  )
}
