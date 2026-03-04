'use client'

import { BriefingCard } from './BriefingCard'
import { Badge } from '@/components/ui/badge'
import type { StockQuote } from '@/types'
import { getMarketStatus, cn } from '@/lib/utils'

interface StockSectionProps {
  stocks: StockQuote[]
  loading?: boolean
}

export function StockSection({ stocks, loading }: StockSectionProps) {
  const marketStatus = getMarketStatus()

  const statusColors = {
    open: 'bg-green-500',
    closed: 'bg-red-500',
    'pre-market': 'bg-yellow-500',
    'after-hours': 'bg-orange-500',
  }

  const statusLabels = {
    open: 'Market Open',
    closed: 'Market Closed',
    'pre-market': 'Pre-Market',
    'after-hours': 'After Hours',
  }

  if (!loading && stocks.length === 0) {
    return (
      <BriefingCard title="Stocks" icon="📈" loading={false}>
        <p className="text-muted-foreground text-sm">
          No stocks to display. Add stocks to your watchlist in Settings or configure your Alpha Vantage API key.
        </p>
      </BriefingCard>
    )
  }

  return (
    <BriefingCard
      title="Stocks"
      icon="📈"
      description={
        <div className="flex items-center gap-2">
          <span className={cn('w-2 h-2 rounded-full', statusColors[marketStatus])} />
          <span>{statusLabels[marketStatus]}</span>
        </div>
      }
      loading={loading}
    >
      <div className="space-y-3">
        {stocks.map((stock) => (
          <StockItem key={stock.symbol} stock={stock} />
        ))}
      </div>
    </BriefingCard>
  )
}

function StockItem({ stock }: { stock: StockQuote }) {
  const isPositive = stock.change >= 0
  const changeColor = isPositive ? 'text-green-600' : 'text-red-600'

  return (
    <div className="flex items-center justify-between p-3 border border-[var(--card-inner-border,#EDE9E1)] rounded-lg bg-[var(--card-inner-bg,#FDFCFA)] hover:bg-[var(--card-inner-hover,#F9F7F3)] transition-colors">
      <div>
        <div className="flex items-center gap-2">
          <span className="font-bold">{stock.symbol}</span>
          <Badge variant={isPositive ? 'default' : 'destructive'} className="text-xs">
            {isPositive ? '+' : ''}{stock.changePercent.toFixed(2)}%
          </Badge>
        </div>
        <div className="text-xs text-muted-foreground mt-1">
          H: ${stock.high.toFixed(2)} / L: ${stock.low.toFixed(2)}
        </div>
      </div>

      <div className="text-right">
        <div className="font-semibold text-lg">${stock.price.toFixed(2)}</div>
        <div className={cn('text-sm', changeColor)}>
          {isPositive ? '+' : ''}${stock.change.toFixed(2)}
        </div>
      </div>
    </div>
  )
}
