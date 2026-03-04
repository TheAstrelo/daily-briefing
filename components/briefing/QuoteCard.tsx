'use client'

import { BriefingCard } from './BriefingCard'
import type { DailyQuote } from '@/types'

interface QuoteCardProps {
  quote: DailyQuote | null
  loading?: boolean
}

export function QuoteCard({ quote, loading }: QuoteCardProps) {
  if (!loading && !quote) {
    return null
  }

  return (
    <BriefingCard title="Daily Quote" icon="💭" loading={loading}>
      {quote && (
        <blockquote className="border-l-4 border-primary pl-4 italic">
          <p className="text-foreground">&ldquo;{quote.quote}&rdquo;</p>
          <footer className="text-sm text-muted-foreground mt-2">
            — {quote.author}
          </footer>
        </blockquote>
      )}
    </BriefingCard>
  )
}
