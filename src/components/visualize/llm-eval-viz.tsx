'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface LlmEvalVizProps {
  evalMethod: string
  sampleSize: number
  showConfidence: boolean
}

interface BenchmarkScore {
  name: string
  score: number
  maxScore: number
  confidence: number
}

interface JudgeStep {
  label: string
  detail: string
  color: string
}

function getBenchmarkScores(sampleSize: number): Record<string, BenchmarkScore[]> {
  // Confidence interval narrows with sample size
  const confidenceWidth = Math.max(1, 15 / Math.sqrt(sampleSize / 100))

  return {
    'Claude Opus': [
      { name: 'MMLU', score: 86.8, maxScore: 100, confidence: confidenceWidth },
      { name: 'HumanEval', score: 92.0, maxScore: 100, confidence: confidenceWidth * 1.2 },
      { name: 'MATH', score: 78.3, maxScore: 100, confidence: confidenceWidth * 1.5 },
      { name: 'GSM8K', score: 95.0, maxScore: 100, confidence: confidenceWidth * 0.8 },
      { name: 'GPQA', score: 72.5, maxScore: 100, confidence: confidenceWidth * 1.8 },
      { name: 'MGSM', score: 90.2, maxScore: 100, confidence: confidenceWidth },
    ],
    'Claude Sonnet': [
      { name: 'MMLU', score: 82.0, maxScore: 100, confidence: confidenceWidth },
      { name: 'HumanEval', score: 85.0, maxScore: 100, confidence: confidenceWidth * 1.2 },
      { name: 'MATH', score: 68.4, maxScore: 100, confidence: confidenceWidth * 1.5 },
      { name: 'GSM8K', score: 91.0, maxScore: 100, confidence: confidenceWidth * 0.8 },
      { name: 'GPQA', score: 60.4, maxScore: 100, confidence: confidenceWidth * 1.8 },
      { name: 'MGSM', score: 85.1, maxScore: 100, confidence: confidenceWidth },
    ],
    'GPT-4o': [
      { name: 'MMLU', score: 85.7, maxScore: 100, confidence: confidenceWidth },
      { name: 'HumanEval', score: 90.2, maxScore: 100, confidence: confidenceWidth * 1.2 },
      { name: 'MATH', score: 76.6, maxScore: 100, confidence: confidenceWidth * 1.5 },
      { name: 'GSM8K', score: 94.2, maxScore: 100, confidence: confidenceWidth * 0.8 },
      { name: 'GPQA', score: 69.1, maxScore: 100, confidence: confidenceWidth * 1.8 },
      { name: 'MGSM', score: 88.5, maxScore: 100, confidence: confidenceWidth },
    ],
  }
}

export function LlmEvalViz({ evalMethod, sampleSize, showConfidence }: LlmEvalVizProps) {
  const [isRunning, setIsRunning] = useState(false)
  const [pipelineStep, setPipelineStep] = useState(0)
  const [evalComplete, setEvalComplete] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const benchmarkScores = getBenchmarkScores(sampleSize)
  const confidenceWidth = Math.max(1, 15 / Math.sqrt(sampleSize / 100))

  useEffect(() => {
    setPipelineStep(0)
    setEvalComplete(false)
    setIsRunning(false)
  }, [evalMethod, sampleSize, showConfidence])

  const runPipeline = () => {
    setIsRunning(true)
    setEvalComplete(false)
    setPipelineStep(0)

    let step = 0
    const maxSteps = evalMethod === 'benchmark-suite' ? 4 : evalMethod === 'llm-as-judge' ? 5 : evalMethod === 'human-eval' ? 5 : 4
    intervalRef.current = setInterval(() => {
      step++
      setPipelineStep(step)
      if (step >= maxSteps) {
        if (intervalRef.current) clearInterval(intervalRef.current)
        setIsRunning(false)
        setEvalComplete(true)
      }
    }, 800)
  }

  useEffect(() => {
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [])

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex items-center justify-between">
        <button
          onClick={runPipeline}
          disabled={isRunning}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
            isRunning
              ? 'bg-yellow-500/10 text-yellow-400'
              : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'
          }`}
        >
          {isRunning ? 'Evaluating...' : evalComplete ? 'Re-run Evaluation' : 'Run Evaluation Pipeline'}
        </button>
        <div className="flex gap-3 text-xs">
          <span className="rounded-full bg-blue-500/10 px-2 py-1 text-blue-400">
            Method: {evalMethod.replace('-', ' ')}
          </span>
          <span className="rounded-full bg-purple-500/10 px-2 py-1 text-purple-400">
            n={sampleSize}
          </span>
          {showConfidence && (
            <span className="rounded-full bg-orange-500/10 px-2 py-1 text-orange-400">
              CI: +/-{confidenceWidth.toFixed(1)}%
            </span>
          )}
        </div>
      </div>

      {/* Visualization based on method */}
      <div className="rounded-xl border bg-card/50 p-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            {evalMethod === 'benchmark-suite' && 'Benchmark Scores'}
            {evalMethod === 'llm-as-judge' && 'LLM-as-Judge Pipeline'}
            {evalMethod === 'human-eval' && 'Human Annotation Pipeline'}
            {evalMethod === 'automated-metrics' && 'Automated Metrics Computation'}
          </span>
          <span className="text-xs text-muted-foreground">
            Sample size: {sampleSize} | Confidence: {showConfidence ? 'shown' : 'hidden'}
          </span>
        </div>

        <AnimatePresence mode="wait">
          {evalMethod === 'benchmark-suite' && (
            <motion.div
              key="benchmark"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              {/* Bar chart comparison */}
              {Object.entries(benchmarkScores).map(([modelName, scores], modelIdx) => (
                <div key={modelName} className="space-y-1">
                  <p className="text-xs font-medium">{modelName}</p>
                  <div className="grid grid-cols-6 gap-1">
                    {scores.map((bench, i) => (
                      <div key={bench.name} className="flex flex-col items-center gap-0.5">
                        <div className="relative w-full h-20 bg-muted/20 rounded overflow-hidden flex items-end justify-center">
                          <motion.div
                            className={`w-full rounded-t ${
                              modelIdx === 0 ? 'bg-purple-500/70' : modelIdx === 1 ? 'bg-blue-500/70' : 'bg-green-500/70'
                            }`}
                            initial={{ height: 0 }}
                            animate={{ height: evalComplete || !isRunning ? `${bench.score}%` : '0%' }}
                            transition={{ duration: 0.5, delay: i * 0.1 + modelIdx * 0.3 }}
                          />
                          {showConfidence && (evalComplete || !isRunning) && (
                            <motion.div
                              className="absolute w-full flex items-center justify-center"
                              style={{ bottom: `${bench.score - bench.confidence}%` }}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              transition={{ delay: 1 }}
                            >
                              <div className="w-3/4 flex flex-col items-center">
                                <div className="w-px bg-foreground/40" style={{ height: `${bench.confidence * 2}%` }} />
                                <div className="w-2 h-px bg-foreground/40" />
                              </div>
                            </motion.div>
                          )}
                        </div>
                        <span className="text-[8px] text-muted-foreground">{bench.name}</span>
                        <span className="text-[9px] font-medium">{bench.score.toFixed(1)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </motion.div>
          )}

          {evalMethod === 'llm-as-judge' && (
            <motion.div
              key="judge"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-3"
            >
              {/* Pipeline flow */}
              {[
                { label: 'Test Case Input', detail: '"Explain quantum entanglement to a 10-year-old"', color: 'bg-blue-500' },
                { label: 'Model Under Test', detail: 'Generates response (512 tokens)', color: 'bg-purple-500' },
                { label: 'Judge LLM (Claude Opus)', detail: 'Evaluates: relevance, accuracy, clarity, safety', color: 'bg-orange-500' },
                { label: 'Structured Score', detail: 'Score: 4.2/5 | "Clear analogy but misses non-locality"', color: 'bg-green-500' },
                { label: 'Aggregation', detail: `Mean: 4.1/5 (n=${sampleSize}, CI: +/-${(1.5 / Math.sqrt(sampleSize / 50)).toFixed(2)})`, color: 'bg-cyan-500' },
              ].map((step, i) => (
                <motion.div
                  key={i}
                  className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
                    pipelineStep > i ? 'border-primary/30 bg-primary/5' : pipelineStep === i ? 'border-yellow-400/50 bg-yellow-500/5' : 'border-border bg-muted/10'
                  }`}
                  animate={{
                    opacity: pipelineStep >= i || !isRunning ? 1 : 0.3,
                    scale: pipelineStep === i ? 1.01 : 1,
                  }}
                  transition={{ duration: 0.3 }}
                >
                  <div className={`h-3 w-3 rounded-full ${pipelineStep > i ? step.color : 'bg-muted-foreground/30'}`} />
                  <div className="flex-1">
                    <p className="text-xs font-medium">{step.label}</p>
                    <p className="text-[10px] text-muted-foreground">{step.detail}</p>
                  </div>
                  {pipelineStep > i && (
                    <motion.span
                      className="text-[9px] text-green-400"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      Done
                    </motion.span>
                  )}
                  {pipelineStep === i && isRunning && (
                    <motion.span
                      className="text-[9px] text-yellow-400"
                      animate={{ opacity: [1, 0.5, 1] }}
                      transition={{ repeat: Infinity, duration: 1 }}
                    >
                      Processing
                    </motion.span>
                  )}
                </motion.div>
              ))}
            </motion.div>
          )}

          {evalMethod === 'human-eval' && (
            <motion.div
              key="human"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-3"
            >
              {/* Annotation pipeline */}
              {[
                { label: 'Model Output', detail: '"Quantum entanglement links particles so measuring one instantly affects the other..."', color: 'bg-blue-500' },
                { label: 'Annotator Distribution', detail: 'Sent to 3 independent annotators with rubric', color: 'bg-purple-500' },
                { label: 'Annotations Complete', detail: 'A1: 4/5 | A2: 5/5 | A3: 4/5', color: 'bg-orange-500' },
                { label: 'Agreement Score', detail: `Cohen's Kappa: 0.78 (substantial agreement) | Fleiss' Kappa: 0.72`, color: 'bg-yellow-500' },
                { label: 'Final Label', detail: `Majority vote: 4/5 (confidence: ${sampleSize >= 500 ? 'high' : sampleSize >= 200 ? 'medium' : 'low'} at n=${sampleSize})`, color: 'bg-green-500' },
              ].map((step, i) => (
                <motion.div
                  key={i}
                  className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
                    pipelineStep > i ? 'border-primary/30 bg-primary/5' : pipelineStep === i ? 'border-yellow-400/50 bg-yellow-500/5' : 'border-border bg-muted/10'
                  }`}
                  animate={{
                    opacity: pipelineStep >= i || !isRunning ? 1 : 0.3,
                    scale: pipelineStep === i ? 1.01 : 1,
                  }}
                  transition={{ duration: 0.3 }}
                >
                  <div className={`h-3 w-3 rounded-full ${pipelineStep > i ? step.color : 'bg-muted-foreground/30'}`} />
                  <div className="flex-1">
                    <p className="text-xs font-medium">{step.label}</p>
                    <p className="text-[10px] text-muted-foreground">{step.detail}</p>
                  </div>
                  {pipelineStep > i && (
                    <motion.span className="text-[9px] text-green-400" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                      Done
                    </motion.span>
                  )}
                  {pipelineStep === i && isRunning && (
                    <motion.span className="text-[9px] text-yellow-400" animate={{ opacity: [1, 0.5, 1] }} transition={{ repeat: Infinity, duration: 1 }}>
                      Processing
                    </motion.span>
                  )}
                </motion.div>
              ))}

              {/* Annotator agreement visualization */}
              {evalComplete && (
                <motion.div
                  className="mt-3 p-3 rounded-lg bg-muted/20 border"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <p className="text-[10px] font-medium text-muted-foreground mb-2">Inter-annotator Agreement Matrix</p>
                  <div className="grid grid-cols-4 gap-1 text-[9px]">
                    <div />
                    <div className="text-center font-medium">A1</div>
                    <div className="text-center font-medium">A2</div>
                    <div className="text-center font-medium">A3</div>
                    <div className="font-medium">A1</div>
                    <div className="text-center bg-green-500/20 rounded p-1">1.00</div>
                    <div className="text-center bg-yellow-500/20 rounded p-1">0.78</div>
                    <div className="text-center bg-green-500/20 rounded p-1">0.85</div>
                    <div className="font-medium">A2</div>
                    <div className="text-center bg-yellow-500/20 rounded p-1">0.78</div>
                    <div className="text-center bg-green-500/20 rounded p-1">1.00</div>
                    <div className="text-center bg-yellow-500/20 rounded p-1">0.73</div>
                    <div className="font-medium">A3</div>
                    <div className="text-center bg-green-500/20 rounded p-1">0.85</div>
                    <div className="text-center bg-yellow-500/20 rounded p-1">0.73</div>
                    <div className="text-center bg-green-500/20 rounded p-1">1.00</div>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}

          {evalMethod === 'automated-metrics' && (
            <motion.div
              key="metrics"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-3"
            >
              {/* Metrics computation flow */}
              {[
                { label: 'Reference & Candidate Pair', detail: 'Ref: "The cat sat on the mat" | Cand: "A cat is sitting on the mat"', color: 'bg-blue-500' },
                { label: 'Tokenize & Compute N-grams', detail: 'Unigrams, bigrams, trigrams extracted for both sequences', color: 'bg-purple-500' },
                { label: 'Score Computation', detail: 'BLEU: n-gram precision | ROUGE: recall-oriented overlap | BERTScore: embedding similarity', color: 'bg-orange-500' },
                { label: 'Results', detail: `BLEU: 0.54 | ROUGE-L: 0.71 | BERTScore: 0.92 (n=${sampleSize})`, color: 'bg-green-500' },
              ].map((step, i) => (
                <motion.div
                  key={i}
                  className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
                    pipelineStep > i ? 'border-primary/30 bg-primary/5' : pipelineStep === i ? 'border-yellow-400/50 bg-yellow-500/5' : 'border-border bg-muted/10'
                  }`}
                  animate={{
                    opacity: pipelineStep >= i || !isRunning ? 1 : 0.3,
                    scale: pipelineStep === i ? 1.01 : 1,
                  }}
                  transition={{ duration: 0.3 }}
                >
                  <div className={`h-3 w-3 rounded-full ${pipelineStep > i ? step.color : 'bg-muted-foreground/30'}`} />
                  <div className="flex-1">
                    <p className="text-xs font-medium">{step.label}</p>
                    <p className="text-[10px] text-muted-foreground">{step.detail}</p>
                  </div>
                  {pipelineStep > i && (
                    <motion.span className="text-[9px] text-green-400" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                      Done
                    </motion.span>
                  )}
                  {pipelineStep === i && isRunning && (
                    <motion.span className="text-[9px] text-yellow-400" animate={{ opacity: [1, 0.5, 1] }} transition={{ repeat: Infinity, duration: 1 }}>
                      Computing
                    </motion.span>
                  )}
                </motion.div>
              ))}

              {/* Metrics comparison */}
              {evalComplete && (
                <motion.div
                  className="mt-3 grid grid-cols-3 gap-3"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  {[
                    { name: 'BLEU', score: 0.54, desc: 'Precision-focused', color: 'bg-blue-500', weakness: 'Ignores recall' },
                    { name: 'ROUGE-L', score: 0.71, desc: 'Recall-focused (LCS)', color: 'bg-red-500', weakness: 'Surface-level' },
                    { name: 'BERTScore', score: 0.92, desc: 'Semantic similarity', color: 'bg-purple-500', weakness: 'Expensive' },
                  ].map((metric) => (
                    <div key={metric.name} className="p-3 rounded-lg border bg-muted/10 text-center">
                      <p className="text-xs font-semibold">{metric.name}</p>
                      <div className="my-2 relative h-16 w-16 mx-auto">
                        <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                          <circle cx="18" cy="18" r="14" fill="none" className="stroke-muted/30" strokeWidth="3" />
                          <motion.circle
                            cx="18" cy="18" r="14" fill="none"
                            className={`${metric.color.replace('bg-', 'stroke-')}`}
                            strokeWidth="3"
                            strokeDasharray={`${metric.score * 88} 88`}
                            initial={{ strokeDasharray: '0 88' }}
                            animate={{ strokeDasharray: `${metric.score * 88} 88` }}
                            transition={{ duration: 1, delay: 0.3 }}
                          />
                        </svg>
                        <span className="absolute inset-0 flex items-center justify-center text-xs font-bold">
                          {metric.score.toFixed(2)}
                        </span>
                      </div>
                      <p className="text-[9px] text-muted-foreground">{metric.desc}</p>
                      {showConfidence && (
                        <p className="text-[8px] text-orange-400 mt-0.5">+/-{(0.05 / Math.sqrt(sampleSize / 100)).toFixed(3)}</p>
                      )}
                    </div>
                  ))}
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Statistical confidence indicator */}
      {showConfidence && (
        <div className="rounded-lg border bg-card/50 p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-muted-foreground">Statistical Confidence (95% CI)</p>
            <span className={`text-[10px] font-semibold ${
              sampleSize >= 1000 ? 'text-green-400' : sampleSize >= 300 ? 'text-yellow-400' : 'text-red-400'
            }`}>
              {sampleSize >= 1000 ? 'High' : sampleSize >= 300 ? 'Moderate' : 'Low'} confidence
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-2 rounded-full bg-muted/30 overflow-hidden">
              <motion.div
                className={`h-full rounded-full ${
                  sampleSize >= 1000 ? 'bg-green-500' : sampleSize >= 300 ? 'bg-yellow-500' : 'bg-red-500'
                }`}
                animate={{ width: `${Math.min(100, (sampleSize / 1000) * 100)}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
            <span className="text-[10px] text-muted-foreground w-20 text-right">
              CI width: +/-{confidenceWidth.toFixed(1)}%
            </span>
          </div>
          <p className="text-[9px] text-muted-foreground mt-1">
            {sampleSize < 100 && 'Very wide confidence intervals — results are unreliable. Need at least 300+ samples.'}
            {sampleSize >= 100 && sampleSize < 300 && 'Intervals are wide. Results indicate direction but not precise differences between models.'}
            {sampleSize >= 300 && sampleSize < 1000 && 'Reasonable confidence. Can distinguish models with >5% performance gap.'}
            {sampleSize >= 1000 && 'Tight confidence intervals. Can reliably distinguish even small (~2%) performance differences between models.'}
          </p>
        </div>
      )}

      {/* Explanation Panel */}
      <LlmEvalExplanation
        evalMethod={evalMethod}
        sampleSize={sampleSize}
        showConfidence={showConfidence}
        evalComplete={evalComplete}
        confidenceWidth={confidenceWidth}
      />
    </div>
  )
}

function LlmEvalExplanation({
  evalMethod,
  sampleSize,
  showConfidence,
  evalComplete,
  confidenceWidth,
}: {
  evalMethod: string
  sampleSize: number
  showConfidence: boolean
  evalComplete: boolean
  confidenceWidth: number
}) {
  const explanations: Record<string, { title: string; how: string; observation: string; tradeoff: string; realWorld: string }> = {
    'benchmark-suite': {
      title: 'Benchmark Suite Evaluation',
      how: 'Standardized benchmarks (MMLU, HumanEval, MATH, GSM8K, GPQA) measure models across predefined tasks with known correct answers. Each benchmark targets a specific capability: MMLU tests broad knowledge, HumanEval tests code generation, MATH tests mathematical reasoning, GPQA tests graduate-level science. Scores are computed as accuracy (% correct) on the test set.',
      observation: 'Notice how models have different strength profiles — a model may excel at code (HumanEval) but lag on math (MATH). No single benchmark tells the whole story. The confidence intervals widen for harder benchmarks (GPQA) because there are fewer test cases and more variance in difficulty.',
      tradeoff: 'Benchmarks are reproducible and comparable across models, but they suffer from data contamination (models may have trained on test data), saturation (top models all score 90%+), and narrow coverage (real-world tasks differ from benchmark format). They tell you ceiling capability, not real-world performance on YOUR data.',
      realWorld: 'Model providers publish benchmark results on release. Hugging Face Open LLM Leaderboard tracks open models. In practice, use benchmarks as initial filter (eliminate weak models), then validate on your specific task with domain-specific evals.',
    },
    'llm-as-judge': {
      title: 'LLM-as-Judge Evaluation',
      how: 'A stronger model (typically Claude Opus or GPT-4) evaluates the output of the model being tested. The judge receives: the original prompt, the model output, and a scoring rubric. It provides both a numerical score and natural language reasoning for its judgment. This is run across hundreds/thousands of test cases and aggregated.',
      observation: 'The pipeline shows the full flow: test case generation, model inference, judge evaluation, and score aggregation. The judge provides reasoning, making results interpretable. Key insight: judge quality determines eval quality — using a weaker judge on a stronger model produces unreliable results.',
      tradeoff: 'Scales infinitely (no human bottleneck), provides reasoning for each score, and handles open-ended generation well. But: judge bias (systematic preferences for verbosity, certain formats), self-preference bias (Claude judges prefer Claude outputs), and high cost (every eval case requires a premium model call).',
      realWorld: 'Anthropic uses Constitutional AI for model evaluation. MT-Bench (LMSYS) uses GPT-4 as judge. Chatbot Arena uses pairwise comparisons. In production: pair LLM-judge with periodic human audits to calibrate and detect drift.',
    },
    'human-eval': {
      title: 'Human Evaluation Pipeline',
      how: 'Trained annotators score model outputs on defined criteria using a rubric. Multiple annotators (typically 3-5) independently rate each output to measure inter-annotator agreement. Final labels are determined by majority vote or averaging. Agreement metrics (Cohen/Fleiss Kappa) validate that the rubric is clear and annotators are consistent.',
      observation: 'The pipeline shows multiple independent annotators scoring the same output, followed by agreement computation. High agreement (Kappa > 0.8) means the rubric is clear. Low agreement suggests: ambiguous rubric, subjective task, or poor annotator training. The majority vote produces the final label.',
      tradeoff: 'Gold standard for subjective quality (creativity, helpfulness, safety). But: expensive ($2-10 per annotation), slow (days/weeks for large sets), hard to scale, annotator fatigue, cultural/demographic biases, and limited reproducibility (different annotators may disagree).',
      realWorld: 'OpenAI RLHF pipeline uses thousands of human preference annotations. Scale AI, Surge AI, and Amazon Mechanical Turk provide annotation services. Best practice: use human eval for high-stakes decisions (model releases, safety evaluations), LLM-judge for rapid iteration.',
    },
    'automated-metrics': {
      title: 'Automated Metrics (BLEU/ROUGE/BERTScore)',
      how: 'Reference-based metrics compare model output against ground truth references. BLEU measures n-gram precision (how many generated n-grams appear in the reference). ROUGE measures n-gram recall (how many reference n-grams appear in the output). BERTScore uses contextual embeddings to measure semantic similarity, handling paraphrases that surface metrics miss.',
      observation: 'Three metrics give different perspectives: BLEU = "is everything the model said correct?", ROUGE = "did the model capture everything important?", BERTScore = "is the meaning preserved?". Note how BERTScore (0.92) is much higher than BLEU (0.54) for paraphrased outputs — it understands semantic equivalence.',
      tradeoff: 'Instant computation, perfectly reproducible, zero cost. But: require reference answers (not always available), penalize valid paraphrases (BLEU/ROUGE), cannot assess creativity/helpfulness/safety, and have low correlation with human judgment for open-ended generation. Best for translation, summarization with fixed references.',
      realWorld: 'Machine translation still uses BLEU (WMT competitions). Summarization research uses ROUGE. BERTScore is preferred for modern NLG evaluation. In production: use automated metrics as fast feedback during development, validate with human eval before launch.',
    },
  }

  const info = explanations[evalMethod] || explanations['benchmark-suite']

  return (
    <div className="space-y-3 rounded-xl border bg-card/50 p-5">
      <div className="flex items-center gap-2">
        <div className="h-2.5 w-2.5 rounded-full bg-orange-400" />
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
      {evalComplete && (
        <div className="mt-4 space-y-2 border-t border-border pt-3">
          <p className="text-xs font-medium uppercase tracking-wider text-orange-400">Live Insights</p>
          <div className="space-y-1.5 text-xs text-muted-foreground">
            <p>
              Statistical power: with n={sampleSize}, your 95% confidence interval is{' '}
              <span className={`font-semibold ${confidenceWidth < 3 ? 'text-green-400' : confidenceWidth < 8 ? 'text-yellow-400' : 'text-red-400'}`}>
                +/-{confidenceWidth.toFixed(1)}%
              </span>
              {confidenceWidth >= 8 && ' — too wide to draw reliable conclusions. Increase sample size to 500+.'}
              {confidenceWidth >= 3 && confidenceWidth < 8 && ' — can detect large differences (>5%) between models.'}
              {confidenceWidth < 3 && ' — tight enough to detect even small performance differences between models.'}
            </p>
            {evalMethod === 'llm-as-judge' && (
              <p className="text-yellow-400">
                Cost estimate: {sampleSize} judge calls at ~$0.03 each = ~${(sampleSize * 0.03).toFixed(2)}. For rapid iteration, consider testing on a 100-sample subset first.
              </p>
            )}
            {evalMethod === 'human-eval' && (
              <p className="text-yellow-400">
                Annotation cost: {sampleSize} samples x 3 annotators x ~$3/annotation = ~${(sampleSize * 3 * 3).toLocaleString()}. Timeline: {Math.ceil(sampleSize / 200)} days with a pool of 10 annotators.
              </p>
            )}
            {evalMethod === 'benchmark-suite' && (
              <p>
                Benchmark contamination warning: newer models may have been trained on benchmark data. Always supplement with held-out domain-specific evaluations.
              </p>
            )}
            {evalMethod === 'automated-metrics' && (
              <p>
                Correlation with human judgment: BERTScore ~0.7, ROUGE-L ~0.5, BLEU ~0.4. For open-ended generation, automated metrics alone are insufficient — use LLM-judge or human eval.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
