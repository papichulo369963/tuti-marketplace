# Tuti — Tu tiendita de confianza

App de compra y venta para Bolivia, con **Pago protegido**: el comprador paga con QR, el dinero queda retenido hasta que confirma que recibió lo que compró, y recién entonces se le paga al vendedor. Si hay un problema, cualquiera de los dos puede presentar un reclamo y el equipo de Tuti decide.

- **Catálogo**: lista de productos con búsqueda y filtros.
- **Descubrir**: desliza hacia arriba para ver el siguiente producto, uno por pantalla.
- **Plataformas**: Android y navegador.

## Carpetas

| Carpeta | Qué es |
| --- | --- |
| [`apps/mobile/`](apps/mobile/) | La app (Android y navegador) |
| [`services/api/`](services/api/) | El servidor: pedidos, pagos, reclamos, chat |
| [`chain/escrow/`](chain/escrow/) | La retención del dinero del Pago protegido |
| [`packages/ui/`](packages/ui/) | Colores, botones e ilustraciones compartidas |
| [`tools/`](tools/) | Herramientas del equipo, como el generador de ilustraciones |
| [`data/seed/`](data/seed/) | Datos ficticios para probar |
| [`frontend/`](frontend/) | Primera versión web de las pantallas, como referencia |
| [`deploy/`](deploy/) | Publica el enlace de vista previa en internet |
| [`docs/`](docs/) | Producto, diseño, decisiones y la [bitácora](docs/BITACORA.md) |

Cada carpeta tiene un README que explica qué hace.

## Ver Tuti en línea

El enlace de vista previa del equipo se actualiza solo después de cada cambio aprobado en `main`. Cómo funciona: [`deploy/README.md`](deploy/README.md).

## Probarlo en tu computadora

Guarda el código fuera de Google Drive, por ejemplo en `C:\dev\tuti`.

**Servidor** (Python 3.12):

```powershell
cd services\api
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

**Pantallas web** (Node.js LTS):

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Luego abre http://localhost:3000.

## Cómo colaborar

Mira el [tablero de tareas](docs/tablero.md) y lee [cómo trabajamos](docs/como-trabajamos.md): cada tarea es un Issue, cada cambio llega por un pull request y se anota en la bitácora.

## Seguridad

Este repositorio es público. No subas contraseñas, llaves, archivos `.env` ni datos reales de personas. La configuración local va en `.env` (copia `.env.example`), que Git ignora. Cada pull request pasa por un escaneo automático de secretos.
