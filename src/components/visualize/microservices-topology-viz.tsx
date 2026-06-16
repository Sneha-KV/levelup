'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface MicroservicesTopologyVizProps {
  communication: string
  failureMode: string
  circuitBreaker: boolean
}

interface Service {
  name: string
  status: 'healthy' | 'slow' | 'down' | 'circuit-open'
}

const SERVICES: Service[] = [
  { name: 'API Gateway', status: 'healthy' },
  { name: 'Order Service', status: 'healthy' },
  { name: 'Payment Service', status: 'healthy' },
  { name: 'Inventory Service', status: 'healthy' },
  { name: 'Notification', status: 'healthy' },
]

export function MicroservicesTopologyViz({ communication, failureMode, circuitBreaker }: MicroservicesTopologyVizProps) {
  const [services, setServices] = useState<Service[]>(SERVICES)
  const [isRunning, setIsRunning] = useState(false)
  const [requestFlow, setRequestFlow] = useState<number[]>([])

  useEffect(() => {
    const updated = SERVICES.map((s) => ({ ...s }))
    if (failureMode === 'service-down') {
      updated[2].status = circuitBreaker ? 'circuit-open' : 'down'
    } else if (failureMode === 'slow-service') {
      updated[2].status = 'slow'
    } else if (failureMode === 'network-partition') {
      updated[3].status = 'down'
    }
    setServices(updated)
  }, [failureMode, circuitBreaker])

  useEffect(() => {
    if (!isRunning) return
    const iv = setInterval(() => {
      setRequestFlow((prev) => {
        const next = prev.length === 0 ? [0] : prev[prev.length - 1] < 4 ? [...prev, prev[prev.length - 1] + 1] : [0]
        return next.slice(-3)
      })
    }, 600)
    return () => clearInterval(iv)
  }, [isRunning])

  const statusColor = (status: string) => {
    if (status === 'healthy') return 'border-green-500/50 bg-green-500/10'
    if (status === 'slow') return 'border-yellow-500/50 bg-yellow-500/10'
    if (status === 'down') return 'border-red-500/50 bg-red-500/10'
    return 'border-orange-500/50 bg-orange-500/10'
  }

  const commLabel = communication === 'synchronous-rest' ? 'REST' : communication === 'synchronous-grpc' ? 'gRPC' : communication === 'async-events' ? 'Events' : 'Hybrid'

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button
          onClick={() => setIsRunning(!isRunning)}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${isRunning ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20' : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'}`}
        >
          {isRunning ? 'Stop' : 'Start Request Flow'}
        </button>
        <span className="text-xs rounded-full bg-indigo-500/10 px-2 py-1 text-indigo-400">{commLabel}</span>
      </div>

      <div className="rounded-xl border bg-card/50 p-6">
        <div className="flex flex-wrap justify-center gap-3">
          {services.map((svc, i) => (
            <motion.div
              key={svc.name}
              className={`rounded-lg border-2 p-3 min-w-[110px] text-center ${statusColor(svc.status)}`}
              animate={requestFlow.includes(i) ? { scale: [1, 1.1, 1] } : {}}
              transition={{ duration: 0.3 }}
            >
              <div className="text-xs font-medium">{svc.name}</div>
              <div className={`text-[10px] mt-1 capitalize font-medium ${svc.status === 'healthy' ? 'text-green-400' : svc.status === 'slow' ? 'text-yellow-400' : svc.status === 'down' ? 'text-red-400' : 'text-orange-400'}`}>
                {svc.status === 'circuit-open' ? 'Circuit Open' : svc.status}
              </div>
            </motion.div>
          ))}
        </div>
        {/* Connection arrows */}
        <div className="mt-4 flex justify-center gap-1">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center">
              <div className={`w-8 border-t-2 ${requestFlow.includes(i) ? 'border-primary' : 'border-muted-foreground/30'} border-dashed`} />
              <span className="text-muted-foreground/50 text-[10px]">{'>'}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3 rounded-xl border bg-card/50 p-5">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-primary" />
          <h4 className="font-semibold">Microservices Topology</h4>
        </div>
        <div className="space-y-2 text-sm">
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">Communication: </span>
            {communication === 'synchronous-rest' && 'REST/HTTP - simple but creates temporal coupling between services.'}
            {communication === 'synchronous-grpc' && 'gRPC - binary protocol with schema enforcement, lower latency.'}
            {communication === 'async-events' && 'Event-driven - decoupled, resilient to failures, but eventual consistency.'}
            {communication === 'hybrid' && 'Hybrid - sync for queries, async for commands and cross-domain events.'}
          </p>
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">Failure handling: </span>
            {failureMode === 'none' && 'All services healthy. Requests flow through the full chain.'}
            {failureMode === 'service-down' && (circuitBreaker ? 'Circuit breaker activated - fast-fail prevents cascade. Fallback response returned.' : 'Service DOWN with no circuit breaker causes cascading timeout failures.')}
            {failureMode === 'slow-service' && 'Slow service exhausts connection pools in callers, risking cascade.'}
            {failureMode === 'network-partition' && 'Network partition isolates service. Retries with exponential backoff needed.'}
          </p>
        </div>
      </div>
    </div>
  )
}
