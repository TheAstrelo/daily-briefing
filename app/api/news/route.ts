import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const category = searchParams.get('category') || 'technology'

  // Get API key from header (sent from client)
  const apiKey = request.headers.get('x-news-api-key')

  if (!apiKey) {
    return NextResponse.json(
      { error: 'News API key not configured' },
      { status: 400 }
    )
  }

  try {
    const response = await fetch(
      `https://newsapi.org/v2/top-headlines?category=${category}&language=en&pageSize=10&apiKey=${apiKey}`,
      { next: { revalidate: 3600 } } // Cache for 1 hour
    )

    if (!response.ok) {
      const error = await response.json()
      return NextResponse.json(
        { error: error.message || 'Failed to fetch news' },
        { status: response.status }
      )
    }

    const data = await response.json()

    const articles = data.articles?.map((article: {
      title: string
      description: string
      url: string
      source: { name: string }
      publishedAt: string
      urlToImage?: string
    }) => ({
      title: article.title,
      description: article.description,
      url: article.url,
      source: article.source?.name || 'Unknown',
      publishedAt: article.publishedAt,
      urlToImage: article.urlToImage,
    })) || []

    return NextResponse.json({ articles })
  } catch (error) {
    console.error('News API error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch news' },
      { status: 500 }
    )
  }
}
