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
| `/` | Landing principal del salón de rizos: hero, 4 servicios, método (antes/después y tres pasos), patrones, familia Marea, preguntas y cierre. | `src/app/(landing)/page.tsx` |
| `/nails` | Página propia de Nails: banner fotográfico compacto, servicios/precios activos de categorías de agenda `NAILS`, reserva y acceso a Instagram. | `src/app/(landing)/nails/page.tsx` |
| `/shop` | Tienda con cabecera editorial compacta, catálogo público desde productos activos del panel, muestras para revisar diseño y carrito que prepara pedido por WhatsApp. | `src/app/(landing)/shop/page.tsx`, `ShopCatalogo.tsx` |
| `/reservar` | Flujo de reservas existente; recibe `?servicio=<id>` para abrir en el servicio correspondiente. | `src/app/(site)/reservar/` |
| `/admin` | Panel existente, con agenda, servicios, inventario, clientes y ventas. | `src/app/admin/` |

`src/app/(landing)/BrandShell.tsx` comparte la navbar, el footer y las olas con las páginas públicas. `src/app/(landing)/portada.css` importa el sistema del sitio y define la identidad visual compartida. Nails y Shop viven en `(landing)` para no heredar el encabezado/pie anteriores de `(site)`.

## Sistema visual acordado

- Fuente de verdad: `public/design-system/` (`tokens.css`, `components.css`, `motion.css`, `tide.js`) y la landing nueva.
- Paleta sal marina `#F2F8F7`, abismo `#0F3236`, espuma `#9EE5E7`, marea `#1C6F75`, concha `#CDAA9C` y arcilla `#9A5B49`. Shantell Sans para títulos, Figtree para lectura y Martian Mono para etiquetas/datos.
- Mantener la navbar clara y uniforme, botones rectangulares, curvas de ola exportadas desde Figma, superficies claras y contraste legible. No aplicar el tema oscuro de la plataforma ni volver a componentes visuales antiguos.
- En el hero de `/`: conservar la foto de la fachada, reserva y compra; las olas SVG restauradas usan 196 px en escritorio/mediano y 146 px en móvil, ocupando más altura hacia abajo. La intro de logo solo aparece en la portada, una vez por pestaña y respeta `prefers-reduced-motion`.
- El footer usa las mismas curvas del hero en tonos de agua invertidos; el método conserva las olas animadas de los indicadores.
- Servicios y Familia Marea son carruseles en responsive; se muestran cuatro servicios. El comparador antes/después queda bajo el título del método en móvil; la franja de patrones centra cada familia.
- En Familia Marea, la acción de la card es interna: Salón → `#servicios`, Nails → `/nails`, Shop → `/shop`. Instagram es un botón separado.
- Hero principal: «Reservar cita» y «Comprar productos».
- En móvil, las dos acciones del hero principal permanecen lado a lado; los CTA principales usan iconos SVG pequeños de la guía de iconografía.

## Estado de Nails y Shop

- `/nails` mantiene el lenguaje visual de la landing nueva, con una cabecera fotográfica compacta para dar paso a la carta y reserva. Muestra servicios y precios activos de las categorías Nails; el enlace reserva con un servicio seleccionado. No inventar precios ni servicios reales. Las fotos propias finales y la definición completa de contenido aún pueden llegar después.
- `/shop` tiene una cabecera editorial compacta y distinta a Nails: adelanta la entrada al catálogo/carrito y conserva una imagen de apoyo. No necesita repetir el hero de portada.
- Nails y Shop usan ahora fotos provisionales de Unsplash en banners y bloques editoriales; los originales WebP locales, sus autores y enlaces están en `public/landing/unsplash/`. Sustituir sus rutas en `nails/page.tsx` y `shop/page.tsx` cuando lleguen las fotos propias.
- La animación inicial de la portada utiliza un fondo sal marina, nombre en abismo y control en marea, a juego con la versión clara del sitio.
- `/shop` debe mantener el mismo shell visual. Los productos reales vienen del catálogo administrado desde `/admin/productos`; las muestras visuales se identifican explícitamente como muestras, no tienen precio comercial ni modifican inventario.
- El carrito puede preparar una solicitud por WhatsApp con productos, cantidades y subtotal de referencia. Las muestras generan un texto explícito de pedido de prueba.
- El número de WhatsApp no está configurado en la consulta de producción observada. El usuario aún debe decidir si se usa el WhatsApp general del salón, uno específico de Shop o Instagram temporalmente. No adivinar ni inventar números.
- No se ha definido checkout online, envío, recogida ni pagos para Shop; no declarar una compra como completada ni inventar políticas.

## Trabajo reciente y despliegue

- La nueva landing se generó desde el prototipo Figma en `codex/new-marea`.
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
- El carrito de muestras se comprobó en producción. Como no hay productos reales activos en el catálogo observado, el catálogo muestra las muestras de diseño; siguen marcadas como prueba y el mensaje WA también las identifica como tales.
- El build de Preview falló por falta de `DATABASE_URL` en el entorno Preview; el build de Production sí tiene las variables Supabase y completó correctamente. Usar Production cuando se requiera consultar datos reales.
- No reemplazar ni borrar silenciosamente las muestras hasta que existan productos/fotos reales o el usuario lo pida.
- Pendiente: el usuario debe indicar si los pedidos Shop usan el WhatsApp general, un número específico o Instagram temporalmente; no hay un WhatsApp configurado en producción y el carrito conserva el fallback a Instagram.

## Mantenimiento obligatorio

Después de cada cambio aprobado en código, diseño, copy, navegación, datos, despliegue o decisiones de producto, actualiza este archivo en el mismo cambio de trabajo: rutas afectadas, comportamiento nuevo, estado de producción y decisiones abiertas. Registra el cambio más reciente sin convertir este documento en un volcado del chat. Mantén secretos fuera. Si una decisión depende del usuario, anótala como pendiente hasta que responda.
