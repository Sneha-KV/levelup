'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

interface ModelServingVizProps {
  servingFramework: string
  quantizationLevel: string
  batchSize: number
}

function getMetrics(framework: string, quantization: string, batchSize: number) {
  let latencyMs = 80, throughput = 20, gpuUtil = 50, quality = 100

  // Framework effects
  if (framework === 'vllm') { latencyMs = 60; throughput = 35; gpuUtil = 75 }
  else if (framework === 'tensorrt-llm') { latencyMs = 40; throughput = 50; gpuUtil = 85 }
  else if (framework === 'tgi') { latencyMs = 70; throughput = 28; gpuUtil = 65 }
  else if (framework === 'triton') { latencyMs = 55; throughput = 40; gpuUtil = 80 }

  // Quantization effects
  if (quantization === 'fp32') { latencyMs *= 1.8; throughput *= 0.5; quality = 100 }
  else if (quantization === 'fp16') { quality = 99.5 }
  else if (quantization === 'int8') { latencyMs *= 0.7; throughput *= 1.5; quality = 98 }
  else if (quantization === 'int4') { latencyMs *= 0.5; throughput *= 2; quality = 95; gpuUtil *= 0.6 }

  // Batch size effects
  throughput *= (1 + Math.log2(batchSize) * 0.3)
  latencyMs += batchSize * 2
  gpuUtil = Math.min(gpuUtil + batchSize * 0.8, 99)

  return { latencyMs: Math.round(latencyMs), throughput: Math.round(throughput), gpuUtil: Math.round(gpuUtil), quality }
}

export function ModelServingViz({ servingFramework, quantizationLevel, batchSize }: ModelServingVizProps) {
  const metrics = getMetrics(servingFramework, quantizationLevel, batchSize)

  const gauges = [
    { label: 'Latency (p50)', value: `${metrics.latencyMs}ms`, pct: Math.min(metrics.latencyMs / 200 * 100, 100), color: metrics.latencyMs < 80 ? 'bg-green-400' : metrics.latencyMs < 150 ? 'bg-yellow-400' : 'bg-red-400' },
    { label: 'Throughput', value: `${metrics.throughput} req/s`, pct: Math.min(metrics.throughput / 100 * 100, 100), color: 'bg-blue-400' },
    { label: 'GPU Utilization', value: `${metrics.gpuUtil}%`, pct: metrics.gpuUtil, color: metrics.gpuUtil > 90 ? 'bg-red-400' : 'bg-emerald-400' },
    { label: 'Quality', value: `${metrics.quality}%`, pct: metrics.quality, color: metrics.quality >= 99 ? 'bg-green-400' : metrics.quality >= 97 ? 'bg-yellow-400' : 'bg-orange-400' },
  ]

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-card/50 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Model Serving Metrics</span>
          <span className="text-xs text-muted-foreground">{servingFramework} | {quantizationLevel} | batch={batchSize}</span>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {gauges.map((g) => (
            <div key={g.label} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">{g.label}</span>
                <span className="font-mono font-medium">{g.value}</span>
              </div>
              <div className="h-4 rounded-full bg-muted/30 overflow-hidden">
                <motion.div className={`h-full rounded-full ${g.color}`} initial={{ width: 0 }} animate={{ width: `${g.pct}%` }} transition={{ duration: 0.6 }} />
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-border/30 pt-3 space-y-2">
          <div className="text-xs font-medium text-muted-foreground">Architecture</div>
          <div className="flex items-center gap-3">
            {['Requests', 'Batcher', 'KV Cache', 'GPU Compute', 'Response'].map((step, i) => (
              <div key={step} className="flex items-center gap-1">
                <div className="rounded px-2 py-1 text-[10px] border bg-background/50">{step}</div>
                {i < 4 && <span className="text-muted-foreground/40">→</span>}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card/50 p-5 space-y-2">
        <h4 className="font-semibold text-sm">Serving Trade-offs</h4>
        <p className="text-sm text-foreground/80">
          {quantizationLevel === 'int4' && 'INT4 quantization halves memory usage and doubles throughput, but introduces measurable quality degradation (~5% on benchmarks). Best for latency-sensitive, quality-tolerant workloads.'}
          {quantizationLevel === 'fp16' && 'FP16 is the standard precision for LLM serving — negligible quality loss with 2x memory savings over FP32.'}
          {quantizationLevel === 'int8' && 'INT8 offers a good balance: modest quality impact (~2%) with significant throughput gains. Suitable for most production workloads.'}
          {quantizationLevel === 'fp32' && 'FP32 offers maximum quality but doubles memory usage. Rarely needed in production — FP16 is equivalent for transformer architectures.'}
        </p>
      </div>
    </div>
  )
}
