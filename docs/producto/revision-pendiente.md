# Para revisar: decisiones tomadas por ti

Mientras no estabas, se tomaron decisiones para seguir avanzando. Esta es la única lista que necesitas leer para revisarlas.

**Cómo revisarla:** en cada fila escribe **ok** en "Tu respuesta", o escribe el cambio que quieres. Todo se puede cambiar.

Qué significa "Quién":
- **Tú**: lo decidiste tú.
- **Provisional**: lo decidimos por ti para no frenar el trabajo.
- **En estudio**: se está investigando cómo lo hacen apps parecidas; aquí quedará el resultado.

## Comprador

| # | Qué se decidió | Por qué | Quién | Tu respuesta |
| --- | --- | --- | --- | --- |
| C1 | La app abre en **Descubrir** (el desliza-y-mira). Inicio queda como pestaña. | Es lo que diferencia a Tuti. Ajustes de Stitch (09.6) ya tiene "Iniciar en Descubrir". | Provisional | |
| C2 | **Código de entrega**: el comprador lo da al recibir el producto; eso marca "entregado". Luego tiene 48 h para liberar el pago o abrir un reclamo. | Es lo que muestra Stitch (04.3, 05.2, 05.3). Ojo: Stitch dice 4 dígitos y el servidor usa 6; se unificará cuando se decida. | En estudio | |
| C3 | **Envío del vendedor (Bs 15)** se mantiene junto a "En mano" (Bs 0). El vendedor envía por su cuenta. | Así está en Stitch (04.1) y no necesita ninguna empresa de transporte. | En estudio | |
| C4 | **Entrar con celular y código SMS** como única forma de entrar. Stitch también muestra correo, Google y Apple. | Menos pasos. En Stitch, el perfil pide correo y contraseña otra vez después del SMS. | Provisional | |
| C5 | El **pago con QR** todavía no está conectado a un banco. La app tiene un botón "Simular pago del banco (solo pruebas)". | Primero todo funciona con datos de prueba (ver T2). | Tú | |

## Vendedor

| # | Qué se decidió | Por qué | Quién | Tu respuesta |
| --- | --- | --- | --- | --- |
| V1 | Para vender hay que verificar **Carnet (CI), selfie y cuenta bancaria** antes de la primera venta. | Stitch pide la verificación (09.3) pero publicar (07.1) no dice cuándo. | Provisional | |
| V2 | El vendedor tiene **24 h para responder un reclamo** con fotos o texto. Se hará una pantalla nueva con el estilo de Stitch. | El servidor ya lo tiene; Stitch no tiene esa pantalla. | Provisional | |

## Equipo (panel de administración)

| # | Qué se decidió | Por qué | Quién | Tu respuesta |
| --- | --- | --- | --- | --- |
| E1 | El panel es **solo web**, dentro de la misma app que el sitio, y solo para los tres del equipo, con **inicio de sesión del equipo**. | Hoy el panel no pide inicio de sesión: cualquiera con la dirección podría abrirlo. | Provisional | |
| E2 | El panel tiene: resumen diario, verificación de identidad, revisión de anuncios, pedidos y pagos QR, reclamos, **apelaciones por separado**, y registro de cada acción. Plazos visibles: 24 h para el vendedor, 72 h para decidir, 24 h para apelar. | Junta lo que ya muestra Stitch (10.1 a 10.4) con lo que falta en el servidor. | Provisional | |
| E3 | ¿La apelación la decide otra persona del equipo, distinta de la que tomó la primera decisión? | | En estudio | |

## Aspecto

| # | Qué se decidió | Por qué | Quién | Tu respuesta |
| --- | --- | --- | --- | --- |
| A1 | Se escribe **Tuti**. | | Tú | |
| A2 | **Ilustraciones**: tus dibujos de Stitch tal cual, con animaciones simples (aparecer, rebotar, confeti). | Elegiste "tu arte de Stitch, tal cual". | Tú | |
| A3 | Solo hay **7 dibujos** disponibles. Los otros 12 de la guía de ilustración no se pudieron sacar de Stitch, así que se trabaja con esos 7. | Los 12 están guardados en Stitch como enlaces a los que no podemos llegar. | Provisional | |
| A4 | **Logo**: el de Stitch (cuadro rojo con escudo, "Tuti", lema y bandera). La llama solo aparece donde tus dibujos la tienen. | Stitch usa ese logo en todas las pantallas. | Provisional | |
| A5 | **Íconos**: Material Symbols (los de Stitch) en todo el producto. | Coinciden con Stitch y son de uso libre. | Provisional | |
| A6 | Fondo **escalonado andino** y botones con **degradado muy suave**. | | Tú | |
| A7 | Lo **consistente** va antes que lo pulido: mismos colores, textos, íconos y estilo en la app, el sitio y el panel. | Tu pedido. | Tú | |
| A8 | El ícono de la app Android todavía es el de fábrica. | Falta el archivo del logo para el ícono. | Pendiente | |

## Configuración técnica

| # | Qué se decidió | Por qué | Quién | Tu respuesta |
| --- | --- | --- | --- | --- |
| T1 | **Un solo código** para el sitio web y la app Android. Las pantallas web antiguas se retiran a medida que pasan a la app nueva. | Menos trabajo y todo se ve igual. | Provisional | |
| T2 | **Primero datos de prueba**: sin base de datos, sin SMS y sin Play Store todavía. | | Tú | |
| T3 | **Vista previa gratis en Render**: se apaga después de 15 min sin uso (tarda ~1 min en despertar) y los datos vuelven a los de prueba. | No cuesta nada; sirve para revisar, no para usuarios reales. | Tú | |
| T4 | El **APK de Android** se instala a mano. Está firmado con una clave de prueba; para Play Store hará falta otra. Nombre interno: `bo.tuti.app`. | Basta para que el equipo lo pruebe. | Provisional | |
| T5 | El **Pago protegido sigue simulado**. Para mover dinero real hace falta un abogado y un socio con licencia en Bolivia. No se contacta a nadie sin ti. | La ley boliviana pide licencia para custodiar dinero o cripto de terceros (ver la investigación de pagos). | Provisional | |
| T6 | Los cambios antiguos del repositorio que mencionan herramientas de IA **no se reescriben** sin tu sí. Los nuevos ya no las mencionan. | Reescribir el historial no se puede deshacer. | Pendiente | |

## Para más adelante (no entra en el lanzamiento)
- Envío con empresas de transporte y mensajeros (por ejemplo Yango, pantalla 05.5).
- Puntos de entrega donde el vendedor deja el producto y el comprador lo recoge.
- Link de Tuti para TikTok Live (07.2). Decidido por ti.
- Destacar anuncio pagado (07.3): espera al modelo de negocio.
- App para iPhone.
