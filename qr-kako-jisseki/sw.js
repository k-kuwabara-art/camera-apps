// 画面と読取部品を端末に覚えておく。画面は覚えた版をすぐ出し、裏で新しい版を取っておいて次に開いたとき使う。
// スプレッドシートとの通信（POST）には一切さわらない。
const CACHE = 'qr-kako-1';
const PAGE = new URL('./', self.location).href;
const PARTS = [
  'https://cdn.jsdelivr.net/npm/zxing-wasm@3.1.6/dist/iife/reader/index.js',
  'https://fastly.jsdelivr.net/npm/zxing-wasm@3.1.6/dist/reader/zxing_reader.wasm'
];
// 端末の空きが無くて覚えられないときも、画面は必ず出す
const keep = (u, r) => caches.open(CACHE).then(c => c.put(u, r)).catch(() => {});
const find = u => caches.match(u).catch(() => undefined);
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(Promise.all([PAGE].concat(PARTS).map(u =>
    fetch(u, { cache: u === PAGE ? 'no-cache' : 'default', mode: 'cors' }).then(r => r.ok && keep(u, r)).catch(() => {}))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('qr-kako-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const q = e.request;
  if (q.method !== 'GET') return;
  const url = q.url.split(/[?#]/)[0];
  if (q.mode === 'navigate' && (url === PAGE || url === PAGE + 'index.html')){
    const fresh = fetch(PAGE, { cache: 'no-cache' }).then(async r => { if (r.ok) await keep(PAGE, r.clone()); return r; });
    e.waitUntil(fresh.catch(() => {}));
    e.respondWith(find(PAGE).then(hit => hit || fresh));
  } else if (PARTS.includes(url)){
    e.respondWith(find(url).then(hit => hit || fetch(url, { mode: 'cors' }).then(async r => { if (r.ok) await keep(url, r.clone()); return r; })));
  }
});
