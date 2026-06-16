'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface StrategyVizProps {
  strategyType: string
  itemCount: number
  showComparison: boolean
}

interface CartItem {
  id: number
  name: string
  price: number
  quantity: number
}

interface StrategyResult {
  strategyName: string
  originalTotal: number
  discount: number
  finalPrice: number
  steps: string[]
  color: string
}

const ITEM_NAMES = ['Widget', 'Gadget', 'Module', 'Sensor', 'Cable', 'Adapter', 'Board', 'Chip', 'Screen', 'Battery', 'Motor', 'Lens', 'Frame', 'Coil', 'Switch', 'Relay', 'Fuse', 'Cap', 'Diode', 'Plug']

function generateCart(itemCount: number): CartItem[] {
  return Array.from({ length: itemCount }, (_, i) => ({
    id: i,
    name: ITEM_NAMES[i % ITEM_NAMES.length],
    price: Math.round((10 + Math.random() * 90) * 100) / 100,
    quantity: 1 + Math.floor(Math.random() * 3),
  }))
}

function calculateStrategy(strategyType: string, cart: CartItem[]): StrategyResult {
  const originalTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)

  switch (strategyType) {
    case 'flat-rate': {
      const discount = 10
      return {
        strategyName: 'Flat Rate Discount',
        originalTotal,
        discount,
        finalPrice: Math.max(0, originalTotal - discount),
        steps: [
          `Calculate subtotal: $${originalTotal.toFixed(2)}`,
          `Apply flat discount: -$${discount.toFixed(2)}`,
          `Final price: $${Math.max(0, originalTotal - discount).toFixed(2)}`,
        ],
        color: 'blue',
      }
    }
    case 'percentage-discount': {
      const percent = 15
      const discount = originalTotal * (percent / 100)
      return {
        strategyName: 'Percentage Discount (15%)',
        originalTotal,
        discount,
        finalPrice: originalTotal - discount,
        steps: [
          `Calculate subtotal: $${originalTotal.toFixed(2)}`,
          `Calculate ${percent}% discount: $${discount.toFixed(2)}`,
          `Final price: $${(originalTotal - discount).toFixed(2)}`,
        ],
        color: 'purple',
      }
    }
    case 'tiered-pricing': {
      let discountPercent = 0
      if (originalTotal >= 500) discountPercent = 25
      else if (originalTotal >= 200) discountPercent = 15
      else if (originalTotal >= 100) discountPercent = 10
      else discountPercent = 5
      const discount = originalTotal * (discountPercent / 100)
      return {
        strategyName: `Tiered Pricing (${discountPercent}% tier)`,
        originalTotal,
        discount,
        finalPrice: originalTotal - discount,
        steps: [
          `Calculate subtotal: $${originalTotal.toFixed(2)}`,
          `Determine tier: $${originalTotal.toFixed(2)} → ${discountPercent}% tier`,
          originalTotal >= 500 ? '  Tier: $500+ = 25% off' : originalTotal >= 200 ? '  Tier: $200+ = 15% off' : originalTotal >= 100 ? '  Tier: $100+ = 10% off' : '  Tier: <$100 = 5% off',
          `Apply tier discount: -$${discount.toFixed(2)}`,
          `Final price: $${(originalTotal - discount).toFixed(2)}`,
        ],
        color: 'emerald',
      }
    }
    case 'dynamic-pricing': {
      const itemCountFactor = cart.length > 10 ? 0.8 : cart.length > 5 ? 0.9 : 1.0
      const timeFactor = 0.95 // simulated "demand" factor
      const adjustedTotal = originalTotal * itemCountFactor * timeFactor
      const discount = originalTotal - adjustedTotal
      return {
        strategyName: 'Dynamic Pricing (demand-based)',
        originalTotal,
        discount,
        finalPrice: adjustedTotal,
        steps: [
          `Calculate subtotal: $${originalTotal.toFixed(2)}`,
          `Volume factor (${cart.length} items): x${itemCountFactor}`,
          `Demand factor (low demand): x${timeFactor}`,
          `Combined multiplier: x${(itemCountFactor * timeFactor).toFixed(3)}`,
          `Final price: $${adjustedTotal.toFixed(2)} (saved $${discount.toFixed(2)})`,
        ],
        color: 'orange',
      }
    }
    default:
      return { strategyName: 'Unknown', originalTotal, discount: 0, finalPrice: originalTotal, steps: [], color: 'gray' }
  }
}

const STRATEGY_TYPES = ['flat-rate', 'percentage-discount', 'tiered-pricing', 'dynamic-pricing']

export function StrategyViz({ strategyType, itemCount, showComparison }: StrategyVizProps) {
  const [cart, setCart] = useState<CartItem[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [activeStep, setActiveStep] = useState(-1)
  const [showResult, setShowResult] = useState(false)
  const [currentResult, setCurrentResult] = useState<StrategyResult | null>(null)
  const [comparisonResults, setComparisonResults] = useState<StrategyResult[]>([])

  useEffect(() => {
    setCart(generateCart(itemCount))
    setActiveStep(-1)
    setShowResult(false)
    setIsProcessing(false)
    setCurrentResult(null)
    setComparisonResults([])
  }, [itemCount, strategyType])

  const runStrategy = useCallback(() => {
    const newCart = generateCart(itemCount)
    setCart(newCart)
    setIsProcessing(true)
    setActiveStep(0)
    setShowResult(false)

    if (showComparison) {
      const results = STRATEGY_TYPES.map((st) => calculateStrategy(st, newCart))
      setComparisonResults(results)

      let step = 0
      const maxSteps = Math.max(...results.map((r) => r.steps.length))
      const interval = setInterval(() => {
        step++
        if (step >= maxSteps) {
          clearInterval(interval)
          setShowResult(true)
          setIsProcessing(false)
          setActiveStep(maxSteps - 1)
        } else {
          setActiveStep(step)
        }
      }, 600)
    } else {
      const result = calculateStrategy(strategyType, newCart)
      setCurrentResult(result)

      let step = 0
      const interval = setInterval(() => {
        step++
        if (step >= result.steps.length) {
          clearInterval(interval)
          setShowResult(true)
          setIsProcessing(false)
          setActiveStep(result.steps.length - 1)
        } else {
          setActiveStep(step)
        }
      }, 700)
    }
  }, [itemCount, strategyType, showComparison])

  const getStrategyColorClass = (color: string) => {
    const map: Record<string, string> = {
      blue: 'border-blue-500/40 bg-blue-500/10 text-blue-300',
      purple: 'border-purple-500/40 bg-purple-500/10 text-purple-300',
      emerald: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
      orange: 'border-orange-500/40 bg-orange-500/10 text-orange-300',
    }
    return map[color] || map.blue
  }

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex items-center justify-between">
        <button
          onClick={runStrategy}
          disabled={isProcessing}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
            isProcessing
              ? 'bg-muted text-muted-foreground cursor-not-allowed'
              : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'
          }`}
        >
          {isProcessing ? 'Processing...' : showResult ? 'Run Again' : 'Calculate Price'}
        </button>
        <div className="flex gap-3 text-xs">
          <span className="rounded-full bg-indigo-500/10 px-2 py-1 text-indigo-400">
            {strategyType.replace(/-/g, ' ')}
          </span>
          <span className="rounded-full bg-orange-500/10 px-2 py-1 text-orange-400">
            {itemCount} items
          </span>
          {showComparison && (
            <span className="rounded-full bg-purple-500/10 px-2 py-1 text-purple-400">
              Comparing all
            </span>
          )}
        </div>
      </div>

      {/* Main Visualization */}
      <div className="rounded-xl border bg-card/50 p-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Strategy Pattern — {showComparison ? 'Side-by-Side Comparison' : 'Single Strategy Execution'}
          </span>
        </div>

        {/* Strategy Interface Diagram */}
        <div className="mb-4 p-3 rounded-lg border border-border/30 bg-muted/20">
          <div className="text-[10px] font-mono text-muted-foreground mb-1">{'interface PricingStrategy {'}</div>
          <div className="text-[10px] font-mono text-primary pl-4">{'calculate(cart: Cart): PriceResult'}</div>
          <div className="text-[10px] font-mono text-muted-foreground">{'}'}</div>
        </div>

        {/* Cart Input */}
        <div className="mb-4">
          <div className="text-xs font-medium text-muted-foreground mb-2">Input Cart ({cart.length} items, ${cart.reduce((s, i) => s + i.price * i.quantity, 0).toFixed(2)} subtotal)</div>
          <div className="flex flex-wrap gap-1.5">
            {cart.slice(0, 10).map((item) => (
              <motion.div
                key={item.id}
                className="rounded border border-border/50 bg-muted/30 px-2 py-0.5 text-[9px]"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: item.id * 0.05 }}
              >
                {item.name} x{item.quantity} (${(item.price * item.quantity).toFixed(2)})
              </motion.div>
            ))}
            {cart.length > 10 && (
              <span className="text-[9px] text-muted-foreground self-center">+{cart.length - 10} more</span>
            )}
          </div>
        </div>

        {/* Strategy Processing */}
        {!showComparison && currentResult && (
          <div className="space-y-2">
            <div className={`rounded-lg border p-3 ${getStrategyColorClass(currentResult.color)}`}>
              <div className="text-xs font-semibold mb-2">{currentResult.strategyName}</div>
              <div className="space-y-1">
                {currentResult.steps.map((step, i) => (
                  <motion.div
                    key={i}
                    className={`text-[10px] px-2 py-0.5 rounded ${
                      i <= activeStep ? 'text-foreground bg-background/30' : 'text-muted-foreground/40'
                    }`}
                    animate={i === activeStep ? { x: [0, 3, 0] } : {}}
                    transition={{ duration: 0.3 }}
                  >
                    {step}
                  </motion.div>
                ))}
              </div>
            </div>
            {showResult && (
              <motion.div
                className="flex items-center justify-between p-3 rounded-lg border border-green-500/30 bg-green-500/5"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <span className="text-xs text-green-400 font-medium">Final Price</span>
                <span className="text-lg font-bold text-green-300">${currentResult.finalPrice.toFixed(2)}</span>
                <span className="text-xs text-muted-foreground">Saved: ${currentResult.discount.toFixed(2)}</span>
              </motion.div>
            )}
          </div>
        )}

        {/* Comparison Mode */}
        {showComparison && comparisonResults.length > 0 && (
          <div className="grid grid-cols-2 gap-3">
            {comparisonResults.map((result) => (
              <motion.div
                key={result.strategyName}
                className={`rounded-lg border p-3 ${getStrategyColorClass(result.color)}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <div className="text-[10px] font-semibold mb-2 truncate">{result.strategyName}</div>
                <div className="space-y-0.5">
                  {result.steps.map((step, i) => (
                    <motion.div
                      key={i}
                      className={`text-[9px] ${i <= activeStep ? 'text-foreground/80' : 'text-muted-foreground/30'}`}
                      animate={i === activeStep ? { opacity: [0.5, 1] } : {}}
                    >
                      {step}
                    </motion.div>
                  ))}
                </div>
                {showResult && (
                  <motion.div
                    className="mt-2 pt-2 border-t border-border/30"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <div className="flex justify-between text-[10px]">
                      <span className="text-muted-foreground">Final:</span>
                      <span className="font-bold">${result.finalPrice.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-[9px]">
                      <span className="text-muted-foreground">Saved:</span>
                      <span className="text-green-400">${result.discount.toFixed(2)}</span>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        )}

        {/* Runtime Swap Indicator */}
        {showResult && !showComparison && (
          <div className="mt-3 pt-3 border-t border-border/30">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>Runtime swap:</span>
              <div className="flex items-center gap-1">
                {STRATEGY_TYPES.map((st) => (
                  <div
                    key={st}
                    className={`rounded px-1.5 py-0.5 text-[9px] border ${
                      st === strategyType
                        ? 'border-primary/50 bg-primary/10 text-primary font-medium'
                        : 'border-muted-foreground/20 text-muted-foreground/50'
                    }`}
                  >
                    {st.split('-')[0]}
                  </div>
                ))}
              </div>
              <span className="text-[9px] ml-auto">Change strategy via control above — no code change needed</span>
            </div>
          </div>
        )}
      </div>

      {/* Explanation Panel */}
      <StrategyExplanation
        strategyType={strategyType}
        showComparison={showComparison}
        itemCount={itemCount}
        currentResult={currentResult}
        comparisonResults={comparisonResults}
        showResult={showResult}
        isProcessing={isProcessing}
      />
    </div>
  )
}

function StrategyExplanation({
  strategyType,
  showComparison,
  itemCount,
  currentResult,
  comparisonResults,
  showResult,
  isProcessing,
}: {
  strategyType: string
  showComparison: boolean
  itemCount: number
  currentResult: StrategyResult | null
  comparisonResults: StrategyResult[]
  showResult: boolean
  isProcessing: boolean
}) {
  const explanations: Record<string, { title: string; how: string; observation: string; tradeoff: string; realWorld: string }> = {
    'flat-rate': {
      title: 'Flat Rate Strategy',
      how: 'The simplest strategy implementation: subtract a fixed amount from the total. The strategy interface (calculate) remains the same, but the algorithm is trivial — demonstrating that strategies need not be complex to be useful. The context (cart) delegates pricing entirely to the strategy object.',
      observation: 'Notice how the same cart input produces the same result regardless of quantity or composition. The flat discount does not adapt to the input — it is purely static. This makes it predictable but potentially unfair for small carts (a $10 discount on a $12 order is 83% off).',
      tradeoff: 'Maximum simplicity — easy to understand, explain to customers, and implement. No edge cases or complex calculations. But: not responsive to cart value (same $10 off whether you spend $15 or $1500), can result in negative prices without a floor check, and provides no incentive to buy more.',
      realWorld: 'Coupon codes ("$10 off your order"), flat shipping fee waivers, simple promotional discounts. Often the first strategy implemented before evolving to more sophisticated algorithms.',
    },
    'percentage-discount': {
      title: 'Percentage Discount Strategy',
      how: 'Calculates a discount proportional to the cart total. The strategy multiplies the total by (1 - percent/100). More expensive carts get a larger absolute discount, creating a natural incentive to spend more. The percentage is configurable — making this a parameterized strategy.',
      observation: 'The discount scales linearly with cart value. A 15% discount on $100 saves $15; on $500 it saves $75. Same algorithm, same code — the strategy adapts to the input naturally. This is why percentage discounts are the most common pricing strategy.',
      tradeoff: 'Scales fairly with order value. Easy to understand and communicate. But: can result in very large discounts on expensive carts (need a cap), does not incentivize reaching specific thresholds, and high-value items disproportionately benefit. Consider combining with a max discount cap strategy.',
      realWorld: 'Seasonal sales ("15% off everything"), employee discounts, loyalty program rewards. Stripe applies percentage-based processing fees (2.9% + $0.30) — a strategy applied to every transaction.',
    },
    'tiered-pricing': {
      title: 'Tiered Pricing Strategy',
      how: 'The discount percentage increases at defined spending thresholds. The strategy first determines which tier the cart falls into, then applies that tier\'s discount. This creates a step function — customers are incentivized to reach the next tier for a bigger discount. The tiers are typically configurable.',
      observation: 'Watch how the tier determination adds a decision step that other strategies lack. The algorithm branches based on the cart total. A cart at $199 gets 10% off, but at $200 it jumps to 15% — creating cliff effects that savvy customers exploit by adding a cheap item to cross the threshold.',
      tradeoff: 'Strong purchase incentive (spend more to unlock better discounts). Clear value proposition for customers. But: cliff effects (feels unfair at $199 vs $200), can be gamed by adding/removing items, and the tier boundaries need careful calibration to avoid profit loss at breakpoints.',
      realWorld: 'Volume discounts in B2B (1-99 units: full price, 100-999: 10% off, 1000+: 25% off). SaaS pricing tiers (free/pro/enterprise). AWS pricing where per-unit cost decreases with volume.',
    },
    'dynamic-pricing': {
      title: 'Dynamic Pricing Strategy',
      how: 'Considers multiple real-time factors: cart volume, demand signals, time of day, inventory levels, and customer segment. The final price is the base price multiplied by several factors. Each factor is itself a mini-strategy that can be swapped independently — strategies within a strategy.',
      observation: 'Multiple factors compose to determine the final price. Unlike static strategies, the same cart on Monday vs Friday might get different prices. This makes the system less predictable but more responsive to business conditions.',
      tradeoff: 'Maximum revenue optimization — adjust prices based on willingness-to-pay signals. But: customer trust issues (perceived as unfair), difficult to explain/debug, requires real-time data infrastructure, and can violate price discrimination laws in some jurisdictions. Requires A/B testing to calibrate factors.',
      realWorld: 'Uber surge pricing, airline tickets, Amazon product pricing (changes 2.5M times/day), hotel rooms. The factors are often ML models — each a replaceable strategy in itself.',
    },
  }

  const info = explanations[strategyType] || explanations['flat-rate']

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
      {(showResult || isProcessing) && (
        <div className="mt-4 space-y-2 border-t border-border pt-3">
          <p className="text-xs font-medium uppercase tracking-wider text-primary">Live Insights</p>
          <div className="space-y-1.5 text-xs text-muted-foreground">
            {showResult && showComparison && comparisonResults.length > 0 && (
              <p>
                Best deal: <span className="font-semibold text-green-400">
                  {comparisonResults.reduce((best, r) => r.discount > best.discount ? r : best).strategyName}
                </span>
                {' '} (saves ${comparisonResults.reduce((best, r) => r.discount > best.discount ? r : best).discount.toFixed(2)})
                {' '} | Worst: <span className="font-semibold text-red-400">
                  {comparisonResults.reduce((worst, r) => r.discount < worst.discount ? r : worst).strategyName}
                </span>
              </p>
            )}
            {showResult && currentResult && !showComparison && (
              <p>
                Discount rate: <span className="font-semibold text-foreground">{((currentResult.discount / currentResult.originalTotal) * 100).toFixed(1)}%</span>
                {' '} | Strategy selected at runtime — the context class remains unchanged
              </p>
            )}
            <p>
              Cart items = {itemCount}: {itemCount <= 5 ? 'Small cart — flat discounts dominate because percentage savings are minimal.' : itemCount <= 12 ? 'Medium cart — tiered and dynamic pricing become more impactful as the total grows.' : 'Large cart — dynamic pricing with volume factors provides the best value. Tiered pricing hits higher tiers.'}
            </p>
            <p className="text-indigo-400">
              Strategy pattern key insight: the calling code (context) never changes when you add a new strategy. You add a new class/function implementing the interface — Open/Closed Principle in action.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
