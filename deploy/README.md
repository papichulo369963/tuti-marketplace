# Publicación (deploy)

Cómo está Tuti en internet: **https://tuti-marketplace.onrender.com**

| Dirección | Qué muestra |
| --- | --- |
| `/` | La app en su versión de navegador (`apps/mobile/`) |
| `/equipo` | El panel del equipo |
| `/conoce/` | La página de presentación (`apps/landing/`) |
| `/api/health` | Qué está funcionando: Pago protegido y datos |

## Cómo funciona

- El `Dockerfile` de la raíz arma **un solo paquete**: el servidor (`services/api/`), que también entrega la app y la presentación.
- Se publica en **Render**, plan gratuito. Los datos se guardan en una base de datos Postgres, también gratuita.
- **Se actualiza solo.** Cuando un cambio llega a `main` y pasan las revisiones, `.github/workflows/update-site.yml` le avisa al sitio. El sitio comprueba que hay una versión nueva, se la pide a Render con su enlace privado, y la revisión espera hasta verla publicada.
- `check.sh` enciende el paquete con una base de datos, lo borra, lo vuelve a crear y comprueba que las cuentas siguen ahí. Corre en cada pull request.

## Ajustes en Render

Los que no son secretos están en el `Dockerfile`. Los secretos van solo en Render, en **Environment**:

| Nombre | Qué es |
| --- | --- |
| `DATABASE_URL` | La dirección interna de la base de datos |
| `TUTI_DEPLOY_HOOK` | El enlace de **Settings → Deploy Hook**, para actualizarse solo |
| `TUTI_SECRET` | Texto largo al azar. **Nunca se cambia:** de él salen las llaves de prueba |
| `TUTI_TEAM` | Cuentas del panel: `nombre:contraseña,nombre:contraseña` |

## Lo que hay que saber

- **Primera visita lenta:** si nadie abre el sitio por 15 minutos, Render lo apaga. La siguiente visita tarda cerca de un minuto.
- **La base de datos gratuita vence a los 30 días**, con 14 días de gracia; después se borra. Antes hay que crear otra y cambiar `DATABASE_URL` (se empieza de cero) o pasar a un plan pagado.
- **Solo dinero de prueba.** Render pide no usar el plan gratuito para usuarios reales.

## Configuración inicial (una sola vez)

1. En [render.com](https://render.com): **New → Web Service → Public Git Repository**, `https://github.com/papichulo369963/tuti-marketplace`, rama `main`, plan **Free**.
2. **New → Postgres**, plan **Free**, en la **misma región** que el servicio. Copiar su **Internal Database URL**.
3. En el servicio, **Environment**: agregar los cuatro ajustes de la tabla y guardar.
4. **Manual Deploy → Deploy latest commit**. Desde ahí se actualiza solo.

Fuentes (consultadas el 21-12-2026): [plan gratuito](https://render.com/docs/free), [publicaciones](https://render.com/docs/deploys), [enlace privado](https://render.com/docs/deploy-hooks), [ajustes](https://render.com/docs/configure-environment-variables).
