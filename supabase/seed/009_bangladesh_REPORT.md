# Bangladesh recorded-country seed 009 — report (2026-12-20)

**Status: prepared and tested locally only. Nothing was applied to the
hosted database, nothing was pushed, and the website tree was not edited.**
Hosted apply still needs the user's explicit approval for this seed.

Seed file: `seed/009_bangladesh_recorded_countries.sql`

## Source — verified in full

Al Haidar, I.K. et al. (2025) "Revisiting the snakes of Bangladesh: a
systematic review of species diversity and distribution patterns",
*Herpetozoa* 38: 253–269. DOI 10.3897/herpetozoa.38.e163473. Open access
(CC BY 4.0), published 25 September 2025.

The full confirmed list was read directly from **Table 1** ("List of
confirmed snake species of Bangladesh…", #1–89) in the publisher's
open-access full text (Pensoft). Nothing was reconstructed or invented:
all 89 names below come from that table. The paper's other categories
were **not** seeded: 3 regionally extinct (Table 2: *Acrochordus
granulatus*, *Boiga westermanni*, *Dieurostus dussumieri*), 16 deleted
(Table 3), and 33 anticipated/expected (Table 4).

## Reconciliation against the site (89 confirmed)

Checklist: `reptile_checklist_2026_10.xlsx` (4,252 Serpentes; one row,
*Arizona occidentalis*, has a blank order field). Existing BD links were
inferred from `enrichment/details-2026-12-20/enrichment.json` (= seed
007d, 44 checklist species with `bd`), curated `data.js` (33 profiled
species listing Bangladesh, one of which — *Boiga ochracea* — is a
non-checklist legacy row), and round-2 seed 008c (checked: **no** `bd`
additions). Profiled species keep common-name slugs as DB ids
(e.g. `russells-kukri-snake`); checklist-only species use scientific-name
slugs. All 12 seed targets are checklist taxa (`checklist_version`
set, incl. the profiled *Oligodon taeniolatus* per migration 023).

| Category | Count |
|---|---:|
| Haidar Table 1 confirmed | 89 |
| Already BD-linked, exact checklist name | 71 |
| Already BD-linked, via synonym mapping (below) | 5 |
| Already BD-linked, profiled non-checklist row (*Boiga ochracea*) | 1 |
| **Missing BD link → seeded by 009** | **12** |
| Unmatched / not in checklist with no mapping | 0 |

So before: **76** checklist species with a BD link (71 + 5), 77 total BD
rows incl. *Boiga ochracea*. After seed 009: **88** checklist, **89**
total — i.e. the BD-linked set then matches Haidar's confirmed 89
exactly, with no extra BD rows. (The two formerly "RD-only" BD species,
*Platyceps plinii* and *Oligodon violaceus*, turn out to be Haidar
species under synonym names — see below.)

## Species getting a new BD link (12)

| DB id (`species_id`) | Scientific name | Haidar Table 1 |
|---|---|---:|
| `enhydris-enhydris` | *Enhydris enhydris* | #12 |
| `fordonia-leucobalia` | *Fordonia leucobalia* | #14 |
| `gerarda-prevostiana` | *Gerarda prevostiana* | #15 |
| `boiga-multomaculata` | *Boiga multomaculata* | #25 |
| `coelognathus-radiatus` | *Coelognathus radiatus* | #31 |
| `russells-kukri-snake` | *Oligodon taeniolatus* (profiled; curated countries omitted Bangladesh) | #43 |
| `ptyas-korros` | *Ptyas korros* | #47 |
| `amphiesma-stolatum` | *Amphiesma stolatum* | #51 |
| `fowlea-flavipunctata` | *Fowlea flavipunctata* | #54 |
| `rhabdophis-himalayanus` | *Rhabdophis himalayanus* | #59 |
| `pseudoxenodon-macrops` | *Pseudoxenodon macrops* | #65 |
| `calliophis-melanurus` | *Calliophis melanurus* | #72 |

Several were missing because the seed-007 Reptile Database distribution
text was truncated/partial for them (e.g. *Enhydris enhydris* parsed as
China only, *Fordonia leucobalia* as Australia only, *Coelognathus
radiatus* as Indonesia only, *Amphiesma stolatum* as Taiwan only,
*Ptyas korros* as Myanmar only). Haidar Table 1 is the authority for
this seed; only the `bd` link is added, other countries are untouched.

## Synonym mappings (Haidar name → checklist/DB name, all already linked)

| Haidar Table 1 name | Checklist / DB name | Evidence |
|---|---|---|
| *Indotyphlops porrectus* (Stoliczka, 1871) #5 | *Pseudoindotyphlops porrectus* (`pseudoindotyphlops-porrectus`) | Same epithet/author/year in checklist; RD distribution already includes Bangladesh |
| *Argyrogena fasciolata* (Shaw, 1802) #19 | *Platyceps plinii* (`platyceps-plinii`) | Deepak et al. 2021, *Vertebrate Zoology* 71:253–316: banded racer *Argyrogena fasciolata* auctt. → *Platyceps plinii* comb. nov.; RD lists *Argyrogena fasciolata* — Al Haidar et al. 2025 in its synonymy, distribution incl. Bangladesh. (Not *Ahaetulla fasciolata* Fischer, 1885, a different Indonesian species.) |
| *Oligodon kheriensis* Acharji & Ray, 1936 #44 | *Oligodon violaceus* (`oligodon-violaceus`) | Lee 2026, *Zootaxa* 5785(2):334–351: *Coronella violacea* Cantor, 1839 (type locality Rangpur, Bangladesh) is the senior synonym of *O. kheriensis*; RD checklist uses *O. violaceus*, distribution incl. Bangladesh |
| *Blythia reticulata* (Blyth, 1855) #52 | *Trachischium reticulata* (`trachischium-reticulata`) | Same epithet/author/year; "Blyth's Reticulated Snake" in both; RD distribution incl. Bangladesh |
| *Hydrophis cantoris* Günther, 1864 #78 | *Microcephalophis cantoris* (`microcephalophis-cantoris`) | Same epithet/author/year; "Cantor's narrow-headed sea snake" in both; RD distribution incl. Bangladesh |

No unmatched Haidar names remain.

## Excluded uncertain/conflicting (per instruction — not added)

- ***Boiga ochracea*** (#26, profiled `tawny-cat-snake`): kept as-is.
  It already has a BD link and is not a checklist taxon (one of the 5
  unresolved legacy rows in migration 023), so it is not in the seed
  and not in the 76 → 88 checklist count.
- ***Platyceps plinii***: not added by this seed — already BD-linked
  (seed 007d); Haidar confirms the same taxon as *Argyrogena fasciolata*.
- ***Oligodon violaceus***: not added by this seed — already BD-linked
  (seed 007d); Haidar confirms the same taxon as *Oligodon kheriensis*.
- ***Sinomicrurus gorei***: not Haidar-confirmed; RD distribution lists
  "Bangladesh ? (Moulvibazar, Sunamganj)" and seed 007 correctly stored
  `bd` as uncertain only. No link added; fixture test confirms it stays
  unlinked.

## Seed guards and local test

Guarded/idempotent in 007/008 style: inserts into `species_countries`
only where the species exists with `checklist_version IS NOT NULL` and
no `bd` link exists, `ON CONFLICT DO NOTHING`, plus a verification
`DO` block reporting checklist/total BD counts. The 77 already-linked
species are deliberately not listed in the seed values.

Local PostgreSQL 16 fixture reproducing the current BD state exactly
(76 checklist BD rows from the real enrichment/profiled slugs + 1
non-checklist *Boiga ochracea* row; 12 targets present without BD;
*Sinomicrurus gorei* present without BD), seed run twice:

- Before: checklist BD **76**, total BD **77**.
- Run 1: `INSERT 0 12`; notice: checklist BD **88**, total BD **89**.
- Run 2: `INSERT 0 0`; identical counts — idempotent, no errors.
- Guard checks: all 12 targets linked; *S. gorei* still 0 BD links;
  `tawny-cat-snake` still exactly 1.

This was a fixture, not a hosted-DB dump; verify hosted counts
before/after any approved apply, as with seed 007.

## Caveats / follow-ups for approval

1. **Frontend `data.js` still omits Bangladesh** for *Oligodon
   taeniolatus* (`russells-kukri-snake` countries: Afghanistan, India,
   Pakistan, Sri Lanka). Seed 009 fixes the DB link only; editing
   `data.js` is a website-tree change outside this task's scope and
   needs its own approval. The other 11 are checklist-only species
   with no `data.js` entry.
2. This seed adds recorded-country links only. It does not expand the
   326 fully-profiled set (34 of the 89 are profiled; 33 already showed
   Bangladesh, *O. taeniolatus* is the fix), and adds no common names,
   photos, or other countries.
3. Site copy that scopes Bangladesh counts (if any) should be updated
   to 88 checklist / 89 total BD-linked species after an approved apply.
