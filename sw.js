// 更新したら VERSION の数字を上げてください
const VERSION = 'nippon-fudosan-v19';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// ゲーム本体：通信できれば最新版（3秒で諦めて保存分）／その他：保存分を先に返し裏で更新
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).searchParams.has('check')) return; // 更新チェックは素通し
  e.respondWith(caches.open(VERSION).then(async cache => {
    // ゲーム本体（フォルダのトップ or index.html）を開く時だけ index.html の保存分を使う
    const url = new URL(req.url);
    const isApp = req.mode === 'navigate' && url.origin === location.origin && (url.pathname.endsWith('/') || url.pathname.endsWith('/index.html'));
    const key = isApp ? './index.html' : req;
    const hit = await cache.match(key, { ignoreSearch: isApp });
    if (isApp) {
      // GitHub Pages の中継キャッシュ（最大10分）を避けるため、毎回ちがうURLで取りに行く
      const bust = new URL('./index.html', location.href); bust.searchParams.set('t', Date.now());
      const fresh = fetch(bust, { cache: 'no-store' }).then(res => { if (res && res.ok) cache.put(key, res.clone()); return res; });
      if (!hit) return fresh;
      const timeout = new Promise(r => setTimeout(() => r(null), 3000));
      const res = await Promise.race([fresh.catch(() => null), timeout]);
      return res || hit;
    }
    const net = fetch(req).then(res => {
      if (res && (res.ok || res.type === 'opaque')) cache.put(key, res.clone());
      return res;
    }).catch(() => hit);
    return hit || net;
  }));
});
