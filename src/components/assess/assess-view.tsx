'use client'

import { useState } from 'react'
import { Topic } from '@/types/domain'
import { useProgressStore } from '@/stores/progress-store'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Eye, EyeOff, Star, Check, Clock, Target } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export function AssessView({ topic }: { topic: Topic }) {
  const { progress, submitSelfRating } = useProgressStore()
  const topicProgress = progress[topic.slug]
  const prompt = topic.assess?.prompts[0]

  const [answer, setAnswer] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [showReference, setShowReference] = useState(false)
  const [showRubric, setShowRubric] = useState(false)
  const [selfScores, setSelfScores] = useState<Record<number, number>>({})
  const [finalRating, setFinalRating] = useState<number | null>(null)
  const [timerStarted, setTimerStarted] = useState(false)
  const [startTime, setStartTime] = useState<number | null>(null)
  const [elapsed, setElapsed] = useState(0)

  if (!prompt) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <Target className="mb-4 h-10 w-10 text-muted-foreground/50" />
          <h3 className="text-lg font-semibold">Assessment Coming Soon</h3>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Assessment prompts for this topic are being authored.
          </p>
        </CardContent>
      </Card>
    )
  }

  const handleStart = () => {
    setTimerStarted(true)
    setStartTime(Date.now())
    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - Date.now()) / 1000))
      setElapsed((prev) => prev + 1)
    }, 1000)
    return () => clearInterval(interval)
  }

  const handleSubmit = () => {
    setSubmitted(true)
    setTimerStarted(false)
  }

  const handleFinalSubmit = () => {
    if (finalRating) {
      submitSelfRating(topic.slug, topic.domainSlug, finalRating)
    }
  }

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  const isCompleted = topicProgress?.practiceCompleted && topicProgress?.selfRating !== null

  return (
    <div className="space-y-6">
      {/* Question */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Assessment Question</CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant="outline">{prompt.difficulty}</Badge>
              {timerStarted && (
                <Badge variant="secondary" className="font-mono">
                  <Clock className="mr-1 h-3 w-3" />
                  {formatTime(elapsed)}
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-base leading-relaxed">{prompt.question}</p>

          {/* Rubric Preview */}
          <div className="mt-4">
            <button
              onClick={() => setShowRubric(!showRubric)}
              className="flex items-center gap-2 text-sm text-primary hover:underline"
            >
              {showRubric ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {showRubric ? 'Hide' : 'Show'} scoring dimensions
            </button>
            <AnimatePresence>
              {showRubric && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="mt-3 space-y-2">
                    {prompt.rubric.map((r, i) => (
                      <div key={i} className="flex items-start gap-2 rounded-lg border bg-muted/30 p-2.5">
                        <Badge variant="secondary" className="shrink-0 text-xs">{i + 1}</Badge>
                        <div>
                          <p className="text-sm font-medium">{r.dimension}</p>
                          <p className="text-xs text-muted-foreground">{r.criteria}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </CardContent>
      </Card>

      {/* Answer Area */}
      {!submitted ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Your Answer</CardTitle>
            <p className="text-xs text-muted-foreground">
              Write your solution as if explaining to an interviewer. Cover all dimensions in the rubric.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            {!timerStarted ? (
              <div className="flex flex-col items-center justify-center py-8">
                <p className="mb-4 text-sm text-muted-foreground">
                  Aim for 15-25 minutes. Timer is optional but helps simulate interview pressure.
                </p>
                <Button onClick={handleStart}>Start Writing</Button>
              </div>
            ) : (
              <>
                <textarea
                  className="min-h-[300px] w-full rounded-md border border-border bg-muted/20 p-4 text-sm leading-relaxed placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  placeholder="Structure your answer:&#10;&#10;1. Clarify requirements & constraints&#10;2. High-level approach&#10;3. Detailed design for each component&#10;4. Trade-offs & alternatives considered&#10;5. How it handles edge cases / failures"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  autoFocus
                />
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    {answer.split(/\s+/).filter(Boolean).length} words
                  </span>
                  <Button onClick={handleSubmit} disabled={answer.trim().length < 50}>
                    Submit Answer
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Submitted Answer (collapsed) */}
          <Card className="bg-muted/20">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Your Answer</CardTitle>
                <Badge variant="secondary">{answer.split(/\s+/).filter(Boolean).length} words</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <p className="max-h-40 overflow-y-auto whitespace-pre-wrap text-sm text-muted-foreground">
                {answer}
              </p>
            </CardContent>
          </Card>

          {/* Self-Score per Dimension */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Score Your Answer</CardTitle>
              <p className="text-xs text-muted-foreground">
                Rate yourself on each dimension before revealing the reference solution.
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              {prompt.rubric.map((r, i) => (
                <div key={i} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{r.dimension}</p>
                      <p className="text-xs text-muted-foreground">{r.criteria}</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((score) => (
                      <button
                        key={score}
                        onClick={() => setSelfScores((prev) => ({ ...prev, [i]: score }))}
                        className={`flex h-8 w-8 items-center justify-center rounded-md border text-xs font-medium transition-all ${
                          selfScores[i] === score
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border hover:border-primary/50'
                        }`}
                      >
                        {score}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Reference Solution */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Reference Solution</CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowReference(!showReference)}
                >
                  {showReference ? <EyeOff className="mr-2 h-3.5 w-3.5" /> : <Eye className="mr-2 h-3.5 w-3.5" />}
                  {showReference ? 'Hide' : 'Reveal'}
                </Button>
              </div>
            </CardHeader>
            {showReference && (
              <CardContent className="space-y-4">
                <div className="whitespace-pre-wrap rounded-lg border bg-green-500/5 p-4 text-sm leading-relaxed">
                  {prompt.referenceSolution}
                </div>

                <Separator />

                <div>
                  <p className="text-sm font-medium">Key Points to Hit</p>
                  <ul className="mt-2 space-y-1.5">
                    {prompt.keyPoints.map((point, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />
                        <span className="text-muted-foreground">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            )}
          </Card>

          {/* Final Overall Rating */}
          {showReference && !isCompleted && (
            <Card className="border-primary/50">
              <CardHeader>
                <CardTitle className="text-base">Overall Self-Assessment</CardTitle>
                <p className="text-xs text-muted-foreground">
                  After comparing with the reference solution, how would you rate your answer overall?
                </p>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-center gap-3">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <button
                      key={rating}
                      onClick={() => setFinalRating(rating)}
                      className={`flex h-14 w-14 flex-col items-center justify-center rounded-xl border-2 transition-all ${
                        finalRating === rating
                          ? 'border-primary bg-primary/10 scale-110'
                          : 'border-border hover:border-primary/50'
                      }`}
                    >
                      <span className="text-lg font-bold">{rating}</span>
                      <span className="text-[10px] text-muted-foreground">
                        {rating === 1 && 'Missed'}
                        {rating === 2 && 'Gaps'}
                        {rating === 3 && 'Okay'}
                        {rating === 4 && 'Good'}
                        {rating === 5 && 'Nailed'}
                      </span>
                    </button>
                  ))}
                </div>
                {finalRating && (
                  <div className="mt-4 flex justify-center">
                    <Button onClick={handleFinalSubmit}>
                      <Star className="mr-2 h-4 w-4" />
                      Submit Assessment ({finalRating}/5)
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {isCompleted && (
            <div className="flex items-center justify-center gap-2 rounded-lg border border-green-500/20 bg-green-500/5 p-4">
              <Check className="h-5 w-5 text-green-500" />
              <span className="font-medium text-green-500">
                Assessment completed! Rating: {topicProgress?.selfRating}/5
              </span>
            </div>
          )}
        </>
      )}
    </div>
  )
}
