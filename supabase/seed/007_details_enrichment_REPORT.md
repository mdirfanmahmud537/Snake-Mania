# Species-details enrichment — report (2026-12-20)

Trigger: user complaint "2950+details kisoi nai ga" (2,950+ species have no
details). Of 4,252 checklist species, 3,933 were checklist-only with blank
common name, distribution and conservation. This round fills most of that
from licence-clean bulk sources. **Nothing applied to the hosted DB,
nothing pushed.** Seed files are prepared locally for his approval.

## Coverage (of 3,933 checklist-only species)

| Field | Filled | % | Still unknown |
|---|---:|---:|---:|
| English common name | 3,535 | 89.9% | 398 |
| Distribution (≥1 country) | 3,878 | 98.6% | 55 |
| IUCN conservation category | 3,143 | 79.9% | 790 (not assessed / not in Red List v2026-1) |
| All three | 2,934 | 74.6% | — |
| At least one | 3,917 | 99.6% | 16 with nothing |

Checklist-wide after apply (319 profiled already complete):
common name 3,854/4,252 · countries 4,197/4,252 · conservation 3,462/4,252.
Country links: 9,004 across 183 country codes (88 new countries added to the
95-row countries table; avg 2.32 countries per species).

## Sources, licences, access terms (verified 2026-12-20)

1. **Reptile Database via ChecklistBank dataset 1008, v2026-06, CC BY,
   DOI 10.48580/d37s** — bulk ColDP download, no account/key, free.
   English common names (3,054) + distribution text parsed to countries.
   Matched 3,918/3,933 (3,811 exact name + 107 epithet+author+year genus
   transfers, e.g. Dinodon←Lycodon; 15 unmatched are post-June-2026 taxa).
   Note: reptile-database.org itself objects to scraping (content withdrawn
   over AI scraping) and its current full dump is collaborators-on-request;
   the ChecklistBank CC BY copy is the legitimate bulk route. Attribution:
   Uetz & Hošek, The Reptile Database, DOI + CC BY link.
2. **IUCN Red List v2026-1 via GBIF dataset 19491596, CC BY 4.0,
   DOI 10.15468/0qnb58** — bulk DwC-A download, no account/key.
   Conservation category for 3,143 (LC 1,966 · DD 646 · EN 167 · VU 146 ·
   NT 131 · CR 84 · EX 3) + 145 common names. The 3 Extinct
   (Bolyeria multocarinata, Clelia errabunda, Erythrolamprus perfuscus)
   are in the living checklist but IUCN-assessed Extinct — shown honestly.
   IUCN's own API needs a free account+key and bans scraping/redistribution
   of assessment data (categories alone are unrestricted); the GBIF CC BY
   copy avoids all of that. Only the category is used, never assessment text.
3. **Catalogue of Life (CC BY 4.0) / ITIS (CC0) via GBIF species API** —
   common-name gap-fill for 336 more species; source recorded per species.
   398 species still have no English common name in any checked source —
   they keep showing scientific name only, honestly.

## Honest caveats

- **Distribution text is sometimes incomplete in the source dump**
  (e.g. Acrochordus granulatus lists only "China (Hainan)"). Parsed
  countries are "recorded in", not a verified complete range. Parser is
  conservative: introduced-range countries (8 links) and uncertain "?"
  countries (79 links) were excluded, unparsed segments logged.
  Validation vs the human-corrected 326: parser never invents countries,
  but source text is narrower than the site's broad-range summaries for
  some wide-ranging species. Site copy should say distribution is
  Reptile-Database-recorded countries, may be incomplete.
- **GBIF occurrence-derived countries were probed but NOT seeded**:
  37/55 no-country species have occurrences, but with visible errors
  (Corallus cookii occurrences in Colombia/Peru = misIDs; singleton
  captive/error records). Seeding them would need a threshold rule +
  "occurrence-derived" labelling — his decision.
- Conservation "unknown" (790) = not assessed in Red List v2026-1.
  Site should show "Not evaluated / not yet assessed", never a guessed LC.
- Common names are source-attributed per species in enrichment.json;
  alternatives kept. A few may be obscure regional names.

## Venom (2,526 unknown) — honest assessment, nothing seeded

No licence-clean bulk species-level venom dataset exists. WHO medically-
important lists cover only Elapidae/Viperidae/Atractaspis-type taxa already
resolved by seed 006. Remaining unknowns are mostly Colubridae (2,151),
where ~700 species worldwide are rear-fanged venom-producers but there is
no authoritative per-species list to copy; assigning ratings would be
fabrication. Defensible partial options needing his decision:
(a) mildly-venomous rating 1–2 for the 12 known taxa seed 006 left
(Emydocephalus 2, Homoroselaps 2, Macrelaps 1, Micrelapidae 6,
Psammodynastidae 1); (b) genus-level inference round 2 for Homalopsidae
(58) / Psammophiidae (53) with cited sources, labelled inferred.
Bulk of Colubridae stays honestly "venom unknown".

## Prepared files (local only)

- `seed/007a_countries.sql` — 89 new countries
- `seed/007b_common_names.sql` — 3,535 guarded UPDATEs (NULLs only)
- `seed/007c_conservation.sql` — 3,143 guarded UPDATEs (NULLs only)
- `seed/007d_species_countries.sql` — 9,004 country links + verification NOTICE
- `enrichment.json` — per-species values + per-field provenance
- `scripts/` — fetch/parse/build/generate pipeline (rerunnable)
- `raw/` — downloaded archives + GBIF probe results

Guards: checklist taxa only, fill NULLs only, 326 profiled never
overwritten, idempotent. SQL slug/quote sanity checked; not yet run
against a local Postgres (none on this VM) — recommend test-DB run
before hosted apply, as with seed 006.

## Blockers / decisions for the user

1. Approve hosted apply of seed 007a–d (Supabase SQL editor, in order).
2. Site attribution for CC BY sources (footer/About line) + honest
   distribution/conservation wording — small frontend change after apply.
3. Occurrence-derived countries for the 55: seed with threshold+label, or not.
4. Venom partial options (a)/(b) above, or leave unknown.
5. No account/key/payment needed for anything in this round. IUCN API
   account only if he later wants assessment details beyond category.
