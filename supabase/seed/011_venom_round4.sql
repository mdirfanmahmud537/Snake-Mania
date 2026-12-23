-- Snake Mania venom enrichment round 4 — seed 011
-- Date: 2026-12-23. PREPARED ONLY — not applied to hosted DB.
-- Apply only on the user's explicit approval (counts + swing decision in
-- enrichment/venom-round4-2026-12-23/REPORT.md). 51 of 123 rows are
-- low/low-medium dentition-inferred genus 0s (Opisthotropis 26,
-- Trachischium 11, Synophis 9, Meizodon 5) — user may reject those,
-- leaving 72 rows / 350 unknown instead of 123 / 299.
-- Rows: 123 (69 genus_inferred, 54 species_sourced; rating 0=94, 1=19, 2=9, 3=1).
-- Expected strip after apply: 1810 venomous / 2143 non-venomous / 299 unknown = 4252.
-- Guards: checklist only, rating IS NULL only, idempotent. venom type NULL.

update public.species s
set rating = v.rating, status = v.status, rating_label = v.rating_label,
    venom_basis = v.venom_basis, updated_at = now()
from (values
  ('afronatrix-anoscopus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence medium
  ('amphiesma-stolatum', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence medium
  ('amplorhinus-multimaculatus', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- confidence medium
  ('atretium-schistosum', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence low-medium
  ('bogertophis-rosaliae', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence medium
  ('bogertophis-subocularis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence medium
  ('boiruna-maculata', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- confidence medium
  ('bothrophthalmus-lineatus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence low-medium
  ('chrysopelea-rhodopleuron', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- confidence medium
  ('chrysopelea-taprobanica', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- confidence medium
  ('clonophis-kirtlandii', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence medium
  ('coluber-constrictor', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence high
  ('contia-tenuis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence medium
  ('coronelaps-lepidus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'species_sourced'),  -- confidence medium
  ('coronella-austriaca', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'species_sourced'),  -- confidence medium
  ('coronella-girondica', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence low-medium
  ('dasypeltis-confusa', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence high
  ('dasypeltis-fasciata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence high
  ('diadophis-punctatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'species_sourced'),  -- confidence medium
  ('ditaxodon-taeniatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'species_sourced'),  -- confidence medium
  ('echinanthera-cephalostriata', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence medium
  ('elapotinus-picteti', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'species_sourced'),  -- confidence medium
  ('erythrolamprus-albiventris', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence low-medium
  ('erythrolamprus-fraseri', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence low-medium
  ('erythrolamprus-juliae', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence low
  ('erythrolamprus-miliaris', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'species_sourced'),  -- confidence medium
  ('erythrolamprus-ornatus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence medium
  ('erythrolamprus-poecilogyrus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'species_sourced'),  -- confidence medium
  ('erythrolamprus-pygmaeus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence low-medium
  ('erythrolamprus-reginae', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence low
  ('erythrolamprus-taeniogaster', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence low-medium
  ('erythrolamprus-typhlus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence low-medium
  ('erythrolamprus-vitti', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence low-medium
  ('farancia-abacura', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence medium
  ('ficimia-publia', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence low-medium
  ('haitiophis-anomalus', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- confidence medium
  ('inyoka-swazicus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence medium
  ('langaha-alluaudi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence medium
  ('langaha-pseudoalluaudi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence medium
  ('limnophis-bicolor', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- confidence medium
  ('manolepis-putnami', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'species_sourced'),  -- confidence medium
  ('meizodon-coronatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('meizodon-krameri', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('meizodon-plumbiceps', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('meizodon-regularis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('meizodon-semiornatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('opheodrys-carinatus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence medium
  ('opisthotropis-alcalai', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('opisthotropis-andersonii', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('opisthotropis-atra', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('opisthotropis-cheni', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('opisthotropis-cucae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('opisthotropis-daovantieni', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('opisthotropis-durandi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('opisthotropis-guangxiensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('opisthotropis-haihaensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('opisthotropis-hanseli', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('opisthotropis-hungtai', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('opisthotropis-jacobi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('opisthotropis-kikuzatoi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('opisthotropis-kuatunensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('opisthotropis-lateralis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('opisthotropis-latouchii', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('opisthotropis-laui', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('opisthotropis-maculosa', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('opisthotropis-maxwelli', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('opisthotropis-rugosa', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('opisthotropis-shenzhenensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('opisthotropis-spenceri', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('opisthotropis-tamdaoensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('opisthotropis-typica', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('opisthotropis-voquyi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('opisthotropis-zhaoermii', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('paikwaophis-kruki', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence high
  ('poecilopholis-cameronensis', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- confidence medium
  ('pseudelaphe-flavirufa', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence medium
  ('pseudelaphe-phaescens', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence medium
  ('ptychophis-flavovirgatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'species_sourced'),  -- confidence low-medium
  ('regina-septemvittata', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence medium
  ('rhabdophis-formosanus', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- confidence medium
  ('rhabdophis-lateralis', 3, 'Venomous', 'Potentially serious effects', 'species_sourced'),  -- confidence high
  ('rhabdophis-plumbicolor', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence medium
  ('rhabdophis-swinhonis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence medium
  ('rhabdops-aquaticus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence medium
  ('rhinocheilus-lecontei', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence medium
  ('saphenophis-antioquiensis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- confidence low-medium
  ('saphenophis-atahuallpae', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- confidence low-medium
  ('saphenophis-boursieri', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- confidence low-medium
  ('saphenophis-sneiderni', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- confidence low-medium
  ('saphenophis-tristriatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- confidence low-medium
  ('scaphiophis-albopunctatus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence medium
  ('senticolis-triaspis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence medium
  ('smithophis-atemporalis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence low-medium
  ('sordellina-punctata', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence low-medium
  ('storeria-dekayi', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence medium
  ('synophis-bicolor', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low
  ('synophis-bogerti', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low
  ('synophis-calamitus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low
  ('synophis-insulomontanus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low
  ('synophis-lasallei', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low
  ('synophis-niceforomariae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low
  ('synophis-plectovertebralis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low
  ('synophis-zaheri', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low
  ('synophis-zamora', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low
  ('trachischium-apteii', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('trachischium-fuscum', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('trachischium-guentheri', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('trachischium-hmuifang', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('trachischium-laeve', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('trachischium-lalremsangai', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('trachischium-monticola', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('trachischium-nyalamense', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('trachischium-reticulata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('trachischium-sushantai', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('trachischium-tenuiceps', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- confidence low-medium
  ('virginia-valeriae', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence medium
  ('wallophis-brachyura', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- confidence low-medium
  ('xenocalamus-mechowii', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- confidence medium
  ('xenocalamus-michelli', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- confidence medium
  ('xenochrophis-vittatus', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- confidence medium
  ('xenopholis-scalaris', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- confidence medium
  ('xenopholis-undulatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- confidence medium
  ('xenopholis-werdingorum', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred')  -- confidence medium
) as v(slug, rating, status, rating_label, venom_basis)
where s.id = v.slug and s.checklist_version is not null and s.rating is null;

do $$
declare ven int; non int; unk int;
begin
  select count(*) filter (where rating > 0), count(*) filter (where rating = 0),
         count(*) filter (where rating is null)
    into ven, non, unk
    from public.species where checklist_version is not null;
  raise notice 'venom strip after seed 011: % venomous / % non-venomous / % unknown', ven, non, unk;
end $$;
