'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { roadmaps } from '@/content/roadmaps'
import { Badge } from '@/components/ui/badge'
import { useProgressStore } from '@/stores/progress-store'
import { Check, Circle, Minus } from 'lucide-react'

const levelColors = {
  beginner: 'bg-green-500/10 text-green-400 border-green-500/20',
  intermediate: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  advanced: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
}

const domainColors: Record<string, string> = {
  'system-design': '#3B82F6',
  'dsa': '#10B981',
  'design-patterns': '#8B5CF6',
  'frontend': '#F59E0B',
  'ai-proficiency': '#06B6D4',
}

export function RoadmapView() {
  const [activeDomain, setActiveDomain] = useState(roadmaps[0].domainSlug)
  const [hydrated, setHydrated] = useState(false)
  const { progress } = useProgressStore()
  const activeRoadmap = roadmaps.find((r) => r.domainSlug === activeDomain) || roadmaps[0]

  useEffect(() => { setHydrated(true) }, [])

  function getStepStatus(topicSlug: string): 'completed' | 'in-progress' | 'not-started' {
    if (!hydrated) return 'not-started'
    const p = progress[topicSlug]
    if (!p) return 'not-started'
    if (p.practiceCompleted) return 'completed'
    if (p.learnCompleted || p.visualizeCompleted) return 'in-progress'
    return 'not-started'
  }

  function getDomainCompletion(domainSlug: string): number {
    if (!hydrated) return 0
    const roadmap = roadmaps.find((r) => r.domainSlug === domainSlug)
    if (!roadmap) return 0
    const completed = roadmap.steps.filter((s) => progress[s.topicSlug]?.practiceCompleted).length
    return Math.round((completed / roadmap.steps.length) * 100)
  }

  return (
    <div className="space-y-6">
      {/* Domain Tabs — horizontally scrollable on mobile */}
      <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
        <div className="flex gap-2 rounded-lg border bg-card/50 p-2 min-w-max sm:min-w-0 sm:flex-wrap">
          {roadmaps.map((roadmap) => (
            <button
              key={roadmap.domainSlug}
              onClick={() => setActiveDomain(roadmap.domainSlug)}
              className={`flex items-center gap-1.5 rounded-md px-3 py-2 text-xs sm:text-sm font-medium transition-all whitespace-nowrap ${
                activeDomain === roadmap.domainSlug
                  ? 'bg-accent text-accent-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'
              }`}
            >
              <div
                className="h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full shrink-0"
                style={{ backgroundColor: domainColors[roadmap.domainSlug] }}
              />
              <span className="hidden sm:inline">{roadmap.name}</span>
              <span className="sm:hidden">{roadmap.name.split(/\s+/).slice(0, 2).join(' ')}</span>
              <Badge variant="secondary" className="text-[10px] ml-0.5">
                {hydrated ? `${getDomainCompletion(roadmap.domainSlug)}%` : roadmap.steps.length}
              </Badge>
            </button>
          ))}
        </div>
      </div>

      {/* Active Roadmap */}
      <div>
        <div className="mb-4 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full" style={{ backgroundColor: domainColors[activeRoadmap.domainSlug] }} />
            <h2 className="text-lg sm:text-xl font-bold">{activeRoadmap.name}</h2>
          </div>
          <span className="text-sm text-muted-foreground">{activeRoadmap.description}</span>
        </div>

        {/* Level Legend */}
        <div className="mb-6 flex flex-wrap gap-3 sm:gap-4 text-xs">
          <span className="flex items-center gap-1.5">
            <div className="h-2 w-2 rounded-full bg-green-500" />
            Beginner
          </span>
          <span className="flex items-center gap-1.5">
            <div className="h-2 w-2 rounded-full bg-blue-500" />
            Intermediate
          </span>
          <span className="flex items-center gap-1.5">
            <div className="h-2 w-2 rounded-full bg-purple-500" />
            Advanced
          </span>
        </div>

        {/* Steps */}
        <div className="relative">
          <div className="absolute left-[23px] sm:left-[30px] top-0 bottom-0 w-0.5 bg-border" />

          <div className="space-y-2">
            {activeRoadmap.steps.map((step, i) => {
              const status = getStepStatus(step.topicSlug)
              return (
                <Link
                  key={step.topicSlug}
                  href={`/domains/${activeRoadmap.domainSlug}/${step.topicSlug}`}
                  className="block"
                >
                  <div className={`relative flex items-center gap-3 sm:gap-4 rounded-lg p-2 sm:p-3 transition-colors hover:bg-accent/50 ${status === 'completed' ? 'opacity-75' : ''}`}>
                    <div
                      className={`relative z-10 flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full border-2 text-[10px] sm:text-xs font-bold ${
                        status === 'completed'
                          ? 'border-green-500 bg-green-500/10'
                          : status === 'in-progress'
                          ? 'border-yellow-500 bg-yellow-500/10'
                          : 'bg-background'
                      }`}
                      style={{ borderColor: status === 'not-started' ? domainColors[activeRoadmap.domainSlug] : undefined }}
                    >
                      {status === 'completed' ? (
                        <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-green-500" />
                      ) : status === 'in-progress' ? (
                        <Minus className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-yellow-500" />
                      ) : (
                        i + 1
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-sm sm:text-base font-medium ${status === 'completed' ? 'line-through text-muted-foreground' : ''}`}>{step.name}</span>
                        <Badge variant="outline" className={`text-[10px] ${levelColors[step.level]}`}>
                          {step.level}
                        </Badge>
                        {status === 'completed' && (
                          <Badge className="text-[10px] bg-green-500/10 text-green-400 border-green-500/20">done</Badge>
                        )}
                        {status === 'in-progress' && (
                          <Badge className="text-[10px] bg-yellow-500/10 text-yellow-400 border-yellow-500/20">in progress</Badge>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs sm:text-sm text-muted-foreground line-clamp-1">{step.description}</p>
                    </div>

                    <span className="text-xs text-muted-foreground/50 hidden sm:block">→</span>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
