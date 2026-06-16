'use client'

import { useProgressStore } from '@/stores/progress-store'
import { Badge } from '@/components/ui/badge'

export function TopicProgressBadge({ topicSlug }: { topicSlug: string }) {
  const { progress } = useProgressStore()
  const topicProgress = progress[topicSlug]

  if (!topicProgress) {
    return null
  }

  if (topicProgress.practiceCompleted) {
    return <Badge className="bg-green-500/10 text-green-500 hover:bg-green-500/20">Done</Badge>
  }

  if (topicProgress.learnCompleted || topicProgress.visualizeCompleted) {
    return <Badge className="bg-blue-500/10 text-blue-500 hover:bg-blue-500/20">In Progress</Badge>
  }

  return null
}
