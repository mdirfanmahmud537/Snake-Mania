# Species-details enrichment round 2 — report (2026-12-20)

Trigger: after seed 007 was applied and the remaining unknowns were reported
honestly, the user said **“verified source theke bhoren”** (fill from verified
sources). This round pursued every remaining gap with licence-clean,
attributable sources only.

**Status: built and tested locally only. Nothing was applied to the hosted
database, nothing was pushed to GitHub, and the live working tree was not
touched.** Hosted apply still needs the user's approval.

## Coverage before → after (if seed 008a–f is approved and applied)

| Field | Before | Filled this round | After | Still unknown |
|---|---:|---:|---:|---:|
| English common name (checklist) | 3,854 / 4,252 | 21 | **3,875 / 4,252** | 377 |
| Species with ≥1 recorded country (checklist) | 4,197 / 4,252 | 48 species / 74 links | **4,245 / 4,252** | 7 |
| Country table / total country links | 184 / 10,665 | 2 countries (`tc`, `um`) / 74 links | **186 / 10,739** | — |
| IUCN conservation category (checklist) | 3,462 / 4,252 | 26 | **3,488 / 4,252** | 764 |
| Venom known (checklist strip) | 876 venomous · 850 non-venomous · 2,526 unknown | 113 mildly venomous · 24 non-venomous | **989 · 874 · 2,389 unknown** | 2,389 |
| Verified primary photo (all species rows) | 3,198 / 4,259 | 32 | **3,230 / 4,259** | 1,029 |

No field was completed by guessing. The remaining unknowns are mostly
genuine source gaps, not unfinished copying.

## 1. Distribution — 48 of 55 resolved; 7 stay unknown

Key finding: **23 of the 55 were parser failures, not true unknowns.** The
already-licensed Reptile Database distribution text named the country in
island/typo forms (“Bahama Is.”, “St. Vincent”, “Philippine Islnds”,
“Indoensia”, “Sao Tome I”, etc.). Two seed-007 parser artefacts were also
corrected in the new links (Principe `gn` → `st`; *Pituophis ruthveni* had
been treated as introduced-only).

The other resolved species came from original/recent descriptions (mostly
2026 taxa, several via GBIF CC0 treatment datasets / Herpetozoa CC BY) and
IUCN/Catalogue of Life/ITIS country lists. Examples of careful
disambiguation: *Liophidium mayottensis* = Mayotte (`yt`) only, not Comoros;
*Madatyphlops comorensis* = Comoros (`km`) only, because Mayotte animals are
*M. eudelini*.

### GBIF occurrence rule — designed, tested, and deliberately gated

A defensible occurrence rule was built and applied as evidence:
`PRESENT` only; basis of record excluding living/fossil specimens; no
geospatial issue; ≥5 filtered records; ≥2 datasets; ≥3 distinct recorders;
≥3 CC0/CC BY records (CC BY-NC-only evidence excluded).

Thresholds alone proved unsafe: **15 country cells passed the rule yet are
false**, mostly pre-split taxonomic concepts (e.g. *Macroprotodon* in
Portugal, *Typhlops lumbricalis* in Cuba, *Corallus cookii* outside its real
range). Therefore **no country was seeded on occurrence evidence alone**.
Occurrences were used only to corroborate/disambiguate checklist or
description ranges. Introduced and uncertain records remain excluded, as in
seed 007.

Taxonomic-conflict holds (not seeded): *Macroprotodon cucullatus* in
Morocco/Portugal/Spain; *Tropidolaemus wagleri* in Vietnam (uncertain),
Brunei and Philippines. These need an “uncertain” schema/label before they
could be shown honestly.

The 7 staying “distribution not yet verified”: *Epictia unicolor*,
*Homalopsis hardwickii* (uncertain only), *Indotyphlops filiformis*
(“South Asia” too vague), *I. longissimus*, *Madatyphlops albanalis*
(origin genuinely unknown), *Opisthotropis atra*, *Tantilla trilineata*.

Proposed honest site wording:

> Countries are where the species is recorded in the Reptile Database /
> Catalogue of Life / IUCN checklists, or in its original description —
> “recorded in”, not a complete verified range. A small number are
> corroborated by GBIF occurrence records. Introduced and uncertain records
> are not shown. “Distribution not yet verified” means no checklist country
> could be confirmed, not that the species occurs nowhere.

## 2. Common names — 21 of 398 filled; 377 stay blank

Additional verified routes were exhausted:

- GBIF vernacular names across all sources, matched on both the site name
  and the Reptile Database name: 8 names, all Catalogue of Life CC BY, all
  through genus transfers round 1 missed (e.g. *Dinodon* ← *Lycodon*).
- ChecklistBank Catalogue of Life 2026 vernacular data: 0 new.
- Wikidata (CC0): 1 label + 8 aliases accepted after rejecting synonyms,
  “NA”, and a typo alias.
- Wikipedia sitelink titles: 1 (“Desert whip snake”).
- Targeted literature: 3, including the gender-variant match
  *Euprepiophis conspicillatus* = “Japanese Woodsnake”.

Animal Diversity Web was not used: its licence statement is ambiguous
(ShareAlike/NonCommercial ShareAlike), there is no bulk route, and coverage
for these obscure taxa is effectively zero. A Wikipedia bulk lead-extract
retry repeatedly timed out and was stopped; expected yield is low because
most of the 233 existing articles use the scientific name as the title. Any
retry should be separately approved.

Only attested English names were seeded — no transliterations or invented
names. The other 377 honestly keep scientific-name-only display.

## 3. IUCN conservation — only 26 of 790 defensibly filled

Plainly: **there is no licence-clean bulk source that fills the bulk of the
790.** 515 of them were described in 2010 or later and simply have not been
assessed.

The 26 seeded categories are same-nominal-taxon assessments that seed 007's
exact-name matching missed because of genus transfers, gender endings, or
replacement names (e.g. *Leptomicrurus collaris* assessed as *Micrurus
collaris*, Least Concern; *Thelotornis uluguruensis* as *Xyelodontophis*,
Endangered). Source is the same as seed 007: IUCN Red List v2026-1 via GBIF,
CC BY 4.0, DOI 10.15468/0qnb58, category only. Matches used
epithet-stem + author + year, with homonym traps manually rejected.
Result: Least Concern 16 · Data Deficient 9 · Endangered 1; assessment years
2010–2022.

Another 35 species are split/lump candidates (e.g. *Vipera nikolskii* inside
the *V. berus* assessment; *Dendrelaphis sinharajensis* Endangered but lumped
into *D. effrenis*). They are documented in
`gap-b-iucn-venom/iucn_candidates_not_seeded.csv` and deliberately **not**
seeded into the plain conservation column, because the site has no
provenance/note field to explain “assessed as part of another taxon”.

Wikidata added 0 (720/790 have items, only 7 carry a status, all stale or
duplicates). Older Red List versions are superseded and unsafe. No reusable
national red-list bulk dataset with a clear licence was found. IUCN's own API
needs an account/key and restricts redistribution; the GBIF CC BY copy remains
the legitimate route.

Recommended wording for the remaining 764: **“Not evaluated — no IUCN Red
List assessment found.”** Never a guessed Least Concern.

## 4. Venom — 137 resolved; 2,389 stay unknown

All 137 are labelled by basis: 114 `family_inferred`, 17 `genus_inferred`,
and 6 species-level sourced (`venom_basis` NULL). Venom type is deliberately
left NULL; no “neurotoxic/haemotoxic” labels were invented.

- **The 12 seed-006 taxa all resolved at rating 1–2:** *Emydocephalus* ×2 =
  1 (reduced but functioning venom glands — not 0, not 3);
  *Homoroselaps dorsalis* 1 / *H. lacteus* 2; *Macrelaps microlepidotus* 2
  (flagged as the strongest of the 12); Micrelapidae ×6 = 1;
  *Psammodynastes pulverulentus* 2.
- **Homalopsidae (58), with an important correction:** the family is not
  uniformly mildly venomous. The fangless basal clade (*Brachyorrhos* 5 +
  *Calamophis* 4 + *Karnsophis* 1) is rating 0, genus-inferred; the other 48
  rear-fanged species are rating 2, family-inferred.
- **Psammophiidae (53):** rating 2, family-inferred. Rare systemic *Malpolon*
  effects are noted in the evidence file; rating 2 (“usually limited
  effects”) remains the honest mapping.
- **Other unambiguous groups (14):** Xenodermidae remainder 8,
  Anomochilidae 3, Xenophidiidae 2 (rating 0, family-inferred, weaker source
  tier flagged), and *Pseudaspis cana* 0 species-level.
- *Pythonodipsas*, *Buhoma*, and Cyclocoridae stay unknown because evidence
  is conflicting or poor.

Remaining 2,389 by family: Colubridae 2,151 · Lamprophiidae 93 ·
Pseudoxyrhophiidae 89 · Atractaspididae 43 · Cyclocoridae 8 · *Buhoma* 4 ·
*Pythonodipsas* 1. Mixed families stay unknown; there is still no
authoritative per-species bulk list for rear-fanged colubrids, and rating
them individually without sources would be fabrication.

## 5. Photos — 32 more verified; 1,029 rows still have none

A bounded, deeper pass over all 1,061 photo-less rows found **32 species**
with a clean, licence-verified free photo ready to seed (31 exact-binomial,
1 same-epithet synonym). Chosen routes: iNaturalist 16, GBIF 7,
Wikidata→Commons 5, Wikimedia Commons 4. Licences: CC BY 4.0 ×19,
CC BY-SA 4.0 ×8, CC0 ×3, CC BY-SA 2.0/2.5 ×1 each. Zero NC/ND/unknown in the
seed. All 32 URLs were HEAD-checked (200), with no duplicate
(species, URL) pairs and no overlap with prior seed URLs.

Manual QC demoted 6 initial picks (wrong-species Wikidata image,
multi-species plate, historical illustration, museum specimen photos) and
dropped 3 URLs already seeded for a different species. Maps, diagrams,
captive animals, and weak needs-ID records were excluded.

Not seeded, by policy:
- **99 species** have only CC BY-NC / BY-NC-SA photos (listed separately).
- **85 species** have review-tier candidates only (mostly preserved-specimen
  photos, needs-ID/captive records, illustrations, different-epithet
  synonyms).
- **854 species** have no candidate on any route checked.
- Flowerpot Snake and Silver Boa still have nothing anywhere; a GBIF CC0 hit
  for *Indotyphlops pammeces* was an archive.org book page and was rejected.

Openverse was quota-blocked (anonymous 429 on first request and on a later
single re-probe), so synonym-first Openverse/Flickr-CC remains the one
untested route; a free Openverse API key or quota reset might add roughly
10–25 more. Flickr direct was not used (no API key; no scraping). Of the
~291 Reptile-Database-photo species, 21 are among the 32 seeds and 270 remain
unresolved; there is no licence-verifiable bulk route from RD to the original
photographers without scraping RD or per-photographer permission.

Honest conclusion: a verified free photo for every species is **not
achievable from checked sources today**. Most of the remaining ~850 would
need new photography or donations.

## Prepared seeds (local only, apply order 008a–f)

All in `seed/` under this directory:

1. `008a_countries.sql` — 45 country rows insert-if-missing (`tc`, `um` new;
   the rest already exist).
2. `008b_common_names.sql` — 21 guarded common-name UPDATEs.
3. `008c_species_countries.sql` — 74 country links for 48 species, with an
   extra guard: only species with no existing links can receive links, so
   profiled/seed-007 species can never gain links from this file.
4. `008d_iucn_same_taxon.sql` — 26 guarded IUCN category UPDATEs.
5. `008e_venom_round2.sql` — 137 guarded venom UPDATEs with
   `venom_basis` labelling.
6. `008f_species_images.sql` — 32 guarded photo INSERTs (checklist species
   only, no existing primary image, `(species_id, url)` new).

Guards throughout: checklist taxa only, fill NULL/unknown only, profiled 326
never overwritten, idempotent. Per-field provenance is in the three gap
folders (`gap-a-distribution-names/`, `gap-b-iucn-venom/`, `gap-c-photos/`),
each with its own REPORT.md, data CSV/JSON, scripts, and raw evidence.

## Local Postgres test — PASS

A scratch PostgreSQL 16 cluster was loaded with a fixture reproducing the
current aggregate state exactly (real target slugs; dummy filler rows for the
rest): countries 184, named 3,854, conservation 3,462, species with country
4,197, total links 10,665, venom strip 876/850/2,526, primary images 3,198.

Seed 008a–f was then run **twice**:

- After run 1: countries **186**, named **3,875**, conservation **3,488**,
  species with country **4,245**, total links **10,739**, strip
  **989/874/2,389**, primary images **3,230**.
- After run 2: identical counts — fully idempotent, no errors.
- Guard checks: 7 legacy rows untouched; `tc`/`um` inserted; 131
  inferred-venom rows labelled; species-level venom rows present with
  `venom_basis` NULL; photo target received exactly one primary image.

This was a local fixture test, not a hosted-database dump; hosted counts
should still be verified before/after any approved apply, as with seed 007.

## What still cannot be filled, and decisions for the user

1. **Approve hosted apply of seed 008a–f** (in order), then a small frontend
   copy update: new scoped counts, venom strip 989/874/2,389, photo coverage
   3,230/1,029, distribution “recorded in” wording, IUCN “Not evaluated”
   wording, and attribution additions (GBIF occurrence corroboration,
   Wikidata CC0, Wikipedia CC BY-SA names; photo credits already travel with
   each image).
2. **377 common names / 764 IUCN / 2,389 venom / 7 distribution** remain
   unknown because no verified source covers them. They stay visibly
   labelled; filling them would require fabrication.
3. **Photo policy choices:** accept CC BY-NC photos (+99 identified), accept
   labelled specimen/review photos (up to +85), or keep the current
   free-licence-only policy. A free Openverse API key could unlock one more
   bounded pass (~10–25 expected).
4. **IUCN split/lump candidates (35)** and distribution taxonomic holds
   could only be shown honestly if the schema/site gains a provenance or
   “uncertain” label.
5. No account, key, or payment was needed for anything seeded in this round.
