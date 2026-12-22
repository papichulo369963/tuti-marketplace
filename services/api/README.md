# Servidor (services/api)

El servidor de Tuti, escrito en Python con FastAPI. Contiene todas las reglas de dinero, así la app solo muestra lo que el servidor decide.

## Qué hay adentro

| Ruta | Qué hace |
| --- | --- |
| `app/main.py` | Inicia el servidor y conecta los grupos de rutas |
| `app/website.py` | Entrega el sitio web (la app) en `/` y la presentación en `/conoce/` cuando está publicado |
| `app/store.py`, `app/persistence.py` | Los datos en uso y dónde se guardan: una base de datos (`DATABASE_URL`) o un archivo |
| `app/security.py` | PIN y contraseñas protegidas, sesiones y límite de intentos |
| `app/domain/money.py` | Comisión: 0,5% comprador + 0,5% vendedor, redondeo hacia arriba a centavos |
| `app/domain/rules.py` | Reglas del producto en un solo lugar: código de 4 dígitos que se bloquea tras 3 intentos, QR de 15 min, 5 días para entregar, 72 h para reclamos y apelaciones |
| `app/domain/settlement.py` | Custodia: retener, liberar, devolver, dividir, congelar por reclamo. Simulada por defecto; con `TUTI_SETTLEMENT=solana` usa el programa real de [`chain/escrow`](../../chain/escrow/) |
| `app/domain/escrow_chain/` | La conexión con ese programa: arma cada paso, lo firma por la persona y lo envía a la red de prueba |
| `app/routers/` | Un archivo por área: `auth`, `products`, `images`, `chat`, `orders`, `claims`, `notifications`, `admin`, `meta` |
| `tests/` | Pruebas de cuentas, anuncios, chat, pedidos, reclamos y comisiones. `test_solana_escrow.py` corre contra un nodo de Solana si `TUTI_SOLANA_RPC` está puesto |

## Ajustes

| Variable | Para qué |
| --- | --- |
| `TUTI_TEAM` | Las cuentas del panel: `nombre:contraseña,nombre:contraseña`. Sin ella nadie entra al panel |
| `TUTI_SECRET` | Texto secreto y largo del que salen las llaves de prueba. No se cambia nunca una vez en uso |
| `TUTI_SETTLEMENT`, `TUTI_SOLANA_RPC` | `solana` y la dirección de la red de prueba |
| `DATABASE_URL` | Base de datos Postgres. Sin ella, en Render los datos se borran al reiniciar |
| `TUTI_QR_MINUTES`, `TUTI_HANDOVER_MINUTES`, `TUTI_CLAIM_ANSWER_MINUTES`, `TUTI_APPEAL_MINUTES` | Plazos más cortos para probar |

## Ejecutarlo

Ver el [README](../../README.md#en-tu-computadora) principal.
