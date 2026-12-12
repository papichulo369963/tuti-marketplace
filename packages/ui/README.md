# Elementos visuales compartidos (packages/ui)

Botones, tarjetas, íconos, ilustraciones y animaciones SVG que usa la app, para que todas las pantallas se vean igual. Las reglas están en [`docs/diseno/`](../../docs/diseno/).

**Estado:** empezado.

| Archivo | Qué es |
| --- | --- |
| `tokens.json` | Todos los colores, letras, tamaños, espacios, esquinas y tiempos de animación. Es la única fuente: si un valor cambia, cambia aquí. |
| `logo/` | **El logo de Stitch** (cuadro rojo con escudo). Ver [logo/README.md](logo/README.md). |
| `motifs/` | **Motivos bolivianos tejidos** (franja de aguayo, río, estrella, flor, llama). Ver [motifs/README.md](motifs/README.md). |
| `art/` | **Los dibujos de Julio (Stitch)**, compartidos por la web, la app y la página de presentación. Ver [art/README.md](art/README.md). |
| `illustrations/` | Ilustraciones SVG generadas por [`tools/illustrations/`](../../tools/illustrations/README.md). No se editan a mano. |

Todavía faltan los botones, tarjetas y chips como componentes de la app: llegan cuando empiece la app en `apps/mobile/`.
