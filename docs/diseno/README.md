# Diseño de Tuti

El nombre se escribe **Tuti** en los textos (decisión de Julio, 2026-12-12). El logo mantiene su letra actual.

El estilo de Tuti se llama **Andean Editorial Modern**: fondos claros y cálidos, rojo de Bolivia para las acciones, amarillo para el dinero retenido, verde para la protección, y una franja tricolor de 3 px arriba de cada pantalla.

Esta guía es la versión escrita de `tuti_design_system.md`, del proyecto Stitch del equipo (exportado el 2026-12-12). Julio Cesar decidió el 2026-12-12 mantener ese sistema. Aquí no se cambia nada de él: lo que falta decidir está en **Puntos abiertos**, al final.

Los valores exactos están en un solo archivo: [`packages/ui/tokens.json`](../../packages/ui/tokens.json). Las pantallas leen de ahí. Nunca escribas un color o un tamaño a mano dentro de una pantalla.

## Colores

| Rol | Nombre (token) | Valor | Para qué |
| --- | --- | --- | --- |
| Rojo Bolivia | `primary` / `primary-container` | `#B10806` / `#D52B1E` | Botones principales, pestaña activa, enlaces |
| Amarillo Bolivia | `secondary-container` | `#FECF2A` | Estado **Retenido**, destacados |
| Verde Bolivia | `tertiary` / `tertiary-container` | `#00652A` / `#11803A` | **Pago protegido**, **Transferido** |
| Error | `error-container` | `#FFDAD5` | Estado **En reclamo**, errores |
| Texto | `on-surface` / `on-surface-variant` | `#1F1A19` / `#5C403B` | Texto principal / texto secundario |
| Superficie | `surface` / `surface-container-lowest` | `#FFF8F6` / `#FFFFFF` | Fondo de pantalla / tarjetas |
| Fondo de página | `background-aguayo` | `#FCF9F4` | Fondo detrás de las tarjetas, con el patrón de aguayo |
| Bordes | `outline-variant` | `#E5BDB7` | Bordes de 1 px en tarjetas y campos |

Las etiquetas de estado usan siempre estos pares, y ningún otro:

| Estado | Fondo | Texto |
| --- | --- | --- |
| Retenido | `secondary-container` | `on-secondary-container` |
| En reclamo | `error-container` | `on-error-container` |
| Transferido | `tertiary-container` | `on-tertiary-container` |

### Prueba de lectura (contraste)

Medido con la fórmula estándar WCAG. Para texto normal el mínimo es 4,5 a 1.

| Par | Contraste | Resultado |
| --- | --- | --- |
| Blanco sobre `primary` | 7,2 | Pasa |
| Blanco sobre `primary-container` | 5,0 | Pasa |
| `on-secondary-container` sobre amarillo | 8,9 | Pasa |
| Blanco sobre `tertiary` | 7,3 | Pasa |
| `on-tertiary-container` sobre `tertiary-container` | 4,55 | Pasa, justo |
| `on-surface-variant` sobre `surface` | 8,9 | Pasa |
| `outline` (`#906F6A`) como texto sobre `surface` | 4,3 | **No pasa**: no usar `outline` para texto |
| Amarillo `#FECF2A` como texto o ícono sobre blanco | 1,5 | **No pasa**: el amarillo es solo fondo |

## Letras

Tres fuentes, gratis en Google Fonts:

- **Space Grotesk**: títulos, precios, el cambio Descubrir / Catálogo.
- **Instrument Sans**: todo el resto del texto.
- **Space Mono**: números de pedido (`#TT-1042`), códigos de entrega (`4 8 2 7`).

Los tamaños tienen nombre (`headline-lg`, `body-md`, `label-sm`, etc.) en `tokens.json`. Usa el nombre, no un número de píxeles.

## Espacios y esquinas

- Pasos de espacio: 4, 8, 16, 24, 32, 48 px. Margen de página en el celular: 20 px.
- Esquinas: 12 px en tarjetas y en el panel de Pago protegido, 8 px en campos de texto, totalmente redondas en botones, chips y etiquetas de estado.
- La profundidad sale de capas de superficie y bordes de 1 px, no de sombras pesadas.

## Movimiento

| Nombre | Tiempo | Uso |
| --- | --- | --- |
| `state-change` | 120 ms, ease-out | Chips, interruptores, presionar un botón |
| `surface-enter` | 220 ms | Abrir una hoja o panel |
| `surface-exit` | 150 ms | Cerrar una hoja o panel |
| `snap` | 280 ms, ease-out fuerte | Ilustraciones y momentos de éxito: entran con golpe, una vez |

Las ilustraciones son **rápidas y con golpe**: cada paso dura entre 180 y 280 ms, toda la secuencia termina en 700 ms o menos, se reproduce una vez y se queda quieta. La lista completa para revisarlas está en [revision-animaciones.md](revision-animaciones.md).

Solo se mueve la posición, la escala y la transparencia. Nunca se animan colores, anchos ni el acomodo de la pantalla: así las animaciones van fluidas en celulares Android económicos.

Reglas que vienen de la guía `animate` del TOOLSET del equipo:

- Antes de animar algo, preguntar si debe animarse. Lo que se usa muchas veces al día (cambiar de producto en Descubrir, escribir en el chat) se mueve muy poco o nada. Las animaciones más vistosas van en momentos raros: bienvenida, pago recibido, venta exitosa.
- Nada aparece desde tamaño cero: empieza en 90 a 97% de su tamaño y transparente.
- Nunca `ease-in` (arranca lento). Entradas y salidas con `ease-out`.
- Animaciones de pantalla en menos de 300 ms.
- Con "reducir movimiento" activado no se quita todo: se quita el movimiento y queda solo un desvanecido suave.
- Botón presionado: se achica a 96% en 150 ms.

## Palabras (tono)

- Español de Bolivia, de `tú`, cálido y directo. El inglés es una opción en Ajustes.
- Mayúscula solo al inicio en títulos y botones: `Comprar protegido`, `Liberar pago`, `Confirmar entrega`.
- Sin guiones largos (—) en la app. Sin promesas absolutas como `100%`, `cero riesgo`, `inmediato`.
- Siempre **Pago protegido**. Nunca escrow, Pago seguro, Compra protegida, cripto, token, dirección de billetera ni ninguna palabra de blockchain.
- El dinero siempre en bolivianos: `Bs 280` en listas y tarjetas; `Bs 281,40` (coma, dos decimales) en totales, QR, billetera y recibos.
- Comisión Tuti: 0,5% comprador + 0,5% vendedor sobre el precio del producto, nunca sobre el envío. Cada persona ve solo su comisión. (El modelo de negocio se revisará después.)

## Ilustraciones SVG

- **Logo:** la llama con lentes.
- **Personaje guía:** una mujer con pelo lacio castaño oscuro y polera blanca con puños tricolor. Acompaña al usuario dentro de la app.

Todas las ilustraciones salen de un generador en Python: [`tools/illustrations/`](../../tools/illustrations/README.md). Cada dibujo es distinto, pero usa las mismas piezas, colores y reglas, y por eso combinan. Nadie dibuja ni edita un SVG a mano.

Reglas que el generador revisa solo:

1. **Solo SVG**, nada de PNG ni JPG.
2. Colores solo de `tokens.json` (incluida la sección `illustration`: piel, pelo, polera, cartón).
3. Sin contorno negro en personas ni objetos. El volumen se da con un tono más oscuro del mismo color.
4. Cada escena lleva un fondo suave detrás, una sombra en el piso y como mucho 3 destellos o puntos.
5. Cada archivo tiene `<title>` y `<desc>` en español.
6. Las animaciones pasan la [revisión de animaciones](revision-animaciones.md) antes de mostrarse.
7. Dónde van ilustraciones (reglas de Stitch): bienvenida (3 pantallas), pantallas vacías, Pago recibido, pago liberado, reclamo enviado. **No** en el pago, el chat, el detalle del producto, la billetera ni en los encabezados.

## Botones

Degradado vertical muy suave, casi invisible (decisión de Julio, 2026-12-12).

## Fondo de página

Patrón **escalonado andino**: una línea fina escalonada, como gradas que suben y bajan, en `on-surface-variant` al 8%, sobre `background-aguayo` `#FCF9F4`. Reemplaza al patrón de rombos (elegido por Julio, 2026-12-12). Archivo: `packages/ui/illustrations/patterns/fondo-escalonado.svg` (mosaico de 64 × 48 px), generado por `tools/illustrations/`.

## Puntos abiertos

1. **Colores de piel, pelo y cartón** en `tokens.json > illustration` son una propuesta basada en las poses de Stitch; falta que Julio los confirme.
