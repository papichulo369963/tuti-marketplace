# Pagos con QR y lo que dice la ley

Investigación del 12 de diciembre de 2026. Es investigación, **no es consejo legal**. Las fuentes están al final; se abrieron ese día. Algunas son sitios de noticias, no textos oficiales (los oficiales son ASFI, BCB y el decreto).

## En corto

No se encontró ningún servicio en Bolivia, listo y con licencia, que reciba el pago QR del comprador en bolivianos y lo guarde solo en el Pago protegido de Tuti sobre Solana. Las piezas existen por separado (cobro con QR, bancos y empresas que venden dólares digitales), pero guardar y convertir dinero de otras personas parece una actividad que necesita licencia de ASFI, y a octubre de 2026 ninguna fintech tenía todavía licencia para operar.

**Recomendación:** el Pago protegido sigue simulado en la app. Antes de mover dinero real: respuesta escrita de un abogado fintech boliviano a cuatro preguntas, y conversación con dos socios de pago. Nadie es contactado sin Julio Cesar.

## Cómo se movería el dinero

Cada venta necesita cuatro pasos. Cada uno es un servicio distinto, y en cada uno entra una licencia o un acuerdo con un banco.

1. **El comprador paga con QR.** Tuti muestra un QR por el precio exacto en Bs. El dinero llega a una cuenta de Tuti o de un socio de pago.
2. **Los Bs pasan a un dólar digital** (por ejemplo USDT). Eso lo hace un banco o una empresa con licencia.
3. **El dólar digital queda guardado en Solana** hasta que el comprador confirma, o hasta que el equipo decide una apelación.
4. **El vendedor recibe Bs** en su banco, menos el 0,5%.

Los pasos 2 y 4 cuestan una diferencia de cambio y dependen del precio Bs/dólar, que pasó de 11,28 a 18,63 Bs por USDT entre marzo y mayo de 2025 (Internet Bolivia). Otra opción más simple: el dinero se queda en Bs con un socio con licencia y Solana solo **registra** cada venta y su liberación. Elegir entre las dos es una decisión de producto, después del abogado.

## Entrada de dinero: recibir pagos QR automáticamente

El QR es la opción correcta: los pagos QR pasaron de Bs 3.195 millones en 2021 a Bs 156.926 millones en 2024 (ASFI). La pregunta es cómo sabe la app, sin que una persona revise, que un comprador pagó un pedido.

| Opción | Qué le da a Tuti | Lo que se encontró | Pregunta abierta |
|---|---|---|---|
| Plataforma de pago (Libélula, Banipay) | QR por pedido y aviso de pago; Libélula lista QR interoperable, tarjetas y Tigo Money | Ambas en la lista de ASFI de fintechs en proceso de licencia (30 jun 2026). Sin precios publicados | Comisión, tiempo de pago al vendedor, si pueden guardar el dinero hasta liberar |
| OpenBCB (Banco Central) | QR gratis, estado en tiempo real, avisos automáticos | Presentado en oct 2025, para instituciones públicas y privadas | Si una empresa pequeña como Tuti puede usarlo |
| Cuenta bancaria propia con cobro QR | Cada banco ofrece cobro QR a empresas | Necesita empresa registrada y cuenta | Si el banco da avisos de pago automáticos; no se encontró documentación pública |

Las pasarelas de pago necesitan autorización de ASFI (BCB, 2022): Tuti debe usar una autorizada, no construir la suya.

## Bolivianos a dólar digital y de vuelta

USDT es el dólar digital que de verdad usan los bolivianos (volumen mensual cercano a US$68 millones en mayo de 2025, Internet Bolivia).

| Quién | Qué ofrece | Situación | Pregunta abierta |
|---|---|---|---|
| Banco BISA (CriptoBISA) | Comprar, vender, guardar y transferir USDT desde una cuenta, desde oct 2024 | Banco supervisado por ASFI | En qué red envía, costos, límites, si atiende a una empresa como Tuti |
| Banco Unión, Banco FIE, BCP | Se informa que venden USDT (stablecoin.com.bo, sitio de noticias) | Bancos supervisados | No se confirmó con los bancos |
| Banexcoin, BOLBIT, Mesa de Pagos y otros | Bs ↔ USDT; Mesa de Pagos tendría API para USDT y USDC | En la lista de ASFI; Banexcoin recibió el primer certificado de adecuación en feb 2026 | Costos, acceso por API, si operan en Solana |

Ninguna fuente dice cuál de ellos envía o recibe USDT en la red Solana. No se encontraron costos publicados.

## Lo que dice la ley hoy

Usar cripto es legal desde mediados de 2024, pero las empresas que cambian, transfieren o guardan cripto de otros necesitan licencia de ASFI como fintech, y ese proceso sigue en curso.

| Fecha | Norma o hecho | Qué dice |
|---|---|---|
| 21 oct 2026 | Informe de ASFI (Cripto Informe) | 36 fintechs en proceso, 23 con certificado de adecuación; ninguna con licencia para operar |
| 29 abr 2026 | ASFI Resolución 373/2026 (Metlabs) | Nueva prórroga; las fuentes no coinciden si fue al 30 de abril o al 30 de junio de 2026 |
| 28 nov 2025 | ASFI/1203/2025 (iProUP) | Plazo para la carta de intención movido del 31 dic 2025 al 30 abr 2026 |
| 3 jul 2025 | Reglamento fintech, Resolución ASFI 540/2025 (Ferrere) | Incluye activos virtuales y pagos; garantía de UFV 5.000 (unos Bs 14.000); periodo de prueba supervisado de hasta 12 meses, ampliable a 36 (El Deber) |
| 7 may 2025 | Decreto Supremo 5384 | Las fintech deben ser entidades financieras con licencia de ASFI. Servicios cripto nombrados: cambiar, transferir y custodiar para otros |
| 16 abr 2025 | UIF Resolución 019/2025 (Internet Bolivia) | Los negocios cripto con fines de lucro se registran en la Unidad de Investigaciones Financieras |
| 25 jun 2024 | BCB Resolución 082/2024 (Ferrere) | Levanta la prohibición de 2020; el boliviano sigue siendo la única moneda legal |

**Qué significa para Tuti.** Si Tuti guarda el dinero de los compradores y lo libera, eso se parece a "custodia" y "transferencia" del DS 5384, que necesitan licencia. Además, la Ley 393 castiga la intermediación financiera sin autorización con 5 a 10 años de cárcel (art. 486 y 491). Ninguna fuente responde si un Pago protegido de marketplace entra ahí: esa es la pregunta central para el abogado. Un experto citado por El Deber estima garantías de US$13.500 a más de US$80.000 para una licencia.

## Confirmado, dudoso y lo que solo un profesional confirma

**Confirmado por una fuente**
- Usar cripto es legal desde la Resolución BCB 082/2024; el boliviano es la única moneda legal y nadie está obligado a aceptar cripto.
- Cambiar, transferir y custodiar cripto para otros necesita licencia fintech de ASFI (DS 5384); las pasarelas de pago necesitan autorización de ASFI.
- Al 21 de octubre de 2026 ninguna fintech tenía licencia para operar.
- Libélula, Banipay, Banexcoin, BOLBIT y Mesa de Pagos están en la lista de ASFI (30 jun 2026).
- Banco BISA vende y guarda USDT para clientes; USDT es el dólar digital usado en Bolivia.
- El Banco Central ofrece herramientas QR gratis (OpenBCB) a instituciones.

**Dudoso o no encontrado**
- Costos de cualquier plataforma, banco o empresa.
- Si algún proveedor boliviano opera en Solana.
- Si OpenBCB o algún banco da avisos de pago automáticos a una empresa pequeña.
- El plazo exacto de licencia (30 abril o 30 junio 2026) y qué pasa con los nuevos.
- Lo que cambió después de octubre de 2026.

**Solo un abogado o un banco boliviano puede confirmar**
1. Si guardar el dinero del comprador hasta la entrega, en Bs o en dólar digital, es intermediación o custodia que necesita licencia.
2. Si Tuti puede operar legalmente usando un socio con licencia que guarda el dinero, para que Tuti nunca lo haga.
3. Qué tipo de empresa debe ser Tuti y cómo se paga impuesto por el 0,5%.
4. Si un banco abrirá cuenta a un marketplace que convierte a cripto.

## Siguientes pasos (todos esperan a Julio Cesar: implican contactar a terceros o gastar)

- [ ] Una consulta con un abogado fintech boliviano, con las cuatro preguntas por escrito.
- [ ] Preguntar a Libélula y Banipay: costos, documentación de la API, tiempo de pago, si pueden guardar el dinero hasta liberar.
- [ ] Preguntar a Banco BISA y a una empresa (Banexcoin o BOLBIT): si atienden a empresas, en qué red operan, cuánto cobran.
- [ ] Después del abogado, decidir: dólar digital guardado en Solana, o Bs guardados por un socio con Solana como registro.

Mientras tanto, la app se sigue construyendo con el Pago protegido simulado. La parte de pagos es una pieza que se puede cambiar, para conectar el socio real después.

## Fuentes

- [BCB: comunicado sobre pasarelas de pago (2022)](https://www.bcb.gob.bo/webdocs/11_comunicados/cp_pasarelas_pago.pdf)
- [ASFI: el uso del QR ha dinamizado los pagos](https://asfi.gob.bo/sites/default/files/2025-07/El%20uso%20del%20QR%20ha%20dinamizado%20el%20sistema%20de%20pagos%20en%20Bolivia.pdf)
- [ASFI: empresas en proceso de adecuación, 30 jun 2026](https://www.asfi.gob.bo/sites/default/files/2026-07/Empresas%20en%20Proceso%20de%20Adecuaci%C3%B3n%2030.06.2026.pdf)
- [Decreto Supremo 5384](https://asfi.gob.bo/images/MARCO_NORMATIVO/SERV_FINAN_/Decreto_Supremo_5384.pdf)
- [Ley 393, actividad financiera ilegal (ASFI)](https://asfi.gob.bo/images/ASFI/DOCS/SALA_DE_PRENSA/Alerta_sobre_actividad_financiera_ilegal/LEY_393_ACTIVIDAD_FINANCIERA__ILEGAL.pdf)
- [Ferrere: BCB 082/2024](https://ferrere.com/en/news/the-bcb-in-coordination-with-asfi-and-uif-updated-regulations-on-virtual-assets/)
- [Ferrere: reglamento fintech de ASFI](https://www.ferrere.com/es/novedades/asfi-aprueba-formalmente-el-reglamento-para-empresas-fintech/)
- [El Deber: ASFI regula 209 fintech](https://eldeber.com.bo/economia/asfi-regula-209-fintech-en-bolivia-alertan-que-norma-puede-frenar-inversiones_521885/)
- [iProUP: nueva prórroga](https://www.iproup.com/economia-digital/62521-regulacion-cripto-en-bolivia-nueva-prorroga-para-que-exchanges-se-inscriban.amp)
- [Metlabs: regulación en Bolivia](https://metlabs.io/regulacion-blockchain/bolivia/)
- [Cripto Informe: ¿es legal usar Binance en Bolivia? (2026)](https://criptoinforme.com/legal/es-legal-usar-binance-en-bolivia/)
- [Internet Bolivia: activos virtuales, un año después](https://internetbolivia.org/economia/activos-virtuales-en-bolivia-un-ano-despues/)
- [Mobile Time: lanzamiento de OpenBCB](https://mobiletime.la/noticias/20/10/2025/bolivia-lanza-openbcb/?swcfpc=1)
- [Cointelegraph: Banco BISA y USDT](https://cointelegraph.com/news/bolivia-banco-bisa-usdt-custody)
- [stablecoin.com.bo](https://stablecoin.com.bo/)
- [The Coin Republic: pasarelas de pago cripto en Bolivia](https://www.thecoinrepublic.com/es/2026/08/24/las-principales-pasarelas-de-pago-con-criptomonedas-en-bolivia-analisis-detallado/)
- [Libélula: ficha del módulo](https://marketplace.whmcs.com/product/7911-libelulabo)
- [Los Tiempos, 26 jul 2026: bancos y la norma del BCB](https://www.lostiempos.com/actualidad/economia/20260726/falta-dolares-banca-migra-criptomonedas-norma-del-bcb)
