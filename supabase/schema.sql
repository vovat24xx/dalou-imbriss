-- Dalou Imbiss: Tabellen, Sicherheit (RLS), Foto-Speicher, Startdaten
create extension if not exists pgcrypto;

create table admins (email text primary key);
alter table admins enable row level security; -- keine Policy = von aussen nicht lesbar

create or replace function is_admin() returns boolean
language sql security definer set search_path = public stable as
$$ select exists (select 1 from admins where lower(email) = lower(auth.jwt() ->> 'email')) $$;

create table categories (
  id uuid primary key default gen_random_uuid(),
  name text not null, sort int not null default 0,
  photo_url text, visible boolean not null default true);
create table items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references categories(id) on delete cascade,
  name text not null, description text, price numeric(6,2), photo_url text,
  sort int not null default 0, visible boolean not null default true);
create table settings (key text primary key, value text);

alter table categories enable row level security;
alter table items enable row level security;
alter table settings enable row level security;

create policy cat_read on categories for select using (visible or is_admin());
create policy cat_write on categories for all using (is_admin()) with check (is_admin());
create policy item_read on items for select using (visible or is_admin());
create policy item_write on items for all using (is_admin()) with check (is_admin());
create policy set_read on settings for select using (true);
create policy set_write on settings for all using (is_admin()) with check (is_admin());

insert into storage.buckets (id, name, public) values ('photos', 'photos', true) on conflict do nothing;
create policy photos_write on storage.objects for all
  using (bucket_id = 'photos' and is_admin()) with check (bucket_id = 'photos' and is_admin());

-- !!! Eigene Admin-E-Mail eintragen (muss dem Benutzer unter Authentication entsprechen):
insert into admins (email) values ('vovaturcin1@gmail.com');

insert into categories (name, sort) values
 ('Döner',1),('Dürüm',2),('Pizza',3),('Burger',4),('Salate',5),('Fingerfood',6),
 ('Beilagen',7),('Getränke',8),('Calzone',9),('Weitere Gerichte',10);

-- Preise/Gerichte laut Lieferando/Uber Eats (Stand 18.12.2026) – bitte im Admin prüfen
insert into items (category_id, name, description, price, sort)
select c.id, v.n, v.d, v.p, v.s from categories c join (values
 ('Döner','Döner','Puten-Hähnchen-Fleisch mit Salat, Zwiebeln, Weiß-/Rotkraut, Tomaten und Gurken',7.80,1),
 ('Döner','Vegetarischer Döner','Weichkäse, Eisbergsalat, Zwiebeln, Kraut, Tomaten und Gurken',7.00,2),
 ('Döner','Falafel Döner','Falafel mit Salat, Zwiebeln, Kraut, Tomaten und Gurken',7.50,3),
 ('Döner','Döner Gemüse','Dönerfleisch mit Aubergine, Zucchini, Paprika und Pommes',9.00,4),
 ('Döner','Döner Box','Dönerfleisch mit Pommes oder Salat',7.80,5),
 ('Döner','Dönerteller','Dönerfleisch mit Pommes und Salat',11.50,6),
 ('Dürüm','Dürüm Döner','Puten-Hähnchen-Fleisch mit Salat, Zwiebeln, Kraut, Tomaten und Gurken',8.50,1),
 ('Dürüm','Vegetarischer Dürüm','Weichkäse, Eisbergsalat, Zwiebeln, Kraut, Tomaten und Gurken',7.50,2),
 ('Dürüm','Dürüm Döner Gemüse','Dönerfleisch, Aubergine, Zucchini, Paprika und Pommes',10.00,3),
 ('Dürüm','Falafel Wrap','Falafel, Salat, Zwiebeln, Kraut, Tomaten und Gurken',8.00,4),
 ('Pizza','Pizza Margherita','Gouda, Tomatensoße und Knoblauchöl',8.00,1),
 ('Pizza','Pizza Caprese','Gouda, Tomatensoße, Kirschtomaten und Basilikum',8.50,2),
 ('Pizza','Pizza Funghi','Gouda, Tomatensoße und frische Champignons',8.70,3),
 ('Pizza','Pizza Salami','Gouda, Tomatensoße und Salami',9.70,4),
 ('Pizza','Pizza Prosciutto','Gouda, Tomatensoße und Schinken',9.70,5),
 ('Pizza','Pizza Tonno','Gouda, Thunfisch und Zwiebeln',10.00,6),
 ('Calzone','Calzone Dili Döner','Calzone mit Dönerfleisch',10.00,1),
 ('Burger','Hamburger Beef Menü','Rindfleisch 125 g, mit Pommes und Getränk 0,33 l',12.40,1),
 ('Burger','Cheeseburger Beef Menü','Rindfleisch 125 g mit Gouda, Pommes und Getränk 0,33 l',12.60,2),
 ('Burger','Chickenburger Menü','Hähnchenfleisch 135 g, Pommes und Getränk 0,33 l',12.60,3),
 ('Burger','Kara Cheeseburger Beef Menü','Scharf. Rindfleisch 125 g mit Gouda, Pommes und Getränk 0,33 l',12.90,4),
 ('Fingerfood','Chicken Wings (12 Stück)',null,12.00,1),
 ('Weitere Gerichte','Döner Menü','Döner mit Softgetränk 0,33 l und Pommes',11.80,1),
 ('Weitere Gerichte','Pizza Menü A','1 Pizza (Ø 28 cm), gemischter Salat, alkoholfreies Getränk 1,0 l',19.50,2),
 ('Weitere Gerichte','Pizza Menü B (für 2 Personen)','1 Jumbo Pizza (Ø 32 cm), gemischter Salat, alkoholfreies Getränk 1,0 l',22.50,3),
 ('Weitere Gerichte','Pizza Menü C (für 2 Personen)','2 Pizzen (Ø 28 cm), gemischter Salat, alkoholfreies Getränk 1,0 l',25.30,4)
) as v(cat,n,d,p,s) on v.cat = c.name;

insert into settings (key, value) values
 ('hero_image', ''),
 ('tagline', 'Frisch zubereitet, herzhaft belegt und heiß serviert: Döner, Dürüm und Pizza aus Tegernheim.'),
 ('phone', '+49 176 63494919'),
 ('address', 'Gewerbegebiet Nord 3, 93105 Tegernheim'),
 ('hours', E'Montag bis Freitag: 11:00 – 20:00 Uhr\nSamstag und Sonntag: geschlossen'),
 ('order_url', 'https://www.lieferando.de/speisekarte/dalou-pizza-dner'),
 ('impressum', E'Dalou Pizza & Döner\nInhaber: Yahya Dalou\nGewerbegebiet Nord 3\n93105 Tegernheim\nTelefon: +49 176 63494919\n\nUSt-IdNr., E-Mail und weitere Pflichtangaben bitte im Admin ergänzen.'),
 ('datenschutz', 'Bitte Datenschutzerklärung im Admin ergänzen.');
