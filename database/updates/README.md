# Dated SQL updates (per-client rollout)

Jab naya SQL clients pe alag-alag chalana ho, us din ka folder banao:

```text
database/updates/YYYY-MM-DD/
  README.md
  001-….sql
  002-….sql
```

Har client ke Supabase → SQL Editor mein us folder ki files **number order** mein Run karo.

| Folder | Summary |
| --- | --- |
| [`2026-12-15`](./2026-12-15/) | `get_store_settings_bundle` + `custom-scripts` (pixels / head-body tags) |
