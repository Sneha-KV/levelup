'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface DecoratorVizProps {
  decoratorStack: string
  requestCount: number
  showTiming: boolean
}

interface DecoratorLayer {
  id: string
  name: string
  icon: string
  color: string
  canShortCircuit: boolean
  description: string
}

interface RequestFlow {
  id: number
  status: 'pending' | 'inward' | 'handler' | 'outward' | 'complete' | 'rejected'
  currentLayer: number
  direction: 'in' | 'out'
  timings: Record<string, number>
  cacheHit: boolean
  authRejected: boolean
}

const ALL_DECORATORS: Record<string, DecoratorLayer> = {
  logging: { id: 'logging', name: 'Logging', icon: '📝', color: 'blue', canShortCircuit: false, description: 'Records request/response with timestamps and duration' },
  auth: { id: 'auth', name: 'Auth', icon: '🔐', color: 'amber', canShortCircuit: true, description: 'Validates JWT token — rejects unauthorized requests' },
  cache: { id: 'cache', name: 'Cache', icon: '💾', color: 'cyan', canShortCircuit: true, description: 'LRU cache — returns cached response on hit, skips inner layers' },
  rateLimit: { id: 'rateLimit', name: 'Rate Limit', icon: '⏱️', color: 'rose', canShortCircuit: true, description: 'Token bucket — rejects if rate exceeded' },
  validation: { id: 'validation', name: 'Validation', icon: '✅', color: 'emerald', canShortCircuit: true, description: 'Schema validation — rejects malformed requests' },
  metrics: { id: 'metrics', name: 'Metrics', icon: '📊', color: 'purple', canShortCircuit: false, description: 'Records latency, status code, and request count' },
}

function getStackLayers(stack: string): DecoratorLayer[] {
  switch (stack) {
    case 'logging-only': return [ALL_DECORATORS.logging]
    case 'auth+logging': return [ALL_DECORATORS.logging, ALL_DECORATORS.auth]
    case 'cache+auth+logging': return [ALL_DECORATORS.logging, ALL_DECORATORS.auth, ALL_DECORATORS.cache]
    case 'full-stack': return [ALL_DECORATORS.logging, ALL_DECORATORS.rateLimit, ALL_DECORATORS.auth, ALL_DECORATORS.cache, ALL_DECORATORS.validation, ALL_DECORATORS.metrics]
    default: return [ALL_DECORATORS.logging]
  }
}

function getLayerColorClass(color: string) {
  const map: Record<string, string> = {
    blue: 'border-blue-500/50 bg-blue-500/10 text-blue-300',
    amber: 'border-amber-500/50 bg-amber-500/10 text-amber-300',
    cyan: 'border-cyan-500/50 bg-cyan-500/10 text-cyan-300',
    rose: 'border-rose-500/50 bg-rose-500/10 text-rose-300',
    emerald: 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300',
    purple: 'border-purple-500/50 bg-purple-500/10 text-purple-300',
  }
  return map[color] || map.blue
}

export function DecoratorViz({ decoratorStack, requestCount, showTiming }: DecoratorVizProps) {
  const [layers] = useState(() => getStackLayers(decoratorStack))
  const [requests, setRequests] = useState<RequestFlow[]>([])
  const [isAnimating, setIsAnimating] = useState(false)
  const [currentRequest, setCurrentRequest] = useState(0)
  const [completedRequests, setCompletedRequests] = useState<RequestFlow[]>([])

  const actualLayers = getStackLayers(decoratorStack)

  useEffect(() => {
    setRequests([])
    setCompletedRequests([])
    setCurrentRequest(0)
    setIsAnimating(false)
  }, [decoratorStack, requestCount, showTiming])

  const processRequest = useCallback((requestId: number, allLayers: DecoratorLayer[]) => {
    const flow: RequestFlow = {
      id: requestId,
      status: 'inward',
      currentLayer: 0,
      direction: 'in',
      timings: {},
      cacheHit: requestId > 1 && allLayers.some((l) => l.id === 'cache') && Math.random() > 0.4,
      authRejected: allLayers.some((l) => l.id === 'auth') && requestId > 0 && Math.random() > 0.7,
    }

    setRequests((prev) => [...prev, flow])

    let step = 0
    const totalInSteps = allLayers.length
    const handlerStep = totalInSteps
    const totalOutSteps = allLayers.length
    const totalSteps = totalInSteps + 1 + totalOutSteps

    const startTime = Date.now()
    let shortCircuited = false

    const interval = setInterval(() => {
      step++

      setRequests((prev) =>
        prev.map((r) => {
          if (r.id !== flow.id) return r

          if (step <= totalInSteps && !shortCircuited) {
            // Inward pass
            const layerIndex = step - 1
            const layer = allLayers[layerIndex]
            const timing = 20 + Math.random() * 50

            const newTimings = { ...r.timings, [`${layer.name}-in`]: timing }

            // Check for short circuit
            if (layer.id === 'cache' && flow.cacheHit) {
              shortCircuited = true
              return { ...r, currentLayer: layerIndex, direction: 'out' as const, status: 'outward' as const, timings: newTimings, cacheHit: true }
            }
            if (layer.id === 'auth' && flow.authRejected) {
              shortCircuited = true
              return { ...r, currentLayer: layerIndex, direction: 'out' as const, status: 'rejected' as const, timings: newTimings, authRejected: true }
            }

            return { ...r, currentLayer: layerIndex, direction: 'in' as const, status: 'inward' as const, timings: newTimings }
          } else if (step === handlerStep + 1 && !shortCircuited) {
            // Handler
            return { ...r, status: 'handler' as const, currentLayer: -1 }
          } else {
            // Outward pass or done
            const outStep = step - handlerStep - 2
            if (outStep < totalOutSteps && !shortCircuited) {
              const layerIndex = totalOutSteps - 1 - outStep
              const layer = allLayers[layerIndex]
              const timing = 5 + Math.random() * 20
              const newTimings = { ...r.timings, [`${layer.name}-out`]: timing }
              return { ...r, currentLayer: layerIndex, direction: 'out' as const, status: 'outward' as const, timings: newTimings }
            } else {
              clearInterval(interval)
              const totalTime = Date.now() - startTime
              return { ...r, status: 'complete' as const, timings: { ...r.timings, total: totalTime } }
            }
          }
        })
      )

      if (shortCircuited && step > totalInSteps) {
        clearInterval(interval)
        setRequests((prev) =>
          prev.map((r) =>
            r.id === flow.id ? { ...r, status: 'complete' as const, timings: { ...r.timings, total: Date.now() - startTime } } : r
          )
        )
      }
    }, 500)
  }, [])

  const handleStart = useCallback(() => {
    setIsAnimating(true)
    setRequests([])
    setCompletedRequests([])
    setCurrentRequest(0)

    let reqId = 0
    const runNext = () => {
      if (reqId >= requestCount) {
        setTimeout(() => setIsAnimating(false), 2000)
        return
      }
      processRequest(reqId, actualLayers)
      reqId++
      setCurrentRequest(reqId)
      if (reqId < requestCount) {
        setTimeout(runNext, 1500)
      }
    }
    runNext()
  }, [requestCount, actualLayers, processRequest])

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex items-center justify-between">
        <button
          onClick={handleStart}
          disabled={isAnimating}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
            isAnimating
              ? 'bg-muted text-muted-foreground cursor-not-allowed'
              : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'
          }`}
        >
          {isAnimating ? 'Processing...' : 'Send Requests'}
        </button>
        <div className="flex gap-3 text-xs">
          <span className="rounded-full bg-indigo-500/10 px-2 py-1 text-indigo-400">
            {decoratorStack.replace(/\+/g, ' + ')}
          </span>
          <span className="rounded-full bg-orange-500/10 px-2 py-1 text-orange-400">
            {requestCount} request{requestCount > 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Main Visualization — Onion Model */}
      <div className="rounded-xl border bg-card/50 p-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Decorator Stack (Onion Model) — Request flows inward, response flows outward
          </span>
        </div>

        {/* Onion Layers */}
        <div className="flex flex-col items-center gap-0">
          {actualLayers.map((layer, i) => {
            const activeRequest = requests.find((r) => r.status !== 'complete' && r.currentLayer === i)
            const isActive = !!activeRequest
            const direction = activeRequest?.direction

            return (
              <motion.div
                key={layer.id}
                className={`w-full rounded-lg border p-3 ${getLayerColorClass(layer.color)} ${
                  isActive ? 'ring-1 ring-primary/40' : ''
                }`}
                style={{ marginLeft: `${i * 16}px`, marginRight: `${i * 16}px`, width: `calc(100% - ${i * 32}px)` }}
                animate={isActive ? { scale: [1, 1.01, 1] } : {}}
                transition={{ duration: 0.3 }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm">{layer.icon}</span>
                    <div>
                      <span className="text-[10px] font-semibold">{layer.name} Decorator</span>
                      <p className="text-[8px] text-muted-foreground">{layer.description}</p>
                    </div>
                  </div>
                  {isActive && (
                    <div className="flex items-center gap-1.5">
                      <span className="text-[9px] font-medium">
                        {direction === 'in' ? '→ Inward' : '← Outward'}
                      </span>
                      <motion.div
                        className="h-2 w-2 rounded-full bg-primary"
                        animate={{ scale: [1, 1.4, 1] }}
                        transition={{ repeat: Infinity, duration: 0.6 }}
                      />
                    </div>
                  )}
                  {layer.canShortCircuit && (
                    <span className="text-[8px] text-muted-foreground/60 border border-border/30 rounded px-1">
                      can short-circuit
                    </span>
                  )}
                </div>
              </motion.div>
            )
          })}

          {/* Core Handler */}
          <motion.div
            className="rounded-lg border-2 border-primary/40 bg-primary/5 p-3 mt-1"
            style={{ marginLeft: `${actualLayers.length * 16}px`, marginRight: `${actualLayers.length * 16}px`, width: `calc(100% - ${actualLayers.length * 32}px)` }}
            animate={requests.some((r) => r.status === 'handler') ? { borderColor: ['hsl(var(--primary) / 0.4)', 'hsl(var(--primary))', 'hsl(var(--primary) / 0.4)'] } : {}}
            transition={{ duration: 0.8 }}
          >
            <div className="flex items-center justify-center gap-2">
              <span className="text-sm">⚡</span>
              <span className="text-[10px] font-semibold text-primary">Core Handler</span>
              <span className="text-[8px] text-muted-foreground">(business logic)</span>
            </div>
          </motion.div>
        </div>

        {/* Request Status */}
        {requests.length > 0 && (
          <div className="mt-4 pt-3 border-t border-border/30">
            <div className="text-xs font-medium text-muted-foreground mb-2">Request Flow Status</div>
            <div className="space-y-1.5">
              {requests.map((req) => (
                <div key={req.id} className="flex items-center gap-3 text-[10px]">
                  <span className="text-muted-foreground w-16">Request #{req.id + 1}</span>
                  <span className={`font-medium ${
                    req.status === 'complete' && !req.authRejected && !req.cacheHit ? 'text-green-400' :
                    req.status === 'complete' && req.cacheHit ? 'text-cyan-400' :
                    req.status === 'rejected' || req.authRejected ? 'text-red-400' :
                    'text-primary'
                  }`}>
                    {req.status === 'complete' && req.cacheHit && 'CACHE HIT (short-circuited)'}
                    {req.status === 'complete' && req.authRejected && 'AUTH REJECTED (401)'}
                    {req.status === 'complete' && !req.cacheHit && !req.authRejected && 'COMPLETE (200)'}
                    {req.status === 'rejected' && 'REJECTED'}
                    {req.status === 'inward' && 'Flowing inward...'}
                    {req.status === 'handler' && 'At handler...'}
                    {req.status === 'outward' && 'Flowing outward...'}
                    {req.status === 'pending' && 'Pending'}
                  </span>
                  {showTiming && req.timings.total && (
                    <span className="text-muted-foreground ml-auto">
                      {req.timings.total}ms total
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Timing Breakdown */}
        {showTiming && requests.some((r) => r.status === 'complete') && (
          <div className="mt-3 pt-3 border-t border-border/30">
            <div className="text-[10px] text-muted-foreground">
              Timing note: Each decorator layer adds latency. With {actualLayers.length} layers, overhead is {actualLayers.length * 2} function calls per request (in + out).
              {requests.some((r) => r.cacheHit) && ' Cache hits bypass inner layers — significant latency savings.'}
            </div>
          </div>
        )}
      </div>

      {/* Explanation Panel */}
      <DecoratorExplanation
        decoratorStack={decoratorStack}
        requestCount={requestCount}
        showTiming={showTiming}
        layers={actualLayers}
        requests={requests}
        isAnimating={isAnimating}
      />
    </div>
  )
}

function DecoratorExplanation({
  decoratorStack,
  requestCount,
  showTiming,
  layers,
  requests,
  isAnimating,
}: {
  decoratorStack: string
  requestCount: number
  showTiming: boolean
  layers: DecoratorLayer[]
  requests: RequestFlow[]
  isAnimating: boolean
}) {
  const explanations: Record<string, { title: string; how: string; observation: string; tradeoff: string; realWorld: string }> = {
    'logging-only': {
      title: 'Single Decorator (Logging)',
      how: 'The simplest decorator: wraps the handler and adds logging before and after execution. Measures duration using timestamps captured on both sides of the next() call. The decorator has the same interface as the handler — the client cannot tell the difference.',
      observation: 'Watch the request enter the logging layer (timestamp captured), pass through to the handler, and return through logging (duration calculated). The decorator adds behavior transparently — the handler is unaware it is being logged.',
      tradeoff: 'Zero impact on handler code — logging is added externally. Easy to remove or replace. But: even a single decorator adds one stack frame and one function call overhead. For hot paths (millions of requests), this matters.',
      realWorld: 'Morgan/Pino middleware in Express. console.time/timeEnd wrapper functions. OpenTelemetry spans that wrap function calls to measure latency.',
    },
    'auth+logging': {
      title: 'Stacked Decorators (Auth + Logging)',
      how: 'Two decorators compose: Logging wraps Auth wraps Handler. The request passes through Logging first (start timer), then Auth (check token), then Handler. On the way out: Handler returns, Auth passes through, Logging stops timer. Auth can SHORT-CIRCUIT — rejecting the request before it reaches the handler.',
      observation: 'Watch for auth rejection: when the token is invalid, the request never reaches the handler. The auth decorator returns a 401 immediately. Logging still captures this — it wraps auth, so it sees both success and rejection flows. ORDER MATTERS: logging outside auth means we log rejected requests too.',
      tradeoff: 'Each layer has a single responsibility. Short-circuiting (auth rejection) prevents unnecessary work in inner layers. But: decorator order is crucial and easy to get wrong. Auth before Cache means unauthenticated requests are never cached (good). Auth after Cache means cached responses bypass auth (bad!).',
      realWorld: 'Express middleware chain: app.use(morgan()), app.use(authMiddleware), app.get("/api", handler). The order of app.use() calls determines the decorator stack order.',
    },
    'cache+auth+logging': {
      title: 'Three-Layer Stack (Cache + Auth + Logging)',
      how: 'Logging → Auth → Cache → Handler. Each layer can short-circuit: Cache returns immediately on a hit (skipping handler), Auth rejects unauthorized requests (skipping cache and handler). The onion model means each layer executes code BEFORE passing inward and AFTER receiving the response outward.',
      observation: 'Watch cache hits: the first request misses (full stack traversal), but subsequent identical requests hit the cache and SHORT-CIRCUIT — they never reach the handler. This dramatically reduces latency for repeated requests. Auth rejection also short-circuits before cache is checked.',
      tradeoff: 'Cache before handler eliminates redundant computation. Three layers add ~3 function calls each way but can save entire database queries on cache hits. Trade-off: cache invalidation is hard. Stale cached responses can serve outdated data. Also: caching after auth means each user might get a different cached response (or a shared cache leaks data between users).',
      realWorld: 'Koa/Express with: compression → helmet → cors → auth → rate-limit → cache → handler. Fastify hooks: onRequest → preParsing → preValidation → preHandler → handler → onResponse.',
    },
    'full-stack': {
      title: 'Full Production Stack',
      how: 'Six decorator layers simulate a production middleware stack: Logging → Rate Limit → Auth → Cache → Validation → Metrics → Handler. Each layer adds one cross-cutting concern. Any layer with canShortCircuit can terminate the request early. The composition is: compose(logging, rateLimit, auth, cache, validation, metrics)(handler).',
      observation: 'This is the "middleware hell" that can occur in production. Watch how many layers a request traverses. Rate limiting stops abuse early (before auth burns CPU on token validation). Validation after auth means only authenticated requests get validated (saves work). Metrics at the bottom captures true handler latency without decorator overhead.',
      tradeoff: 'Maximum separation of concerns — each decorator is independently developed, tested, and deployed. But: 6 layers = 12 function calls per request + potential memory allocations. Deep stack traces make debugging harder. The ordering is critical and non-obvious — a wrong order creates security vulnerabilities or performance issues.',
      realWorld: 'Production API gateways (Kong, AWS API Gateway) apply exactly these layers. NestJS interceptors + guards + pipes compose decorators declaratively via @UseGuards(AuthGuard), @UseInterceptors(CacheInterceptor).',
    },
  }

  const info = explanations[decoratorStack] || explanations['logging-only']
  const completedCount = requests.filter((r) => r.status === 'complete').length
  const cacheHits = requests.filter((r) => r.cacheHit).length
  const rejections = requests.filter((r) => r.authRejected).length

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
      {(isAnimating || completedCount > 0) && (
        <div className="mt-4 space-y-2 border-t border-border pt-3">
          <p className="text-xs font-medium uppercase tracking-wider text-primary">Live Insights</p>
          <div className="space-y-1.5 text-xs text-muted-foreground">
            <p>
              Completed: <span className="font-semibold text-foreground">{completedCount}/{requestCount}</span>
              {cacheHits > 0 && <> | Cache hits: <span className="font-semibold text-cyan-400">{cacheHits}</span></>}
              {rejections > 0 && <> | Auth rejections: <span className="font-semibold text-red-400">{rejections}</span></>}
              {' '}| Stack depth: <span className="font-semibold text-foreground">{layers.length} layers</span>
            </p>
            {cacheHits > 0 && (
              <p className="text-cyan-400">
                Cache short-circuiting saved {cacheHits} full handler invocations. In production, this can reduce P50 latency by 10-100x for repeated queries.
              </p>
            )}
            {rejections > 0 && (
              <p className="text-red-400">
                Auth rejection stopped {rejections} request(s) before reaching business logic — protecting against unauthorized access without wasting handler resources.
              </p>
            )}
            <p>
              Stack depth = {layers.length}: {layers.length <= 2 ? 'Minimal overhead — easily debuggable stack traces.' : layers.length <= 4 ? 'Moderate depth — each layer should have clear single responsibility.' : 'Deep stack — consider whether all layers are necessary for every route. Use route-specific middleware to reduce per-request overhead.'}
            </p>
            <p className="text-indigo-400">
              Key interview insight: Decorator order determines behavior. AuthDecorator(CacheDecorator(handler)) means cache only stores authenticated responses. CacheDecorator(AuthDecorator(handler)) means cached responses bypass auth entirely — a security vulnerability.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
