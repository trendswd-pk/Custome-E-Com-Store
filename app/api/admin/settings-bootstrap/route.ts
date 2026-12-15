import { NextResponse } from 'next/server'
import { readAdminSettingsBootstrap } from '@/lib/admin-settings-bootstrap-server'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const data = await readAdminSettingsBootstrap()
    return NextResponse.json(data, {
      headers: {
        // Short private cache — cuts duplicate boots from Strict Mode / remounts
        'Cache-Control': 'private, max-age=15, stale-while-revalidate=30',
      },
    })
  } catch (e) {
    console.error('Admin settings bootstrap GET error:', e)
    return NextResponse.json({ error: 'Failed to load admin settings' }, { status: 500 })
  }
}
