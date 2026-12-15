'use client'

import { useEffect, useMemo, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import AdminPanelShell from '@/components/admin/AdminPanelShell'
import { useAdminEditor } from '@/context/AdminEditorContext'
import {
  CUSTOM_SCRIPTS_MAX_CHARS,
  DEFAULT_CUSTOM_SCRIPTS,
  createCustomScriptFile,
  customScriptsConfigsEqual,
  normalizeCustomScriptFile,
  normalizeCustomScriptsConfig,
  type CustomScriptFile,
  type CustomScriptsConfig,
} from '@/lib/custom-scripts'

const inputClass =
  'w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100'

const textareaClass =
  'w-full min-h-[120px] rounded-md border border-gray-300 bg-white px-3 py-2 font-mono text-xs leading-relaxed text-gray-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100'

type EditorMode = 'list' | 'edit'

function CodeBox({
  id,
  label,
  hint,
  value,
  onChange,
}: {
  id: string
  label: string
  hint: string
  value: string
  onChange: (next: string) => void
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-gray-800 dark:text-gray-200">
        {label}
      </label>
      <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">{hint}</p>
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={textareaClass}
        spellCheck={false}
        placeholder="<!-- paste code here (optional) -->"
        maxLength={CUSTOM_SCRIPTS_MAX_CHARS}
      />
      <p className="mt-1 text-right text-[11px] tabular-nums text-gray-400">
        {value.length.toLocaleString()} / {CUSTOM_SCRIPTS_MAX_CHARS.toLocaleString()}
      </p>
    </div>
  )
}

function fileSummary(file: CustomScriptFile): string {
  const parts: string[] = []
  if (file.headHtml.trim()) parts.push('Head')
  if (file.bodyStartHtml.trim()) parts.push('Body start')
  if (file.bodyEndHtml.trim()) parts.push('Body end')
  return parts.length ? parts.join(' · ') : 'No code yet'
}

export default function CustomScriptsSettingsPanel() {
  const { closeGlobalSetting } = useAdminEditor()
  const [saved, setSaved] = useState<CustomScriptsConfig>(DEFAULT_CUSTOM_SCRIPTS)
  const [draft, setDraft] = useState<CustomScriptsConfig>(DEFAULT_CUSTOM_SCRIPTS)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState<'idle' | 'saved' | 'error'>('idle')
  const [mode, setMode] = useState<EditorMode>('list')
  const [editing, setEditing] = useState<CustomScriptFile | null>(null)
  const [formError, setFormError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    void fetch('/api/admin/custom-scripts', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : DEFAULT_CUSTOM_SCRIPTS))
      .then((data: CustomScriptsConfig) => {
        if (cancelled) return
        const normalized = normalizeCustomScriptsConfig(data)
        setSaved(normalized)
        setDraft(normalized)
      })
      .catch(() => {
        if (cancelled) return
        setSaved(DEFAULT_CUSTOM_SCRIPTS)
        setDraft(DEFAULT_CUSTOM_SCRIPTS)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const dirty = useMemo(() => !customScriptsConfigsEqual(saved, draft), [saved, draft])

  const persist = async (next: CustomScriptsConfig) => {
    setSaving(true)
    setStatus('idle')
    try {
      const res = await fetch('/api/admin/custom-scripts', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(next),
      })
      if (!res.ok) throw new Error('Save failed')
      const data = normalizeCustomScriptsConfig((await res.json()) as CustomScriptsConfig)
      setSaved(data)
      setDraft(data)
      setStatus('saved')
      return true
    } catch {
      setStatus('error')
      return false
    } finally {
      setSaving(false)
    }
  }

  const openNew = () => {
    setFormError(null)
    setEditing(
      createCustomScriptFile({
        name: '',
        headHtml: '',
        bodyStartHtml: '',
        bodyEndHtml: '',
        enabled: true,
      })
    )
    setMode('edit')
    setStatus('idle')
  }

  const openEdit = (file: CustomScriptFile) => {
    setFormError(null)
    setEditing(normalizeCustomScriptFile(file))
    setMode('edit')
    setStatus('idle')
  }

  const cancelEdit = () => {
    setEditing(null)
    setFormError(null)
    setMode('list')
  }

  const saveFile = async () => {
    if (!editing) return
    const name = editing.name.trim()
    if (!name) {
      setFormError('Name is required (e.g. Google Analytics, Meta Pixel).')
      return
    }
    const hasCode =
      editing.headHtml.trim() || editing.bodyStartHtml.trim() || editing.bodyEndHtml.trim()
    if (!hasCode) {
      setFormError('Paste code in at least one box (Head, Body start, or Body end).')
      return
    }

    const normalized = normalizeCustomScriptFile({ ...editing, name })
    const exists = draft.files.some((file) => file.id === normalized.id)
    const nextFiles = exists
      ? draft.files.map((file) => (file.id === normalized.id ? normalized : file))
      : [...draft.files, normalized]

    const next = { files: nextFiles }
    setDraft(next)
    const ok = await persist(next)
    if (ok) {
      setEditing(null)
      setMode('list')
    }
  }

  const deleteFile = async (id: string) => {
    const file = draft.files.find((item) => item.id === id)
    if (!file) return
    if (!window.confirm(`Delete “${file.name}”?`)) return
    const next = { files: draft.files.filter((item) => item.id !== id) }
    setDraft(next)
    await persist(next)
    if (editing?.id === id) cancelEdit()
  }

  const toggleEnabled = async (id: string) => {
    const next = {
      files: draft.files.map((file) =>
        file.id === id ? { ...file, enabled: !file.enabled } : file
      ),
    }
    setDraft(next)
    await persist(next)
  }

  const patchEditing = (patch: Partial<CustomScriptFile>) => {
    setEditing((prev) => (prev ? { ...prev, ...patch } : prev))
    setFormError(null)
  }

  return (
    <AdminPanelShell
      title="Custom scripts"
      subtitle={
        mode === 'edit'
          ? editing?.name.trim()
            ? `Edit · ${editing.name.trim()}`
            : 'New script file'
          : 'Named files — Google, Meta, TikTok, …'
      }
      onBack={mode === 'edit' ? cancelEdit : closeGlobalSetting}
      onSave={mode === 'edit' ? () => void saveFile() : () => void persist(draft)}
      saveDisabled={mode === 'list' ? !dirty || loading || saving : saving}
      saving={saving}
      status={status}
    >
      {loading ? (
        <p className="text-sm text-gray-500">Loading…</p>
      ) : mode === 'list' ? (
        <div className="space-y-4">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Har platform ke liye alag file — name do, phir Head / Body boxes mein code paste karo.
          </p>

          <ul className="divide-y divide-gray-200 rounded-lg border border-gray-200 dark:divide-gray-700 dark:border-gray-700">
            {draft.files.length === 0 ? (
              <li className="px-3 py-8 text-center text-sm text-gray-500">
                Abhi koi script nahi. “Add script” se pehli file banao.
              </li>
            ) : (
              draft.files.map((file) => (
                <li key={file.id} className="flex items-start gap-2 px-3 py-3">
                  <label className="mt-1 flex shrink-0 items-center">
                    <input
                      type="checkbox"
                      checked={file.enabled}
                      onChange={() => void toggleEnabled(file.id)}
                      className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                      title={file.enabled ? 'Enabled on store' : 'Disabled'}
                    />
                  </label>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">
                      {file.name}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                      {fileSummary(file)}
                      {!file.enabled ? ' · Off' : ''}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(file)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                      aria-label={`Edit ${file.name}`}
                    >
                      <Pencil className="h-4 w-4" aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteFile(file.id)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-gray-600 hover:bg-red-50 hover:text-red-600 dark:text-gray-300 dark:hover:bg-red-950/40"
                      aria-label={`Delete ${file.name}`}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden />
                    </button>
                  </div>
                </li>
              ))
            )}
          </ul>

          <button
            type="button"
            onClick={openNew}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-dashed border-gray-300 px-3 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:border-primary-400 hover:bg-primary-50 hover:text-primary-700 dark:border-gray-600 dark:text-gray-300 dark:hover:border-primary-500 dark:hover:bg-primary-950/30 dark:hover:text-primary-300"
          >
            <Plus className="h-4 w-4" aria-hidden />
            Add script
          </button>
        </div>
      ) : editing ? (
        <div className="space-y-5">
          <div>
            <label
              htmlFor="custom-script-name"
              className="mb-1 block text-sm font-medium text-gray-800 dark:text-gray-200"
            >
              Name
            </label>
            <input
              id="custom-script-name"
              type="text"
              value={editing.name}
              onChange={(e) => patchEditing({ name: e.target.value })}
              className={inputClass}
              placeholder="Google Analytics"
              maxLength={80}
            />
          </div>

          <label className="flex items-center justify-between gap-3">
            <span className="text-sm font-medium text-gray-800 dark:text-gray-200">
              Enabled on live store
            </span>
            <input
              type="checkbox"
              checked={editing.enabled}
              onChange={(e) => patchEditing({ enabled: e.target.checked })}
              className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
            />
          </label>

          <CodeBox
            id="custom-script-head"
            label="Head"
            hint="&lt;head&gt; — Meta Pixel, Google tag, TikTok, verification meta."
            value={editing.headHtml}
            onChange={(headHtml) => patchEditing({ headHtml })}
          />

          <CodeBox
            id="custom-script-body-start"
            label="Body — start"
            hint="&lt;body&gt; ke turant baad — GTM noscript, etc."
            value={editing.bodyStartHtml}
            onChange={(bodyStartHtml) => patchEditing({ bodyStartHtml })}
          />

          <CodeBox
            id="custom-script-body-end"
            label="Body — end"
            hint="&lt;/body&gt; se pehle — late widgets / scripts."
            value={editing.bodyEndHtml}
            onChange={(bodyEndHtml) => patchEditing({ bodyEndHtml })}
          />

          {formError ? (
            <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {formError}
            </p>
          ) : null}
        </div>
      ) : null}
    </AdminPanelShell>
  )
}
