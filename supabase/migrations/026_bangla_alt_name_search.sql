-- Snake Mania Premium — migration 026: Bangla / alt-name DB search
-- Date: 2026-12-26. FILES ONLY — not applied to the hosted DB, no push.
-- Apply order: this migration first, then seed 012
-- (supabase/seed/012_bangla_alt_names.sql). Apply only on the user's
-- explicit approval.
--
-- WHY: data.js carries `bangla` (established Bangla name, only where one
-- is verified — never invented) and `altNames` (alternative common
-- names) for the 326 profiled species, but the species table has no
-- column for either (supabase/sync.js enriches them from data.js by
-- slug, and supabase/pagination.js mapSpeciesRow() hard-codes
-- altNames: [] / bangla: null for DB rows). The DB browse search
-- (pagination.js buildPageQuery) filters ILIKE on the generated
-- search_text column from migration 022, whose expression is only
--   scientific_name || ' ' || coalesce(common_name, '')
-- so a Bangla name (e.g. রাজগোখরা for King Cobra) or an alt name
-- (e.g. "Fierce Snake" for Inland Taipan) can never match a DB-mode
-- search, even though the offline-pack search (packRowMatches) already
-- matches both. This migration closes that gap server-side.
--
-- WHAT IT DOES:
--   1. species.bangla_name text, NULL = no verified Bangla name known.
--      NULL must stay NULL for species without an established name —
--      never backfill a transliteration and present it as a local name.
--   2. species.alt_names text[] NOT NULL DEFAULT '{}' (same shape as
--      species.venom). '{}' = no alternative common name recorded.
--      Scientific synonyms do NOT belong here: accepted-name aliases
--      live in species_synonyms (migration 023) and stay separate, so
--      the UI alt-name list is never polluted with Latin synonyms.
--      (Known remaining gap: species_synonyms is still not part of
--      search_text — a generated column cannot read another table — so
--      accepted-name search, e.g. "Metlapilcoatlus mexicanus", still
--      does not match in DB mode. That needs a query-side OR against
--      species_synonyms in pagination.js, a separate change.)
--   3. Widens search_text to
--        normalize(scientific_name || ' ' || coalesce(common_name, '')
--                  || ' ' || coalesce(bangla_name, '')
--                  || ' ' || coalesce(alt-names-joined, ''), NFC)
--      A generated column's expression cannot be altered in place, so
--      the column is dropped and re-added (guarded: skipped when the
--      existing expression already references bangla_name/alt_names,
--      which makes re-running this file a no-op for that step). The
--      NFC normalize() makes the stored text canonical regardless of
--      how a future admin edit was typed; seed 012 also NFC-normalizes
--      its values. normalize() is IMMUTABLE in PostgreSQL, so it is
--      legal in a generated column.
--      array_to_string() is only STABLE (its anyelement form depends on
--      output functions), so it cannot appear in a generated column
--      directly; public.species_alt_names_search_text() is a thin
--      IMMUTABLE wrapper. For text[] with a fixed delimiter the join
--      is genuinely deterministic, so the IMMUTABLE label is honest.
--   4. Recreates the trigram GIN index idx_species_search_trgm
--      (migration 022) on the widened column, same name, so the
--      pagination.js ILIKE '%term%' query keeps using it unchanged.
--      No separate bangla/alt index: every name search goes through
--      search_text, and an extra index would only slow writes.
--
-- CLIENT FOLLOW-UP (do NOT ship before this migration + seed 012 are
-- applied to the hosted DB): adding bangla_name/alt_names to the
-- PostgREST select list before the columns exist makes every browse
-- query fail with an unknown-column error, so the client change is
-- safe only after apply. After apply:
--   * supabase/pagination.js: add bangla_name,alt_names to
--     SPECIES_COLUMNS; map bangla: row.bangla_name || null and
--     altNames: Array.isArray(row.alt_names) ? row.alt_names.slice() : []
--     in mapSpeciesRow() (replacing the hard-coded [] / null);
--     NFC-normalize the search term in normalizeOpts()
--     (String(...).trim().normalize('NFC')) so an NFD-typed Bangla
--     query matches the NFC search_text; bump PAGE_CACHE_KEY (or rely
--     on its 10-minute TTL) so cached rows without the new fields age
--     out.
--   * supabase/sync.js: add the two columns to its species select and
--     prefer row.bangla_name / row.alt_names over the data.js static
--     enrichment in mapSpeciesRow() (static stays the fallback).
--   * Offline packs already carry bangla/altNames for the 319
--     checklist-profiled species (scripts/generate_offline_packs.js
--     overlay), so pack search needs no change; regenerate packs only
--     if seed 012 values ever diverge from data.js.
--
-- LOCKING / SIZE: dropping and re-adding a STORED generated column
-- rewrites the species table and rebuilds the trigram index under an
-- ACCESS EXCLUSIVE lock. At 4,259 rows this is sub-second; still,
-- apply in the SQL editor in one go, not CONCURRENTLY (same reasoning
-- as migration 022: the harness applies each migration in a
-- transaction and CONCURRENTLY cannot run there).
-- If some other object (view/index) has come to depend on search_text
-- since 022, the DROP COLUMN fails loudly instead of cascading —
-- that is intentional; resolve the dependency, do not add CASCADE.
--
-- RLS / GRANTS: no change needed. Species policies are row-level and
-- the anon/authenticated grants on public.species are table-level
-- (migration 002), so the new columns inherit public-read /
-- admin-write exactly like common_name. The wrapper function is a
-- pure text join; default PUBLIC execute is harmless and lets any
-- writer compute the generated column.
--
-- IDEMPOTENCY: safe to run twice (IF NOT EXISTS, DROP + CREATE
-- constraint guards, expression check before the column rebuild,
-- CREATE INDEX IF NOT EXISTS). Running it before migration 022 is
-- also safe: search_text is created here in widened form and 022's
-- ADD COLUMN / CREATE INDEX IF NOT EXISTS then no-op.
--
-- ROLLBACK (manual, loses the seeded values):
--   drop index if exists public.idx_species_search_trgm;
--   alter table public.species drop column if exists search_text;
--   alter table public.species add column search_text text
--     generated always as
--     (scientific_name || ' ' || coalesce(common_name, '')) stored;
--   create index idx_species_search_trgm on public.species
--     using gin (search_text gin_trgm_ops);
--   alter table public.species drop column if exists bangla_name;
--   alter table public.species drop column if exists alt_names;
--   drop function if exists public.species_alt_names_search_text(text[]);

create extension if not exists pg_trgm;

-- ---------- 1. name columns ----------
alter table public.species add column if not exists bangla_name text;
alter table public.species add column if not exists alt_names text[] not null default '{}';

-- Converge a hypothetical partial earlier attempt (nullable alt_names)
-- to the intended shape without touching rows that are already right.
alter table public.species alter column alt_names set default '{}';
update public.species set alt_names = '{}' where alt_names is null;
alter table public.species alter column alt_names set not null;

-- A Bangla name is either a real, non-blank name or NULL (unknown).
-- Blank strings would read as "has a Bangla name" in counts/UI while
-- carrying no name, so they are rejected at the schema level.
alter table public.species drop constraint if exists species_bangla_name_nonblank_check;
alter table public.species add constraint species_bangla_name_nonblank_check
  check (bangla_name is null or btrim(bangla_name) <> '');

comment on column public.species.bangla_name is
  'Established Bangla common name (NFC), only where one is verified in data.js (seed 012). NULL = no verified Bangla name known; never fill with an invented name or a bare transliteration presented as a local name.';
comment on column public.species.alt_names is
  'Alternative common names from data.js altNames (seed 012), NFC. Empty array = none recorded. Scientific synonyms belong in species_synonyms, not here.';

-- ---------- 2. immutable alt-names join for the generated column ----------
create or replace function public.species_alt_names_search_text(p_alt_names text[])
returns text
language sql
immutable
parallel safe
strict
set search_path = ''
as $$
  select pg_catalog.array_to_string(p_alt_names, ' ')
$$;

comment on function public.species_alt_names_search_text(text[]) is
  'Space-joins species.alt_names for the search_text generated column. Wrapper exists because array_to_string() is STABLE and cannot be used in a generated column; joining text[] with a fixed delimiter is deterministic, so IMMUTABLE is accurate.';

-- ---------- 3. widen search_text (drop + re-add, guarded) ----------
do $$
declare
  v_expr text;
begin
  select pg_catalog.pg_get_expr(d.adbin, d.adrelid)
    into v_expr
    from pg_catalog.pg_attribute a
    left join pg_catalog.pg_attrdef d
      on d.adrelid = a.attrelid and d.adnum = a.attnum
   where a.attrelid = 'public.species'::regclass
     and a.attname = 'search_text'
     and not a.attisdropped;

  if v_expr is not null
     and position('bangla_name' in v_expr) > 0
     and position('alt_names' in v_expr) > 0 then
    raise notice 'migration 026: search_text already widened, skipping rebuild';
  else
    execute 'drop index if exists public.idx_species_search_trgm';
    execute 'alter table public.species drop column if exists search_text';
    execute $ddl$
      alter table public.species
        add column search_text text
        generated always as (
          normalize(
            scientific_name
            || ' ' || coalesce(common_name, '')
            || ' ' || coalesce(bangla_name, '')
            || ' ' || coalesce(public.species_alt_names_search_text(alt_names), ''),
            NFC)
        ) stored
    $ddl$;
  end if;
end;
$$;

comment on column public.species.search_text is
  'Generated search haystack (migration 022, widened by 026): scientific + common + Bangla + alt names, NFC-normalized. The pagination.js name search ILIKEs this column so the trigram index serves it; query terms should be NFC-normalized client-side.';

-- ---------- 4. trigram index on the widened column ----------
create index if not exists idx_species_search_trgm
  on public.species
  using gin (search_text gin_trgm_ops);

-- ---------- verification (run manually after apply + seed 012) ----------
-- select count(*) filter (where bangla_name is not null) as with_bangla,
--        count(*) filter (where alt_names <> '{}')       as with_alt_names,
--        count(*)                                         as total_rows
--   from public.species;
-- select id, common_name, bangla_name, alt_names
--   from public.species where search_text ilike '%রাজগোখরা%';
--   -- expect: king-cobra
-- select id, common_name, alt_names
--   from public.species where search_text ilike '%fierce snake%';
--   -- expect: inland-taipan
-- explain analyze
-- select id from public.species
--  where archived = false and checklist_version is not null
--    and search_text ilike '%রাজগোখরা%';
--   -- expect: Bitmap Index Scan on idx_species_search_trgm
--     (a seq scan at 4,259 rows is also acceptable planner behaviour;
--      what matters is the match, not the plan shape at this size)
