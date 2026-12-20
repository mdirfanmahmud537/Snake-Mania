-- Snake Mania — seed 008a: enrichment round 2, gap A (country rows, insert-if-missing)
-- Date: 2026-12-20. DRAFT FILES ONLY — no hosted DB change, no push.
-- Fills part of the remaining 55 no-country / 398 no-common-name checklist
-- species left after seed 007. Evidence tiers, per-species provenance,
-- held/rejected records and licences: ../REPORT.md and ../gap_a_data.json.
-- GUARDS: checklist taxa only (checklist_version IS NOT NULL); fills NULLs
-- only; profiled species never overwritten. Idempotent.
-- Consolidated apply order: 008a countries, 008b common names, 008c species countries, 008d IUCN, 008e venom, 008f photos.
-- Most codes already exist after seed 007a; ps/tc/um may be new.

insert into public.countries (code, name, continent) values ('au', 'Australia', 'Oceania') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('bn', 'Brunei', 'Asia') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('bo', 'Bolivia', 'South America') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('br', 'Brazil', 'South America') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('bs', 'Bahamas', 'North America') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('cn', 'China', 'Asia') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('do', 'Dominican Republic', 'North America') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('dz', 'Algeria', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('ec', 'Ecuador', 'South America') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('eg', 'Egypt', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('eh', 'Western Sahara', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('et', 'Ethiopia', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('gf', 'French Guiana', 'South America') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('gy', 'Guyana', 'South America') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('ht', 'Haiti', 'North America') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('id', 'Indonesia', 'Asia') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('il', 'Israel', 'Asia') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('in', 'India', 'Asia') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('jp', 'Japan', 'Asia') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('km', 'Comoros', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('ky', 'Cayman Islands', 'North America') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('lk', 'Sri Lanka', 'Asia') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('ly', 'Libya', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('mm', 'Myanmar', 'Asia') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('mx', 'Mexico', 'North America') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('my', 'Malaysia', 'Asia') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('pe', 'Peru', 'South America') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('pg', 'Papua New Guinea', 'Oceania') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('ph', 'Philippines', 'Asia') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('ps', 'Palestine', 'Asia') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('pw', 'Palau', 'Oceania') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('ru', 'Russia', 'Europe') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('sg', 'Singapore', 'Asia') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('sr', 'Suriname', 'South America') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('st', 'Sao Tome and Principe', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('tc', 'Turks and Caicos Islands', 'North America') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('th', 'Thailand', 'Asia') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('tn', 'Tunisia', 'Africa') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('tt', 'Trinidad and Tobago', 'North America') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('um', 'U.S. Minor Outlying Islands', 'Oceania') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('us', 'United States', 'North America') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('vc', 'Saint Vincent and the Grenadines', 'North America') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('ve', 'Venezuela', 'South America') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('vn', 'Vietnam', 'Asia') on conflict (code) do nothing;
insert into public.countries (code, name, continent) values ('yt', 'Mayotte', 'Africa') on conflict (code) do nothing;
