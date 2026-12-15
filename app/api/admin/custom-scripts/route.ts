import { NextRequest, NextResponse } from 'next/server'
import type { CustomScriptsConfig } from '@/lib/custom-scripts'
import {
  readCustomScriptsConfig,
  writeCustomScriptsConfig,
} from '@/lib/custom-scripts-server'

export const dynamic = 'force-dynamic'

const NO_STORE = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
  Pragma: 'no-cache',
} as const

export async function GET() {
  try {
    const config = await readCustomScriptsConfig()
    return NextResponse.json(config, { headers: NO_STORE })
  } catch (e) {
    console.error('Custom scripts GET error:', e)
    return NextResponse.json({ error: 'Failed to load custom scripts' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<CustomScriptsConfig>
    const saved = await writeCustomScriptsConfig(body)
    return NextResponse.json(saved, { headers: NO_STORE })
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Failed to save custom scripts'
    console.error('Custom scripts PUT error:', e)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
