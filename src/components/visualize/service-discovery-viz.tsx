'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface ServiceDiscoveryVizProps {
  discoveryPattern: string
  serviceCount: number
  instanceCount: number
  simulateFailure: boolean
}

export function ServiceDiscoveryViz({ discoveryPattern, serviceCount, instanceCount, simulateFailure }: ServiceDiscoveryVizProps) {
  const [step, setStep] = useState(0)
  const services = Array.from({ length: Math.min(serviceCount, 6) }, (_, i) => ({
    id: i,
    name: ['Auth', 'Users', 'Orders', 'Payment', 'Shipping', 'Notify'][i],
    instances: Array.from({ length: instanceCount }, (_, j) => ({
      id: j,
      healthy: !(simulateFailure && i === 1 && j === instanceCount - 1),
    })),
  }))

  useEffect(() => {
    const interval = setInterval(() => setStep((s) => (s + 1) % 4), 1200)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-card/50 p-6" style={{ minHeight: 220 }}>
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3 text-center">
          {discoveryPattern.replace(/-/g, ' ')} discovery | {serviceCount} services x {instanceCount} instances
        </div>

        {/* Registry */}
        <div className="flex justify-center mb-3">
          <motion.div
            className="rounded-lg border-2 border-primary/50 bg-primary/10 px-4 py-2 text-xs font-mono"
            animate={step === 1 ? { scale: [1, 1.05, 1] } : {}}
          >
            {discoveryPattern === 'kubernetes' ? 'kube-dns / etcd' :
             discoveryPattern === 'dns-based' ? 'DNS Server' : 'Service Registry'}
          </motion.div>
        </div>

        {/* Services grid */}
        <div className="grid grid-cols-3 gap-2 max-w-md mx-auto">
          {services.map((svc) => (
            <div key={svc.id} className="rounded-lg border bg-muted/20 p-2 text-center">
              <div className="text-[10px] font-medium text-muted-foreground">{svc.name}</div>
              <div className="flex justify-center gap-1 mt-1">
                {svc.instances.map((inst) => (
                  <motion.div
                    key={inst.id}
                    className={`h-3 w-3 rounded-full ${inst.healthy ? 'bg-green-400' : 'bg-red-400'}`}
                    animate={!inst.healthy && step >= 2 ? { opacity: [1, 0.3, 1] } : {}}
                    transition={{ repeat: Infinity, duration: 1 }}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Flow steps */}
        <div className="flex justify-center gap-2 mt-4">
          {['Register', 'Discover', 'Route', 'Health Check'].map((s, i) => (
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
      </div>

      {/* Explanation */}
      <div className="space-y-2 rounded-xl border bg-card/50 p-5">
        <h4 className="font-semibold text-sm">{discoveryPattern.replace(/-/g, ' ')} Discovery</h4>
        <p className="text-sm text-muted-foreground">
          {discoveryPattern === 'client-side' && 'Client queries the registry directly and picks an instance. Fewer hops but discovery logic in every client.'}
          {discoveryPattern === 'server-side' && 'Client calls a load balancer that queries the registry. Simpler clients but extra network hop.'}
          {discoveryPattern === 'dns-based' && 'Services register DNS records. Universal but stale due to TTL caching.'}
          {discoveryPattern === 'kubernetes' && 'kube-proxy + CoreDNS routes by Service name. Pods discovered via endpoints API.'}
        </p>
        {simulateFailure && (
          <p className="text-xs text-yellow-400 mt-1">Failed instance detected by health checks and deregistered from the pool.</p>
        )}
      </div>
    </div>
  )
}
