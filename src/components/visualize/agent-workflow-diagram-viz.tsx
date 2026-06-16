'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface AgentWorkflowDiagramVizProps {
  prComplexity: string
  agentCapability: string
  showContextBudget: boolean
  showToolCalls: boolean
}

export function AgentWorkflowDiagramViz({ prComplexity, agentCapability, showContextBudget, showToolCalls }: AgentWorkflowDiagramVizProps) {
  const [step, setStep] = useState(0)
  const tools = agentCapability === 'read-only' ? ['Read Files'] :
    agentCapability === 'with-linting' ? ['Read Files', 'Lint'] :
    agentCapability === 'with-testing' ? ['Read Files', 'Lint', 'Run Tests'] :
    ['Read Files', 'Lint', 'Run Tests', 'Search', 'AST Parse']

  const stages = ['Fetch PR Diff', 'Gather Context', 'Analyze Changes', 'Generate Suggestions', 'Post Review']
  const contextUsed = prComplexity === 'small-single-file' ? 15 :
    prComplexity === 'medium-multi-file' ? 45 : prComplexity === 'large-cross-module' ? 78 : 55

  useEffect(() => {
    const interval = setInterval(() => setStep((s) => (s + 1) % (stages.length + 1)), 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-card/50 p-6" style={{ minHeight: 220 }}>
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-4 text-center">
          PR: {prComplexity.replace(/-/g, ' ')} | Agent: {agentCapability.replace(/-/g, ' ')}
        </div>

        {/* Workflow stages */}
        <div className="flex items-center justify-center gap-1 flex-wrap mb-4">
          {stages.map((stage, i) => (
            <div key={stage} className="flex items-center">
              <motion.div
                className={`text-[10px] px-2 py-1.5 rounded-lg border ${
                  step > i ? 'border-green-500/50 bg-green-500/10 text-green-400' :
                  step === i ? 'border-primary/50 bg-primary/10 text-primary' :
                  'border-border bg-card text-muted-foreground'
                }`}
                animate={step === i ? { scale: [1, 1.05, 1] } : {}}
              >
                {stage}
              </motion.div>
              {i < stages.length - 1 && <span className="text-muted-foreground/50 mx-0.5">→</span>}
            </div>
          ))}
        </div>

        {/* Tool calls */}
        {showToolCalls && step >= 1 && step <= 3 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-center gap-1.5 flex-wrap">
            {tools.slice(0, Math.min(tools.length, step + 1)).map((tool) => (
              <span key={tool} className="text-[10px] px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30">
                {tool}
              </span>
            ))}
          </motion.div>
        )}

        {/* Context budget */}
        {showContextBudget && (
          <div className="mt-4 max-w-xs mx-auto">
            <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
              <span>Context Budget</span>
              <span>{contextUsed}% used</span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <motion.div
                className={`h-full rounded-full ${contextUsed > 70 ? 'bg-orange-400' : 'bg-primary'}`}
                initial={{ width: '0%' }}
                animate={{ width: `${Math.min(contextUsed, step * 20)}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Explanation */}
      <div className="space-y-2 rounded-xl border bg-card/50 p-5">
        <h4 className="font-semibold text-sm">Code Review Agent Workflow</h4>
        <p className="text-sm text-muted-foreground">
          The agent fetches the diff, gathers context (file imports, related tests, type definitions),
          analyzes for bugs/style/security, then generates actionable suggestions with code snippets.
        </p>
        <p className="text-xs text-muted-foreground">
          {prComplexity === 'large-cross-module' && 'Large PRs risk exceeding context windows. Agent must prioritize which files to include.'}
          {prComplexity === 'small-single-file' && 'Small PRs allow deep analysis with full context available.'}
          {agentCapability === 'full-toolset' && ' Full toolset enables running tests and linting to verify suggestions.'}
        </p>
      </div>
    </div>
  )
}
