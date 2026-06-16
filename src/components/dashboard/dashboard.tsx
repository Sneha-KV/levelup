'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useProgressStore } from '@/stores/progress-store'
import { domains } from '@/content/domains'
import { getAllTopics } from '@/content'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Flame, BookOpen, Target, Clock } from 'lucide-react'

export function Dashboard() {
  const { progress, currentStreak, getReviewDueTopics } = useProgressStore()
  const allTopics = getAllTopics()
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    setHydrated(true)
  }, [])

  const reviewDue = hydrated ? getReviewDueTopics() : []

  const domainProgress = domains.map((domain) => {
    const domainTopics = allTopics.filter((t) => t.domainSlug === domain.slug)
    const completed = hydrated
      ? domainTopics.filter((t) => progress[t.slug]?.practiceCompleted).length
      : 0
    const total = domainTopics.length
    return {
      ...domain,
      completed,
      total,
      percentage: total > 0 ? Math.round((completed / total) * 100) : 0,
    }
  })

  const totalCompleted = hydrated ? Object.values(progress).filter((p) => p.practiceCompleted).length : 0
  const totalTopics = allTopics.length

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-muted-foreground">
            Track your interview preparation progress
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2">
          <Flame className="h-5 w-5 text-orange-500" />
          <span className="text-lg font-semibold">{currentStreak}</span>
          <span className="text-sm text-muted-foreground">day streak</span>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10">
              <Target className="h-5 w-5 text-blue-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{totalCompleted}/{totalTopics}</p>
              <p className="text-sm text-muted-foreground">Topics completed</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/10">
              <BookOpen className="h-5 w-5 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{allTopics.length}</p>
              <p className="text-sm text-muted-foreground">Topics available</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-500/10">
              <Flame className="h-5 w-5 text-orange-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{currentStreak}</p>
              <p className="text-sm text-muted-foreground">Day streak</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-500/10">
              <Clock className="h-5 w-5 text-purple-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{reviewDue.length}</p>
              <p className="text-sm text-muted-foreground">Reviews due</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Domain Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Progress by Domain</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {domainProgress.map((domain) => (
            <Link
              key={domain.slug}
              href={`/domains/${domain.slug}`}
              className="block space-y-2 rounded-lg p-3 transition-colors hover:bg-accent/50"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: domain.color }}
                  />
                  <span className="font-medium">{domain.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">
                    {domain.completed}/{domain.total}
                  </span>
                  <Badge variant="secondary" className="text-xs">
                    {domain.percentage}%
                  </Badge>
                </div>
              </div>
              <Progress value={domain.percentage} className="h-2" />
            </Link>
          ))}
        </CardContent>
      </Card>

      {/* Quick Start */}
      {totalCompleted === 0 && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <BookOpen className="mb-4 h-12 w-12 text-muted-foreground/50" />
            <h3 className="text-lg font-semibold">Start your journey</h3>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              Begin with System Design fundamentals. Learn about Load Balancing — how traffic gets distributed across servers.
            </p>
            <Link
              href="/domains/system-design/load-balancing"
              className="mt-6 inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Start with Load Balancing →
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
