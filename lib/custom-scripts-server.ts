import {
  CUSTOM_SCRIPTS_SETTING_KEY,
  DEFAULT_CUSTOM_SCRIPTS,
  normalizeCustomScriptsConfig,
  serializeCustomScriptsConfig,
  type CustomScriptsConfig,
} from '@/lib/custom-scripts'
import { isSupabaseConfigured } from '@/lib/supabase-server'
import { readStoreSettingValue, writeStoreSettingValue } from '@/lib/store-settings-server'

export async function readCustomScriptsConfig(): Promise<CustomScriptsConfig> {
  if (!isSupabaseConfigured()) {
    return { ...DEFAULT_CUSTOM_SCRIPTS, files: [] }
  }

  try {
    const value = await readStoreSettingValue(CUSTOM_SCRIPTS_SETTING_KEY)
    if (!value) return { ...DEFAULT_CUSTOM_SCRIPTS, files: [] }
    return normalizeCustomScriptsConfig(value as Partial<CustomScriptsConfig>)
  } catch (e) {
    console.error('readCustomScriptsConfig error:', e)
    return { ...DEFAULT_CUSTOM_SCRIPTS, files: [] }
  }
}

export async function writeCustomScriptsConfig(
  config: Partial<CustomScriptsConfig> | CustomScriptsConfig
): Promise<CustomScriptsConfig> {
  const normalized = serializeCustomScriptsConfig(normalizeCustomScriptsConfig(config))
  const saved = await writeStoreSettingValue(
    CUSTOM_SCRIPTS_SETTING_KEY,
    normalized as unknown as Record<string, unknown>
  )
  return normalizeCustomScriptsConfig(saved as Partial<CustomScriptsConfig>)
}
