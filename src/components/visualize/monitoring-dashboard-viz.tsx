'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface MonitoringDashboardVizProps {
  failureType: string
  viewMode: string
  timeRange: string
}

export function MonitoringDashboardViz({ failureType, viewMode, timeRange }: MonitoringDashboardVizProps) {
  const [metrics, setMetrics] = useState<number[]>([])
  const [isRunning, setIsRunning] = useState(false)

  useEffect(() => {
    setMetrics([])
  }, [failureType, viewMode])

  useEffect(() => {
    if (!isRunning) return
    const iv = setInterval(() => {
      setMetrics((prev) => {
        const base = failureType === 'high-latency' ? 80 : failureType === 'error-spike' ? 60 : failureType === 'resource-exhaustion' ? 90 : 20
        const noise = Math.random() * 20
        return [...prev.slice(-20), base + noise]
      })
    }, 500)
    return () => clearInterval(iv)
  }, [isRunning, failureType])

  const maxMetric = Math.max(...metrics, 1)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button
          onClick={() => setIsRunning(!isRunning)}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${isRunning ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20' : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'}`}
        >
          {isRunning ? 'Stop' : 'Start Monitoring'}
        </button>
        <div className="flex gap-2 text-xs">
          <span className="rounded-full bg-blue-500/10 px-2 py-1 text-blue-400">{viewMode.replace(/-/g, ' ')}</span>
          <span className="rounded-full bg-purple-500/10 px-2 py-1 text-purple-400">{timeRange}</span>
        </div>
      </div>

      <div className="rounded-xl border bg-card/50 p-6">
        {viewMode === 'metrics-dashboard' && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-lg border p-3 text-center">
                <div className="text-[10px] text-muted-foreground">Request Rate</div>
                <div className={`text-lg font-bold ${failureType === 'none' ? 'text-green-400' : 'text-yellow-400'}`}>
                  {failureType === 'none' ? '2.4K' : '1.8K'}/s
                </div>
              </div>
              <div className="rounded-lg border p-3 text-center">
                <div className="text-[10px] text-muted-foreground">Error Rate</div>
                <div className={`text-lg font-bold ${failureType === 'error-spike' ? 'text-red-400' : 'text-green-400'}`}>
                  {failureType === 'error-spike' ? '2.1%' : '0.02%'}
                </div>
              </div>
              <div className="rounded-lg border p-3 text-center">
                <div className="text-[10px] text-muted-foreground">p99 Latency</div>
                <div className={`text-lg font-bold ${failureType === 'high-latency' ? 'text-red-400' : 'text-green-400'}`}>
                  {failureType === 'high-latency' ? '2.1s' : '180ms'}
                </div>
              </div>
            </div>
            <div className="h-16 flex items-end gap-0.5">
              {metrics.map((v, i) => (
                <motion.div
                  key={i}
                  className={`flex-1 rounded-t ${failureType !== 'none' && v > 70 ? 'bg-red-500/60' : 'bg-primary/40'}`}
                  initial={{ height: 0 }}
                  animate={{ height: `${(v / maxMetric) * 100}%` }}
                />
              ))}
            </div>
          </div>
        )}

        {viewMode === 'trace-waterfall' && (
          <div className="space-y-2">
            <div className="text-xs font-medium text-muted-foreground">Distributed Trace Waterfall</div>
            {['API Gateway', 'Auth Service', 'Order Service', 'DB Query'].map((span, i) => (
              <div key={span} className="flex items-center gap-2">
                <span className="text-[10px] w-24 text-muted-foreground">{span}</span>
                <motion.div
                  className={`h-4 rounded ${i === 3 && failureType === 'high-latency' ? 'bg-red-500/50' : 'bg-primary/30'}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${(i === 3 && failureType === 'high-latency') ? 70 : 15 + i * 10}%` }}
                  transition={{ delay: i * 0.2, duration: 0.5 }}
                />
                <span className="text-[10px] text-muted-foreground">
                  {i === 3 && failureType === 'high-latency' ? '1800ms' : `${20 + i * 30}ms`}
                </span>
              </div>
            ))}
          </div>
        )}

        {viewMode === 'log-correlation' && (
          <div className="space-y-1 font-mono text-[10px]">
            <div className="text-muted-foreground">Correlated logs (trace-id: abc123):</div>
            <div className="text-blue-400">[INFO] API Gateway: Request received GET /orders/42</div>
            <div className="text-blue-400">[INFO] Auth: Token validated, user=u_789</div>
            {failureType === 'error-spike' && <div className="text-red-400">[ERROR] Order Service: Connection refused to payment-svc:8080</div>}
            {failureType === 'high-latency' && <div className="text-yellow-400">[WARN] DB: Slow query 1.8s - SELECT * FROM orders WHERE...</div>}
            {failureType === 'resource-exhaustion' && <div className="text-red-400">[CRIT] OOM: Container memory at 98%, killing process</div>}
            {failureType === 'none' && <div className="text-green-400">[INFO] Order Service: Order retrieved in 12ms</div>}
          </div>
        )}
      </div>

      <div className="space-y-3 rounded-xl border bg-card/50 p-5">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-primary" />
          <h4 className="font-semibold">Monitoring and Observability</h4>
        </div>
        <div className="space-y-2 text-sm">
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">Three Pillars: </span>
            Metrics ALERT you, Traces LOCATE the problem, Logs EXPLAIN it. Together they answer: what broke, where, and why.
          </p>
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">Current view: </span>
            {failureType === 'none' && 'Healthy system - all SLOs met, burn rate nominal.'}
            {failureType === 'high-latency' && 'p99 latency spike: trace waterfall reveals slow DB query as root cause.'}
            {failureType === 'error-spike' && 'Error rate at 2% (SLO: 0.1%) - burning 20x error budget. Logs show downstream failure.'}
            {failureType === 'resource-exhaustion' && 'CPU/memory saturation (USE method). Container OOM imminent.'}
          </p>
        </div>
      </div>
    </div>
  )
}
