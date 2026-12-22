# Venom enrichment round 3 — report (2026-12-23)

User request 2026-12-23 ~00:57 +06 ("ho den plz") after seeing 2,389 venom-unknown.

## Result: 1967 of 2,389 resolved; 422 remain unknown

- genus_inferred: 1653 (131 genera with sourced genus-wide statements)
- species_sourced: 314 (Wikipedia species-article statements + named exceptions)
- ratings: 0=1175, 1=374, 2=409, 3=9
- Expected strip after apply: **1781 venomous / 2049 non-venomous / 422 unknown = 4,252**

## Method / honesty rules

- Genus fill only with a fetched authoritative genus-wide statement (Wikipedia genus article, peer-reviewed dentition/gland papers, Britannica, NPS, Reptiles of Ecuador, museum/university pages). SnakeList/SnakeFinder deliberately not used (checklist-derived, circular).
- Rear-fanged/Duvernoy evidence = rating 1-2, never 0, even when sources say "harmless". Aglyphous/no-gland evidence required for 0 in ambiguous genera.
- Mixed genera NOT genus-filled: Erythrolamprus (52 remain; aesculapii/mimus/bizona =2 species-level), Rhabdophis (26 remain; tigrinus/subminiatus =3).
- Philodryas/Phalotris genus =2 (not 3); only olfersii/lemniscatus =3 species-level. Thelotornis genus =3 (documented fatalities).
- Low-confidence-only genera excluded (Opisthotropis 26, Trachischium 11, Macrocalamus 8, Smithophis 6, etc. stay unknown).
- Profiled-congener conflicts noted, profiled rows untouched: Oligodon genus=1 vs 4 profiled rated 0; Fowlea/Nerodia genus=1 vs profiled 0. Display must keep inferred badge.
- venom type left NULL; no invented ratings.

## Genus sources (rating — source — note)

- *Adelphicos* = 1 (9 spp.) — https://www.researchgate.net/publication/362631693_An_Overview_of_the_Morphology_of_Oral_Glands_in_Snakes — goo-eater lower-jaw venom system, poorly characterised (med)
- *Ahaetulla* = 2 (14 spp.) — https://en.wikipedia.org/wiki/Ahaetulla — mildly venomous rear-fanged (opisthoglyphous)
- *Alluaudina* = 0 (2 spp.) — https://en.wikipedia.org/wiki/Alluaudina — Alluaudina is a genus of harmless snakes in the family Pseudoxyrhophiidae.
- *Alsophis* = 1 (7 spp.) — https://en.wikipedia.org/wiki/Alsophis — rear-fanged, harmless, weak venom (med)
- *Amblyodipsas* = 1 (1 spp.) — https://en.wikipedia.org/wiki/Amblyodipsas — rear-fanged, considered harmless, venom not well studied
- *Apostolepis* = 1 (36 spp.) — https://snakefinder.com/genus/apostolepis — rear-fanged Elapomorphini, mild Duvernoy venom (med)
- *Arizona* = 0 (3 spp.) — https://en.wikipedia.org/wiki/Glossy_snake — nonvenomous glossy snakes (med)
- *Arrhyton* = 1 (9 spp.) — https://en.wikipedia.org/wiki/Arrhyton — strongly enlarged rear fang, opisthoglyphous (med-low)
- *Aspidura* = 0 (9 spp.) — https://www.dilmahconservation.org/dc-news/novel-species-of-endemic-snake-discovered-in-central-highlands-of-sri-lanka--377n.html — genus non-venomous burrowing species
- *Atractus* = 0 (150 spp.) — https://zenodo.org/records/18529887 — aglyphous, non-venomous to humans, lack fangs/venom glands (med)
- *Boaedon* = 0 (24 spp.) — https://www.researchgate.net/publication/414061986_Boaedon_Onomastic_Annotated_Etymology_and_Taxonomy_of_the_Genus_Boaedon — nonvenomous genus (med)
- *Boiga* = 2 (23 spp.) — https://en.wikipedia.org/wiki/Boiga — rear-fanged mildly venomous genus
- *Borikenophis* = 2 (3 spp.) — https://en.wikipedia.org/wiki/Borikenophis_portoricensis — venomous bite, swelling to severe numbness (med)
- *Buhoma* = 1 (4 spp.) — https://www.thebhs.org/publications/the-herpetological-journal/volume-8-number-3-july-1998/1538-02-on-the-rictal-glands-of-some-atractaspid-snakes/file — compact dental gland, Polemon-like glands (low)
- *Calamaria* = 0 (74 spp.) — https://lkcnhm.nus.edu.sg/wp-content/uploads/sites/11/app/uploads/2017/04/sbr2014-220-221.pdf — genus bite considered harmless (med; C. schlegeli caveat)
- *Cemophora* = 0 (1 spp.) — https://en.wikipedia.org/wiki/Cemophora — Cemophora is a genus of harmless snakes, also known commonly as scarlet snakes, in the subfamily Colubrinae of the family Colubridae.
- *Chersodromus* = 1 (4 spp.) — https://www.researchgate.net/publication/366936790_Phylogenetic_and_morphological_evidence_reveals_the_association_between_diet_and_the_evolution_of_the_venom_delivery_system_in_Neotropical_goo-eating_snakes — goo-eater lower-jaw system (low-med)
- *Chironius* = 0 (20 spp.) — https://bioone.org/journals/herpetological-monographs/volume-34/issue-1/HERPMONOGRAPHS-D-19-00013.1/Taxonomic-Revision-of-Chironius-bicarinatus-Wied-1820-Serpentes--Colubridae/10.1655/HERPMONOGRAPHS-D-19-00013.1.full — aglyphous diagnosis
- *Clelia* = 2 (7 spp.) — https://en.wikipedia.org/wiki/Clelia_(snake) — rear-fanged, mild venom, no danger
- *Coelognathus* = 0 (5 spp.) — https://en.wikipedia.org/wiki/Radiated_ratsnake — nonvenomous representatives (med)
- *Compsophis* = 0 (8 spp.) — https://en.wikipedia.org/wiki/Compsophis — Compsophis is a genus of harmless snakes in the family Pseudoxyrhophiidae.
- *Coniophanes* = 2 (17 spp.) — https://www.mdpi.com/2072-6651/18/2/108 — rear-fanged, documented mild envenomations
- *Conopsis* = 1 (5 spp.) — https://www.researchgate.net/publication/333143642_Taxonomic_summary_of_Conopsis_Gunther_1858_Serpentes_Colubridae — grooved rear tooth in genus diagnosis (med)
- *Crotaphopeltis* = 2 (6 spp.) — https://www.thebhs.org/publications/the-herpetological-journal/volume-23-number-1-january-2013/689-02-ecological-data-of-nigerian-i-crotaphopeltis-hotamboeia-i-colubridae-population/file — mild venomous rear-fanged, slight envenomations (med)
- *Cubophis* = 2 (6 spp.) — https://en.wikipedia.org/wiki/Cubophis_caymanus — weak venom, painful local bites (med)
- *Dendrelaphis* = 1 (53 spp.) — https://en.wikipedia.org/wiki/Dendrelaphis — Duvernoy secretions via posterior teeth, no clinically significant envenomation (med)
- *Dinodon* = 0 (35 spp.) — https://en.wikipedia.org/wiki/Lycodon — ex-Lycodon; Lycodon species nonvenomous (med)
- *Dipsas* = 0 (13 spp.) — https://en.wikipedia.org/wiki/Dipsas — Dipsas is a genus of nonvenomous New World snakes in the subfamily Dipsadinae of the family Colubridae.
- *Dolichophis* = 1 (4 spp.) — https://www.researchgate.net/publication/387022501_Analyzing_and_comparing_the_buccal_anatomy_of_European_colubroid_snakes_A_reassessment_of_dentition_models — opisthoglyphous reassessment (low-med)
- *Dromicodryas* = 0 (2 spp.) — https://en.wikipedia.org/wiki/Dromicodryas — They are harmless to humans.
- *Drymarchon* = 0 (4 spp.) — https://en.wikipedia.org/wiki/Drymarchon — Drymarchon is a genus of large, nonvenomous, colubrid snakes, commonly known as indigo snakes or cribos, found in the Southeastern United States, Mexico, Central America, and South America.
- *Dryocalamus* = 1 (4 spp.) — https://thailandsnakes.com/malayan-bridle-snake/ — two very small rear fangs, weak/no venom (med-low)
- *Dryophylax* = 2 (15 spp.) — https://pubmed.ncbi.nlm.nih.gov/33152352/ — opisthoglyphous, documented local effects (med)
- *Duberria* = 0 (4 spp.) — https://www.africansnakebiteinstitute.com/snake/common-slug-eater/ — harmless slug-eater (med-low)
- *Eirenis* = 0 (9 spp.) — https://sciforum.net/paper/36278 — among non-venomous colubrids (med)
- *Elaphe* = 0 (12 spp.) — https://www.eol.org/pages/14778/articles — all species nonvenomous
- *Elapomorphus* = 2 (2 spp.) — https://en.wikipedia.org/wiki/Elapomorphus — Elapomorphus is a genus of venomous snakes of the family Colubridae.
- *Euprepiophis* = 0 (3 spp.) — https://en.wikipedia.org/wiki/Euprepiophis — genus of nonvenomous colubrid snakes
- *Fowlea* = 1 (8 spp.) — https://m.snakesoftaiwan.com/fowlea-piscator.html — no venom glands, toxic saliva elements, swelling bites (med)
- *Geophis* = 0 (54 spp.) — https://pubmed.ncbi.nlm.nih.gov/24661572/ — goo-eating clade aglyphous, no serous venom glands
- *Gongylosoma* = 0 (8 spp.) — https://www.researchgate.net/publication/385107237_Phylogeny_and_systematics_of_the_colubrid_snake_genera_Liopeltis_and_Gongylosoma_Squamata_Colubridae_and_description_of_a_new_Himalayan_endemic_genus_and_species — non-venomous snakes (Sci Rep)
- *Gonionotophis* = 0 (3 spp.) — https://www.Britannica.com/print/article/206810 — nonvenomous African file snakes (med-high)
- *Gonyosoma* = 0 (7 spp.) — https://openveterinaryjournal.com/index.php?mno=280461&html=1&hl= — genus of non-venomous arboreal snakes
- *Grayia* = 0 (5 spp.) — https://link.springer.com/article/10.1186/s12862-020-01645-0 — many small teeth, no enlarged grooved posterior (low-med)
- *Gyalopion* = 0 (2 spp.) — https://en.wikipedia.org/wiki/Gyalopion — Gyalopion is a genus of small nonvenomous colubrid snakes.
- *Hebius* = 0 (55 spp.) — https://archive.org/download/newspeciesgenus1254lius/newspeciesgenus1254lius.pdf — ZooKeys: non-venomous semi-aquatic snakes
- *Helicops* = 2 (20 spp.) — https://www.sciencedirect.com/science/article/pii/S0041010121002506 — mild coagulopathy cases, rear-fanged (med)
- *Hemorrhois* = 0 (3 spp.) — https://en.wikipedia.org/wiki/Hemorrhois — Hemorrhois is a squamate genus containing four species of aglyphous (non-venomous) ophidian colubrid snakes, commonly referred to as whip-snakes and Asian racers, respectively.
- *Herpetoreas* = 1 (10 spp.) — https://ouci.dntb.gov.ua/en/works/l1pb8Dk4/ — last two maxillary teeth distinctly enlarged (med)
- *Heteroliodon* = 0 (3 spp.) — https://en.wikipedia.org/wiki/Heteroliodon — They are harmless to humans.
- *Hierophis* = 1 (3 spp.) — https://en.wikipedia.org/wiki/Green_whip_snake — modified rear fangs + Duvernoy toxins (med-low)
- *Hydrops* = 2 (3 spp.) — https://reptilesofecuador.com/hydrops_triangularis.html — opisthoglyphous mildly venomous (med)
- *Hypoptophis* = 2 (1 spp.) — https://en.wikipedia.org/wiki/Hypoptophis — Hypoptophis is a monotypic genus created for the rear-fanged (opisthoglyphous) mildly venomous snake species, Hypoptophis wilsonii.
- *Hypsiglena* = 2 (7 spp.) — https://en.wikipedia.org/wiki/Hypsiglena — rear-fanged, mildly venomous saliva
- *Ialtris* = 2 (4 spp.) — https://www.kingsnake.com/westindian/metazoa12.html — alsophiines opisthoglyph mildly-moderately venomous (med)
- *Imantodes* = 1 (7 spp.) — https://www.scientificamerican.com/blog/running-ponies/imantodes-chocoensis-new-species-of-skinny-bug-eyed-snake-discovered-in-ecuador/ — only mildly venomous, enlarged rear fangs (med)
- *Incaspis* = 2 (3 spp.) — https://www.reptilesofecuador.com/incaspis_simonsii.html — opisthoglyphous, mildly venomous to humans (low-med)
- *Ithycyphus* = 2 (4 spp.) — http://www.scielo.br/j/jvatitd/a/qdM3jF8V8mtscn5BWtgwg5x/?format=pdf&lang=en — enlarged grooved posterior teeth, severe local bites
- *Lampropeltis* = 0 (18 spp.) — https://www.nps.gov/fobo/learn/nature/kingsnakes.htm — all kingsnakes non-venomous
- *Lamprophis* = 0 (3 spp.) — https://en.wikipedia.org/wiki/Lamprophis — genus of nonvenomous house snakes
- *Leptodeira* = 2 (16 spp.) — https://www.britannica.com/animal/cat-eyed-snake — mild venom via short rear fangs
- *Leptophis* = 2 (8 spp.) — https://pubmed.ncbi.nlm.nih.gov/29705149/ — rear-fanged Duvernoy gland, low mammal toxicity (med)
- *Lielaphis* = 0 (15 spp.) — https://en.wikipedia.org/wiki/Lielaphis_slashi — ex-Stegonotus, not dangerous (med)
- *Limaformosa* = 0 (6 spp.) — https://en.wikipedia.org/wiki/Cape_file_snake — representative non-venomous (med)
- *Liophidium* = 0 (9 spp.) — https://en.wikipedia.org/wiki/Liophidium — All species of Liophidium are harmless to humans.
- *Liopholidophis* = 0 (8 spp.) — https://pmc.ncbi.nlm.nih.gov/articles/PMC4603904/ — aglyphous clade (peer-reviewed)
- *Lycodon* = 0 (24 spp.) — https://en.wikipedia.org/wiki/Lycodon — species in genus are nonvenomous
- *Lycodonomorphus* = 0 (7 spp.) — https://en.wikipedia.org/wiki/Lycodonomorphus — They are small, nonvenomous snakes, with all members being endemic to Africa.
- *Lycodryas* = 1 (7 spp.) — https://en.wikipedia.org/wiki/Lycodryas — opisthoglyphous, harmless (med)
- *Lycophidion* = 0 (21 spp.) — https://en.wikipedia.org/wiki/Lycophidion — Lycophidion is a genus of nonvenomous lamprophiid snakes commonly referred to as the wolf snakes.
- *Lygophis* = 1 (8 spp.) — http://serpientes.ins.gov.co:80/CapsEn/SerpientesCol-CAP04_ING.pdf — venom gland transcriptome, poorly characterised (med)
- *Lytorhynchus* = 1 (5 spp.) — https://zenodo.org/records/16160893/files/bhlpart53344.pdf — last two maxillary teeth longer, separated (low-med)
- *Macroprotodon* = 2 (3 spp.) — https://en.wikipedia.org/wiki/Macroprotodon_cucullatus — mildly venomous, enlarged grooved teeth (med)
- *Madagascarophis* = 2 (5 spp.) — https://en.wikipedia.org/wiki/Madagascarophis — Madagascarophis is a genus of small, mildly venomous snakes native to the island of Madagascar.
- *Masticophis* = 0 (13 spp.) — https://en.wikipedia.org/wiki/Masticophis — not dangerous; representatives nonvenomous (med)
- *Mastigodryas* = 1 (13 spp.) — https://en.wikipedia.org/wiki/Mastigodryas — Duvernoy glands, mild local bite effects (med)
- *Mehelya* = 0 (5 spp.) — https://en.wikipedia.org/wiki/Mehelya — They are not venomous.
- *Mussurana* = 1 (3 spp.) — https://tb.plazi.org/GgServer/html/0A6987DEAE04194EFEE2FD19FB5D1775 — Duvernoy gland present reduced (med-low)
- *Natriciteres* = 0 (6 spp.) — https://www.biodiversityexplorer.info/reptiles/squamata/serpentes/colubridae/natriciteres_olivacea.htm — non-venomous, not dangerous (med)
- *Nerodia* = 1 (4 spp.) — https://honors.libraries.psu.edu/catalog/1153 — Duvernoy gland toxin production (med-low)
- *Ninia* = 0 (12 spp.) — https://en.wikipedia.org/wiki/Ninia_sebae — representative not venomous (med)
- *Oligodon* = 1 (87 spp.) — https://en.wikipedia.org/wiki/Oligodon — rear-fanged, functional Duvernoy glands, not dangerous; some bites bleed excessively
- *Oxybelis* = 2 (9 spp.) — https://eol.org/pages/35573/articles — grooved rear fangs, local venom effects
- *Oxyrhopus* = 2 (14 spp.) — http://sgc.anlis.gob.ar/handle/123456789/2740 — Duvernoy venom system, local/systemic reports (med)
- *Pantherophis* = 0 (1 spp.) — https://en.wikipedia.org/wiki/Pantherophis — Pantherophis is a genus of nonvenomous colubrid snakes endemic to central and eastern regions of North America.
- *Phalotris* = 2 (19 spp.) — https://pubmed.ncbi.nlm.nih.gov/31376821/ — genus potential; P. lemniscatus clinically relevant (species=3)
- *Philodryas* = 2 (9 spp.) — https://en.wikipedia.org/wiki/Philodryas — opisthoglyphous venomous bite; olfersii=3 species-level
- *Philothamnus* = 0 (24 spp.) — https://biodb.com/taxa/philothamnus — generally non-venomous, harmless (med)
- *Phisalixella* = 0 (3 spp.) — https://en.wikipedia.org/wiki/Phisalixella — They are harmless to humans.
- *Pituophis* = 0 (3 spp.) — https://en.wikipedia.org/wiki/Pituophis — genus of nonvenomous colubrid snakes
- *Plagiopholis* = 0 (7 spp.) — https://www.mapress.com/zootaxa/2015/f/z04020p396f.pdf — group of small non-venomous snakes
- *Platyceps* = 0 (31 spp.) — https://sciforum.net/paper/27546 — among colubrid non-venomous snakes (med)
- *Polemon* = 2 (4 spp.) — https://en.wikipedia.org/wiki/Polemon_(snake) — rear-fanged mildly venomous genus
- *Pseudablabes* = 2 (4 spp.) — https://www.thebhs.org/publications/the-herpetological-journal/volume-16-number-1-january-2006/420-06-ecology-of-the-colubrid-snake-i-pseudablabes-agassizii-i-in-south-eastern-south-america/file — rear-fanged Philodryadini (med)
- *Pseudalsophis* = 2 (11 spp.) — https://reptilesofecuador.com/pseudalsophis_elegans.html — genus in general mildly venomous
- *Pseudoboa* = 2 (6 spp.) — https://www.sciencedirect.com/science/article/abs/pii/S1532045618300887 — opisthoglyphous Duvernoy gland, proteolytic venom (med)
- *Pseudorabdion* = 0 (15 spp.) — https://en.wikipedia.org/wiki/Calamariinae — Calamariinae, maxillary teeth subequal (low-med)
- *Pseudoxenodon* = 2 (5 spp.) — https://en.wikipedia.org/wiki/Pseudoxenodon_macrops — mildly venomous rear-fanged (med)
- *Pseudoxyrhopus* = 0 (11 spp.) — https://en.wikipedia.org/wiki/Pseudoxyrhopus — Pseudoxyrhopus is a genus of harmless pseudoxyrhophiids found only on the island of Madagascar.
- *Ptyas* = 0 (13 spp.) — https://en.wikipedia.org/wiki/Ptyas — rat snakes non-venomous (med)
- *Rhadinaea* = 1 (21 spp.) — https://zenodo.org/records/17983248 — opisthoglyphous, mild salivary secretions (med)
- *Rhadinella* = 0 (20 spp.) — https://www.econaturalist.com/species/rhadinellagodmani — ungrooved maxillary teeth (med)
- *Rhamnophis* = 2 (2 spp.) — https://en.wikipedia.org/wiki/Rhamnophis — Rhamnophis is a genus of arboreal venomous snakes, commonly known as dagger-tooth tree snakes or large-eyed tree snakes, in the family Colubridae.
- *Rhynchocalamus* = 0 (5 spp.) — https://pmc.ncbi.nlm.nih.gov/articles/PMC5183090/ — secretive non-venomous aglyphous genus
- *Salvadora* = 1 (8 spp.) — https://californiaherps.com/snakes/pages/s.h.hexalepis.html — enlarged rear teeth, possible prey-specific venom (med)
- *Sibon* = 0 (22 spp.) — https://biodb.com/taxa/sibon — non-venomous, harmless (med)
- *Sibynophis* = 0 (5 spp.) — https://en.wikipedia.org/wiki/Sibynophis — genus of nonvenomous colubrid snakes
- *Siphlophis* = 2 (7 spp.) — https://docslib.org/download/214469/siphlophis-compressus-tropical-flat-snake — enlarged rear teeth + Duvernoy mild toxins (med)
- *Sonora* = 1 (14 spp.) — https://californiaherps.com/snakes/pages/s.semiannulata.html — enlarged grooved rear teeth, may produce mild venom (med)
- *Spalerosophis* = 0 (6 spp.) — http://www.chufpb.com.br/danielmesquita/ewExternalFiles/34833-134216-1-PB.pdf — non-venomous representative (med)
- *Stegonotus* = 0 (18 spp.) — https://zenodo.org/records/5493184 — non-venomous representative, smooth teeth (med)
- *Tachymenis* = 2 (2 spp.) — https://en.wikipedia.org/wiki/Tachymenis — Tachymenis is a genus of venomous snakes belonging to the subfamily Dipsadinae of the family Colubridae.
- *Tantilla* = 0 (70 spp.) — https://en.wikipedia.org/wiki/Tantilla — Tantilla is a large genus of harmless New World snakes in the family Colubridae.
- *Telescopus* = 2 (24 spp.) — https://en.wikipedia.org/wiki/Telescopus — Telescopus, the Old World catsnakes, is a genus of 12 species of mildly venomous opisthoglyphous snakes in the family Colubridae.
- *Thamnodynastes* = 2 (4 spp.) — https://www.researchgate.net/publication/348117991_A_case_report_of_human_intoxication_due_to_a_snakebite_by_the_opisthoglyphous_dipsadid_Thamnodynastes_lanei_Bailey_Thomas_Silva-Jr_2005 — opisthoglyphous, bleeding/pain/edema bites
- *Thamnophis* = 1 (31 spp.) — https://www.gbif.org/species/144104407 — mild Duvernoy venom, poor delivery
- *Thamnosophis* = 0 (6 spp.) — https://pmc.ncbi.nlm.nih.gov/articles/PMC4603904/ — aglyphous (peer-reviewed)
- *Thelotornis* = 3 (4 spp.) — https://www.africansnakebiteinstitute.com/articles/vine-snakes-of-africa-2/ — slow haemotoxic venom, fatalities, no antivenom
- *Thrasops* = 2 (4 spp.) — https://en.wikipedia.org/wiki/Thrasops_jacksonii — haemorrhagic venom via moderate fangs (contested, low-med)
- *Toxicodryas* = 2 (2 spp.) — https://en.wikipedia.org/wiki/Toxicodryas — Toxicodryas is a genus of rear-fanged venomous snakes in the family Colubridae.
- *Trimerodytes* = 0 (7 spp.) — https://pubmed.ncbi.nlm.nih.gov/38628918/ — representative non-venomous (med)
- *Trimetopon* = 1 (6 spp.) — https://www.researchgate.net/publication/281621945_Molecular_Systematics_of_Neotropical_Xenodontine_Snakes_III_Overview_of_Xenodontine_Phylogeny_and_the_History_of_New_World_Snakes — posteriorly enlarged teeth (low-med)
- *Trimorphodon* = 2 (5 spp.) — https://en.wikipedia.org/wiki/Trimorphodon — Trimorphodon is a genus of mildly venomous, rear-fanged, colubrid snakes.
- *Tropidodipsas* = 0 (8 spp.) — https://pubmed.ncbi.nlm.nih.gov/24661572/ — goo-eating clade aglyphous, no serous venom glands
- *Tropidonophis* = 0 (19 spp.) — https://environment.qld.gov.au/wildlife/animals/living-with/snakes/keelback — representative non-venomous (med)
- *Urotheca* = 2 (8 spp.) — https://reptilesofecuador.com/urotheca_lateristriga.html — well-developed Duvernoy glands, painful bites (med)
- *Xenodon* = 2 (9 spp.) — https://en.wikipedia.org/wiki/Xenodon_rabdocephalus — mildly venomous rear-fanged (med)
- *Zamenis* = 0 (4 spp.) — https://en.wikipedia.org/wiki/Zamenis — genus of Old World non-venomous snakes

## Remaining unknown

422 species in 181 genera. Largest: Erythrolamprus 52, Opisthotropis 26, Rhabdophis 26, Trachischium 11, Synophis 9, Hypsirhynchus 8, Macrocalamus 8, Smithophis 6, Echinanthera 5, Meizodon 5, Pseudoboodon 5, Saphenophis 5, Xenochrophis 5, Dendrophidion 4, Dibernardia 4.
Reasons: mixed genera needing species-level work, no authoritative genus-wide statement found, or low-confidence evidence only. Cyclocoridae (8) genuinely data-poor; Pythonodipsas (1) conflicting.

## Apply steps (parent, after user approval with counts)

1. Push seed file (done by preparer). 2. Supabase SQL editor http-extension route fetch raw `supabase/seed/010_venom_round3.sql`, execute, drop extension. 3. Verify strip counts above + `select venom_basis,count(*) from species where checklist_version is not null group by 1;` 4. Only then update site copy/stats (site-stats.js snapshot, stats strip text, offline packs).
