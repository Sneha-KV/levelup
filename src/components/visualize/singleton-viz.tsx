'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface SingletonVizProps {
  patternType: string
  consumerCount: number
  showTesting: boolean
}

interface Consumer {
  id: number
  name: string
  instanceRef: string | null
  requestedAt: number | null
  color: string
}

interface Instance {
  id: string
  createdAt: number
  accessCount: number
  state: Record<string, unknown>
}

interface TestRun {
  id: number
  name: string
  status: 'pending' | 'running' | 'passed' | 'failed'
  instanceRef: string | null
  stateLeakDetected: boolean
}

const CONSUMER_COLORS = ['blue', 'purple', 'emerald', 'orange', 'rose', 'cyan', 'amber', 'indigo']

function getConsumerColorClass(color: string) {
  const map: Record<string, string> = {
    blue: 'border-blue-500/40 bg-blue-500/10 text-blue-300',
    purple: 'border-purple-500/40 bg-purple-500/10 text-purple-300',
    emerald: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
    orange: 'border-orange-500/40 bg-orange-500/10 text-orange-300',
    rose: 'border-rose-500/40 bg-rose-500/10 text-rose-300',
    cyan: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300',
    amber: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
    indigo: 'border-indigo-500/40 bg-indigo-500/10 text-indigo-300',
  }
  return map[color] || map.blue
}

export function SingletonViz({ patternType, consumerCount, showTesting }: SingletonVizProps) {
  const [consumers, setConsumers] = useState<Consumer[]>([])
  const [instances, setInstances] = useState<Instance[]>([])
  const [isAnimating, setIsAnimating] = useState(false)
  const [phase, setPhase] = useState<'idle' | 'requesting' | 'resolved' | 'testing'>('idle')
  const [testRuns, setTestRuns] = useState<TestRun[]>([])
  const [stateValue, setStateValue] = useState(0)

  useEffect(() => {
    const newConsumers: Consumer[] = Array.from({ length: consumerCount }, (_, i) => ({
      id: i,
      name: `Service ${String.fromCharCode(65 + i)}`,
      instanceRef: null,
      requestedAt: null,
      color: CONSUMER_COLORS[i % CONSUMER_COLORS.length],
    }))
    setConsumers(newConsumers)
    setInstances([])
    setPhase('idle')
    setTestRuns([])
    setStateValue(0)
  }, [consumerCount, patternType, showTesting])

  const handleStart = useCallback(() => {
    setIsAnimating(true)
    setPhase('requesting')
    setInstances([])
    setTestRuns([])
    setStateValue(0)

    // Reset consumer refs
    setConsumers((prev) => prev.map((c) => ({ ...c, instanceRef: null, requestedAt: null })))

    // Simulate consumers requesting instances
    let step = 0
    const interval = setInterval(() => {
      if (step >= consumerCount) {
        clearInterval(interval)
        setPhase('resolved')

        if (showTesting) {
          setTimeout(() => runTests(), 1000)
        } else {
          setIsAnimating(false)
        }
        return
      }

      const consumerId = step

      if (patternType === 'classic-singleton' || patternType === 'module-singleton') {
        // All get the same instance
        setInstances((prev) => {
          if (prev.length === 0) {
            return [{ id: 'singleton-1', createdAt: Date.now(), accessCount: 1, state: { counter: 0 } }]
          }
          return prev.map((inst) => ({ ...inst, accessCount: inst.accessCount + 1 }))
        })
        setConsumers((prev) =>
          prev.map((c) => (c.id === consumerId ? { ...c, instanceRef: 'singleton-1', requestedAt: Date.now() } : c))
        )
      } else if (patternType === 'di-singleton-scope') {
        // DI container manages one instance — same effect as singleton but injectable
        setInstances((prev) => {
          if (prev.length === 0) {
            return [{ id: 'di-managed-1', createdAt: Date.now(), accessCount: 1, state: { counter: 0 } }]
          }
          return prev.map((inst) => ({ ...inst, accessCount: inst.accessCount + 1 }))
        })
        setConsumers((prev) =>
          prev.map((c) => (c.id === consumerId ? { ...c, instanceRef: 'di-managed-1', requestedAt: Date.now() } : c))
        )
      } else if (patternType === 'di-transient-scope') {
        // Each consumer gets a fresh instance
        const instanceId = `transient-${consumerId + 1}`
        setInstances((prev) => [...prev, { id: instanceId, createdAt: Date.now(), accessCount: 1, state: { counter: 0 } }])
        setConsumers((prev) =>
          prev.map((c) => (c.id === consumerId ? { ...c, instanceRef: instanceId, requestedAt: Date.now() } : c))
        )
      }

      step++
    }, 400)
  }, [consumerCount, patternType, showTesting])

  const runTests = useCallback(() => {
    setPhase('testing')
    const tests: TestRun[] = [
      { id: 0, name: 'Test: Service A modifies state', status: 'pending', instanceRef: null, stateLeakDetected: false },
      { id: 1, name: 'Test: Service B reads state', status: 'pending', instanceRef: null, stateLeakDetected: false },
      { id: 2, name: 'Test: Isolated unit test', status: 'pending', instanceRef: null, stateLeakDetected: false },
    ]
    setTestRuns(tests)

    let testStep = 0
    const testInterval = setInterval(() => {
      if (testStep >= tests.length) {
        clearInterval(testInterval)
        setIsAnimating(false)
        return
      }

      setTestRuns((prev) =>
        prev.map((t, i) => {
          if (i === testStep) {
            if (patternType === 'classic-singleton' || patternType === 'module-singleton') {
              // Singleton causes state leakage between tests
              const leaks = testStep > 0
              return { ...t, status: leaks ? 'failed' : 'passed', instanceRef: 'singleton-1', stateLeakDetected: leaks }
            } else if (patternType === 'di-singleton-scope' || patternType === 'di-transient-scope') {
              // DI provides fresh instances per test — no leakage
              return { ...t, status: 'passed', instanceRef: `test-instance-${testStep}`, stateLeakDetected: false }
            }
          }
          return t
        })
      )

      if (patternType === 'classic-singleton' || patternType === 'module-singleton') {
        setStateValue((prev) => prev + 1)
      }

      testStep++
    }, 800)
  }, [patternType])

  const mutateState = useCallback(() => {
    setStateValue((prev) => prev + 1)
    setInstances((prev) =>
      prev.map((inst) => ({ ...inst, state: { counter: (inst.state.counter as number || 0) + 1 } }))
    )
  }, [])

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <button
            onClick={handleStart}
            disabled={isAnimating}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
              isAnimating
                ? 'bg-muted text-muted-foreground cursor-not-allowed'
                : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'
            }`}
          >
            {isAnimating ? 'Running...' : phase === 'resolved' ? 'Restart' : 'Request Instances'}
          </button>
          {phase === 'resolved' && !isAnimating && (
            <button
              onClick={mutateState}
              className="rounded-lg px-3 py-2 text-sm font-medium bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 transition-all"
            >
              Mutate State
            </button>
          )}
        </div>
        <div className="flex gap-3 text-xs">
          <span className="rounded-full bg-indigo-500/10 px-2 py-1 text-indigo-400">
            {patternType.replace(/-/g, ' ')}
          </span>
          <span className="rounded-full bg-orange-500/10 px-2 py-1 text-orange-400">
            {consumerCount} consumers
          </span>
          {showTesting && (
            <span className="rounded-full bg-rose-500/10 px-2 py-1 text-rose-400">
              Test isolation
            </span>
          )}
        </div>
      </div>

      {/* Main Visualization */}
      <div className="rounded-xl border bg-card/50 p-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            {patternType === 'classic-singleton' && 'Classic Singleton — Class controls its own instantiation'}
            {patternType === 'module-singleton' && 'Module Singleton — ES module cache provides single instance'}
            {patternType === 'di-singleton-scope' && 'DI Singleton Scope — Container manages lifecycle'}
            {patternType === 'di-transient-scope' && 'DI Transient Scope — Fresh instance per injection'}
          </span>
        </div>

        <div className="flex gap-6">
          {/* Consumers */}
          <div className="flex-1">
            <div className="text-xs font-medium text-muted-foreground mb-2">
              Consumers (requesting getInstance / inject)
            </div>
            <div className="grid grid-cols-2 gap-2">
              {consumers.map((consumer) => (
                <motion.div
                  key={consumer.id}
                  className={`rounded-lg border p-2.5 ${getConsumerColorClass(consumer.color)}`}
                  animate={consumer.instanceRef ? { scale: [1, 1.03, 1] } : {}}
                  transition={{ duration: 0.3 }}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs">🔌</span>
                    <span className="text-[10px] font-semibold">{consumer.name}</span>
                  </div>
                  {consumer.instanceRef && (
                    <div className="mt-1 text-[9px] text-muted-foreground font-mono">
                      → {consumer.instanceRef}
                    </div>
                  )}
                  {!consumer.instanceRef && phase !== 'idle' && (
                    <div className="mt-1 text-[9px] text-muted-foreground/50">
                      Requesting...
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>

          {/* Arrow */}
          <div className="flex flex-col items-center justify-center">
            <div className="text-muted-foreground/30 text-lg">→</div>
            <div className="text-[8px] text-muted-foreground mt-1">
              {patternType.includes('di') ? 'container.resolve()' : 'getInstance()'}
            </div>
          </div>

          {/* Instances */}
          <div className="w-44">
            <div className="text-xs font-medium text-muted-foreground mb-2">
              Instance{instances.length !== 1 ? 's' : ''} ({instances.length})
            </div>
            <div className="space-y-2">
              <AnimatePresence>
                {instances.map((inst) => (
                  <motion.div
                    key={inst.id}
                    className={`rounded-lg border-2 p-3 ${
                      instances.length === 1
                        ? 'border-primary/50 bg-primary/5'
                        : 'border-orange-500/30 bg-orange-500/5'
                    }`}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                  >
                    <div className="text-[10px] font-mono font-semibold text-primary">{inst.id}</div>
                    <div className="mt-1 space-y-0.5 text-[9px]">
                      <div className="text-muted-foreground">Access count: <span className="text-foreground">{inst.accessCount}</span></div>
                      <div className="text-muted-foreground">State: <span className="text-amber-400">counter={stateValue}</span></div>
                    </div>
                    {instances.length === 1 && (
                      <div className="mt-1.5 text-[8px] text-primary/70 border-t border-border/20 pt-1">
                        All consumers share this instance
                      </div>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
              {instances.length === 0 && (
                <div className="text-[10px] text-muted-foreground/50 text-center py-6 border border-dashed border-border/30 rounded-lg">
                  No instances yet
                </div>
              )}
            </div>

            {/* Controversy indicator */}
            {(patternType === 'classic-singleton' || patternType === 'module-singleton') && instances.length > 0 && (
              <motion.div
                className="mt-3 rounded border border-red-500/30 bg-red-500/5 p-2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <div className="text-[9px] text-red-400 font-medium">Warning Signs:</div>
                <ul className="text-[8px] text-red-300/70 mt-1 space-y-0.5 list-disc pl-3">
                  <li>Hidden global state</li>
                  <li>Untestable (state leaks)</li>
                  <li>Cannot run parallel tests</li>
                  {stateValue > 0 && <li>Mutations visible everywhere</li>}
                </ul>
              </motion.div>
            )}

            {patternType.includes('di') && instances.length > 0 && (
              <motion.div
                className="mt-3 rounded border border-green-500/30 bg-green-500/5 p-2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <div className="text-[9px] text-green-400 font-medium">DI Advantages:</div>
                <ul className="text-[8px] text-green-300/70 mt-1 space-y-0.5 list-disc pl-3">
                  <li>Explicit dependencies</li>
                  <li>Testable (inject mocks)</li>
                  <li>Lifecycle managed externally</li>
                  {patternType === 'di-transient-scope' && <li>Each consumer gets fresh state</li>}
                </ul>
              </motion.div>
            )}
          </div>
        </div>

        {/* Test Isolation Section */}
        {showTesting && testRuns.length > 0 && (
          <div className="mt-4 pt-3 border-t border-border/30">
            <div className="text-xs font-medium text-muted-foreground mb-2">Test Isolation Demo</div>
            <div className="space-y-1.5">
              {testRuns.map((test) => (
                <motion.div
                  key={test.id}
                  className={`flex items-center gap-3 rounded border p-2 text-[10px] ${
                    test.status === 'passed' ? 'border-green-500/30 bg-green-500/5 text-green-300' :
                    test.status === 'failed' ? 'border-red-500/30 bg-red-500/5 text-red-300' :
                    test.status === 'running' ? 'border-primary/30 bg-primary/5 text-primary' :
                    'border-border/30 text-muted-foreground'
                  }`}
                  animate={test.status === 'running' ? { opacity: [1, 0.7, 1] } : {}}
                  transition={{ repeat: Infinity, duration: 0.5 }}
                >
                  <span>
                    {test.status === 'passed' && '✅'}
                    {test.status === 'failed' && '❌'}
                    {test.status === 'running' && '⏳'}
                    {test.status === 'pending' && '⏸️'}
                  </span>
                  <span className="font-medium">{test.name}</span>
                  {test.stateLeakDetected && (
                    <span className="ml-auto text-red-400 text-[9px]">
                      STATE LEAKED from previous test!
                    </span>
                  )}
                  {test.status === 'passed' && !test.stateLeakDetected && (
                    <span className="ml-auto text-green-400 text-[9px]">
                      {patternType.includes('di') ? 'Fresh instance — isolated' : 'First test — no leak yet'}
                    </span>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Explanation Panel */}
      <SingletonExplanation
        patternType={patternType}
        consumerCount={consumerCount}
        showTesting={showTesting}
        instances={instances}
        testRuns={testRuns}
        stateValue={stateValue}
        isAnimating={isAnimating}
      />
    </div>
  )
}

function SingletonExplanation({
  patternType,
  consumerCount,
  showTesting,
  instances,
  testRuns,
  stateValue,
  isAnimating,
}: {
  patternType: string
  consumerCount: number
  showTesting: boolean
  instances: Instance[]
  testRuns: TestRun[]
  stateValue: number
  isAnimating: boolean
}) {
  const explanations: Record<string, { title: string; how: string; observation: string; tradeoff: string; realWorld: string }> = {
    'classic-singleton': {
      title: 'Classic Singleton (GoF Pattern)',
      how: 'The class has a private constructor and a static getInstance() method. On first call, it creates the single instance and stores it in a static field. Subsequent calls return the same instance. The class CONTROLS ITS OWN LIFECYCLE — this is the fundamental issue that makes it hard to test and extend.',
      observation: 'Watch ALL consumers receive the exact same instance reference. When any consumer mutates state, ALL consumers see the change immediately — because they share the same object. Click "Mutate State" to see global state propagation. In testing mode, watch state leak between tests.',
      tradeoff: 'Guaranteed single instance. Lazy initialization. Global access without parameter passing. But: hidden dependencies (not visible in constructors), untestable without reset hacks, cannot have multiple instances (multi-tenant impossible), violates Single Responsibility (domain logic + lifecycle management), and creates tight coupling to the concrete class.',
      realWorld: 'Redux store (one per app), window object in browsers, process.env in Node.js. The pattern itself is widely criticized — Google, Angular, and modern DI frameworks explicitly recommend against it.',
    },
    'module-singleton': {
      title: 'ES Module Singleton (JavaScript Idiom)',
      how: 'In JavaScript/TypeScript, ES modules are evaluated once and cached. A module-level variable (export const db = new Database()) is effectively a singleton — all importers receive the same object reference. No class ceremony needed — the module system provides the singleton guarantee.',
      observation: 'Same behavior as classic singleton — all consumers share one instance. The difference is implementation: no getInstance() method, no private constructor. Just a module export. But the testing problems remain — the module cache holds state between tests.',
      tradeoff: 'Zero boilerplate — idiomatic JavaScript. No class hierarchy needed. But: module cache is hard to reset in tests (jest.resetModules() or dynamic import() tricks needed), initialization order depends on import graph (which can be surprising), and environment-specific configuration requires hacks (setting ENV before import).',
      realWorld: 'Prisma client (export const prisma = new PrismaClient()), logger instances (export const logger = winston.createLogger()), configuration objects. The most common singleton pattern in modern JavaScript.',
    },
    'di-singleton-scope': {
      title: 'DI Container with Singleton Scope',
      how: 'A Dependency Injection container creates the instance and manages its lifecycle. Registration: container.register(Database, { scope: "singleton" }). The container creates ONE instance on first resolve() and returns it for all subsequent requests. But: the class does NOT control its own creation — the container does.',
      observation: 'Same runtime behavior as classic singleton — one instance shared by all consumers. The critical difference: in tests, you create a NEW container with a mock/fresh instance. No global state leakage. Each test gets isolation while production gets shared instances.',
      tradeoff: 'Same single-instance guarantee as Singleton, but: testable (inject mocks), explicit dependencies (visible in constructor), lifecycle externally managed (container can dispose), supports scoped instances (per-request, per-tenant). The only downside: requires a DI container setup and the team must understand DI concepts.',
      realWorld: 'NestJS @Injectable({ scope: Scope.DEFAULT }) is singleton-scoped. InversifyJS, tsyringe, and Angular DI all support singleton scope. Spring Boot @Singleton. This is the industry best practice for managing shared instances.',
    },
    'di-transient-scope': {
      title: 'DI Container with Transient Scope (Contrast)',
      how: 'The DI container creates a FRESH instance every time resolve() is called. Registration: container.register(Service, { scope: "transient" }). Each consumer gets its own independent instance with its own state. This is NOT a singleton — it is shown for contrast to demonstrate why you might NOT want singleton behavior.',
      observation: 'Watch each consumer get a DIFFERENT instance. Mutations in one do not affect others. This is maximum isolation — but also maximum memory usage (N instances for N consumers). Compare with singleton: 1 instance for N consumers.',
      tradeoff: 'Complete isolation between consumers — no shared state bugs. Easy to reason about (no spooky action at a distance). But: more memory (N instances vs 1), no shared caching benefit, and state synchronization between instances requires explicit coordination. Also: initialization cost is paid N times.',
      realWorld: 'NestJS Scope.TRANSIENT for stateful services that should not share state. Request-scoped database connections in multi-tenant apps. Each HTTP request gets its own service instances to prevent cross-request contamination.',
    },
  }

  const info = explanations[patternType] || explanations['classic-singleton']
  const failedTests = testRuns.filter((t) => t.status === 'failed').length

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
      {(instances.length > 0 || isAnimating) && (
        <div className="mt-4 space-y-2 border-t border-border pt-3">
          <p className="text-xs font-medium uppercase tracking-wider text-primary">Live Insights</p>
          <div className="space-y-1.5 text-xs text-muted-foreground">
            <p>
              Instances created: <span className="font-semibold text-foreground">{instances.length}</span>
              {' '} | Consumers: <span className="font-semibold text-foreground">{consumerCount}</span>
              {' '} | Ratio: <span className={`font-semibold ${instances.length === 1 ? 'text-amber-400' : 'text-green-400'}`}>
                {instances.length === 1 ? `1:${consumerCount} (shared)` : `${instances.length}:${consumerCount} (isolated)`}
              </span>
            </p>
            {stateValue > 0 && (patternType === 'classic-singleton' || patternType === 'module-singleton') && (
              <p className="text-red-400">
                State mutation #{stateValue}: ALL {consumerCount} consumers now see counter={stateValue}. This is the &quot;spooky action at a distance&quot; problem — any service can affect all others through shared state.
              </p>
            )}
            {showTesting && failedTests > 0 && (
              <p className="text-red-400">
                {failedTests} test(s) FAILED due to state leakage. The singleton retained state from the previous test — a classic source of flaky tests. Fix: use DI with per-test container instances.
              </p>
            )}
            {showTesting && failedTests === 0 && testRuns.length > 0 && (
              <p className="text-green-400">
                All tests passed with full isolation. DI container creates a fresh instance per test — no global state contamination. This is why DI-managed singletons are preferred over GoF Singletons.
              </p>
            )}
            <p>
              Consumers = {consumerCount}: {consumerCount <= 3 ? 'Few consumers — singleton overhead is low. But even 2 consumers sharing mutable state creates coupling.' : consumerCount <= 6 ? 'Moderate consumers — tracing which service mutated shared state becomes difficult. Consider immutable singleton + event-based state changes.' : 'Many consumers sharing one instance — any mutation affects all. In a large team, this creates invisible coupling and unpredictable behavior. Strongly prefer DI.'}
            </p>
            <p className="text-indigo-400">
              Interview key point: &quot;Why are singletons considered an anti-pattern?&quot; Answer: They combine two responsibilities (lifecycle management + domain logic), hide dependencies, prevent testability, and make multi-tenant/multi-instance scenarios impossible. DI singleton scope gives the same runtime behavior without these costs.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
