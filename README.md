<div align="center">

<img src="packages/ui/illustrations/logo/llama.svg" alt="Tuti" width="120">

# Tuti

**Tu tiendita de confianza.** Compra y venta entre personas en Bolivia, con el dinero protegido hasta que el producto llega.

**[Abrir Tuti](https://tuti-marketplace.onrender.com/)** · [Conoce Tuti](https://tuti-marketplace.onrender.com/conoce/) · [Descargar para Android](https://github.com/papichulo369963/tuti-marketplace/releases)

[Tablero de tareas](docs/tablero.md) · [Bitácora](docs/BITACORA.md) · [Diseño](docs/diseno/) · [Decisiones](docs/decisiones/) · [Cómo trabajamos](docs/como-trabajamos.md)

</div>

## Por qué Tuti

Comprar a un desconocido en Bolivia hoy es un acto de fe: o pagas antes y esperas que el vendedor cumpla, o el vendedor entrega y espera que le pagues. Tuti se pone en medio. El comprador paga con QR, Tuti guarda el dinero, y el vendedor cobra cuando el comprador confirma que recibió lo que compró. Si algo sale mal, cualquiera de los dos presenta un reclamo y el equipo de Tuti decide.

Para el usuario es así de simple: paga en bolivianos, recibe el producto, el vendedor cobra en bolivianos.

## Cómo funciona el Pago protegido

<table>
<tr>
<td align="center" width="33%"><img src="packages/ui/illustrations/pago-con-qr.svg" width="140" alt=""><br><b>1. Pagas con QR</b><br>Escaneas el QR desde la app de tu banco.</td>
<td align="center" width="33%"><img src="packages/ui/illustrations/pago-protegido.svg" width="140" alt=""><br><b>2. Tuti guarda el dinero</b><br>El dinero queda retenido; el vendedor todavía no cobra.</td>
<td align="center" width="33%"><b>3. Confirmas y el vendedor cobra</b><br>Cuando tienes el producto y es como se describió, liberas el pago. Si no, abres un reclamo.</td>
</tr>
</table>

## Funciones

**Para comprar**
- **Descubrir**: desliza hacia arriba para ver el siguiente producto, uno por pantalla.
- **Buscar** por palabra, categoría y precio, y **guardar** lo que te gusta.
- **Chat con el vendedor**, con ofertas y contraofertas. Antes de pagar, el chat bloquea teléfonos, enlaces y correos para que la compra quede protegida.
- **Pedidos**: dónde está tu dinero, paso a paso.
- **Reclamos y apelación**: si el producto no llega o no es como se describió.

**Para vender**
- **Publicar** un producto con fotos y precio, cambiarlo, pausarlo o eliminarlo.
- **Cobrar** con el código que te da el comprador al recibir el producto.
- **Calificaciones** de quienes te compraron.

**Para el equipo**
- **Panel propio** (`/equipo`) con una cuenta por persona: reclamos, apelaciones que decide otra persona, anuncios reportados, pedidos y un registro de cada acción.

Idiomas: español (por defecto) e inglés. Plataformas: Android y navegador.

## Estado actual

Tuti se construye por etapas: **primero funciona completo con dinero de prueba, después con dinero real.**

| Pieza | Hoy | Después |
| --- | --- | --- |
| App ([`apps/mobile/`](apps/mobile/)) | Todo el recorrido de comprar, vender, reclamar y el panel del equipo, en Android y en el navegador | Mejoras según las pruebas |
| Ingreso | Número de celular y PIN | Confirmar el número por SMS y verificar la identidad |
| Pago con QR | **Simulado**: un botón de prueba hace de banco | Un banco o socio con licencia |
| Pago protegido | Programa propio en la **red de prueba** de Solana ([`chain/escrow/`](chain/escrow/)), con dinero de prueba | Dinero real, después de la revisión legal y de seguridad |
| Datos | Se guardan en una base de datos si está conectada; si no, vuelven a los de ejemplo al reiniciar | Copias de seguridad |
| Publicación | Sitio en Render y `tuti.apk` para instalar directo en Android | Google Play y dominio propio |

El avance de cada etapa está en el [tablero de tareas](docs/tablero.md).

## Pruébalo

**Sin instalar nada:** abre [tuti-marketplace.onrender.com](https://tuti-marketplace.onrender.com/) en el celular o la computadora. Si nadie lo abrió en los últimos 15 minutos, tarda cerca de un minuto en encender. Más detalles en [`deploy/`](deploy/).

**En Android:** descarga `tuti.apk` desde [Releases](https://github.com/papichulo369963/tuti-marketplace/releases), ábrelo y acepta instalar apps de esta fuente.

### En tu computadora


Necesitas [Python 3.12](https://www.python.org/downloads/) y [Node.js LTS](https://nodejs.org/). Guarda el código fuera de Google Drive, por ejemplo en `C:\dev\tuti`.

```powershell
git clone https://github.com/papichulo369963/tuti-marketplace C:\dev\tuti
cd C:\dev\tuti
```

**1. El servidor** (en una ventana de PowerShell):

```powershell
cd services\api
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

**2. La app** (en otra ventana):

```powershell
cd apps\mobile
npm.cmd install
$env:EXPO_PUBLIC_API_URL="http://127.0.0.1:8000"
npm.cmd run web
```

El panel del equipo está en `/equipo`; las cuentas se ponen en la variable `TUTI_TEAM` del servidor (ver [`services/api/`](services/api/)).

<details>
<summary><b>Correr las pruebas automáticas</b></summary>

```powershell
cd services\api
.\.venv\Scripts\python.exe -m pytest -v
```

Las mismas pruebas, más el armado de las pantallas y un escaneo de secretos, corren solas en cada pull request.

</details>

## Cómo está organizado

```mermaid
flowchart LR
    U[Usuario] --> A[App<br/>Android y navegador]
    A --> S[Servidor<br/>pedidos, pagos, reclamos]
    S --> D[(Datos)]
    S --> C[Pago protegido<br/>retención del dinero]
    E[Equipo de Tuti] --> S
```

La app solo muestra; el servidor decide todo lo que tiene que ver con dinero.

| Carpeta | Qué es |
| --- | --- |
| [`apps/mobile/`](apps/mobile/) | La app (Android y navegador) |
| [`apps/landing/`](apps/landing/) | La página de presentación de Tuti |
| [`services/api/`](services/api/) | El servidor: comisiones, pedidos, reclamos, chat |
| [`chain/escrow/`](chain/escrow/) | La retención del dinero del Pago protegido |
| [`packages/ui/`](packages/ui/) | Colores, botones e ilustraciones compartidas |
| [`tools/`](tools/) | Herramientas del equipo, como el generador de ilustraciones |
| [`data/seed/`](data/seed/) | Datos ficticios para probar |
| [`deploy/`](deploy/) | Publica el sitio en internet |
| [`docs/`](docs/) | Producto, diseño, decisiones y bitácora |

Cada carpeta tiene un README que explica qué hace.

## Colaborar

1. Elige o crea una tarea en el [tablero](docs/tablero.md).
2. Trabaja en una rama propia y abre un pull request con la plantilla.
3. Cuando las revisiones automáticas pasan, se fusiona y se anota en la [bitácora](docs/BITACORA.md).

Detalles en [cómo trabajamos](docs/como-trabajamos.md).

## Seguridad

Este repositorio es público. No subas contraseñas, llaves, archivos `.env` ni datos reales de personas. La configuración local va en `.env` (copia `.env.example`), que Git ignora.
