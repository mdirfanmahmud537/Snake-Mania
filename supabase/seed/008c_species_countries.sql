-- Snake Mania — seed 008c: enrichment round 2, gap A (74 country links for 48 species)
-- Date: 2026-12-20. DRAFT FILES ONLY — no hosted DB change, no push.
-- Fills part of the remaining 55 no-country / 398 no-common-name checklist
-- species left after seed 007. Evidence tiers, per-species provenance,
-- held/rejected records and licences: ../REPORT.md and ../gap_a_data.json.
-- GUARDS: checklist taxa only (checklist_version IS NOT NULL); fills NULLs
-- only; profiled species never overwritten. Idempotent.
-- Consolidated apply order: 008a countries, 008b common names, 008c species countries, 008d IUCN, 008e venom, 008f photos.

-- Extra guard vs 007d: only species with NO existing country links at all
-- receive links, so this seed can never extend a profiled/007 species.
insert into public.species_countries (species_id, country_code)
select v.slug, v.code from (values
  ('calamaria-annamensis', 'vn'),
  ('calamophis-jobiensis', 'id'),
  ('calliophis-salitan', 'ph'),
  ('chilabothrus-schwartzi', 'bs'),
  ('chironius-vincenti', 'vc'),
  ('corallus-cookii', 'vc'),
  ('cubatyphlops-paradoxus', 'bs'),
  ('cubophis-caymanus', 'ky'),
  ('dasypeltis-albigularis', 'et'),
  ('dendrelaphis-striolatus', 'pw'),
  ('dinodon-nuiongensis', 'vn'),
  ('dinodon-zayuensis', 'cn'),
  ('dinodon-zayuensis', 'mm'),
  ('dryocalamus-tristrigatus', 'bn'),
  ('dryocalamus-tristrigatus', 'id'),
  ('dryocalamus-tristrigatus', 'my'),
  ('dryocalamus-tristrigatus', 'ph'),
  ('epictia-tenella', 'bo'),
  ('epictia-tenella', 'br'),
  ('epictia-tenella', 'gf'),
  ('epictia-tenella', 'gy'),
  ('epictia-tenella', 'pe'),
  ('epictia-tenella', 'sr'),
  ('epictia-tenella', 'tt'),
  ('epictia-tenella', 've'),
  ('euprepiophis-conspicillatus', 'jp'),
  ('euprepiophis-conspicillatus', 'ru'),
  ('hypsirhynchus-ferox', 'do'),
  ('hypsirhynchus-ferox', 'ht'),
  ('indotyphlops-gyirongensis', 'cn'),
  ('lampropeltis-floridana', 'us'),
  ('letheobia-feae', 'st'),
  ('letheobia-newtoni', 'st'),
  ('lielaphis-guentheri', 'pg'),
  ('lielaphis-slashi', 'pg'),
  ('liophidium-mayottensis', 'yt'),
  ('lycodon-effraenis', 'bn'),
  ('lycodon-effraenis', 'id'),
  ('lycodon-effraenis', 'my'),
  ('lycodon-effraenis', 'th'),
  ('lycodon-trifasciatus', 'lk'),
  ('macroprotodon-cucullatus', 'dz'),
  ('macroprotodon-cucullatus', 'eg'),
  ('macroprotodon-cucullatus', 'eh'),
  ('macroprotodon-cucullatus', 'il'),
  ('macroprotodon-cucullatus', 'ly'),
  ('macroprotodon-cucullatus', 'ps'),
  ('macroprotodon-cucullatus', 'tn'),
  ('madatyphlops-comorensis', 'km'),
  ('malayotyphlops-andyi', 'ph'),
  ('malayotyphlops-denrorum', 'ph'),
  ('metlapilcoatlus-borealis', 'mx'),
  ('nanlingophis-nvwa', 'cn'),
  ('ophiophagus-salvatana', 'ph'),
  ('ovophis-langbianus', 'vn'),
  ('pituophis-ruthveni', 'us'),
  ('pseudalsophis-slevini', 'ec'),
  ('ramphotyphlops-australis', 'au'),
  ('stegonotus-philippinensis', 'ph'),
  ('stegonotus-philippinus', 'ph'),
  ('trachischium-lalremsangai', 'in'),
  ('trachischium-lalremsangai', 'mm'),
  ('tropidolaemus-wagleri', 'id'),
  ('tropidolaemus-wagleri', 'my'),
  ('tropidolaemus-wagleri', 'sg'),
  ('tropidolaemus-wagleri', 'th'),
  ('tropidophis-bucculentus', 'um'),
  ('tropidophis-caymanensis', 'ky'),
  ('tropidophis-greenwayi', 'tc'),
  ('tropidophis-parkeri', 'ky'),
  ('tropidophis-schwartzi', 'ky'),
  ('typhlops-gonavensis', 'ht'),
  ('typhlops-lumbricalis', 'bs'),
  ('vipera-orlovi', 'ru')
) as v(slug, code)
join public.species s on s.id = v.slug and s.checklist_version is not null
where not exists (select 1 from public.species_countries sc where sc.species_id = v.slug)
on conflict do nothing;

-- verification report (expect, after 007 + 008: checklist species with
-- countries 4197 + 48 = 4245 of 4252; named 3854 + 21 = 3875)
do $$
declare v_name int; v_links int; v_sp int;
begin
  select count(*) into v_name from public.species
    where checklist_version is not null and common_name is not null;
  select count(*) into v_links from public.species_countries;
  select count(distinct sc.species_id) into v_sp from public.species_countries sc
    join public.species s on s.id = sc.species_id
    where s.checklist_version is not null;
  raise notice 'GAP A: checklist taxa with common_name=% (expect 3875), total country links=% (expect 10665 + 74 = 10739), species with countries=% (expect 4245)',
    v_name, v_links, v_sp;
end $$;
