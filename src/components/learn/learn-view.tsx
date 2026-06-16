'use client'

import { useState } from 'react'
import { Topic } from '@/types/domain'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Check, ChevronRight, ChevronLeft } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface LearnViewProps {
  topic: Topic
  completed: boolean
  onComplete: () => void
}

export function LearnView({ topic, completed, onComplete }: LearnViewProps) {
  const [currentSection, setCurrentSection] = useState(0)
  const sections = topic.learn.sections
  const section = sections[currentSection]
  const isLastSection = currentSection === sections.length - 1

  return (
    <div className="space-y-6">
      {/* Progress indicator */}
      <div className="flex items-center gap-2">
        {sections.map((s, i) => (
          <button
            key={s.id}
            onClick={() => setCurrentSection(i)}
            className={`flex h-2 flex-1 rounded-full transition-colors ${
              i <= currentSection ? 'bg-primary' : 'bg-muted'
            }`}
          />
        ))}
      </div>

      {/* Section Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={section.id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
        >
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{section.title}</CardTitle>
                <Badge variant="secondary">
                  {currentSection + 1} / {sections.length}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <SectionContent section={section} />
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={() => setCurrentSection((s) => Math.max(0, s - 1))}
          disabled={currentSection === 0}
        >
          <ChevronLeft className="mr-2 h-4 w-4" />
          Previous
        </Button>

        {isLastSection ? (
          <Button onClick={onComplete} disabled={completed}>
            {completed ? (
              <>
                <Check className="mr-2 h-4 w-4" />
                Completed
              </>
            ) : (
              <>
                Mark as Complete
                <ChevronRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        ) : (
          <Button onClick={() => setCurrentSection((s) => s + 1)}>
            Next
            <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  )
}

function SectionContent({ section }: { section: Topic['learn']['sections'][0] }) {
  const content = section.content as Record<string, unknown>

  if (section.type === 'text') {
    return <TextSection content={content} />
  }

  if (section.type === 'interactive-comparison') {
    return <ComparisonSection content={content} />
  }

  return <TextSection content={content} />
}

function TextSection({ content }: { content: Record<string, unknown> }) {
  const body = content.body as string | undefined
  const keyPoints = content.keyPoints as string[] | undefined
  const realWorld = content.realWorld as string | undefined
  const comparison = content.comparison as Record<string, { name: string; description: string; pros?: string[]; cons?: string[]; examples?: string[] }> | undefined
  const problems = content.problems as Array<{ name: string; description: string; solution: string }> | undefined
  const policies = content.policies as Array<{ name: string; description: string; useCase: string }> | undefined
  const patterns = content.patterns as Array<{ name: string; description: string; tradeoff: string }> | undefined

  return (
    <div className="space-y-4">
      {body && <p className="text-base leading-relaxed">{body}</p>}

      {keyPoints && (
        <ul className="space-y-2 pl-1">
          {keyPoints.map((point, i) => (
            <li key={i} className="flex items-start gap-3">
              <div className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />
              <span className="text-sm text-muted-foreground">{point}</span>
            </li>
          ))}
        </ul>
      )}

      {comparison && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {Object.entries(comparison).map(([key, value]) => (
            <Card key={key} className="bg-muted/30">
              <CardContent className="pt-4">
                <h4 className="font-semibold">{value.name}</h4>
                <p className="mt-1 text-sm text-muted-foreground">{value.description}</p>
                {value.pros && (
                  <div className="mt-3">
                    <p className="text-xs font-medium text-green-500">Pros</p>
                    <ul className="mt-1 space-y-1">
                      {value.pros.map((p, i) => (
                        <li key={i} className="text-xs text-muted-foreground">+ {p}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {value.cons && (
                  <div className="mt-2">
                    <p className="text-xs font-medium text-red-500">Cons</p>
                    <ul className="mt-1 space-y-1">
                      {value.cons.map((c, i) => (
                        <li key={i} className="text-xs text-muted-foreground">- {c}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {value.examples && (
                  <div className="mt-2">
                    <p className="text-xs font-medium text-blue-500">Examples</p>
                    <p className="mt-1 text-xs text-muted-foreground">{value.examples.join(', ')}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {problems && (
        <div className="space-y-3">
          {problems.map((problem, i) => (
            <Card key={i} className="bg-muted/30">
              <CardContent className="pt-4">
                <h4 className="font-semibold text-red-400">{problem.name}</h4>
                <p className="mt-1 text-sm text-muted-foreground">{problem.description}</p>
                <Separator className="my-2" />
                <p className="text-sm"><span className="font-medium text-green-400">Solution:</span> {problem.solution}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {policies && (
        <div className="space-y-2">
          {policies.map((policy, i) => (
            <div key={i} className="flex items-start gap-3 rounded-lg border p-3">
              <Badge variant="outline" className="mt-0.5 shrink-0">{policy.name}</Badge>
              <div>
                <p className="text-sm">{policy.description}</p>
                <p className="mt-1 text-xs text-muted-foreground">Use case: {policy.useCase}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {patterns && (
        <div className="space-y-2">
          {patterns.map((pattern, i) => (
            <div key={i} className="rounded-lg border p-3">
              <h4 className="font-medium">{pattern.name}</h4>
              <p className="mt-1 text-sm text-muted-foreground">{pattern.description}</p>
              <p className="mt-1 text-xs text-yellow-500">Trade-off: {pattern.tradeoff}</p>
            </div>
          ))}
        </div>
      )}

      {realWorld && (
        <div className="rounded-lg border border-blue-500/20 bg-blue-500/5 p-4">
          <p className="text-sm font-medium text-blue-400">Real World</p>
          <p className="mt-1 text-sm text-muted-foreground">{realWorld}</p>
        </div>
      )}
    </div>
  )
}

function ComparisonSection({ content }: { content: Record<string, unknown> }) {
  const strategies = content.strategies as Array<{
    name: string
    description: string
    pros: string[]
    cons: string[]
    bestFor: string
  }>

  if (!strategies) return null

  return (
    <div className="space-y-4">
      {strategies.map((strategy, i) => (
        <Card key={i} className="bg-muted/30">
          <CardContent className="pt-4">
            <h4 className="text-base font-semibold">{strategy.name}</h4>
            <p className="mt-1 text-sm text-muted-foreground">{strategy.description}</p>
            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
              <div>
                <p className="text-xs font-medium text-green-500">Pros</p>
                <ul className="mt-1 space-y-1">
                  {strategy.pros.map((p, j) => (
                    <li key={j} className="text-xs text-muted-foreground">+ {p}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs font-medium text-red-500">Cons</p>
                <ul className="mt-1 space-y-1">
                  {strategy.cons.map((c, j) => (
                    <li key={j} className="text-xs text-muted-foreground">- {c}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="mt-3 rounded bg-primary/10 px-3 py-2">
              <p className="text-xs"><span className="font-medium">Best for:</span> {strategy.bestFor}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
