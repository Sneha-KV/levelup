'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface RideSharingVizProps {
  gridSystem: string
  driverCount: number
  requestRate: number
  surgeEnabled: boolean
}

export function RideSharingViz({ gridSystem, driverCount, requestRate, surgeEnabled }: RideSharingVizProps) {
  const [matchStep, setMatchStep] = useState(0)
  const surgeActive = surgeEnabled && requestRate > 50

  useEffect(() => {
    const interval = setInterval(() => setMatchStep((s) => (s + 1) % 5), 1000)
    return () => clearInterval(interval)
  }, [])

  const gridCells = Array.from({ length: 9 }, (_, i) => ({
    id: i,
    drivers: Math.max(0, Math.floor(driverCount / 9) + (Math.random() > 0.5 ? 1 : -1)),
    demand: i === 4 && surgeActive ? 'high' : 'normal',
  }))

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-card/50 p-6" style={{ minHeight: 240 }}>
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3 text-center">
          {gridSystem.replace(/-/g, ' ')} | {driverCount} drivers | {requestRate} req/min
          {surgeActive && <span className="ml-2 text-orange-400">SURGE ACTIVE</span>}
        </div>

        {/* 3x3 Grid representing city zones */}
        <div className="grid grid-cols-3 gap-2 max-w-[280px] mx-auto">
          {gridCells.map((cell) => (
            <motion.div
              key={cell.id}
              className={`relative h-20 rounded-lg border flex flex-col items-center justify-center gap-1 ${
                cell.demand === 'high' ? 'border-orange-500/50 bg-orange-500/10' : 'border-border bg-muted/20'
              }`}
              animate={cell.id === 4 && matchStep === 2 ? { scale: [1, 1.05, 1] } : {}}
              transition={{ duration: 0.3 }}
            >
              <div className="flex gap-0.5">
                {Array.from({ length: Math.min(cell.drivers, 4) }).map((_, j) => (
                  <div key={j} className="h-2 w-2 rounded-full bg-green-400" />
                ))}
              </div>
              <span className="text-[10px] text-muted-foreground">{cell.drivers} drivers</span>
              {cell.demand === 'high' && <span className="text-[10px] text-orange-400">2.1x</span>}
            </motion.div>
          ))}
        </div>

        {/* Match flow */}
        <div className="flex justify-center gap-2 mt-4 flex-wrap">
          {['Request', 'Find Cell', 'Search Drivers', 'Match', 'Confirm'].map((step, i) => (
            <motion.div
              key={step}
              className={`text-[10px] px-2 py-1 rounded ${
                matchStep >= i ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'
              }`}
              animate={matchStep === i ? { scale: [1, 1.1, 1] } : {}}
            >
              {step}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Explanation */}
      <div className="space-y-2 rounded-xl border bg-card/50 p-5">
        <h4 className="font-semibold text-sm">Ride Matching Flow</h4>
        <p className="text-sm text-muted-foreground">
          Rider request arrives, system identifies the {gridSystem.replace(/-/g, ' ')} cell, queries spatial index for nearby available drivers,
          ranks by ETA/distance, and dispatches the best match.
          {surgeActive && ' Surge pricing (2.1x) incentivizes more drivers to enter the high-demand zone.'}
        </p>
        <p className="text-xs text-muted-foreground">
          Spatial indexing with {gridSystem} enables O(1) cell lookup instead of scanning all {driverCount} drivers.
        </p>
      </div>
    </div>
  )
}
