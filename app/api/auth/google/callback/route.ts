import { NextRequest, NextResponse } from 'next/server'

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || ''
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || ''
const REDIRECT_URI = process.env.NEXT_PUBLIC_APP_URL
  ? `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/google/callback`
  : 'http://localhost:3000/api/auth/google/callback'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const code = searchParams.get('code')
  const error = searchParams.get('error')

  // Handle OAuth errors
  if (error) {
    const errorPage = new URL('/settings', request.url)
    errorPage.searchParams.set('auth_error', error)
    return NextResponse.redirect(errorPage)
  }

  if (!code) {
    const errorPage = new URL('/settings', request.url)
    errorPage.searchParams.set('auth_error', 'no_code')
    return NextResponse.redirect(errorPage)
  }

  try {
    // Exchange code for tokens
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: GOOGLE_CLIENT_ID,
        client_secret: GOOGLE_CLIENT_SECRET,
        code,
        grant_type: 'authorization_code',
        redirect_uri: REDIRECT_URI,
      }),
    })

    if (!tokenResponse.ok) {
      const errorData = await tokenResponse.json()
      console.error('Token exchange error:', errorData)
      const errorPage = new URL('/settings', request.url)
      errorPage.searchParams.set('auth_error', 'token_exchange_failed')
      return NextResponse.redirect(errorPage)
    }

    const tokens = await tokenResponse.json()

    // Get user info for display
    const userResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    })

    let userEmail = ''
    if (userResponse.ok) {
      const userData = await userResponse.json()
      userEmail = userData.email || ''
    }

    // Redirect to settings with tokens in hash (client-side only, not sent to server)
    // The client will extract and store these securely
    const successPage = new URL('/settings', request.url)
    successPage.searchParams.set('auth_success', 'true')
    successPage.searchParams.set('calendar_email', userEmail)

    // Pass tokens via hash fragment (more secure than query params for sensitive data)
    const tokenData = {
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
      expires_in: tokens.expires_in,
      email: userEmail,
    }

    successPage.hash = `tokens=${encodeURIComponent(JSON.stringify(tokenData))}`

    return NextResponse.redirect(successPage)
  } catch (error) {
    console.error('OAuth callback error:', error)
    const errorPage = new URL('/settings', request.url)
    errorPage.searchParams.set('auth_error', 'server_error')
    return NextResponse.redirect(errorPage)
  }
}
