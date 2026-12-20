-- Snake Mania enrichment round 2 gap B — seed 008d: IUCN same-taxon categories
-- Date: 2026-12-20. FILES ONLY — not applied to hosted DB, not pushed.
-- Source: IUCN Red List v2026-1 via GBIF dataset 19491596 (CC BY 4.0, DOI 10.15468/0qnb58).
-- Only same-nominal-taxon matches missed by seed 007 exact-name matching
-- (genus transfers / gender endings / orthographic / replacement name).
-- Guards: checklist taxa only, conservation IS NULL only (profiled untouched), idempotent.
-- Rows: 26. Expected after apply: conservation 3488/4252, 764 without.

update public.species s set conservation = v.cat, updated_at = now()
from (values
  ('alopecion-guttatum', 'Least Concern'),
  ('asthenodipsas-malaccana', 'Least Concern'),
  ('asthenodipsas-tropidonota', 'Data Deficient'),
  ('calliophis-bivirgatus', 'Least Concern'),
  ('compsophis-infralineatus', 'Least Concern'),
  ('elaiophis-inornatus', 'Least Concern'),
  ('elapsoidea-chelazziorum', 'Data Deficient'),
  ('euprepiophis-conspicillatus', 'Least Concern'),
  ('gyiophis-maculosus', 'Data Deficient'),
  ('hypsiscopus-plumbeus', 'Least Concern'),
  ('leptomicrurus-collaris', 'Least Concern'),
  ('leptomicrurus-narduccii', 'Least Concern'),
  ('leptomicrurus-renjifoi', 'Data Deficient'),
  ('leptomicrurus-scutiventris', 'Least Concern'),
  ('lielaphis-guentheri', 'Data Deficient'),
  ('myriopholis-parkeri', 'Data Deficient'),
  ('myriopholis-tanae', 'Data Deficient'),
  ('pseudoindotyphlops-exiguus', 'Data Deficient'),
  ('pseudoindotyphlops-porrectus', 'Least Concern'),
  ('ptyas-multicincta', 'Least Concern'),
  ('ptyas-semicarinata', 'Least Concern'),
  ('ramphotyphlops-australis', 'Least Concern'),
  ('stegonotus-philippinensis', 'Least Concern'),
  ('stegonotus-philippinus', 'Data Deficient'),
  ('thamnodynastes-longicaudus', 'Least Concern'),
  ('thelotornis-uluguruensis', 'Endangered')
) as v(slug, cat)
where s.id = v.slug and s.checklist_version is not null and s.conservation is null;
