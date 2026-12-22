-- Snake Mania venom enrichment round 3 — seed 010
-- Date: 2026-12-23. PREPARED ONLY — not applied to hosted DB.
-- Apply only on the user's explicit approval for this seed (counts in report).
-- Requires migrations 024+025 (species.venom_basis incl. 'species_sourced')
-- and seeds 006+008e already applied.
-- User request 2026-12-23 ~00:57 +06: fill the 2,389 venom-unknown species
-- from verified sources ("ho den plz").
--
-- METHOD (no fabrication): genus-level inference only where a fetched
-- authoritative source states the genus-wide condition (non-venomous /
-- aglyphous / rear-fanged mildly venomous / Duvernoy system), plus
-- species-level statements from Wikipedia species articles (CC BY-SA)
-- and named exceptions in mixed genera. Mixed genera (Erythrolamprus,
-- Rhabdophis) were NOT genus-filled. Low-confidence-only genera excluded.
-- Full per-taxon provenance: 010_venom_round3_REPORT.md + assignments
-- summary in enrichment/venom-round3-2026-12-23/ (workspace).
-- venom (type) deliberately left NULL. Guards: checklist only,
-- rating IS NULL only (profiled 326 untouched), idempotent.
-- Rows: 1967 (1653 genus_inferred, 314 species_sourced; rating 0=1175, 1=374, 2=409, 3=9).
-- Expected strip after apply: 1781 venomous / 2049 non-venomous / 422 unknown = 4252.

update public.species s
set rating = v.rating, status = v.status, rating_label = v.rating_label,
    venom_basis = v.venom_basis, updated_at = now()
from (values
  ('amblyodipsas-concolor', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Amblyodipsas concolor
  ('amblyodipsas-dimidiata', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Amblyodipsas dimidiata
  ('amblyodipsas-katangensis', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Amblyodipsas katangensis
  ('amblyodipsas-microphthalma', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Amblyodipsas microphthalma
  ('amblyodipsas-polylepis', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Amblyodipsas polylepis
  ('amblyodipsas-rodhaini', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Amblyodipsas rodhaini
  ('amblyodipsas-teitana', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Amblyodipsas teitana
  ('amblyodipsas-unicolor', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Amblyodipsas unicolor
  ('amblyodipsas-ventrimaculata', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Amblyodipsas ventrimaculata
  ('aparallactus-capensis', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Aparallactus capensis
  ('aparallactus-guentheri', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Aparallactus guentheri
  ('aparallactus-jacksonii', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Aparallactus jacksonii
  ('aparallactus-lineatus', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Aparallactus lineatus
  ('aparallactus-lunulatus', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Aparallactus lunulatus
  ('aparallactus-modestus', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Aparallactus modestus
  ('aparallactus-moeruensis', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Aparallactus moeruensis
  ('aparallactus-niger', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Aparallactus niger
  ('aparallactus-nigriceps', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Aparallactus nigriceps
  ('aparallactus-turneri', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Aparallactus turneri
  ('aparallactus-werneri', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Aparallactus werneri
  ('chilorhinophis-butleri', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Chilorhinophis butleri
  ('chilorhinophis-gerardi', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Chilorhinophis gerardi
  ('hypoptophis-wilsonii', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Hypoptophis wilsonii
  ('polemon-acanthias', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Polemon acanthias
  ('polemon-ater', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Polemon ater
  ('polemon-barthii', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Polemon barthii
  ('polemon-bocourti', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Polemon bocourti
  ('polemon-christyi', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Polemon christyi
  ('polemon-collaris', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Polemon collaris
  ('polemon-fulvicollis', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Polemon fulvicollis
  ('polemon-gabonensis', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Polemon gabonensis
  ('polemon-gracilis', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Polemon gracilis
  ('polemon-graueri', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Polemon graueri
  ('polemon-griseiceps', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Polemon griseiceps
  ('polemon-neuwiedi', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Polemon neuwiedi
  ('polemon-notatus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Polemon notatus
  ('polemon-robustus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Polemon robustus
  ('xenocalamus-bicolor', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Xenocalamus bicolor
  ('xenocalamus-sabiensis', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Xenocalamus sabiensis
  ('xenocalamus-transvaalensis', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Xenocalamus transvaalensis
  ('adelphicos-daryi', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Adelphicos daryi
  ('adelphicos-ibarrorum', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Adelphicos ibarrorum
  ('adelphicos-latifasciatum', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Adelphicos latifasciatum
  ('adelphicos-newmanorum', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Adelphicos newmanorum
  ('adelphicos-nigrilatum', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Adelphicos nigrilatum
  ('adelphicos-quadrivirgatum', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Adelphicos quadrivirgatum
  ('adelphicos-sargii', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Adelphicos sargii
  ('adelphicos-veraepacis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Adelphicos veraepacis
  ('adelphicos-visoninum', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Adelphicos visoninum
  ('ahaetulla-anomala', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Ahaetulla anomala
  ('ahaetulla-borealis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Ahaetulla borealis
  ('ahaetulla-dispar', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'species_sourced'),  -- Ahaetulla dispar
  ('ahaetulla-farnsworthi', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Ahaetulla farnsworthi
  ('ahaetulla-fasciolata', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Ahaetulla fasciolata
  ('ahaetulla-flavescens', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Ahaetulla flavescens
  ('ahaetulla-fronticincta', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'species_sourced'),  -- Ahaetulla fronticincta
  ('ahaetulla-fusca', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Ahaetulla fusca
  ('ahaetulla-isabellina', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Ahaetulla isabellina
  ('ahaetulla-laudankia', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Ahaetulla laudankia
  ('ahaetulla-longirostris', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Ahaetulla longirostris
  ('ahaetulla-malabarica', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Ahaetulla malabarica
  ('ahaetulla-mycterizans', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Ahaetulla mycterizans
  ('ahaetulla-oxyrhynca', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Ahaetulla oxyrhynca
  ('ahaetulla-perroteti', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Ahaetulla perroteti
  ('ahaetulla-rufusoculara', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Ahaetulla rufusoculara
  ('ahaetulla-sahyadrensis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Ahaetulla sahyadrensis
  ('ahaetulla-travancorica', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Ahaetulla travancorica
  ('alsophis-antiguae', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Alsophis antiguae
  ('alsophis-antillensis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Alsophis antillensis
  ('alsophis-danforthi', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Alsophis danforthi
  ('alsophis-manselli', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Alsophis manselli
  ('alsophis-rijgersmaei', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Alsophis rijgersmaei
  ('alsophis-rufiventris', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Alsophis rufiventris
  ('alsophis-sanctonum', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Alsophis sanctonum
  ('alsophis-sibonius', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Alsophis sibonius
  ('amphiesma-monticola', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Amphiesma monticola
  ('apostolepis-adhara', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Apostolepis adhara
  ('apostolepis-albicollaris', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Apostolepis albicollaris
  ('apostolepis-ambiniger', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Apostolepis ambiniger
  ('apostolepis-arenaria', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Apostolepis arenaria
  ('apostolepis-assimilis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Apostolepis assimilis
  ('apostolepis-borellii', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Apostolepis borellii
  ('apostolepis-breviceps', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Apostolepis breviceps
  ('apostolepis-cearensis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Apostolepis cearensis
  ('apostolepis-christineae', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Apostolepis christineae
  ('apostolepis-dimidiata', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Apostolepis dimidiata
  ('apostolepis-dorbignyi', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Apostolepis dorbignyi
  ('apostolepis-flavotorquata', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Apostolepis flavotorquata
  ('apostolepis-gaboi', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Apostolepis gaboi
  ('apostolepis-goiasensis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Apostolepis goiasensis
  ('apostolepis-intermedia', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Apostolepis intermedia
  ('apostolepis-kikoi', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Apostolepis kikoi
  ('apostolepis-lineata', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Apostolepis lineata
  ('apostolepis-longicaudata', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Apostolepis longicaudata
  ('apostolepis-multicincta', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Apostolepis multicincta
  ('apostolepis-nelsonjorgei', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Apostolepis nelsonjorgei
  ('apostolepis-niceforoi', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Apostolepis niceforoi
  ('apostolepis-nigrolineata', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Apostolepis nigrolineata
  ('apostolepis-nigroterminata', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Apostolepis nigroterminata
  ('apostolepis-phillipsae', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Apostolepis phillipsae
  ('apostolepis-polylepis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Apostolepis polylepis
  ('apostolepis-pymi', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Apostolepis pymi
  ('apostolepis-quinquelineata', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Apostolepis quinquelineata
  ('apostolepis-quirogai', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Apostolepis quirogai
  ('apostolepis-rondoni', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Apostolepis rondoni
  ('apostolepis-sanctaeritae', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Apostolepis sanctaeritae
  ('apostolepis-serrana', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Apostolepis serrana
  ('apostolepis-striata', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Apostolepis striata
  ('apostolepis-tenuis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Apostolepis tenuis
  ('apostolepis-thalesdelemai', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Apostolepis thalesdelemai
  ('apostolepis-underwoodi', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Apostolepis underwoodi
  ('apostolepis-vittata', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Apostolepis vittata
  ('arizona-elegans', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Arizona elegans
  ('arizona-occidentalis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Arizona occidentalis
  ('arizona-pacata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Arizona pacata
  ('arrhyton-ainictum', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Arrhyton ainictum
  ('arrhyton-albicollum', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Arrhyton albicollum
  ('arrhyton-dolichura', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Arrhyton dolichura
  ('arrhyton-procerum', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Arrhyton procerum
  ('arrhyton-redimitum', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Arrhyton redimitum
  ('arrhyton-supernum', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Arrhyton supernum
  ('arrhyton-taeniatum', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Arrhyton taeniatum
  ('arrhyton-tanyplectum', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Arrhyton tanyplectum
  ('arrhyton-vittatum', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Arrhyton vittatum
  ('aspidura-brachyorrhos', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Aspidura brachyorrhos
  ('aspidura-ceylonensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Aspidura ceylonensis
  ('aspidura-copei', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Aspidura copei
  ('aspidura-deraniyagalae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Aspidura deraniyagalae
  ('aspidura-desilvai', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Aspidura desilvai
  ('aspidura-drummondhayi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Aspidura drummondhayi
  ('aspidura-guentheri', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Aspidura guentheri
  ('aspidura-ravanai', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Aspidura ravanai
  ('aspidura-trachyprocta', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Aspidura trachyprocta
  ('atractus-aboiporu', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus aboiporu
  ('atractus-acheronius', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus acheronius
  ('atractus-akerios', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus akerios
  ('atractus-albuquerquei', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus albuquerquei
  ('atractus-alphonsehogei', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus alphonsehogei
  ('atractus-altagratiae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus altagratiae
  ('atractus-alytogrammus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus alytogrammus
  ('atractus-andinus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus andinus
  ('atractus-apophis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus apophis
  ('atractus-arangoi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus arangoi
  ('atractus-atlas', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus atlas
  ('atractus-atratus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus atratus
  ('atractus-attenuatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus attenuatus
  ('atractus-avernus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus avernus
  ('atractus-ayeush', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus ayeush
  ('atractus-badius', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus badius
  ('atractus-biseriatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus biseriatus
  ('atractus-bocki', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus bocki
  ('atractus-bocourti', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus bocourti
  ('atractus-boimirim', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus boimirim
  ('atractus-boulengerii', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus boulengerii
  ('atractus-caete', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus caete
  ('atractus-careolepis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus careolepis
  ('atractus-carrioni', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus carrioni
  ('atractus-caxiuana', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus caxiuana
  ('atractus-cerberus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus cerberus
  ('atractus-charitoae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus charitoae
  ('atractus-chthonius', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus chthonius
  ('atractus-clarki', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus clarki
  ('atractus-collaris', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus collaris
  ('atractus-crassicaudatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus crassicaudatus
  ('atractus-dapsilis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus dapsilis
  ('atractus-darienensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus darienensis
  ('atractus-dativus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus dativus
  ('atractus-depressiocellus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus depressiocellus
  ('atractus-discovery', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus discovery
  ('atractus-duboisi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus duboisi
  ('atractus-duidensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus duidensis
  ('atractus-dunni', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus dunni
  ('atractus-echidna', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus echidna
  ('atractus-ecuadorensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus ecuadorensis
  ('atractus-edioi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus edioi
  ('atractus-elaps', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus elaps
  ('atractus-emigdioi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus emigdioi
  ('atractus-emmeli', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus emmeli
  ('atractus-erythromelas', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus erythromelas
  ('atractus-esepe', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus esepe
  ('atractus-favae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus favae
  ('atractus-flammigerus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus flammigerus
  ('atractus-franciscopaivai', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus franciscopaivai
  ('atractus-francoi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus francoi
  ('atractus-fuliginosus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus fuliginosus
  ('atractus-gaigeae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus gaigeae
  ('atractus-gigas', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus gigas
  ('atractus-guentheri', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus guentheri
  ('atractus-heliobelluomini', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus heliobelluomini
  ('atractus-heyeri', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus heyeri
  ('atractus-hoogmoedi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus hoogmoedi
  ('atractus-hostilitractus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus hostilitractus
  ('atractus-imperfectus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus imperfectus
  ('atractus-indistinctus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus indistinctus
  ('atractus-insipidus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus insipidus
  ('atractus-iridescens', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus iridescens
  ('atractus-lancinii', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus lancinii
  ('atractus-lasallei', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus lasallei
  ('atractus-latifrons', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus latifrons
  ('atractus-lehmanni', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus lehmanni
  ('atractus-loveridgei', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus loveridgei
  ('atractus-macondo', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus macondo
  ('atractus-maculatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus maculatus
  ('atractus-major', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus major
  ('atractus-manizalesensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus manizalesensis
  ('atractus-mariselae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus mariselae
  ('atractus-marthae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus marthae
  ('atractus-matthewi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus matthewi
  ('atractus-medusa', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus medusa
  ('atractus-melanogaster', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus melanogaster
  ('atractus-melas', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus melas
  ('atractus-meridensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus meridensis
  ('atractus-michaelsabini', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus michaelsabini
  ('atractus-micheleae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus micheleae
  ('atractus-microrhynchus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus microrhynchus
  ('atractus-modestus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus modestus
  ('atractus-muisca', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus muisca
  ('atractus-multicinctus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus multicinctus
  ('atractus-multidentatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus multidentatus
  ('atractus-nasutus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus nasutus
  ('atractus-natans', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus natans
  ('atractus-nawa', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus nawa
  ('atractus-nemosophis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus nemosophis
  ('atractus-nicefori', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus nicefori
  ('atractus-nigricaudus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus nigricaudus
  ('atractus-nigriventris', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus nigriventris
  ('atractus-obesus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus obesus
  ('atractus-obtusirostris', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus obtusirostris
  ('atractus-occidentalis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus occidentalis
  ('atractus-occipitoalbus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus occipitoalbus
  ('atractus-oculotemporalis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus oculotemporalis
  ('atractus-orcesi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus orcesi
  ('atractus-pachacamac', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus pachacamac
  ('atractus-paisa', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus paisa
  ('atractus-pamplonensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus pamplonensis
  ('atractus-pantostictus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus pantostictus
  ('atractus-paraguayensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus paraguayensis
  ('atractus-paucidens', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus paucidens
  ('atractus-pauciscutatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus pauciscutatus
  ('atractus-paulus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus paulus
  ('atractus-pearti', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus pearti
  ('atractus-peruvianus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus peruvianus
  ('atractus-poeppigi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus poeppigi
  ('atractus-potschi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus potschi
  ('atractus-punctiventris', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Atractus punctiventris
  ('atractus-resplendens', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus resplendens
  ('atractus-reticulatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus reticulatus
  ('atractus-riveroi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus riveroi
  ('atractus-ronnie', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus ronnie
  ('atractus-roulei', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus roulei
  ('atractus-sanctaemartae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus sanctaemartae
  ('atractus-sanguineus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus sanguineus
  ('atractus-savagei', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus savagei
  ('atractus-schach', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus schach
  ('atractus-serranus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus serranus
  ('atractus-snethlageae', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Atractus snethlageae
  ('atractus-spinalis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus spinalis
  ('atractus-steyermarki', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus steyermarki
  ('atractus-stygius', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus stygius
  ('atractus-surucucu', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus surucucu
  ('atractus-tamessari', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus tamessari
  ('atractus-taphorni', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus taphorni
  ('atractus-tartarus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus tartarus
  ('atractus-thalesdelemai', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus thalesdelemai
  ('atractus-titanicus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus titanicus
  ('atractus-torquatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus torquatus
  ('atractus-touzeti', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus touzeti
  ('atractus-trefauti', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus trefauti
  ('atractus-trihedrurus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus trihedrurus
  ('atractus-trilineatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus trilineatus
  ('atractus-tritono', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus tritono
  ('atractus-turikensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus turikensis
  ('atractus-typhon', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus typhon
  ('atractus-ukupacha', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus ukupacha
  ('atractus-uroborus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus uroborus
  ('atractus-variegatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus variegatus
  ('atractus-ventrimaculatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus ventrimaculatus
  ('atractus-vertebralis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus vertebralis
  ('atractus-vittatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus vittatus
  ('atractus-wagleri', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus wagleri
  ('atractus-werneri', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus werneri
  ('atractus-xaxi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus xaxi
  ('atractus-zebrinus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus zebrinus
  ('atractus-zgap', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus zgap
  ('atractus-zidoki', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Atractus zidoki
  ('boiga-andamanensis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Boiga andamanensis
  ('boiga-angulata', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Boiga angulata
  ('boiga-barnesii', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Boiga barnesii
  ('boiga-beddomei', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Boiga beddomei
  ('boiga-bengkuluensis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Boiga bengkuluensis
  ('boiga-bourreti', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Boiga bourreti
  ('boiga-ceylonensis', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Boiga ceylonensis
  ('boiga-cyanea', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Boiga cyanea
  ('boiga-dightoni', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Boiga dightoni
  ('boiga-drapiezii', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Boiga drapiezii
  ('boiga-flaviviridis', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Boiga flaviviridis
  ('boiga-gocool', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Boiga gocool
  ('boiga-guangxiensis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Boiga guangxiensis
  ('boiga-hoeseli', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Boiga hoeseli
  ('boiga-jaspidea', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Boiga jaspidea
  ('boiga-kraepelini', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Boiga kraepelini
  ('boiga-melanota', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Boiga melanota
  ('boiga-multifasciata', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Boiga multifasciata
  ('boiga-multomaculata', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Boiga multomaculata
  ('boiga-nigriceps', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Boiga nigriceps
  ('boiga-nuchalis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Boiga nuchalis
  ('boiga-quincunciata', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Boiga quincunciata
  ('boiga-ranawanei', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Boiga ranawanei
  ('boiga-saengsomi', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Boiga saengsomi
  ('boiga-schultzei', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Boiga schultzei
  ('boiga-siamensis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Boiga siamensis
  ('boiga-stoliczkae', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Boiga stoliczkae
  ('boiga-tanahjampeana', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Boiga tanahjampeana
  ('boiga-thackerayi', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Boiga thackerayi
  ('boiga-wallachi', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Boiga wallachi
  ('boiga-westermanni', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Boiga westermanni
  ('borikenophis-portoricensis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Borikenophis portoricensis
  ('borikenophis-prymnus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Borikenophis prymnus
  ('borikenophis-sanctaecrucis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Borikenophis sanctaecrucis
  ('borikenophis-variegatus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Borikenophis variegatus
  ('calamaria-abramovi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria abramovi
  ('calamaria-abstrusa', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria abstrusa
  ('calamaria-acutirostris', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria acutirostris
  ('calamaria-albiventer', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria albiventer
  ('calamaria-alcalai', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria alcalai
  ('calamaria-alidae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria alidae
  ('calamaria-andersoni', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria andersoni
  ('calamaria-annamensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria annamensis
  ('calamaria-apraeocularis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria apraeocularis
  ('calamaria-arcana', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria arcana
  ('calamaria-banggaiensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria banggaiensis
  ('calamaria-battersbyi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria battersbyi
  ('calamaria-berezowskii', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria berezowskii
  ('calamaria-bicolor', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria bicolor
  ('calamaria-bitorques', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria bitorques
  ('calamaria-boesemani', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria boesemani
  ('calamaria-borneensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria borneensis
  ('calamaria-brongersmai', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria brongersmai
  ('calamaria-buchi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria buchi
  ('calamaria-butonensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria butonensis
  ('calamaria-ceramensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria ceramensis
  ('calamaria-concolor', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria concolor
  ('calamaria-crassa', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria crassa
  ('calamaria-curta', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria curta
  ('calamaria-doederleini', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria doederleini
  ('calamaria-dominici', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria dominici
  ('calamaria-eiselti', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria eiselti
  ('calamaria-everetti', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria everetti
  ('calamaria-forcarti', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria forcarti
  ('calamaria-garoensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria garoensis
  ('calamaria-gervaisii', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Calamaria gervaisii
  ('calamaria-gialaiensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria gialaiensis
  ('calamaria-grabowskyi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria grabowskyi
  ('calamaria-gracillima', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria gracillima
  ('calamaria-griswoldi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria griswoldi
  ('calamaria-hilleniusi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria hilleniusi
  ('calamaria-hunanensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria hunanensis
  ('calamaria-incredibilis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria incredibilis
  ('calamaria-ingeri', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria ingeri
  ('calamaria-javanica', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria javanica
  ('calamaria-jinggangensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria jinggangensis
  ('calamaria-joloensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria joloensis
  ('calamaria-lateralis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria lateralis
  ('calamaria-lautensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria lautensis
  ('calamaria-leucogaster', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria leucogaster
  ('calamaria-linnaei', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria linnaei
  ('calamaria-longirostris', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria longirostris
  ('calamaria-lovii', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria lovii
  ('calamaria-lumbricoidea', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria lumbricoidea
  ('calamaria-lumholtzi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria lumholtzi
  ('calamaria-margaritophora', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria margaritophora
  ('calamaria-mecheli', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria mecheli
  ('calamaria-melanota', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria melanota
  ('calamaria-mizoramensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria mizoramensis
  ('calamaria-modesta', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria modesta
  ('calamaria-muelleri', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria muelleri
  ('calamaria-nebulosa', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria nebulosa
  ('calamaria-nuchalis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria nuchalis
  ('calamaria-palavanensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria palavanensis
  ('calamaria-pavimentata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria pavimentata
  ('calamaria-pfefferi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria pfefferi
  ('calamaria-prakkei', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria prakkei
  ('calamaria-rebentischi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria rebentischi
  ('calamaria-sangi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria sangi
  ('calamaria-schlegeli', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Calamaria schlegeli
  ('calamaria-schmidti', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria schmidti
  ('calamaria-septentrionalis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria septentrionalis
  ('calamaria-similis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria similis
  ('calamaria-strigiventris', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria strigiventris
  ('calamaria-suluensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria suluensis
  ('calamaria-sumatrana', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria sumatrana
  ('calamaria-synergis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria synergis
  ('calamaria-thanhi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria thanhi
  ('calamaria-ulmeri', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria ulmeri
  ('calamaria-virgulata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria virgulata
  ('calamaria-yunnanensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Calamaria yunnanensis
  ('carphophis-amoenus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Carphophis amoenus
  ('carphophis-vermis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Carphophis vermis
  ('cemophora-coccinea', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Cemophora coccinea
  ('cemophora-lineri', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Cemophora lineri
  ('chersodromus-australis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Chersodromus australis
  ('chersodromus-liebmanni', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Chersodromus liebmanni
  ('chersodromus-nigrum', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Chersodromus nigrum
  ('chersodromus-rubriventris', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Chersodromus rubriventris
  ('chironius-bicarinatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Chironius bicarinatus
  ('chironius-brazili', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Chironius brazili
  ('chironius-carinatus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Chironius carinatus
  ('chironius-challenger', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Chironius challenger
  ('chironius-cochranae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Chironius cochranae
  ('chironius-diamantina', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Chironius diamantina
  ('chironius-dracomaris', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Chironius dracomaris
  ('chironius-exoletus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Chironius exoletus
  ('chironius-flavolineatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Chironius flavolineatus
  ('chironius-flavopictus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Chironius flavopictus
  ('chironius-foveatus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Chironius foveatus
  ('chironius-fuscus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Chironius fuscus
  ('chironius-gouveai', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Chironius gouveai
  ('chironius-grandisquamis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Chironius grandisquamis
  ('chironius-laevicollis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Chironius laevicollis
  ('chironius-laurenti', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Chironius laurenti
  ('chironius-leucometapus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Chironius leucometapus
  ('chironius-maculoventris', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Chironius maculoventris
  ('chironius-monticola', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Chironius monticola
  ('chironius-multiventris', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Chironius multiventris
  ('chironius-nigelnoriegai', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Chironius nigelnoriegai
  ('chironius-quadricarinatus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Chironius quadricarinatus
  ('chironius-scurrula', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Chironius scurrula
  ('chironius-septentrionalis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Chironius septentrionalis
  ('chironius-spixii', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Chironius spixii
  ('chironius-vincenti', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Chironius vincenti
  ('chironius-whipala', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Chironius whipala
  ('chironius-xaraes', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Chironius xaraes
  ('chlorosoma-dunupyana', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Chlorosoma dunupyana
  ('chlorosoma-laticeps', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Chlorosoma laticeps
  ('chlorosoma-viridissimum', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Chlorosoma viridissimum
  ('clelia-clelia', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Clelia clelia
  ('clelia-equatoriana', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Clelia equatoriana
  ('clelia-errabunda', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Clelia errabunda
  ('clelia-hussami', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Clelia hussami
  ('clelia-langeri', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Clelia langeri
  ('clelia-plumbea', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Clelia plumbea
  ('clelia-scytalina', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Clelia scytalina
  ('coelognathus-enganensis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Coelognathus enganensis
  ('coelognathus-erythrurus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Coelognathus erythrurus
  ('coelognathus-flavolineatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Coelognathus flavolineatus
  ('coelognathus-helena', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Coelognathus helena
  ('coelognathus-philippinus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Coelognathus philippinus
  ('coelognathus-radiatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Coelognathus radiatus
  ('coelognathus-subradiatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Coelognathus subradiatus
  ('coniophanes-alvarezi', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Coniophanes alvarezi
  ('coniophanes-andresensis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Coniophanes andresensis
  ('coniophanes-bipunctatus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Coniophanes bipunctatus
  ('coniophanes-dromiciformis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Coniophanes dromiciformis
  ('coniophanes-fissidens', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Coniophanes fissidens
  ('coniophanes-imperialis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Coniophanes imperialis
  ('coniophanes-joanae', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Coniophanes joanae
  ('coniophanes-lateritius', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Coniophanes lateritius
  ('coniophanes-longinquus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Coniophanes longinquus
  ('coniophanes-melanocephalus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Coniophanes melanocephalus
  ('coniophanes-meridanus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Coniophanes meridanus
  ('coniophanes-michoacanensis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Coniophanes michoacanensis
  ('coniophanes-piceivittis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Coniophanes piceivittis
  ('coniophanes-quinquevittatus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Coniophanes quinquevittatus
  ('coniophanes-schmidti', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Coniophanes schmidti
  ('coniophanes-taeniata', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Coniophanes taeniata
  ('coniophanes-taylori', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Coniophanes taylori
  ('conophis-lineatus', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Conophis lineatus
  ('conopsis-acuta', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Conopsis acuta
  ('conopsis-amphisticha', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Conopsis amphisticha
  ('conopsis-biserialis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Conopsis biserialis
  ('conopsis-lineata', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Conopsis lineata
  ('conopsis-megalodon', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Conopsis megalodon
  ('conopsis-nasus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Conopsis nasus
  ('crotaphopeltis-barotseensis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Crotaphopeltis barotseensis
  ('crotaphopeltis-braestrupi', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Crotaphopeltis braestrupi
  ('crotaphopeltis-degeni', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Crotaphopeltis degeni
  ('crotaphopeltis-hippocrepis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Crotaphopeltis hippocrepis
  ('crotaphopeltis-hotamboeia', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Crotaphopeltis hotamboeia
  ('crotaphopeltis-tornieri', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Crotaphopeltis tornieri
  ('cubophis-brooksi', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Cubophis brooksi
  ('cubophis-cantherigerus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Cubophis cantherigerus
  ('cubophis-caymanus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Cubophis caymanus
  ('cubophis-fuscicauda', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Cubophis fuscicauda
  ('cubophis-ruttyi', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Cubophis ruttyi
  ('cubophis-vudii', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Cubophis vudii
  ('dasypeltis-abyssina', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dasypeltis abyssina
  ('dasypeltis-albigularis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dasypeltis albigularis
  ('dasypeltis-arabica', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dasypeltis arabica
  ('dasypeltis-bazi', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dasypeltis bazi
  ('dasypeltis-congolensis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dasypeltis congolensis
  ('dasypeltis-crucifera', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dasypeltis crucifera
  ('dasypeltis-gansi', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dasypeltis gansi
  ('dasypeltis-inornata', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dasypeltis inornata
  ('dasypeltis-latericia', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dasypeltis latericia
  ('dasypeltis-loveridgei', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dasypeltis loveridgei
  ('dasypeltis-palmarum', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dasypeltis palmarum
  ('dasypeltis-parascabra', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dasypeltis parascabra
  ('dasypeltis-sahelensis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dasypeltis sahelensis
  ('dasypeltis-taylori', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dasypeltis taylori
  ('dendrelaphis-andamanensis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis andamanensis
  ('dendrelaphis-anthracina', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis anthracina
  ('dendrelaphis-ashoki', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis ashoki
  ('dendrelaphis-atra', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis atra
  ('dendrelaphis-bifrenalis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis bifrenalis
  ('dendrelaphis-biloreatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis biloreatus
  ('dendrelaphis-binhi', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis binhi
  ('dendrelaphis-calligaster', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis calligaster
  ('dendrelaphis-caudolineatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis caudolineatus
  ('dendrelaphis-caudolineolatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis caudolineolatus
  ('dendrelaphis-chairecacos', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis chairecacos
  ('dendrelaphis-cyanochloris', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis cyanochloris
  ('dendrelaphis-effrenis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis effrenis
  ('dendrelaphis-flavescens', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis flavescens
  ('dendrelaphis-formosus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis formosus
  ('dendrelaphis-fuliginosus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis fuliginosus
  ('dendrelaphis-gastrostictus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis gastrostictus
  ('dendrelaphis-girii', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis girii
  ('dendrelaphis-grandoculis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis grandoculis
  ('dendrelaphis-grismeri', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis grismeri
  ('dendrelaphis-haasi', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis haasi
  ('dendrelaphis-hollinrakei', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis hollinrakei
  ('dendrelaphis-humayuni', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis humayuni
  ('dendrelaphis-inornatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis inornatus
  ('dendrelaphis-keiensis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis keiensis
  ('dendrelaphis-kopsteini', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis kopsteini
  ('dendrelaphis-levitoni', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis levitoni
  ('dendrelaphis-lineolatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis lineolatus
  ('dendrelaphis-lorentzii', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis lorentzii
  ('dendrelaphis-luzonensis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis luzonensis
  ('dendrelaphis-macrops', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis macrops
  ('dendrelaphis-marenae', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis marenae
  ('dendrelaphis-melanarkys', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis melanarkys
  ('dendrelaphis-modestus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis modestus
  ('dendrelaphis-ngansonensis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis ngansonensis
  ('dendrelaphis-nigroserratus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis nigroserratus
  ('dendrelaphis-oliveri', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis oliveri
  ('dendrelaphis-papuensis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis papuensis
  ('dendrelaphis-philippinensis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis philippinensis
  ('dendrelaphis-pictus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis pictus
  ('dendrelaphis-proarchos', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis proarchos
  ('dendrelaphis-punctulatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis punctulatus
  ('dendrelaphis-roseni', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis roseni
  ('dendrelaphis-schokari', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis schokari
  ('dendrelaphis-striatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis striatus
  ('dendrelaphis-striolatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis striolatus
  ('dendrelaphis-subocularis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis subocularis
  ('dendrelaphis-terrificus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis terrificus
  ('dendrelaphis-thasuni', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis thasuni
  ('dendrelaphis-tristis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dendrelaphis tristis
  ('dendrelaphis-underwoodi', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis underwoodi
  ('dendrelaphis-vogeli', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis vogeli
  ('dendrelaphis-walli', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis walli
  ('dendrelaphis-wickrorum', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dendrelaphis wickrorum
  ('dendrophidion-apharocybe', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dendrophidion apharocybe
  ('dendrophidion-atlantica', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dendrophidion atlantica
  ('dendrophidion-boshelli', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dendrophidion boshelli
  ('dendrophidion-brunneum', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dendrophidion brunneum
  ('dendrophidion-clarkii', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dendrophidion clarkii
  ('dendrophidion-crybelum', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dendrophidion crybelum
  ('dendrophidion-graciliverpa', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dendrophidion graciliverpa
  ('dendrophidion-nuchale', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dendrophidion nuchale
  ('dendrophidion-prolixum', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dendrophidion prolixum
  ('dendrophidion-rufiterminorum', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dendrophidion rufiterminorum
  ('dendrophidion-vinitor', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dendrophidion vinitor
  ('dinodon-anakradaya', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dinodon anakradaya
  ('dinodon-banksi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dinodon banksi
  ('dinodon-butleri', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dinodon butleri
  ('dinodon-calcarophilus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dinodon calcarophilus
  ('dinodon-cardamomensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dinodon cardamomensis
  ('dinodon-cathaya', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dinodon cathaya
  ('dinodon-cavernicolus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dinodon cavernicolus
  ('dinodon-chapaensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dinodon chapaensis
  ('dinodon-davidi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dinodon davidi
  ('dinodon-duytan', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dinodon duytan
  ('dinodon-fasciatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dinodon fasciatus
  ('dinodon-flavozonatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dinodon flavozonatus
  ('dinodon-futsingensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dinodon futsingensis
  ('dinodon-gammiei', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dinodon gammiei
  ('dinodon-gongshan', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dinodon gongshan
  ('dinodon-latifasciatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dinodon latifasciatus
  ('dinodon-liuchengchaoi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dinodon liuchengchaoi
  ('dinodon-multifasciatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dinodon multifasciatus
  ('dinodon-multizonatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dinodon multizonatus
  ('dinodon-nuiongensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dinodon nuiongensis
  ('dinodon-obvelatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dinodon obvelatus
  ('dinodon-pictus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dinodon pictus
  ('dinodon-poyarkovi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dinodon poyarkovi
  ('dinodon-rosozonatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dinodon rosozonatus
  ('dinodon-rufozonatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dinodon rufozonatus
  ('dinodon-ruhstrati', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dinodon ruhstrati
  ('dinodon-sealei', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dinodon sealei
  ('dinodon-septentrionalis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dinodon septentrionalis
  ('dinodon-serratus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dinodon serratus
  ('dinodon-sidiki', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dinodon sidiki
  ('dinodon-subcinctus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dinodon subcinctus
  ('dinodon-synaptor', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dinodon synaptor
  ('dinodon-yunnanensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dinodon yunnanensis
  ('dinodon-zayuensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dinodon zayuensis
  ('dinodon-zoosvictoriae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dinodon zoosvictoriae
  ('dipsadoboa-aulica', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Dipsadoboa aulica
  ('dipsadoboa-brevirostris', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsadoboa brevirostris
  ('dipsadoboa-duchesnii', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsadoboa duchesnii
  ('dipsadoboa-flavida', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsadoboa flavida
  ('dipsadoboa-kageleri', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsadoboa kageleri
  ('dipsadoboa-montisilva', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsadoboa montisilva
  ('dipsadoboa-shrevei', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsadoboa shrevei
  ('dipsadoboa-underwoodi', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsadoboa underwoodi
  ('dipsadoboa-unicolor', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsadoboa unicolor
  ('dipsadoboa-viridis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsadoboa viridis
  ('dipsadoboa-weileri', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsadoboa weileri
  ('dipsadoboa-werneri', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsadoboa werneri
  ('dipsas-albifrons', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas albifrons
  ('dipsas-alternans', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas alternans
  ('dipsas-andiana', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas andiana
  ('dipsas-aparatiritos', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas aparatiritos
  ('dipsas-articulata', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas articulata
  ('dipsas-baliomelas', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas baliomelas
  ('dipsas-bicolor', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas bicolor
  ('dipsas-bobridgelyi', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas bobridgelyi
  ('dipsas-bothropoides', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas bothropoides
  ('dipsas-brevifacies', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas brevifacies
  ('dipsas-bucephala', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas bucephala
  ('dipsas-catesbyi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dipsas catesbyi
  ('dipsas-chaparensis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas chaparensis
  ('dipsas-cisticeps', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas cisticeps
  ('dipsas-copei', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas copei
  ('dipsas-elegans', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas elegans
  ('dipsas-ellipsifera', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas ellipsifera
  ('dipsas-gaigeae', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas gaigeae
  ('dipsas-georgejetti', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas georgejetti
  ('dipsas-gracilis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas gracilis
  ('dipsas-incerta', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas incerta
  ('dipsas-indica', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dipsas indica
  ('dipsas-jamespetersi', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas jamespetersi
  ('dipsas-klebbai', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas klebbai
  ('dipsas-latifrontalis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas latifrontalis
  ('dipsas-lavillai', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas lavillai
  ('dipsas-maxillaris', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas maxillaris
  ('dipsas-mikanii', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dipsas mikanii
  ('dipsas-neuwiedi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dipsas neuwiedi
  ('dipsas-nicholsi', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas nicholsi
  ('dipsas-oligozonata', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas oligozonata
  ('dipsas-oneilli', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dipsas oneilli
  ('dipsas-oreas', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas oreas
  ('dipsas-oswaldobaezi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dipsas oswaldobaezi
  ('dipsas-pakaraima', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dipsas pakaraima
  ('dipsas-palmeri', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas palmeri
  ('dipsas-pavonina', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dipsas pavonina
  ('dipsas-peruana', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dipsas peruana
  ('dipsas-praeornata', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas praeornata
  ('dipsas-pratti', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dipsas pratti
  ('dipsas-sanctijoannis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas sanctijoannis
  ('dipsas-sazimai', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas sazimai
  ('dipsas-schunkii', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas schunkii
  ('dipsas-temporalis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dipsas temporalis
  ('dipsas-tenuissima', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas tenuissima
  ('dipsas-trinitatis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dipsas trinitatis
  ('dipsas-turgida', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas turgida
  ('dipsas-vagrans', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas vagrans
  ('dipsas-vagus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas vagus
  ('dipsas-variegata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dipsas variegata
  ('dipsas-ventrimaculata', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas ventrimaculata
  ('dipsas-vermiculata', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas vermiculata
  ('dipsas-viguieri', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas viguieri
  ('dipsas-welborni', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas welborni
  ('dipsas-williamsi', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Dipsas williamsi
  ('dispholidus-pembae', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Dispholidus pembae
  ('dispholidus-punctatus', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Dispholidus punctatus
  ('dolichophis-andreanus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dolichophis andreanus
  ('dolichophis-caspius', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dolichophis caspius
  ('dolichophis-jugularis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dolichophis jugularis
  ('dolichophis-schmidti', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dolichophis schmidti
  ('drymarchon-caudomaculatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Drymarchon caudomaculatus
  ('drymarchon-corais', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Drymarchon corais
  ('drymarchon-margaritae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Drymarchon margaritae
  ('drymarchon-melanurus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Drymarchon melanurus
  ('drymobius-chloroticus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Drymobius chloroticus
  ('drymobius-margaritiferus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Drymobius margaritiferus
  ('drymobius-melanotropis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Drymobius melanotropis
  ('drymobius-rhombifer', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Drymobius rhombifer
  ('drymoluber-apurimacensis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Drymoluber apurimacensis
  ('drymoluber-brazili', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Drymoluber brazili
  ('drymoluber-dichrous', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Drymoluber dichrous
  ('dryocalamus-davisonii', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dryocalamus davisonii
  ('dryocalamus-nympha', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dryocalamus nympha
  ('dryocalamus-subannulatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dryocalamus subannulatus
  ('dryocalamus-tristrigatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Dryocalamus tristrigatus
  ('dryophiops-philippina', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Dryophiops philippina
  ('dryophylax-almae', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Dryophylax almae
  ('dryophylax-ceibae', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Dryophylax ceibae
  ('dryophylax-chaquensis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Dryophylax chaquensis
  ('dryophylax-chimanta', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Dryophylax chimanta
  ('dryophylax-corocoroensis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Dryophylax corocoroensis
  ('dryophylax-dixoni', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Dryophylax dixoni
  ('dryophylax-duida', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Dryophylax duida
  ('dryophylax-gambotensis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Dryophylax gambotensis
  ('dryophylax-hypoconia', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Dryophylax hypoconia
  ('dryophylax-marahuaquensis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Dryophylax marahuaquensis
  ('dryophylax-nattereri', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Dryophylax nattereri
  ('dryophylax-paraguanae', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Dryophylax paraguanae
  ('dryophylax-phoenix', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Dryophylax phoenix
  ('dryophylax-ramonriveroi', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Dryophylax ramonriveroi
  ('dryophylax-yavi', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Dryophylax yavi
  ('eirenis-africanus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Eirenis africanus
  ('eirenis-aurolineatus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Eirenis aurolineatus
  ('eirenis-barani', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Eirenis barani
  ('eirenis-collaris', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Eirenis collaris
  ('eirenis-coronella', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Eirenis coronella
  ('eirenis-coronelloides', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Eirenis coronelloides
  ('eirenis-decemlineatus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Eirenis decemlineatus
  ('eirenis-eiselti', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Eirenis eiselti
  ('eirenis-hakkariensis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Eirenis hakkariensis
  ('eirenis-kermanensis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Eirenis kermanensis
  ('eirenis-levantinus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Eirenis levantinus
  ('eirenis-lineomaculatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Eirenis lineomaculatus
  ('eirenis-medus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Eirenis medus
  ('eirenis-modestus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Eirenis modestus
  ('eirenis-nigrofasciatus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Eirenis nigrofasciatus
  ('eirenis-occidentalis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Eirenis occidentalis
  ('eirenis-persicus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Eirenis persicus
  ('eirenis-punctatolineatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Eirenis punctatolineatus
  ('eirenis-rafsanjanicus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Eirenis rafsanjanicus
  ('eirenis-rechingeri', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Eirenis rechingeri
  ('eirenis-rothii', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Eirenis rothii
  ('eirenis-thospitis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Eirenis thospitis
  ('eirenis-yassujicus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Eirenis yassujicus
  ('elaphe-anomala', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Elaphe anomala
  ('elaphe-bimaculata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Elaphe bimaculata
  ('elaphe-cantoris', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Elaphe cantoris
  ('elaphe-carinata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Elaphe carinata
  ('elaphe-climacophora', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Elaphe climacophora
  ('elaphe-davidi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Elaphe davidi
  ('elaphe-dione', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Elaphe dione
  ('elaphe-druzei', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Elaphe druzei
  ('elaphe-hodgsonii', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Elaphe hodgsonii
  ('elaphe-moellendorffi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Elaphe moellendorffi
  ('elaphe-quadrivirgata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Elaphe quadrivirgata
  ('elaphe-sauromates', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Elaphe sauromates
  ('elaphe-schrenckii', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Elaphe schrenckii
  ('elaphe-taeniura', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Elaphe taeniura
  ('elaphe-urartica', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Elaphe urartica
  ('elaphe-xiphodonta', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Elaphe xiphodonta
  ('elaphe-zoigeensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Elaphe zoigeensis
  ('elapomorphus-quinquelineatus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Elapomorphus quinquelineatus
  ('elapomorphus-wuchereri', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Elapomorphus wuchereri
  ('erythrolamprus-aesculapii', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Erythrolamprus aesculapii
  ('erythrolamprus-bizona', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Erythrolamprus bizona
  ('erythrolamprus-guentheri', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Erythrolamprus guentheri
  ('erythrolamprus-mimus', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Erythrolamprus mimus
  ('euprepiophis-conspicillatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Euprepiophis conspicillatus
  ('euprepiophis-mandarinus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Euprepiophis mandarinus
  ('euprepiophis-perlaceus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Euprepiophis perlaceus
  ('farancia-erytrogramma', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Farancia erytrogramma
  ('ficimia-hardyi', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Ficimia hardyi
  ('ficimia-olivacea', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Ficimia olivacea
  ('ficimia-ramirezi', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Ficimia ramirezi
  ('ficimia-ruspator', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Ficimia ruspator
  ('ficimia-streckeri', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Ficimia streckeri
  ('ficimia-variegata', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Ficimia variegata
  ('fowlea-asperrima', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Fowlea asperrima
  ('fowlea-flavipunctata', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Fowlea flavipunctata
  ('fowlea-melanzosta', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Fowlea melanzosta
  ('fowlea-punctulata', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Fowlea punctulata
  ('fowlea-sanctijohannis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Fowlea sanctijohannis
  ('fowlea-schnurrenbergeri', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Fowlea schnurrenbergeri
  ('fowlea-tytleri', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Fowlea tytleri
  ('fowlea-unicolor', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Fowlea unicolor
  ('fowlea-yunnanensis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Fowlea yunnanensis
  ('galvarinus-attenuatus', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Galvarinus attenuatus
  ('galvarinus-chilensis', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Galvarinus chilensis
  ('geophis-annuliferus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis annuliferus
  ('geophis-anocularis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis anocularis
  ('geophis-bellus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis bellus
  ('geophis-berillus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis berillus
  ('geophis-betaniensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis betaniensis
  ('geophis-bicolor', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis bicolor
  ('geophis-blanchardi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis blanchardi
  ('geophis-brachycephalus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis brachycephalus
  ('geophis-cancellatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis cancellatus
  ('geophis-cansecoi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis cansecoi
  ('geophis-carinosus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis carinosus
  ('geophis-chalybeus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis chalybeus
  ('geophis-championi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis championi
  ('geophis-damiani', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis damiani
  ('geophis-downsi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis downsi
  ('geophis-dubius', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis dubius
  ('geophis-duellmani', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis duellmani
  ('geophis-dugesii', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis dugesii
  ('geophis-dunni', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis dunni
  ('geophis-fulvoguttatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis fulvoguttatus
  ('geophis-godmani', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis godmani
  ('geophis-hoffmanni', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis hoffmanni
  ('geophis-immaculatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis immaculatus
  ('geophis-incomptus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis incomptus
  ('geophis-isthmicus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis isthmicus
  ('geophis-juarezi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis juarezi
  ('geophis-juliai', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis juliai
  ('geophis-laticinctus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis laticinctus
  ('geophis-laticollaris', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis laticollaris
  ('geophis-latifrontalis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis latifrontalis
  ('geophis-lorancai', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis lorancai
  ('geophis-maculiferus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis maculiferus
  ('geophis-mutitorques', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis mutitorques
  ('geophis-nasalis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis nasalis
  ('geophis-nephodrymus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis nephodrymus
  ('geophis-nigroalbus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis nigroalbus
  ('geophis-nigrocinctus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis nigrocinctus
  ('geophis-occabus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis occabus
  ('geophis-omiltemanus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis omiltemanus
  ('geophis-petersii', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis petersii
  ('geophis-pyburni', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis pyburni
  ('geophis-rhodogaster', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis rhodogaster
  ('geophis-rostralis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis rostralis
  ('geophis-ruthveni', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis ruthveni
  ('geophis-sallaei', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis sallaei
  ('geophis-sanniolus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis sanniolus
  ('geophis-sartorii', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis sartorii
  ('geophis-semidoliatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis semidoliatus
  ('geophis-sieboldi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis sieboldi
  ('geophis-talamancae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis talamancae
  ('geophis-tarascae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis tarascae
  ('geophis-tectus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis tectus
  ('geophis-turbidus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis turbidus
  ('geophis-zeledoni', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Geophis zeledoni
  ('gongylosoma-baliodeira', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Gongylosoma baliodeira
  ('gongylosoma-calamaria', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Gongylosoma calamaria
  ('gongylosoma-frenata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Gongylosoma frenata
  ('gongylosoma-longicaudus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Gongylosoma longicaudus
  ('gongylosoma-mukutense', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Gongylosoma mukutense
  ('gongylosoma-nicobariensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Gongylosoma nicobariensis
  ('gongylosoma-pallidonuchalis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Gongylosoma pallidonuchalis
  ('gongylosoma-scriptum', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Gongylosoma scriptum
  ('gonyosoma-boulengeri', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Gonyosoma boulengeri
  ('gonyosoma-coeruleum', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Gonyosoma coeruleum
  ('gonyosoma-frenatum', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Gonyosoma frenatum
  ('gonyosoma-hainanense', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Gonyosoma hainanense
  ('gonyosoma-iadinum', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Gonyosoma iadinum
  ('gonyosoma-jansenii', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Gonyosoma jansenii
  ('gonyosoma-margaritatum', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Gonyosoma margaritatum
  ('gonyosoma-oxycephalum', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Gonyosoma oxycephalum
  ('gonyosoma-prasinum', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Gonyosoma prasinum
  ('grayia-caesar', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Grayia caesar
  ('grayia-obscura', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Grayia obscura
  ('grayia-ornata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Grayia ornata
  ('grayia-smithii', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Grayia smithii
  ('grayia-tholloni', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Grayia tholloni
  ('gyalopion-canum', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Gyalopion canum
  ('gyalopion-quadrangulare', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Gyalopion quadrangulare
  ('hebius-andreae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius andreae
  ('hebius-annamensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius annamensis
  ('hebius-arquus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius arquus
  ('hebius-atemporalis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius atemporalis
  ('hebius-bitaeniatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius bitaeniatus
  ('hebius-boulengeri', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius boulengeri
  ('hebius-celebicus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius celebicus
  ('hebius-chapaensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius chapaensis
  ('hebius-citrinoventer', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius citrinoventer
  ('hebius-clerki', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius clerki
  ('hebius-concelarus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius concelarus
  ('hebius-craspedogaster', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius craspedogaster
  ('hebius-deschauenseei', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Hebius deschauenseei
  ('hebius-flavifrons', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius flavifrons
  ('hebius-frenatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius frenatus
  ('hebius-gilhodesi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius gilhodesi
  ('hebius-groundwateri', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius groundwateri
  ('hebius-igneus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius igneus
  ('hebius-inas', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius inas
  ('hebius-ishigakiensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius ishigakiensis
  ('hebius-jingdongensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius jingdongensis
  ('hebius-johannis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius johannis
  ('hebius-kerinciensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius kerinciensis
  ('hebius-khasiensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius khasiensis
  ('hebius-lacrima', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius lacrima
  ('hebius-leucomystax', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius leucomystax
  ('hebius-malnatei', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius malnatei
  ('hebius-maximus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius maximus
  ('hebius-metusia', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius metusia
  ('hebius-miyajimae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius miyajimae
  ('hebius-modestus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius modestus
  ('hebius-ngoclinhensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius ngoclinhensis
  ('hebius-nigriventer', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius nigriventer
  ('hebius-octolineatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius octolineatus
  ('hebius-optatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius optatus
  ('hebius-parallelus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius parallelus
  ('hebius-petersii', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius petersii
  ('hebius-popei', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius popei
  ('hebius-pryeri', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius pryeri
  ('hebius-sanguineus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius sanguineus
  ('hebius-sangzhiensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius sangzhiensis
  ('hebius-sarasinorum', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius sarasinorum
  ('hebius-sarawacensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius sarawacensis
  ('hebius-sauteri', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius sauteri
  ('hebius-septemlineatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius septemlineatus
  ('hebius-shantianfangi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius shantianfangi
  ('hebius-taronensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius taronensis
  ('hebius-terrakarenorum', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius terrakarenorum
  ('hebius-venningi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius venningi
  ('hebius-vibakari', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius vibakari
  ('hebius-viperinus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius viperinus
  ('hebius-vogeli', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius vogeli
  ('hebius-weixiensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius weixiensis
  ('hebius-yanbianensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius yanbianensis
  ('hebius-yangi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius yangi
  ('hebius-youjiangensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hebius youjiangensis
  ('helicops-acangussu', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Helicops acangussu
  ('helicops-angulatus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Helicops angulatus
  ('helicops-apiaka', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Helicops apiaka
  ('helicops-boitata', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Helicops boitata
  ('helicops-carinicaudus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Helicops carinicaudus
  ('helicops-danieli', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Helicops danieli
  ('helicops-gomesi', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Helicops gomesi
  ('helicops-hagmanni', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Helicops hagmanni
  ('helicops-infrataeniatus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Helicops infrataeniatus
  ('helicops-leopardinus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Helicops leopardinus
  ('helicops-modestus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Helicops modestus
  ('helicops-nentur', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Helicops nentur
  ('helicops-pastazae', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Helicops pastazae
  ('helicops-petersi', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Helicops petersi
  ('helicops-phantasma', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Helicops phantasma
  ('helicops-polylepis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Helicops polylepis
  ('helicops-scalaris', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Helicops scalaris
  ('helicops-tapajonicus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Helicops tapajonicus
  ('helicops-trivittatus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Helicops trivittatus
  ('helicops-yacu', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Helicops yacu
  ('hemorrhois-algirus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hemorrhois algirus
  ('hemorrhois-hippocrepis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hemorrhois hippocrepis
  ('hemorrhois-nummifer', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Hemorrhois nummifer
  ('hemorrhois-ravergieri', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Hemorrhois ravergieri
  ('herpetoreas-abros', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Herpetoreas abros
  ('herpetoreas-burbrinki', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Herpetoreas burbrinki
  ('herpetoreas-davidi', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Herpetoreas davidi
  ('herpetoreas-murlen', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Herpetoreas murlen
  ('herpetoreas-pealii', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Herpetoreas pealii
  ('herpetoreas-platyceps', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Herpetoreas platyceps
  ('herpetoreas-sieboldii', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Herpetoreas sieboldii
  ('herpetoreas-tpser', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Herpetoreas tpser
  ('herpetoreas-xenura', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Herpetoreas xenura
  ('herpetoreas-yadongensis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Herpetoreas yadongensis
  ('hierophis-cypriensis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Hierophis cypriensis
  ('hierophis-gemonensis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Hierophis gemonensis
  ('hierophis-viridiflavus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Hierophis viridiflavus
  ('hydrops-caesurus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Hydrops caesurus
  ('hydrops-martii', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Hydrops martii
  ('hydrops-triangularis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Hydrops triangularis
  ('hypsiglena-affinis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Hypsiglena affinis
  ('hypsiglena-catalinae', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Hypsiglena catalinae
  ('hypsiglena-chlorophaea', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Hypsiglena chlorophaea
  ('hypsiglena-jani', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Hypsiglena jani
  ('hypsiglena-ochrorhynchus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Hypsiglena ochrorhynchus
  ('hypsiglena-slevini', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Hypsiglena slevini
  ('hypsiglena-tanzeri', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Hypsiglena tanzeri
  ('hypsiglena-torquata', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Hypsiglena torquata
  ('hypsiglena-unaocularus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Hypsiglena unaocularus
  ('ialtris-agyrtes', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Ialtris agyrtes
  ('ialtris-dorsalis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Ialtris dorsalis
  ('ialtris-haetianus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Ialtris haetianus
  ('ialtris-parishi', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Ialtris parishi
  ('imantodes-cenchoa', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Imantodes cenchoa
  ('imantodes-chocoensis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Imantodes chocoensis
  ('imantodes-gemmistratus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Imantodes gemmistratus
  ('imantodes-guane', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Imantodes guane
  ('imantodes-inornatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Imantodes inornatus
  ('imantodes-lentiferus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Imantodes lentiferus
  ('imantodes-phantasma', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Imantodes phantasma
  ('imantodes-tenuissimus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Imantodes tenuissimus
  ('incaspis-amaru', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Incaspis amaru
  ('incaspis-simonsii', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Incaspis simonsii
  ('incaspis-tachymenoides', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Incaspis tachymenoides
  ('lampropeltis-abnorma', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lampropeltis abnorma
  ('lampropeltis-alterna', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lampropeltis alterna
  ('lampropeltis-annulata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lampropeltis annulata
  ('lampropeltis-calligaster', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lampropeltis calligaster
  ('lampropeltis-catalinensis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Lampropeltis catalinensis
  ('lampropeltis-elapsoides', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lampropeltis elapsoides
  ('lampropeltis-extenuata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lampropeltis extenuata
  ('lampropeltis-floridana', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lampropeltis floridana
  ('lampropeltis-gentilis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Lampropeltis gentilis
  ('lampropeltis-getula', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Lampropeltis getula
  ('lampropeltis-greeri', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Lampropeltis greeri
  ('lampropeltis-holbrooki', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lampropeltis holbrooki
  ('lampropeltis-knoblochi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lampropeltis knoblochi
  ('lampropeltis-leonis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lampropeltis leonis
  ('lampropeltis-mexicana', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lampropeltis mexicana
  ('lampropeltis-micropholis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lampropeltis micropholis
  ('lampropeltis-nigra', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Lampropeltis nigra
  ('lampropeltis-nigrita', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lampropeltis nigrita
  ('lampropeltis-occipitolineata', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Lampropeltis occipitolineata
  ('lampropeltis-polyzona', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Lampropeltis polyzona
  ('lampropeltis-pyromelana', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lampropeltis pyromelana
  ('lampropeltis-rhombomaculata', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Lampropeltis rhombomaculata
  ('lampropeltis-ruthveni', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lampropeltis ruthveni
  ('lampropeltis-splendida', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lampropeltis splendida
  ('lampropeltis-webbi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lampropeltis webbi
  ('lampropeltis-zonata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lampropeltis zonata
  ('leptodeira-annulata', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Leptodeira annulata
  ('leptodeira-approximans', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Leptodeira approximans
  ('leptodeira-ashmeadii', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Leptodeira ashmeadii
  ('leptodeira-bakeri', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Leptodeira bakeri
  ('leptodeira-frenata', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Leptodeira frenata
  ('leptodeira-larcorum', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Leptodeira larcorum
  ('leptodeira-maculata', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Leptodeira maculata
  ('leptodeira-misinawui', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Leptodeira misinawui
  ('leptodeira-nigrofasciata', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Leptodeira nigrofasciata
  ('leptodeira-ornata', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Leptodeira ornata
  ('leptodeira-pulchriceps', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Leptodeira pulchriceps
  ('leptodeira-punctata', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Leptodeira punctata
  ('leptodeira-rhombifera', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Leptodeira rhombifera
  ('leptodeira-rubricata', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Leptodeira rubricata
  ('leptodeira-septentrionalis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'species_sourced'),  -- Leptodeira septentrionalis
  ('leptodeira-splendida', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Leptodeira splendida
  ('leptodeira-tarairiu', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Leptodeira tarairiu
  ('leptodeira-uribei', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Leptodeira uribei
  ('leptophis-ahaetulla', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Leptophis ahaetulla
  ('leptophis-bocourti', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Leptophis bocourti
  ('leptophis-bolivianus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Leptophis bolivianus
  ('leptophis-coeruleodorsus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Leptophis coeruleodorsus
  ('leptophis-cupreus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Leptophis cupreus
  ('leptophis-depressirostris', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Leptophis depressirostris
  ('leptophis-dibernardoi', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Leptophis dibernardoi
  ('leptophis-diplotropis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Leptophis diplotropis
  ('leptophis-liocercus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Leptophis liocercus
  ('leptophis-marginatus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Leptophis marginatus
  ('leptophis-mexicanus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Leptophis mexicanus
  ('leptophis-modestus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Leptophis modestus
  ('leptophis-mystacinus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Leptophis mystacinus
  ('leptophis-nebulosus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Leptophis nebulosus
  ('leptophis-nigromarginatus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Leptophis nigromarginatus
  ('leptophis-occidentalis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Leptophis occidentalis
  ('leptophis-praestans', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Leptophis praestans
  ('leptophis-riveti', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Leptophis riveti
  ('leptophis-stimsoni', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Leptophis stimsoni
  ('leptophis-urostictus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Leptophis urostictus
  ('lielaphis-admiraltiensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lielaphis admiraltiensis
  ('lielaphis-aplini', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lielaphis aplini
  ('lielaphis-aruensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lielaphis aruensis
  ('lielaphis-australis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lielaphis australis
  ('lielaphis-derooijae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lielaphis derooijae
  ('lielaphis-diehli', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lielaphis diehli
  ('lielaphis-guentheri', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lielaphis guentheri
  ('lielaphis-heterurus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lielaphis heterurus
  ('lielaphis-iridis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lielaphis iridis
  ('lielaphis-keyensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lielaphis keyensis
  ('lielaphis-melanolabiatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lielaphis melanolabiatus
  ('lielaphis-modestus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lielaphis modestus
  ('lielaphis-nancuro', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lielaphis nancuro
  ('lielaphis-reticulatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lielaphis reticulatus
  ('lielaphis-slashi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lielaphis slashi
  ('liopeltis-philippina', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Liopeltis philippina
  ('liopeltis-tiomanica', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Liopeltis tiomanica
  ('liopeltis-tricolor', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Liopeltis tricolor
  ('lycodon-bicolor', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycodon bicolor
  ('lycodon-carinatus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Lycodon carinatus
  ('lycodon-chithrasekarai', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycodon chithrasekarai
  ('lycodon-deccanensis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Lycodon deccanensis
  ('lycodon-effraenis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycodon effraenis
  ('lycodon-fasciolatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycodon fasciolatus
  ('lycodon-fausti', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycodon fausti
  ('lycodon-ferroni', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycodon ferroni
  ('lycodon-flavicollis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycodon flavicollis
  ('lycodon-flavomaculatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycodon flavomaculatus
  ('lycodon-gibsonae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycodon gibsonae
  ('lycodon-gracilis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycodon gracilis
  ('lycodon-hypsirhinoides', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycodon hypsirhinoides
  ('lycodon-irwini', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycodon irwini
  ('lycodon-kundui', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycodon kundui
  ('lycodon-laoensis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Lycodon laoensis
  ('lycodon-neomaculatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycodon neomaculatus
  ('lycodon-ophiophagus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycodon ophiophagus
  ('lycodon-orientalis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycodon orientalis
  ('lycodon-paucifasciatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycodon paucifasciatus
  ('lycodon-semicarinatus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Lycodon semicarinatus
  ('lycodon-stormi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycodon stormi
  ('lycodon-striatus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Lycodon striatus
  ('lycodon-tessellatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycodon tessellatus
  ('lycodon-tiwarii', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycodon tiwarii
  ('lycodon-travancoricus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Lycodon travancoricus
  ('lycodon-trifasciatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycodon trifasciatus
  ('lycodon-truongi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycodon truongi
  ('lycodon-walli', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycodon walli
  ('lycodon-zawi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycodon zawi
  ('lygophis-anomalus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Lygophis anomalus
  ('lygophis-dilepis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Lygophis dilepis
  ('lygophis-elegantissimus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Lygophis elegantissimus
  ('lygophis-flavifrenatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Lygophis flavifrenatus
  ('lygophis-lineatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Lygophis lineatus
  ('lygophis-meridionalis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Lygophis meridionalis
  ('lygophis-paucidens', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Lygophis paucidens
  ('lygophis-vanzolinii', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Lygophis vanzolinii
  ('lytorhynchus-diadema', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Lytorhynchus diadema
  ('lytorhynchus-gaddi', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Lytorhynchus gaddi
  ('lytorhynchus-gasperetti', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Lytorhynchus gasperetti
  ('lytorhynchus-kennedyi', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Lytorhynchus kennedyi
  ('lytorhynchus-maynardi', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Lytorhynchus maynardi
  ('lytorhynchus-paradoxus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Lytorhynchus paradoxus
  ('lytorhynchus-ridgewayi', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Lytorhynchus ridgewayi
  ('macroprotodon-abubakeri', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Macroprotodon abubakeri
  ('macroprotodon-brevis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Macroprotodon brevis
  ('macroprotodon-cucullatus', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Macroprotodon cucullatus
  ('macroprotodon-mauritanicus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Macroprotodon mauritanicus
  ('masticophis-anthonyi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Masticophis anthonyi
  ('masticophis-aurigulus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Masticophis aurigulus
  ('masticophis-barbouri', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Masticophis barbouri
  ('masticophis-bilineatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Masticophis bilineatus
  ('masticophis-flagellum', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Masticophis flagellum
  ('masticophis-fuliginosus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Masticophis fuliginosus
  ('masticophis-lateralis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Masticophis lateralis
  ('masticophis-lineatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Masticophis lineatus
  ('masticophis-mentovarius', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Masticophis mentovarius
  ('masticophis-piceus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Masticophis piceus
  ('masticophis-schotti', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Masticophis schotti
  ('masticophis-slevini', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Masticophis slevini
  ('masticophis-taeniatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Masticophis taeniatus
  ('mastigodryas-alternatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Mastigodryas alternatus
  ('mastigodryas-amarali', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Mastigodryas amarali
  ('mastigodryas-boddaerti', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Mastigodryas boddaerti
  ('mastigodryas-bruesi', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Mastigodryas bruesi
  ('mastigodryas-cliftoni', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Mastigodryas cliftoni
  ('mastigodryas-danieli', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Mastigodryas danieli
  ('mastigodryas-dorsalis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Mastigodryas dorsalis
  ('mastigodryas-heathii', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Mastigodryas heathii
  ('mastigodryas-melanolomus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Mastigodryas melanolomus
  ('mastigodryas-moratoi', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Mastigodryas moratoi
  ('mastigodryas-pleii', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Mastigodryas pleii
  ('mastigodryas-pulchriceps', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Mastigodryas pulchriceps
  ('mastigodryas-reticulatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Mastigodryas reticulatus
  ('mussurana-bicolor', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Mussurana bicolor
  ('mussurana-montana', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Mussurana montana
  ('mussurana-quimi', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Mussurana quimi
  ('natriciteres-bipostocularis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Natriciteres bipostocularis
  ('natriciteres-fuliginoides', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Natriciteres fuliginoides
  ('natriciteres-olivacea', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Natriciteres olivacea
  ('natriciteres-pembana', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Natriciteres pembana
  ('natriciteres-sylvatica', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Natriciteres sylvatica
  ('natriciteres-variegata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Natriciteres variegata
  ('nerodia-clarkii', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Nerodia clarkii
  ('nerodia-cyclopion', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Nerodia cyclopion
  ('nerodia-erythrogaster', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Nerodia erythrogaster
  ('nerodia-floridana', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Nerodia floridana
  ('nerodia-harteri', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Nerodia harteri
  ('nerodia-paucimaculata', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Nerodia paucimaculata
  ('nerodia-rhombifer', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Nerodia rhombifer
  ('ninia-atrata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Ninia atrata
  ('ninia-celata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Ninia celata
  ('ninia-diademata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Ninia diademata
  ('ninia-espinali', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Ninia espinali
  ('ninia-franciscoi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Ninia franciscoi
  ('ninia-guytudori', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Ninia guytudori
  ('ninia-hudsoni', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Ninia hudsoni
  ('ninia-maculata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Ninia maculata
  ('ninia-pavimentata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Ninia pavimentata
  ('ninia-psephota', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Ninia psephota
  ('ninia-schmidti', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Ninia schmidti
  ('ninia-sebae', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Ninia sebae
  ('ninia-teresitae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Ninia teresitae
  ('oligodon-affinis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon affinis
  ('oligodon-albocinctus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon albocinctus
  ('oligodon-amabilis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon amabilis
  ('oligodon-ancorus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon ancorus
  ('oligodon-annamensis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon annamensis
  ('oligodon-annulifer', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon annulifer
  ('oligodon-barroni', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon barroni
  ('oligodon-bitorquatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon bitorquatus
  ('oligodon-bivirgatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon bivirgatus
  ('oligodon-booliati', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon booliati
  ('oligodon-brevicauda', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon brevicauda
  ('oligodon-calamarius', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon calamarius
  ('oligodon-catenatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon catenatus
  ('oligodon-chinensis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon chinensis
  ('oligodon-cicadophagus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon cicadophagus
  ('oligodon-cinereus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon cinereus
  ('oligodon-condaoensis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon condaoensis
  ('oligodon-cruentatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon cruentatus
  ('oligodon-culaochamensis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon culaochamensis
  ('oligodon-cyclurus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon cyclurus
  ('oligodon-deuvei', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon deuvei
  ('oligodon-dorsalis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon dorsalis
  ('oligodon-eberhardti', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon eberhardti
  ('oligodon-erythrogaster', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon erythrogaster
  ('oligodon-erythrorhachis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon erythrorhachis
  ('oligodon-everetti', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon everetti
  ('oligodon-forbesi', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon forbesi
  ('oligodon-formosanus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon formosanus
  ('oligodon-hamptoni', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon hamptoni
  ('oligodon-huahin', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon huahin
  ('oligodon-inornatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon inornatus
  ('oligodon-jintakunei', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon jintakunei
  ('oligodon-joynsoni', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon joynsoni
  ('oligodon-juglandifer', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon juglandifer
  ('oligodon-kampucheaensis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon kampucheaensis
  ('oligodon-lacroixi', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon lacroixi
  ('oligodon-lungshenensis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon lungshenensis
  ('oligodon-macrurus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon macrurus
  ('oligodon-maculatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon maculatus
  ('oligodon-mcdougalli', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon mcdougalli
  ('oligodon-melaneus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon melaneus
  ('oligodon-melanozonatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon melanozonatus
  ('oligodon-meyerinkii', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon meyerinkii
  ('oligodon-modestus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon modestus
  ('oligodon-moricei', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon moricei
  ('oligodon-mouhoti', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon mouhoti
  ('oligodon-nagao', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon nagao
  ('oligodon-nikhili', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon nikhili
  ('oligodon-notospilus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon notospilus
  ('oligodon-ocellatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon ocellatus
  ('oligodon-ornatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon ornatus
  ('oligodon-perkinsi', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon perkinsi
  ('oligodon-petronellae', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon petronellae
  ('oligodon-phangan', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon phangan
  ('oligodon-planiceps', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon planiceps
  ('oligodon-praefrontalis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon praefrontalis
  ('oligodon-promsombuti', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon promsombuti
  ('oligodon-propinquus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon propinquus
  ('oligodon-pseudotaeniatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon pseudotaeniatus
  ('oligodon-pulcherrimus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon pulcherrimus
  ('oligodon-purpurascens', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon purpurascens
  ('oligodon-rostralis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon rostralis
  ('oligodon-russelius', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon russelius
  ('oligodon-saintgironsi', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon saintgironsi
  ('oligodon-saiyok', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon saiyok
  ('oligodon-signatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon signatus
  ('oligodon-speleoserpens', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon speleoserpens
  ('oligodon-splendidus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon splendidus
  ('oligodon-sublineatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon sublineatus
  ('oligodon-taeniatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon taeniatus
  ('oligodon-teyniei', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon teyniei
  ('oligodon-theobaldi', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon theobaldi
  ('oligodon-tillacki', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon tillacki
  ('oligodon-tolaki', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon tolaki
  ('oligodon-torquatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon torquatus
  ('oligodon-transcaspicus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon transcaspicus
  ('oligodon-travancoricus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon travancoricus
  ('oligodon-trilineatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon trilineatus
  ('oligodon-tuani', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon tuani
  ('oligodon-unicolor', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon unicolor
  ('oligodon-venustus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon venustus
  ('oligodon-vertebralis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon vertebralis
  ('oligodon-violaceus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon violaceus
  ('oligodon-waandersi', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon waandersi
  ('oligodon-wagneri', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon wagneri
  ('oligodon-woodmasoni', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon woodmasoni
  ('oligodon-zhangfujii', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Oligodon zhangfujii
  ('oxybelis-brevirostris', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Oxybelis brevirostris
  ('oxybelis-inkaterra', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Oxybelis inkaterra
  ('oxybelis-koehleri', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Oxybelis koehleri
  ('oxybelis-microphthalmus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Oxybelis microphthalmus
  ('oxybelis-potosiensis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Oxybelis potosiensis
  ('oxybelis-rutherfordi', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Oxybelis rutherfordi
  ('oxybelis-transandinus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Oxybelis transandinus
  ('oxybelis-vittatus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Oxybelis vittatus
  ('oxybelis-wilsoni', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Oxybelis wilsoni
  ('oxyrhopus-clathratus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Oxyrhopus clathratus
  ('oxyrhopus-doliatus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Oxyrhopus doliatus
  ('oxyrhopus-emberti', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Oxyrhopus emberti
  ('oxyrhopus-erdisii', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Oxyrhopus erdisii
  ('oxyrhopus-fitzingeri', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Oxyrhopus fitzingeri
  ('oxyrhopus-formosus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Oxyrhopus formosus
  ('oxyrhopus-guibei', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Oxyrhopus guibei
  ('oxyrhopus-leucomelas', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Oxyrhopus leucomelas
  ('oxyrhopus-marcapatae', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Oxyrhopus marcapatae
  ('oxyrhopus-melanogenys', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Oxyrhopus melanogenys
  ('oxyrhopus-occipitalis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Oxyrhopus occipitalis
  ('oxyrhopus-petolarius', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Oxyrhopus petolarius
  ('oxyrhopus-rhombifer', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Oxyrhopus rhombifer
  ('oxyrhopus-trigeminus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Oxyrhopus trigeminus
  ('oxyrhopus-vanidicus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Oxyrhopus vanidicus
  ('pantherophis-bairdi', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Pantherophis bairdi
  ('pantherophis-emoryi', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Pantherophis emoryi
  ('pantherophis-ramspotti', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Pantherophis ramspotti
  ('pantherophis-slowinskii', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Pantherophis slowinskii
  ('phalotris-bilineatus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Phalotris bilineatus
  ('phalotris-concolor', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Phalotris concolor
  ('phalotris-cuyanus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Phalotris cuyanus
  ('phalotris-illustrator', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Phalotris illustrator
  ('phalotris-labiomaculatus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Phalotris labiomaculatus
  ('phalotris-lativittatus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Phalotris lativittatus
  ('phalotris-lemniscatus', 3, 'Venomous', 'Medically significant potential', 'species_sourced'),  -- Phalotris lemniscatus
  ('phalotris-matogrossensis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Phalotris matogrossensis
  ('phalotris-mertensi', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Phalotris mertensi
  ('phalotris-multipunctatus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Phalotris multipunctatus
  ('phalotris-nasutus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Phalotris nasutus
  ('phalotris-nigrilatus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Phalotris nigrilatus
  ('phalotris-normanscotti', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Phalotris normanscotti
  ('phalotris-punctatus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Phalotris punctatus
  ('phalotris-reticulatus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Phalotris reticulatus
  ('phalotris-sansebastiani', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Phalotris sansebastiani
  ('phalotris-shawnella', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Phalotris shawnella
  ('phalotris-spegazzinii', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Phalotris spegazzinii
  ('phalotris-suspectus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Phalotris suspectus
  ('phalotris-tricolor', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Phalotris tricolor
  ('philodryas-aestiva', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Philodryas aestiva
  ('philodryas-baroni', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Philodryas baroni
  ('philodryas-boliviana', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Philodryas boliviana
  ('philodryas-chamissonis', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Philodryas chamissonis
  ('philodryas-cordata', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Philodryas cordata
  ('philodryas-erlandi', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Philodryas erlandi
  ('philodryas-livida', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Philodryas livida
  ('philodryas-mattogrossensis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Philodryas mattogrossensis
  ('philodryas-nattereri', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Philodryas nattereri
  ('philodryas-olfersii', 3, 'Venomous', 'Medically significant potential', 'species_sourced'),  -- Philodryas olfersii
  ('philodryas-psammophidea', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Philodryas psammophidea
  ('philodryas-trilineata', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Philodryas trilineata
  ('philodryas-varia', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Philodryas varia
  ('philothamnus-angolensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Philothamnus angolensis
  ('philothamnus-battersbyi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Philothamnus battersbyi
  ('philothamnus-belli', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Philothamnus belli
  ('philothamnus-bequaerti', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Philothamnus bequaerti
  ('philothamnus-brunneus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Philothamnus brunneus
  ('philothamnus-carinatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Philothamnus carinatus
  ('philothamnus-chifunderai', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Philothamnus chifunderai
  ('philothamnus-dorsalis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Philothamnus dorsalis
  ('philothamnus-girardi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Philothamnus girardi
  ('philothamnus-heterodermus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Philothamnus heterodermus
  ('philothamnus-heterolepidotus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Philothamnus heterolepidotus
  ('philothamnus-hoplogaster', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Philothamnus hoplogaster
  ('philothamnus-hughesi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Philothamnus hughesi
  ('philothamnus-irregularis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Philothamnus irregularis
  ('philothamnus-macrops', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Philothamnus macrops
  ('philothamnus-mayombensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Philothamnus mayombensis
  ('philothamnus-natalensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Philothamnus natalensis
  ('philothamnus-nitidus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Philothamnus nitidus
  ('philothamnus-occidentalis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Philothamnus occidentalis
  ('philothamnus-ornatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Philothamnus ornatus
  ('philothamnus-pobeguini', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Philothamnus pobeguini
  ('philothamnus-punctatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Philothamnus punctatus
  ('philothamnus-ruandae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Philothamnus ruandae
  ('philothamnus-semivariegatus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Philothamnus semivariegatus
  ('philothamnus-thomensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Philothamnus thomensis
  ('phrynonax-poecilonotus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Phrynonax poecilonotus
  ('pituophis-catenifer', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Pituophis catenifer
  ('pituophis-deppei', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Pituophis deppei
  ('pituophis-insulanus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Pituophis insulanus
  ('pituophis-lineaticollis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Pituophis lineaticollis
  ('pituophis-melanoleucus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Pituophis melanoleucus
  ('pituophis-ruthveni', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Pituophis ruthveni
  ('pituophis-vertebralis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Pituophis vertebralis
  ('plagiopholis-acuta', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Plagiopholis acuta
  ('plagiopholis-blakewayi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Plagiopholis blakewayi
  ('plagiopholis-delacouri', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Plagiopholis delacouri
  ('plagiopholis-maculosa', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Plagiopholis maculosa
  ('plagiopholis-nuchalis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Plagiopholis nuchalis
  ('plagiopholis-pluvialis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Plagiopholis pluvialis
  ('plagiopholis-styani', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Plagiopholis styani
  ('plagiopholis-yangi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Plagiopholis yangi
  ('platyceps-afarensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Platyceps afarensis
  ('platyceps-bholanathi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Platyceps bholanathi
  ('platyceps-brevis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Platyceps brevis
  ('platyceps-collaris', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Platyceps collaris
  ('platyceps-elegantissimus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Platyceps elegantissimus
  ('platyceps-florulentus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Platyceps florulentus
  ('platyceps-gallagheri', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Platyceps gallagheri
  ('platyceps-gracilis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Platyceps gracilis
  ('platyceps-hajarensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Platyceps hajarensis
  ('platyceps-josephi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Platyceps josephi
  ('platyceps-karelini', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Platyceps karelini
  ('platyceps-ladacensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Platyceps ladacensis
  ('platyceps-largeni', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Platyceps largeni
  ('platyceps-masirae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Platyceps masirae
  ('platyceps-messanai', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Platyceps messanai
  ('platyceps-najadum', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Platyceps najadum
  ('platyceps-noeli', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Platyceps noeli
  ('platyceps-plinii', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Platyceps plinii
  ('platyceps-rhodorachis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Platyceps rhodorachis
  ('platyceps-rogersi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Platyceps rogersi
  ('platyceps-saharicus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Platyceps saharicus
  ('platyceps-scortecci', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Platyceps scortecci
  ('platyceps-sinai', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Platyceps sinai
  ('platyceps-sindhensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Platyceps sindhensis
  ('platyceps-smithii', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Platyceps smithii
  ('platyceps-somalicus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Platyceps somalicus
  ('platyceps-taylori', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Platyceps taylori
  ('platyceps-thomasi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Platyceps thomasi
  ('platyceps-variabilis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Platyceps variabilis
  ('platyceps-ventromaculatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Platyceps ventromaculatus
  ('platyceps-vittacaudatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Platyceps vittacaudatus
  ('pliocercus-elapoides', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Pliocercus elapoides
  ('pliocercus-euryzonus', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Pliocercus euryzonus
  ('pseudablabes-agassizii', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Pseudablabes agassizii
  ('pseudablabes-arnaldoi', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Pseudablabes arnaldoi
  ('pseudablabes-patagoniensis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Pseudablabes patagoniensis
  ('pseudablabes-pseudomamba', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Pseudablabes pseudomamba
  ('pseudalsophis-biserialis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Pseudalsophis biserialis
  ('pseudalsophis-darwini', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Pseudalsophis darwini
  ('pseudalsophis-dorsalis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Pseudalsophis dorsalis
  ('pseudalsophis-eibli', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Pseudalsophis eibli
  ('pseudalsophis-elegans', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Pseudalsophis elegans
  ('pseudalsophis-hephaestus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Pseudalsophis hephaestus
  ('pseudalsophis-hoodensis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Pseudalsophis hoodensis
  ('pseudalsophis-occidentalis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Pseudalsophis occidentalis
  ('pseudalsophis-slevini', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Pseudalsophis slevini
  ('pseudalsophis-steindachneri', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Pseudalsophis steindachneri
  ('pseudalsophis-thomasi', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Pseudalsophis thomasi
  ('pseudoboa-coronata', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Pseudoboa coronata
  ('pseudoboa-haasi', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Pseudoboa haasi
  ('pseudoboa-martinsi', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Pseudoboa martinsi
  ('pseudoboa-neuwiedii', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Pseudoboa neuwiedii
  ('pseudoboa-nigra', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Pseudoboa nigra
  ('pseudoboa-serrana', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Pseudoboa serrana
  ('pseudorabdion-albonuchalis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Pseudorabdion albonuchalis
  ('pseudorabdion-ater', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Pseudorabdion ater
  ('pseudorabdion-collaris', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Pseudorabdion collaris
  ('pseudorabdion-eiselti', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Pseudorabdion eiselti
  ('pseudorabdion-longiceps', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Pseudorabdion longiceps
  ('pseudorabdion-mcnamarae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Pseudorabdion mcnamarae
  ('pseudorabdion-modiglianii', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Pseudorabdion modiglianii
  ('pseudorabdion-montanum', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Pseudorabdion montanum
  ('pseudorabdion-oxycephalum', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Pseudorabdion oxycephalum
  ('pseudorabdion-sarasinorum', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Pseudorabdion sarasinorum
  ('pseudorabdion-saravacense', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Pseudorabdion saravacense
  ('pseudorabdion-sirambense', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Pseudorabdion sirambense
  ('pseudorabdion-talonuran', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Pseudorabdion talonuran
  ('pseudorabdion-taylori', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Pseudorabdion taylori
  ('pseudorabdion-torquatum', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Pseudorabdion torquatum
  ('pseudoxenodon-bambusicola', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Pseudoxenodon bambusicola
  ('pseudoxenodon-baramensis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Pseudoxenodon baramensis
  ('pseudoxenodon-inornatus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Pseudoxenodon inornatus
  ('pseudoxenodon-jacobsonii', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Pseudoxenodon jacobsonii
  ('pseudoxenodon-karlschmidti', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Pseudoxenodon karlschmidti
  ('pseudoxenodon-macrops', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Pseudoxenodon macrops
  ('pseudoxenodon-stejnegeri', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Pseudoxenodon stejnegeri
  ('ptyas-bachmaensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Ptyas bachmaensis
  ('ptyas-carinata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Ptyas carinata
  ('ptyas-dhumnades', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Ptyas dhumnades
  ('ptyas-dipsas', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Ptyas dipsas
  ('ptyas-doriae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Ptyas doriae
  ('ptyas-fusca', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Ptyas fusca
  ('ptyas-herminae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Ptyas herminae
  ('ptyas-korros', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Ptyas korros
  ('ptyas-luzonensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Ptyas luzonensis
  ('ptyas-major', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Ptyas major
  ('ptyas-multicincta', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Ptyas multicincta
  ('ptyas-nigromarginata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Ptyas nigromarginata
  ('ptyas-semicarinata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Ptyas semicarinata
  ('rabdion-forsteni', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Rabdion forsteni
  ('regina-grahamii', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Regina grahamii
  ('rhabdophis-auriculatus', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Rhabdophis auriculatus
  ('rhabdophis-ceylonensis', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Rhabdophis ceylonensis
  ('rhabdophis-chrysargos', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Rhabdophis chrysargos
  ('rhabdophis-helleri', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Rhabdophis helleri
  ('rhabdophis-himalayanus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Rhabdophis himalayanus
  ('rhabdophis-nuchalis', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Rhabdophis nuchalis
  ('rhabdophis-subminiatus', 3, 'Venomous', 'Medically significant potential', 'species_sourced'),  -- Rhabdophis subminiatus
  ('rhabdophis-tigrinus', 3, 'Venomous', 'Medically significant potential', 'species_sourced'),  -- Rhabdophis tigrinus
  ('rhadinaea-bogertorum', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Rhadinaea bogertorum
  ('rhadinaea-calligaster', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Rhadinaea calligaster
  ('rhadinaea-cuneata', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Rhadinaea cuneata
  ('rhadinaea-decorata', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Rhadinaea decorata
  ('rhadinaea-flavilata', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Rhadinaea flavilata
  ('rhadinaea-forbesi', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Rhadinaea forbesi
  ('rhadinaea-fulvivittis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Rhadinaea fulvivittis
  ('rhadinaea-gaigeae', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Rhadinaea gaigeae
  ('rhadinaea-hesperia', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Rhadinaea hesperia
  ('rhadinaea-laureata', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Rhadinaea laureata
  ('rhadinaea-macdougalli', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Rhadinaea macdougalli
  ('rhadinaea-marcellae', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Rhadinaea marcellae
  ('rhadinaea-montana', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Rhadinaea montana
  ('rhadinaea-myersi', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Rhadinaea myersi
  ('rhadinaea-nuchalis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Rhadinaea nuchalis
  ('rhadinaea-omiltemana', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Rhadinaea omiltemana
  ('rhadinaea-pulveriventris', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Rhadinaea pulveriventris
  ('rhadinaea-quinquelineata', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Rhadinaea quinquelineata
  ('rhadinaea-sargenti', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Rhadinaea sargenti
  ('rhadinaea-taeniata', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Rhadinaea taeniata
  ('rhadinaea-vermiculaticeps', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Rhadinaea vermiculaticeps
  ('rhadinella-anachoreta', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Rhadinella anachoreta
  ('rhadinella-donaji', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Rhadinella donaji
  ('rhadinella-dysmica', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Rhadinella dysmica
  ('rhadinella-godmani', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Rhadinella godmani
  ('rhadinella-hannsteini', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Rhadinella hannsteini
  ('rhadinella-hempsteadae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Rhadinella hempsteadae
  ('rhadinella-kanalchutchan', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Rhadinella kanalchutchan
  ('rhadinella-kinkelini', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Rhadinella kinkelini
  ('rhadinella-lachrymans', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Rhadinella lachrymans
  ('rhadinella-lisyae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Rhadinella lisyae
  ('rhadinella-montecristi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Rhadinella montecristi
  ('rhadinella-pegosalyta', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Rhadinella pegosalyta
  ('rhadinella-pilonaorum', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Rhadinella pilonaorum
  ('rhadinella-posadasi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Rhadinella posadasi
  ('rhadinella-rogerromani', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Rhadinella rogerromani
  ('rhadinella-schistosa', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Rhadinella schistosa
  ('rhadinella-serperaster', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Rhadinella serperaster
  ('rhadinella-stadelmani', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Rhadinella stadelmani
  ('rhadinella-tolpanorum', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Rhadinella tolpanorum
  ('rhadinella-xerophila', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Rhadinella xerophila
  ('rhamnophis-aethiopissa', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Rhamnophis aethiopissa
  ('rhamnophis-batesii', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Rhamnophis batesii
  ('rhinobothryum-bovallii', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Rhinobothryum bovallii
  ('rhynchocalamus-arabicus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Rhynchocalamus arabicus
  ('rhynchocalamus-dayanae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Rhynchocalamus dayanae
  ('rhynchocalamus-hejazicus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Rhynchocalamus hejazicus
  ('rhynchocalamus-levitoni', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Rhynchocalamus levitoni
  ('rhynchocalamus-melanocephalus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Rhynchocalamus melanocephalus
  ('rhynchocalamus-satunini', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Rhynchocalamus satunini
  ('salvadora-bairdi', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Salvadora bairdi
  ('salvadora-deserticola', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Salvadora deserticola
  ('salvadora-grahamiae', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Salvadora grahamiae
  ('salvadora-gymnorhachis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Salvadora gymnorhachis
  ('salvadora-hexalepis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Salvadora hexalepis
  ('salvadora-intermedia', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Salvadora intermedia
  ('salvadora-lemniscata', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Salvadora lemniscata
  ('salvadora-lineata', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Salvadora lineata
  ('salvadora-mexicana', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Salvadora mexicana
  ('sibon-annulatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Sibon annulatus
  ('sibon-anthracops', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Sibon anthracops
  ('sibon-argus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Sibon argus
  ('sibon-ayerbeorum', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Sibon ayerbeorum
  ('sibon-bevridgelyi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Sibon bevridgelyi
  ('sibon-canopy', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Sibon canopy
  ('sibon-carri', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Sibon carri
  ('sibon-dimidiatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Sibon dimidiatus
  ('sibon-dunni', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Sibon dunni
  ('sibon-hartwegi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Sibon hartwegi
  ('sibon-irmelindicaprioae', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Sibon irmelindicaprioae
  ('sibon-lamari', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Sibon lamari
  ('sibon-leucomelas', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Sibon leucomelas
  ('sibon-linearis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Sibon linearis
  ('sibon-longifrenis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Sibon longifrenis
  ('sibon-manzanaresi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Sibon manzanaresi
  ('sibon-marleyae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Sibon marleyae
  ('sibon-merendonensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Sibon merendonensis
  ('sibon-miskitus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Sibon miskitus
  ('sibon-nebulatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Sibon nebulatus
  ('sibon-nigralbus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Sibon nigralbus
  ('sibon-noalamina', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Sibon noalamina
  ('sibon-perissostichon', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Sibon perissostichon
  ('sibon-vieirai', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Sibon vieirai
  ('sibynophis-bistrigatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Sibynophis bistrigatus
  ('sibynophis-bivittatus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Sibynophis bivittatus
  ('sibynophis-chinensis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Sibynophis chinensis
  ('sibynophis-collaris', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Sibynophis collaris
  ('sibynophis-geminatus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Sibynophis geminatus
  ('sibynophis-grahami', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Sibynophis grahami
  ('sibynophis-melanocephalus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Sibynophis melanocephalus
  ('sibynophis-sagittarius', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Sibynophis sagittarius
  ('sibynophis-subpunctatus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Sibynophis subpunctatus
  ('sibynophis-triangularis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Sibynophis triangularis
  ('siphlophis-ayauma', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Siphlophis ayauma
  ('siphlophis-cervinus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Siphlophis cervinus
  ('siphlophis-compressus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Siphlophis compressus
  ('siphlophis-leucocephalus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Siphlophis leucocephalus
  ('siphlophis-longicaudatus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Siphlophis longicaudatus
  ('siphlophis-pulcher', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Siphlophis pulcher
  ('siphlophis-worontzowi', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Siphlophis worontzowi
  ('sonora-aemula', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Sonora aemula
  ('sonora-annulata', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Sonora annulata
  ('sonora-cincta', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Sonora cincta
  ('sonora-episcopa', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Sonora episcopa
  ('sonora-fasciata', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Sonora fasciata
  ('sonora-michoacanensis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Sonora michoacanensis
  ('sonora-mosaueri', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Sonora mosaueri
  ('sonora-mutabilis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Sonora mutabilis
  ('sonora-occipitalis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Sonora occipitalis
  ('sonora-palarostris', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Sonora palarostris
  ('sonora-punctatissima', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Sonora punctatissima
  ('sonora-savagei', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Sonora savagei
  ('sonora-semiannulata', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Sonora semiannulata
  ('sonora-straminea', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Sonora straminea
  ('sonora-taylori', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Sonora taylori
  ('spalerosophis-arenarius', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Spalerosophis arenarius
  ('spalerosophis-atriceps', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Spalerosophis atriceps
  ('spalerosophis-diadema', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Spalerosophis diadema
  ('spalerosophis-dolichospilus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Spalerosophis dolichospilus
  ('spalerosophis-josephscorteccii', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Spalerosophis josephscorteccii
  ('spalerosophis-microlepis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Spalerosophis microlepis
  ('spilotes-pullatus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Spilotes pullatus
  ('spilotes-sulphureus', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Spilotes sulphureus
  ('stegonotus-alcalai', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Stegonotus alcalai
  ('stegonotus-ayamaru', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Stegonotus ayamaru
  ('stegonotus-batjanensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Stegonotus batjanensis
  ('stegonotus-bibonius', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Stegonotus bibonius
  ('stegonotus-borneensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Stegonotus borneensis
  ('stegonotus-caligocephalus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Stegonotus caligocephalus
  ('stegonotus-chrysoprateros', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Stegonotus chrysoprateros
  ('stegonotus-cucullatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Stegonotus cucullatus
  ('stegonotus-dorsalis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Stegonotus dorsalis
  ('stegonotus-florensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Stegonotus florensis
  ('stegonotus-lividus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Stegonotus lividus
  ('stegonotus-muelleri', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Stegonotus muelleri
  ('stegonotus-parvus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Stegonotus parvus
  ('stegonotus-philippinensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Stegonotus philippinensis
  ('stegonotus-philippinus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Stegonotus philippinus
  ('stegonotus-poechi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Stegonotus poechi
  ('stegonotus-solivagus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Stegonotus solivagus
  ('stegonotus-sutteri', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Stegonotus sutteri
  ('storeria-occipitomaculata', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Storeria occipitomaculata
  ('storeria-storerioides', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Storeria storerioides
  ('storeria-victa', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Storeria victa
  ('tachymenis-ocellata', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Tachymenis ocellata
  ('tachymenis-peruviana', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Tachymenis peruviana
  ('tachymenis-tarmensis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Tachymenis tarmensis
  ('tachymenis-trigonatus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Tachymenis trigonatus
  ('tantilla-albiceps', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla albiceps
  ('tantilla-alticola', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla alticola
  ('tantilla-andinista', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla andinista
  ('tantilla-armillata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla armillata
  ('tantilla-atriceps', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla atriceps
  ('tantilla-bairdi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla bairdi
  ('tantilla-berguidoi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla berguidoi
  ('tantilla-bocourti', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla bocourti
  ('tantilla-boipiranga', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla boipiranga
  ('tantilla-brevicauda', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla brevicauda
  ('tantilla-briggsi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla briggsi
  ('tantilla-calamarina', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla calamarina
  ('tantilla-capistrata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla capistrata
  ('tantilla-carolina', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla carolina
  ('tantilla-cascadae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla cascadae
  ('tantilla-ceboruca', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla ceboruca
  ('tantilla-coronadoi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla coronadoi
  ('tantilla-coronata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla coronata
  ('tantilla-cucullata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla cucullata
  ('tantilla-cuniculator', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla cuniculator
  ('tantilla-deppei', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla deppei
  ('tantilla-excelsa', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla excelsa
  ('tantilla-flavilineata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla flavilineata
  ('tantilla-gottei', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla gottei
  ('tantilla-gracilis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla gracilis
  ('tantilla-hendersoni', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla hendersoni
  ('tantilla-hobartsmithi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla hobartsmithi
  ('tantilla-impensa', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla impensa
  ('tantilla-insulamontana', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla insulamontana
  ('tantilla-jani', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla jani
  ('tantilla-johnsoni', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla johnsoni
  ('tantilla-lempira', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla lempira
  ('tantilla-lydia', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla lydia
  ('tantilla-melanocephala', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla melanocephala
  ('tantilla-miyatai', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla miyatai
  ('tantilla-moesta', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla moesta
  ('tantilla-nigra', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla nigra
  ('tantilla-nigriceps', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla nigriceps
  ('tantilla-oaxacae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla oaxacae
  ('tantilla-olympia', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla olympia
  ('tantilla-oolitica', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla oolitica
  ('tantilla-palamala', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla palamala
  ('tantilla-petersi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla petersi
  ('tantilla-planiceps', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla planiceps
  ('tantilla-psittaca', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla psittaca
  ('tantilla-relicta', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla relicta
  ('tantilla-reticulata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla reticulata
  ('tantilla-robusta', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla robusta
  ('tantilla-rubra', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla rubra
  ('tantilla-ruficeps', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla ruficeps
  ('tantilla-schistosa', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla schistosa
  ('tantilla-selmae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla selmae
  ('tantilla-semicincta', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla semicincta
  ('tantilla-sertula', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla sertula
  ('tantilla-shawi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla shawi
  ('tantilla-slavensi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla slavensi
  ('tantilla-stenigrammi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla stenigrammi
  ('tantilla-striata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla striata
  ('tantilla-supracincta', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla supracincta
  ('tantilla-taeniata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla taeniata
  ('tantilla-tayrae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla tayrae
  ('tantilla-tecta', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla tecta
  ('tantilla-tjiasmantoi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla tjiasmantoi
  ('tantilla-trilineata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla trilineata
  ('tantilla-triseriata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla triseriata
  ('tantilla-tritaeniata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla tritaeniata
  ('tantilla-vermiformis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla vermiformis
  ('tantilla-vulcani', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla vulcani
  ('tantilla-wilcoxi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla wilcoxi
  ('tantilla-yaquia', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tantilla yaquia
  ('telescopus-beetzi', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Telescopus beetzi
  ('telescopus-crocheti', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Telescopus crocheti
  ('telescopus-dhara', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Telescopus dhara
  ('telescopus-fallax', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Telescopus fallax
  ('telescopus-finkeldeyi', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Telescopus finkeldeyi
  ('telescopus-forskali', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Telescopus forskali
  ('telescopus-geniezi', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Telescopus geniezi
  ('telescopus-gezirae', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Telescopus gezirae
  ('telescopus-guentheri', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Telescopus guentheri
  ('telescopus-hoogstraali', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Telescopus hoogstraali
  ('telescopus-insularis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Telescopus insularis
  ('telescopus-mazuchi', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Telescopus mazuchi
  ('telescopus-nigriceps', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Telescopus nigriceps
  ('telescopus-obtusus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Telescopus obtusus
  ('telescopus-pulcher', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Telescopus pulcher
  ('telescopus-reussi', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Telescopus reussi
  ('telescopus-rhinopoma', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Telescopus rhinopoma
  ('telescopus-salvadori', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Telescopus salvadori
  ('telescopus-semiannulatus', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Telescopus semiannulatus
  ('telescopus-smidi', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Telescopus smidi
  ('telescopus-somalicus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Telescopus somalicus
  ('telescopus-tessellatus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Telescopus tessellatus
  ('telescopus-tripolitanus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Telescopus tripolitanus
  ('telescopus-urii', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Telescopus urii
  ('telescopus-variegatus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Telescopus variegatus
  ('telescopus-wangariae', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Telescopus wangariae
  ('thamnodynastes-longicaudus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Thamnodynastes longicaudus
  ('thamnodynastes-pallidus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Thamnodynastes pallidus
  ('thamnodynastes-sertanejo', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Thamnodynastes sertanejo
  ('thamnodynastes-silvai', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Thamnodynastes silvai
  ('thamnophis-ahumadai', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Thamnophis ahumadai
  ('thamnophis-atratus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Thamnophis atratus
  ('thamnophis-bogerti', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Thamnophis bogerti
  ('thamnophis-brachystoma', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Thamnophis brachystoma
  ('thamnophis-butleri', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Thamnophis butleri
  ('thamnophis-chrysocephalus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Thamnophis chrysocephalus
  ('thamnophis-copei', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Thamnophis copei
  ('thamnophis-couchii', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Thamnophis couchii
  ('thamnophis-cyrtopsis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Thamnophis cyrtopsis
  ('thamnophis-eques', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Thamnophis eques
  ('thamnophis-errans', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Thamnophis errans
  ('thamnophis-exsul', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Thamnophis exsul
  ('thamnophis-foxi', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Thamnophis foxi
  ('thamnophis-fulvus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Thamnophis fulvus
  ('thamnophis-gigas', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Thamnophis gigas
  ('thamnophis-godmani', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Thamnophis godmani
  ('thamnophis-hammondii', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Thamnophis hammondii
  ('thamnophis-melanogaster', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Thamnophis melanogaster
  ('thamnophis-mendax', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Thamnophis mendax
  ('thamnophis-nigronuchalis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Thamnophis nigronuchalis
  ('thamnophis-ordinoides', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Thamnophis ordinoides
  ('thamnophis-postremus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Thamnophis postremus
  ('thamnophis-proximus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Thamnophis proximus
  ('thamnophis-pulchrilatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Thamnophis pulchrilatus
  ('thamnophis-rossmani', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Thamnophis rossmani
  ('thamnophis-rufipunctatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Thamnophis rufipunctatus
  ('thamnophis-saurita', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Thamnophis saurita
  ('thamnophis-scalaris', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Thamnophis scalaris
  ('thamnophis-scaliger', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Thamnophis scaliger
  ('thamnophis-sumichrasti', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Thamnophis sumichrasti
  ('thamnophis-unilabialis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Thamnophis unilabialis
  ('thamnophis-validus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Thamnophis validus
  ('thelotornis-mossambicanus', 3, 'Venomous', 'Medically significant potential', 'genus_inferred'),  -- Thelotornis mossambicanus
  ('thelotornis-oatesi', 3, 'Venomous', 'Medically significant potential', 'genus_inferred'),  -- Thelotornis oatesi
  ('thelotornis-uluguruensis', 3, 'Venomous', 'Medically significant potential', 'genus_inferred'),  -- Thelotornis uluguruensis
  ('thelotornis-usambaricus', 3, 'Venomous', 'Medically significant potential', 'genus_inferred'),  -- Thelotornis usambaricus
  ('thrasops-flavigularis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Thrasops flavigularis
  ('thrasops-jacksonii', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Thrasops jacksonii
  ('thrasops-occidentalis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Thrasops occidentalis
  ('thrasops-schmidti', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Thrasops schmidti
  ('toxicodryas-adamantea', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Toxicodryas adamantea
  ('toxicodryas-blandingii', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Toxicodryas blandingii
  ('toxicodryas-pulverulenta', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Toxicodryas pulverulenta
  ('toxicodryas-vexator', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Toxicodryas vexator
  ('trimerodytes-aequifasciatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Trimerodytes aequifasciatus
  ('trimerodytes-annularis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Trimerodytes annularis
  ('trimerodytes-balteatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Trimerodytes balteatus
  ('trimerodytes-percarinatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Trimerodytes percarinatus
  ('trimerodytes-praemaxillaris', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Trimerodytes praemaxillaris
  ('trimerodytes-yapingi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Trimerodytes yapingi
  ('trimerodytes-yunnanensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Trimerodytes yunnanensis
  ('trimetopon-barbouri', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Trimetopon barbouri
  ('trimetopon-gracile', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Trimetopon gracile
  ('trimetopon-pliolepis', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Trimetopon pliolepis
  ('trimetopon-simile', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Trimetopon simile
  ('trimetopon-slevini', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Trimetopon slevini
  ('trimetopon-viquezi', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Trimetopon viquezi
  ('trimorphodon-biscutatus', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Trimorphodon biscutatus
  ('trimorphodon-lambda', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Trimorphodon lambda
  ('trimorphodon-lyrophanes', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Trimorphodon lyrophanes
  ('trimorphodon-paucimaculatus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Trimorphodon paucimaculatus
  ('trimorphodon-quadruplex', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Trimorphodon quadruplex
  ('trimorphodon-tau', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Trimorphodon tau
  ('trimorphodon-vilkinsonii', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Trimorphodon vilkinsonii
  ('tropidodipsas-fasciata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tropidodipsas fasciata
  ('tropidodipsas-fischeri', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tropidodipsas fischeri
  ('tropidodipsas-guerreroensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tropidodipsas guerreroensis
  ('tropidodipsas-papavericola', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tropidodipsas papavericola
  ('tropidodipsas-philippii', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tropidodipsas philippii
  ('tropidodipsas-repleta', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tropidodipsas repleta
  ('tropidodipsas-tricolor', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tropidodipsas tricolor
  ('tropidodipsas-zweifeli', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tropidodipsas zweifeli
  ('tropidonophis-aenigmaticus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tropidonophis aenigmaticus
  ('tropidonophis-dahlii', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tropidonophis dahlii
  ('tropidonophis-dendrophiops', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tropidonophis dendrophiops
  ('tropidonophis-dolasii', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tropidonophis dolasii
  ('tropidonophis-doriae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tropidonophis doriae
  ('tropidonophis-elongatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tropidonophis elongatus
  ('tropidonophis-halmahericus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tropidonophis halmahericus
  ('tropidonophis-hypomelas', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tropidonophis hypomelas
  ('tropidonophis-mairii', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Tropidonophis mairii
  ('tropidonophis-mcdowelli', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tropidonophis mcdowelli
  ('tropidonophis-montanus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tropidonophis montanus
  ('tropidonophis-multiscutellatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tropidonophis multiscutellatus
  ('tropidonophis-negrosensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tropidonophis negrosensis
  ('tropidonophis-novaeguineae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tropidonophis novaeguineae
  ('tropidonophis-parkeri', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tropidonophis parkeri
  ('tropidonophis-picturatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tropidonophis picturatus
  ('tropidonophis-punctiventris', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tropidonophis punctiventris
  ('tropidonophis-spilogaster', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tropidonophis spilogaster
  ('tropidonophis-statisticus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tropidonophis statisticus
  ('tropidonophis-truncatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Tropidonophis truncatus
  ('urotheca-decipiens', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Urotheca decipiens
  ('urotheca-dumerilii', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Urotheca dumerilii
  ('urotheca-fulviceps', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Urotheca fulviceps
  ('urotheca-guentheri', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Urotheca guentheri
  ('urotheca-lateristriga', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Urotheca lateristriga
  ('urotheca-multilineata', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Urotheca multilineata
  ('urotheca-myersi', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Urotheca myersi
  ('urotheca-pachyura', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Urotheca pachyura
  ('virginia-striatula', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Virginia striatula
  ('xenodon-dorbignyi', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Xenodon dorbignyi
  ('xenodon-guentheri', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Xenodon guentheri
  ('xenodon-histricus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Xenodon histricus
  ('xenodon-matogrossensis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Xenodon matogrossensis
  ('xenodon-merremii', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Xenodon merremii
  ('xenodon-nattereri', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Xenodon nattereri
  ('xenodon-neuwiedii', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Xenodon neuwiedii
  ('xenodon-pulcher', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Xenodon pulcher
  ('xenodon-rabdocephalus', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Xenodon rabdocephalus
  ('xenodon-semicinctus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Xenodon semicinctus
  ('xenodon-severus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Xenodon severus
  ('xenodon-werneri', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Xenodon werneri
  ('zamenis-hohenackeri', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Zamenis hohenackeri
  ('zamenis-lineatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Zamenis lineatus
  ('zamenis-persicus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Zamenis persicus
  ('zamenis-scalaris', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Zamenis scalaris
  ('buhoma-depressiceps', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Buhoma depressiceps
  ('buhoma-marlieri', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Buhoma marlieri
  ('buhoma-procterae', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Buhoma procterae
  ('buhoma-vauerocegae', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Buhoma vauerocegae
  ('boaedon-angolensis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Boaedon angolensis
  ('boaedon-arabicus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Boaedon arabicus
  ('boaedon-bedriagae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Boaedon bedriagae
  ('boaedon-bocagei', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Boaedon bocagei
  ('boaedon-branchi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Boaedon branchi
  ('boaedon-broadleyi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Boaedon broadleyi
  ('boaedon-capensis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Boaedon capensis
  ('boaedon-fradei', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Boaedon fradei
  ('boaedon-fuliginosus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Boaedon fuliginosus
  ('boaedon-geometricus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Boaedon geometricus
  ('boaedon-lineatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Boaedon lineatus
  ('boaedon-littoralis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Boaedon littoralis
  ('boaedon-longilineatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Boaedon longilineatus
  ('boaedon-maculatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Boaedon maculatus
  ('boaedon-mendesi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Boaedon mendesi
  ('boaedon-mentalis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Boaedon mentalis
  ('boaedon-montanus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Boaedon montanus
  ('boaedon-olivaceus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Boaedon olivaceus
  ('boaedon-paralineatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Boaedon paralineatus
  ('boaedon-perisilvestris', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Boaedon perisilvestris
  ('boaedon-radfordi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Boaedon radfordi
  ('boaedon-subflavus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Boaedon subflavus
  ('boaedon-subniger', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Boaedon subniger
  ('boaedon-subtaeniatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Boaedon subtaeniatus
  ('boaedon-upembae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Boaedon upembae
  ('boaedon-variegatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Boaedon variegatus
  ('boaedon-virgatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Boaedon virgatus
  ('elaiophis-inornatus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Elaiophis inornatus
  ('gonionotophis-brussauxi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Gonionotophis brussauxi
  ('gonionotophis-grantii', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Gonionotophis grantii
  ('gonionotophis-klingi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Gonionotophis klingi
  ('lamprophis-aurora', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lamprophis aurora
  ('lamprophis-fiskii', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lamprophis fiskii
  ('lamprophis-fuscus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lamprophis fuscus
  ('limaformosa-capensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Limaformosa capensis
  ('limaformosa-chanleri', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Limaformosa chanleri
  ('limaformosa-crossi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Limaformosa crossi
  ('limaformosa-guirali', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Limaformosa guirali
  ('limaformosa-savorgnani', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Limaformosa savorgnani
  ('limaformosa-vernayi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Limaformosa vernayi
  ('lycodonomorphus-bicolor', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycodonomorphus bicolor
  ('lycodonomorphus-laevissimus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycodonomorphus laevissimus
  ('lycodonomorphus-leleupi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycodonomorphus leleupi
  ('lycodonomorphus-mlanjensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycodonomorphus mlanjensis
  ('lycodonomorphus-obscuriventris', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycodonomorphus obscuriventris
  ('lycodonomorphus-rufulus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycodonomorphus rufulus
  ('lycodonomorphus-whytii', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycodonomorphus whytii
  ('lycophidion-acutirostre', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycophidion acutirostre
  ('lycophidion-albomaculatum', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycophidion albomaculatum
  ('lycophidion-capense', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycophidion capense
  ('lycophidion-chirioi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycophidion chirioi
  ('lycophidion-depressirostre', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Lycophidion depressirostre
  ('lycophidion-hellmichi', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Lycophidion hellmichi
  ('lycophidion-irroratum', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycophidion irroratum
  ('lycophidion-jacksoni', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycophidion jacksoni
  ('lycophidion-laterale', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycophidion laterale
  ('lycophidion-meleagre', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycophidion meleagre
  ('lycophidion-multimaculatum', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycophidion multimaculatum
  ('lycophidion-namibianum', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycophidion namibianum
  ('lycophidion-nanum', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycophidion nanum
  ('lycophidion-nigromaculatum', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycophidion nigromaculatum
  ('lycophidion-ornatum', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycophidion ornatum
  ('lycophidion-pembanum', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycophidion pembanum
  ('lycophidion-pygmaeum', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycophidion pygmaeum
  ('lycophidion-semiannule', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycophidion semiannule
  ('lycophidion-semicinctum', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycophidion semicinctum
  ('lycophidion-taylori', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycophidion taylori
  ('lycophidion-tchadensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycophidion tchadensis
  ('lycophidion-uzungwense', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycophidion uzungwense
  ('lycophidion-variegatum', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Lycophidion variegatum
  ('mehelya-egbensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Mehelya egbensis
  ('mehelya-gabouensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Mehelya gabouensis
  ('mehelya-laurenti', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Mehelya laurenti
  ('mehelya-poensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Mehelya poensis
  ('mehelya-stenophthalmus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Mehelya stenophthalmus
  ('alluaudina-bellyi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Alluaudina bellyi
  ('alluaudina-mocquardi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Alluaudina mocquardi
  ('compsophis-albiventris', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Compsophis albiventris
  ('compsophis-boulengeri', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Compsophis boulengeri
  ('compsophis-coulangesi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Compsophis coulangesi
  ('compsophis-fatsibe', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Compsophis fatsibe
  ('compsophis-infralineatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Compsophis infralineatus
  ('compsophis-laphystius', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Compsophis laphystius
  ('compsophis-vinckei', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Compsophis vinckei
  ('compsophis-zeny', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Compsophis zeny
  ('dromicodryas-bernieri', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dromicodryas bernieri
  ('dromicodryas-quadrilineatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Dromicodryas quadrilineatus
  ('duberria-atriventris', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Duberria atriventris
  ('duberria-lutrix', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Duberria lutrix
  ('duberria-rhodesiana', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Duberria rhodesiana
  ('duberria-shirana', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Duberria shirana
  ('duberria-variegata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Duberria variegata
  ('heteroliodon-fohy', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Heteroliodon fohy
  ('heteroliodon-lava', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Heteroliodon lava
  ('heteroliodon-occipitalis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Heteroliodon occipitalis
  ('ithycyphus-blanci', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Ithycyphus blanci
  ('ithycyphus-goudoti', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Ithycyphus goudoti
  ('ithycyphus-miniatus', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Ithycyphus miniatus
  ('ithycyphus-oursi', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Ithycyphus oursi
  ('ithycyphus-perineti', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Ithycyphus perineti
  ('langaha-madagascariensis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Langaha madagascariensis
  ('leioheterodon-geayi', 2, 'Mildly venomous', 'Usually limited effects', 'species_sourced'),  -- Leioheterodon geayi
  ('leioheterodon-madagascariensis', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Leioheterodon madagascariensis
  ('leioheterodon-modestus', 3, 'Venomous', 'Medically significant potential', 'species_sourced'),  -- Leioheterodon modestus
  ('liophidium-apperti', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Liophidium apperti
  ('liophidium-chabaudi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Liophidium chabaudi
  ('liophidium-maintikibo', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Liophidium maintikibo
  ('liophidium-mayottensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Liophidium mayottensis
  ('liophidium-pattoni', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Liophidium pattoni
  ('liophidium-rhodogaster', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Liophidium rhodogaster
  ('liophidium-therezieni', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Liophidium therezieni
  ('liophidium-torquatum', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Liophidium torquatum
  ('liophidium-trilineatum', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Liophidium trilineatum
  ('liophidium-vaillanti', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Liophidium vaillanti
  ('liopholidophis-baderi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Liopholidophis baderi
  ('liopholidophis-dimorphus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Liopholidophis dimorphus
  ('liopholidophis-dolicocercus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Liopholidophis dolicocercus
  ('liopholidophis-grandidieri', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Liopholidophis grandidieri
  ('liopholidophis-oligolepis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Liopholidophis oligolepis
  ('liopholidophis-rhadinaea', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Liopholidophis rhadinaea
  ('liopholidophis-sexlineatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Liopholidophis sexlineatus
  ('liopholidophis-varius', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Liopholidophis varius
  ('lycodryas-citrinus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Lycodryas citrinus
  ('lycodryas-cococola', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Lycodryas cococola
  ('lycodryas-gaimardi', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Lycodryas gaimardi
  ('lycodryas-granuliceps', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Lycodryas granuliceps
  ('lycodryas-guentheri', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Lycodryas guentheri
  ('lycodryas-inopinae', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Lycodryas inopinae
  ('lycodryas-inornatus', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Lycodryas inornatus
  ('lycodryas-maculatus', 0, 'Non-venomous', 'Non-venomous', 'species_sourced'),  -- Lycodryas maculatus
  ('lycodryas-pseudogranuliceps', 1, 'Mildly venomous', 'Low / poorly characterized effects', 'genus_inferred'),  -- Lycodryas pseudogranuliceps
  ('madagascarophis-colubrinus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Madagascarophis colubrinus
  ('madagascarophis-fuchsi', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Madagascarophis fuchsi
  ('madagascarophis-lolo', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Madagascarophis lolo
  ('madagascarophis-meridionalis', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Madagascarophis meridionalis
  ('madagascarophis-ocellatus', 2, 'Mildly venomous', 'Usually limited effects', 'genus_inferred'),  -- Madagascarophis ocellatus
  ('phisalixella-arctifasciata', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Phisalixella arctifasciata
  ('phisalixella-tulearensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Phisalixella tulearensis
  ('phisalixella-variabilis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Phisalixella variabilis
  ('pseudoxyrhopus-ambreensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Pseudoxyrhopus ambreensis
  ('pseudoxyrhopus-analabe', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Pseudoxyrhopus analabe
  ('pseudoxyrhopus-ankafinaensis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Pseudoxyrhopus ankafinaensis
  ('pseudoxyrhopus-heterurus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Pseudoxyrhopus heterurus
  ('pseudoxyrhopus-imerinae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Pseudoxyrhopus imerinae
  ('pseudoxyrhopus-kely', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Pseudoxyrhopus kely
  ('pseudoxyrhopus-microps', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Pseudoxyrhopus microps
  ('pseudoxyrhopus-oblectator', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Pseudoxyrhopus oblectator
  ('pseudoxyrhopus-quinquelineatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Pseudoxyrhopus quinquelineatus
  ('pseudoxyrhopus-sokosoko', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Pseudoxyrhopus sokosoko
  ('pseudoxyrhopus-tritaeniatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Pseudoxyrhopus tritaeniatus
  ('thamnosophis-epistibes', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Thamnosophis epistibes
  ('thamnosophis-infrasignatus', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Thamnosophis infrasignatus
  ('thamnosophis-lateralis', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Thamnosophis lateralis
  ('thamnosophis-martae', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Thamnosophis martae
  ('thamnosophis-mavotenda', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred'),  -- Thamnosophis mavotenda
  ('thamnosophis-stumpffi', 0, 'Non-venomous', 'Non-venomous', 'genus_inferred')  -- Thamnosophis stumpffi
) as v(slug, rating, status, rating_label, venom_basis)
where s.id = v.slug and s.checklist_version is not null and s.rating is null;

do $$
declare ven int; non int; unk int;
begin
  select count(*) filter (where rating > 0), count(*) filter (where rating = 0),
         count(*) filter (where rating is null)
    into ven, non, unk
    from public.species where checklist_version is not null;
  raise notice 'venom strip after seed 010: % venomous / % non-venomous / % unknown', ven, non, unk;
end $$;
