import { NextRequest, NextResponse } from 'next/server'

interface AlphaVantageQuote {
  '01. symbol': string
  '02. open': string
  '03. high': string
  '04. low': string
  '05. price': string
  '06. volume': string
  '07. latest trading day': string
  '08. previous close': string
  '09. change': string
  '10. change percent': string
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const symbolsParam = searchParams.get('symbols')

  if (!symbolsParam) {
    return NextResponse.json(
      { error: 'No symbols provided' },
      { status: 400 }
    )
  }

  const apiKey = request.headers.get('x-alphavantage-api-key')

  if (!apiKey) {
    return NextResponse.json(
      { error: 'Alpha Vantage API key not configured' },
      { status: 400 }
    )
  }

  const symbols = symbolsParam.split(',').map(s => s.trim().toUpperCase())

  try {
    const quotes = await Promise.all(
      symbols.map(async (symbol) => {
        const response = await fetch(
          `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${apiKey}`,
          { next: { revalidate: 300 } } // Cache for 5 minutes
        )

        if (!response.ok) {
          throw new Error(`Failed to fetch ${symbol}`)
        }

        const data = await response.json()

        // Check for API limit exceeded
        if (data.Note || data['Information']) {
          console.warn('Alpha Vantage API limit:', data.Note || data['Information'])
          return null
        }

        const quote: AlphaVantageQuote = data['Global Quote']

        if (!quote || !quote['05. price']) {
          console.warn(`No data for ${symbol}`)
          return null
        }

        return {
          symbol: quote['01. symbol'],
          price: parseFloat(quote['05. price']),
          change: parseFloat(quote['09. change']),
          changePercent: parseFloat(quote['10. change percent'].replace('%', '')),
          high: parseFloat(quote['03. high']),
          low: parseFloat(quote['04. low']),
          open: parseFloat(quote['02. open']),
          previousClose: parseFloat(quote['08. previous close']),
          volume: parseInt(quote['06. volume']),
          latestTradingDay: quote['07. latest trading day'],
        }
      })
    )

    const validQuotes = quotes.filter(q => q !== null)

    return NextResponse.json({ quotes: validQuotes })
  } catch (error) {
    console.error('Stocks API error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch stock data' },
      { status: 500 }
    )
  }
}
