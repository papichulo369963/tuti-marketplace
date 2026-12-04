# TUTI — Tu tiendita de confianza

Marketplace local en Bolivia (lanzamiento en Santa Cruz de la Sierra) que combina el feed vertical **Descubrir** con un **Catálogo** filtrable de productos hasta Bs 500, regateo estructurado en el chat y **Pago protegido** por QR Simple con infraestructura de custodia automatizada invisible para el usuario.

## Arquitectura

- **`/data/processed/tuti_seed.json`**: Snapshot canónico de usuarios, catálogo (P1–P16 + anuncios de `@alex.rivera`), pedidos (`#TT-1042` a `#TT-1028`), hilos de chat/ofertas, reclamos y notificaciones.
- **`/backend` (Python 3.12 + FastAPI)**:
  - `app/domain/money.py`: Cálculo exacto de comisiones (`0,5%` comprador + `0,5%` vendedor sobre el precio del producto, `ROUND_HALF_UP`).
  - `app/domain/settlement.py`: Adaptador de custodia (`SimulatedSolanaEscrowAdapter`) completamente desacoplado e invisible en la interfaz.
  - `app/routers/`: Endpoints REST para auth OTP, catálogo/descubrir, chat y ofertas, checkout/QR webhook, pedidos/entrega, reclamos, billetera y panel interno `/admin`.
- **`/frontend` (Next.js App Router + TypeScript + Tailwind CSS)**:
  - Sistema visual **Andean Editorial Modern** (franja tricolor de 3 px, fondo `.aguayo-bg`, paleta Rojo/Amarillo/Verde Bolivia).
  - Navegación responsiva unificada (barra inferior móvil en vistas raíz `Inicio · Descubrir · Vender · Pedidos · Perfil` y barra superior en escritorio).

## Cómo ejecutar en local

### 1. Backend (FastAPI)

```powershell
cd d:\market\backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

Tests del backend:

```powershell
cd d:\market\backend
.\.venv\Scripts\python.exe -m pytest -v
```

### 2. Frontend (Next.js)

En Windows PowerShell 5.1 usar `npm.cmd`:

```powershell
cd d:\market\frontend
npm.cmd install
npm.cmd run dev
```

Abrir [http://localhost:3000](http://localhost:3000). Panel interno del equipo: [http://localhost:3000/admin](http://localhost:3000/admin).
