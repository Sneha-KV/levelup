'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface FactoryVizProps {
  factoryType: string
  productCount: number
  showDependencies: boolean
}

interface Product {
  id: number
  type: string
  icon: string
  dependencies: string[]
  createdAt: number
}

interface CreationStep {
  label: string
  detail: string
  type: 'input' | 'factory' | 'creation' | 'injection' | 'output'
}

const PRODUCT_TYPES = [
  { type: 'EmailSender', icon: '📧', deps: ['SMTP Client', 'Template Engine'] },
  { type: 'SMSSender', icon: '📱', deps: ['Twilio API', 'Rate Limiter'] },
  { type: 'PushSender', icon: '🔔', deps: ['FCM Client', 'Device Registry'] },
  { type: 'SlackSender', icon: '💬', deps: ['Webhook Client', 'Formatter'] },
  { type: 'WebhookSender', icon: '🌐', deps: ['HTTP Client', 'Retry Queue'] },
  { type: 'InAppSender', icon: '📬', deps: ['WebSocket', 'Notification Store'] },
]

const PLATFORM_FAMILIES = {
  web: { name: 'Web', products: ['WebButton', 'WebInput', 'WebModal', 'WebDatePicker'], icon: '🌐', color: 'blue' },
  ios: { name: 'iOS', products: ['IOSButton', 'IOSInput', 'IOSModal', 'IOSDatePicker'], icon: '🍎', color: 'purple' },
  android: { name: 'Android', products: ['DroidButton', 'DroidInput', 'DroidModal', 'DroidDatePicker'], icon: '🤖', color: 'emerald' },
}

function getCreationSteps(factoryType: string, productType: string, showDependencies: boolean): CreationStep[] {
  switch (factoryType) {
    case 'simple-factory':
      return [
        { label: 'Client Request', detail: `factory.create("${productType}")`, type: 'input' },
        { label: 'Type Resolution', detail: `Registry lookup: "${productType}" → Constructor`, type: 'factory' },
        ...(showDependencies ? [{ label: 'Inject Dependencies', detail: 'Resolve and inject required collaborators', type: 'injection' as const }] : []),
        { label: 'Instantiation', detail: `new ${productType}(${showDependencies ? '...deps' : ''})`, type: 'creation' },
        { label: 'Return Product', detail: `Product ready: implements NotificationSender interface`, type: 'output' },
      ]
    case 'factory-method':
      return [
        { label: 'Client calls Creator', detail: `creator.createSender()`, type: 'input' },
        { label: 'Subclass Decides', detail: `${productType}Creator overrides createSender()`, type: 'factory' },
        { label: 'Template Method', detail: 'Creator.send() calls this.createSender() internally', type: 'factory' },
        ...(showDependencies ? [{ label: 'Inject Dependencies', detail: 'Subclass knows its own dependencies', type: 'injection' as const }] : []),
        { label: 'Instantiation', detail: `Subclass returns new ${productType}()`, type: 'creation' },
        { label: 'Polymorphic Usage', detail: 'Client uses Creator interface — does not know concrete type', type: 'output' },
      ]
    case 'abstract-factory':
      return [
        { label: 'Platform Selected', detail: 'Runtime determines which factory family to use', type: 'input' },
        { label: 'Abstract Factory', detail: 'PlatformFactory interface: createButton(), createInput(), createModal()', type: 'factory' },
        { label: 'Concrete Factory', detail: `Using ${productType}Factory — creates coordinated family`, type: 'factory' },
        ...(showDependencies ? [{ label: 'Shared Design Tokens', detail: 'All products receive same theme/styling context', type: 'injection' as const }] : []),
        { label: 'Create Family', detail: 'All components created from same factory — guaranteed compatible', type: 'creation' },
        { label: 'Coordinated Set', detail: 'Button + Input + Modal all match platform conventions', type: 'output' },
      ]
    default:
      return []
  }
}

export function FactoryViz({ factoryType, productCount, showDependencies }: FactoryVizProps) {
  const [createdProducts, setCreatedProducts] = useState<Product[]>([])
  const [isCreating, setIsCreating] = useState(false)
  const [activeStep, setActiveStep] = useState(-1)
  const [currentSteps, setCurrentSteps] = useState<CreationStep[]>([])
  const [selectedProduct, setSelectedProduct] = useState(0)

  const availableProducts = PRODUCT_TYPES.slice(0, productCount)

  useEffect(() => {
    setCreatedProducts([])
    setActiveStep(-1)
    setIsCreating(false)
    setCurrentSteps([])
    setSelectedProduct(0)
  }, [factoryType, productCount, showDependencies])

  const createProduct = useCallback(() => {
    setIsCreating(true)
    setActiveStep(0)

    const productDef = availableProducts[selectedProduct % availableProducts.length]
    const steps = getCreationSteps(factoryType, productDef.type, showDependencies)
    setCurrentSteps(steps)

    let step = 0
    const interval = setInterval(() => {
      step++
      if (step >= steps.length) {
        clearInterval(interval)
        setIsCreating(false)
        setActiveStep(steps.length - 1)

        const newProduct: Product = {
          id: Date.now(),
          type: productDef.type,
          icon: productDef.icon,
          dependencies: showDependencies ? productDef.deps : [],
          createdAt: Date.now(),
        }
        setCreatedProducts((prev) => [...prev.slice(-7), newProduct])
        setSelectedProduct((prev) => (prev + 1) % availableProducts.length)
      } else {
        setActiveStep(step)
      }
    }, 600)
  }, [factoryType, showDependencies, availableProducts, selectedProduct])

  const getStepColor = (type: string) => {
    switch (type) {
      case 'input': return 'border-blue-500/50 bg-blue-500/10 text-blue-300'
      case 'factory': return 'border-indigo-500/50 bg-indigo-500/10 text-indigo-300'
      case 'creation': return 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300'
      case 'injection': return 'border-amber-500/50 bg-amber-500/10 text-amber-300'
      case 'output': return 'border-green-500/50 bg-green-500/10 text-green-300'
      default: return 'border-muted-foreground/30 bg-muted/10'
    }
  }

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex items-center justify-between">
        <button
          onClick={createProduct}
          disabled={isCreating}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
            isCreating
              ? 'bg-muted text-muted-foreground cursor-not-allowed'
              : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'
          }`}
        >
          {isCreating ? 'Creating...' : 'Create Product'}
        </button>
        <div className="flex gap-3 text-xs">
          <span className="rounded-full bg-indigo-500/10 px-2 py-1 text-indigo-400">
            {factoryType.replace(/-/g, ' ')}
          </span>
          <span className="rounded-full bg-orange-500/10 px-2 py-1 text-orange-400">
            {productCount} types
          </span>
          {showDependencies && (
            <span className="rounded-full bg-amber-500/10 px-2 py-1 text-amber-400">
              DI enabled
            </span>
          )}
        </div>
      </div>

      {/* Main Visualization */}
      <div className="rounded-xl border bg-card/50 p-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            {factoryType === 'simple-factory' && 'Simple Factory — One function, type parameter determines product'}
            {factoryType === 'factory-method' && 'Factory Method — Subclasses decide what to create'}
            {factoryType === 'abstract-factory' && 'Abstract Factory — Create families of related products'}
          </span>
        </div>

        <div className="flex gap-6">
          {/* Factory Input / Registry */}
          <div className="w-40">
            <div className="text-xs font-medium text-muted-foreground mb-2">
              {factoryType === 'abstract-factory' ? 'Product Families' : 'Product Registry'}
            </div>
            {factoryType !== 'abstract-factory' ? (
              <div className="space-y-1.5">
                {availableProducts.map((p, i) => (
                  <motion.div
                    key={p.type}
                    className={`flex items-center gap-2 rounded border px-2 py-1.5 text-[10px] cursor-pointer transition-all ${
                      i === selectedProduct % availableProducts.length
                        ? 'border-primary/50 bg-primary/10 text-primary'
                        : 'border-border/30 text-muted-foreground hover:border-border/60'
                    }`}
                    onClick={() => setSelectedProduct(i)}
                    whileHover={{ scale: 1.02 }}
                  >
                    <span>{p.icon}</span>
                    <span className="font-mono">{p.type}</span>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {Object.entries(PLATFORM_FAMILIES).map(([key, family]) => (
                  <div key={key} className={`rounded border border-${family.color}-500/30 bg-${family.color}-500/5 p-2`}>
                    <div className="flex items-center gap-1 text-[10px] font-medium">
                      <span>{family.icon}</span>
                      <span>{family.name}Factory</span>
                    </div>
                    <div className="mt-1 flex flex-wrap gap-0.5">
                      {family.products.slice(0, productCount).map((p) => (
                        <span key={p} className="text-[8px] text-muted-foreground bg-muted/30 rounded px-1">
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Creation Process */}
          <div className="flex-1">
            <div className="text-xs font-medium text-muted-foreground mb-2">Creation Process</div>
            <div className="space-y-1.5">
              {currentSteps.map((step, i) => {
                const isActive = i === activeStep
                const isCompleted = i < activeStep
                const isPending = i > activeStep

                return (
                  <motion.div
                    key={i}
                    className={`flex items-center gap-2 rounded-lg border p-2 ${getStepColor(step.type)} ${
                      isActive ? 'ring-1 ring-primary/40' : ''
                    } ${isCompleted ? 'opacity-50' : isPending ? 'opacity-20' : ''}`}
                    animate={{ opacity: isActive ? 1 : isCompleted ? 0.5 : 0.2, scale: isActive ? 1.01 : 1 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="flex-1">
                      <div className="text-[10px] font-semibold">{step.label}</div>
                      {(isActive || isCompleted) && (
                        <div className="text-[9px] text-muted-foreground font-mono mt-0.5">{step.detail}</div>
                      )}
                    </div>
                    {isActive && (
                      <motion.div
                        className="h-2 w-2 rounded-full bg-primary flex-shrink-0"
                        animate={{ scale: [1, 1.3, 1] }}
                        transition={{ repeat: Infinity, duration: 0.8 }}
                      />
                    )}
                  </motion.div>
                )
              })}
              {currentSteps.length === 0 && (
                <div className="text-[10px] text-muted-foreground/50 text-center py-8">
                  Click &quot;Create Product&quot; to see the factory in action
                </div>
              )}
            </div>
          </div>

          {/* Created Products */}
          <div className="w-36">
            <div className="text-xs font-medium text-muted-foreground mb-2">
              Created Products ({createdProducts.length})
            </div>
            <div className="space-y-1.5 max-h-[220px] overflow-y-auto">
              <AnimatePresence>
                {createdProducts.map((product) => (
                  <motion.div
                    key={product.id}
                    className="rounded border border-green-500/30 bg-green-500/5 p-2"
                    initial={{ opacity: 0, x: 20, scale: 0.9 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <div className="flex items-center gap-1 text-[10px]">
                      <span>{product.icon}</span>
                      <span className="font-medium text-green-300">{product.type}</span>
                    </div>
                    {showDependencies && product.dependencies.length > 0 && (
                      <div className="mt-1 text-[8px] text-amber-400/70">
                        deps: {product.dependencies.join(', ')}
                      </div>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Factory Comparison (for abstract-factory) */}
        {factoryType === 'abstract-factory' && (
          <div className="mt-4 pt-3 border-t border-border/30">
            <div className="text-xs text-muted-foreground mb-2">Abstract Factory guarantees product family compatibility:</div>
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(PLATFORM_FAMILIES).map(([key, family]) => (
                <div key={key} className="text-center">
                  <div className="text-[9px] font-medium text-foreground/70">{family.icon} {family.name}</div>
                  <div className="text-[8px] text-muted-foreground">All components share platform styling</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Explanation Panel */}
      <FactoryExplanation
        factoryType={factoryType}
        productCount={productCount}
        showDependencies={showDependencies}
        createdCount={createdProducts.length}
        isCreating={isCreating}
      />
    </div>
  )
}

function FactoryExplanation({
  factoryType,
  productCount,
  showDependencies,
  createdCount,
  isCreating,
}: {
  factoryType: string
  productCount: number
  showDependencies: boolean
  createdCount: number
  isCreating: boolean
}) {
  const explanations: Record<string, { title: string; how: string; observation: string; tradeoff: string; realWorld: string }> = {
    'simple-factory': {
      title: 'Simple Factory (Static Factory Method)',
      how: 'A single factory function or class contains all creation logic. It accepts a type parameter (string, enum, or config object) and returns the appropriate product instance. The factory uses a switch/map to resolve the concrete class. Not a formal GoF pattern, but the most common factory variant in practice.',
      observation: 'Watch how the client only calls factory.create(type) — it never uses "new" directly and never imports the concrete class. The registry maps type strings to constructors. Adding a new product type means adding one entry to the registry — no client code changes.',
      tradeoff: 'Centralizes creation logic in one place. Easy to add new types (registry addition). Enables returning cached/pooled instances. But: the factory can become a god class with too many types. Single Responsibility is strained when creation logic differs significantly across product types.',
      realWorld: 'React.createElement(type, props), document.createElement("div"), Knex.js connection factory (knex({ client: "pg" })). Most library "create" functions are simple factories.',
    },
    'factory-method': {
      title: 'Factory Method Pattern (GoF)',
      how: 'Defines an interface for creating an object, but lets subclasses decide which class to instantiate. The Creator class has a method (createProduct()) that subclasses override. The Creator uses the factory method in its template methods — allowing the algorithm to use different products without knowing the concrete type.',
      observation: 'The key insight: the Creator class calls this.createSender() without knowing what it returns. Each Creator subclass overrides this method to return a different product. The Creator\'s template method (send) works with any product — true polymorphism at the creation level.',
      tradeoff: 'Defers creation to subclasses — ideal when the Creator defines a framework/algorithm but leaves product creation to extensions. More flexible than Simple Factory for frameworks. But: requires a class hierarchy (one Creator subclass per product type), which is verbose in JavaScript/TypeScript where functions are preferred.',
      realWorld: 'Express app.listen() creates a Server (the factory method). React class component render() is a factory method — subclasses decide what element to return. Jest test.each() uses a factory method pattern internally.',
    },
    'abstract-factory': {
      title: 'Abstract Factory Pattern (GoF)',
      how: 'Provides an interface for creating families of related objects without specifying their concrete classes. Each concrete factory creates a coordinated set of products that work together. The client codes against the abstract factory interface and receives compatible products regardless of which concrete factory is used.',
      observation: 'Watch how the factory creates not one product but an entire family — Button + Input + Modal all from the same factory. This guarantees compatibility: you cannot accidentally mix a WebButton with an IOSModal. The platform decision is made once (factory selection), not per component.',
      tradeoff: 'Guarantees product family consistency — critical when products must interoperate. Adding a new family (new platform) requires only one new factory class. But: adding a new product type (e.g., DatePicker) requires modifying ALL factory interfaces and implementations — the open/closed principle is violated in that dimension.',
      realWorld: 'Cross-platform UI toolkits (React Native rendering, Flutter platform channels), database driver families (connection + query builder + migration per database), theme systems (light/dark mode component variants).',
    },
  }

  const info = explanations[factoryType] || explanations['simple-factory']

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
      {(isCreating || createdCount > 0) && (
        <div className="mt-4 space-y-2 border-t border-border pt-3">
          <p className="text-xs font-medium uppercase tracking-wider text-primary">Live Insights</p>
          <div className="space-y-1.5 text-xs text-muted-foreground">
            <p>
              Products created: <span className="font-semibold text-foreground">{createdCount}</span>
              {' '} | Registered types: <span className="font-semibold text-foreground">{productCount}</span>
              {showDependencies && ' | DI: enabled (dependencies resolved by factory)'}
            </p>
            <p>
              Product types = {productCount}: {productCount <= 3 ? 'Small registry — a simple switch/map is fine. Factory overhead is justified once you have 3+ types.' : productCount <= 5 ? 'Growing registry — the factory is earning its keep by centralizing creation logic for multiple types.' : 'Large registry — consider self-registration (each type registers itself on import) for better code-splitting and plugin support.'}
            </p>
            {showDependencies && (
              <p className="text-amber-400">
                With DI enabled, the factory becomes a composition root — it assembles each product with its specific dependencies. This is the bridge between Factory and Dependency Injection patterns.
              </p>
            )}
            {factoryType === 'abstract-factory' && (
              <p className="text-purple-400">
                Abstract Factory excels at preventing invalid product combinations. Mixing products from different families is a compile-time error — the type system enforces family coherence.
              </p>
            )}
            {factoryType === 'factory-method' && (
              <p className="text-indigo-400">
                Factory Method is best when you are building a framework: you define the algorithm skeleton but let users extend it by subclassing the Creator and overriding the factory method.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
