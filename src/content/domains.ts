import { Domain } from '@/types/domain'

export const domains: Domain[] = [
  {
    slug: 'system-design',
    name: 'System Design',
    description: 'Distributed systems, scaling, infrastructure patterns',
    icon: 'server',
    color: '#3B82F6',
    topicCount: 18,
  },
  {
    slug: 'dsa',
    name: 'Data Structures & Algorithms',
    description: 'Data structures, algorithms, complexity analysis',
    icon: 'binary',
    color: '#10B981',
    topicCount: 18,
  },
  {
    slug: 'design-patterns',
    name: 'Design Patterns',
    description: 'GoF patterns, modern variants, refactoring',
    icon: 'puzzle',
    color: '#8B5CF6',
    topicCount: 16,
  },
  {
    slug: 'frontend',
    name: 'FE System Design',
    description: 'Component architecture, rendering, state, performance',
    icon: 'layout',
    color: '#F59E0B',
    topicCount: 14,
  },
  {
    slug: 'ai-proficiency',
    name: 'AI Proficiency',
    description: 'ML system design, RAG, agents, prompt engineering, evaluation',
    icon: 'brain',
    color: '#06B6D4',
    topicCount: 18,
  },
]

export function getDomain(slug: string): Domain | undefined {
  return domains.find((d) => d.slug === slug)
}
