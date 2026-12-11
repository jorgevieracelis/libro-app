// Service worker de "Libro Finanzas Hogar".
// Guarda una copia de la cáscara de la app (HTML, manifest, íconos) para que abra
// rápido e instale como app. Las librerías (Firebase, html2canvas, jsPDF, xlsx) viven dentro de la app
// (carpeta vendor/) y se guardan acá para que todo abra aunque no haya internet.
// Los datos de los usuarios NO pasan por acá: van directo a Firebase.
//
// Si alguna vez hacés un cambio grande y querés forzar que todos bajen la
// versión nueva, cambiá el número de CACHE_NAME (ej: 'lfh-shell-v13').
const CACHE_NAME = 'lfh-shell-v114';
const SHELL = ['./', './index.html', './firebase-config.js', './js/datos.js', './js/guardado.js', './js/cifrado.js', './js/cifrado-pantallas.js', './js/consejos.js', './js/vistas.js', './js/compras-calendario.js', './js/plan.js', './js/comparativas.js', './js/precios.js', './js/premium.js', './js/escritorio.js', './js/escritorio-plus.js', './js/herramientas-plus.js', './vendor/jsqr/jsQR.js', './js/navegacion.js', './js/respaldo.js', './js/calculadoras.js', './js/eventos.js', './js/sonidos.js', './js/animaciones.js', './js/comprobantes.js', './js/facturas.js', './js/visual.js', './js/plegables.js', './js/asistentes-calculo.js', './js/asistentes.js', './js/videos.js', './js/ventanas-acceso.js', './js/bienvenida.js', './js/seguridad.js', './js/arranque.js', './privacidad.html', './eliminar-cuenta.html', './manifest.json', './fonts/manrope-latin-wght-normal.woff2', './vendor/html2canvas.min.js', './vendor/jspdf.umd.min.js', './vendor/xlsx.full.min.js', './vendor/firebase/firebase-app.js', './vendor/firebase/firebase-auth.js', './vendor/firebase/firebase-firestore.js', './vendor/firebase/firebase-app-check.js', './guia-libro-de-finanzas.pdf', './icon-192.png', './icon-512.png', './icon-maskable.png'];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  // «Compartir» hacia la app (manifest share_target): guarda el archivo o texto compartido y abre la app para que lo lea.
  if (req.method === 'POST' && new URL(req.url).pathname.endsWith('/compartir')) {
    event.respondWith((async () => {
      try {
        const fd = await req.formData(); const c = await caches.open('lfh-compartido');
        const f = fd.get('archivo');
        if (f && typeof f === 'object' && f.size) await c.put('archivo', new Response(f, { headers: { 'X-Name': f.name || 'compartido', 'Content-Type': f.type || 'application/octet-stream' } }));
        else { const t = [fd.get('title'), fd.get('text'), fd.get('url')].filter(Boolean).join(' '); if (t) await c.put('texto', new Response(t)); }
      } catch (e) {}
      return Response.redirect(new URL('./?compartido=1', self.registration.scope).href, 303);
    })());
    return;
  }
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Firebase/CDN: sin intervenir

  // Videos de ayuda (carpeta videos/): los maneja el navegador directamente (necesitan pedir trozos del archivo).
  if (url.pathname.includes('/videos/')) return;

  const isPage = req.mode === 'navigate' || url.pathname.endsWith('/index.html') || url.pathname.includes('/js/');
  if (isPage) {
    // Página principal y código de la app (carpeta js/): primero internet, para que index.html y js/ sean siempre de la misma versión.
    // Si no hay conexión, o responde muy lento (4 s), se muestra la última copia guardada.
    event.respondWith(new Promise(resolve => {
      let done = false;
      const finish = r => { if (!done && r) { done = true; resolve(r); } };
      const t = setTimeout(() => { caches.match(req).then(finish); }, 4000);
      fetch(req).then(res => {
        clearTimeout(t);
        const copy = res.clone();
        caches.open(CACHE_NAME).then(c => c.put(req, copy));
        finish(res);
      }).catch(() => {
        clearTimeout(t);
        caches.match(req).then(r => r || caches.match('./index.html')).then(r => { if (!done) { done = true; resolve(r || Response.error()); } });
      });
    }));
    return;
  }

  // Lector de comprobantes (vendor/tesseract, ~9 MB): se baja la primera vez que se usa y queda guardado; no se vuelve a pedir en cada uso.
  if (url.pathname.includes('/vendor/tesseract/') || url.pathname.includes('/vendor/pdfjs/')) {
    event.respondWith(
      caches.match(req).then(cached => cached || fetch(req).then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE_NAME).then(c => c.put(req, copy)); }
        return res;
      }))
    );
    return;
  }

  // Archivos propios (manifest, íconos): lo guardado primero, actualizando en segundo plano.
  event.respondWith(
    caches.match(req).then(cached => {
      const fresh = fetch(req)
        .then(res => { caches.open(CACHE_NAME).then(c => c.put(req, res.clone())); return res; })
        .catch(() => cached);
      return cached || fresh;
    })
  );
});
