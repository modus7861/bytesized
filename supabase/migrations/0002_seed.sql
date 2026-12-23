-- Tracks only. Scenarios come from content/seed-scenarios.json through 0006_seed_pack.sql.
insert into public.certifications(code,name,sort) values
('CC','ISC2 Certified in Cybersecurity',1),('SEC+','CompTIA Security+',2),('CYSA+','CompTIA CySA+',3),('PT+','CompTIA PenTest+',4)
on conflict(code) do nothing;
