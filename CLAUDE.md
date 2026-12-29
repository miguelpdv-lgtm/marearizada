# Marea Rizada — contexto de producto y desarrollo

Lee este archivo al empezar trabajo en el sitio. Para cualquier cambio de página, producto, UX, marca, navegación, contenido o infraestructura, sigue también la skill [marea-project-context](.claude/skills/marea-project-context/SKILL.md) y actualiza este contexto al terminar el cambio.

## Producto

Marea Rizada es un salón especializado en ondas, rizos y crespos en Cartagena. El cabello rizado es el servicio principal. La marca también incluye Nails y una tienda de productos para la rutina en casa. La landing de `/` debe conservar el protagonismo del salón de rizos; Nails y Shop son líneas secundarias con destinos públicos propios.

## Stack y repo

- Next.js 15 App Router, React 19, TypeScript, Tailwind CSS 4, Prisma 6 y PostgreSQL/Supabase.
- Rama de esta nueva web: `codex/new-marea`. La rama de plataforma anterior sigue como `plataforma`; no asumir que es la fuente de la landing nueva.
- Proyecto Vercel `marea-rizada`; dominio público: https://marea-rizada.vercel.app/.
- No guardar secretos, tokens ni datos personales en el repo. `.env` y configuraciones locales están ignorados.
- Comandos: `npm run typecheck`, `npm run lint`, `npm run build`. El build local necesita `DATABASE_URL`; Vercel Production tiene el entorno de datos.

## Rutas y responsabilidades

| Ruta | Propósito | Implementación |
| --- | --- | --- |
| `/` | Landing principal del salón de rizos: hero, cuatro servicios activos destacados de Supabase, método, familia Marea, preguntas y cierre. | `src/app/(landing)/page.tsx` |
| `/servicios` | Catálogo público de los servicios de rizos disponibles para agendar. | `src/app/(landing)/servicios/` |
| `/servicios/[slug]` | Página individual indexable para cada servicio activo de la agenda `SALON`; el CTA preselecciona el servicio al agendar. | `src/app/(landing)/servicios/[slug]/` |
| `/nails` | Página propia de Nails: hero fotográfico de fondo, servicios/precios activos de la agenda `NAILS`, enlaces a detalle, agendamiento e Instagram. | `src/app/(landing)/nails/page.tsx` |
| `/nails/servicios` | Catálogo público de los servicios disponibles para agendar en Nails y sus categorías. | `src/app/(landing)/nails/servicios/` |
| `/nails/servicios/[slug]` | Página individual indexable para cada servicio activo de Nails; el CTA preselecciona el servicio al agendar. | `src/app/(landing)/nails/servicios/[slug]/` |
| `/shop` | Tienda dinámica conectada a Supabase: usa productos activos reales; si no los hay, carga registros de prueba de la base y simula el pedido localmente. | `src/app/(landing)/shop/page.tsx`, `ShopCatalogo.tsx` |
| `/reservar` | Flujo de agendamiento existente, ya dentro del shell nuevo; recibe `?servicio=<id>` para pasar directamente al paso de profesionales con el servicio seleccionado. Cambios de cita, abono y retorno comparten la navbar sticky. | `src/app/(landing)/reservar/` |
| `/admin` | Panel existente, con agenda, servicios, inventario, clientes y ventas. | `src/app/admin/` |
| `/admin/etiqueta/[id]` | Impresión limpia de etiquetas de código de barras EAN-13 por producto (sin barra lateral del panel, precio opcional). | `src/app/admin/etiqueta/[id]/` |
| `/admin/recibo/[id]` | Tirilla térmica de 80 mm (72 mm imprimibles) para impresora POS SAT PCS, con Code 128B del comprobante y soporte `?autoprint=1`. | `src/app/admin/recibo/[id]/` |

`src/app/(landing)/BrandShell.tsx` comparte navbar sticky, footer y olas con las páginas públicas de la nueva web. `src/app/(landing)/portada.css` importa el sistema del sitio y define la identidad visual compartida. Landing, Nails, Shop, catálogos/detalles y todas las pantallas de agendamiento viven en `(landing)` para mantener esa navegación y no heredar el encabezado/pie anteriores de `(site)`.

## Agenda y panel · diciembre de 2026

- `/reservar` permite agendar un servicio en seis pasos, con fotos y próximos cupos. Los adicionales de uñas y cabello se solicitan en el salón.
- `/admin/equipo` vincula las cuentas con profesionales y asigna permisos. STAFF ve su agenda, sus insumos y las comisiones autorizadas. Solo modifica servicios y productos permitidos en citas propias pendientes o confirmadas.
- `/admin/insumos` controla existencias internas, entregas y rendimiento declarado al agotar una unidad. `/admin/reportes/egresos` conserva importes por concepto y mes.
- Cambios probados en local. Producción pendiente de verificar. La cuenta de prueba y el catálogo local pertenecen a la base de desarrollo. No ejecutar el seed local contra los datos de producción.

## Servicios, agenda e indexación

- Los registros activos y reservables de Supabase son la fuente de verdad para nombres, precios, duraciones y categorías públicas. `src/lib/servicios-publicos.ts` centraliza la consulta por agenda, excluye categorías/servicios inactivos y limita servicios con sede a la sede activa.
- La portada muestra hasta cuatro servicios destacados de `SALON`; el catálogo `/servicios` y `/nails/servicios` incluye la carta pública reservable completa de cada agenda. No mantener una segunda lista de precios copiada en los componentes.
- Cada servicio tiene ruta canónica individual con metadatos, Open Graph, JSON-LD de `Service` y entrada dinámica en `sitemap.xml`. Las rutas están separadas por agenda: `/servicios/[slug]` para rizos y `/nails/servicios/[slug]` para Nails.
- Los CTA de agendar de la nueva landing abren `/reservar`; los CTA de una ficha usan `/reservar?servicio=<id>` y conservan la disponibilidad de profesionales/horarios del flujo existente.
- `D:/Downloads/SERVICIOSS.xlsx` se revisó como referencia de catálogo. Tiene categorías, precios y duraciones que no coinciden con la agenda activa de Supabase (incluye duraciones de 10 min para servicios largos y categorías cruzadas); no importar ni sobreescribir registros de producción con ese archivo sin una versión reconciliada.
- La regla prevista para productos es mantener páginas individuales indexables cuando se habilite esa fase; el catálogo Shop actual aún no tiene rutas públicas por producto.

## Sistema visual acordado

- Fuente de verdad: `public/design-system/` (`tokens.css`, `components.css`, `motion.css`, `tide.js`) y la landing nueva.
- Paleta sal marina `#F2F8F7`, abismo `#0F3236`, espuma `#9EE5E7`, marea `#1C6F75`, concha `#CDAA9C` y arcilla `#9A5B49`. Shantell Sans para títulos, Figtree para lectura y Martian Mono para etiquetas/datos.
- Mantener la navbar clara y uniforme, botones rectangulares, curvas de ola exportadas desde Figma, superficies claras y contraste legible. No aplicar el tema oscuro de la plataforma ni volver a componentes visuales antiguos.
- En todo el texto visible al público (botones, títulos, mensajes, etiquetas, ayudas y metadatos), usar «Agendar» / «agendar» para la acción de concertar una cita. No usar «Reservar» / «reservar» en el copy; la ruta técnica `/reservar`, nombres internos y modelo de datos permanecen estables.
- Catálogos y páginas de Nails y Shop usan el mismo fondo salino verdoso que Servicios y motivos de ondas/agua de la marca; Nails conserva el acento cálido en detalles y cards, sin reproducir el isotipo como decoración.
- En el hero de `/`: conservar la foto de la fachada, agendamiento y compra; las olas SVG restauradas usan 196 px en escritorio/mediano y 146 px en móvil, ocupando más altura hacia abajo. La intro de logo solo aparece en la portada, una vez por pestaña y respeta `prefers-reduced-motion`.
- El footer usa las mismas curvas del hero en tonos de agua invertidos; el método conserva las olas animadas de los indicadores.
- Servicios y Familia Marea son carruseles en responsive; se muestran cuatro servicios. El comparador antes/después queda bajo el título del método en móvil; la franja de patrones centra cada familia.
- En Familia Marea, la acción de la card es interna: Salón → `#servicios`, Nails → `/nails`, Shop → `/shop`. Instagram es un botón separado.
- Hero principal: «Agendar cita» y «Comprar productos».
- En móvil, las dos acciones del hero principal permanecen lado a lado; los CTA principales usan iconos SVG pequeños de la guía de iconografía.

## Estado de Nails y Shop

- `/nails` y sus rutas de servicios muestran servicios y precios activos de la agenda Nails; reservar conserva el id del registro activo. No inventar precios ni servicios reales.
- `/nails` y `/shop` comparten el mismo tamaño de hero: 440 px en escritorio y 500 px en móvil. Cada hero usa su foto como fondo, con una capa de contraste para el texto; no renderiza una foto en primer plano dentro de esa sección.
- Nails y Shop usan fotos provisionales de Unsplash en sus fondos y bloques editoriales; las fuentes están en `public/landing/unsplash/FUENTES.md`. Sustituir las rutas cuando lleguen las fotos propias.
- La animación inicial de la portada utiliza un fondo sal marina, nombre en abismo y control en marea, a juego con la versión clara del sitio.
- `/shop` mantiene el mismo shell visual y consulta el catálogo de Supabase por Prisma en cada petición (`force-dynamic`); los productos reales vienen de `/admin/productos`.
- La migración `20261212100000_shop_demo_catalog` agrega `Product.isDemo` y tres registros de prueba con precios ficticios, stock cero y `purchasable=false`. Se usan solo cuando no hay productos reales activos y quedan identificados en Shop y el panel como `DEMO`.
- Los registros demo viven en la base; no son constantes de la página. No cuentan como inventario, promociones, productos de venta en caja o artículos que puedan añadirse a una cita. Su carrito usa estado local y no contacta a WhatsApp ni cobra.
- Cuando hay productos reales activos, Shop oculta los registros demo y el carrito conserva el flujo de consulta por WhatsApp con artículos, cantidades y subtotal de referencia.
- Si falla la consulta de Supabase, Shop muestra un error de catálogo en vez de presentar los productos demo como si la conexión hubiera respondido sin resultados.
- El número de WhatsApp no está configurado en la consulta de producción observada. El usuario aún debe decidir si se usa el WhatsApp general del salón, uno específico de Shop o Instagram temporalmente. No adivinar ni inventar números.
- No se ha definido checkout online, envío, recogida ni pagos para Shop; no declarar una compra como completada ni inventar políticas.

## Trabajo reciente y despliegue

- `prisma/seed.ts` admite opcionalmente `SEED_TEST_ADMIN_EMAIL` y `SEED_TEST_ADMIN_PASSWORD` (solo por variables de entorno) para aprovisionar un usuario administrador de pruebas sin tocar la cuenta principal ni guardar credenciales en el repositorio.
- POS y auditoría UX/UI del panel (`codex/new-marea`): migración `20261227150000_product_barcodes` agrega `Product.barcode` (`@unique`, relleno determinístico EAN-13 prefijo `200`). Al crear un producto se genera automáticamente un EAN-13 único (`src/lib/barcodes.ts`); `updateProduct` nunca modifica `barcode` al editar precio u otros campos. Se añadieron renderizado SVG puro (`CodigoBarras.tsx`), etiquetas imprimibles en `/admin/etiqueta/[id]`, recibo térmico 80 mm en `/admin/recibo/[id]` (`imprimirUrl` vía iframe oculto para evitar bloqueo de pop-ups), detector HID de pistola USB SAT PCS (`src/lib/scanner.ts`) y pop-up «Añadir productos» en citas (`AgregarProductosModal.tsx` con cola optimista FIFO, control `−`/`+`, fusión de líneas repetidas y búsqueda manual por nombre, marca o código; `CerrarConEscape` apilable LIFO). También se corrigieron enlaces 404 en Servicios (separando `/nails/servicios/[slug]` y servicios solo de panel), doble conteo de citas finalizadas en Clientes, citas sin asignar invisibles y vista de lista interactiva en Agenda, conteos de `Hoy`, `Toast`, `error.tsx` y chips de filtro (`Todos` en lugar de `Ambas`).
- Rediseño de secciones: Shop conserva cards crema y producto demo con olas; Shop y Nails comparten el fondo salino verdoso de Servicios, sus ondas de marca y cards claras. Nails conserva acentos cálidos en detalles. Las grids se apilan en móvil y conservan varias columnas en escritorio; los cierres usan líneas de espuma sin una ola grande detrás del texto.
- Fondo unificado publicado desde `codex/new-marea`, commit `8dc89f9`, deployment `dpl_66HGLjT4kuhsNC9hFMfdrYhk5vPB` (READY), alias `https://marea-rizada.vercel.app/`. `/shop`, `/nails`, `/nails/servicios`, una ficha Nails y `/servicios` respondieron 200; typecheck pasó y lint terminó sin errores (16 advertencias existentes).
- Producción actualizada desde `codex/new-marea`, commit `04039bc`, deployment `dpl_F5P1xhepdAekpVhcZeDR8uqaCjoX` (READY), alias `https://marea-rizada.vercel.app/`. `/`, `/shop`, `/servicios`, una ficha de servicio, `/nails`, `/nails/servicios` y `/reservar` respondieron 200.
- Validación del rediseño: `npm run typecheck` pasó; `npm run lint` no tuvo errores (16 advertencias ya presentes); build de Vercel Production completado. Shop, Servicios y Nails se revisaron visualmente a 1440×900 y 390×844; cards, copy y CTA se adaptan al ancho sin cortes.
- Commit `3e5f34a`: fondos claros con motivos concéntricos inspirados en las olas en Nails, Shop y catálogos/detalles de servicios; matiz concha/arcilla para Nails; CTA y mensajes públicos unificados en «Agendar». La ruta técnica `/reservar` y los identificadores internos siguen estables.
- Producción actualizada desde `codex/new-marea`, commit `3e5f34a`, deployment `dpl_5ftVBqqNqNY7VCvFdcSHT97z5yyz` (READY), alias `https://marea-rizada.vercel.app/`. `/`, `/servicios`, `/nails`, `/nails/servicios`, `/shop` y `/reservar` respondieron 200; las páginas revisadas muestran «Agendar» y no el CTA anterior.
- Validación del cambio: `npm run typecheck` y `npm run lint` pasaron (lint sin errores; con advertencias existentes). La build de Vercel Production generó 34 páginas. La build local compiló pero no pudo prerenderizar porque este checkout no tiene `DATABASE_URL`.
- La nueva landing se generó desde el prototipo Figma en `codex/new-marea`.
- Cambio de contexto actual (rama `codex/new-marea`): servicios de portada y Nails leídos desde Supabase; catálogo y páginas individuales indexables de rizos y Nails; agenda reubicada al shell nuevo con navbar sticky en sus pantallas y enlaces de landing al flujo existente.
- Commit `a2def31`: navbar uniforme, enlace «Ver todos» y centrado de patrones.
- Commit `ac244aa`: extensión hacia abajo de 36 px para las olas del hero y footer.
- Commit `9e401d7`: páginas iniciales de Nails y Shop.
- Commit `dc11356`: primer carrito con WhatsApp.
- Commit `ca94073`: productos de prueba agregados al carrito con mensaje de seguridad.
- Landing, Nails y Shop comparten ya la identidad visual nueva en producción. Commit de rediseño `6941f52`, rama `codex/new-marea`; las rutas públicas respondieron 200 y sin overflow horizontal a 390 y 1440 px.
- En el cambio actual, los botones de reserva/compra del hero móvil se muestran en una fila. Se incorporan iconos pequeños a CTA de reserva, productos, Instagram y navegación donde apoyan la lectura.
- Commit `df305a0`: acciones del hero móvil lado a lado, iconos SVG discretos en CTA principales y composiciones propias compactas para Nails (banner fotográfico + carta/reserva) y Shop (cabecera editorial + catálogo).
- Producción actualizada desde `codex/new-marea` en el deployment `dpl_EtnfdqXsiEa6vQDbGBcxJ3qe7d16` (READY), asociado al commit `df305a0`; alias de producción `https://marea-rizada.vercel.app/`. Se comprobó la navegación y el contenido renderizado de `/`, `/nails` y `/shop`; Nails presenta servicios activos de Supabase y Shop aún no tiene productos activos.
- Commit `e9fa099`: se integraron cuatro fotos provisionales WebP de Unsplash en Nails y Shop, con sus fuentes en `public/landing/unsplash/FUENTES.md`; la animación inicial ahora usa fondo sal marina, texto abismo y control marea.
- Producción actualizada desde `codex/new-marea` en el deployment `dpl_E3rjLxzk3C195afgvyPAeaBfhBuU` (READY), asociado al commit `e9fa099`; alias `https://marea-rizada.vercel.app/`. Se revisaron Nails y Shop en 1440×900 y 390×844, y la intro en ambos tamaños; su fondo es claro.
- El build de Preview falló por falta de `DATABASE_URL` en el entorno Preview; el build de Production sí tiene las variables Supabase y completó correctamente. Usar Production cuando se requiera consultar datos reales.
- Commit `93c54fe`: heroes de Nails y Shop unificados en dimensiones y fondos fotográficos; catálogo vacío con tres productos ficticios de precio no nulo y carrito simulado sin WhatsApp ni cobro. Se comprobó tipado y render en 1440×900 y 390×844.
- Producción actualizada desde `codex/new-marea` en el deployment `dpl_7wED4H2FHm478icUDsnE61oTsD6f` (READY), asociado al código `93c54fe`; alias `https://marea-rizada.vercel.app/`. Nails y Shop muestran el mismo alto de hero en escritorio y móvil.
- Commit `253601c`: Shop lee productos reales o demo de Supabase por petición. La migración crea `isDemo`, la categoría de prueba y tres productos ficticios; el modo demo se excluye de ventas, agenda y promociones.
- Producción actualizada desde `codex/new-marea` en el deployment `dpl_2R637Ai8J6Ff7EwZ97uGb4eKVJCv` (READY), asociado al commit `253601c`. `prisma migrate deploy` se completó en el build; se verificó que los tres productos se leen desde la base y que el carrito confirma simulación sin enviar ni cobrar.
- Commit `4ebec60`: reservas, retorno de pago y cambio de cita usan el shell nuevo; el inicio consulta los cuatro servicios activos de rizos en Supabase; se agregaron catálogo y páginas individuales indexables para servicios de rizos y Nails, con enlaces al flujo de reserva y schema `Service`. Las páginas de producto individual quedan como regla para cuando se publique el catálogo Shop.
- Despliegue anterior desde `codex/new-marea` en el deployment `dpl_AWsZ6xestCY1QDJQHK5ie5AL1Tag` (READY), commit `4ebec60`, alias `https://marea-rizada.vercel.app/`. En ese despliegue se comprobaron los catálogos, las fichas indexables, la selección de servicio al abrir la agenda y los datos estructurados `Service`.
- Supabase project `marea-rizada` (`yqsfpojqtnzedfknzfqa`): importados 114 servicios únicos desde `SERVICIOSS.xlsx` sin editar el archivo; se deduplicó la entrada repetida `SEMIPERMANENTE MANOS`. Se conservaron los nombres y precios y se cargaron las duraciones en minutos según la hoja, sin ajustarlas; `COLOR $300` heredó la categoría Cabello de su hoja. Se crearon las categorías `Cabello` y `Depilación · Salón`, y 226 asignaciones a profesionales activos según la agenda indicada por categoría.
- En el catálogo importado quedan 114 servicios activos; 113 son reservables. `MANTENIMIENTO RUBBER $55` no tiene duración en el Excel: queda almacenado y no reservable hasta definirla. Los 14 servicios anteriores se desactivaron sin borrarlos y las tres referencias de citas existentes se conservaron. Verificación en producción: `/` muestra cuatro servicios de cabello, `/servicios` muestra 36, `/nails/servicios` muestra 77; las fichas nuevas y sus enlaces de reserva responden 200.
- Pendiente: el usuario debe indicar si los pedidos Shop usan el WhatsApp general, un número específico o Instagram temporalmente; no hay un WhatsApp configurado en producción y el carrito conserva el fallback a Instagram.

## Mantenimiento obligatorio

Después de cada cambio aprobado en código, diseño, copy, navegación, datos, despliegue o decisiones de producto, actualiza este archivo en el mismo cambio de trabajo: rutas afectadas, comportamiento nuevo, estado de producción y decisiones abiertas. Registra el cambio más reciente sin convertir este documento en un volcado del chat. Mantén secretos fuera. Si una decisión depende del usuario, anótala como pendiente hasta que responda.
