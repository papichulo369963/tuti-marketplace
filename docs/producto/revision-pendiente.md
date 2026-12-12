# Para revisar: decisiones tomadas por ti

Mientras no estabas, se tomaron decisiones para seguir avanzando. Esta es la única lista que necesitas leer para revisarlas.

**Cómo revisarla:** en cada fila escribe **ok** en "Tu respuesta", o escribe el cambio que quieres. Todo se puede cambiar.

Qué significa "Quién":
- **Tú**: lo decidiste tú.
- **Provisional**: lo decidimos por ti para no frenar el trabajo.
- **En estudio**: se está investigando cómo lo hacen apps parecidas; aquí quedará el resultado.

Las fuentes de las decisiones basadas en otros marketplaces están en [investigacion-marketplaces.md](investigacion-marketplaces.md).

Los recorridos paso a paso (comprar, vender, reclamo y panel del equipo) están en [recorridos.md](recorridos.md). El plan general está en [plan.md](plan.md).

## Comprador

| # | Qué se decidió | Por qué | Quién | Tu respuesta |
| --- | --- | --- | --- | --- |
| C1 | La app abre en **Descubrir** (el desliza-y-mira). Inicio queda como pestaña; en Ajustes se puede elegir "Iniciar en Inicio". | Facebook prueba abrir su app en video a pantalla completa, con opción de volver al feed ([fuente](investigacion-marketplaces.md#6-primera-pantalla-al-abrir-la-app)). | Provisional | |
| C2 | **Código de entrega = confirmación.** El comprador revisa el producto, da el código y el pago se libera en ese momento, sin otras 48 h. La app pide revisar antes de mostrar el código. **4 dígitos**, bloqueo tras 3 intentos (el servidor usa 6: se cambia). | En la entrega en mano se paga después de revisar (Wallapop); Uber usa 4 dígitos; con Amazon, dar el código antes de revisar hizo perder paquetes ([fuentes](investigacion-marketplaces.md#1-cómo-se-confirma-la-entrega-código-o-botón-cuántos-dígitos)). | Provisional | |
| C3 | **Solo entrega en mano en el lanzamiento.** "Envío del vendedor (Bs 15)" pasa a "Para más adelante". **Esto cambia lo que dijiste primero** ("al lanzar, se mantiene el envío del vendedor"); después dijiste que no estabas seguro. Confírmalo. | Sin seguimiento del paquete no hay momento claro para liberar el pago; eBay solo protege envíos con seguimiento de empresas conectadas ([fuentes](investigacion-marketplaces.md#2-envío-del-vendedor-bs-15-sin-empresa-de-transporte-conectada)). | Provisional | |
| C4 | **Entrar con celular y código SMS** como única forma de entrar. Stitch también muestra correo, Google y Apple. | Menos pasos. En Stitch, el perfil pide correo y contraseña otra vez después del SMS. | Provisional | |
| C5 | El **pago con QR** todavía no está conectado a un banco. La app tiene un botón "Simular pago del banco (solo pruebas)". | Primero todo funciona con datos de prueba (ver T2). | Tú | |
| C6 | Si el vendedor **no entrega en 5 días** desde el pago, el comprador cancela y recibe todo su dinero, sin pasar por el equipo. | Vinted cancela y devuelve el dinero a los 5 días hábiles; Shopee devuelve solo ([fuentes](investigacion-marketplaces.md#3-qué-pasa-si-el-vendedor-no-aparece)). | Provisional | |
| C7 | **Comprador y vendedor usan la misma cuenta**, con el mismo acceso. Para vender por primera vez solo se agrega la verificación (V1). El equipo tiene su panel aparte (E1). | Tu pedido del 12 de diciembre. | Tú | |
| C8 | **Se puede mirar sin cuenta.** La bienvenida (3 pantallas: Pago protegido, pago con QR, revisar antes de liberar) aparece la primera vez que tocas **Comprar**; luego entras con tu celular. | Ver productos no debería pedir nada; la cuenta se pide solo cuando hace falta. Stitch (01.1 a 01.3) muestra la bienvenida, pero no dice cuándo. | Provisional | |

## Vendedor

| # | Qué se decidió | Por qué | Quién | Tu respuesta |
| --- | --- | --- | --- | --- |
| V1 | Para vender hay que verificar **Carnet (CI), selfie y cuenta bancaria** antes de la primera venta. | Stitch pide la verificación (09.3) pero publicar (07.1) no dice cuándo. | Provisional | |
| V2 | Si el producto no es lo anunciado, el comprador **no da el código** y reclama con fotos. El vendedor tiene **72 h** para responder; si no responde, se devuelve el dinero. Si no hay acuerdo, decide el equipo. Pantalla nueva con el estilo de Stitch. | Mercado Libre pide responder en 72 h; eBay da 3 días hábiles ([fuentes](investigacion-marketplaces.md#4-reclamos-respuesta-del-vendedor-y-apelaciones)). | Provisional | |
| V3 | La app tiene una pestaña **Vender** (Descubrir, Vender, Pedidos, Ajustes). Ahí ves el dinero guardado para ti, lo que ya cobraste, tus ventas y tus anuncios. | Comprar y vender usan la misma cuenta (C7). Stitch tiene "Vender" en el menú de computadora. | Provisional | |
| V4 | **Fotos solo desde la cámara**, de 3 a 8; la primera es la portada. Precio de Bs 20 a Bs 500. Si no es nuevo, hay que contar un defecto. No se permiten teléfonos, enlaces ni correos. | Son las mismas reglas que ya tenían el servidor y las pantallas web antiguas ("Fotos reales"). | Provisional | |
| V5 | El vendedor **escribe el código del comprador** en la venta y recibe su pago en ese momento. | Es la otra mitad de C2. | Provisional | |
| V6 | **No puedes comprar tu propio anuncio.** Lo ves como lo ven los compradores, sin botón de compra. | Evita ventas falsas. | Provisional | |
| V7 | La verificación de V1 (Carnet, selfie, cuenta bancaria) **todavía no se pide** antes de publicar. | Se hará cuando haya base de datos real; hoy la cuenta de prueba ya está verificada. | Pendiente | |

## Equipo (panel de administración)

| # | Qué se decidió | Por qué | Quién | Tu respuesta |
| --- | --- | --- | --- | --- |
| E1 | El panel es **solo web**, dentro de la misma app que el sitio. Entran los tres del equipo, **cada uno con su cuenta** (nunca compartida, creada a mano), con contraseña + **código de app autenticadora**. | Hoy el panel no pide inicio de sesión. El NCSC recomienda segundo factor, solo administradores autorizados y registrar todo ([fuente](investigacion-marketplaces.md#5-panel-de-administración-qué-debe-tener-y-quién-entra)). | Provisional | |
| E2 | El panel tiene: resumen diario, verificación de identidad, revisión de anuncios, pedidos y pagos QR, reclamos, **apelaciones por separado**, y un registro de cada acción que no se puede borrar. Plazos visibles: 72 h para el vendedor, 72 h para apelar. | Junta Stitch (10.1 a 10.4) con lo que falta en el servidor. No encontramos fuentes públicas de los paneles de otros marketplaces. | Provisional | |
| E3 | **Una sola apelación** por reclamo, dentro de **72 h** después de la decisión; el dinero sigue retenido hasta entonces. **La decide otra persona del equipo**, nunca quien tomó la primera decisión; el panel lo hace cumplir. | eBay permite apelar y decide al final; revisión de "cuatro ojos" ([fuentes](investigacion-marketplaces.md#4-reclamos-respuesta-del-vendedor-y-apelaciones)). Ninguna fuente fija las 72 h: así todos los plazos de Tuti son iguales. | Provisional | |
| E4 | Cuando el equipo **divide** el dinero de un reclamo (parte al comprador, parte al vendedor), **Tuti no cobra comisión**. Si decide pagar al vendedor, se cobra como una venta normal. | Una división significa que la venta salió mal; cobrar por ella se siente injusto. No se buscó cómo lo hacen otros. | Provisional | |
| E5 | En la red de prueba, el dinero de una decisión del equipo **se mueve recién cuando pasan los 72 h** sin apelación (o al decidir la apelación). El programa de Solana hace cumplir E3 y C6 por sí mismo: nadie, ni el equipo, puede saltarlos. Mientras el panel no tenga inicio de sesión (E1), el servidor firma las decisiones como "miembro 1". | Así el dinero no se mueve dos veces si alguien apela. | Provisional | |

## Aspecto

| # | Qué se decidió | Por qué | Quién | Tu respuesta |
| --- | --- | --- | --- | --- |
| A1 | Se escribe **Tuti**. | | Tú | |
| A2 | **Ilustraciones**: tus dibujos de Stitch tal cual, con animaciones simples (aparecer, rebotar, confeti). | Elegiste "tu arte de Stitch, tal cual". | Tú | |
| A3 | Solo hay **7 dibujos** disponibles. Los otros 12 de la guía de ilustración no se pudieron sacar de Stitch, así que se trabaja con esos 7. | Los 12 están guardados en Stitch como enlaces a los que no podemos llegar. | Provisional | |
| A4 | **Logo**: el de Stitch (cuadro rojo con escudo, letras "TUTI" como en Stitch, lema y bandera). La llama solo aparece donde tus dibujos la tienen. | Stitch usa ese logo en todas las pantallas. | Provisional | |
| A5 | **Íconos**: Material Symbols (los de Stitch) en todo el producto. | Coinciden con Stitch y son de uso libre. | Provisional | |
| A6 | Fondo **escalonado andino** y botones con **degradado muy suave**. | | Tú | |
| A7 | Lo **consistente** va antes que lo pulido: mismos colores, textos, íconos y estilo en la app, el sitio y el panel. | Tu pedido. | Tú | |
| A8 | El ícono de la app Android ahora es el cuadro rojo con escudo del logo de Stitch. | Antes era el ícono de fábrica. | Provisional | |
| A9 | Las pantallas web antiguas dicen **"Mi billetera"**. Al pasarlas a la app nueva se llamará **"Mi dinero"**. | "Billetera" puede hacer pensar en billeteras digitales; el usuario no debe sospechar cómo funciona por dentro. La app nueva ya revisa en sus pruebas que no aparezcan palabras como cripto, Solana o token. | Provisional | |
| A10 | **Página de presentación** (`/conoce/`): habla a quien compra y a quien vende con la promesa "Compra y vende en Bolivia. Los dos, seguros." Usa tus dibujos de Stitch. No muestra la comisión ni un contacto todavía. | Tu pedido del 12 de diciembre; la comisión espera al modelo de negocio. | Provisional | |
| A11 | En la página, **Abrir Tuti** lleva al sitio web. Android dice "pronto", sin insignias de tiendas. | No prometer lo que todavía no existe. | Provisional | |
| A12 | **Motivos bolivianos** tejidos por script (franja de aguayo, río en zigzag, estrella ch'aska, florcita t'ikita, llama) para acompañar tus dibujos en todo el producto. Muestra: `motivos-bolivianos-v1.png` en los archivos del proyecto. | Pediste algo más boliviano. Salen de tejidos reales de Tarabuco y Kalamarka. El cóndor tejido no quedó bien y se dejó fuera. | Provisional | |
| A13 | En computadora, la **barra superior** muestra solo lo que ya existe: Descubrir, Pedidos y el ícono de cuenta (lleva a Ajustes). Inicio, Catálogo, Vender, Chat y Notificaciones se suman cuando sus pantallas estén listas. | No mostrar botones que no llevan a nada. | Provisional | |

## Configuración técnica

| # | Qué se decidió | Por qué | Quién | Tu respuesta |
| --- | --- | --- | --- | --- |
| T1 | **Un solo código** para el sitio web y la app Android. Las pantallas web antiguas se retiran a medida que pasan a la app nueva. | Menos trabajo y todo se ve igual. | Provisional | |
| T2 | **Primero datos de prueba**: sin base de datos, sin SMS y sin Play Store todavía. | | Tú | |
| T3 | **Vista previa gratis en Render**: se apaga después de 15 min sin uso (tarda ~1 min en despertar) y los datos vuelven a los de prueba. | No cuesta nada; sirve para revisar, no para usuarios reales. | Tú | |
| T4 | El **APK de Android** se instala a mano. Está firmado con una clave de prueba; para Play Store hará falta otra. Nombre interno: `bo.tuti.app`. | Basta para que el equipo lo pruebe. | Provisional | |
| T5 | El **Pago protegido sigue simulado**. Para mover dinero real hace falta un abogado y un socio con licencia en Bolivia. No se contacta a nadie sin ti. | La ley boliviana pide licencia para custodiar dinero o cripto de terceros (ver la investigación de pagos). | Provisional | |
| T6 | Los cambios antiguos del repositorio que mencionan herramientas de IA **no se reescriben** sin tu sí. Los nuevos ya no las mencionan. | Reescribir el historial no se puede deshacer. | Pendiente | |
| T7 | El **Pago protegido ya tiene su programa real en Solana** (`chain/escrow/`), pero **solo en la red de prueba**. La vista previa sigue simulada. Pasar a dinero real es otra decisión, que espera al abogado (T5) y a una revisión de seguridad externa. | Así se prueba todo sin riesgo y sin permiso legal todavía. | Provisional | |
| T8 | **Moneda en la red**: en pruebas se usa una moneda de prueba con centavos, que representa bolivianos. Cuál usar con dinero real (por ejemplo un dólar digital) se decide con el socio y el abogado. Los usuarios solo ven Bs siempre. | Ninguna fuente confirmó un socio boliviano que trabaje en Solana (investigación de pagos). | Pendiente | |
| T9 | **Las llaves de cada persona las guarda el servidor** (nadie ve una billetera). En la red de prueba están en un archivo del servidor que nunca se sube. Con dinero real hará falta una bóveda de llaves, que puede costar. | Es la forma de que nadie sepa que hay cripto. | Provisional | |
| T10 | La **prueba en devnet** (red de prueba pública) se corre a mano en GitHub. Necesita una llave de prueba con SOL de prueba gratis, guardada como secreto de GitHub (`DEVNET_KEYPAIR`), porque devnet ya no los regala automáticamente. Es SOL sin valor, pero alguien del equipo tiene que pedirlo y guardarlo. | Sin secretos en el repositorio. | Pendiente | |
| T11 | En modo de prueba **no se envían SMS**: cualquier código de 6 dígitos sirve para entrar, y la app lo dice en pantalla. | Los SMS reales cuestan y llegan con la base de datos real (ver T2). | Provisional | |
| T12 | En el enlace de vista previa, **`/` abre la app nueva**; las pantallas web anteriores quedan en **`/web`** solo para lo que la app aún no tiene (vender, chat, reclamos, panel del equipo); la presentación sigue en `/conoce`; los enlaces viejos a `/app` llevan a `/`. | Un solo enlace y un solo aspecto (T1). | Provisional | |
| T13 | En modo de prueba las **fotos quedan solo en el teléfono** y se borran al recargar. El servidor todavía no guarda fotos. | Guardar fotos necesita un almacenamiento (puede costar); llega con la base de datos real. | Pendiente | |
| T14 | Los datos de prueba tienen una **venta de ejemplo** (#TT-1045, teclado, código 3157) para probar cómo el vendedor recibe su pago. | Sin ella no había ninguna venta en mano esperando el código. | Provisional | |

## Para más adelante (no entra en el lanzamiento)
- Envío del vendedor (Bs 15) y envío con empresas de transporte y mensajeros (por ejemplo Yango, pantalla 05.5). Ver C3.
- Puntos de entrega donde el vendedor deja el producto y el comprador lo recoge.
- Link de Tuti para TikTok Live (07.2). Decidido por ti.
- Destacar anuncio pagado (07.3): espera al modelo de negocio.
- App para iPhone.
