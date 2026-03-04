'use client'

import { useState } from 'react'
import { BriefingCard } from './BriefingCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { Article } from '@/types'
import { formatRelativeTime } from '@/lib/utils'

interface NewsSectionProps {
  techNews: Article[]
  worldNews: Article[]
  summary?: string
  loading?: boolean
}

export function NewsSection({ techNews, worldNews, summary, loading }: NewsSectionProps) {
  const [expandedArticle, setExpandedArticle] = useState<string | null>(null)

  if (!loading && techNews.length === 0 && worldNews.length === 0) {
    return (
      <BriefingCard title="News" icon="📰" loading={false}>
        <p className="text-muted-foreground text-sm">
          No news available. Please configure your NewsAPI key in Settings.
        </p>
      </BriefingCard>
    )
  }

  return (
    <BriefingCard
      title="News"
      icon="📰"
      description="Today's headlines"
      loading={loading}
    >
      {summary && (
        <div className="mb-4 p-3 bg-[var(--card-inner-bg,#F9F7F3)] rounded-lg border border-[var(--card-inner-border,#EDE9E1)]">
          <h4 className="font-medium text-sm mb-2 text-[var(--card-title,#5C574F)]">AI Summary</h4>
          <div className="text-sm text-[var(--card-text,#6B665E)] whitespace-pre-line opacity-80">
            {summary}
          </div>
        </div>
      )}

      <Tabs defaultValue="tech" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="tech">Tech</TabsTrigger>
          <TabsTrigger value="world">World</TabsTrigger>
        </TabsList>

        <TabsContent value="tech" className="space-y-3">
          {techNews.length === 0 ? (
            <p className="text-sm text-muted-foreground">No tech news available</p>
          ) : (
            techNews.slice(0, 5).map((article, index) => (
              <ArticleItem
                key={index}
                article={article}
                expanded={expandedArticle === `tech-${index}`}
                onToggle={() =>
                  setExpandedArticle(
                    expandedArticle === `tech-${index}` ? null : `tech-${index}`
                  )
                }
              />
            ))
          )}
        </TabsContent>

        <TabsContent value="world" className="space-y-3">
          {worldNews.length === 0 ? (
            <p className="text-sm text-muted-foreground">No world news available</p>
          ) : (
            worldNews.slice(0, 5).map((article, index) => (
              <ArticleItem
                key={index}
                article={article}
                expanded={expandedArticle === `world-${index}`}
                onToggle={() =>
                  setExpandedArticle(
                    expandedArticle === `world-${index}` ? null : `world-${index}`
                  )
                }
              />
            ))
          )}
        </TabsContent>
      </Tabs>
    </BriefingCard>
  )
}

function ArticleItem({
  article,
  expanded,
  onToggle,
}: {
  article: Article
  expanded: boolean
  onToggle: () => void
}) {
  return (
    <div className="border border-[var(--card-inner-border,#EDE9E1)] rounded-lg p-3 bg-[var(--card-inner-bg,#FDFCFA)] hover:bg-[var(--card-inner-hover,#F9F7F3)] transition-colors">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-sm line-clamp-2">{article.title}</h4>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant="outline" className="text-xs">
              {article.source}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {formatRelativeTime(new Date(article.publishedAt))}
            </span>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={onToggle}>
          {expanded ? '−' : '+'}
        </Button>
      </div>

      {expanded && (
        <div className="mt-3 pt-3 border-t">
          {article.description && (
            <p className="text-sm text-muted-foreground mb-2">
              {article.description}
            </p>
          )}
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-primary hover:underline"
          >
            Read full article →
          </a>
        </div>
      )}
    </div>
  )
}
