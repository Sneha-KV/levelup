'use client'

import { useState } from 'react'
import { Topic } from '@/types/domain'
import { useProgressStore } from '@/stores/progress-store'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { LearnView } from '@/components/learn/learn-view'
import { VisualizeView } from '@/components/visualize/visualize-view'
import { PracticeView } from '@/components/practice/practice-view'
import { AssessView } from '@/components/assess/assess-view'
import { ExternalLinks } from '@/components/domain/external-links'
import { Check, Lock, Circle } from 'lucide-react'

function PhaseIcon({ completed, locked }: { completed: boolean; locked: boolean }) {
  if (locked) return <Lock className="h-3.5 w-3.5" />
  if (completed) return <Check className="h-3.5 w-3.5" />
  return <Circle className="h-3.5 w-3.5" />
}

export function TopicView({ topic }: { topic: Topic }) {
  const { progress, markPhaseCompleted } = useProgressStore()
  const topicProgress = progress[topic.slug]
  const [activeTab, setActiveTab] = useState('learn')

  const phases = {
    learn: topicProgress?.learnCompleted ?? false,
    visualize: topicProgress?.visualizeCompleted ?? false,
    practice: topicProgress?.practiceCompleted ?? false,
  }

  return (
    <div className="space-y-6">
      {/* Topic Header */}
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold">{topic.name}</h1>
          <Badge variant="outline">{topic.difficulty}</Badge>
          <Badge variant="secondary">~{topic.estimatedMinutes} min</Badge>
        </div>
        <p className="mt-2 text-muted-foreground">{topic.description}</p>
      </div>

      {/* Tabbed Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4">
          <TabsTrigger value="learn" className="flex items-center gap-2">
            <PhaseIcon completed={phases.learn} locked={false} />
            Learn
          </TabsTrigger>
          <TabsTrigger value="visualize" className="flex items-center gap-2">
            <PhaseIcon completed={phases.visualize} locked={false} />
            Visualize
          </TabsTrigger>
          <TabsTrigger value="practice" className="flex items-center gap-2">
            <PhaseIcon completed={phases.practice} locked={false} />
            Practice
          </TabsTrigger>
          <TabsTrigger value="assess" className="flex items-center gap-2">
            <PhaseIcon completed={false} locked={!topic.assess} />
            Assess
          </TabsTrigger>
        </TabsList>

        <TabsContent value="learn" className="mt-6">
          <LearnView
            topic={topic}
            completed={phases.learn}
            onComplete={() => {
              markPhaseCompleted(topic.slug, topic.domainSlug, 'learn')
              setActiveTab('visualize')
            }}
          />
        </TabsContent>

        <TabsContent value="visualize" className="mt-6">
          <VisualizeView
            topic={topic}
            completed={phases.visualize}
            onComplete={() => {
              markPhaseCompleted(topic.slug, topic.domainSlug, 'visualize')
              setActiveTab('practice')
            }}
          />
        </TabsContent>

        <TabsContent value="practice" className="mt-6">
          <PracticeView topic={topic} />
        </TabsContent>

        <TabsContent value="assess" className="mt-6">
          {topic.assess ? (
            <AssessView topic={topic} />
          ) : (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16 text-center">
              <Lock className="mb-4 h-10 w-10 text-muted-foreground/50" />
              <h3 className="text-lg font-semibold">Assessment Coming Soon</h3>
              <p className="mt-2 max-w-md text-sm text-muted-foreground">
                Assessment content for this topic is being authored.
              </p>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* External Resources */}
      <ExternalLinks topic={topic} />
    </div>
  )
}
