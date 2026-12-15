'use client'

import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import AnnouncementBarView from '@/components/announcement/AnnouncementBarView'
import HeroBannerView from '@/components/hero/HeroBannerView'
import HomeDividerSection from '@/components/home/HomeDividerSection'
import CollectionCards from '@/components/CollectionCards'
import CollectionsList from '@/components/CollectionsList'
import CollectionProducts from '@/components/CollectionProducts'
import ProductPage from '@/components/ProductPage'
import CollectionTabs from '@/components/CollectionTabs'
import TrustBannerView from '@/components/home/TrustBannerView'
import StoreFooter from '@/components/StoreFooter'
import StoreFloatingButtons from '@/components/StoreFloatingButtons'
import StoreNavbar from '@/components/nav/StoreNavbar'
import Sidebar from '@/components/Sidebar'
import SearchPopup from '@/components/search/SearchPopup'
import SearchPageView from '@/components/search/SearchPageView'
import CartDrawer from '@/components/cart/CartDrawer'
import CartPageView from '@/components/cart/CartPageView'
import AccountPageView from '@/components/account/AccountPageView'
import CheckoutPageView from '@/components/checkout/CheckoutPageView'
import ShopifyPagePreview from '@/components/pages/ShopifyPagePreview'
import { useAdminEditor } from '@/context/AdminEditorContext'
import { useCart } from '@/context/CartContext'
import {
  PREVIEW_VIEWPORT_WIDTHS,
  isPreviewDesktopLayout,
} from '@/lib/preview-viewport'
import { resolveThemePageLabel } from '@/lib/admin-theme-pages'
import { parseCollectionHandleFromPath } from '@/lib/collection-products'
import { parseProductHandleFromPath } from '@/lib/product-page'
import { buildSearchPath, parseSearchQueryFromPath } from '@/lib/search'
import { parseShopifyPageHandleFromPath } from '@/lib/shopify-pages'
import { FALLBACK_MAIN_MENU, type StoreNavItem } from '@/lib/shopify-menu'
import { MENU_ADMIN_PREVIEW_REFRESH_MS } from '@/lib/store-menu-client'

async function fetchPreviewMenu(menuId: string, menuHandle: string): Promise<StoreNavItem[]> {
  const params = new URLSearchParams()
  if (menuId) params.set('menuId', menuId)
  if (menuHandle) params.set('menuHandle', menuHandle)

  const res = await fetch(`/api/admin/preview-menu?${params.toString()}`, { cache: 'no-store' })
  if (!res.ok) return FALLBACK_MAIN_MENU

  const data = (await res.json()) as { items?: StoreNavItem[] }
  if (Array.isArray(data.items) && data.items.length) return data.items
  return FALLBACK_MAIN_MENU
}

export default function AdminStorePreview() {
  const [navOpen, setNavOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [previewMenu, setPreviewMenu] = useState<StoreNavItem[] | null>(null)
  const [previewMenuLoading, setPreviewMenuLoading] = useState(true)
  const { itemCount, openDrawer } = useCart()
  const {
    activeSection,
    activeGlobalSetting,
    announcementDraft,
    announcementSaved,
    announcementLoading,
    logoFaviconDraft,
    logoFaviconSaved,
    logoFaviconLoading,
    headerNavDraft,
    headerNavSaved,
    headerNavLoading,
    heroBannerDraft,
    heroBannerSaved,
    heroBannerLoading,
    homeDividerDraft,
    homeDividerSaved,
    homeDividerLoading,
    homeDividerAfterCardsDraft,
    homeDividerAfterCardsSaved,
    homeDividerAfterCardsLoading,
    homeDividerAfterTabsDraft,
    homeDividerAfterTabsSaved,
    homeDividerAfterTabsLoading,
    collectionCardsDraft,
    collectionCardsSaved,
    collectionCardsLoading,
    collectionTabsDraft,
    collectionTabsSaved,
    collectionTabsLoading,
    trustBannerDraft,
    trustBannerSaved,
    trustBannerLoading,
    homeDividerAfterTrustBannerDraft,
    homeDividerAfterTrustBannerSaved,
    homeDividerAfterTrustBannerLoading,
    homeDividerAfterProductDraft,
    homeDividerAfterProductSaved,
    homeDividerAfterProductLoading,
    homeDividerAfterRelatedProductsDraft,
    homeDividerAfterRelatedProductsSaved,
    homeDividerAfterRelatedProductsLoading,
    storeFooterDraft,
    storeFooterSaved,
    storeFooterLoading,
    collectionsListDraft,
    collectionsListSaved,
    collectionsListLoading,
    collectionProductsDraft,
    collectionProductsSaved,
    collectionProductsLoading,
    productPageDraft,
    productPageSaved,
    productPageLoading,
    relatedProductsDraft,
    relatedProductsSaved,
    relatedProductsLoading,
    recentProductsDraft,
    recentProductsSaved,
    recentProductsLoading,
    searchDraft,
    searchSaved,
    searchLoading,
    cartDraft,
    cartSaved,
    cartLoading,
    accountDraft,
    accountSaved,
    accountLoading,
    accountPreviewLoggedIn,
    checkoutDraft,
    checkoutSaved,
    checkoutLoading,
    generalSettingsDraft,
    generalSettingsSaved,
    generalSettingsLoading,
    floatingButtonsDraft,
    floatingButtonsSaved,
    floatingButtonsLoading,
    badgesDraft,
    badgesSaved,
    badgesLoading,
    previewViewport,
    previewPath,
    setPreviewPath,
  } = useAdminEditor()

  const isEditingAnnouncement = activeSection === 'announcement'
  const isEditingHeader = activeSection === 'header'
  const isEditingHeroBanner = activeSection === 'hero-banner'
  const isEditingHomeDivider = activeSection === 'home-divider'
  const isEditingCollectionCards = activeSection === 'collection-cards'
  const isEditingHomeDividerAfterCards = activeSection === 'home-divider-after-cards'
  const isEditingCollectionTabs = activeSection === 'collection-tabs'
  const isEditingHomeDividerAfterTabs = activeSection === 'home-divider-after-tabs'
  const isEditingTrustBanner = activeSection === 'trust-banner'
  const isEditingHomeDividerAfterTrustBanner = activeSection === 'home-divider-after-trust-banner'
  const isEditingHomeDividerAfterProduct = activeSection === 'home-divider-after-product'
  const isEditingHomeDividerAfterRelatedProducts =
    activeSection === 'home-divider-after-related-products'
  const isEditingStoreFooter = activeSection === 'store-footer'
  const isEditingCollectionsList = activeSection === 'collections-list'
  const isEditingCollectionProducts = activeSection === 'collection-products'
  const isEditingProductPage = activeSection === 'product-page'
  const isEditingRelatedProducts = activeSection === 'related-products'
  const isEditingRecentProducts = activeSection === 'recent-products'
  const isEditingSearch = activeSection === 'search'
  const isEditingCart = activeSection === 'cart'
  const isEditingAccount = activeSection === 'account'
  const isEditingCheckout = activeSection === 'checkout'
  const isEditingLogoFavicon = activeGlobalSetting === 'logo-favicon'
  const isEditingGeneralSettings = activeGlobalSetting === 'general'
  const isEditingFloatingButtons = activeGlobalSetting === 'floating-buttons'
  const isEditingBadges = activeGlobalSetting === 'badges'
  const announcementPreview = isEditingAnnouncement ? announcementDraft : announcementSaved
  const logoFaviconPreview =
    isEditingHeader || isEditingLogoFavicon ? logoFaviconDraft : logoFaviconSaved
  const headerNavPreview = isEditingHeader ? headerNavDraft : headerNavSaved
  const heroBannerPreview = isEditingHeroBanner ? heroBannerDraft : heroBannerSaved
  const homeDividerPreview = isEditingHomeDivider ? homeDividerDraft : homeDividerSaved
  const collectionCardsPreview = isEditingCollectionCards ? collectionCardsDraft : collectionCardsSaved
  const homeDividerAfterCardsPreview = isEditingHomeDividerAfterCards
    ? homeDividerAfterCardsDraft
    : homeDividerAfterCardsSaved
  const collectionTabsPreview = isEditingCollectionTabs ? collectionTabsDraft : collectionTabsSaved
  const homeDividerAfterTabsPreview = isEditingHomeDividerAfterTabs
    ? homeDividerAfterTabsDraft
    : homeDividerAfterTabsSaved
  const trustBannerPreview = isEditingTrustBanner ? trustBannerDraft : trustBannerSaved
  const homeDividerAfterTrustBannerPreview = isEditingHomeDividerAfterTrustBanner
    ? homeDividerAfterTrustBannerDraft
    : homeDividerAfterTrustBannerSaved
  const homeDividerAfterProductPreview = isEditingHomeDividerAfterProduct
    ? homeDividerAfterProductDraft
    : homeDividerAfterProductSaved
  const homeDividerAfterRelatedProductsPreview = isEditingHomeDividerAfterRelatedProducts
    ? homeDividerAfterRelatedProductsDraft
    : homeDividerAfterRelatedProductsSaved
  const storeFooterPreview = isEditingStoreFooter ? storeFooterDraft : storeFooterSaved
  const collectionsListPreview = isEditingCollectionsList ? collectionsListDraft : collectionsListSaved
  const collectionProductsPreview = isEditingCollectionProducts
    ? collectionProductsDraft
    : collectionProductsSaved
  const productPagePreview = isEditingProductPage ? productPageDraft : productPageSaved
  const relatedProductsPreview = isEditingRelatedProducts
    ? relatedProductsDraft
    : relatedProductsSaved
  const recentProductsPreview = isEditingRecentProducts
    ? recentProductsDraft
    : recentProductsSaved
  const searchPreview = isEditingSearch ? searchDraft : searchSaved
  const cartPreview = isEditingCart ? cartDraft : cartSaved
  const accountPreview = isEditingAccount ? accountDraft : accountSaved
  const checkoutPreview = isEditingCheckout ? checkoutDraft : checkoutSaved
  const generalSettingsPreview = isEditingGeneralSettings
    ? generalSettingsDraft
    : generalSettingsSaved
  const floatingButtonsPreview = isEditingFloatingButtons
    ? floatingButtonsDraft
    : floatingButtonsSaved
  const badgesPreview = isEditingBadges ? badgesDraft : badgesSaved
  const isSyncing =
    announcementLoading ||
    logoFaviconLoading ||
    headerNavLoading ||
    heroBannerLoading ||
    homeDividerLoading ||
    homeDividerAfterCardsLoading ||
    collectionCardsLoading ||
    collectionTabsLoading ||
    homeDividerAfterTabsLoading ||
    trustBannerLoading ||
    homeDividerAfterTrustBannerLoading ||
    homeDividerAfterProductLoading ||
    homeDividerAfterRelatedProductsLoading ||
    storeFooterLoading ||
    collectionsListLoading ||
    collectionProductsLoading ||
    productPageLoading ||
    relatedProductsLoading ||
    recentProductsLoading ||
    searchLoading ||
    cartLoading ||
    accountLoading ||
    checkoutLoading ||
    generalSettingsLoading ||
    floatingButtonsLoading ||
    badgesLoading

  const menuSelection = isEditingHeader ? headerNavDraft : headerNavSaved

  const isHomePreview = previewPath === '/'
  const isCollectionsListPreview = previewPath === '/collections'
  const searchPreviewPath = (previewPath.split('?')[0] || '/').replace(/\/+$/, '') || '/'
  const isSearchPreview = searchPreviewPath === '/search'
  const isCartPreview = searchPreviewPath === '/cart'
  const isAccountPreview = searchPreviewPath === '/account'
  const isCheckoutPreview = searchPreviewPath === '/checkout'
  const searchPreviewQuery = parseSearchQueryFromPath(previewPath)
  const collectionPreviewHandle = parseCollectionHandleFromPath(previewPath)
  const productPreviewHandle = parseProductHandleFromPath(previewPath)
  const shopifyPagePreviewHandle = parseShopifyPageHandleFromPath(previewPath)

  // Only auto-open popup when editing Search settings from another page — not on /search itself.
  useEffect(() => {
    if (isEditingSearch && !isSearchPreview) {
      setSearchOpen(true)
    }
  }, [isEditingSearch, isSearchPreview])

  useEffect(() => {
    if (isEditingCart && cartPreview.drawerEnabled && !isCartPreview) {
      openDrawer()
    }
  }, [isEditingCart, cartPreview.drawerEnabled, isCartPreview, openDrawer])

  const viewportWidth = PREVIEW_VIEWPORT_WIDTHS[previewViewport]
  const isDesktop = previewViewport === 'desktop'

  useEffect(() => {
    if (isPreviewDesktopLayout(previewViewport)) setNavOpen(false)
  }, [previewViewport])

  useEffect(() => {
    if (headerNavLoading) return

    let cancelled = false

    const run = async () => {
      if (!previewMenu) setPreviewMenuLoading(true)
      try {
        const items = await fetchPreviewMenu(menuSelection.menuId, menuSelection.menuHandle)
        if (!cancelled) setPreviewMenu(items)
      } catch {
        if (!cancelled) setPreviewMenu(FALLBACK_MAIN_MENU)
      } finally {
        if (!cancelled) setPreviewMenuLoading(false)
      }
    }

    void run()

    const intervalId = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return
      void fetchPreviewMenu(menuSelection.menuId, menuSelection.menuHandle)
        .then((items) => {
          if (!cancelled) setPreviewMenu(items)
        })
        .catch(() => {
          // keep last good menu on poll failure
        })
    }, MENU_ADMIN_PREVIEW_REFRESH_MS)

    const onFocus = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return
      void run()
    }
    window.addEventListener('focus', onFocus)

    return () => {
      cancelled = true
      window.clearInterval(intervalId)
      window.removeEventListener('focus', onFocus)
    }
  }, [headerNavLoading, menuSelection.menuId, menuSelection.menuHandle])

  const menuForPreview = previewMenu ?? FALLBACK_MAIN_MENU
  const previewPageUrl = `https://yourstore.com${previewPath === '/' ? '/' : previewPath}`

  return (
    <div className="relative flex h-full min-h-0 min-w-0 flex-1 justify-center overflow-y-auto overflow-x-clip bg-white p-4 sm:p-6">
      {isSyncing || (previewMenuLoading && !previewMenu) ? (
        <div
          className="pointer-events-none absolute right-4 top-4 z-20 inline-flex items-center gap-1.5 rounded-md border border-gray-200 bg-white/95 px-2.5 py-1.5 text-xs text-gray-600 shadow-sm dark:border-gray-700 dark:bg-gray-900/95 dark:text-gray-300"
          role="status"
          aria-live="polite"
        >
          <Loader2 className="h-3.5 w-3.5 animate-spin text-gray-500" aria-hidden />
          Syncing…
        </div>
      ) : null}

      <div
        className={`relative flex min-h-full min-w-0 max-w-full flex-col overflow-x-clip shadow-lg transition-[width,max-width] duration-300 ease-out ${
          isDesktop
            ? 'w-full rounded-xl border border-gray-300'
            : 'rounded-[1.25rem] border-[3px] border-gray-800'
        }`}
        data-preview-viewport={previewViewport}
        style={{
          backgroundColor: generalSettingsPreview.backgroundColor,
          ...(isDesktop
            ? { width: '100%' }
            : {
                width: viewportWidth ?? undefined,
                maxWidth: '100%',
              }),
        }}
      >
        <Sidebar
          open={navOpen}
          onClose={() => setNavOpen(false)}
          contained
          previewPath={previewPath}
          onPreviewNavigate={setPreviewPath}
          menuOverride={menuForPreview}
          logoFaviconOverride={logoFaviconPreview}
        />
        <div className="flex min-h-0 min-w-0 max-w-full flex-1 flex-col overflow-x-clip">
          <AnnouncementBarView config={announcementPreview} repeats={6} />
          <StoreNavbar
            previewViewport={previewViewport}
            previewPath={previewPath}
            onPreviewNavigate={setPreviewPath}
            logoFaviconOverride={logoFaviconPreview}
            headerNavOverride={headerNavPreview}
            menuOverride={menuForPreview}
            onOpenMenu={() => setNavOpen(true)}
            onOpenSearch={() => setSearchOpen(true)}
            onOpenCart={openDrawer}
            cartCount={itemCount}
          />
          <div className="flex min-h-0 min-w-0 max-w-full flex-1 flex-col overflow-x-clip">
            {isHomePreview ? (
              <>
                <HeroBannerView
                  config={heroBannerPreview}
                  preview
                  previewViewport={previewViewport}
                  onPreviewNavigate={setPreviewPath}
                />
                <HomeDividerSection config={homeDividerPreview} />
                <CollectionCards
                  preview
                  previewViewport={previewViewport}
                  configOverride={collectionCardsPreview}
                  onPreviewNavigate={setPreviewPath}
                />
                <HomeDividerSection config={homeDividerAfterCardsPreview} />
                <CollectionTabs
                  preview
                  previewViewport={previewViewport}
                  configOverride={collectionTabsPreview}
                  badgesOverride={badgesPreview}
                  onPreviewNavigate={setPreviewPath}
                />
                <HomeDividerSection config={homeDividerAfterTabsPreview} />
                <TrustBannerView config={trustBannerPreview} preview previewViewport={previewViewport} />
                <HomeDividerSection config={homeDividerAfterTrustBannerPreview} />
              </>
            ) : isCollectionsListPreview ? (
              <CollectionsList
                preview
                previewViewport={previewViewport}
                configOverride={collectionsListPreview}
                onPreviewNavigate={setPreviewPath}
              />
            ) : collectionPreviewHandle ? (
              <CollectionProducts
                handle={collectionPreviewHandle}
                preview
                previewViewport={previewViewport}
                configOverride={collectionProductsPreview}
                badgesOverride={badgesPreview}
                onPreviewNavigate={setPreviewPath}
              />
            ) : productPreviewHandle ? (
              <ProductPage
                handle={productPreviewHandle}
                preview
                previewViewport={previewViewport}
                configOverride={productPagePreview}
                relatedProductsOverride={relatedProductsPreview}
                recentProductsOverride={recentProductsPreview}
                badgesOverride={badgesPreview}
                dividerAfterProductOverride={homeDividerAfterProductPreview}
                dividerAfterRelatedProductsOverride={homeDividerAfterRelatedProductsPreview}
                onPreviewNavigate={setPreviewPath}
              />
            ) : isSearchPreview ? (
              <SearchPageView
                initialQuery={searchPreviewQuery}
                configOverride={searchPreview}
                preview
                previewViewport={previewViewport}
                onPreviewNavigate={setPreviewPath}
                searchApiBase="/api/admin/search"
                onQueryCommit={(q) => setPreviewPath(buildSearchPath(q))}
              />
            ) : isCartPreview ? (
              <CartPageView
                configOverride={cartPreview}
                preview
                onPreviewNavigate={setPreviewPath}
              />
            ) : isAccountPreview ? (
              <AccountPageView
                configOverride={accountPreview}
                preview
                previewLoggedIn={accountPreviewLoggedIn}
                onPreviewNavigate={setPreviewPath}
              />
            ) : isCheckoutPreview ? (
              <CheckoutPageView
                configOverride={checkoutPreview}
                cartConfigOverride={cartPreview}
                preview
                onPreviewNavigate={setPreviewPath}
              />
            ) : shopifyPagePreviewHandle ? (
              <ShopifyPagePreview handle={shopifyPagePreviewHandle} />
            ) : (
              <div className="flex flex-1 flex-col p-8 sm:p-12">
                <>
                  <p className="mb-4 text-xs font-medium uppercase tracking-wide text-gray-400">
                    Preview · {resolveThemePageLabel(previewPath)}
                  </p>
                  <div className="mb-4 h-6 w-32 rounded bg-gray-200" aria-hidden />
                  <div className="space-y-2">
                    <div className="h-3 w-full max-w-md rounded bg-gray-200" aria-hidden />
                    <div className="h-3 w-full max-w-sm rounded bg-gray-200" aria-hidden />
                    <div className="h-3 w-full max-w-lg rounded bg-gray-200" aria-hidden />
                  </div>
                </>
              </div>
            )}
            <StoreFooter
              preview
              previewViewport={previewViewport}
              configOverride={storeFooterPreview}
              onPreviewNavigate={setPreviewPath}
            />
          </div>
        </div>
        <StoreFloatingButtons
          preview
          configOverride={floatingButtonsPreview}
          pageUrlOverride={previewPageUrl}
          pathname={previewPath}
        />
        <SearchPopup
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          configOverride={searchPreview}
          preview
          onPreviewNavigate={(path) => {
            setPreviewPath(path)
            setSearchOpen(false)
          }}
          searchApiBase="/api/admin/search"
        />
        <CartDrawer
          configOverride={cartPreview}
          preview
          onPreviewNavigate={setPreviewPath}
        />
      </div>
    </div>
  )
}
