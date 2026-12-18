INSERT INTO "MediaSlot" ("id", "key", "label", "section", "kind", "aspect", "order", "updatedAt") VALUES
  ('portada-fachada', 'portada.fachada', 'Fachada del salón', 'Portada · Marea Rizada', 'IMAGE', '16/9', -10, CURRENT_TIMESTAMP),
  ('portada-antes', 'portada.antes', 'Antes del corte en seco', 'Portada · Marea Rizada', 'IMAGE', '4/5', -9, CURRENT_TIMESTAMP),
  ('portada-despues', 'portada.despues', 'Después del servicio', 'Portada · Marea Rizada', 'IMAGE', '4/5', -8, CURRENT_TIMESTAMP),
  ('portada-salon', 'portada.salon', 'Familia · Salón', 'Portada · Marea Rizada', 'IMAGE', '2/1', -7, CURRENT_TIMESTAMP),
  ('portada-shop', 'portada.shop', 'Familia · Shop', 'Portada · Marea Rizada', 'IMAGE', '2/1', -6, CURRENT_TIMESTAMP),
  ('portada-nails', 'portada.nails', 'Familia · Nails', 'Portada · Marea Rizada', 'IMAGE', '2/1', -5, CURRENT_TIMESTAMP)
ON CONFLICT ("key") DO NOTHING;
