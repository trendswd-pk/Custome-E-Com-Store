import {
  DEFAULT_GENERAL_SETTINGS,
  GENERAL_SETTINGS_KEY,
  normalizeGeneralSettingsConfig,
  type GeneralSettingsConfig,
} from '@/lib/general-settings'
import {
  DEFAULT_HEADER_NAV_SETTINGS,
  HEADER_NAV_SETTINGS_KEY,
  normalizeHeaderNavSettingsConfig,
  type HeaderNavSettingsConfig,
} from '@/lib/header-settings'
import {
  DEFAULT_LOGO_FAVICON,
  LOGO_FAVICON_SETTING_KEY,
  normalizeLogoFaviconConfig,
  type LogoFaviconConfig,
} from '@/lib/logo-favicon'
import { fetchShopifyShopName } from '@/lib/shopify-shop-server'
import { readStoreSettingsBundle } from '@/lib/store-settings-server'

export type ThemeBootstrap = {
  logoFavicon: LogoFaviconConfig
  generalSettings: GeneralSettingsConfig
  headerNav: HeaderNavSettingsConfig
  storeName: string
}

/** One settings round-trip + shop name for live storefront shell. */
export async function readThemeBootstrap(): Promise<ThemeBootstrap> {
  const [bundle, storeName] = await Promise.all([
    readStoreSettingsBundle([
      LOGO_FAVICON_SETTING_KEY,
      GENERAL_SETTINGS_KEY,
      HEADER_NAV_SETTINGS_KEY,
    ]),
    fetchShopifyShopName().catch(() => ''),
  ])

  return {
    logoFavicon: normalizeLogoFaviconConfig(
      (bundle[LOGO_FAVICON_SETTING_KEY] as Partial<LogoFaviconConfig> | undefined) ??
        DEFAULT_LOGO_FAVICON
    ),
    generalSettings: normalizeGeneralSettingsConfig(
      (bundle[GENERAL_SETTINGS_KEY] as Partial<GeneralSettingsConfig> | undefined) ??
        DEFAULT_GENERAL_SETTINGS
    ),
    headerNav: normalizeHeaderNavSettingsConfig(
      (bundle[HEADER_NAV_SETTINGS_KEY] as Partial<HeaderNavSettingsConfig> | undefined) ??
        DEFAULT_HEADER_NAV_SETTINGS
    ),
    storeName: String(storeName ?? '').trim(),
  }
}
