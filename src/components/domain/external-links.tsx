'use client'

import { Topic } from '@/types/domain'
import { ExternalLink, BookOpen, Video, Code, FileText, GraduationCap } from 'lucide-react'

const typeIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  article: BookOpen,
  video: Video,
  leetcode: Code,
  documentation: FileText,
  paper: GraduationCap,
}

const typeColors: Record<string, string> = {
  article: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
  video: 'text-red-400 bg-red-500/10 border-red-500/20',
  leetcode: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  documentation: 'text-green-400 bg-green-500/10 border-green-500/20',
  paper: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
}

const typeLabels: Record<string, string> = {
  article: 'Article',
  video: 'Video',
  leetcode: 'LeetCode',
  documentation: 'Docs',
  paper: 'Paper',
}

export function ExternalLinks({ topic }: { topic: Topic }) {
  if (!topic.externalLinks || topic.externalLinks.length === 0) return null

  return (
    <div className="rounded-xl border bg-card/50 p-5">
      <div className="flex items-center gap-2 mb-4">
        <ExternalLink className="h-4 w-4 text-muted-foreground" />
        <h4 className="text-sm font-semibold">External Resources</h4>
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {topic.externalLinks.map((link, i) => {
          const Icon = typeIcons[link.type] || BookOpen
          const colorClass = typeColors[link.type] || typeColors.article
          const label = typeLabels[link.type] || 'Link'

          return (
            <a
              key={i}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center gap-3 rounded-lg border p-3 transition-all hover:scale-[1.02] hover:shadow-sm ${colorClass}`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-foreground truncate">{link.title}</p>
                <p className="text-[10px] text-muted-foreground">{label}</p>
              </div>
              <ExternalLink className="h-3 w-3 shrink-0 opacity-50" />
            </a>
          )
        })}
      </div>
    </div>
  )
}
