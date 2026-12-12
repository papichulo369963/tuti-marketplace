# Dibujos de Tuti (packages/ui/art)

Los dibujos de Julio Cesar, sacados tal cual de su exportación de Stitch (decisión del 12-12-2026:
"tu arte de Stitch, tal como está"). No se redibujan ni se editan: solo se convirtieron a WebP de
640 px para que pesen poco (16 a 36 KB cada uno en lugar de unos 640 KB), con el fondo blanco
vuelto transparente para que se vean bien sobre cualquier color.

La web, la app del teléfono y la página de presentación usan **estos mismos archivos**:

- Web: `frontend/scripts/sync-art.mjs` los copia a `frontend/public/art/` antes de `dev` y `build`.
- App: `apps/mobile/src/theme/illustrations.ts` y el componente `<Art />`.
- Página de presentación: la copia `tools/landing/build.py` (pendiente en el cambio de la página).

| Archivo | De qué pantalla de Stitch viene | Dónde se usa hoy |
| --- | --- | --- |
| `guide-waving.webp` | 01.1 Bienvenida (escritorio) | Bienvenida 1, pedidos vacíos (app) |
| `llama-camera.webp` | 01.2 Bienvenida 2/3 | Bienvenida 2 |
| `armadillo-store.webp` | 01.3 Bienvenida 3/3 | Bienvenida 3 |
| `guide-celebrating.webp` | 04.3 Pago recibido | Pago recibido, recepción confirmada, pago liberado (app) |
| `condor-claim.webp` | 06.1 Abrir reclamo | Reclamo enviado |
| `guide-package.webp` | Guía de ilustración (Entrega y recojo) | Aún sin uso |
| `guide-bell.webp` | Guía de ilustración (Avisos y consejos) | Aún sin uso |

## Animación

Cada dibujo entra una sola vez y se queda quieto: aparece, sube 12 px y crece de 92 % a 100 % en
280 ms (curva `snap` de `tokens.json`). Si el teléfono tiene "reducir movimiento", solo aparece en
150 ms. La regla está en `art.css` (web y página de presentación) y en
`apps/mobile/src/components/Art.tsx` (app), con los mismos números.

## Faltan

Unas 12 poses más de la guía están en Stitch solo como enlaces a imágenes de Google, que desde aquí
no se pueden descargar. Cuando Julio las mande como archivos, se agregan aquí con el mismo proceso.
