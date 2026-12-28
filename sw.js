// Lưu giao diện để mở tức thì; dữ liệu luôn lấy từ máy chủ, không lưu ở đây.
const CACHE = 'nkbe-95445427';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
// Cài bản mới: tải thẳng từ GitHub, không lấy bản cũ trong bộ nhớ đệm của trình duyệt.
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' }))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('nkbe-') && k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  // Ảnh chia sẻ từ Thư viện ảnh (Android): giữ tạm rồi mở app, app tự lưu và cho AI đọc.
  if (e.request.method === 'POST' && u.origin === location.origin && u.pathname.endsWith('/share')) {
    e.respondWith((async () => {
      try {
        const fd = await e.request.formData(), files = fd.getAll('files').filter(f => f && f.size);
        await caches.delete('nkbe_share');
        const c = await caches.open('nkbe_share');
        await Promise.all(files.slice(0, 12).map((f, i) => c.put('./__share/' + i, new Response(f, { headers: {
          'content-type': f.type || 'application/octet-stream', 'x-name': encodeURIComponent(f.name || ('anh' + i + '.jpg')), 'x-lm': String(f.lastModified || Date.now()) } }))));
      } catch (x) {}
      return Response.redirect('./?share=1', 303);
    })());
    return;
  }
  if (e.request.method !== 'GET') return;
  if (u.origin === location.origin || u.hostname.endsWith('fonts.googleapis.com') || u.hostname.endsWith('fonts.gstatic.com')) {
    // Mở ngay bản đã lưu, đồng thời tải bản mới cho lần sau.
    e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true }).then(hit => {
      const net = fetch(e.request).then(r => { if (r && (r.ok || r.type === 'opaque')) c.put(e.request, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    })));
  }
});
