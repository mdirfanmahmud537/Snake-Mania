-- Snake Mania — seed 008b: enrichment round 2, gap A (21 common names)
-- Date: 2026-12-20. DRAFT FILES ONLY — no hosted DB change, no push.
-- Fills part of the remaining 55 no-country / 398 no-common-name checklist
-- species left after seed 007. Evidence tiers, per-species provenance,
-- held/rejected records and licences: ../REPORT.md and ../gap_a_data.json.
-- GUARDS: checklist taxa only (checklist_version IS NOT NULL); fills NULLs
-- only; profiled species never overwritten. Idempotent.
-- Consolidated apply order: 008a countries, 008b common names, 008c species countries, 008d IUCN, 008e venom, 008f photos.

update public.species s set common_name = v.name, updated_at = now()
from (values
  ('calamaria-jinggangensis', 'Jinggang Reed Snake'),
  ('dasypeltis-albigularis', 'White-throated egg-eater'),
  ('demansia-cyanochasma', 'Desert whip snake'),
  ('dinodon-anakradaya', 'Rhade Wolf Snake'),
  ('dinodon-futsingensis', 'Futsing wolfsnake'),
  ('dinodon-liuchengchaoi', 'Sichuan Wolf Snake'),
  ('dinodon-multifasciatus', 'Ryukyu Wolf Snake'),
  ('dinodon-nuiongensis', 'Nui Ong Wolf Snake'),
  ('dinodon-pictus', 'Painted Wolf Snake'),
  ('dinodon-sidiki', 'Aceh Wolf Snake'),
  ('elaphe-druzei', 'Levant Rat Snake'),
  ('euprepiophis-conspicillatus', 'Japanese Woodsnake'),
  ('gloydius-qinlingensis', 'Qinling pitviper'),
  ('leptodeira-rhombifera', 'Rhombic cat-eyed snake'),
  ('lielaphis-aplini', 'Purari Groundsnake'),
  ('opisthotropis-cheni', 'Chen''s stream snake'),
  ('pareas-baiseensis', 'Baise slug-eating snake'),
  ('pareas-guanyinshanensis', 'Guanyinshan slug-eating snake'),
  ('ramphotyphlops-fossor', 'Hale River Blind Snake'),
  ('ramphotyphlops-vagurima', 'Mornington Blind Snake'),
  ('trimeresurus-liqibini', 'Li Qibin’s Green Pit Viper')
) as v(slug, name)
where s.id = v.slug and s.checklist_version is not null and s.common_name is null;
