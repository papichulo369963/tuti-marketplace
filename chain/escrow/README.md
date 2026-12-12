# Programa de custodia (chain/escrow)

Este programa guarda el dinero de cada pedido hasta que el comprador tiene el producto en la mano. Corre en Solana, pero **ningún usuario lo ve**: no hay billeteras, palabras cripto ni comisiones de red en la app. Solo el servidor de Tuti habla con él.

> **No es para dinero real todavía.** Solo corre en la red de prueba de Solana (devnet) o en una copia local. Pasar a dinero real es otra decisión, que espera la respuesta de un abogado: en Bolivia, guardar o mover cripto por cuenta de otros puede necesitar licencia de ASFI (ver `docs/decisiones/0003-custodia-detras-del-servidor.md`). Que este programa funcione **no** es un permiso legal.

## Cómo funciona, en simple

Piensa en una caja fuerte por cada pedido. La caja tiene reglas escritas que nadie puede saltarse, ni siquiera el equipo de Tuti.

1. **El comprador paga.** El servidor pone el dinero en la caja del pedido: precio + comisión del comprador (0,5 %).
2. **El vendedor entrega.** Tiene 5 días (el plazo y la comisión son ajustes que el equipo puede cambiar; los pedidos ya abiertos mantienen los suyos).
3. **El comprador confirma** (da el código de entrega). La caja paga al vendedor el precio menos su comisión (0,5 %), y las dos comisiones van a Tuti.
4. Si algo sale mal:
   - **El vendedor cancela** → el comprador recibe todo de vuelta.
   - **Pasaron los 5 días y no hubo entrega** → el comprador cancela y recibe todo de vuelta.
   - **El comprador abre un reclamo** → la caja se congela. Nadie puede sacar el dinero hasta que alguien del equipo decida: devolver todo, pagar al vendedor, o dividir.
   - **Apelación**: comprador o vendedor pueden apelar **una sola vez**, dentro de 3 días. La apelación la decide **otra persona del equipo**, nunca la misma que decidió primero. La caja lo exige.
   - Si nadie apela en 3 días, se paga lo que se decidió.
5. Cuando la caja paga, se cierra. El registro del pedido queda guardado para siempre.

Ejemplo con un producto de Bs 280: el comprador paga Bs 281,40; el vendedor recibe Bs 278,60; Tuti recibe Bs 2,80. Si hay devolución, el comprador recibe Bs 281,40. En una división decidida por el equipo, Tuti no cobra comisión.

## Quién puede hacer qué

| Paso | Quién lo pide | Lo que revisa el programa |
| --- | --- | --- |
| Poner el dinero | El servidor de Tuti | Que sea el servidor registrado y la moneda registrada |
| Confirmar y pagar al vendedor | El comprador | Que sea el comprador de ese pedido y que no haya reclamo |
| Cancelar (vendedor) | El vendedor | Que sea el vendedor de ese pedido |
| Cancelar por demora | El comprador | Que hayan pasado los 5 días |
| Abrir reclamo | El comprador | Que el dinero siga retenido |
| Decidir reclamo | Alguien del equipo (máx. 3) | Que esté en la lista del equipo |
| Apelar | Comprador o vendedor | Una sola vez, dentro de 3 días |
| Decidir apelación | Otra persona del equipo | Que no sea quien decidió primero |
| Pagar lo decidido | Cualquiera (el servidor) | Que ya cerró el plazo de apelación |

"El comprador" y "el vendedor" aquí son llaves que el servidor guarda por ellos (billeteras custodiadas). Ellos nunca las ven.

## Revisiones de seguridad que hace el programa

- **Quién firma**: cada paso exige la firma de la persona correcta (comprador, vendedor, equipo o servidor).
- **Dueño de cada cuenta**: el dinero solo puede ir a la cuenta del comprador, del vendedor o de Tuti registradas en el pedido. Una prueba intenta mandar el dinero del vendedor a otra cuenta y el programa lo rechaza.
- **Una caja por pedido**: la caja y su dirección salen del número de pedido (PDA), así que no se puede abrir dos veces ni mezclar pedidos.
- **No se paga dos veces**: después de pagar, el pedido queda cerrado y cualquier otro intento falla.
- **Las cuentas cuadran**: lo que sale de la caja suma exactamente lo que entró.
- **Sin desbordes de números**: las sumas se revisan y el programa se compila con esa revisión activada.
- **Comisión con tope**: la comisión no puede pasar de 5 % por lado, para evitar errores al escribirla.
- **Una sola moneda**: la que se registró al empezar.

## Qué guía oficial sigue

| Parte | Guía |
| --- | --- |
| Versiones de herramientas: Anchor 1.1.2 con Solana CLI 3.1.10 | [Instalación, solana.com](https://solana.com/docs/intro/installation/dependencies) |
| Programa escrito con Anchor; pruebas con LiteSVM (lo que trae Anchor 1.0 por defecto) | [Novedades de Anchor 1.0](https://www.anchor-lang.com/docs/updates/release-notes/1-0-0) |
| Reglas de cada cuenta (`has_one`, `seeds`, `token::mint`, `address`) | [Restricciones de cuentas, Anchor](https://www.anchor-lang.com/docs/account-constraints) |
| Caja por pedido con direcciones derivadas (PDA) | [PDA, solana.com](https://solana.com/docs/core/pda) |
| Revisiones de firma, de dueño y de PDA compartida | [Curso de seguridad, solana.com](https://solana.com/developers/courses/program-security): [firmas](https://solana.com/developers/courses/program-security/signer-auth), [dueños](https://solana.com/developers/courses/program-security/owner-checks), [PDA compartida](https://solana.com/developers/courses/program-security/pda-sharing) |

Los cursos de Waylearn que compartió Julio ([fundamentos](https://waylearn.gitbook.io/solana-engineering-track-foundations), [avanzado](https://waylearn.gitbook.io/solana-engineering-track-advanced)) enseñan lo mismo (cuentas, PDA, Anchor, devnet). Su página no dice versiones, así que las versiones vienen de solana.com.

## Qué está probado y qué no (12-12-2026)

**Probado:**
- 15 pruebas automáticas con el programa compilado de verdad, en una copia de Solana dentro de la computadora (LiteSVM): pago y confirmación, cancelaciones, reclamo, decisión, apelación, plazos, permisos, intentos de robo y redondeo de la comisión (igual que el servidor). Corren en GitHub en cada cambio ("Programa de custodia (Solana)").

**Todavía no probado:**
- Que el servidor de Tuti use este programa (próximo paso).
- Que funcione en devnet, la red de prueba pública. El espacio donde se construyó no puede conectarse a devnet; se intentará desde GitHub.
- Revisión de seguridad por una persona externa (auditoría). Es obligatoria antes de usar dinero real.
- Qué moneda usar con dinero real. En las pruebas se usa una moneda de prueba con 2 decimales, como centavos de boliviano.

## Qué existe antes del hackathon de enero

Para que lo agregado durante el evento (22 al 25 de enero de 2027) se pueda mostrar aparte, esto es lo que ya existe al 12-12-2026:
- El programa con los pasos de arriba y sus 15 pruebas.
- La revisión automática en GitHub.

Lo que se agregue después se anotará en `docs/BITACORA.md` con su fecha.

## Cómo probarlo (para quien programa)

Necesitas Rust, [Solana CLI 3.1.10 y Anchor 1.1.2](https://solana.com/docs/intro/installation/dependencies).

```bash
cd chain/escrow
anchor build --ignore-keys   # compila el programa
cargo test                   # corre las 15 pruebas
```

Las llaves de prueba se crean al momento y nunca se guardan en el repositorio.

## Archivos

| Archivo | Qué es |
| --- | --- |
| `programs/tuti_escrow/src/lib.rs` | Lista de pasos del programa |
| `programs/tuti_escrow/src/state.rs` | Qué se guarda de cada pedido y de la configuración |
| `programs/tuti_escrow/src/instructions/` | Un archivo por grupo de pasos: configuración, abrir, reclamo, pagar |
| `programs/tuti_escrow/tests/` | Las pruebas |
| `idl/tuti_escrow.json` | Descripción del programa que usa el servidor para hablarle |
