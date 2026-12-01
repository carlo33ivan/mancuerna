# Mancuerna — PWA personal de rutina con mancuernas

App estática (HTML + JS, sin dependencias ni backend). Los datos se guardan en el `localStorage` del teléfono; usa **Ajustes → Descargar respaldo** de vez en cuando.

## Archivos
- `index.html` — interfaz y estilos
- `app.js` — lógica (rutina, registro de series, descanso, progreso)
- `sw.js` — service worker (funciona sin conexión)
- `manifest.webmanifest` + `icons/` — instalación como app

## Publicarla (necesita HTTPS para poder instalarse)

**Opción rápida — Netlify Drop:** entra a https://app.netlify.com/drop y arrastra la carpeta `mancuerna`. Te da una URL https.

**GitHub Pages:**
```bash
cd mancuerna
git init && git add . && git commit -m "Mancuerna"
gh repo create mancuerna --private --source=. --push   # o --public
gh api -X POST repos/:owner/mancuerna/pages -f "source[branch]=main" -f "source[path]=/"
```
(Pages en repos privados requiere plan Pro; si no, haz el repo público.)

**Probar en local:** `python3 -m http.server 8000` y abre http://localhost:8000

## Instalar en el teléfono
- **iPhone (Safari):** Compartir → Agregar a pantalla de inicio.
- **Android (Chrome):** menú ⋮ → Instalar app (o el botón en Ajustes).

## Actualizar
Al cambiar archivos, sube `V = 'mancuerna-v1'` en `sw.js` (p. ej. `v2`) para que el teléfono descargue la versión nueva. Tus datos no se pierden.
