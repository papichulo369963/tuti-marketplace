# App (apps/mobile)

La app instalable de Tuti, hecha con Expo (React Native, TypeScript). Un solo código para Android y navegador. iPhone más adelante. Ver la decisión [0002](../../docs/decisiones/0002-app-con-expo.md).

## Qué hace hoy
- **Descubrir**: productos uno por uno, a pantalla completa. Se desliza hacia arriba para ver el siguiente. Arriba hay categorías.
- **Producto**: fotos, precio, cuánto pagas con Pago protegido, vendedor, entrega, descripción y detalles.
- **Comprar**: elegir entrega (en mano o envío del vendedor) y ver el total en Bs con la comisión de 0,5%.
- **Pagar con QR**: QR con el monto, cuenta regresiva de 15 minutos y espera la confirmación automática del banco. Mientras no haya banco conectado, un botón "Simular pago del banco (solo pruebas)" hace de banco.
- **Pedido**: dónde está el dinero (Retenido, Transferido), los 4 pasos de la compra y el código de entrega.
- **Confirmar recepción**: tres casillas y "Confirmar y liberar pago". Recién ahí el vendedor recibe el dinero.
- **Pedidos**: la lista de tus compras con su estado.
- **Ajustes**: idioma (español por defecto, o inglés).

## De dónde saca los datos
- Si la variable `EXPO_PUBLIC_API_URL` tiene la dirección del servidor (`services/api`), la app le pide los datos a él.
- Si está vacía, la app usa **datos de prueba** guardados dentro de ella (`data/seed/tuti_seed.json`). Así se puede ver en el navegador o en el celular sin servidor. Los cambios se pierden al cerrar.

## Instalarla en Android (sin Play Store)
Cada cambio que llega a `main` arma el archivo `tuti.apk` y lo publica en [Releases](https://github.com/papichulo369963/tuti-marketplace/releases/latest). Se descarga en el celular, se abre y se acepta instalar apps de esta fuente. El archivo lo arma `.github/workflows/android-apk.yml`; la carpeta `android/` se genera en ese momento y nunca se guarda en el repo.

El nombre interno de la app para Android es `bo.tuti.app`. Se puede cambiar hasta que se suba a Google Play; después queda fijo.

## Cómo verla
Necesitas Node.js instalado. Desde esta carpeta:

```bash
npm install
npm run web        # se abre en el navegador
npm run android    # muestra un QR: escanéalo con la app Expo Go (Play Store)
```

Con el servidor: en otra ventana corre el servidor (ver `services/api/README.md`) y antes de `npm run web` pon `EXPO_PUBLIC_API_URL=http://127.0.0.1:8000`.

## Revisiones
```bash
npm run typecheck   # revisa los tipos
npm test            # montos en Bs, textos en los dos idiomas, palabras prohibidas
```

## Cómo está organizada
- `src/app/`: cada archivo es una pantalla (Expo Router). `(tabs)/` son las pestañas de abajo (en computadora se esconden y se usa la barra superior).
- `src/components/`: el kit visual de Tuti (botón, tarjeta, íconos Material Symbols, logo, dibujos con `<Art />`). Ver `docs/diseno/README.md`. La prueba `src/theme/kit.test.ts` impide colores y letras escritos a mano.
- `src/theme/`: colores, letras, espacios y movimiento, leídos de `packages/ui/tokens.json`. Nunca escribir un color dentro de una pantalla.
- `src/i18n/`: todos los textos de la app, en `es.ts` y `en.ts`.
- `src/data/`: de dónde vienen los datos (servidor o datos de prueba).
- `src/money/`: formato de bolivianos, igual que el servidor.
- `src/config/rules.ts`: las reglas del producto en un solo lugar (código de entrega de 4 dígitos, 3 intentos, 15 min de QR, 5 días para entregar, 72 h para reclamos y apelaciones, envío del vendedor apagado). El servidor tiene las mismas en `services/api/app/domain/rules.py`.
- `src/sell/`: revisión de un anuncio nuevo antes de publicarlo (mismas reglas que el servidor).
- `src/session/`: tu cuenta en este teléfono (bienvenida vista, celular, nombre y zona).
- `src/layout/`: cuándo la pantalla es ancha (computadora, desde 900 px). Ahí la barra superior (`components/TopBar.tsx`) reemplaza las pestañas. Ver `docs/diseno/pantalla-ancha.md`.
- `scripts/make-preview-images.mjs`: vuelve a armar la lista de fotos de prueba si se agregan productos.

## Reglas
- La app nunca menciona cripto ni nada técnico del pago: solo "Pago protegido" y bolivianos. Una prueba lo revisa.
- El nombre se escribe **Tuti**.
