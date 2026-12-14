// 更新したら VERSION の数字を上げてください
const VERSION = 'nippon-fudosan-v4';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// キャッシュを先に返し、裏で最新版を取りに行く（次回起動時に反映）
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith(caches.open(VERSION).then(async cache => {
    // ゲーム本体（フォルダのトップ or index.html）を開く時だけ index.html の保存分を使う
    const url = new URL(req.url);
    const isApp = req.mode === 'navigate' && url.origin === location.origin && (url.pathname.endsWith('/') || url.pathname.endsWith('/index.html'));
    const key = isApp ? './index.html' : req;
    const hit = await cache.match(key, { ignoreSearch: isApp });
    const net = fetch(req).then(res => {
      if (res && (res.ok || res.type === 'opaque')) cache.put(key, res.clone());
      return res;
    }).catch(() => hit);
    return hit || net;
  }));
});
