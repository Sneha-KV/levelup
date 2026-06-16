import Link from 'next/link'
import { domains } from '@/content/domains'
import { getTopicsByDomain } from '@/content'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Server, Binary, Puzzle, Layout, Brain, type LucideIcon } from 'lucide-react'

const iconMap: Record<string, LucideIcon> = {
  server: Server,
  binary: Binary,
  puzzle: Puzzle,
  layout: Layout,
  brain: Brain,
}

export default function DomainsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Domains</h1>
        <p className="mt-1 text-muted-foreground">
          Choose a domain to start learning
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {domains.map((domain) => {
          const Icon = iconMap[domain.icon] || Server
          return (
            <Link key={domain.slug} href={`/domains/${domain.slug}`}>
              <Card className="h-full transition-all hover:border-primary/50 hover:shadow-md">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-lg"
                      style={{ backgroundColor: `${domain.color}20` }}
                    >
                      <Icon className="h-5 w-5" color={domain.color} />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{domain.name}</CardTitle>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{domain.description}</p>
                  <Badge variant="secondary" className="mt-4">
                    {getTopicsByDomain(domain.slug).length} topics
                  </Badge>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
