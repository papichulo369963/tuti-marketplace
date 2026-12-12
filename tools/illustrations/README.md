# Generador de ilustraciones (tools/illustrations)

Un programa en Python que dibuja **todas** las ilustraciones SVG de Tuti. Cada dibujo es distinto, pero todos salen de las mismas piezas, los mismos colores y las mismas reglas, así que siempre se ven de la misma familia.

## Cómo usarlo

```
python tools/illustrations/generate.py        # dibuja todo en packages/ui/illustrations/
python -m pytest tools/illustrations/tests    # revisa que todo cumpla las reglas de estilo
```

## Cómo está armado

| Archivo | Qué hace |
| --- | --- |
| `tuti_art/palette.py` | Lee los colores de `packages/ui/tokens.json`. Ningún dibujo escribe un color a mano. |
| `tuti_art/style.py` | El estilo Tuti como código: fondo suave detrás, sombra en el piso, pequeños destellos. |
| `tuti_art/motion.py` | Animaciones rápidas listas (entrar con golpe, cerrar candado, sello, saludo, salto, destello), una vez y quietas, con su versión para "reducir movimiento". |
| `tuti_art/parts/guide.py` | Piezas de la guía: pelo, cabeza, cara, polera con puños tricolor, brazos, manos. |
| `tuti_art/parts/objects.py` | Objetos: paquete, caja, candado, escudo. |
| `tuti_art/parts/llama.py` | La llama del logo. |
| `tuti_art/scenes.py` | La lista de ilustraciones de la app: cada una junta piezas + estilo + animación. |
| `review/frames.js` | Dibuja cada animación cuadro por cuadro en una tira, para revisarla a ojo. |
| `tests/test_style.py` | Falla si un dibujo usa un color fuera de la paleta, no tiene título, o anima algo prohibido. |

## Para agregar una ilustración

1. Escribe una función nueva en `scenes.py` usando las piezas existentes (o agrega una pieza nueva en `parts/`).
2. Agrégala a `SCENES` con su nombre de archivo.
3. Corre `generate.py`, las pruebas y `review/frames.js`, y revisa la tira con [la lista](../../docs/diseno/revision-animaciones.md).

La calidad del dibujo depende de las piezas. El programa asegura que todo combine; no hace bonito un dibujo feo. Si una pieza no convence, se mejora una vez en `parts/` y todas las ilustraciones que la usan mejoran juntas.
