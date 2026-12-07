# Stirio en iPhone sin Mac

Hay dos caminos. Ninguno necesita un Mac.

## A. Como PWA (ya funciona, 1 minuto)

1. Abre https://robinn4k.github.io/Stirio/ en **Safari**.
2. Toca **Compartir → Añadir a pantalla de inicio → Añadir**.

Se abre a pantalla completa, funciona sin conexión y se actualiza sola con cada
despliegue. Es lo que deberían usar los usuarios mientras no haya App Store.

## B. Como app nativa (.ipa) con Capacitor

### 1. Conseguir el .ipa (lo compila GitHub)

El workflow `.github/workflows/build-ios.yml` corre en un Mac de GitHub
Actions. Se lanza solo con cada push que toque la app (en `main` y en las
ramas `claude/**`), o a mano en **Actions → Build iOS IPA (unsigned) → Run
workflow**. Al terminar, en la página de la ejecución, descarga el artefacto
**Stirio-ios-unsigned-ipa** (es un .zip con `Stirio-<versión>-unsigned.ipa`
dentro).

El .ipa **no está firmado**: iOS no lo instala tal cual. Hay que firmarlo con
tu Apple ID.

### 2. Firmarlo e instalarlo desde Windows

Con **Sideloadly** (lo más sencillo en Windows):

1. Instala iTunes e iCloud **desde la web de Apple** (no desde Microsoft Store).
2. Instala Sideloadly, conecta el iPhone por cable y pulsa **Confiar** en el iPhone.
3. Arrastra el .ipa a Sideloadly, pon tu Apple ID y pulsa **Start**.
4. En el iPhone: **Ajustes → General → VPN y gestión de dispositivos →** tu
   Apple ID **→ Confiar**. Si iOS lo pide, activa **Ajustes → Privacidad y
   seguridad → Modo de desarrollador** y reinicia.

Con **SideStore** solo necesitas el cable la primera vez; después instalas y
renuevas desde el propio iPhone.

### Límites con un Apple ID gratuito

- La firma **caduca a los 7 días**: hay que renovarla (Sideloadly o SideStore →
  Refresh) o la app deja de abrirse. Los datos no se pierden.
- Máximo **3 apps** sideloaded a la vez.
- Con la cuenta de Apple Developer (99 €/año) la firma dura un año y se puede
  distribuir por **TestFlight** a otros usuarios. Eso también se puede hacer
  desde GitHub Actions sin Mac, pero hace falta la cuenta.

### Qué funciona y qué no (todavía) en la app nativa

| | Estado |
|---|---|
| Lecciones, quizzes, reto diario, academias, fichas, glosario | ✅ todo va dentro de la app, sin red |
| Modo invitado y progreso local | ✅ |
| Login con Google | ⚠️ Google bloquea su login dentro de WebViews: hace falta el plugin nativo (siguiente paso) |
| Mapa, escenas 3D, fotos | ⚠️ necesitan conexión (Leaflet, Three.js y las fotos vienen de CDN) |
| Arranque | ⚠️ más lento que la PWA: el JSX aún se compila en el móvil; se arregla con el paso de build |

## Cómo está montado (para desarrollo)

- `capacitor.config.json`: `appId` `app.stirio.ios`, `webDir` `www`.
- `npm run build:www` copia la web a `www/` (sin `tools/`, `tests/`,
  `data/euvs-books/`…, unos 20 MB).
- `ios/` no se versiona: el workflow lo genera con `npx cap add ios` (Swift
  Package Manager, sin CocoaPods) y le pone el icono y el splash de
  `ios-assets/` (regenerar el icono con `npm run build:icons`).
- En la app nativa no se registra el service worker (`index.html`).
