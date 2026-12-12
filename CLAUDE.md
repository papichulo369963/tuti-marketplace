# Reglas para Claude en este repo

Léelas antes de cambiar cualquier cosa.

## El producto
- Tuti es el producto final, solo para Bolivia. Nunca lo llames "MVP", "prototipo" ni "demo" en código, docs o pantallas.
- Idioma de la app: español simple por defecto, con inglés como única otra opción, elegible en Ajustes.
- Idioma del repo: documentación en español simple; código, comentarios nuevos y nombres de archivos en inglés.
- Plataformas: solo Android y navegador. iPhone llega después; no construir para iPhone ahora.
- Pago: el comprador paga con QR bancario. Los usuarios solo ven montos en bolivianos (Bs).
- Comisión: 0,5% comprador + 0,5% vendedor hasta que el equipo diseñe el modelo de negocio.
- Los usuarios nunca ven cripto: ninguna pantalla, notificación ni mensaje de error usa palabras como cripto, blockchain, Solana, dirección de billetera, token, USDC, gas o transacción. Ven "Pago protegido", bolivianos y estados de pedido simples.
- El código de Solana vive solo en `chain/escrow/` y detrás de `services/api/app/domain/settlement.py`. La app nunca habla con Solana.
- Costos bajos: preferir planes gratuitos y servicios administrados; no agregar servicios pagados sin aprobación del equipo.

## Cómo trabajar
- Nunca inventar datos (precios, leyes, socios, reglas, cifras). Si algo no se sabe, preguntar a Julio Cesar y anotarlo como pregunta abierta. No preguntarle detalles técnicos de Solana: él no desarrolla en Solana.
- Piezas pequeñas: una tarea por rama, un pull request por tarea, archivos pequeños con una sola función.
- Cada carpeta tiene un README en español simple. Actualizarlo cuando cambie lo que hace la carpeta.
- En cada pull request explicar para alguien que no programa: qué cambió, por qué y cómo revisarlo.
- Al fusionar una pieza, agregar una línea en `docs/BITACORA.md`.
- Las decisiones grandes llevan una página corta en `docs/decisiones/`.
- Nunca subir secretos ni datos reales. La configuración va en `.env` (ignorado); documentar nuevas variables en `.env.example` con valores vacíos.
- Correr las pruebas del servidor (`cd services/api && python -m pytest`) antes de abrir un pull request que toque el servidor.

## Reglas visuales
- Ilustraciones y animaciones en SVG, livianas y consistentes. Nada de PNG pesados para arte nuevo.
- Seguir `docs/diseno/` cuando esté escrito; mientras tanto, seguir las pantallas existentes en `frontend/`.
