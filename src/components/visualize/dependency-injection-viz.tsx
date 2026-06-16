'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface DependencyInjectionVizProps {
  serviceCount: number
  injectionType: string
  lifetime: string
}

interface Service {
  id: number
  name: string
  deps: number[]
  resolved: boolean
  instanceId: number
}

export function DependencyInjectionViz({ serviceCount, injectionType, lifetime }: DependencyInjectionVizProps) {
  const [services, setServices] = useState<Service[]>([])
  const [isResolving, setIsResolving] = useState(false)
  const [resolveOrder, setResolveOrder] = useState<number[]>([])
  const [requestCount, setRequestCount] = useState(0)

  const SERVICE_NAMES = ['UserService', 'AuthService', 'DBRepository', 'CacheService', 'LogService', 'ConfigService', 'EmailService', 'QueueService', 'MetricsService', 'EventBus']

  useEffect(() => {
    const svcs: Service[] = Array.from({ length: serviceCount }, (_, i) => ({
      id: i,
      name: SERVICE_NAMES[i],
      deps: i > 0 ? [Math.max(0, i - 1), ...(i > 2 ? [Math.max(0, i - 2)] : [])] : [],
      resolved: false,
      instanceId: 0,
    }))
    setServices(svcs)
    setResolveOrder([])
    setRequestCount(0)
  }, [serviceCount, injectionType, lifetime])

  const resolve = () => {
    setIsResolving(true)
    setResolveOrder([])
    const newReq = requestCount + 1
    setRequestCount(newReq)

    // Resolve bottom-up (dependencies first)
    const order: number[] = []
    for (let i = services.length - 1; i >= 0; i--) order.push(i)

    let idx = 0
    const iv = setInterval(() => {
      if (idx >= order.length) {
        setIsResolving(false)
        clearInterval(iv)
        return
      }
      const svcId = order[idx]
      setResolveOrder((prev) => [...prev, svcId])
      setServices((prev) => prev.map((s) =>
        s.id === svcId ? { ...s, resolved: true, instanceId: lifetime === 'transient' ? newReq * 10 + svcId : lifetime === 'scoped' ? newReq : 1 } : s
      ))
      idx++
    }, 300)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button
          onClick={resolve}
          className="rounded-lg px-4 py-2 text-sm font-medium bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-all"
        >
          {isResolving ? 'Resolving...' : 'Resolve Dependencies'}
        </button>
        <div className="flex gap-2 text-xs">
          <span className="rounded-full bg-blue-500/10 px-2 py-1 text-blue-400">{injectionType}</span>
          <span className="rounded-full bg-purple-500/10 px-2 py-1 text-purple-400">{lifetime}</span>
          <span className="text-muted-foreground">Requests: {requestCount}</span>
        </div>
      </div>

      <div className="rounded-xl border bg-card/50 p-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {services.map((svc) => {
            const isResolved = resolveOrder.includes(svc.id)
            return (
              <motion.div
                key={svc.id}
                className={`rounded-lg border p-2 text-center ${isResolved ? 'border-green-500/50 bg-green-500/10' : 'border-border'}`}
                animate={isResolved ? { scale: [1, 1.05, 1] } : {}}
                transition={{ duration: 0.3 }}
              >
                <div className="text-[10px] font-medium">{svc.name}</div>
                {svc.deps.length > 0 && (
                  <div className="text-[8px] text-muted-foreground mt-0.5">
                    deps: {svc.deps.map((d) => SERVICE_NAMES[d].slice(0, 4)).join(', ')}
                  </div>
                )}
                {isResolved && (
                  <div className="text-[8px] text-green-400 mt-0.5">
                    #{svc.instanceId} {lifetime === 'singleton' ? '(shared)' : lifetime === 'scoped' ? '(per-request)' : '(new)'}
                  </div>
                )}
              </motion.div>
            )
          })}
        </div>
      </div>

      <div className="space-y-3 rounded-xl border bg-card/50 p-5">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-primary" />
          <h4 className="font-semibold">Dependency Injection</h4>
        </div>
        <div className="space-y-2 text-sm">
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">How it works: </span>
            Container resolves the dependency graph, creating instances bottom-up. Dependencies are injected via {injectionType} without the consumer knowing concrete implementations.
          </p>
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">Lifetime: </span>
            {lifetime === 'singleton' && 'Singleton: one instance shared across entire app. Good for stateless services.'}
            {lifetime === 'transient' && 'Transient: new instance every time it is requested. Good for stateful or disposable objects.'}
            {lifetime === 'scoped' && 'Scoped: one instance per request/scope. Good for DB connections, unit-of-work.'}
          </p>
        </div>
      </div>
    </div>
  )
}
