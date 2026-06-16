'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface ApiRequest {
  id: number
  method: string
  path: string
  status: number
  phase: 'sending' | 'processing' | 'responded' | 'rate-limited'
  payloadSize: number
  responseTime: number
}

interface ApiDesignVizProps {
  apiStyle: string
  paginationType: string
  requestRate: number
  enableRateLimit: boolean
}

export function ApiDesignViz({ apiStyle, paginationType, requestRate, enableRateLimit }: ApiDesignVizProps) {
  const [isRunning, setIsRunning] = useState(false)
  const [requests, setRequests] = useState<ApiRequest[]>([])
  const [stats, setStats] = useState({ total: 0, success: 0, rateLimited: 0, avgResponseTime: 0, totalPayload: 0 })
  const [tokenBucket, setTokenBucket] = useState({ tokens: 50, maxTokens: 50 })
  const [currentPage, setCurrentPage] = useState({ offset: 0, cursor: 'init', hasMore: true })
  const nextReqId = useRef(0)
  const requestTimes = useRef<number[]>([])

  useEffect(() => {
    setRequests([])
    setStats({ total: 0, success: 0, rateLimited: 0, avgResponseTime: 0, totalPayload: 0 })
    setTokenBucket({ tokens: 50, maxTokens: 50 })
    setCurrentPage({ offset: 0, cursor: 'init', hasMore: true })
    requestTimes.current = []
  }, [apiStyle, paginationType, enableRateLimit])

  // Token refill
  useEffect(() => {
    if (!enableRateLimit) return
    const interval = setInterval(() => {
      setTokenBucket(prev => ({ ...prev, tokens: Math.min(prev.tokens + 2, prev.maxTokens) }))
    }, 1000)
    return () => clearInterval(interval)
  }, [enableRateLimit])

  const generateRequest = useCallback((): Omit<ApiRequest, 'id' | 'phase' | 'status'> => {
    const methods = { rest: ['GET', 'POST', 'PUT', 'DELETE'], graphql: ['POST'], grpc: ['RPC'] }
    const style = methods[apiStyle as keyof typeof methods] || methods.rest
    const method = style[Math.floor(Math.random() * style.length)]

    let path = ''
    let payloadSize = 0
    let responseTime = 0

    if (apiStyle === 'rest') {
      const resources = ['/users', '/users/123', '/users/123/orders', '/products', '/orders/456']
      path = resources[Math.floor(Math.random() * resources.length)]
      payloadSize = method === 'GET' ? Math.round(800 + Math.random() * 1200) : Math.round(200 + Math.random() * 400)
      responseTime = Math.round(30 + Math.random() * 70)
      // REST overfetching: larger payload
      if (path.includes('/users/') && method === 'GET') payloadSize += 500
    } else if (apiStyle === 'graphql') {
      path = '{ user(id: 123) { name, orders { id, total } } }'
      payloadSize = Math.round(200 + Math.random() * 300) // Exact fields = smaller
      responseTime = Math.round(40 + Math.random() * 60)
    } else {
      path = 'UserService.GetUser'
      payloadSize = Math.round(50 + Math.random() * 100) // Binary protobuf = smallest
      responseTime = Math.round(10 + Math.random() * 30) // Fastest
    }

    return { method, path, payloadSize, responseTime }
  }, [apiStyle])

  useEffect(() => {
    if (!isRunning) return

    const interval = setInterval(() => {
      const reqData = generateRequest()
      const reqId = nextReqId.current++

      // Rate limiting check
      if (enableRateLimit && tokenBucket.tokens <= 0) {
        const rateLimitedReq: ApiRequest = {
          id: reqId,
          ...reqData,
          status: 429,
          phase: 'rate-limited',
          payloadSize: 0,
          responseTime: 0,
        }
        setRequests(prev => [...prev.slice(-20), rateLimitedReq])
        setStats(s => ({ ...s, total: s.total + 1, rateLimited: s.rateLimited + 1 }))
        setTimeout(() => {
          setRequests(prev => prev.filter(r => r.id !== reqId))
        }, 1000)
        return
      }

      if (enableRateLimit) {
        setTokenBucket(prev => ({ ...prev, tokens: Math.max(0, prev.tokens - 1) }))
      }

      const newReq: ApiRequest = { id: reqId, ...reqData, status: 200, phase: 'sending' }
      setRequests(prev => [...prev.slice(-20), newReq])
      setStats(s => ({ ...s, total: s.total + 1 }))

      setTimeout(() => {
        setRequests(prev => prev.map(r => r.id === reqId ? { ...r, phase: 'processing' } : r))
      }, 150)

      setTimeout(() => {
        const status = Math.random() < 0.05 ? 500 : Math.random() < 0.1 ? 404 : 200
        setRequests(prev => prev.map(r => r.id === reqId ? { ...r, phase: 'responded', status } : r))
        if (status === 200) {
          setStats(s => {
            const success = s.success + 1
            requestTimes.current.push(reqData.responseTime)
            if (requestTimes.current.length > 50) requestTimes.current.shift()
            const avgTime = Math.round(requestTimes.current.reduce((a, b) => a + b, 0) / requestTimes.current.length)
            return { ...s, success, avgResponseTime: avgTime, totalPayload: s.totalPayload + reqData.payloadSize }
          })
        }
        setTimeout(() => {
          setRequests(prev => prev.filter(r => r.id !== reqId))
        }, 600)
      }, 200 + reqData.responseTime)
    }, 1000 / Math.max(1, requestRate / 10))

    return () => clearInterval(interval)
  }, [isRunning, requestRate, enableRateLimit, tokenBucket.tokens, generateRequest])

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setIsRunning(!isRunning)}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
            isRunning
              ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20'
              : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'
          }`}
        >
          {isRunning ? 'Stop Simulation' : 'Start Simulation'}
        </button>
        <div className="flex gap-3 text-xs">
          <span className="rounded-full bg-green-500/10 px-2 py-1 text-green-400">2xx: {stats.success}</span>
          <span className="rounded-full bg-yellow-500/10 px-2 py-1 text-yellow-400">429: {stats.rateLimited}</span>
          <span className="text-muted-foreground">Avg: <span className="text-foreground font-semibold">{stats.avgResponseTime}ms</span></span>
        </div>
      </div>

      {/* Visualization */}
      <div className="relative rounded-xl border bg-card/50 p-6" style={{ minHeight: 280 }}>
        <div className="flex items-center justify-between gap-4">
          {/* Client */}
          <div className="flex flex-col items-center gap-2">
            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Client</div>
            <motion.div
              className="flex h-16 w-16 items-center justify-center rounded-xl border-2 border-blue-500/40 bg-blue-500/10"
              animate={isRunning ? { scale: [1, 1.05, 1] } : {}}
              transition={{ repeat: Infinity, duration: 1.5 }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-blue-400">
                <rect x="4" y="4" width="16" height="16" rx="2" stroke="currentColor" strokeWidth="1.5" />
                <path d="M8 12h8M8 8h4M8 16h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </motion.div>
            <div className="text-xs text-muted-foreground capitalize">{requestRate} req/s</div>
          </div>

          {/* Request flow area */}
          <div className="flex-1 relative h-40">
            {/* Request/Response arrows */}
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-dashed border-muted-foreground/20" />
            </div>

            {/* Flying requests */}
            <AnimatePresence>
              {requests.slice(-8).map((req, i) => (
                <motion.div
                  key={`req-${req.id}`}
                  className={`absolute left-0 right-0 rounded-lg border px-2 py-1 text-xs ${
                    req.phase === 'rate-limited'
                      ? 'border-red-500/40 bg-red-500/10 text-red-400'
                      : req.status === 200
                      ? 'border-green-500/30 bg-green-500/5 text-green-400'
                      : req.status === 429
                      ? 'border-yellow-500/30 bg-yellow-500/5 text-yellow-400'
                      : 'border-muted-foreground/30 bg-card'
                  }`}
                  style={{ top: `${(i * 18) % 140}px` }}
                  initial={{ opacity: 0, x: req.phase === 'responded' ? 100 : 0 }}
                  animate={{ opacity: 1, x: req.phase === 'sending' ? 50 : req.phase === 'responded' ? -20 : 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="flex items-center gap-1.5">
                    <span className={`font-mono font-bold ${
                      req.method === 'GET' ? 'text-green-400' :
                      req.method === 'POST' ? 'text-blue-400' :
                      req.method === 'PUT' ? 'text-yellow-400' :
                      req.method === 'DELETE' ? 'text-red-400' : 'text-purple-400'
                    }`}>{req.method}</span>
                    <span className="text-muted-foreground truncate max-w-[120px]">{req.path}</span>
                    {req.phase === 'responded' && (
                      <span className={`ml-auto font-semibold ${req.status === 200 ? 'text-green-400' : req.status === 429 ? 'text-yellow-400' : 'text-red-400'}`}>
                        {req.status}
                      </span>
                    )}
                    {req.phase === 'rate-limited' && (
                      <span className="ml-auto text-red-400 font-semibold">429</span>
                    )}
                  </div>
                  {req.phase === 'responded' && req.status === 200 && (
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {req.payloadSize}B / {req.responseTime}ms
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Server / API */}
          <div className="flex flex-col items-center gap-2">
            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">API Server</div>
            <motion.div
              className="flex h-16 w-16 items-center justify-center rounded-xl border-2 border-purple-500/40 bg-purple-500/10"
              animate={requests.some(r => r.phase === 'processing') ? { borderColor: ['rgba(168,85,247,0.4)', 'rgba(168,85,247,0.8)', 'rgba(168,85,247,0.4)'] } : {}}
              transition={{ repeat: Infinity, duration: 0.5 }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-purple-400">
                <rect x="3" y="3" width="18" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
                <rect x="3" y="10" width="18" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
                <circle cx="6" cy="6" r="1" fill="currentColor" />
                <circle cx="6" cy="13" r="1" fill="currentColor" />
              </svg>
            </motion.div>
            <div className="text-xs text-muted-foreground uppercase">{apiStyle}</div>
          </div>
        </div>

        {/* Rate limit indicator */}
        {enableRateLimit && (
          <div className="absolute bottom-3 left-3 right-3">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-muted-foreground">Token Bucket:</span>
              <div className="flex-1 h-2 rounded-full bg-muted-foreground/10 overflow-hidden">
                <motion.div
                  className={`h-full rounded-full ${tokenBucket.tokens > 20 ? 'bg-green-500' : tokenBucket.tokens > 5 ? 'bg-yellow-500' : 'bg-red-500'}`}
                  animate={{ width: `${(tokenBucket.tokens / tokenBucket.maxTokens) * 100}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
              <span className={`font-mono ${tokenBucket.tokens < 5 ? 'text-red-400' : 'text-foreground'}`}>
                {tokenBucket.tokens}/{tokenBucket.maxTokens}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Comparison cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className={`rounded-lg border p-3 text-center ${apiStyle === 'rest' ? 'border-primary bg-primary/5' : ''}`}>
          <div className="text-xs text-muted-foreground">REST</div>
          <div className="mt-1 text-sm font-bold">{apiStyle === 'rest' ? `~${Math.round(stats.totalPayload / Math.max(stats.success, 1))}B` : '~1.2KB'}</div>
          <div className="text-xs text-muted-foreground">avg payload</div>
          <div className="mt-1 text-xs text-yellow-400">May overfetch</div>
        </div>
        <div className={`rounded-lg border p-3 text-center ${apiStyle === 'graphql' ? 'border-primary bg-primary/5' : ''}`}>
          <div className="text-xs text-muted-foreground">GraphQL</div>
          <div className="mt-1 text-sm font-bold">{apiStyle === 'graphql' ? `~${Math.round(stats.totalPayload / Math.max(stats.success, 1))}B` : '~350B'}</div>
          <div className="text-xs text-muted-foreground">avg payload</div>
          <div className="mt-1 text-xs text-green-400">Exact fields</div>
        </div>
        <div className={`rounded-lg border p-3 text-center ${apiStyle === 'grpc' ? 'border-primary bg-primary/5' : ''}`}>
          <div className="text-xs text-muted-foreground">gRPC</div>
          <div className="mt-1 text-sm font-bold">{apiStyle === 'grpc' ? `~${Math.round(stats.totalPayload / Math.max(stats.success, 1))}B` : '~100B'}</div>
          <div className="text-xs text-muted-foreground">avg payload</div>
          <div className="mt-1 text-xs text-green-400">Binary protobuf</div>
        </div>
      </div>

      {/* Pagination comparison */}
      <div className="rounded-lg border p-3">
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">Pagination: {paginationType}</div>
        <div className="grid grid-cols-3 gap-3 text-xs">
          <div className={`rounded-md p-2 ${paginationType === 'offset' ? 'bg-primary/10 border border-primary/30' : 'bg-muted/20'}`}>
            <div className="font-medium">Offset</div>
            <div className="text-muted-foreground mt-1">?offset=20&limit=10</div>
            <div className="text-yellow-400 mt-1">Slow at large offsets</div>
          </div>
          <div className={`rounded-md p-2 ${paginationType === 'cursor' ? 'bg-primary/10 border border-primary/30' : 'bg-muted/20'}`}>
            <div className="font-medium">Cursor</div>
            <div className="text-muted-foreground mt-1">?cursor=abc&limit=10</div>
            <div className="text-green-400 mt-1">Consistent, fast</div>
          </div>
          <div className={`rounded-md p-2 ${paginationType === 'keyset' ? 'bg-primary/10 border border-primary/30' : 'bg-muted/20'}`}>
            <div className="font-medium">Keyset</div>
            <div className="text-muted-foreground mt-1">?after_id=123&limit=10</div>
            <div className="text-green-400 mt-1">O(1) seek</div>
          </div>
        </div>
      </div>

      {/* Explanation */}
      <ApiExplanation
        apiStyle={apiStyle}
        paginationType={paginationType}
        enableRateLimit={enableRateLimit}
        stats={stats}
        tokenBucket={tokenBucket}
        isRunning={isRunning}
      />
    </div>
  )
}

function ApiExplanation({
  apiStyle,
  paginationType,
  enableRateLimit,
  stats,
  tokenBucket,
  isRunning,
}: {
  apiStyle: string
  paginationType: string
  enableRateLimit: boolean
  stats: { total: number; success: number; rateLimited: number; avgResponseTime: number; totalPayload: number }
  tokenBucket: { tokens: number; maxTokens: number }
  isRunning: boolean
}) {
  const explanations: Record<string, { title: string; how: string; observation: string; tradeoff: string; realWorld: string }> = {
    rest: {
      title: 'REST (Representational State Transfer)',
      how: 'Resource-oriented architecture using HTTP methods (GET/POST/PUT/DELETE) on URL-identified resources. Each resource has a fixed representation — the server decides what fields to include in responses.',
      observation: 'Watch the payload sizes — REST returns the full resource representation even if you only need 2 fields. Multiple related resources require multiple round trips (N+1 problem).',
      tradeoff: 'Universal support, HTTP caching, simple debugging (curl/browser), mature tooling (OpenAPI). But overfetching wastes bandwidth and underfetching requires multiple requests.',
      realWorld: 'Stripe, GitHub, Twilio APIs. The gold standard for public-facing APIs where broad adoption matters more than wire efficiency.',
    },
    graphql: {
      title: 'GraphQL',
      how: 'Client sends a query specifying exactly which fields and nested relationships to return. Single endpoint (POST /graphql), client-driven data shape. Strong typing with schema introspection.',
      observation: 'Payload sizes are smaller because only requested fields are returned. A single query can fetch user + orders + products in one round trip (no N+1 on the client side).',
      tradeoff: 'No overfetching + single request for complex data, but HTTP caching is lost (all POSTs). Server-side N+1 (DataLoader needed), query cost is unpredictable, rate limiting is complex.',
      realWorld: 'GitHub API v4, Shopify Storefront API, Facebook mobile apps. Best for mobile clients (bandwidth-sensitive) and complex UIs with varied data requirements.',
    },
    grpc: {
      title: 'gRPC (Remote Procedure Call)',
      how: 'High-performance RPC using Protocol Buffers (binary serialization) over HTTP/2. Strongly typed contracts (proto files) with auto-generated client/server code. Supports streaming.',
      observation: 'Smallest payload sizes (binary protobuf is 3-10x smaller than JSON). Fastest response times due to efficient serialization and HTTP/2 multiplexing.',
      tradeoff: '10x faster serialization, bidirectional streaming, strong contracts with codegen. But not browser-native (needs proxy), binary format is hard to debug, steeper learning curve.',
      realWorld: 'Google Cloud APIs, Uber (inter-service), Netflix (inter-service). Best for internal microservice communication where performance matters more than debuggability.',
    },
  }

  const info = explanations[apiStyle] || explanations.rest

  return (
    <div className="space-y-3 rounded-xl border bg-card/50 p-5">
      <div className="flex items-center gap-2">
        <div className="h-2.5 w-2.5 rounded-full bg-purple-500" />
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

      {isRunning && stats.total > 3 && (
        <div className="mt-4 space-y-2 border-t border-border pt-3">
          <p className="text-xs font-medium uppercase tracking-wider text-purple-400">Live Insights</p>
          <div className="space-y-1.5 text-xs text-muted-foreground">
            <p>
              Average response time: <span className={`font-semibold ${stats.avgResponseTime < 50 ? 'text-green-400' : stats.avgResponseTime < 100 ? 'text-yellow-400' : 'text-red-400'}`}>
                {stats.avgResponseTime}ms
              </span>
              {apiStyle === 'grpc' && ' — binary serialization + HTTP/2 multiplexing keeps this low'}
              {apiStyle === 'rest' && stats.avgResponseTime > 50 && ' — each resource requires a separate round trip'}
            </p>
            <p>
              Average payload: <span className="font-semibold text-foreground">
                {Math.round(stats.totalPayload / Math.max(stats.success, 1))} bytes
              </span>
              {apiStyle === 'rest' && ' — includes all fields (potential overfetching)'}
              {apiStyle === 'graphql' && ' — only requested fields returned'}
              {apiStyle === 'grpc' && ' — binary protobuf encoding (3-10x smaller than JSON)'}
            </p>
            {enableRateLimit && stats.rateLimited > 0 && (
              <p className="text-yellow-400">
                {stats.rateLimited} requests rate-limited (429). Token bucket at {tokenBucket.tokens}/{tokenBucket.maxTokens}. Client should implement exponential backoff with jitter.
              </p>
            )}
            {paginationType === 'offset' && (
              <p>
                Offset pagination: simple but O(n) — database scans and discards {'{offset}'} rows. At offset=100000, this becomes a performance cliff.
              </p>
            )}
            {paginationType === 'cursor' && (
              <p className="text-green-400">
                Cursor pagination: O(1) seek using indexed WHERE clause. Consistent results even with real-time inserts/deletes. The modern best practice.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
