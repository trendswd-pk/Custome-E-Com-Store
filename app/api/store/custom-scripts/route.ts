import { NextResponse } from 'next/server'
import { readCustomScriptsConfig } from '@/lib/custom-scripts-server'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const config = await readCustomScriptsConfig()
    return NextResponse.json(config, {
      headers: {
        // Pixels change rarely — short cache cuts free-tier function load
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
      },
    })
  } catch (e) {
    console.error('Store custom scripts GET error:', e)
    return NextResponse.json({ error: 'Failed to load custom scripts' }, { status: 500 })
  }
}
