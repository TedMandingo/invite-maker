// The edition names the immutable film pieces. The HTML always comes from the site.
const edition = 'lilac-waltz-master-v1';
const directory = new URL('assets/waltz-master-v1/', self.registration.scope);
const film = new URL('assets/waltz/original.mp4', self.registration.scope);
const sizes = [592969,1211335,1545017,1356270,1450234,1481564,1508343,1506938,1631146,1709534,1747744,1567650,1242368,809098,46457];
const total = sizes.reduce((sum, size) => sum + size, 0);
const inflight = new Map();
const cacheReady = caches.open(edition).catch(() => null);
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

async function readPart(index) {
  const url = new URL(String(index).padStart(2, '0') + '.mp4', directory);
  const cache = await cacheReady;
  const hit = await cache?.match(url);
  if (hit) return new Uint8Array(await hit.arrayBuffer());
  const response = await fetch(url, {cache:'no-cache'});
  if (!response.ok) throw Error('Film transfer interrupted');
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes.length !== sizes[index]) throw Error('Incomplete film');
  if (cache) {
    try { await cache.put(url, new Response(bytes, {headers:{'Content-Type':'video/mp4'}})); } catch {}
  }
  return bytes;
}
function part(index) {
  if (!inflight.has(index)) inflight.set(index, readPart(index).finally(() => inflight.delete(index)));
  return inflight.get(index);
}
function rangeResponse(request) {
  const range = request.headers.get('Range');
  const match = range && /^bytes=(\d*)-(\d*)$/.exec(range);
  let start = 0, end = total - 1;
  if (range) {
    if (!match || (!match[1] && !match[2])) return new Response(null, {status:416,headers:{'Content-Range':'bytes */'+total}});
    start = match[1] ? Number(match[1]) : Math.max(0, total - Number(match[2]));
    if (match[1] && match[2]) end = Math.min(end, Number(match[2]));
    if (!Number.isSafeInteger(start) || start > end) return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+total}});
  }
  const headers = {'Content-Type':'video/mp4','Accept-Ranges':'bytes','Content-Length':String(end-start+1)};
  if (range) headers['Content-Range'] = 'bytes '+start+'-'+end+'/'+total;
  let index = 0, offset = 0, cancelled = false;
  while (offset + sizes[index] <= start) offset += sizes[index++];
  const stream = new ReadableStream({
    async pull(controller) {
      const bytes = await part(index);
      if (cancelled) return;
      controller.enqueue(bytes.subarray(Math.max(0,start-offset), Math.min(bytes.length,end-offset+1)));
      offset += bytes.length;
      index++;
      if (offset > end) controller.close();
    },
    cancel() { cancelled = true; }
  });
  return new Response(stream, {status:range ? 206 : 200,headers});
}
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== film.origin) return;
  if (url.pathname === film.pathname && url.search === '?edition=master-v1') {
    event.respondWith(rangeResponse(request));
  } else if (url.href.startsWith(directory.href)) {
    const file = url.href.slice(directory.href.length);
    if (!/^\d{2}\.mp4$/.test(file)) return;
    const index = Number(file.slice(0, 2));
    if (index < sizes.length) event.respondWith(part(index).then(bytes => new Response(bytes, {headers:{'Content-Type':'video/mp4','Content-Length':String(bytes.length)}})));
  }
});
