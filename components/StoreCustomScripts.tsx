'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import {
  DEFAULT_CUSTOM_SCRIPTS,
  joinScriptsForPlacement,
  normalizeCustomScriptsConfig,
  type CustomScriptsConfig,
} from '@/lib/custom-scripts'

const HEAD_ID = 'store-custom-scripts-head'
const BODY_START_ID = 'store-custom-scripts-body-start'
const BODY_END_ID = 'store-custom-scripts-body-end'

function injectHtml(container: HTMLElement, html: string) {
  container.replaceChildren()
  const trimmed = html.trim()
  if (!trimmed) return
  const range = document.createRange()
  range.selectNode(container)
  container.appendChild(range.createContextualFragment(trimmed))
}

function ensureHost(id: string, parent: HTMLElement, position: 'start' | 'end'): HTMLElement {
  let el = document.getElementById(id)
  if (!el) {
    el = document.createElement('div')
    el.id = id
    el.setAttribute('data-store-custom-scripts', id)
  }
  if (position === 'start') {
    parent.insertBefore(el, parent.firstChild)
  } else {
    parent.appendChild(el)
  }
  return el
}

/** Notify GA4 / gtag / GTM after Next.js client navigations (SPA). */
function trackSpaPageView(url: string) {
  if (typeof window === 'undefined') return
  const w = window as Window & {
    gtag?: (...args: unknown[]) => void
    dataLayer?: unknown[]
  }

  if (typeof w.gtag === 'function') {
    w.gtag('event', 'page_view', {
      page_path: url,
      page_location: window.location.href,
      page_title: document.title,
    })
  }

  w.dataLayer = w.dataLayer || []
  w.dataLayer.push({
    event: 'page_view',
    page_path: url,
    page_location: window.location.href,
    page_title: document.title,
  })
}

/**
 * Live storefront (all pages via root layout) — injects admin Custom scripts.
 * Skips /myadmin. Re-fires page_view on client route changes for GA/GTM.
 */
export default function StoreCustomScripts() {
  const pathname = usePathname()
  const isAdmin = pathname.startsWith('/myadmin')
  const scriptsReady = useRef(false)
  const lastTrackedPath = useRef('')

  // Load / inject once when entering the storefront (not on every route change).
  useEffect(() => {
    if (isAdmin) {
      scriptsReady.current = false
      lastTrackedPath.current = ''
      return
    }
    if (typeof document === 'undefined') return

    let cancelled = false

    const headHost = ensureHost(HEAD_ID, document.head, 'end')
    const bodyStartHost = ensureHost(BODY_START_ID, document.body, 'start')
    const bodyEndHost = ensureHost(BODY_END_ID, document.body, 'end')

    void fetch('/api/store/custom-scripts')
      .then((res) => (res.ok ? res.json() : DEFAULT_CUSTOM_SCRIPTS))
      .then((data: CustomScriptsConfig) => {
        if (cancelled) return
        const config = normalizeCustomScriptsConfig(data)
        injectHtml(headHost, joinScriptsForPlacement(config, 'head'))
        injectHtml(bodyStartHost, joinScriptsForPlacement(config, 'body-start'))
        injectHtml(bodyEndHost, joinScriptsForPlacement(config, 'body-end'))
        scriptsReady.current = true
        lastTrackedPath.current = window.location.pathname
      })
      .catch(() => {})

    return () => {
      cancelled = true
    }
  }, [isAdmin])

  // Client-side navigations: send page_view without reloading the GA snippet.
  useEffect(() => {
    if (isAdmin) return
    if (!scriptsReady.current) return
    if (pathname === lastTrackedPath.current) return
    lastTrackedPath.current = pathname
    trackSpaPageView(pathname)
  }, [isAdmin, pathname])

  useEffect(() => {
    if (!isAdmin) return
    document.getElementById(HEAD_ID)?.replaceChildren()
    document.getElementById(BODY_START_ID)?.replaceChildren()
    document.getElementById(BODY_END_ID)?.replaceChildren()
  }, [isAdmin])

  return null
}
