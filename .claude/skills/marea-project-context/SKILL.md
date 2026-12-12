---
name: marea-project-context
description: Mantiene CLAUDE.md de Marea Rizada alineado con los cambios de producto, landing, diseño, rutas, contenido y despliegue. Usar al iniciar y cerrar cualquier trabajo en este repo.
---

# Mantener el contexto de Marea Rizada

Usa esta skill en el repo Marea Rizada antes de cambiar la web y al terminar cada cambio relevante, actual aunque sea pequeño y futuro.

## Al empezar

1. Lee `CLAUDE.md` para entender el producto, el sistema visual, las rutas y las decisiones abiertas.
2. Revisa `git status`, el diff, los componentes y los datos existentes que afecte la tarea. Distingue el estado del repo del estado publicado.
3. Identifica qué decisiones están confirmadas y cuáles siguen pendientes de respuesta; no conviertas una hipótesis en un dato real.

## Al cerrar cada cambio

1. Resume los cambios hechos en las rutas/componentes y cualquier cambio de navegación, interacción, contenido, datos o despliegue.
2. Edita `CLAUDE.md` en el mismo conjunto de cambios. Actualiza las secciones existentes; conserva los hechos anteriores que sigan vigentes y elimina contradicciones o información obsoleta.
3. Deja por escrito las nuevas decisiones confirmadas y conserva como pendientes las preguntas sin respuesta.
4. Si se despliega, registra rama/commit y si producción quedó actualizada; no llames publicado a un cambio que solo está en preview o en local.
5. No añadas conversaciones enteras, secretos, tokens, nombres o teléfonos privados, ni datos inventados. El objetivo es poder continuar el trabajo sin redescubrir el contexto, no guardar transcripciones.
6. Revisa `git diff --check` y comprueba que `CLAUDE.md` describe el estado final real, no el plan previo a los cambios.

## Qué debe mantener CLAUDE.md

- Qué ofrece Marea Rizada y cuál es la jerarquía entre salón de rizos, Nails y Shop.
- Rutas públicas y flujos que importan, además de los componentes que los sostienen.
- Sistema visual vigente: tokens, fuentes, paleta, olas, responsive, comportamiento de navbar y cards.
- Fuente de verdad de servicios, inventario y reservas; nunca duplicar datos dinámicos con valores inventados.
- Comportamiento probado de CTA, carrito y pedido por WhatsApp, además de limitaciones de pagos/entrega.
- Decisiones del usuario, dependencias pendientes y estado local/preview/producción.
- Cambios recientes con referencias cortas a commits, quitando entradas ya irrelevantes cuando la sección crezca.

## Regla de diseño para este producto

En las rutas de la landing, hereda el estilo vigente de `src/app/(landing)/page.tsx`, `portada.css`, `BrandShell.tsx` y `public/design-system/`. Las páginas Nails y Shop comparten la navbar, footer, botones rectangulares, tipografía, paleta clara y olas de la nueva landing. No reintroduzcas el tema de la plataforma anterior. Salón de rizos sigue siendo la portada y jerarquía principal.

## Lenguaje de agendamiento

- En todo copy visible al público (botones, encabezados, ayudas, errores, textos alternativos y metadatos), usa «Agendar» / «agendar» para concertar una cita; no uses «Reservar» / «reservar» como acción o CTA.
- Conserva la ruta técnica `/reservar`, los nombres de funciones/variables, estados de pago y el modelo de datos. La regla es de lenguaje de producto, no una migración técnica.
- Antes de cerrar cambios de contenido, busca menciones visibles de «reservar» en las rutas públicas, revisa también etiquetas accesibles y texto CSS generado por `content`, y confirma la convención en `CLAUDE.md`.
