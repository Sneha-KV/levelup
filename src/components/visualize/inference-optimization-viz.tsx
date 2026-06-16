'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface InferenceOptimizationVizProps {
  modelSize: string
  optimization: string
  hardware: string
  concurrentUsers: number
}

export function InferenceOptimizationViz({ modelSize, optimization, hardware, concurrentUsers }: InferenceOptimizationVizProps) {
  const [step, setStep] = useState(0)

  const baseLatency = parseInt(modelSize) * 2
  const throughputMultiplier = optimization === 'baseline' ? 1 :
    optimization === 'continuous-batching' ? 3 :
    optimization === 'paged-attention' ? 4 :
    optimization === 'speculative-decoding' ? 2 :
    optimization === 'quantization-4bit' ? 2.5 : 8
  const memoryReduction = optimization === 'quantization-4bit' ? 75 : optimization === 'full-stack' ? 60 : 0

  const gpuMemory = hardware.includes('80GB') ? 80 : hardware.includes('48GB') ? 48 : 40
  const modelMemoryGB = parseInt(modelSize) * 2 // rough FP16 estimate
  const fitsInMemory = (memoryReduction > 0 ? modelMemoryGB * (1 - memoryReduction / 100) : modelMemoryGB) <= gpuMemory

  useEffect(() => {
    const interval = setInterval(() => setStep((s) => (s + 1) % 4), 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-card/50 p-6" style={{ minHeight: 220 }}>
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-4 text-center">
          {modelSize} on {hardware} | {optimization.replace(/-/g, ' ')} | {concurrentUsers} users
        </div>

        {/* Metrics comparison */}
        <div className="grid grid-cols-3 gap-3 max-w-sm mx-auto mb-4">
          <div className="rounded-lg border p-2 text-center">
            <div className="text-xs text-muted-foreground">Throughput</div>
            <motion.div className="text-lg font-bold text-primary" animate={step === 1 ? { scale: [1, 1.1, 1] } : {}}>
              {Math.round(throughputMultiplier * 10)}
            </motion.div>
            <div className="text-[10px] text-muted-foreground">tok/s/user</div>
          </div>
          <div className="rounded-lg border p-2 text-center">
            <div className="text-xs text-muted-foreground">TTFT</div>
            <motion.div className="text-lg font-bold text-green-400" animate={step === 2 ? { scale: [1, 1.1, 1] } : {}}>
              {Math.round(baseLatency / throughputMultiplier * 10)}
            </motion.div>
            <div className="text-[10px] text-muted-foreground">ms</div>
          </div>
          <div className="rounded-lg border p-2 text-center">
            <div className="text-xs text-muted-foreground">Memory</div>
            <motion.div className={`text-lg font-bold ${fitsInMemory ? 'text-green-400' : 'text-red-400'}`}>
              {memoryReduction > 0 ? `${Math.round(modelMemoryGB * (1 - memoryReduction / 100))}` : modelMemoryGB}
            </motion.div>
            <div className="text-[10px] text-muted-foreground">GB / {gpuMemory}GB</div>
          </div>
        </div>

        {/* Pipeline visualization */}
        <div className="flex items-center justify-center gap-1 flex-wrap">
          {['Prefill', optimization === 'continuous-batching' ? 'Batch' : 'Decode',
            optimization === 'paged-attention' ? 'PagedKV' : 'KV Cache',
            optimization === 'speculative-decoding' ? 'Speculate+Verify' : 'Generate'].map((s, i) => (
            <motion.div
              key={s}
              className={`text-[10px] px-2 py-1 rounded ${
                step >= i ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'
              }`}
              animate={step === i ? { scale: [1, 1.1, 1] } : {}}
            >
              {s}
            </motion.div>
          ))}
        </div>

        {!fitsInMemory && (
          <div className="flex justify-center mt-3">
            <span className="text-[10px] px-2 py-0.5 rounded bg-red-500/20 text-red-400">
              Model exceeds GPU memory — needs tensor parallelism or quantization
            </span>
          </div>
        )}
      </div>

      {/* Explanation */}
      <div className="space-y-2 rounded-xl border bg-card/50 p-5">
        <h4 className="font-semibold text-sm">{optimization.replace(/-/g, ' ')}</h4>
        <p className="text-sm text-muted-foreground">
          {optimization === 'baseline' && 'No optimizations. Sequential processing with naive KV cache. Limited by memory bandwidth.'}
          {optimization === 'continuous-batching' && 'Dynamically batch requests as they arrive. New requests join mid-generation without waiting for batch completion.'}
          {optimization === 'paged-attention' && 'PagedAttention manages KV cache like virtual memory pages. Eliminates fragmentation, enables larger batches.'}
          {optimization === 'speculative-decoding' && 'Small draft model generates candidates, large model verifies in parallel. Reduces latency per token.'}
          {optimization === 'quantization-4bit' && '4-bit quantization reduces memory 4x with minimal quality loss. Enables larger models on smaller GPUs.'}
          {optimization === 'full-stack' && 'All optimizations combined: continuous batching + PagedAttention + quantization. Maximum throughput per dollar.'}
        </p>
      </div>
    </div>
  )
}
