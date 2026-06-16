export type PhaseStatus = 'locked' | 'available' | 'in-progress' | 'completed'

export interface TopicProgress {
  topicSlug: string
  domainSlug: string
  learnCompleted: boolean
  visualizeCompleted: boolean
  practiceCompleted: boolean
  selfRating: number | null
  lastAccessedAt: string | null
  // SM-2 spaced repetition fields
  easeFactor: number
  interval: number
  nextReviewAt: string | null
  reviewCount: number
}

export interface DomainProgress {
  domainSlug: string
  topicsStarted: number
  topicsCompleted: number
  totalTopics: number
  percentage: number
}

export interface StreakDay {
  date: string
  minutesSpent: number
  topicsStudied: number
}
