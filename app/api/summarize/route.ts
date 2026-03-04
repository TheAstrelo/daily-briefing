import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  const apiKey = request.headers.get('x-openai-api-key')

  if (!apiKey) {
    return NextResponse.json(
      { error: 'OpenAI API key not configured' },
      { status: 400 }
    )
  }

  try {
    const { articles, prompt } = await request.json()

    if (!articles || !Array.isArray(articles) || articles.length === 0) {
      return NextResponse.json(
        { error: 'No articles provided' },
        { status: 400 }
      )
    }

    // Format articles for the prompt
    const articleText = articles
      .map((a: { title: string; description: string }, i: number) =>
        `${i + 1}. ${a.title}\n${a.description || ''}`
      )
      .join('\n\n')

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are a helpful assistant that summarizes news articles concisely. Use bullet points and keep each point to 1-2 sentences.',
          },
          {
            role: 'user',
            content: `${prompt}\n\nArticles:\n${articleText}`,
          },
        ],
        max_tokens: 500,
        temperature: 0.7,
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      console.error('OpenAI API error:', error)
      return NextResponse.json(
        { error: error.error?.message || 'Failed to summarize' },
        { status: response.status }
      )
    }

    const data = await response.json()
    const summary = data.choices?.[0]?.message?.content || ''

    return NextResponse.json({ summary })
  } catch (error) {
    console.error('Summarize API error:', error)
    return NextResponse.json(
      { error: 'Failed to summarize articles' },
      { status: 500 }
    )
  }
}
