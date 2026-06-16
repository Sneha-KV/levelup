'use client'

import { useState } from 'react'
import { Topic } from '@/types/domain'
import { useProgressStore } from '@/stores/progress-store'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Check, Eye, EyeOff, Star } from 'lucide-react'
import { DesignCanvas } from '@/components/canvas/design-canvas'

export function PracticeView({ topic }: { topic: Topic }) {
  const { progress, submitSelfRating } = useProgressStore()
  const topicProgress = progress[topic.slug]
  const exercise = topic.practice.exercises[0]
  const [revealedHints, setRevealedHints] = useState(0)
  const [showRating, setShowRating] = useState(false)
  const [selectedRating, setSelectedRating] = useState<number | null>(null)
  const [checkedReqs, setCheckedReqs] = useState<Record<number, boolean>>({})

  if (!exercise) {
    return (
      <Card className="border-dashed">
        <CardContent className="py-12 text-center">
          <p className="text-muted-foreground">No exercises available yet.</p>
        </CardContent>
      </Card>
    )
  }

  const isCompleted = topicProgress?.practiceCompleted ?? false

  return (
    <div className="space-y-6">
      {/* Exercise Prompt */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Practice Exercise</CardTitle>
            <Badge variant="outline">{exercise.difficulty}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-base leading-relaxed">{exercise.prompt}</p>

          <Separator />

          {/* Requirements */}
          <div>
            <h4 className="text-sm font-medium">Requirements</h4>
            <ul className="mt-2 space-y-2">
              {exercise.requirements.map((req, i) => (
                <li
                  key={i}
                  className="flex cursor-pointer items-start gap-2 text-sm"
                  onClick={() => setCheckedReqs((prev) => ({ ...prev, [i]: !prev[i] }))}
                >
                  <div className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                    checkedReqs[i]
                      ? 'border-green-500 bg-green-500/20'
                      : 'border-border hover:border-primary/50'
                  }`}>
                    {checkedReqs[i] && <Check className="h-3 w-3 text-green-500" />}
                  </div>
                  <span className={`transition-colors ${checkedReqs[i] ? 'text-foreground line-through opacity-60' : 'text-muted-foreground'}`}>{req}</span>
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Workspace Area */}
      {exercise.type === 'canvas' ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Design Your Solution</CardTitle>
            <p className="text-xs text-muted-foreground">Add components and connect them to build your architecture</p>
          </CardHeader>
          <CardContent>
            <DesignCanvas />
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Your Solution</CardTitle>
          </CardHeader>
          <CardContent>
            <textarea
              className="min-h-[200px] w-full rounded-md border border-border bg-muted/30 p-4 text-sm placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              placeholder="Write your solution here..."
            />
          </CardContent>
        </Card>
      )}

      {/* Hints */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Hints</CardTitle>
            <Badge variant="secondary">
              {revealedHints}/{exercise.hints.length} revealed
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {exercise.hints.map((hint, i) => (
            <div key={i}>
              {i < revealedHints ? (
                <div className="flex items-start gap-3 rounded-lg border border-yellow-500/20 bg-yellow-500/5 p-3">
                  <Eye className="mt-0.5 h-4 w-4 shrink-0 text-yellow-500" />
                  <p className="text-sm">{hint}</p>
                </div>
              ) : i === revealedHints ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setRevealedHints((h) => h + 1)}
                  className="w-full"
                >
                  <EyeOff className="mr-2 h-4 w-4" />
                  Reveal Hint {i + 1}
                </Button>
              ) : (
                <div className="rounded-lg border border-dashed p-3 text-center text-xs text-muted-foreground">
                  Hint {i + 1} (reveal previous hint first)
                </div>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Self Rating */}
      {!isCompleted && (
        <>
          {!showRating ? (
            <div className="flex justify-end">
              <Button onClick={() => setShowRating(true)}>
                I&apos;m done — Rate my understanding
              </Button>
            </div>
          ) : (
            <Card className="border-primary/50">
              <CardHeader>
                <CardTitle className="text-base">How confident are you?</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Rate your understanding. This powers spaced repetition — topics you&apos;re less confident about will resurface sooner.
                </p>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <button
                      key={rating}
                      onClick={() => setSelectedRating(rating)}
                      className={`flex h-12 w-12 items-center justify-center rounded-lg border-2 text-lg font-semibold transition-all ${
                        selectedRating === rating
                          ? 'border-primary bg-primary text-primary-foreground scale-110'
                          : 'border-border hover:border-primary/50'
                      }`}
                    >
                      {rating}
                    </button>
                  ))}
                </div>
                <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                  <span>Not confident</span>
                  <span>Very confident</span>
                </div>
                {selectedRating && (
                  <div className="mt-4 flex justify-center">
                    <Button
                      onClick={() => {
                        submitSelfRating(topic.slug, topic.domainSlug, selectedRating)
                      }}
                    >
                      <Star className="mr-2 h-4 w-4" />
                      Submit Rating ({selectedRating}/5)
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </>
      )}

      {isCompleted && (
        <div className="flex items-center justify-center gap-2 rounded-lg border border-green-500/20 bg-green-500/5 p-4">
          <Check className="h-5 w-5 text-green-500" />
          <span className="font-medium text-green-500">
            Completed! Your rating: {topicProgress?.selfRating}/5
          </span>
        </div>
      )}
    </div>
  )
}
