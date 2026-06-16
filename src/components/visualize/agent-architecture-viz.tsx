'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface AgentArchitectureVizProps {
  architecturePattern: string
  maxIterations: number
  toolsAvailable: number
}

interface AgentStep {
  id: number
  type: 'observe' | 'think' | 'act' | 'tool' | 'plan' | 'execute' | 'verify' | 'delegate' | 'collect' | 'debate' | 'synthesize' | 'done'
  label: string
  detail: string
}

const TOOL_ICONS = ['🔍', '📊', '💾', '🌐', '📧', '🧮', '📁', '🔧', '📡', '🗃️']

function generateSteps(pattern: string, maxIterations: number, toolsAvailable: number): AgentStep[] {
  const steps: AgentStep[] = []
  let id = 0

  switch (pattern) {
    case 'single-react': {
      for (let i = 0; i < maxIterations; i++) {
        steps.push({ id: id++, type: 'observe', label: 'Observe', detail: `Iteration ${i + 1}: Read environment state and previous results` })
        steps.push({ id: id++, type: 'think', label: 'Think', detail: `Reason about what action to take next (${i === 0 ? 'initial assessment' : 'refining based on tool output'})` })
        steps.push({ id: id++, type: 'act', label: 'Act', detail: `Select and invoke tool ${Math.min(i + 1, toolsAvailable)} of ${toolsAvailable} available` })
        if (i < maxIterations - 1) {
          steps.push({ id: id++, type: 'tool', label: 'Tool Call', detail: `Tool returns result — feed back into observation` })
        }
      }
      steps.push({ id: id++, type: 'done', label: 'Final Answer', detail: 'Sufficient information gathered — synthesize and respond' })
      break
    }
    case 'plan-and-execute': {
      steps.push({ id: id++, type: 'plan', label: 'Plan', detail: `Decompose task into ${Math.min(maxIterations, 5)} subtasks` })
      const taskCount = Math.min(maxIterations, 5)
      for (let i = 0; i < taskCount; i++) {
        steps.push({ id: id++, type: 'execute', label: `Execute Task ${i + 1}`, detail: `Run subtask ${i + 1}/${taskCount} using available tools` })
        if (i < taskCount - 1 && Math.random() > 0.5) {
          steps.push({ id: id++, type: 'tool', label: 'Tool Call', detail: `Invoke tool for subtask ${i + 1}` })
        }
      }
      steps.push({ id: id++, type: 'verify', label: 'Verify', detail: 'Check all subtask results meet requirements' })
      steps.push({ id: id++, type: 'done', label: 'Done', detail: 'All tasks completed and verified — deliver result' })
      break
    }
    case 'multi-agent-supervisor': {
      steps.push({ id: id++, type: 'observe', label: 'Supervisor: Analyze', detail: 'Supervisor receives task and determines delegation strategy' })
      steps.push({ id: id++, type: 'plan', label: 'Supervisor: Assign', detail: `Delegate subtasks to ${Math.min(toolsAvailable, 4)} worker agents` })
      const workers = Math.min(toolsAvailable, 4)
      for (let i = 0; i < workers; i++) {
        steps.push({ id: id++, type: 'delegate', label: `Worker ${i + 1}: Execute`, detail: `Worker agent ${i + 1} processes assigned subtask independently` })
      }
      steps.push({ id: id++, type: 'collect', label: 'Supervisor: Collect', detail: 'Gather results from all worker agents' })
      steps.push({ id: id++, type: 'verify', label: 'Supervisor: Validate', detail: 'Verify combined results for consistency and completeness' })
      steps.push({ id: id++, type: 'done', label: 'Final Output', detail: 'Synthesize worker outputs into final response' })
      break
    }
    case 'multi-agent-debate': {
      const agents = Math.min(toolsAvailable, 3)
      for (let round = 0; round < Math.min(maxIterations, 3); round++) {
        for (let a = 0; a < agents; a++) {
          steps.push({
            id: id++,
            type: 'debate',
            label: `Agent ${a + 1}: Argue (R${round + 1})`,
            detail: `Agent ${a + 1} presents ${round === 0 ? 'initial position' : 'counter-argument to previous round'}`,
          })
        }
      }
      steps.push({ id: id++, type: 'synthesize', label: 'Synthesize Consensus', detail: 'Identify agreements, resolve conflicts, produce final answer' })
      steps.push({ id: id++, type: 'done', label: 'Consensus Reached', detail: 'All agents agree or majority vote determines outcome' })
      break
    }
  }

  return steps
}

function getNodeColor(type: string): string {
  switch (type) {
    case 'observe': return 'border-blue-500/50 bg-blue-500/10 text-blue-300'
    case 'think': return 'border-purple-500/50 bg-purple-500/10 text-purple-300'
    case 'act': return 'border-orange-500/50 bg-orange-500/10 text-orange-300'
    case 'tool': return 'border-yellow-500/50 bg-yellow-500/10 text-yellow-300'
    case 'plan': return 'border-indigo-500/50 bg-indigo-500/10 text-indigo-300'
    case 'execute': return 'border-cyan-500/50 bg-cyan-500/10 text-cyan-300'
    case 'verify': return 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300'
    case 'delegate': return 'border-amber-500/50 bg-amber-500/10 text-amber-300'
    case 'collect': return 'border-teal-500/50 bg-teal-500/10 text-teal-300'
    case 'debate': return 'border-rose-500/50 bg-rose-500/10 text-rose-300'
    case 'synthesize': return 'border-violet-500/50 bg-violet-500/10 text-violet-300'
    case 'done': return 'border-green-500/50 bg-green-500/10 text-green-300'
    default: return 'border-muted-foreground/30 bg-muted/10 text-muted-foreground'
  }
}

function getNodeIcon(type: string): string {
  switch (type) {
    case 'observe': return '👁️'
    case 'think': return '🧠'
    case 'act': return '⚡'
    case 'tool': return '🔧'
    case 'plan': return '📋'
    case 'execute': return '▶️'
    case 'verify': return '✓'
    case 'delegate': return '👤'
    case 'collect': return '📥'
    case 'debate': return '💬'
    case 'synthesize': return '🔗'
    case 'done': return '✅'
    default: return '•'
  }
}

export function AgentArchitectureViz({ architecturePattern, maxIterations, toolsAvailable }: AgentArchitectureVizProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentStep, setCurrentStep] = useState(-1)
  const [iterationCount, setIterationCount] = useState(0)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const steps = generateSteps(architecturePattern, maxIterations, toolsAvailable)

  useEffect(() => {
    setCurrentStep(-1)
    setIsPlaying(false)
    setIterationCount(0)
  }, [architecturePattern, maxIterations, toolsAvailable])

  useEffect(() => {
    if (!isPlaying) {
      if (timerRef.current) clearTimeout(timerRef.current)
      return
    }

    const advanceStep = () => {
      setCurrentStep((prev) => {
        const next = prev + 1
        if (next >= steps.length) {
          setIsPlaying(false)
          return steps.length - 1
        }
        // Count iterations for ReAct pattern
        if (steps[next]?.type === 'observe') {
          setIterationCount((c) => c + 1)
        }
        return next
      })
      timerRef.current = setTimeout(advanceStep, 700)
    }

    timerRef.current = setTimeout(advanceStep, 500)

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [isPlaying, steps.length])

  const handlePlay = () => {
    setCurrentStep(-1)
    setIterationCount(0)
    setIsPlaying(true)
  }

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex items-center justify-between">
        <button
          onClick={handlePlay}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
            isPlaying
              ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20'
              : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'
          }`}
        >
          {isPlaying ? 'Playing...' : currentStep >= steps.length - 1 ? 'Replay' : 'Start Agent'}
        </button>
        <div className="flex gap-3 text-xs">
          <span className="rounded-full bg-indigo-500/10 px-2 py-1 text-indigo-400">
            Pattern: {architecturePattern.replace(/-/g, ' ')}
          </span>
          <span className="rounded-full bg-orange-500/10 px-2 py-1 text-orange-400">
            Max Iter: {maxIterations}
          </span>
          <span className="rounded-full bg-cyan-500/10 px-2 py-1 text-cyan-400">
            Tools: {toolsAvailable}
          </span>
        </div>
      </div>

      {/* Main Visualization */}
      <div className="rounded-xl border bg-card/50 p-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            {architecturePattern.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())} Loop
          </span>
          <div className="flex gap-3 text-xs">
            <span className="text-muted-foreground">
              Step: {currentStep + 1}/{steps.length}
            </span>
            {architecturePattern === 'single-react' && (
              <span className="text-muted-foreground">
                Iteration: {iterationCount}/{maxIterations}
              </span>
            )}
          </div>
        </div>

        {/* Agent Flow Visualization */}
        <div className="space-y-2 max-h-[320px] overflow-y-auto pr-2">
          {steps.map((step, i) => {
            const isActive = i === currentStep
            const isCompleted = i < currentStep
            const isPending = i > currentStep

            return (
              <motion.div
                key={step.id}
                className={`flex items-center gap-3 rounded-lg border p-2.5 transition-all ${getNodeColor(step.type)} ${
                  isActive ? 'ring-2 ring-primary/40 scale-[1.01]' : ''
                } ${isCompleted ? 'opacity-50' : isPending ? 'opacity-20' : ''}`}
                animate={{
                  opacity: isActive ? 1 : isCompleted ? 0.5 : 0.2,
                  scale: isActive ? 1.01 : 1,
                }}
                transition={{ duration: 0.2 }}
              >
                <span className="text-base flex-shrink-0">{getNodeIcon(step.type)}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold">{step.label}</span>
                    {step.type === 'tool' && (
                      <span className="text-sm">{TOOL_ICONS[i % toolsAvailable]}</span>
                    )}
                  </div>
                  {(isActive || isCompleted) && (
                    <motion.p
                      className="text-[10px] text-muted-foreground mt-0.5 truncate"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      {step.detail}
                    </motion.p>
                  )}
                </div>
                {isActive && (
                  <motion.div
                    className="h-2 w-2 rounded-full bg-primary flex-shrink-0"
                    animate={{ scale: [1, 1.3, 1] }}
                    transition={{ repeat: Infinity, duration: 0.8 }}
                  />
                )}
                {isCompleted && (
                  <span className="text-[10px] text-green-400 flex-shrink-0">done</span>
                )}
              </motion.div>
            )
          })}
        </div>

        {/* Tool Belt */}
        <div className="mt-4 pt-3 border-t border-border/30">
          <div className="text-xs font-medium text-muted-foreground mb-2">Available Tools</div>
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: toolsAvailable }).map((_, i) => {
              const toolNames = ['Search', 'Calculator', 'Database', 'Web API', 'Email', 'Code Exec', 'File I/O', 'Monitor', 'Network', 'Storage']
              const isUsed = currentStep >= 0 && steps.slice(0, currentStep + 1).some((s) => s.type === 'tool' || s.type === 'act' || s.type === 'execute')

              return (
                <motion.div
                  key={i}
                  className={`flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] ${
                    i < 3 && isUsed ? 'border-primary/40 bg-primary/10 text-primary' : 'border-muted-foreground/20 bg-muted/10 text-muted-foreground'
                  }`}
                  animate={{ opacity: i < 3 && isUsed ? 1 : 0.5 }}
                >
                  <span>{TOOL_ICONS[i]}</span>
                  <span>{toolNames[i] || `Tool ${i + 1}`}</span>
                </motion.div>
              )
            })}
          </div>
        </div>

        {/* Pattern-specific visual */}
        {architecturePattern === 'single-react' && currentStep >= 0 && (
          <div className="mt-3 pt-3 border-t border-border/30">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>Loop:</span>
              <div className="flex items-center gap-1">
                <div className="rounded border border-blue-500/30 bg-blue-500/10 px-1.5 py-0.5 text-[9px] text-blue-300">Observe</div>
                <span className="text-muted-foreground/40">→</span>
                <div className="rounded border border-purple-500/30 bg-purple-500/10 px-1.5 py-0.5 text-[9px] text-purple-300">Think</div>
                <span className="text-muted-foreground/40">→</span>
                <div className="rounded border border-orange-500/30 bg-orange-500/10 px-1.5 py-0.5 text-[9px] text-orange-300">Act</div>
                <span className="text-muted-foreground/40">↺</span>
              </div>
              <span className="ml-auto text-[10px]">{iterationCount} of {maxIterations} max iterations</span>
            </div>
          </div>
        )}

        {architecturePattern === 'multi-agent-supervisor' && currentStep >= 0 && (
          <div className="mt-3 pt-3 border-t border-border/30">
            <div className="flex items-center justify-center gap-4 text-xs">
              <div className="flex flex-col items-center gap-1">
                <div className="rounded border border-indigo-500/30 bg-indigo-500/10 px-2 py-1 text-[9px] text-indigo-300 font-medium">Supervisor</div>
                <div className="flex gap-1">
                  {Array.from({ length: Math.min(toolsAvailable, 4) }).map((_, i) => (
                    <div key={i} className="w-0.5 h-3 bg-muted-foreground/20" />
                  ))}
                </div>
                <div className="flex gap-2">
                  {Array.from({ length: Math.min(toolsAvailable, 4) }).map((_, i) => (
                    <motion.div
                      key={i}
                      className="rounded border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 text-[8px] text-amber-300"
                      animate={{ opacity: currentStep > 2 + i ? 0.5 : currentStep === 2 + i ? 1 : 0.3 }}
                    >
                      W{i + 1}
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Explanation Panel */}
      <AgentExplanation
        architecturePattern={architecturePattern}
        maxIterations={maxIterations}
        toolsAvailable={toolsAvailable}
        currentStep={currentStep}
        totalSteps={steps.length}
        isPlaying={isPlaying}
      />
    </div>
  )
}

function AgentExplanation({
  architecturePattern,
  maxIterations,
  toolsAvailable,
  currentStep,
  totalSteps,
  isPlaying,
}: {
  architecturePattern: string
  maxIterations: number
  toolsAvailable: number
  currentStep: number
  totalSteps: number
  isPlaying: boolean
}) {
  const explanations: Record<string, { title: string; how: string; observation: string; tradeoff: string; realWorld: string }> = {
    'single-react': {
      title: 'ReAct (Reasoning + Acting) Agent',
      how: 'The agent follows an Observe-Think-Act loop. At each iteration it: (1) observes the current state and any tool outputs, (2) reasons about what to do next using chain-of-thought, and (3) takes an action (tool call or final answer). This continues until the agent decides it has enough information or hits the max iteration limit.',
      observation: 'Watch the loop repeat — each iteration refines understanding. The agent may call different tools in sequence, building up context. Notice how tool outputs feed back as observations. The agent must decide when to stop looping and produce a final answer.',
      tradeoff: 'Simple and flexible — handles diverse tasks with a single loop. But: can get stuck in loops (hence max iterations), each iteration adds latency and cost, and the agent may call unnecessary tools. No upfront planning means it may take inefficient paths.',
      realWorld: 'LangChain AgentExecutor, AutoGPT, OpenAI function-calling agents. The default pattern for single-agent systems. Used in customer support bots, research assistants, and code generation tools.',
    },
    'plan-and-execute': {
      title: 'Plan-and-Execute Agent',
      how: 'The agent first creates a complete plan (task decomposition) before executing any steps. The plan is a sequence of subtasks. Each subtask is then executed in order, potentially using tools. After all subtasks complete, results are verified against the original goal. Re-planning is triggered if verification fails.',
      observation: 'Notice the distinct phases: planning happens upfront (all subtasks determined first), then execution is sequential. This is more structured than ReAct — the agent commits to a strategy before acting. Verification at the end catches plan failures.',
      tradeoff: 'More efficient for complex multi-step tasks (no wandering). Better token efficiency since plan avoids redundant exploration. But: plan may be wrong (garbage in, garbage out), re-planning is expensive, and less adaptive to unexpected tool outputs mid-execution.',
      realWorld: 'LangChain Plan-and-Execute agent, BabyAGI, Devin (code agent). Best for well-defined multi-step tasks: research reports, data pipelines, code refactoring. The "plan" step amortizes reasoning cost over many actions.',
    },
    'multi-agent-supervisor': {
      title: 'Multi-Agent Supervisor Pattern',
      how: 'A supervisor agent receives the task, decomposes it, and delegates subtasks to specialized worker agents. Each worker operates independently with its own tools and expertise. The supervisor collects results, checks for consistency, and may re-delegate if results are unsatisfactory. Workers do not communicate directly with each other.',
      observation: 'The supervisor orchestrates — it never does the actual work. Workers execute in parallel (or sequence). Notice how the supervisor validates combined results — it catches conflicts between workers. This is hierarchical: supervisor has authority over workers.',
      tradeoff: 'Excellent for tasks requiring diverse expertise (each worker is specialized). Parallel execution reduces latency. But: communication overhead between supervisor and workers, supervisor is a single point of failure, and complex to orchestrate correctly. Workers cannot help each other.',
      realWorld: 'CrewAI, LangGraph multi-agent, Microsoft AutoGen. Used in complex workflows: "Research Agent" + "Writing Agent" + "Review Agent" for content creation. Also: code agents where "Planner" delegates to "Coder" and "Tester".',
    },
    'multi-agent-debate': {
      title: 'Multi-Agent Debate Pattern',
      how: 'Multiple agents independently analyze the same problem, then engage in structured rounds of debate. Each agent presents arguments, critiques others\' positions, and refines their stance. After multiple rounds, a synthesis step identifies consensus or uses majority voting. Disagreements highlight uncertainty.',
      observation: 'Each round produces new arguments that challenge previous positions. Watch agents change their stance when presented with compelling counter-arguments. The debate surface reveals edge cases and assumptions that a single agent would miss. Consensus emerges gradually.',
      tradeoff: 'Highest quality for ambiguous/complex reasoning — catches errors through adversarial review. Naturally calibrates confidence (disagreement = uncertainty). But: very expensive (N agents x M rounds of generation), high latency, and debate can be circular if agents lack genuine diversity.',
      realWorld: 'Society of Minds (Google), LLM Debate (Anthropic research), ChatEval. Used for: high-stakes decisions, content moderation, complex analysis where correctness matters more than speed. Also: red-teaming and safety evaluation.',
    },
  }

  const info = explanations[architecturePattern] || explanations['single-react']

  // Compute cost/latency estimates
  const estimatedCalls = architecturePattern === 'single-react' ? maxIterations * 2
    : architecturePattern === 'plan-and-execute' ? maxIterations + 3
    : architecturePattern === 'multi-agent-supervisor' ? toolsAvailable + 3
    : Math.min(toolsAvailable, 3) * Math.min(maxIterations, 3) + 2
  const estimatedLatency = estimatedCalls * 1.5 // ~1.5s per LLM call
  const estimatedTokens = estimatedCalls * 800 // ~800 tokens per call average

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
      {(isPlaying || currentStep >= totalSteps - 1) && (
        <div className="mt-4 space-y-2 border-t border-border pt-3">
          <p className="text-xs font-medium uppercase tracking-wider text-primary">Live Insights</p>
          <div className="space-y-1.5 text-xs text-muted-foreground">
            <p>
              Estimated LLM calls: <span className="font-semibold text-foreground">{estimatedCalls}</span>
              {' '} | Latency: <span className={`font-semibold ${estimatedLatency > 15 ? 'text-red-400' : estimatedLatency > 8 ? 'text-yellow-400' : 'text-green-400'}`}>~{estimatedLatency.toFixed(1)}s</span>
              {' '} | Tokens: <span className="font-semibold text-foreground">~{(estimatedTokens / 1000).toFixed(1)}K</span>
            </p>
            <p>
              Max iterations = {maxIterations}: {maxIterations <= 3 ? 'Conservative — agent will terminate quickly even if task is incomplete. Good for simple lookups, risky for complex research.' : maxIterations <= 7 ? 'Balanced — enough room for multi-step reasoning without runaway loops.' : 'High iteration limit — agent can explore extensively but risk of looping and high cost increases.'}
            </p>
            <p>
              Tools available = {toolsAvailable}: {toolsAvailable <= 3 ? 'Focused toolset — agent selects quickly but may lack capabilities for complex tasks.' : toolsAvailable <= 6 ? 'Good variety — covers most use cases without overwhelming the agent\'s tool selection.' : 'Large toolset — powerful but agent may struggle with tool selection (tool confusion problem). Consider tool descriptions carefully.'}
            </p>
            {architecturePattern === 'single-react' && (
              <p className="text-blue-400">
                ReAct agents spend ~40% of tokens on reasoning traces. Consider structured output to reduce reasoning verbosity while maintaining quality.
              </p>
            )}
            {architecturePattern === 'plan-and-execute' && (
              <p className="text-indigo-400">
                Plan quality is critical — a bad plan wastes all subsequent execution. Consider plan validation or using a stronger model for the planning step only.
              </p>
            )}
            {architecturePattern === 'multi-agent-supervisor' && (
              <p className="text-amber-400">
                Worker specialization is key. Each worker should have a distinct tool set and system prompt. Generic workers provide no benefit over a single ReAct agent.
              </p>
            )}
            {architecturePattern === 'multi-agent-debate' && (
              <p className="text-rose-400">
                Debate is only useful when agents have genuinely diverse perspectives. Using the same model with identical prompts produces agreement, not insight. Vary temperature or system prompts.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
