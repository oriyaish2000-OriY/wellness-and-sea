/**
 * GET /api/meta/debug
 * Diagnostic endpoint — checks the configured Facebook token:
 *   - What type is it (user vs page token)?
 *   - Which pages does the user manage?
 *   - What permissions does the token have?
 *   - Is the correct page (PAGE_ID) accessible?
 *
 * Protected by DASHBOARD_PASSWORD (same as the dashboard login).
 */
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

const BASE_URL = 'https://graph.facebook.com/v21.0'
const PAGE_ID = process.env.FB_PAGE_ID!
const PAGE_TOKEN = process.env.FB_PAGE_ACCESS_TOKEN!

export async function GET(req: NextRequest) {
  // Auth: require dashboard session cookie
  const cookieStore = cookies()
  const session = cookieStore.get('wv_session')?.value
  const expectedPassword = process.env.DASHBOARD_PASSWORD
  if (!session || session !== expectedPassword) {
    // Allow query param auth as fallback for quick checks
    const qp = req.nextUrl.searchParams.get('key')
    if (!qp || qp !== expectedPassword) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
  }

  const result: Record<string, unknown> = {
    pageId: PAGE_ID,
    tokenConfigured: Boolean(PAGE_TOKEN),
    tokenPrefix: PAGE_TOKEN?.slice(0, 12) + '...',
  }

  try {
    // 1. Check token info (type, app, user)
    const infoRes = await fetch(
      `${BASE_URL}/debug_token?input_token=${PAGE_TOKEN}&access_token=${PAGE_TOKEN}`
    )
    const infoData = await infoRes.json()
    result.tokenInfo = infoData.data ?? infoData

    // 2. Get user identity
    const meRes = await fetch(`${BASE_URL}/me?fields=id,name&access_token=${PAGE_TOKEN}`)
    const meData = await meRes.json()
    result.me = meData

    // 3. Get pages this user/token manages
    const accountsRes = await fetch(
      `${BASE_URL}/me/accounts?fields=id,name,access_token&access_token=${PAGE_TOKEN}`
    )
    const accountsData = await accountsRes.json()
    if (accountsData.data) {
      result.managedPages = accountsData.data.map((p: { id: string; name: string; access_token: string }) => ({
        id: p.id,
        name: p.name,
        isTargetPage: p.id === PAGE_ID,
        hasPageToken: Boolean(p.access_token),
        pageTokenPrefix: p.access_token?.slice(0, 12) + '...',
      }))
      // Check if our target page is accessible
      const targetPage = accountsData.data.find((p: { id: string }) => p.id === PAGE_ID)
      result.targetPageFound = Boolean(targetPage)
      if (targetPage) {
        result.pageTokenAvailable = Boolean(targetPage.access_token)
      }
    } else {
      result.accountsError = accountsData.error?.message ?? 'unknown'
    }

    // 4. Check permissions
    const permsRes = await fetch(
      `${BASE_URL}/me/permissions?access_token=${PAGE_TOKEN}`
    )
    const permsData = await permsRes.json()
    result.permissions = permsData.data?.map(
      (p: { permission: string; status: string }) => `${p.permission}:${p.status}`
    )

  } catch (err) {
    result.error = err instanceof Error ? err.message : String(err)
  }

  return NextResponse.json(result, { status: 200 })
}
