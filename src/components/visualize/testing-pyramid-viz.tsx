'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

interface TestingPyramidVizProps {
  framework: string
  layer: string
  appComplexity: number
  showExamples: boolean
}

const LAYERS = [
  { id: 'e2e', label: 'E2E Tests', color: 'bg-red-400', confidence: 95, speed: 'slow', cost: 'high' },
  { id: 'visual', label: 'Visual Regression', color: 'bg-purple-400', confidence: 80, speed: 'medium', cost: 'medium' },
  { id: 'integration', label: 'Integration Tests', color: 'bg-yellow-400', confidence: 85, speed: 'medium', cost: 'medium' },
  { id: 'unit', label: 'Unit Tests', color: 'bg-green-400', confidence: 60, speed: 'fast', cost: 'low' },
  { id: 'static', label: 'Static Analysis', color: 'bg-blue-400', confidence: 40, speed: 'instant', cost: 'free' },
]

const CODE_EXAMPLES: Record<string, Record<string, string>> = {
  'react-testing-library': {
    unit: 'test("validates email", () => {\n  expect(isValidEmail("test@example.com")).toBe(true);\n});',
    integration: 'test("submits form", async () => {\n  render(<LoginForm />);\n  await userEvent.type(screen.getByLabelText("Email"), "a@b.com");\n  await userEvent.click(screen.getByRole("button"));\n  expect(screen.getByText("Welcome")).toBeInTheDocument();\n});',
    e2e: 'test("checkout flow", async ({ page }) => {\n  await page.goto("/cart");\n  await page.click("text=Checkout");\n  await expect(page.locator(".confirmation")).toBeVisible();\n});',
  },
  vitest: {
    unit: 'test("calculates total", () => {\n  expect(calculateTotal([10, 20], 0.1)).toBe(33);\n});',
    integration: 'test("cart updates quantity", () => {\n  const cart = createCart();\n  cart.add(item, 2);\n  expect(cart.total).toBe(item.price * 2);\n});',
  },
}

export function TestingPyramidViz({ framework, layer, appComplexity, showExamples }: TestingPyramidVizProps) {
  const [activeLayer, setActiveLayer] = useState(layer)
  const selectedLayer = LAYERS.find(l => l.id === activeLayer) || LAYERS[2]

  const getRecommendedCounts = (complexity: number) => ({
    static: 1,
    unit: complexity * 20,
    integration: complexity * 8,
    visual: complexity * 3,
    e2e: complexity * 2,
  })
  const counts = getRecommendedCounts(appComplexity)

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-card/50 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Testing Trophy</span>
          <span className="text-xs text-muted-foreground">{framework} | complexity {appComplexity}/5</span>
        </div>

        {/* Pyramid */}
        <div className="flex flex-col items-center gap-1">
          {LAYERS.map((l, i) => {
            const width = 30 + (LAYERS.length - i) * 14
            const isActive = l.id === activeLayer
            return (
              <motion.button
                key={l.id}
                onClick={() => setActiveLayer(l.id)}
                className={`rounded ${l.color} text-[10px] font-medium text-white/90 py-1.5 text-center transition-all ${isActive ? 'ring-2 ring-white/30' : 'opacity-70'}`}
                style={{ width: `${width}%` }}
                animate={{ scale: isActive ? 1.03 : 1 }}
              >
                {l.label} ({(counts as Record<string, number>)[l.id]})
              </motion.button>
            )
          })}
        </div>

        {/* Layer details */}
        <div className="border-t border-border/30 pt-3 grid grid-cols-3 gap-3 text-xs text-center">
          <div><span className="text-muted-foreground">Confidence</span><div className="font-medium mt-1">{selectedLayer.confidence}%</div></div>
          <div><span className="text-muted-foreground">Speed</span><div className="font-medium mt-1">{selectedLayer.speed}</div></div>
          <div><span className="text-muted-foreground">Cost</span><div className="font-medium mt-1">{selectedLayer.cost}</div></div>
        </div>

        {/* Code example */}
        {showExamples && CODE_EXAMPLES[framework]?.[activeLayer] && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="border-t border-border/30 pt-3">
            <div className="text-xs text-muted-foreground mb-1">{framework} example</div>
            <pre className="rounded bg-background/50 p-2 font-mono text-[10px] text-foreground/70 whitespace-pre-wrap overflow-x-auto">
              {CODE_EXAMPLES[framework][activeLayer]}
            </pre>
          </motion.div>
        )}
      </div>

      <div className="rounded-xl border bg-card/50 p-5 space-y-2">
        <h4 className="font-semibold text-sm">Testing Strategy</h4>
        <p className="text-sm text-foreground/80">
          The testing trophy (not pyramid) emphasizes integration tests as the sweet spot: they test real user workflows with good confidence while remaining faster than E2E. Static analysis catches bugs for free. Unit tests verify isolated logic. E2E tests are slow but verify critical paths end-to-end.
        </p>
      </div>
    </div>
  )
}
