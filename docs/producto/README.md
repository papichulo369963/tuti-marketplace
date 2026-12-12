# Producto

Funciones, recorrido del usuario y lista de pantallas.

Empieza por aquí:

- [plan.md](plan.md): qué es Tuti, qué se decidió y en qué estado está cada parte.
- [recorridos.md](recorridos.md): comprar, vender, reclamo y panel del equipo, paso a paso y con diagramas.
- [revision-pendiente.md](revision-pendiente.md): la única lista de puntos para que Julio Cesar confirme.
- [investigacion-marketplaces.md](investigacion-marketplaces.md): cómo lo hacen otros marketplaces (fuentes).
- [pagos-qr-y-legal.md](pagos-qr-y-legal.md): pagos con QR y lo que dice la ley en Bolivia (fuentes).

Las pantallas de diseño están en Google Stitch (exportadas en la carpeta STITCH del Drive de Julio Cesar).

## Confirmado por Julio Cesar (2026-12-12)
- Plataformas: Android y navegador. iPhone más adelante.
- Idioma de la app: español simple por defecto; inglés como opción en Ajustes.
- El comprador paga con QR bancario. Los usuarios solo ven bolivianos (Bs), nunca cripto.
- Comisión: 0,5% comprador + 0,5% vendedor sobre el precio del producto, nada sobre el envío, redondeo hacia arriba a centavos. Se mantiene hasta diseñar el modelo de negocio.

## Reglas en el código actual (aún sin confirmar)
Vienen de la primera versión del código.

- Rango de precio por producto: Bs 20–500
- Ventana de revisión del comprador después de la entrega: 48 h (provisional: en la entrega en mano el código ya libera el pago; ver revision-pendiente.md, C2)
- El QR de pago vence a los 15 min
- Ciudad de lanzamiento: Santa Cruz de la Sierra
- En el chat se bloquean teléfonos, enlaces y correos antes del pago

## Cómo lo hacen otros marketplaces
Ver [investigacion-marketplaces.md](investigacion-marketplaces.md): entrega, envío, reclamos, apelaciones, panel de administración y primera pantalla, con fuentes.

## Pendiente de revisión
Ver [revision-pendiente.md](revision-pendiente.md): puntos que Julio Cesar revisará en detalle cuando pueda verlos en el navegador.
