# Recorridos de Tuti

Este archivo reemplaza la pizarra de recorridos. Muestra, paso a paso, cómo usa Tuti cada persona. GitHub dibuja los diagramas solo.

Números como (04.2) apuntan a las pantallas de Stitch de Julio Cesar. Las decisiones marcadas "provisional" están en [revision-pendiente.md](revision-pendiente.md) para que él las confirme.

## La promesa

En Bolivia hay mucho fraude al comprar por internet. Tuti hace que **las dos partes se sientan seguras**:

- El **comprador** paga por adelantado sin miedo, porque el dinero queda guardado hasta que tiene el producto en la mano.
- El **vendedor** ve que el dinero ya está ahí, guardado para él, antes de entregar.

Esto se llama **Pago protegido**. El usuario solo ve bolivianos (Bs) y estados simples del pedido. Nunca ve ni oye cómo funciona por dentro.

## Quién usa Tuti

| Quién | Qué cuenta usa | Qué puede hacer |
|---|---|---|
| Comprador y vendedor | **La misma cuenta.** Cualquier persona puede comprar y vender con la misma app y el mismo acceso. | Comprar, vender, chatear, reclamar, apelar |
| Equipo de Tuti (3 personas) | Cuenta de equipo aparte, solo en la web | Revisar identidades y publicaciones, resolver reclamos y apelaciones |

Para vender por primera vez, más adelante la persona confirmará su identidad (carnet, selfie y cuenta bancaria; ver V7). Sigue siendo la misma cuenta.

## 1. Comprar: de abrir la app a tener el producto en la mano

```mermaid
flowchart LR
  A[1. Bienvenida<br/>Pago protegido] --> B[2. Entrar con el teléfono<br/>número y PIN]
  B --> C[3. Mirar productos<br/>Descubrir]
  C --> D[4. Producto y chat<br/>fotos, defectos, oferta]
  D --> E[5. Total<br/>entrega en mano, Bs 0<br/>+ 0,5% de comisión]
  E --> F[6. Pagar con QR del banco<br/>15 minutos]
  F --> G[7. Dinero guardado<br/>el comprador recibe<br/>un código de 4 cifras]
  G --> H[8. Encuentro<br/>en 5 días, revisa<br/>el producto]
  H --> I[9. Da el código<br/>= se libera el pago]
  I --> J((10. Producto<br/>en la mano))
```

| Paso | Qué pasa | Estado |
|---|---|---|
| 1. Bienvenida | Pago protegido, fotos reales, entrega simple (01.1 a 01.3) | Existe |
| 2. Entrar | Teléfono + PIN de 6 dígitos; el SMS llega después | Provisional (C4) |
| 3. Mirar | La app abre en Descubrir; Buscar está al lado (02.1 a 02.5) | Provisional (C1) |
| 4. Producto y chat | Fotos, defectos, confianza del vendedor, oferta en el chat (03.1 a 03.4) | Existe |
| 5. Total | Solo entrega en mano al lanzar (Bs 0) + 0,5% (04.1). El envío del vendedor queda para más adelante | Provisional (C3) |
| 6. Pagar | QR de cualquier banco, vence en 15 minutos (04.2). Hoy hay un botón de prueba en lugar del banco real | Provisional (C5) |
| 7. Dinero guardado | "Pago recibido". El comprador recibe un código de 4 cifras; se bloquea tras 3 intentos fallidos (04.3) | Provisional (C2) |
| 8. Encuentro | El vendedor tiene 5 días para entregar; si no, el comprador cancela y recibe todo su dinero (05.2) | Provisional (C6) |
| 9. Da el código | El comprador revisa el producto y recién da el código. Al ingresarlo, el pago se libera en el acto, sin esperar 48 h (05.3) | Provisional (C2) |
| 10. Producto en la mano | El vendedor cobra en su banco; el comprador califica (05.4) | Existe |

## 2. Vender: de la primera publicación al dinero en el banco

Empieza con los pasos 1 y 2 de compra: es la misma cuenta.

```mermaid
flowchart LR
  A[A. Confirmar identidad<br/>carnet, selfie,<br/>cuenta bancaria] --> B[B. Publicar<br/>3 a 8 fotos, precio,<br/>estado]
  B --> C[C. Venta y chat<br/>el dinero aparece<br/>como Retenido]
  C --> D[D. Encuentro<br/>valida el código<br/>del comprador]
  D --> E((E. Cobrado<br/>en su banco))
```

| Paso | Qué pasa | Estado |
|---|---|---|
| A. Confirmar identidad | Carnet (CI), selfie y cuenta en Bs, antes de la primera venta (09.3) | **Falta** (V7) |
| B. Publicar | 3 a 8 fotos, precio, estado, acepta ofertas (07.1) | Existe |
| C. Venta | Ofertas en el chat; el comprador paga; el vendedor ve el dinero como "Retenido" (08.1) | Existe |
| D. Encuentro | Mismo momento que el paso 8 de compra: ingresa el código del comprador. 5 días para entregar (08.2) | Provisional (C6) |
| E. Cobrado | Transferencia automática a su banco al ingresar el código (08.3) | El dinero se libera; **falta** la transferencia al banco |

## 3. Reclamo: donde se encuentran comprador, vendedor y equipo

Si en el encuentro el producto no es lo que se prometió, el comprador **no da el código** y abre un reclamo. El dinero sigue guardado todo el tiempo.

```mermaid
flowchart LR
  A[Comprador abre reclamo<br/>motivo + fotos] --> B{Vendedor responde<br/>en 72 h?}
  B -- No --> R((Reembolso<br/>al comprador))
  B -- Sí, y no se ponen<br/>de acuerdo --> C[Equipo decide<br/>devolver, parte<br/>o liberar]
  C --> D{Alguien apela<br/>en 72 h?}
  D -- No --> M((El dinero se mueve))
  D -- Sí, una sola vez --> E[Otra persona del equipo<br/>decide la apelación]
  E --> M
```

| Paso | Regla | Estado |
|---|---|---|
| Reclamo | Desde el encuentro: motivo + fotos (06.1) | Existe |
| Respuesta del vendedor | 72 h para responder con pruebas. Sin respuesta = reembolso. Falta la pantalla en Stitch | Provisional (V2) |
| Decisión del equipo | Devolver, devolver una parte o liberar (10.3) | Existe |
| Apelación | Una por reclamo, en 72 h, dinero guardado (06.2) | Provisional (E3) |
| Decisión final | La toma **otra persona del equipo**, no la que decidió primero. El panel lo obliga | Provisional (E3) |

## 4. Panel del equipo (solo web)

```mermaid
flowchart LR
  A[1. Entrar<br/>cuenta propia,<br/>contraseña + código<br/>del autenticador] --> B[2. Resumen del día<br/>dinero guardado,<br/>reclamos, revisiones]
  B --> C[3. Revisar identidades]
  C --> D[4. Revisar publicaciones]
  D --> E[5. Pedidos y pagos QR]
  E --> F[6. Decidir un reclamo]
  F --> G[7. Decidir una apelación<br/>otra persona]
  G --> H[8. El dinero se mueve<br/>todo queda en un<br/>registro que no se borra]
```

| Paso | Qué hace | Estado |
|---|---|---|
| 1. Entrar | Cada uno de los 3 tiene su cuenta, creada a mano, con contraseña + código del autenticador | **Falta**: el código del autenticador (E1). La contraseña ya existe |
| 2. Resumen | Dinero guardado, reclamos abiertos, revisiones pendientes (10.1) | Existe |
| 3. Identidades | Aprobar o rechazar carnet + selfie (10.1) | **Falta**: llega con la verificación (V7) |
| 4. Publicaciones | Revisar productos publicados y los reportados (10.4) | Existe |
| 5. Pedidos y pagos QR | Lista de pedidos (10.2); cruzar los pagos con el banco | Lista: existe. **Falta** el cruce con el banco |
| 6. Reclamo | Ver pruebas de ambos; decidir (10.3) | Existe |
| 7. Apelación | Paso separado, decidido por otra persona | Existe (E3) |
| 8. Dinero | Comprador, vendedor o reparto; ambos reciben aviso; registro que no se borra | Existe (E2) |

## Para más adelante (no en el lanzamiento)

Estas son promesas para el futuro, por ejemplo: "ahora tu compra es más segura que nunca, con transporte integrado".

- Envío del vendedor (Bs 15) y transporte (Yango, couriers) (05.5)
- Puntos de entrega: el vendedor deja el producto y el comprador lo recoge
- Enlace a TikTok Live (07.2)
- Publicaciones destacadas pagadas (07.3)
- App para iPhone

## Palabras que el usuario nunca ve

Revisado en este archivo y en la lista de revisión. En pantallas, textos y avisos al usuario **no** aparecen: cripto, blockchain, Solana, billetera digital o dirección, token, USDT, USDC, gas, transacción. Se usa: **Pago protegido**, **Bs**, **Retenido**, **Pago liberado**, **Reembolso**.
