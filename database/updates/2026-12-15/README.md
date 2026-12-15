# Database update — 2026-12-15

Har client ke **Supabase** project pe ye SQL run karo jab is date ka code deploy / pull karo.

## Run order

1. Supabase Dashboard → **SQL Editor** → New query  
2. Run in order:
   - [`001-get-store-settings-bundle.sql`](./001-get-store-settings-bundle.sql)
   - [`002-custom-scripts.sql`](./002-custom-scripts.sql)
3. Har file **Run** (idempotent — dobara chalana safe hai)

## Kya add hota hai

| Item | Purpose |
| --- | --- |
| `get_store_settings_bundle(text[])` | Admin + theme bootstrap — kai `store_settings` keys ek query mein |
| `store_settings` key `custom-scripts` | Named script files (Google, Meta, TikTok…) — list + edit/delete |

## Code jo is pe depend karta hai

- `/api/admin/settings-bootstrap`
- `/api/store/theme-bootstrap`
- `lib/store-settings-server.ts` → `readStoreSettingsBundle`

RPC na ho to app `.in('key', …)` fallback use karti hai, lekin **RPC run karna better** hai (kam load).

## Naye clients (pehli baar)

Pehle root [`../store-settings.sql`](../store-settings.sql) run karo (full schema).  
Us file mein ye bundle RPC already included hai — phir ye folder optional hai.
