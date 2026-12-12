# Revisión visual (12-12-2026)

Por qué la web, la app y la página de presentación parecían tres productos distintos, y qué se hizo para arreglarlo. Se revisó contra el sistema de Stitch de Julio y contra su TOOLSET (guías `animate`, `better-ui` y `frontend-design`).

## Lo que no coincidía

| Qué | Web | App | Página de presentación | Stitch | Arreglo |
| --- | --- | --- | --- | --- | --- |
| Logo | Llama con lentes | Ninguno; el ícono era el de fábrica | Otra llama | Cuadro rojo con escudo, "TUTI" | Logo de Stitch en las tres (PR #76, #79) |
| Dibujos | Dibujos de Stitch en PNG pesados | Dibujos hechos por código | Dibujos hechos por código | Dibujos de Stitch | Los 7 dibujos de Stitch, livianos y en una sola carpeta (PR #64) |
| Botón al presionar | Se achica a 0,99 | Se achica a 0,97 | Se achica a 0,96 | (TOOLSET: 0,96) | Las tres a 0,96 en 150 ms |
| Botón principal | Degradado que cambia | Plano en el navegador | Degradado suave | Degradado suave | Degradado suave en todas |
| Íconos | Lucide | Propios | Ninguno | Material Symbols | Material Symbols en todo |
| Letras y colores | Coinciden | Coinciden | Coinciden | | Ya estaban bien |

## Reglas del TOOLSET que se aplican ahora

- Al presionar, el botón se achica a 0,96. Un botón desactivado no se mueve.
- Se respeta "reducir movimiento" del teléfono: los dibujos solo aparecen, sin moverse.
- Se anima solo lo que cambia, nunca "todo".
- Se usa una sola familia de íconos: el contorno es lo normal y el relleno marca lo activo.
- Hay un solo momento con movimiento por pantalla, y el resto queda quieto.

## Para que no vuelva a pasar

Todo lo visual sale de `packages/ui/` (tokens, dibujos, logo, motivos) y de los componentes de `apps/mobile/src/components/`. Una revisión automática falla si una pantalla escribe un color a mano en lugar de usar los tokens.
