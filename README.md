# Tuti — Tu tiendita de confianza

Tuti es una app de compra y venta para Bolivia. Los productos se ven de dos formas:

- **Catálogo**: una lista con búsqueda y filtros, como Facebook Marketplace.
- **Descubrir**: un feed vertical donde deslizas hacia arriba para ver el siguiente producto, como TikTok. Tuti muestra solo fotos de productos; no aloja videos ni transmisiones en vivo.

Cada compra usa **Pago protegido**: el comprador paga con QR, el dinero queda retenido hasta que el comprador confirma que el producto es como se describió, y luego se le paga al vendedor. El equipo de Tuti interviene solo cuando el comprador o el vendedor presenta un reclamo. La retención funciona sobre la blockchain de Solana detrás del servidor de Tuti; los usuarios solo ven bolivianos (Bs) y nunca nada de cripto.

Plataformas: Android y navegador. iPhone más adelante.

## Ver Tuti en línea

El enlace de vista previa del equipo se explica en [`deploy/README.md`](deploy/README.md). Se actualiza solo después de cada cambio aprobado en `main`.

## Dónde está cada cosa

| Carpeta | Qué contiene | Estado hoy |
| --- | --- | --- |
| [`apps/mobile/`](apps/mobile/) | La app instalable (Expo) para Android y navegador | Sin empezar |
| [`services/api/`](services/api/) | El servidor: comisiones, pedidos, reclamos, billetera, chat, panel del equipo | Funciona, 11 pruebas pasan |
| [`chain/escrow/`](chain/escrow/) | El programa de Solana que retiene y libera el dinero | Sin empezar; hoy el servidor lo simula |
| [`packages/ui/`](packages/ui/) | Botones, tarjetas, ilustraciones y animaciones SVG compartidas | Sin empezar |
| [`data/seed/`](data/seed/) | Datos de prueba (usuarios, productos, pedidos) | Funciona |
| [`frontend/`](frontend/) | La primera versión web de las pantallas; queda como referencia hasta que la app la reemplace | Funciona, se quitará después |
| [`docs/`](docs/) | Páginas de producto, diseño, decisiones y la bitácora del equipo | Empezado |
| [`deploy/`](deploy/) | El paquete que publica el enlace de vista previa en Render | Listo, falta crear la cuenta |
| [`.github/`](.github/) | Plantillas de tareas y de pull requests, revisiones automáticas | Funciona |

Cada carpeta tiene su propio README que explica en palabras simples qué hace.

## Cómo trabajamos

Lee [`docs/como-trabajamos.md`](docs/como-trabajamos.md). En resumen: cada tarea es un Issue de GitHub, cada cambio pasa por una rama y un pull request revisado, y cada pieza terminada suma una línea en [`docs/BITACORA.md`](docs/BITACORA.md).

## Equipo

Julio Cesar (@JulioGB01), Pedro, Aaron (@papichulo369963, dueño del repo).

## Ejecutarlo en tu computadora

Guarda el código **fuera de Google Drive** (por ejemplo `C:\dev\tuti`), porque la sincronización de Drive y Git chocan sobre los mismos archivos.

### Servidor (Python 3.12)

```powershell
cd services\api
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

Correr sus pruebas:

```powershell
cd services\api
.\.venv\Scripts\python.exe -m pytest -v
```

### Pantallas web de referencia (Node.js LTS)

En Windows PowerShell 5.1 usa `npm.cmd`:

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Abre http://localhost:3000. El panel del equipo está en http://localhost:3000/admin.

## Nunca subas secretos

Este repo es público. Nunca subas contraseñas, llaves, archivos `.env` ni datos reales de usuarios. Copia `.env.example` a `.env` para tu configuración local; Git ignora `.env`. En cada pull request corre un escaneo automático de secretos.
