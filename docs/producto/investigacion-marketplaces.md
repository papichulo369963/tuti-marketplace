# Cómo resuelven otros marketplaces lo que Tuti tiene pendiente

Investigación del 12 de diciembre de 2026. Para cada pregunta abierta: qué hacen marketplaces con pago protegido (Mercado Libre / Mercado Pago, Wallapop, Vinted, Shopee, OLX, eBay, Facebook Marketplace), qué decidimos para Tuti y de dónde sale.

**Todas las decisiones son provisionales.** Se tomaron en nombre de Julio Cesar para no frenar el trabajo y él puede cambiarlas en su revisión detallada. Están también en [revision-pendiente.md](revision-pendiente.md) (C1, C2, C3, C6, V2, E1, E2, E3).

Cuando no encontramos una fuente, lo decimos. Las páginas de ayuda cambian: los enlaces se revisaron el 12 de diciembre de 2026.

---

## 1. Cómo se confirma la entrega: ¿código o botón? ¿Cuántos dígitos?

**Qué hacen otros**
- Con envío, la confirmación es un botón del comprador, con un plazo corto; si no hace nada, el pedido se cierra solo y el vendedor cobra.
  - Vinted: el comprador tiene 2 días para tocar "Todo bien" o "Tengo un problema"; si no hace nada, el pedido se completa solo y el vendedor cobra. ([Vinted, ayuda 1522](https://www.vinted.com/help/1522))
  - Wallapop: el dinero queda protegido hasta que el comprador confirma que el producto está bien. ([Wallapop Envíos](https://es.wallapop.com/envios-wallapop)) El plazo de 48 h para reclamar desde la entrega lo cita una guía externa, no la ayuda de Wallapop. ([mundobytes](https://mundobytes.com/como-reclamar-en-wallapop/))
  - Shopee: el pago se libera solo al vendedor cuando termina el plazo de la "Garantia Shopee". ([Blog de Shopee](https://shopee.com.br/blog/o-que-e-a-garantia-shopee/))
- En la entrega en mano, el pago se hace después de revisar el producto, y después no hay reclamo.
  - Wallapop: el comprador muestra un QR en el encuentro (vence en 5 minutos). Recomienda revisar el producto antes de pagar, porque después Wallapop no puede mediar ni hay reclamo. ([Wallapop, ayuda](https://ayuda.wallapop.com/hc/en-us/articles/4405734639121))
- Los códigos que el cliente le da al repartidor suelen tener 4 dígitos.
  - Uber Direct: el repartidor pide e ingresa un PIN de 4 dígitos que el cliente recibe por SMS. ([Uber, documentación](https://developer.uber.com/docs/deliveries/guides/pincode))
  - Amazon usa un código de 6 dígitos, con 3 intentos. ([Amazon Flex](https://flex.amazon.com/blog/making-secure-deliveries-efficient-with-one-time-password-updates/), [Which?](https://www.which.co.uk/news/article/amazon-one-time-passwords-customers-report-item-thefts-and-parcels-being-switched-ait1r3T6wfnz))
- Riesgo conocido: clientes de Amazon dieron el código antes de revisar el paquete y lo perdieron (el repartidor se fue con él, o el contenido era otro). Amazon negó reembolsos porque el código ya se había dado. ([Which?](https://www.which.co.uk/news/article/amazon-one-time-passwords-customers-report-item-thefts-and-parcels-being-switched-ait1r3T6wfnz))

**Decisión provisional para Tuti**
- Entrega en mano: el código **es** la confirmación. El comprador revisa el producto, da el código, el vendedor lo ingresa y el pago se libera en ese momento. Sin un segundo paso "Liberar pago" ni otras 48 h.
- Antes de mostrar el código, la app le pide al comprador revisar el producto ("Revisa antes de dar el código: después el pago se libera").
- El código tiene **4 dígitos**, como el diseño de Stitch, y se bloquea después de **3 intentos** fallidos (como Amazon). El servidor hoy usa 6 dígitos: hay que cambiarlo.

## 2. "Envío del vendedor" (Bs 15) sin empresa de transporte conectada

**Qué hacen otros**
- La protección con envío depende del seguimiento del paquete: el pedido se cierra solo cuando el seguimiento dice "entregado" (Vinted, Shopee, arriba).
- eBay solo protege al vendedor si el seguimiento es de una empresa conectada con eBay y muestra fecha de envío, fecha de entrega y dirección. ([eBay, ayuda 4116](https://www.ebay.com/help/selling/managing-returns-refunds/help-buyer-item-didn%E2%80%99t-receive?id=4116))
- Vinted cancela el pedido y devuelve el dinero si el vendedor no confirma el envío en 5 días hábiles. ([Vinted, ayuda 665](https://www.vinted.com/help/665))

**Decisión provisional para Tuti**
- **En el lanzamiento, solo entrega en mano.** Sin empresa de transporte conectada no hay seguimiento que diga cuándo llegó el paquete. Entonces no hay momento claro para liberar el pago, y cada reclamo sería la palabra de uno contra la del otro.
- "Envío del vendedor" pasa a "Para más adelante", junto con Yango y los mensajeros.
- No encontramos fuentes sobre cómo se envían hoy los paquetes entre ciudades en Bolivia (por ejemplo, encomiendas en bus). Si Julio quiere envío en el lanzamiento, eso hay que investigarlo primero.

## 3. Qué pasa si el vendedor no aparece

**Qué hacen otros**
- Vinted: 5 días hábiles para enviar; si no, cancela y devuelve el dinero ([ayuda 665](https://www.vinted.com/help/665)).
- Shopee: si el vendedor no envía dentro del plazo, el dinero vuelve solo al comprador ([Blog de Shopee](https://shopee.com.br/blog/o-que-e-a-garantia-shopee/)).

**Decisión provisional para Tuti**
- El vendedor tiene **5 días** desde el pago para entregar en mano. Si no se entrega, el comprador puede cancelar y recibe todo su dinero de vuelta, sin pasar por el equipo.
- No encontramos una fuente para el plazo exacto de una entrega en mano. Los 5 días se toman de Vinted.

## 4. Reclamos, respuesta del vendedor y apelaciones

**Qué hacen otros**
- Respuesta del vendedor: Mercado Libre pide responder en 72 h para evitar la mediación ([Mercado Libre, ayuda 21149](https://global-selling.mercadolibre.com/help/21149)). La guía externa sobre Wallapop también cita 72 h ([mundobytes](https://mundobytes.com/como-reclamar-en-wallapop/)). En eBay son 3 días hábiles ([eBay, ayuda 4210](https://www.ebay.com/help/buying/resolving-issues-sellers/ebay-money-back-guarantee?id=4210)).
- La plataforma interviene solo si no hay acuerdo o si el vendedor no responde (Mercado Pago, [Compra protegida](https://www.mercadopago.com.mx/ayuda/buyer-protection-program_719)), o si el comprador lo pide después de esos 3 días (eBay).
- Apelación: eBay permite apelar dentro de los 30 días después de su decisión, y la decisión final es de eBay ([ayuda 4210](https://www.ebay.com/help/buying/resolving-issues-sellers/ebay-money-back-guarantee?id=4210)). Mercado Pago no dice en su página si se puede apelar.
- Revisión por otra persona ("cuatro ojos"): en sistemas de revisión de casos, una persona investiga y otra distinta aprueba ([Sumsub](https://docs.sumsub.com/docs/4-eyes-review)).

**Decisión provisional para Tuti**
- Cuándo hay reclamo: en la entrega en mano, si el producto no es lo que se anunció, el comprador **no da el código** y abre un reclamo con fotos. El dinero sigue retenido.
- El vendedor tiene **72 h** para responder con su versión y fotos (como Mercado Libre). Si no responde, se le devuelve el dinero al comprador.
- Si no se ponen de acuerdo, decide el equipo: devolver, pagar al vendedor o dividir.
- **Una sola apelación** por reclamo, de cualquiera de los dos, dentro de **72 h** después de la decisión. El dinero sigue retenido hasta que termina ese plazo. Ninguna fuente fija este plazo: lo elegimos para que todos los plazos de Tuti sean iguales y el dinero no quede retenido 30 días.
- **La apelación la decide otra persona del equipo**, nunca quien tomó la primera decisión. El panel no lo permite. Con un equipo de tres personas siempre hay alguien más.
- El panel guarda quién decidió qué, cuándo y por qué.

## 5. Panel de administración: qué debe tener y quién entra

**Qué hacen otros**
- El Centro Nacional de Ciberseguridad del Reino Unido (NCSC) recomienda proteger los paneles de administración con un segundo factor (MFA), dar a cada persona solo los permisos que necesita, que solo puedan entrar administradores autorizados, y registrar todo lo que hacen ([NCSC](https://ncsc.gov.uk/collection/secure-system-administration/protect-your-administration-interfaces)).
- No encontramos una lista pública de lo que tiene el panel interno de Mercado Libre, Vinted o Wallapop. El contenido de abajo sale de las funciones del recorrido de Tuti, no de copiar a otro.

**Decisión provisional para Tuti**
- Quién entra: los tres miembros del equipo, **cada uno con su propia cuenta** (nunca una cuenta compartida). Sin registro abierto: solo se crean cuentas a mano.
- Cómo entra: correo y contraseña **más un código de una app autenticadora** (segundo factor). Las cuentas de usuarios de la app no sirven para el panel.
- Qué tiene: resumen del día, revisión de identidad (carnet y selfie), revisión de anuncios, pedidos y pagos QR, reclamos, apelaciones (con la regla de otra persona), movimientos de dinero y un registro de cada acción que nadie puede borrar.

## 6. Primera pantalla al abrir la app

**Qué hacen otros**
- Facebook está probando una vista de video a pantalla completa que aparece apenas se abre la app, y se puede apagar para volver al feed de siempre ([TechCrunch, julio de 2026](https://techcrunch.com/2026/07/24/facebook-launches-a-dedicated-marketplace-app-for-sellers-adds-a-free-verification-system/)).
- No encontramos en la ayuda de TikTok una frase que diga que la app abre en "Para ti".

**Decisión provisional para Tuti**
- Abrir en **Descubrir** (deslizar en vertical), con Inicio como pestaña. En Ajustes se cambia la opción a "Iniciar en Inicio" para quien lo prefiera.

---

## Lo que no se pudo confirmar con fuentes
- Cómo se envían hoy paquetes entre ciudades en Bolivia y si alguna empresa da seguimiento.
- El contenido real de los paneles internos de otros marketplaces.
- Si Mercado Pago permite apelar sus decisiones.
- Un plazo de apelación pensado para entregas en mano.
