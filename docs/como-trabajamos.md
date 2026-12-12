# Cómo trabajamos

Reglas del equipo para que el código se mantenga ordenado y nadie pise el trabajo de otro.

## 1. Cada tarea es un Issue de GitHub
- Ábrelo en **Issues → New issue → Tarea**. Llena qué, por qué y "terminado cuando".
- Cada issue tiene un solo responsable.
- Las columnas **Por hacer, En progreso, En revisión, Hecho** se leen con etiquetas e hitos. Cómo leer el tablero: [`tablero.md`](tablero.md).

## 2. Nadie edita `main` directamente
1. Crea una rama para la tarea (por ejemplo `feat/feed-scroll` o `fix/checkout-total`).
2. Trabaja ahí, en piezas pequeñas: archivos cortos con una sola función.
3. Abre un pull request. La plantilla pregunta qué cambió, por qué y cómo revisarlo, en palabras que entienda alguien que no programa.
4. Las revisiones automáticas deben pasar (pruebas del servidor, build web, escaneo de secretos). Si tocas el servidor, corre antes `cd services/api && python -m pytest`.
5. Se fusiona.

## 3. La bitácora y las decisiones
- Cuando se fusiona un pull request, agrega una línea arriba en [`BITACORA.md`](BITACORA.md): fecha, quién, qué cambió, enlace.
- Las decisiones grandes llevan una página corta en [`decisiones/`](decisiones/).

## 4. Reglas del producto
- Tuti es solo para Bolivia. Plataformas: Android y navegador; iPhone más adelante.
- La app está en español simple por defecto, con inglés como opción en Ajustes.
- La documentación va en español simple; el código, los comentarios y los nombres de archivos, en inglés.
- El comprador paga con QR bancario y el usuario solo ve montos en bolivianos (Bs).
- Comisión: 0,5% comprador + 0,5% vendedor, hasta definir el modelo de negocio.
- Ninguna pantalla, notificación ni mensaje de error usa palabras como cripto, blockchain, Solana, billetera digital, token, USDC, gas o transacción. El usuario ve "Pago protegido", bolivianos y estados de pedido simples.
- La parte de Solana vive solo en `chain/escrow/` y detrás de `services/api/app/domain/settlement.py`. La app nunca habla con Solana.
- Costos bajos: planes gratuitos primero; ningún servicio pagado sin acuerdo del equipo.
- Ilustraciones y animaciones en SVG livianos, siguiendo [`diseno/`](diseno/).
- Cada carpeta tiene un README en español simple; actualízalo si cambia lo que hace la carpeta.

## Repo público
Cualquiera puede leer este repo. Nunca subas contraseñas, llaves, archivos `.env` ni datos reales de usuarios. La configuración va en `.env` (ignorado) y cada variable nueva se documenta vacía en `.env.example`.
