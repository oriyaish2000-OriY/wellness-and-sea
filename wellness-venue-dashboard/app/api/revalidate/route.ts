import { NextRequest, NextResponse } from 'next/server'
import { revalidateTag } from 'next/cache'

// POST /api/revalidate — force-busts the posts cache.
// Protected by CRON_SECRET so it can't be abused.
export async function POST(req: NextRequest) {
  const auth = req.headers.get('authorization')
  const secret = process.env.CRON_SECRET

  if (secret && auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  revalidateTag('posts')
  return NextResponse.json({ revalidated: true, ts: Date.now() })
}

export async function GET(req: NextRequest) {
  return POST(req)
}
