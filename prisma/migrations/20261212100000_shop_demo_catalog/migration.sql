ALTER TABLE "Product"
ADD COLUMN "isDemo" BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX "Product_active_isDemo_order_idx" ON "Product"("active", "isDemo", "order");

INSERT INTO "ProductCategory" (
  "id", "name", "slug", "description", "order", "active", "createdAt", "updatedAt"
)
VALUES (
  'cat_shop_demo',
  'Catálogo de prueba',
  'catalogo-prueba-shop',
  'Artículos ficticios para probar la experiencia de Shop; no son inventario vendible.',
  999,
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
)
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "Product" (
  "id", "name", "slug", "description", "price", "stock", "size", "order",
  "active", "purchasable", "isDemo", "categoryId", "createdAt", "updatedAt"
)
SELECT datos."id", datos."name", datos."slug", datos."description", datos."price", 0,
       datos."size", datos."order", true, false, true, categoria."id", CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM (
  VALUES
    ('demo_shop_crema', 'Crema definidora de rizos', 'demo-crema-definidora-de-rizos', 'Producto de prueba para revisar la ficha, el precio y el carrito de Shop.', 48900, '300 ml', 1),
    ('demo_shop_gel', 'Gel de fijación flexible', 'demo-gel-fijacion-flexible', 'Producto de prueba para revisar la ficha, el precio y el carrito de Shop.', 36900, '250 ml', 2),
    ('demo_shop_mascarilla', 'Mascarilla hidratante', 'demo-mascarilla-hidratante', 'Producto de prueba para revisar la ficha, el precio y el carrito de Shop.', 55900, '350 ml', 3)
) AS datos("id", "name", "slug", "description", "price", "size", "order")
CROSS JOIN "ProductCategory" AS categoria
WHERE categoria."slug" = 'catalogo-prueba-shop'
ON CONFLICT ("slug") DO NOTHING;
