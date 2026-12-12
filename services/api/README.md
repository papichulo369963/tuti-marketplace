# Servidor (services/api)

El servidor de Tuti, escrito en Python con FastAPI. Contiene todas las reglas de dinero, así la app solo muestra lo que el servidor decide.

## Qué hay adentro

| Ruta | Qué hace |
| --- | --- |
| `app/main.py` | Inicia el servidor, conecta los grupos de rutas y entrega las fotos de productos a la app en `/products/` |
| `app/store.py` | Carga los datos de prueba de `data/seed/` y guarda el estado actual (hoy un archivo JSON, después una base de datos real) |
| `app/domain/money.py` | Reglas de comisión: 0,5% comprador + 0,5% vendedor, redondeo hacia arriba a centavos |
| `app/domain/settlement.py` | Custodia: retener, liberar, reembolsar, reembolso parcial. Hoy simulada; aquí se conecta el programa de Solana |
| `app/routers/` | Un archivo por área: `auth` (ingreso con código al teléfono), `products`, `chat`, `orders`, `claims`, `wallet`, `admin` |
| `tests/` | Pruebas automáticas de comisiones, billetera, chat, ofertas, pago y reclamos |

## Ejecutarlo

Ver el [README](../../README.md#servidor-python-312) principal.
