'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface PromptEngineeringVizProps {
  technique: string
  outputFormat: string
  examplesCount: number
}

interface PromptSection {
  type: 'system' | 'example' | 'cot' | 'tot' | 'query' | 'format'
  label: string
  content: string
  color: string
}

function buildPromptSections(technique: string, outputFormat: string, examplesCount: number): PromptSection[] {
  const sections: PromptSection[] = []

  // System instruction
  sections.push({
    type: 'system',
    label: 'System Instruction',
    content: technique === 'zero-shot'
      ? 'You are a helpful assistant. Classify the sentiment of the following text.'
      : technique === 'few-shot'
        ? 'You are a sentiment classifier. Given a text, output the sentiment. Follow the examples below.'
        : technique === 'cot'
          ? 'You are an expert analyst. Think through your reasoning step by step before providing a final answer.'
          : 'You are a panel of expert analysts. Consider multiple reasoning paths and synthesize the best answer.',
    color: 'border-blue-500/50 bg-blue-500/10',
  })

  // Examples for few-shot and CoT
  if (technique === 'few-shot' || technique === 'cot') {
    const examples = [
      { input: '"I love this product, it works perfectly!"', output: 'Positive' },
      { input: '"Terrible experience, would not recommend."', output: 'Negative' },
      { input: '"It is okay, nothing special but does the job."', output: 'Neutral' },
      { input: '"Absolutely fantastic service and quality!"', output: 'Positive' },
      { input: '"Waste of money, broke after one day."', output: 'Negative' },
    ]

    for (let i = 0; i < Math.min(examplesCount, examples.length); i++) {
      const cotReasoning = technique === 'cot'
        ? `\nReasoning: The text uses ${examples[i].output === 'Positive' ? 'positive language ("love", "perfectly")' : examples[i].output === 'Negative' ? 'negative language ("terrible", "not recommend")' : 'neutral/mixed language ("okay", "nothing special")'}, indicating ${examples[i].output.toLowerCase()} sentiment.`
        : ''
      sections.push({
        type: 'example',
        label: `Example ${i + 1}`,
        content: `Input: ${examples[i].input}\n${cotReasoning}\nOutput: ${examples[i].output}`,
        color: 'border-amber-500/50 bg-amber-500/10',
      })
    }
  }

  // CoT chain trigger
  if (technique === 'cot') {
    sections.push({
      type: 'cot',
      label: 'Chain-of-Thought Trigger',
      content: "Let's think step by step:\n1. Identify key emotional words\n2. Assess overall tone\n3. Consider context and qualifiers\n4. Determine final sentiment",
      color: 'border-emerald-500/50 bg-emerald-500/10',
    })
  }

  // Tree of Thoughts
  if (technique === 'tot') {
    sections.push({
      type: 'tot',
      label: 'Tree of Thoughts Structure',
      content: 'Generate 3 independent reasoning paths:\n- Path A: Lexical analysis (word-level sentiment)\n- Path B: Contextual analysis (sentence-level meaning)\n- Path C: Pragmatic analysis (intent and tone)\n\nFor each path, evaluate confidence. Select the path with highest confidence or synthesize if paths agree.',
      color: 'border-violet-500/50 bg-violet-500/10',
    })
  }

  // User query
  sections.push({
    type: 'query',
    label: 'User Query',
    content: 'Classify: "The product arrived late but the quality exceeded my expectations."',
    color: 'border-cyan-500/50 bg-cyan-500/10',
  })

  // Format instruction
  sections.push({
    type: 'format',
    label: 'Format Instruction',
    content: outputFormat === 'json'
      ? 'Respond ONLY with valid JSON: {"sentiment": "positive|negative|neutral", "confidence": 0.0-1.0}'
      : outputFormat === 'xml-tags'
        ? 'Respond using XML tags:\n<sentiment>positive|negative|neutral</sentiment>\n<confidence>0.0-1.0</confidence>\n<reasoning>your explanation</reasoning>'
        : outputFormat === 'function-call'
          ? 'Use the classify_sentiment function with parameters:\n- sentiment: "positive" | "negative" | "neutral"\n- confidence: float 0-1\n- evidence: string[]'
          : 'Respond with just the sentiment label: Positive, Negative, or Neutral.',
    color: 'border-pink-500/50 bg-pink-500/10',
  })

  return sections
}

function getOutputMetrics(technique: string, outputFormat: string, examplesCount: number) {
  let accuracy = 60
  let reasoningDepth = 20
  let tokenUsage = 100

  switch (technique) {
    case 'zero-shot':
      accuracy = 65
      reasoningDepth = 15
      tokenUsage = 80
      break
    case 'few-shot':
      accuracy = 72 + Math.min(examplesCount * 4, 15)
      reasoningDepth = 30 + examplesCount * 5
      tokenUsage = 150 + examplesCount * 80
      break
    case 'cot':
      accuracy = 82 + Math.min(examplesCount * 3, 10)
      reasoningDepth = 75 + examplesCount * 3
      tokenUsage = 300 + examplesCount * 100
      break
    case 'tot':
      accuracy = 88
      reasoningDepth = 90
      tokenUsage = 600
      break
  }

  if (outputFormat === 'json' || outputFormat === 'function-call') tokenUsage *= 0.8
  if (outputFormat === 'xml-tags') tokenUsage *= 1.1

  return {
    accuracy: Math.min(accuracy, 95),
    reasoningDepth: Math.min(reasoningDepth, 95),
    tokenUsage: Math.round(tokenUsage),
  }
}

function normalizeTechnique(t: string): string {
  if (t === 'chain-of-thought') return 'cot'
  if (t === 'tree-of-thought') return 'tot'
  return t
}

export function PromptEngineeringViz({ technique: rawTechnique, outputFormat, examplesCount }: PromptEngineeringVizProps) {
  const technique = normalizeTechnique(rawTechnique)
  const [highlightedSection, setHighlightedSection] = useState<number | null>(null)
  const sections = buildPromptSections(technique, outputFormat, examplesCount)
  const metrics = getOutputMetrics(technique, outputFormat, examplesCount)

  useEffect(() => {
    setHighlightedSection(null)
  }, [technique, outputFormat, examplesCount])

  return (
    <div className="space-y-4">
      {/* Header Stats */}
      <div className="flex items-center justify-between">
        <div className="flex gap-3 text-xs">
          <span className="rounded-full bg-blue-500/10 px-2 py-1 text-blue-400">
            Technique: {technique}
          </span>
          <span className="rounded-full bg-pink-500/10 px-2 py-1 text-pink-400">
            Format: {outputFormat}
          </span>
          {(technique === 'few-shot' || technique === 'cot') && (
            <span className="rounded-full bg-amber-500/10 px-2 py-1 text-amber-400">
              Examples: {examplesCount}
            </span>
          )}
        </div>
        <span className="text-xs text-muted-foreground">
          ~{metrics.tokenUsage} tokens
        </span>
      </div>

      {/* Main Visualization: Two-panel layout */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Left: Prompt Structure */}
        <div className="lg:col-span-3 rounded-xl border bg-card/50 p-4">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">
            Constructed Prompt
          </div>
          <div className="space-y-2">
            <AnimatePresence mode="popLayout">
              {sections.map((section, i) => (
                <motion.div
                  key={`${section.type}-${i}`}
                  className={`rounded-lg border p-3 cursor-pointer transition-all ${section.color} ${
                    highlightedSection === i ? 'ring-2 ring-primary/50' : ''
                  }`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2, delay: i * 0.05 }}
                  onClick={() => setHighlightedSection(highlightedSection === i ? null : i)}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <div className={`h-1.5 w-1.5 rounded-full ${
                      section.type === 'system' ? 'bg-blue-400' :
                      section.type === 'example' ? 'bg-amber-400' :
                      section.type === 'cot' ? 'bg-emerald-400' :
                      section.type === 'tot' ? 'bg-violet-400' :
                      section.type === 'query' ? 'bg-cyan-400' :
                      'bg-pink-400'
                    }`} />
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      {section.label}
                    </span>
                  </div>
                  <pre className="text-xs text-foreground/80 whitespace-pre-wrap font-mono leading-relaxed">
                    {section.content}
                  </pre>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Right: Output Quality */}
        <div className="lg:col-span-2 rounded-xl border bg-card/50 p-4 space-y-4">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Output Quality Indicators
          </div>

          {/* Accuracy Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Accuracy</span>
              <span className={`font-semibold ${metrics.accuracy > 85 ? 'text-green-400' : metrics.accuracy > 70 ? 'text-yellow-400' : 'text-red-400'}`}>
                {metrics.accuracy}%
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-muted/30 overflow-hidden">
              <motion.div
                className={`h-full rounded-full ${metrics.accuracy > 85 ? 'bg-green-500' : metrics.accuracy > 70 ? 'bg-yellow-500' : 'bg-red-500'}`}
                animate={{ width: `${metrics.accuracy}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>

          {/* Reasoning Depth Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Reasoning Depth</span>
              <span className={`font-semibold ${metrics.reasoningDepth > 70 ? 'text-green-400' : metrics.reasoningDepth > 40 ? 'text-yellow-400' : 'text-red-400'}`}>
                {metrics.reasoningDepth}%
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-muted/30 overflow-hidden">
              <motion.div
                className={`h-full rounded-full ${metrics.reasoningDepth > 70 ? 'bg-emerald-500' : metrics.reasoningDepth > 40 ? 'bg-yellow-500' : 'bg-orange-500'}`}
                animate={{ width: `${metrics.reasoningDepth}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>

          {/* Token Usage Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Token Usage</span>
              <span className="font-semibold text-foreground">{metrics.tokenUsage} tokens</span>
            </div>
            <div className="h-2.5 rounded-full bg-muted/30 overflow-hidden">
              <motion.div
                className={`h-full rounded-full ${metrics.tokenUsage > 500 ? 'bg-red-500' : metrics.tokenUsage > 300 ? 'bg-yellow-500' : 'bg-blue-500'}`}
                animate={{ width: `${Math.min((metrics.tokenUsage / 700) * 100, 100)}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>

          {/* Technique Visualization */}
          <div className="pt-3 border-t border-border/30">
            <div className="text-xs font-medium text-muted-foreground mb-2">Reasoning Structure</div>
            {technique === 'zero-shot' && (
              <div className="flex items-center gap-2">
                <div className="h-8 w-16 rounded border border-blue-500/30 bg-blue-500/10 flex items-center justify-center text-[9px] text-blue-300">Input</div>
                <div className="w-4 h-0.5 bg-muted-foreground/30" />
                <div className="h-8 w-16 rounded border border-green-500/30 bg-green-500/10 flex items-center justify-center text-[9px] text-green-300">Output</div>
              </div>
            )}
            {technique === 'few-shot' && (
              <div className="space-y-1">
                {Array.from({ length: Math.min(examplesCount, 3) }).map((_, i) => (
                  <motion.div
                    key={i}
                    className="flex items-center gap-1"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <div className="h-5 w-12 rounded border border-amber-500/30 bg-amber-500/10 flex items-center justify-center text-[8px] text-amber-300">Ex {i + 1}</div>
                    <div className="w-2 h-0.5 bg-muted-foreground/30" />
                    <div className="h-5 w-10 rounded border border-amber-500/20 bg-amber-500/5 flex items-center justify-center text-[8px] text-amber-200">Out</div>
                  </motion.div>
                ))}
                <div className="flex items-center gap-1 mt-1 pt-1 border-t border-border/20">
                  <div className="h-5 w-12 rounded border border-cyan-500/30 bg-cyan-500/10 flex items-center justify-center text-[8px] text-cyan-300">Query</div>
                  <div className="w-2 h-0.5 bg-muted-foreground/30" />
                  <div className="h-5 w-10 rounded border border-green-500/30 bg-green-500/10 flex items-center justify-center text-[8px] text-green-300">???</div>
                </div>
              </div>
            )}
            {technique === 'cot' && (
              <div className="flex items-center gap-1 flex-wrap">
                <div className="h-6 w-12 rounded border border-cyan-500/30 bg-cyan-500/10 flex items-center justify-center text-[8px] text-cyan-300">Input</div>
                <div className="w-2 h-0.5 bg-muted-foreground/30" />
                <div className="h-6 w-14 rounded border border-emerald-500/30 bg-emerald-500/10 flex items-center justify-center text-[8px] text-emerald-300">Step 1</div>
                <div className="w-2 h-0.5 bg-muted-foreground/30" />
                <div className="h-6 w-14 rounded border border-emerald-500/30 bg-emerald-500/10 flex items-center justify-center text-[8px] text-emerald-300">Step 2</div>
                <div className="w-2 h-0.5 bg-muted-foreground/30" />
                <div className="h-6 w-14 rounded border border-emerald-500/30 bg-emerald-500/10 flex items-center justify-center text-[8px] text-emerald-300">Step 3</div>
                <div className="w-2 h-0.5 bg-muted-foreground/30" />
                <div className="h-6 w-14 rounded border border-green-500/30 bg-green-500/10 flex items-center justify-center text-[8px] text-green-300">Answer</div>
              </div>
            )}
            {technique === 'tot' && (
              <div className="space-y-1">
                <div className="flex justify-center">
                  <div className="h-6 w-14 rounded border border-cyan-500/30 bg-cyan-500/10 flex items-center justify-center text-[8px] text-cyan-300">Query</div>
                </div>
                <div className="flex justify-center gap-4">
                  {['A', 'B', 'C'].map((path) => (
                    <div key={path} className="flex flex-col items-center gap-0.5">
                      <div className="w-0.5 h-2 bg-muted-foreground/30" />
                      <div className="h-5 w-12 rounded border border-violet-500/30 bg-violet-500/10 flex items-center justify-center text-[8px] text-violet-300">Path {path}</div>
                      <div className="w-0.5 h-2 bg-muted-foreground/30" />
                      <div className="h-4 w-8 rounded border border-violet-500/20 bg-violet-500/5 flex items-center justify-center text-[7px] text-violet-200">eval</div>
                    </div>
                  ))}
                </div>
                <div className="flex justify-center">
                  <div className="h-6 w-16 rounded border border-green-500/30 bg-green-500/10 flex items-center justify-center text-[8px] text-green-300">Synthesize</div>
                </div>
              </div>
            )}
          </div>

          {/* Cost Estimate */}
          <div className="pt-3 border-t border-border/30">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Est. Cost (GPT-4)</span>
              <span className="font-mono text-foreground">${(metrics.tokenUsage * 0.00003 + metrics.tokenUsage * 0.5 * 0.00006).toFixed(4)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Explanation Panel */}
      <PromptExplanation
        technique={technique}
        outputFormat={outputFormat}
        examplesCount={examplesCount}
        metrics={metrics}
      />
    </div>
  )
}

function PromptExplanation({
  technique,
  outputFormat,
  examplesCount,
  metrics,
}: {
  technique: string
  outputFormat: string
  examplesCount: number
  metrics: { accuracy: number; reasoningDepth: number; tokenUsage: number }
}) {
  const explanations: Record<string, { title: string; how: string; observation: string; tradeoff: string; realWorld: string }> = {
    'zero-shot': {
      title: 'Zero-Shot Prompting',
      how: 'The model receives only a task instruction and the input — no examples. It relies entirely on its pre-training knowledge to understand the task format and produce correct output. The prompt is minimal: just describe what you want and provide the input.',
      observation: 'The prompt is compact and token-efficient, but the model must infer the expected output format and level of detail entirely from the instruction. Accuracy depends heavily on how well the task aligns with the model\'s training distribution.',
      tradeoff: 'Minimal token cost and fast iteration. But lower accuracy on nuanced tasks, inconsistent output formatting, and the model may misinterpret ambiguous instructions. Works well for tasks the model has seen extensively in training.',
      realWorld: 'Quick prototyping, simple classification, summarization, translation. GPT-4 performs surprisingly well zero-shot on many tasks. Use as a baseline before adding complexity.',
    },
    'few-shot': {
      title: 'Few-Shot Prompting',
      how: 'The prompt includes N input-output examples before the actual query. The model learns the task pattern in-context from these demonstrations — the format, style, and expected reasoning. More examples generally improve accuracy up to a point of diminishing returns.',
      observation: 'Each example adds tokens but also adds signal. Notice how accuracy improves with examples, then plateaus. The model uses examples as a "pattern template" — it matches the query against examples to infer the right approach.',
      tradeoff: 'Significant accuracy improvement over zero-shot (typically +10-20%). But: linear token cost growth, risk of the model over-fitting to example patterns, and example selection/ordering matters significantly. Bad examples can hurt performance.',
      realWorld: 'Production classifiers, entity extraction, custom formatting. OpenAI recommends 3-5 examples for most tasks. Example selection is an active research area (KATE, EPR algorithms).',
    },
    cot: {
      title: 'Chain-of-Thought (CoT) Prompting',
      how: 'The prompt instructs the model to "think step by step" and optionally shows examples with explicit reasoning chains. This forces the model to decompose complex problems into sequential reasoning steps before reaching a conclusion, activating its capacity for multi-step inference.',
      observation: 'The reasoning chain makes the model\'s logic visible and debuggable. Accuracy improves dramatically on math, logic, and multi-step reasoning tasks. But token usage increases significantly — the model generates many "thinking" tokens before the answer.',
      tradeoff: 'Major accuracy gains on complex reasoning (+20-40% on math/logic). The reasoning is interpretable and debuggable. But: 2-4x more output tokens (higher cost/latency), can introduce reasoning errors that compound, and marginal benefit on simple factual tasks.',
      realWorld: 'Math word problems, code debugging, complex classification, multi-step planning. The basis for o1/o3 "thinking" models. "Let\'s think step by step" alone improves GPT-4 by ~10% on reasoning benchmarks.',
    },
    tot: {
      title: 'Tree of Thoughts (ToT) Prompting',
      how: 'The model explores multiple reasoning paths in parallel (like a search tree), evaluates each path\'s promise, and either selects the best path or synthesizes across paths. This mimics deliberate planning — considering alternatives before committing to an answer.',
      observation: 'Multiple paths are generated and evaluated independently. This catches errors that a single reasoning chain might miss. The "debate" between paths reveals edge cases and uncertainty. Final answers are more robust but come at 3-5x the token cost.',
      tradeoff: 'Highest accuracy on complex, ambiguous problems where multiple valid approaches exist. But: extremely token-expensive (3-5x CoT), high latency (multiple generation passes), complex to implement, and overkill for simple tasks where CoT suffices.',
      realWorld: 'Creative writing, game playing (24 puzzle), complex planning tasks, research-grade reasoning. Used in GPT-4 + external orchestration (LangChain, custom loops). The basis for agent-based reasoning systems.',
    },
  }

  const info = explanations[technique] || explanations['zero-shot']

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
      <div className="mt-4 space-y-2 border-t border-border pt-3">
        <p className="text-xs font-medium uppercase tracking-wider text-primary">Live Insights</p>
        <div className="space-y-1.5 text-xs text-muted-foreground">
          <p>
            Accuracy estimate: <span className={`font-semibold ${metrics.accuracy > 85 ? 'text-green-400' : metrics.accuracy > 70 ? 'text-yellow-400' : 'text-red-400'}`}>{metrics.accuracy}%</span>
            {technique === 'zero-shot' && ' — baseline without examples. Add few-shot examples to improve by ~15%.'}
            {technique === 'few-shot' && ` with ${examplesCount} example${examplesCount > 1 ? 's' : ''}. ${examplesCount < 3 ? 'Adding more examples (3-5) typically helps.' : examplesCount > 5 ? 'Diminishing returns — focus on example quality over quantity.' : 'Good example count for most tasks.'}`}
            {technique === 'cot' && ' — step-by-step reasoning activated. Particularly effective for tasks requiring logical deduction.'}
            {technique === 'tot' && ' — multiple reasoning paths explored. Highest accuracy but watch the cost.'}
          </p>
          <p>
            Token efficiency: <span className="font-semibold text-foreground">{metrics.tokenUsage} tokens</span> per query.
            {metrics.tokenUsage > 500 && ' At scale (1M queries/day), this costs ~$' + Math.round(metrics.tokenUsage * 0.00003 * 1000000) + '/day in input tokens alone.'}
            {metrics.tokenUsage < 200 && ' Very efficient — suitable for high-volume production use.'}
          </p>
          {outputFormat === 'json' && (
            <p className="text-pink-400">
              JSON mode reduces output variability and makes parsing reliable. But: the model may truncate complex reasoning to fit the schema structure.
            </p>
          )}
          {outputFormat === 'xml-tags' && (
            <p className="text-pink-400">
              XML tags provide clear structure without strict schema validation. Claude and other models handle XML well — it&apos;s a good middle ground between free-text and JSON.
            </p>
          )}
          {outputFormat === 'function-call' && (
            <p className="text-pink-400">
              Function calling (tool use) enforces schema at the API level — the model MUST produce valid parameters. Most reliable for production pipelines but limits flexibility.
            </p>
          )}
          {technique === 'cot' && examplesCount > 3 && (
            <p className="text-emerald-400">
              CoT + many examples is powerful but expensive. Consider: does each additional example add a genuinely different reasoning pattern? Diverse examples beat repetitive ones.
            </p>
          )}
          {technique === 'tot' && (
            <p className="text-violet-400">
              ToT requires orchestration logic to manage multiple paths. In production, consider using specialized reasoning models (o1, o3) which internalize this pattern at lower cost.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
