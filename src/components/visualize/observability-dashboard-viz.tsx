'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

interface ObservabilityDashboardVizProps {
  viewMode: string
  timeRange: string
  qualityThreshold: number
  showAnomalies: boolean
}

export function ObservabilityDashboardViz({ viewMode, timeRange, qualityThreshold, showAnomalies }: ObservabilityDashboardVizProps) {
  const [hoveredMetric, setHoveredMetric] = useState<string | null>(null)

  const metrics = [
    { label: 'Avg Latency', value: '340ms', trend: '+5%', status: 'ok' },
    { label: 'Quality Score', value: '4.2/5', trend: '-0.3', status: showAnomalies ? 'warn' : 'ok' },
    { label: 'Token Cost', value: '$2.4k', trend: '+12%', status: showAnomalies ? 'alert' : 'ok' },
    { label: 'Error Rate', value: '0.3%', trend: '-0.1%', status: 'ok' },
  ]

  const traceSteps = ['Query', 'Retrieve', 'Rerank', 'Generate', 'Validate']
  const qualityPoints = [4.5, 4.3, 4.4, 4.1, 3.8, 3.5, 3.9, 4.0, 4.2, 4.1]

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-card/50 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            {viewMode.replace('-', ' ')} | {timeRange}
          </span>
        </div>

        {viewMode === 'metrics-overview' && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {metrics.map((m) => (
              <motion.div
                key={m.label}
                className={`rounded-lg border p-3 ${m.status === 'alert' ? 'border-red-500/40 bg-red-500/5' : m.status === 'warn' ? 'border-yellow-500/40 bg-yellow-500/5' : 'border-border bg-background/50'}`}
                onHoverStart={() => setHoveredMetric(m.label)}
                onHoverEnd={() => setHoveredMetric(null)}
                animate={{ scale: hoveredMetric === m.label ? 1.03 : 1 }}
              >
                <div className="text-xs text-muted-foreground">{m.label}</div>
                <div className="text-lg font-bold mt-1">{m.value}</div>
                <div className={`text-xs mt-1 ${m.status === 'ok' ? 'text-green-400' : 'text-red-400'}`}>{m.trend}</div>
              </motion.div>
            ))}
          </div>
        )}

        {viewMode === 'trace-explorer' && (
          <div className="space-y-2">
            <div className="text-xs text-muted-foreground mb-2">Request Trace Waterfall</div>
            {traceSteps.map((step, i) => (
              <div key={step} className="flex items-center gap-2">
                <span className="text-xs w-16 text-right text-muted-foreground">{step}</span>
                <div className="flex-1 h-5 relative">
                  <motion.div
                    className="h-full rounded bg-primary/40"
                    style={{ marginLeft: `${i * 15}%` }}
                    initial={{ width: 0 }}
                    animate={{ width: `${20 + Math.random() * 15}%` }}
                    transition={{ delay: i * 0.1, duration: 0.4 }}
                  />
                </div>
                <span className="text-xs text-muted-foreground w-12">{(50 + i * 70 + Math.random() * 40).toFixed(0)}ms</span>
              </div>
            ))}
          </div>
        )}

        {viewMode === 'quality-trends' && (
          <div className="space-y-2">
            <div className="text-xs text-muted-foreground">Quality Score Over Time</div>
            <div className="flex items-end gap-1 h-24">
              {qualityPoints.map((p, i) => (
                <motion.div
                  key={i}
                  className={`flex-1 rounded-t ${p < qualityThreshold ? 'bg-red-400' : p < 4 ? 'bg-yellow-400' : 'bg-green-400'}`}
                  initial={{ height: 0 }}
                  animate={{ height: `${(p / 5) * 100}%` }}
                  transition={{ delay: i * 0.05 }}
                />
              ))}
            </div>
            <div className="h-px bg-red-400/50" style={{ marginTop: `-${(qualityThreshold / 5) * 96}px` }} />
            {showAnomalies && <div className="text-xs text-red-400">Anomaly detected: quality dropped below {qualityThreshold}/5 threshold</div>}
          </div>
        )}

        {viewMode === 'cost-attribution' && (
          <div className="space-y-2">
            <div className="text-xs text-muted-foreground mb-2">Cost by Feature</div>
            {[{ name: 'Chat', pct: 45 }, { name: 'Search', pct: 25 }, { name: 'Summarize', pct: 20 }, { name: 'Classify', pct: 10 }].map((f) => (
              <div key={f.name} className="flex items-center gap-2">
                <span className="text-xs w-20">{f.name}</span>
                <div className="flex-1 h-4 bg-muted/20 rounded overflow-hidden">
                  <motion.div className="h-full bg-primary/60 rounded" initial={{ width: 0 }} animate={{ width: `${f.pct}%` }} transition={{ duration: 0.5 }} />
                </div>
                <span className="text-xs text-muted-foreground w-10">{f.pct}%</span>
              </div>
            ))}
            {showAnomalies && <div className="text-xs text-orange-400 mt-2">Cost spike: Chat feature up 40% from yesterday</div>}
          </div>
        )}
      </div>

      <div className="rounded-xl border bg-card/50 p-5 space-y-2">
        <h4 className="font-semibold text-sm">AI Observability</h4>
        <p className="text-sm text-foreground/80">
          Unlike traditional APM, AI observability tracks semantic quality, token costs, and non-deterministic outputs. LLM failures are silent (HTTP 200 with wrong answers), requiring continuous quality evaluation on production traffic.
        </p>
      </div>
    </div>
  )
}
