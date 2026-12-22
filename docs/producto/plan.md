# Plan de construcción de Tuti

Actualizado el 12 de diciembre de 2026. Este archivo reemplaza el documento del plan.

## Qué es Tuti

Un marketplace solo para Bolivia: catálogo como Facebook Marketplace + productos en scroll vertical como TikTok (sin videos subidos, sin transmisiones en vivo). El comprador paga con QR del banco y el dinero queda guardado (**Pago protegido**) hasta que tiene el producto en la mano. Por dentro se usa Solana, pero **el usuario nunca lo sabe**: solo ve Bs y estados simples.

Tuti es el producto final (marca, aspecto, funciones), a escala pequeña y con costos bajos.

Recorridos paso a paso: [recorridos.md](recorridos.md). Puntos para que Julio Cesar confirme: [revision-pendiente.md](revision-pendiente.md).

## Prioridades (palabras de Julio Cesar, 12 dic)

1. **Ilustración**: si se ve bien, la promesa de valor es enorme. Se usan sus dibujos de Stitch tal como son.
2. **Los recorridos**: comprar, vender y el panel del equipo.
3. **Construir sobre Solana**, escondido para el usuario.

## Decisiones tomadas

| Tema | Decisión |
|---|---|
| Pago | QR del banco |
| Lo que ve el usuario | Solo bolivianos (Bs). La moneda usada por dentro es técnica y queda escondida |
| Comisión | 0,5% comprador + 0,5% vendedor por ahora; modelo de negocio después |
| Idioma | Español simple; inglés como opción en Tú |
| Plataformas | Android + navegador. iPhone después |
| Cuentas | Comprador y vendedor usan la misma cuenta. El equipo tiene un panel aparte, solo web |
| Código | Un solo código: la app Expo sirve como sitio web y como APK de Android. Las pantallas antiguas se retiraron |
| Servidor | Python FastAPI en `services/api`; las reglas de dinero viven ahí |
| Pago protegido | En Solana, solo en la red de prueba (devnet), con dinero de prueba. Dinero real solo después del abogado (ver [pagos-qr-y-legal.md](pagos-qr-y-legal.md)) |
| Datos | Cuentas, fotos y pedidos se guardan en el servidor. SMS reales, Google Play y dominio vienen después |
| Vista previa | Render gratis: `/` la app, `/conoce/` la página de presentación, `/equipo` el panel del equipo |

## Partes del trabajo

| # | Parte | Estado |
|---|---|---|
| 1 | Base del repositorio (carpetas, guías, revisiones automáticas) | Hecho |
| 2 | Tablero de tareas (Issues en GitHub) | Hecho, ver [../tablero.md](../tablero.md) |
| 3 | Sistema visual: colores, letras, logo, ilustraciones, animaciones | En curso |
| 4 | App: Descubrir, producto, idioma | Hecho |
| 5 | App: comprar, QR, pedido, confirmar | Hecho; el pago del banco es simulado |
| 6 | APK de Android | Hecho (firma de prueba) |
| 7 | Página de presentación | En curso |
| 8 | Pago protegido en Solana, red de prueba | Hecho y probado en un nodo local; falta la red de prueba pública |
| 9 | Pasar las demás pantallas a la app (vender, chat, reclamos, perfil, ayuda) | Hecho |
| 10 | Panel del equipo con ingreso propio | Hecho |
| 11 | SMS reales, Google Play, dominio | Después |

## Lo que sigue abierto

- Socio con licencia para mover Bs, y si es legal en Bolivia (necesita abogado; no se contacta a nadie sin Julio Cesar).
- Los puntos de [revision-pendiente.md](revision-pendiente.md).
