import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const { password } = await req.json()
  const expected = process.env.DASHBOARD_PASSWORD

  if (!expected) {
    // No password configured — allow access
    const response = NextResponse.json({ success: true })
    response.cookies.set('sp_auth', 'open', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30, // 30 days
      path: '/',
    })
    return response
  }

  if (password !== expected) {
    return NextResponse.json({ error: 'סיסמה שגויה' }, { status: 401 })
  }

  const response = NextResponse.json({ success: true })
  response.cookies.set('sp_auth', expected, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 30, // 30 days
    path: '/',
  })
  return response
}

export async function DELETE() {
  const response = NextResponse.json({ success: true })
  response.cookies.delete('sp_auth')
  return response
}
