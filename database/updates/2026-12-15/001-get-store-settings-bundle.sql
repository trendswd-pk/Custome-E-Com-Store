-- =============================================================================
-- Update: 2026-12-15 — get_store_settings_bundle RPC
-- Client rollout: Supabase → SQL Editor → Run this file (safe to re-run)
-- App need: admin/theme bootstrap (fewer Vercel + Supabase round-trips)
-- =============================================================================

create or replace function public.get_store_settings_bundle(p_keys text[])
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  result jsonb := '{}'::jsonb;
begin
  if p_keys is null or array_length(p_keys, 1) is null then
    return result;
  end if;

  select coalesce(jsonb_object_agg(s.key, s.value), '{}'::jsonb)
    into result
  from public.store_settings s
  where s.key = any (
    select trim(k) from unnest(p_keys) as k where length(trim(k)) > 0
  );

  return coalesce(result, '{}'::jsonb);
end;
$$;

alter function public.get_store_settings_bundle(text[]) owner to postgres;

revoke all on function public.get_store_settings_bundle(text[]) from public;
grant execute on function public.get_store_settings_bundle(text[]) to service_role;

comment on function public.get_store_settings_bundle(text[]) is
  'Returns jsonb object of store_settings key → value for the requested keys (one DB round-trip).';
