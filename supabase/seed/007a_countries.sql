-- Snake Mania — seed 007a: species details enrichment (new countries)
-- Date: 2026-12-20. User approved hosted apply 2026-12-20 ("details database-e bosiye den").
-- User complaint 2026-12-20: "2950+details kisoi nai ga" — checklist-only
-- species had blank common name / distribution / conservation.
--
-- SOURCES (bulk downloads, licence-clean, no scraping):
--   * Reptile Database via ChecklistBank dataset 1008 v2026-06, CC BY,
--     DOI 10.48580/d37s — English common names + distribution text parsed
--     to countries (conservative parser; introduced/uncertain excluded).
--   * IUCN Red List v2026-1 via GBIF dataset 19491596-35ae-4a91-9a98-85cf505f1bd3,
--     CC BY 4.0, DOI 10.15468/0qnb58 — conservation category + some names.
--   * Catalogue of Life / ITIS via GBIF species API (CC BY 4.0 / CC0) —
--     common-name gap-fill only, source recorded per species in
--     enrichment/details-2026-12-20/enrichment.json.
-- Attribution required on site (CC BY): Reptile Database (Uetz & Hosek),
-- IUCN Red List, Catalogue of Life — see ENRICHMENT_REPORT.md.
--
-- GUARDS: checklist taxa only (checklist_version IS NOT NULL); fills NULLs
-- only — the 326 profiled species are never overwritten. Idempotent.
-- Apply order: 007a countries, then 007b/007c/007d in any order.

insert into public.countries (code, name, continent) values ('ad', 'Andorra', 'Europe') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('ag', 'Antigua and Barbuda', 'North America') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('ai', 'Anguilla', 'North America') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('al', 'Albania', 'Europe') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('aw', 'Aruba', 'North America') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('az', 'Azerbaijan', 'Asia') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('ba', 'Bosnia and Herzegovina', 'Europe') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('bb', 'Barbados', 'North America') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('bf', 'Burkina Faso', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('bg', 'Bulgaria', 'Europe') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('bi', 'Burundi', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('bj', 'Benin', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('bl', 'St. Barthélmy', 'North America') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('bn', 'Brunei', 'Asia') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('cf', 'Central African Republic', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('cg', 'Congo', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('ch', 'Switzerland', 'Europe') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('ci', 'Côte d''Ivoire', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('cl', 'Chile', 'South America') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('cw', 'Curaçao', 'North America') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('cy', 'Cyprus', 'Asia') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('dj', 'Djibouti', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('dm', 'Dominica', 'North America') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('eh', 'Western Sahara', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('er', 'Eritrea', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('fi', 'Finland', 'Europe') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('fj', 'Fiji', 'Oceania') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('fm', 'Micronesia', 'Oceania') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('ga', 'Gabon', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('gd', 'Grenada', 'North America') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('gi', 'Gibraltar', 'Europe') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('gm', 'Gambia', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('gn', 'Guinea', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('gp', 'Guadeloupe', 'North America') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('gq', 'Equatorial Guinea', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('gw', 'Guinea-Bissau', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('hk', 'Hong Kong', 'Asia') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('hr', 'Croatia', 'Europe') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('ht', 'Haiti', 'North America') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('ie', 'Ireland', 'Europe') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('iq', 'Iraq', 'Asia') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('km', 'Comoros', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('kn', 'Saint Kitts and Nevis', 'North America') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('kw', 'Kuwait', 'Asia') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('ky', 'Cayman Islands', 'North America') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('lb', 'Lebanon', 'Asia') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('lc', 'Saint Lucia', 'North America') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('lr', 'Liberia', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('ls', 'Lesotho', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('md', 'Moldova', 'Europe') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('me', 'Montenegro', 'Europe') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('mk', 'North Macedonia', 'Europe') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('ml', 'Mali', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('mn', 'Mongolia', 'Asia') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('mq', 'Martinique', 'North America') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('mr', 'Mauritania', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('ms', 'Montserrat', 'North America') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('mt', 'Malta', 'Europe') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('mu', 'Mauritius', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('mw', 'Malawi', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('ne', 'Niger', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('no', 'Norway', 'Europe') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('pw', 'Palau', 'Oceania') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('qa', 'Qatar', 'Asia') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('ro', 'Romania', 'Europe') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('rs', 'Serbia', 'Europe') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('rw', 'Rwanda', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('sb', 'Solomon Islands', 'Oceania') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('sc', 'Seychelles', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('sd', 'Sudan', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('se', 'Sweden', 'Europe') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('si', 'Slovenia', 'Europe') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('sl', 'Sierra Leone', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('sn', 'Senegal', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('so', 'Somalia', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('ss', 'South Sudan', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('st', 'Sao Tome and Principe', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('sv', 'El Salvador', 'North America') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('sy', 'Syria', 'Asia') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('sz', 'Eswatini', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('td', 'Chad', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('tg', 'Togo', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('to', 'Tonga', 'Oceania') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('tt', 'Trinidad and Tobago', 'North America') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('ua', 'Ukraine', 'Europe') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('vi', 'Virgin Islands', 'North America') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('vu', 'Vanuatu', 'Oceania') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('ws', 'Samoa', 'Oceania') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('yt', 'Mayotte', 'Africa') on conflict (code) do nothing;
-- 89 new countries (existing table had 95)
