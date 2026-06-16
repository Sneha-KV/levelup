import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getDomain } from '@/content/domains'
import { getTopic } from '@/content'
import { TopicView } from '@/components/domain/topic-view'

export default async function TopicPage({
  params,
}: {
  params: Promise<{ domain: string; topic: string }>
}) {
  const { domain: domainSlug, topic: topicSlug } = await params
  const domain = getDomain(domainSlug)
  const topic = getTopic(domainSlug, topicSlug)

  if (!domain || !topic) {
    notFound()
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/domains" className="hover:text-foreground">
            Domains
          </Link>
          <span>/</span>
          <Link href={`/domains/${domainSlug}`} className="hover:text-foreground">
            {domain.name}
          </Link>
          <span>/</span>
          <span>{topic.name}</span>
        </div>
      </div>

      <TopicView topic={topic} />
    </div>
  )
}
