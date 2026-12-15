'use client'

import { useLayoutEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'

function isAuthHash(hash: string): boolean {
  const q = hash.replace(/^#/, '')
  if (!q) return false
  const params = new URLSearchParams(q)
  const type = params.get('type')
  const hasToken = Boolean(params.get('access_token'))
  return type === 'recovery' || type === 'invite' || (hasToken && type === 'magiclink')
}

/**
 * Backup redirect if the head script did not run.
 * useLayoutEffect runs before paint so the storefront does not flash.
 */
export default function AuthHashHandler() {
  const router = useRouter()
  const pathname = usePathname()

  useLayoutEffect(() => {
    if (typeof window === 'undefined') return
    if (pathname.startsWith('/myadmin/reset-password')) return

    const hash = window.location.hash
    if (!isAuthHash(hash)) return

    // Hard navigate keeps the hash reliably (Next router can drop it).
    window.location.replace(`/myadmin/reset-password${hash}`)
  }, [pathname, router])

  return null
}
