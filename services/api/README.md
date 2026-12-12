# Servidor (services/api)

El servidor de Tuti, escrito en Python con FastAPI. Contiene todas las reglas de dinero, así la app solo muestra lo que el servidor decide.

## Qué hay adentro

| Ruta | Qué hace |
| --- | --- |
| `app/main.py` | Inicia el servidor, conecta los grupos de rutas y entrega las fotos de productos a la app en `/products/` |
| `app/store.py` | Carga los datos de prueba de `data/seed/` y guarda el estado actual (hoy un archivo JSON, después una base de datos real) |
| `app/domain/money.py` | Reglas de comisión: 0,5% comprador + 0,5% vendedor, redondeo hacia arriba a centavos |
| `app/domain/rules.py` | Reglas del producto en un solo lugar: código de entrega de 4 dígitos que se bloquea tras 3 intentos, QR de 15 min, 5 días para entregar, 72 h para reclamos y apelaciones |
| `app/domain/settlement.py` | Custodia: retener, liberar, devolver, dividir, congelar por reclamo. Simulada por defecto; con `TUTI_SETTLEMENT=solana` usa el programa real de [`chain/escrow`](../../chain/escrow/) |
| `app/domain/escrow_chain/` | La conexión con ese programa: arma cada paso, lo firma por la persona (llaves que guarda el servidor) y lo envía a la red de prueba |
| `app/routers/` | Un archivo por área: `auth` (ingreso con código al teléfono), `products`, `chat`, `orders`, `claims`, `wallet`, `admin` |
| `tests/` | Pruebas automáticas de comisiones, billetera, chat, ofertas, pago y reclamos. `test_solana_escrow.py` corre contra un nodo de Solana si `TUTI_SOLANA_RPC` está puesto |

## Ejecutarlo

Ver el [README](../../README.md#servidor-python-312) principal.
