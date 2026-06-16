'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface VirtualizationVizProps {
  totalItems: number
  itemHeightMode: string
  overscan: number
  showDomCount: boolean
}

export function VirtualizationViz({ totalItems, itemHeightMode, overscan, showDomCount }: VirtualizationVizProps) {
  const [scrollPos, setScrollPos] = useState(0)
  const visibleCount = 10
  const domCount = visibleCount + overscan * 2
  const startIdx = Math.max(0, scrollPos - overscan)
  const endIdx = Math.min(totalItems, scrollPos + visibleCount + overscan)

  useEffect(() => {
    const interval = setInterval(() => {
      setScrollPos((s) => (s + 3) % (totalItems - visibleCount))
    }, 800)
    return () => clearInterval(interval)
  }, [totalItems])

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-card/50 p-6" style={{ minHeight: 220 }}>
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3 text-center">
          {totalItems.toLocaleString()} items | {itemHeightMode} height | overscan: {overscan}
        </div>

        <div className="flex gap-6 items-start max-w-md mx-auto">
          {/* Full list representation */}
          <div className="flex flex-col items-center gap-1">
            <span className="text-[10px] text-muted-foreground mb-1">Full List</span>
            <div className="relative w-8 h-40 rounded border border-border bg-muted/20">
              {/* Visible window indicator */}
              <motion.div
                className="absolute left-0 right-0 bg-primary/30 border border-primary/50 rounded-sm"
                style={{ height: `${(visibleCount / totalItems) * 100}%`, minHeight: 8 }}
                animate={{ top: `${(scrollPos / totalItems) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
            <span className="text-[10px] text-muted-foreground">{totalItems} items</span>
          </div>

          {/* Virtualized viewport */}
          <div className="flex-1">
            <span className="text-[10px] text-muted-foreground mb-1 block text-center">Rendered DOM</span>
            <div className="relative h-40 rounded border border-primary/30 bg-card overflow-hidden">
              {Array.from({ length: Math.min(domCount, endIdx - startIdx) }, (_, i) => {
                const itemIdx = startIdx + i
                const isOverscan = itemIdx < scrollPos || itemIdx >= scrollPos + visibleCount
                const height = itemHeightMode === 'variable' ? 20 + (itemIdx % 3) * 8 : 24
                return (
                  <motion.div
                    key={i}
                    className={`mx-1 my-0.5 rounded text-[9px] flex items-center px-1 ${
                      isOverscan ? 'bg-muted/40 text-muted-foreground' : 'bg-primary/20 text-primary'
                    }`}
                    style={{ height: `${(height / 260) * 100}%`, minHeight: 10 }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    {!isOverscan && `Item ${itemIdx}`}
                  </motion.div>
                )
              })}
            </div>
          </div>

          {/* Stats */}
          {showDomCount && (
            <div className="flex flex-col gap-2 text-center">
              <div className="rounded border p-2">
                <div className="text-lg font-bold text-primary">{domCount}</div>
                <div className="text-[10px] text-muted-foreground">DOM nodes</div>
              </div>
              <div className="rounded border p-2">
                <div className="text-lg font-bold text-green-400">{Math.round((1 - domCount / totalItems) * 100)}%</div>
                <div className="text-[10px] text-muted-foreground">reduced</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Explanation */}
      <div className="space-y-2 rounded-xl border bg-card/50 p-5">
        <h4 className="font-semibold text-sm">Virtualization</h4>
        <p className="text-sm text-muted-foreground">
          Only {domCount} DOM nodes rendered instead of {totalItems.toLocaleString()}. The viewport scrolls through content
          while elements outside the visible range (plus {overscan} overscan buffer) are unmounted.
        </p>
        <p className="text-xs text-muted-foreground">
          {itemHeightMode === 'variable' && 'Variable heights require measuring items and maintaining a position cache.'}
          {itemHeightMode === 'fixed' && 'Fixed heights allow O(1) position calculation without measurement.'}
          {itemHeightMode === 'dynamic' && 'Dynamic heights (images loading) need resize observers and continuous recalculation.'}
          {overscan === 0 && ' Zero overscan causes visible flickering during fast scrolls.'}
        </p>
      </div>
    </div>
  )
}
