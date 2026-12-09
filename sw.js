/* Étale : fonctionnement hors-ligne
   - page de l'app : réseau d'abord (4 s max), sinon cache
   - reste de la coque (Leaflet, icônes) : servie depuis le cache, mise à jour en arrière-plan
   - données (météo, marée, profondeurs, Shom) : réseau d'abord, cache si pas de réseau
   - tuiles de carte consultées : cache d'abord, limité en nombre */
const V = 'etale-v19';
const OFFLINE = 'etale-offline'; // zones téléchargées par l'utilisateur : jamais purgé automatiquement
const SHELL = V + '-shell', DATA = V + '-data', TILES = V + '-tiles';
const SHELL_URLS = [
  './', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js',
  'https://cdn.jsdelivr.net/npm/leaflet-rotate@0.6.2/dist/leaflet-rotate.js'
];
const MAX_TILES = 1500, MAX_DATA = 300;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(SHELL_URLS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => !k.startsWith(V) && k !== OFFLINE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

async function trim(name, max) {
  const c = await caches.open(name), keys = await c.keys();
  for (let i = 0; i < keys.length - max; i++) await c.delete(keys[i]);
}
const isTile = u => /\/tile\/|wmts|basemaps\.cartocdn|tiles\.openseamap|GetMap|gibs\./i.test(u) && !/GetCapabilities|GetFeature/i.test(u);
const isData = u => /overpass-api\.de|open-meteo\.com|rest\.emodnet|services\.data\.shom\.fr.*(GetFeature|wfs)|wxs\.ofb\.fr.*GetFeature|photon\.komoot|data\.geopf\.fr\/geocodage/i.test(u);

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = req.url;
  // coque : cache puis mise à jour
  // page de l'app : réseau d'abord (nouvelle version tout de suite), cache si pas de réseau ou trop lent
  if (req.mode === 'navigate') {
    e.respondWith(caches.open(SHELL).then(async c => {
      const net = fetch(req).then(r => { if (r.ok) c.put('./index.html', r.clone()); return r; });
      const slow = new Promise(res => setTimeout(res, 4000));
      try { const r = await Promise.race([net, slow.then(() => null)]); if (r) return r; } catch (err) {}
      return (await c.match('./index.html')) || (await c.match(req, { ignoreSearch: true })) || net;
    }));
    return;
  }
  if (u.startsWith(self.location.origin) || /cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com/.test(u)) {
    e.respondWith(caches.open(SHELL).then(async c => {
      const hit = await c.match(req, { ignoreSearch: req.mode === 'navigate' });
      const net = fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  // tuiles : cache d'abord
  if (isTile(u)) {
    e.respondWith(caches.open(TILES).then(async c => {
      const hit = await caches.match(req);
      if (hit) return hit;
      try { const r = await fetch(req); if (r.ok || r.type === 'opaque') { c.put(req, r.clone()); if (Math.random() < .05) trim(TILES, MAX_TILES); } return r; }
      catch (err) { return new Response('', { status: 504 }); }
    }));
    return;
  }
  // données : réseau d'abord, cache en secours
  if (isData(u)) {
    e.respondWith(caches.open(DATA).then(async c => {
      try { const r = await fetch(req); if (r.ok) { c.put(req, r.clone()); if (Math.random() < .05) trim(DATA, MAX_DATA); } return r; }
      catch (err) { const hit = await caches.match(req); if (hit) return hit; throw err; }
    }));
  }
});
