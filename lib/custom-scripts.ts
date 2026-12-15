/** Max characters per HTML slot. */
export const CUSTOM_SCRIPTS_MAX_CHARS = 80_000

export type CustomScriptFile = {
  id: string
  /** Display name, e.g. "Google Analytics", "Meta Pixel", "TikTok". */
  name: string
  headHtml: string
  bodyStartHtml: string
  bodyEndHtml: string
  enabled: boolean
}

export type CustomScriptsConfig = {
  files: CustomScriptFile[]
}

export const CUSTOM_SCRIPTS_SETTING_KEY = 'custom-scripts'

export const DEFAULT_CUSTOM_SCRIPTS: CustomScriptsConfig = {
  files: [],
}

function createScriptId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `script-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

function clampHtml(input: unknown): string {
  const raw = typeof input === 'string' ? input : ''
  if (raw.length <= CUSTOM_SCRIPTS_MAX_CHARS) return raw
  return raw.slice(0, CUSTOM_SCRIPTS_MAX_CHARS)
}

export function createCustomScriptFile(
  patch: Partial<CustomScriptFile> = {}
): CustomScriptFile {
  return normalizeCustomScriptFile({ id: createScriptId(), ...patch })
}

export function normalizeCustomScriptFile(
  input: Partial<CustomScriptFile> & {
    /** Legacy single-slot shape */
    placement?: string
    html?: string
  } | null | undefined
): CustomScriptFile {
  let headHtml = clampHtml(input?.headHtml)
  let bodyStartHtml = clampHtml(input?.bodyStartHtml)
  let bodyEndHtml = clampHtml(input?.bodyEndHtml)

  // Migrate old { placement, html } entries
  const legacyHtml = clampHtml(input?.html)
  if (legacyHtml.trim() && !headHtml.trim() && !bodyStartHtml.trim() && !bodyEndHtml.trim()) {
    const placement = input?.placement
    if (placement === 'body-start') bodyStartHtml = legacyHtml
    else if (placement === 'body-end') bodyEndHtml = legacyHtml
    else headHtml = legacyHtml
  }

  return {
    id: String(input?.id ?? createScriptId()),
    name: String(input?.name ?? '').trim().slice(0, 80),
    headHtml,
    bodyStartHtml,
    bodyEndHtml,
    enabled: input?.enabled !== false,
  }
}

function fileHasCode(file: CustomScriptFile): boolean {
  return Boolean(
    file.headHtml.trim() || file.bodyStartHtml.trim() || file.bodyEndHtml.trim()
  )
}

/**
 * Supports:
 * - `{ files: [{ name, headHtml, bodyStartHtml, bodyEndHtml }] }`
 * - legacy `{ files: [{ name, placement, html }] }`
 * - legacy flat `{ headHtml, bodyStartHtml, bodyEndHtml }`
 */
export function normalizeCustomScriptsConfig(
  input: Partial<CustomScriptsConfig> & {
    headHtml?: string
    bodyStartHtml?: string
    bodyEndHtml?: string
  } | null | undefined
): CustomScriptsConfig {
  if (Array.isArray(input?.files)) {
    return {
      files: input.files
        .map((file) =>
          normalizeCustomScriptFile(file as Partial<CustomScriptFile> & { placement?: string; html?: string })
        )
        .filter((file) => file.name.length > 0 || fileHasCode(file)),
    }
  }

  const legacyFiles: CustomScriptFile[] = []
  const headHtml = clampHtml(input?.headHtml)
  const bodyStartHtml = clampHtml(input?.bodyStartHtml)
  const bodyEndHtml = clampHtml(input?.bodyEndHtml)

  if (headHtml.trim() || bodyStartHtml.trim() || bodyEndHtml.trim()) {
    legacyFiles.push(
      createCustomScriptFile({
        name: 'Custom scripts',
        headHtml,
        bodyStartHtml,
        bodyEndHtml,
        enabled: true,
      })
    )
  }

  return { files: legacyFiles }
}

export function customScriptsConfigsEqual(
  a: CustomScriptsConfig,
  b: CustomScriptsConfig
): boolean {
  if (a.files.length !== b.files.length) return false
  return a.files.every((file, index) => {
    const other = b.files[index]
    return (
      file.id === other.id &&
      file.name === other.name &&
      file.headHtml === other.headHtml &&
      file.bodyStartHtml === other.bodyStartHtml &&
      file.bodyEndHtml === other.bodyEndHtml &&
      file.enabled === other.enabled
    )
  })
}

export function customScriptsHasContent(config: CustomScriptsConfig): boolean {
  return config.files.some((file) => file.enabled && fileHasCode(file))
}

export function joinScriptsForPlacement(
  config: CustomScriptsConfig,
  placement: 'head' | 'body-start' | 'body-end'
): string {
  const key =
    placement === 'head'
      ? 'headHtml'
      : placement === 'body-start'
        ? 'bodyStartHtml'
        : 'bodyEndHtml'

  return config.files
    .filter((file) => file.enabled && file[key].trim())
    .map((file) => `<!-- ${file.name || 'script'} -->\n${file[key].trim()}`)
    .join('\n\n')
}

export function serializeCustomScriptsConfig(
  config: CustomScriptsConfig
): CustomScriptsConfig {
  return {
    files: config.files
      .map((file) => normalizeCustomScriptFile(file))
      .filter((file) => file.name.trim().length > 0),
  }
}
