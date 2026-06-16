'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

interface VectorDbVizProps {
  indexType: string
  datasetSize: string
  filterSelectivity: number
}

function getMetrics(indexType: string, datasetSize: string, filterSelectivity: number) {
  const sizeMultiplier: Record<string, number> = { '100k': 1, '10m': 10, '100m': 50, '1b': 200 }
  const sizeFactor = sizeMultiplier[datasetSize] || 10

  let recall = 99, latencyMs = 1, memoryGb = 0.5

  if (indexType === 'flat') { recall = 100; latencyMs = sizeFactor * 5; memoryGb = sizeFactor * 0.5 }
  else if (indexType === 'hnsw') { recall = 98; latencyMs = Math.log2(sizeFactor + 1) * 3; memoryGb = sizeFactor * 0.4 }
  else if (indexType === 'ivf-pq') { recall = 92; latencyMs = Math.log2(sizeFactor + 1) * 2; memoryGb = sizeFactor * 0.08 }
  else if (indexType === 'binary-quantized') { recall = 88; latencyMs = Math.log2(sizeFactor + 1) * 1.5; memoryGb = sizeFactor * 0.04 }

  // Filter selectivity impact
  if (filterSelectivity < 50) { latencyMs *= 1.5; recall -= 2 }
  if (filterSelectivity < 20) { latencyMs *= 2; recall -= 5 }

  return { recall: Math.max(recall, 70), latencyMs: Math.round(latencyMs), memoryGb: memoryGb.toFixed(1) }
}

export function VectorDbViz({ indexType, datasetSize, filterSelectivity }: VectorDbVizProps) {
  const metrics = getMetrics(indexType, datasetSize, filterSelectivity)

  const tradeoffs = [
    { label: 'Recall', value: metrics.recall, unit: '%', color: metrics.recall > 95 ? 'bg-green-400' : metrics.recall > 90 ? 'bg-yellow-400' : 'bg-orange-400' },
    { label: 'Latency', value: metrics.latencyMs, unit: 'ms', color: metrics.latencyMs < 10 ? 'bg-green-400' : metrics.latencyMs < 50 ? 'bg-yellow-400' : 'bg-red-400' },
    { label: 'Memory', value: parseFloat(metrics.memoryGb), unit: 'GB', color: parseFloat(metrics.memoryGb) < 5 ? 'bg-green-400' : 'bg-yellow-400' },
  ]

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-card/50 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Vector Index Performance</span>
          <span className="text-xs text-muted-foreground">{indexType} | {datasetSize} vectors | {filterSelectivity}% selectivity</span>
        </div>

        <div className="space-y-3">
          {tradeoffs.map((t) => (
            <div key={t.label} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">{t.label}</span>
                <span className="font-mono">{t.value}{t.unit}</span>
              </div>
              <div className="h-4 rounded-full bg-muted/30 overflow-hidden">
                <motion.div className={`h-full rounded-full ${t.color}`} initial={{ width: 0 }} animate={{ width: `${t.label === 'Recall' ? t.value : Math.min(t.value / (t.label === 'Latency' ? 100 : 50) * 100, 100)}%` }} transition={{ duration: 0.5 }} />
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-border/30 pt-3">
          <div className="text-xs font-medium text-muted-foreground mb-2">Index Structure</div>
          <div className="flex items-center gap-2 text-xs">
            {indexType === 'hnsw' && (
              <div className="flex gap-1">
                {[3, 2, 1].map((layer) => (
                  <div key={layer} className="rounded border p-1 text-center" style={{ width: `${layer * 25 + 20}px` }}>
                    <div className="text-[9px] text-muted-foreground">Layer {layer}</div>
                    <div className="flex gap-0.5 justify-center mt-0.5">
                      {Array.from({ length: layer + 1 }).map((_, i) => <div key={i} className="h-1.5 w-1.5 rounded-full bg-primary/60" />)}
                    </div>
                  </div>
                ))}
              </div>
            )}
            {indexType === 'ivf-pq' && <span className="text-muted-foreground">IVF clusters + PQ quantized codes → compressed search</span>}
            {indexType === 'flat' && <span className="text-muted-foreground">Brute-force scan — exact but O(n)</span>}
            {indexType === 'binary-quantized' && <span className="text-muted-foreground">Binary codes → hamming distance → ultra-fast, low recall</span>}
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card/50 p-5 space-y-2">
        <h4 className="font-semibold text-sm">Vector Index Trade-offs</h4>
        <p className="text-sm text-foreground/80">
          {indexType === 'hnsw' && 'HNSW (Hierarchical Navigable Small World) offers the best recall-latency trade-off for datasets up to ~100M vectors. Memory-intensive but fast.'}
          {indexType === 'ivf-pq' && 'IVF-PQ combines inverted file indexing with product quantization for extreme memory efficiency. Suitable for billion-scale datasets but lower recall.'}
          {indexType === 'flat' && 'Flat index provides perfect recall via exhaustive search. Only viable for small datasets (<1M) or as a ground-truth benchmark.'}
          {indexType === 'binary-quantized' && 'Binary quantization reduces each dimension to a single bit. Fastest search with minimal memory but significant accuracy loss.'}
        </p>
      </div>
    </div>
  )
}
