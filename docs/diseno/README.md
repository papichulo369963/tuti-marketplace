# Diseño de Tuti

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

Reglas para toda ilustración e ícono de Tuti:

1. **Solo SVG**, nada de PNG ni JPG. Archivos chicos y nítidos en cualquier pantalla.
2. Colores solo de `tokens.json`. Contornos en `on-surface` (`#1F1A19`), de 3 px en un dibujo de 240 px de ancho.
3. Un dibujo por archivo en `packages/ui/illustrations/`, con nombre en minúsculas y guiones: `pago-protegido.svg`.
4. Cada archivo lleva `<title>` y `<desc>` en español, para que los lectores de pantalla lo describan.
5. Las animaciones siguen las reglas de Movimiento; con "reducir movimiento" solo se desvanecen, sin moverse.
6. Dónde van ilustraciones (reglas de Stitch): bienvenida (3 pantallas), pantallas vacías, Pago recibido, pago liberado, reclamo enviado. **No** en el pago, el chat, el detalle del producto, la billetera ni en los encabezados.

Primer ejemplo: [`pago-protegido.svg`](../../packages/ui/illustrations/pago-protegido.svg). El candado se cierra sobre el paquete y aparece un escudo verde; se repite cada 3,2 s. Con "reducir movimiento" el candado queda quieto y el escudo solo aparece y desaparece. En la app del celular este dibujo se animará con la librería de animación de la app, porque el celular no ejecuta animaciones escritas dentro de un archivo SVG. El dibujo y los tiempos son los mismos.

## Puntos abiertos (necesitan a Julio)

1. **Personaje guía.** Stitch muestra una mujer (pelo lacio castaño oscuro, polera blanca con puños tricolor, 12 poses). El código actual usa una llama con lentes en el logo y las ilustraciones. ¿Cuál es el personaje de Tuti?
2. **Imágenes de las poses.** 10 de las 12 poses de Stitch están guardadas en un servidor de imágenes de Google que Claude no puede abrir. Hay que exportarlas como PNG a la carpeta de Stitch.
3. **Dos fondos y dos patrones.** Stitch nombra `surface` `#FFF8F6` y el fondo de aguayo `#FCF9F4`, y dibuja el aguayo de dos formas (rombos en el código, puntos en la guía de ilustración). Elegir un patrón.
4. **Estilo de botón.** Stitch pide un degradado suave en los botones. Un color plano es más fácil de mantener igual en celular y web. ¿Degradado o plano?
5. **Hojas de componentes.** `tuti_design_system.md` apunta a una carpeta `components/` (botón, tarjeta, chip, ventana) que no vino en la exportación.
