import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { TopicProgress, StreakDay } from '@/types/progress'

interface ProgressState {
  progress: Record<string, TopicProgress>
  streaks: StreakDay[]
  currentStreak: number

  // Actions
  getTopicProgress: (topicSlug: string) => TopicProgress | undefined
  markPhaseCompleted: (topicSlug: string, domainSlug: string, phase: 'learn' | 'visualize' | 'practice') => void
  submitSelfRating: (topicSlug: string, domainSlug: string, rating: number) => void
  recordStudyTime: (minutes: number) => void
  getReviewDueTopics: () => TopicProgress[]
}

function createDefaultProgress(topicSlug: string, domainSlug: string): TopicProgress {
  return {
    topicSlug,
    domainSlug,
    learnCompleted: false,
    visualizeCompleted: false,
    practiceCompleted: false,
    selfRating: null,
    lastAccessedAt: null,
    easeFactor: 2.5,
    interval: 0,
    nextReviewAt: null,
    reviewCount: 0,
  }
}

function calculateSM2(easeFactor: number, interval: number, reviewCount: number, rating: number) {
  const normalizedRating = Math.max(0, Math.min(5, rating))
  let newEaseFactor = easeFactor + (0.1 - (5 - normalizedRating) * (0.08 + (5 - normalizedRating) * 0.02))
  newEaseFactor = Math.max(1.3, newEaseFactor)

  let newInterval: number
  if (normalizedRating < 3) {
    newInterval = 1
  } else if (reviewCount === 0) {
    newInterval = 1
  } else if (reviewCount === 1) {
    newInterval = 6
  } else {
    newInterval = Math.round(interval * newEaseFactor)
  }

  const nextReviewDate = new Date()
  nextReviewDate.setDate(nextReviewDate.getDate() + newInterval)

  return {
    easeFactor: newEaseFactor,
    interval: newInterval,
    nextReviewAt: nextReviewDate.toISOString(),
    reviewCount: normalizedRating < 3 ? 0 : reviewCount + 1,
  }
}

function getTodayString(): string {
  return new Date().toISOString().split('T')[0]
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      progress: {},
      streaks: [],
      currentStreak: 0,

      getTopicProgress: (topicSlug: string) => {
        return get().progress[topicSlug]
      },

      markPhaseCompleted: (topicSlug: string, domainSlug: string, phase: 'learn' | 'visualize' | 'practice') => {
        set((state) => {
          const existing = state.progress[topicSlug] || createDefaultProgress(topicSlug, domainSlug)
          const phaseKey = `${phase}Completed` as keyof TopicProgress
          return {
            progress: {
              ...state.progress,
              [topicSlug]: {
                ...existing,
                [phaseKey]: true,
                lastAccessedAt: new Date().toISOString(),
              },
            },
          }
        })
      },

      submitSelfRating: (topicSlug: string, domainSlug: string, rating: number) => {
        set((state) => {
          const existing = state.progress[topicSlug] || createDefaultProgress(topicSlug, domainSlug)
          const sm2 = calculateSM2(existing.easeFactor, existing.interval, existing.reviewCount, rating)
          return {
            progress: {
              ...state.progress,
              [topicSlug]: {
                ...existing,
                selfRating: rating,
                practiceCompleted: true,
                lastAccessedAt: new Date().toISOString(),
                ...sm2,
              },
            },
          }
        })
      },

      recordStudyTime: (minutes: number) => {
        set((state) => {
          const today = getTodayString()
          const existingIndex = state.streaks.findIndex((s) => s.date === today)
          const newStreaks = [...state.streaks]

          if (existingIndex >= 0) {
            newStreaks[existingIndex] = {
              ...newStreaks[existingIndex],
              minutesSpent: newStreaks[existingIndex].minutesSpent + minutes,
              topicsStudied: newStreaks[existingIndex].topicsStudied + 1,
            }
          } else {
            newStreaks.push({ date: today, minutesSpent: minutes, topicsStudied: 1 })
          }

          // Calculate current streak
          let streak = 0
          const sortedStreaks = newStreaks.sort((a, b) => b.date.localeCompare(a.date))
          const todayDate = new Date(today)
          for (let i = 0; i < sortedStreaks.length; i++) {
            const expectedDate = new Date(todayDate)
            expectedDate.setDate(expectedDate.getDate() - i)
            if (sortedStreaks[i].date === expectedDate.toISOString().split('T')[0]) {
              streak++
            } else {
              break
            }
          }

          return { streaks: newStreaks, currentStreak: streak }
        })
      },

      getReviewDueTopics: () => {
        const now = new Date().toISOString()
        return Object.values(get().progress).filter(
          (p) => p.nextReviewAt && p.nextReviewAt <= now && p.practiceCompleted
        )
      },
    }),
    {
      name: 'levelup-progress',
    }
  )
)
