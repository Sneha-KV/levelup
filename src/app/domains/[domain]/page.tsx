import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getDomain } from '@/content/domains'
import { getTopicsByDomain } from '@/content'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { TopicProgressBadge } from '@/components/domain/topic-progress-badge'

export default async function DomainPage({
  params,
}: {
  params: Promise<{ domain: string }>
}) {
  const { domain: domainSlug } = await params
  const domain = getDomain(domainSlug)

  if (!domain) {
    notFound()
  }

  const topics = getTopicsByDomain(domainSlug)

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/domains" className="hover:text-foreground">
            Domains
          </Link>
          <span>/</span>
          <span>{domain.name}</span>
        </div>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">{domain.name}</h1>
        <p className="mt-1 text-muted-foreground">{domain.description}</p>
      </div>

      {topics.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <p className="text-muted-foreground">
              Topics for this domain are coming soon.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((topic) => (
            <Link
              key={topic.slug}
              href={`/domains/${domainSlug}/${topic.slug}`}
            >
              <Card className="h-full transition-all hover:border-primary/50 hover:shadow-md">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold">{topic.name}</h3>
                      <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                        {topic.description}
                      </p>
                    </div>
                    <TopicProgressBadge topicSlug={topic.slug} />
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      {topic.difficulty}
                    </Badge>
                    <Badge variant="secondary" className="text-xs">
                      ~{topic.estimatedMinutes} min
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
