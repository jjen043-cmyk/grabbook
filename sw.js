// สมุดขับ Grab — ใช้งานออฟไลน์ได้: เก็บหน้าแอปไว้ในเครื่อง และเก็บตัวอ่านรูปภาษาไทยหลังโหลดครั้งแรก
const APP = 'grabbook-app-v1', RUN = 'grabbook-run-v1';
const SHELL = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'icon-180.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(APP).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== APP && k !== RUN).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.hostname === 'generativelanguage.googleapis.com') return;
  if (url.origin === location.origin) {
    // หน้าแอป: ใช้เวอร์ชันใหม่จากเน็ตถ้าได้ ไม่งั้นใช้ที่เก็บไว้
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(APP).then(x => x.put(req, c)); return r; })
      .catch(() => caches.match(req).then(r => r || caches.match('index.html'))));
    return;
  }
  // ฟอนต์และตัวอ่านรูป: ใช้ที่เก็บไว้ก่อน
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(RUN).then(x => x.put(req, c)); }
    return r;
  })));
});
