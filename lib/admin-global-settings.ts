import { Code2, Image, MessageCircle, Palette, Tag } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

/** Keys under Supabase `store_settings` for site-wide theme options. */
export type AdminGlobalSettingId =
  | 'general'
  | 'logo-favicon'
  | 'floating-buttons'
  | 'badges'
  | 'custom-scripts'

export type AdminGlobalSettingItem = {
  id: AdminGlobalSettingId
  name: string
  description: string
  icon: LucideIcon
}

export const GLOBAL_SETTINGS_ITEMS: AdminGlobalSettingItem[] = [
  {
    id: 'general',
    name: 'General settings',
    description: 'Theme background color',
    icon: Palette,
  },
  {
    id: 'logo-favicon',
    name: 'Logo and favicon',
    description: 'Logo, favicon, and logo width',
    icon: Image,
  },
  {
    id: 'badges',
    name: 'Badges',
    description: 'Sale, New, and Bundle offer badges',
    icon: Tag,
  },
  {
    id: 'floating-buttons',
    name: 'Floating buttons',
    description: 'Back to top and WhatsApp chat',
    icon: MessageCircle,
  },
  {
    id: 'custom-scripts',
    name: 'Custom scripts',
    description: 'Google, Meta, TikTok pixels & head/body tags',
    icon: Code2,
  },
]
