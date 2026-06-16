'use client'

import { useState } from 'react'
import { Topic } from '@/types/domain'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Check } from 'lucide-react'
import { vizRegistry } from './viz-registry'

interface VisualizeViewProps {
  topic: Topic
  completed: boolean
  onComplete: () => void
}

export function VisualizeView({ topic, completed, onComplete }: VisualizeViewProps) {
  const { visualize } = topic
  const [activeScenario, setActiveScenario] = useState(0)
  const [controlValues, setControlValues] = useState<Record<string, string | number | boolean>>(() => {
    const defaults: Record<string, string | number | boolean> = {}
    visualize.controls.forEach((c) => {
      if (c.defaultValue !== undefined) {
        defaults[c.id] = c.defaultValue
      }
    })
    return defaults
  })

  const VizComponent = vizRegistry[visualize.type]

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Interactive Sandbox</CardTitle>
          <p className="text-sm text-muted-foreground">{visualize.description}</p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Controls */}
          <div className="flex flex-wrap gap-4">
            {visualize.controls.map((control) => (
              <div key={control.id} className="flex flex-col gap-1.5 min-w-[140px] flex-1">
                <label className="text-xs font-medium text-muted-foreground">{control.label}</label>
                {control.type === 'select' && (
                  <select
                    className="h-9 rounded-md border border-border bg-background px-3 text-sm"
                    value={controlValues[control.id] as string}
                    onChange={(e) => setControlValues((v) => ({ ...v, [control.id]: e.target.value }))}
                  >
                    {control.options?.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt.replace(/-/g, ' ')}
                      </option>
                    ))}
                  </select>
                )}
                {control.type === 'slider' && (
                  <div className="flex items-center gap-2 h-9">
                    <input
                      type="range"
                      min={control.min}
                      max={control.max}
                      value={controlValues[control.id] as number}
                      onChange={(e) => setControlValues((v) => ({ ...v, [control.id]: Number(e.target.value) }))}
                      className="flex-1"
                    />
                    <span className="min-w-[2.5rem] text-right text-sm font-mono text-foreground">
                      {controlValues[control.id]}
                    </span>
                  </div>
                )}
                {control.type === 'toggle' && (
                  <div className="flex items-center h-9">
                    <button
                      onClick={() => setControlValues((v) => ({ ...v, [control.id]: !v[control.id] }))}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        controlValues[control.id] ? 'bg-primary' : 'bg-muted'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          controlValues[control.id] ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Visualization Area - lazy loaded from registry */}
          {VizComponent ? (
            <VizComponent {...controlValues} />
          ) : (
            <div className="flex h-64 items-center justify-center rounded-lg border border-dashed bg-muted/20">
              <p className="text-sm text-muted-foreground">
                Visualization for <strong>{visualize.type}</strong> coming soon
              </p>
            </div>
          )}

          {/* Scenarios */}
          <div>
            <h4 className="mb-3 text-sm font-medium">Try these scenarios:</h4>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {visualize.scenarios.map((scenario, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setActiveScenario(i)
                    const config = scenario.config as Record<string, string | number | boolean>
                    setControlValues((v) => ({ ...v, ...config }))
                  }}
                  className={`rounded-lg border p-3 text-left transition-colors ${
                    activeScenario === i ? 'border-primary bg-primary/5' : 'hover:border-primary/50'
                  }`}
                >
                  <p className="text-sm font-medium">{scenario.name}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{scenario.description}</p>
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Complete Button */}
      <div className="flex justify-end">
        <Button onClick={onComplete} disabled={completed}>
          {completed ? (
            <>
              <Check className="mr-2 h-4 w-4" />
              Completed
            </>
          ) : (
            'Mark as Explored →'
          )}
        </Button>
      </div>
    </div>
  )
}
