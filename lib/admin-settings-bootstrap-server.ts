import { normalizeAnnouncementConfig } from '@/lib/announcement-server'
import { DEFAULT_ANNOUNCEMENT, ANNOUNCEMENT_SETTING_KEY } from '@/lib/announcement'
import {
  DEFAULT_HERO_BANNER,
  HERO_BANNER_SETTING_KEY,
  normalizeHeroBannerConfig,
  type HeroBannerConfig,
} from '@/lib/hero-banner'
import {
  DEFAULT_HOME_DIVIDER,
  HOME_DIVIDER_AFTER_CARDS_SETTING_KEY,
  HOME_DIVIDER_AFTER_PRODUCT_SETTING_KEY,
  HOME_DIVIDER_AFTER_RELATED_PRODUCTS_SETTING_KEY,
  HOME_DIVIDER_AFTER_TABS_SETTING_KEY,
  HOME_DIVIDER_AFTER_TRUST_BANNER_SETTING_KEY,
  HOME_DIVIDER_SETTING_KEY,
  normalizeHomeDividerConfig,
  type HomeDividerConfig,
} from '@/lib/home-divider'
import {
  COLLECTION_CARDS_SETTING_KEY,
  DEFAULT_COLLECTION_CARDS,
  normalizeCollectionCardsConfig,
  type CollectionCardsConfig,
} from '@/lib/collection-cards'
import {
  COLLECTION_TABS_SETTING_KEY,
  DEFAULT_COLLECTION_TABS,
  normalizeCollectionTabsConfig,
  type CollectionTabsConfig,
} from '@/lib/collection-tabs'
import {
  DEFAULT_TRUST_BANNER,
  TRUST_BANNER_SETTING_KEY,
  normalizeTrustBannerConfig,
  type TrustBannerConfig,
} from '@/lib/trust-banner'
import {
  DEFAULT_STORE_FOOTER,
  STORE_FOOTER_SETTING_KEY,
  normalizeStoreFooterConfig,
  type StoreFooterConfig,
} from '@/lib/store-footer'
import {
  COLLECTIONS_LIST_SETTING_KEY,
  DEFAULT_COLLECTIONS_LIST,
  normalizeCollectionsListConfig,
  type CollectionsListConfig,
} from '@/lib/collections-list'
import {
  COLLECTION_PRODUCTS_SETTING_KEY,
  DEFAULT_COLLECTION_PRODUCTS,
  normalizeCollectionProductsConfig,
  type CollectionProductsConfig,
} from '@/lib/collection-products'
import {
  DEFAULT_PRODUCT_PAGE,
  PRODUCT_PAGE_SETTING_KEY,
  normalizeProductPageConfig,
  type ProductPageConfig,
} from '@/lib/product-page'
import {
  DEFAULT_RELATED_PRODUCTS,
  RELATED_PRODUCTS_SETTING_KEY,
  normalizeRelatedProductsConfig,
  type RelatedProductsConfig,
} from '@/lib/related-products'
import {
  DEFAULT_RECENT_PRODUCTS,
  RECENT_PRODUCTS_SETTING_KEY,
  normalizeRecentProductsConfig,
  type RecentProductsConfig,
} from '@/lib/recent-products'
import { DEFAULT_SEARCH, SEARCH_SETTING_KEY, normalizeSearchConfig, type SearchConfig } from '@/lib/search'
import { DEFAULT_CART, CART_SETTING_KEY, normalizeCartConfig, type CartConfig } from '@/lib/cart'
import {
  ACCOUNT_SETTING_KEY,
  DEFAULT_ACCOUNT,
  normalizeAccountConfig,
  type AccountConfig,
} from '@/lib/account'
import {
  CHECKOUT_SETTING_KEY,
  DEFAULT_CHECKOUT,
  normalizeCheckoutConfig,
  type CheckoutConfig,
} from '@/lib/checkout'
import {
  DEFAULT_LOGO_FAVICON,
  LOGO_FAVICON_SETTING_KEY,
  normalizeLogoFaviconConfig,
  type LogoFaviconConfig,
} from '@/lib/logo-favicon'
import {
  DEFAULT_GENERAL_SETTINGS,
  GENERAL_SETTINGS_KEY,
  normalizeGeneralSettingsConfig,
  type GeneralSettingsConfig,
} from '@/lib/general-settings'
import {
  DEFAULT_FLOATING_BUTTONS,
  FLOATING_BUTTONS_SETTING_KEY,
  normalizeFloatingButtonsConfig,
  type FloatingButtonsConfig,
} from '@/lib/floating-buttons'
import {
  BADGES_SETTING_KEY,
  DEFAULT_BADGES,
  normalizeBadgesConfig,
  type BadgesConfig,
} from '@/lib/badges'
import {
  DEFAULT_HEADER_NAV_SETTINGS,
  HEADER_NAV_SETTINGS_KEY,
  normalizeHeaderNavSettingsConfig,
  type HeaderNavSettingsConfig,
} from '@/lib/header-settings'
import type { AnnouncementConfig } from '@/lib/announcement'
import { readStoreSettingsBundle } from '@/lib/store-settings-server'

export type AdminSettingsBootstrap = {
  announcement: AnnouncementConfig
  heroBanner: HeroBannerConfig
  homeDivider: HomeDividerConfig
  homeDividerAfterCards: HomeDividerConfig
  homeDividerAfterTabs: HomeDividerConfig
  homeDividerAfterTrustBanner: HomeDividerConfig
  homeDividerAfterProduct: HomeDividerConfig
  homeDividerAfterRelatedProducts: HomeDividerConfig
  collectionCards: CollectionCardsConfig
  collectionTabs: CollectionTabsConfig
  trustBanner: TrustBannerConfig
  storeFooter: StoreFooterConfig
  collectionsList: CollectionsListConfig
  collectionProducts: CollectionProductsConfig
  productPage: ProductPageConfig
  relatedProducts: RelatedProductsConfig
  recentProducts: RecentProductsConfig
  search: SearchConfig
  cart: CartConfig
  account: AccountConfig
  checkout: CheckoutConfig
  logoFavicon: LogoFaviconConfig
  generalSettings: GeneralSettingsConfig
  floatingButtons: FloatingButtonsConfig
  badges: BadgesConfig
  headerNav: HeaderNavSettingsConfig
}

const ADMIN_BOOTSTRAP_KEYS = [
  ANNOUNCEMENT_SETTING_KEY,
  HERO_BANNER_SETTING_KEY,
  HOME_DIVIDER_SETTING_KEY,
  HOME_DIVIDER_AFTER_CARDS_SETTING_KEY,
  HOME_DIVIDER_AFTER_TABS_SETTING_KEY,
  HOME_DIVIDER_AFTER_TRUST_BANNER_SETTING_KEY,
  HOME_DIVIDER_AFTER_PRODUCT_SETTING_KEY,
  HOME_DIVIDER_AFTER_RELATED_PRODUCTS_SETTING_KEY,
  COLLECTION_CARDS_SETTING_KEY,
  COLLECTION_TABS_SETTING_KEY,
  TRUST_BANNER_SETTING_KEY,
  STORE_FOOTER_SETTING_KEY,
  COLLECTIONS_LIST_SETTING_KEY,
  COLLECTION_PRODUCTS_SETTING_KEY,
  PRODUCT_PAGE_SETTING_KEY,
  RELATED_PRODUCTS_SETTING_KEY,
  RECENT_PRODUCTS_SETTING_KEY,
  SEARCH_SETTING_KEY,
  CART_SETTING_KEY,
  ACCOUNT_SETTING_KEY,
  CHECKOUT_SETTING_KEY,
  LOGO_FAVICON_SETTING_KEY,
  GENERAL_SETTINGS_KEY,
  FLOATING_BUTTONS_SETTING_KEY,
  BADGES_SETTING_KEY,
  HEADER_NAV_SETTINGS_KEY,
] as const

function raw(
  bundle: Record<string, Record<string, unknown>>,
  key: string
): Record<string, unknown> | null {
  return bundle[key] ?? null
}

/** One Supabase round-trip → fully normalized admin editor settings. */
export async function readAdminSettingsBootstrap(): Promise<AdminSettingsBootstrap> {
  const bundle = await readStoreSettingsBundle([...ADMIN_BOOTSTRAP_KEYS])

  return {
    announcement: normalizeAnnouncementConfig(
      (raw(bundle, ANNOUNCEMENT_SETTING_KEY) as Partial<AnnouncementConfig> | null) ??
        DEFAULT_ANNOUNCEMENT
    ),
    heroBanner: normalizeHeroBannerConfig(
      (raw(bundle, HERO_BANNER_SETTING_KEY) as Partial<HeroBannerConfig> | null) ?? DEFAULT_HERO_BANNER
    ),
    homeDivider: normalizeHomeDividerConfig(
      (raw(bundle, HOME_DIVIDER_SETTING_KEY) as Partial<HomeDividerConfig> | null) ??
        DEFAULT_HOME_DIVIDER
    ),
    homeDividerAfterCards: normalizeHomeDividerConfig(
      (raw(bundle, HOME_DIVIDER_AFTER_CARDS_SETTING_KEY) as Partial<HomeDividerConfig> | null) ??
        DEFAULT_HOME_DIVIDER
    ),
    homeDividerAfterTabs: normalizeHomeDividerConfig(
      (raw(bundle, HOME_DIVIDER_AFTER_TABS_SETTING_KEY) as Partial<HomeDividerConfig> | null) ??
        DEFAULT_HOME_DIVIDER
    ),
    homeDividerAfterTrustBanner: normalizeHomeDividerConfig(
      (raw(bundle, HOME_DIVIDER_AFTER_TRUST_BANNER_SETTING_KEY) as Partial<HomeDividerConfig> | null) ??
        DEFAULT_HOME_DIVIDER
    ),
    homeDividerAfterProduct: normalizeHomeDividerConfig(
      (raw(bundle, HOME_DIVIDER_AFTER_PRODUCT_SETTING_KEY) as Partial<HomeDividerConfig> | null) ??
        DEFAULT_HOME_DIVIDER
    ),
    homeDividerAfterRelatedProducts: normalizeHomeDividerConfig(
      (raw(bundle, HOME_DIVIDER_AFTER_RELATED_PRODUCTS_SETTING_KEY) as Partial<HomeDividerConfig> | null) ??
        DEFAULT_HOME_DIVIDER
    ),
    collectionCards: normalizeCollectionCardsConfig(
      (raw(bundle, COLLECTION_CARDS_SETTING_KEY) as Partial<CollectionCardsConfig> | null) ??
        DEFAULT_COLLECTION_CARDS
    ),
    collectionTabs: normalizeCollectionTabsConfig(
      (raw(bundle, COLLECTION_TABS_SETTING_KEY) as Partial<CollectionTabsConfig> | null) ??
        DEFAULT_COLLECTION_TABS
    ),
    trustBanner: normalizeTrustBannerConfig(
      (raw(bundle, TRUST_BANNER_SETTING_KEY) as Partial<TrustBannerConfig> | null) ??
        DEFAULT_TRUST_BANNER
    ),
    storeFooter: normalizeStoreFooterConfig(
      (raw(bundle, STORE_FOOTER_SETTING_KEY) as Partial<StoreFooterConfig> | null) ??
        DEFAULT_STORE_FOOTER
    ),
    collectionsList: normalizeCollectionsListConfig(
      (raw(bundle, COLLECTIONS_LIST_SETTING_KEY) as Partial<CollectionsListConfig> | null) ??
        DEFAULT_COLLECTIONS_LIST
    ),
    collectionProducts: normalizeCollectionProductsConfig(
      (raw(bundle, COLLECTION_PRODUCTS_SETTING_KEY) as Partial<CollectionProductsConfig> | null) ??
        DEFAULT_COLLECTION_PRODUCTS
    ),
    productPage: normalizeProductPageConfig(
      (raw(bundle, PRODUCT_PAGE_SETTING_KEY) as Partial<ProductPageConfig> | null) ??
        DEFAULT_PRODUCT_PAGE
    ),
    relatedProducts: normalizeRelatedProductsConfig(
      (raw(bundle, RELATED_PRODUCTS_SETTING_KEY) as Partial<RelatedProductsConfig> | null) ??
        DEFAULT_RELATED_PRODUCTS
    ),
    recentProducts: normalizeRecentProductsConfig(
      (raw(bundle, RECENT_PRODUCTS_SETTING_KEY) as Partial<RecentProductsConfig> | null) ??
        DEFAULT_RECENT_PRODUCTS
    ),
    search: normalizeSearchConfig(
      (raw(bundle, SEARCH_SETTING_KEY) as Partial<SearchConfig> | null) ?? DEFAULT_SEARCH
    ),
    cart: normalizeCartConfig(
      (raw(bundle, CART_SETTING_KEY) as Partial<CartConfig> | null) ?? DEFAULT_CART
    ),
    account: normalizeAccountConfig(
      (raw(bundle, ACCOUNT_SETTING_KEY) as Partial<AccountConfig> | null) ?? DEFAULT_ACCOUNT
    ),
    checkout: normalizeCheckoutConfig(
      (raw(bundle, CHECKOUT_SETTING_KEY) as Partial<CheckoutConfig> | null) ?? DEFAULT_CHECKOUT
    ),
    logoFavicon: normalizeLogoFaviconConfig(
      (raw(bundle, LOGO_FAVICON_SETTING_KEY) as Partial<LogoFaviconConfig> | null) ??
        DEFAULT_LOGO_FAVICON
    ),
    generalSettings: normalizeGeneralSettingsConfig(
      (raw(bundle, GENERAL_SETTINGS_KEY) as Partial<GeneralSettingsConfig> | null) ??
        DEFAULT_GENERAL_SETTINGS
    ),
    floatingButtons: normalizeFloatingButtonsConfig(
      (raw(bundle, FLOATING_BUTTONS_SETTING_KEY) as Partial<FloatingButtonsConfig> | null) ??
        DEFAULT_FLOATING_BUTTONS
    ),
    badges: normalizeBadgesConfig(
      (raw(bundle, BADGES_SETTING_KEY) as Partial<BadgesConfig> | null) ?? DEFAULT_BADGES
    ),
    headerNav: normalizeHeaderNavSettingsConfig(
      (raw(bundle, HEADER_NAV_SETTINGS_KEY) as Partial<HeaderNavSettingsConfig> | null) ??
        DEFAULT_HEADER_NAV_SETTINGS
    ),
  }
}
