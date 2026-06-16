export type DomainSlug = 'system-design' | 'dsa' | 'design-patterns' | 'frontend' | 'ai-proficiency'

export interface Domain {
  slug: DomainSlug
  name: string
  description: string
  icon: string
  color: string
  topicCount: number
}

export interface Category {
  slug: string
  name: string
  domainSlug: DomainSlug
}

export type Difficulty = 'beginner' | 'intermediate' | 'advanced'

export interface LearnSection {
  id: string
  title: string
  type: 'text' | 'animated-diagram' | 'interactive-comparison' | 'code-example'
  content: Record<string, unknown>
}

export interface VisualizerControl {
  id: string
  type: 'select' | 'slider' | 'toggle'
  label: string
  options?: string[]
  min?: number
  max?: number
  unit?: string
  defaultValue?: string | number | boolean
}

export interface VisualizerScenario {
  name: string
  description: string
  config: Record<string, unknown>
}

export interface PracticeExercise {
  id: string
  type: 'canvas' | 'code' | 'text'
  difficulty: Difficulty
  prompt: string
  requirements: string[]
  hints: string[]
}

export interface AssessPrompt {
  id: string
  difficulty: Difficulty
  question: string
  rubric: { dimension: string; criteria: string }[]
  referenceSolution: string
  keyPoints: string[]
}

export interface Topic {
  slug: string
  name: string
  description: string
  domainSlug: DomainSlug
  category: string
  difficulty: Difficulty
  estimatedMinutes: number
  prerequisites: string[]
  relatedTopics: string[]
  tags: string[]
  learn: {
    sections: LearnSection[]
  }
  visualize: {
    type: string
    description: string
    controls: VisualizerControl[]
    scenarios: VisualizerScenario[]
  }
  practice: {
    exercises: PracticeExercise[]
  }
  assess?: {
    prompts: AssessPrompt[]
  }
  externalLinks?: {
    title: string
    url: string
    type: 'article' | 'video' | 'leetcode' | 'documentation' | 'paper'
  }[]
}

export interface UseCase {
  slug: string
  name: string
  description: string
  difficulty: 'intermediate' | 'advanced'
  estimatedMinutes: number
  company: string[]
  relatedTopics: string[]
  tags: string[]
  flow: {
    requirements: {
      functional: string[]
      nonFunctional: string[]
      clarifyingQuestions: string[]
    }
    estimation: {
      assumptions: string[]
      calculations: { label: string; value: string }[]
    }
    highLevel: {
      components: string[]
      description: string
      diagram: string
    }
    deepDive: {
      sections: { title: string; content: string }[]
    }
    tradeoffs: {
      decisions: { decision: string; option1: string; option2: string; chosen: string; why: string }[]
    }
    scalability: {
      bottlenecks: string[]
      solutions: string[]
    }
  }
  externalLinks?: { title: string; url: string; type: 'article' | 'video' | 'documentation' }[]
}
