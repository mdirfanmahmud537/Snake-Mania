-- Snake Mania — seed 009: Bangladesh recorded-country links (Haidar et al. 2025)
-- Date: 2026-12-20. PREPARED ONLY — not applied to the hosted DB, not pushed.
-- Apply only on the user's explicit approval for this seed.
--
-- SOURCE: Al Haidar, I.K. et al. (2025) "Revisiting the snakes of Bangladesh:
-- a systematic review of species diversity and distribution patterns",
-- Herpetozoa 38: 253-269. DOI 10.3897/herpetozoa.38.e163473. Open access,
-- CC BY 4.0. Table 1 lists 89 confirmed snake species for Bangladesh.
-- Full reconciliation: ../REPORT.md.
--
-- APPROVED SCOPE: add a verified recorded-country 'bd' link for each
-- Haidar-confirmed species that exists in the site checklist but has no
-- Bangladesh link yet, including the Oligodon taeniolatus fix (profiled as
-- 'russells-kukri-snake'; its curated countries omitted Bangladesh).
-- NOT expanding the fully-profiled set; no other fields touched.
--
-- The 12 rows below are the complete missing set. The other 77 confirmed
-- species already have a 'bd' link (76 checklist species, counting
-- 5 synonym mappings detailed in REPORT.md, plus Boiga ochracea as the
-- profiled non-checklist row 'tawny-cat-snake'), so they are deliberately
-- NOT listed here.
--
-- EXCLUDED per instruction (uncertain/conflicting — do not add):
--   * Boiga ochracea — keep as-is (already linked via 'tawny-cat-snake').
--   * Platyceps plinii (= Haidar's Argyrogena fasciolata) — already linked.
--   * Oligodon violaceus (= Haidar's Oligodon kheriensis) — already linked.
--   * Sinomicrurus gorei — not Haidar-confirmed; RD distribution lists
--     Bangladesh only as uncertain ("Bangladesh ?"); no link added.
--
-- GUARDS: checklist taxa only (checklist_version IS NOT NULL — all 12,
-- including the profiled 'russells-kukri-snake', are checklist taxa);
-- inserts only where the species exists and the 'bd' link is absent.
-- Idempotent: safe to run twice; second run inserts 0 rows.
--
-- EXPECTED EFFECT: checklist species with a 'bd' link 76 -> 88;
-- total 'bd' rows in species_countries 77 -> 89 (the +1 is the
-- non-checklist profiled Boiga ochracea row, already present).

insert into public.species_countries (species_id, country_code)
select v.slug, 'bd' from (values
  ('amphiesma-stolatum'),       -- Amphiesma stolatum (Haidar Table 1 #51)
  ('boiga-multomaculata'),      -- Boiga multomaculata (#25)
  ('calliophis-melanurus'),     -- Calliophis melanurus (#72)
  ('coelognathus-radiatus'),    -- Coelognathus radiatus (#31)
  ('enhydris-enhydris'),        -- Enhydris enhydris (#12)
  ('fordonia-leucobalia'),      -- Fordonia leucobalia (#14)
  ('fowlea-flavipunctata'),     -- Fowlea flavipunctata (#54)
  ('gerarda-prevostiana'),      -- Gerarda prevostiana (#15)
  ('pseudoxenodon-macrops'),    -- Pseudoxenodon macrops (#65)
  ('ptyas-korros'),             -- Ptyas korros (#47)
  ('rhabdophis-himalayanus'),   -- Rhabdophis himalayanus (#59)
  ('russells-kukri-snake')      -- Oligodon taeniolatus (#43), profiled row
) as v(slug)
join public.species s on s.id = v.slug and s.checklist_version is not null
where not exists (
  select 1 from public.species_countries sc
  where sc.species_id = v.slug and sc.country_code = 'bd'
)
on conflict do nothing;

-- Verification report (expect after apply: checklist_bd=88, total_bd=89).
do $$
declare v_checklist_bd int; v_total_bd int;
begin
  select count(*) into v_checklist_bd
    from public.species_countries sc
    join public.species s on s.id = sc.species_id
    where sc.country_code = 'bd' and s.checklist_version is not null;
  select count(*) into v_total_bd
    from public.species_countries where country_code = 'bd';
  raise notice 'SEED 009: checklist species with bd link=% (expect 88), total bd links=% (expect 89)',
    v_checklist_bd, v_total_bd;
end $$;
