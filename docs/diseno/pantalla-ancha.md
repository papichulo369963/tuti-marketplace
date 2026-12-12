# Pantalla ancha (computadora)

Cómo se ve Tuti en el navegador de una computadora. La app de `apps/mobile` es también el sitio web, así que en pantallas anchas no debe verse como un celular estirado. Todo sale de las pantallas de Stitch "escritorio", sobre todo de 02.2 Descubrir.

## Cuándo aplica

Desde **900 px** de ancho. Por debajo de eso se usa el diseño de celular, con las pestañas abajo.

## Barra superior (reemplaza las pestañas de abajo)

- Va fija arriba, con fondo blanco (`surface-container-lowest`), la franja tricolor de 3 px y un borde inferior `outline-variant`.
- El contenido mide como máximo **1280 px**, centrado, con 24 px a los lados.
- **Izquierda:** el logo completo (`Logo`: cuadro de 36 px, "TUTI", el lema y la bandera).
- **Centro:** las secciones en pastillas: Inicio, Descubrir, Catálogo, Vender y Pedidos. Usan `label-md` y forma redonda. La sección activa va en fondo `primary` con texto blanco. Las demás van en `on-surface-variant`, sin fondo.
- **Derecha:** botones de ícono para Chat (`chat_bubble`), Notificaciones (`notifications`) y Cuenta (`person`).

## Pantallas

| Pantalla | En computadora |
| --- | --- |
| Descubrir | Una columna centrada de 1024 px como máximo. Arriba van las categorías en pastillas: "Para ti" activa y "Ver catálogo" al final. Se muestra una sola tarjeta a la vez, de **448 px de ancho como máximo** y formato 9:16, con esquinas de 12 y sombra oscura abajo. Se cambia de producto con las flechas del teclado o con botones. |
| Catálogo | Cuadrícula de **4 columnas** con las categorías al lado. |
| Producto | **Dos columnas.** Las fotos van a la izquierda (7 de 12 partes). A la derecha (5 de 12 partes), fija al bajar, va la información, el precio, el recuadro de Pago protegido y el botón de comprar. |
| Pedidos | Lista centrada de **768 px** como máximo. |
| Vender | Igual que Pedidos: columna centrada de **768 px**. |
| Formularios y detalle (Publicar, Comprar, Confirmar, Venta, Pedido) | Columna centrada de **560 px**. La barra de abajo con el botón principal (`components/BottomBar.tsx`) ocupa todo el ancho, pero su contenido queda dentro de esa misma columna de 560 px (`COLUMN_MAX`). |
| Panel del equipo | El mismo encabezado. Una lista de reclamos a la izquierda y el detalle del reclamo a la derecha. |

Los dibujos (`<Art />`), los botones, los íconos y los textos son los mismos que en el celular. Solo cambia la distribución.

## Estado

- Hecho: barra superior (`apps/mobile/src/components/TopBar.tsx`), Descubrir con una tarjeta centrada, Pedidos en una columna y Producto en dos columnas (fotos y descripción a la izquierda; precio, botón Comprar, Pago protegido, vendedor y entrega a la derecha, siempre a la vista). Se decide con `useWide()` (`apps/mobile/src/layout/useWide.ts`).
- En computadora, la barra superior ya trae la franja tricolor, así que las pantallas no repiten la suya.
- Falta: Catálogo y panel del equipo (todavía no existen en la app) y cambiar de producto con las flechas del teclado.
