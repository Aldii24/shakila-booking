-- Adds the client's three additional Glamping room types and their physical units.
-- Safe to re-run: existing rows (including later admin price edits) are never overwritten.
INSERT INTO accommodation_types (id, business_id, slug, name, kind, description, base_price, capacity_per_unit, breakfast_included_pax, facilities, media_key, is_demo_data, sort_order)
SELECT md5('client-' || room.slug)::uuid, b.id, room.slug, room.name, 'GLAMPING', room.description, room.price, room.capacity, NULL,
  jsonb_build_array(room.bed, 'Kamar mandi dalam', 'Air panas', 'Smart TV', 'Wi-Fi gratis', 'Perlengkapan mandi', 'Kopi dan teh', 'Teras pribadi'),
  'akomodasi/' || room.slug || '.webp', false, room.sort_order
FROM businesses b
CROSS JOIN (VALUES
  ('glamping-standard', 'Standard', 'Kamar Glamping bernuansa kayu dengan satu tempat tidur besar, kamar mandi dalam, air panas, Smart TV, Wi-Fi, perlengkapan mandi, kopi dan teh, serta teras pribadi.', 450000, 2, '1 tempat tidur besar', 22),
  ('glamping-superior', 'Superior', 'Kamar Glamping bernuansa kayu dengan satu tempat tidur besar dan pencahayaan hangat, kamar mandi dalam, air panas, Smart TV, Wi-Fi, perlengkapan mandi, kopi dan teh, serta teras pribadi.', 500000, 2, '1 tempat tidur besar', 24),
  ('glamping-deluxe-family', 'Deluxe Family', 'Kamar Glamping untuk keluarga dengan dua tempat tidur dan jendela menghadap perbukitan, kamar mandi dalam, air panas, Smart TV, Wi-Fi, perlengkapan mandi, kopi dan teh, serta teras pribadi.', 650000, 4, '2 tempat tidur', 26)
) AS room(slug, name, description, price, capacity, bed, sort_order)
WHERE b.slug = 'glamping'
ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO accommodation_units (id, accommodation_type_id, code, name)
SELECT md5('unit-' || unit.code)::uuid, t.id, unit.code, unit.name
FROM (VALUES
  ('glamping-standard', 'GLAMPING-STANDARD-1', 'Glamping Standard 1'),
  ('glamping-standard', 'GLAMPING-STANDARD-2', 'Glamping Standard 2'),
  ('glamping-superior', 'GLAMPING-SUPERIOR-1', 'Glamping Superior 1'),
  ('glamping-deluxe-family', 'GLAMPING-DELUXE-FAMILY-1', 'Glamping Deluxe Family 1')
) AS unit(slug, code, name)
JOIN accommodation_types t ON t.slug = unit.slug
ON CONFLICT DO NOTHING;
