-- =============================================================================
-- Update: 2026-12-15 — Custom scripts as named files (list + edit/delete)
-- Client rollout: Supabase → SQL Editor → Run after 001-… (safe to re-run)
-- =============================================================================

insert into public.store_settings (key, value)
values (
  'custom-scripts',
  jsonb_build_object(
    'files', '[]'::jsonb
  )
)
on conflict (key) do nothing;

-- If an older row still has headHtml / body* only, leave it —
-- the app migrates that shape to named files on read/save.
