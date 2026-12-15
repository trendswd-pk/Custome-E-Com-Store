import { NextResponse } from 'next/server'
import { readThemeBootstrap } from '@/lib/theme-bootstrap-server'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const data = await readThemeBootstrap()
    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'private, max-age=30, stale-while-revalidate=60',
      },
    })
  } catch (e) {
    console.error('Theme bootstrap GET error:', e)
    return NextResponse.json({ error: 'Failed to load theme' }, { status: 500 })
  }
}
