const CACHE_NAME = "plan-i-den-cache-v33";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.svg",
  "./icon-512.svg"
];

self.addEventListener("install", function (event) {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(ASSETS);
    }).catch(function () {})
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== CACHE_NAME; }).map(function (k) { return caches.delete(k); })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (event) {
  const req = event.request;
  const isHtml = req.mode === "navigate" || (req.url && req.url.endsWith("index.html"));
  if (isHtml) {
    event.respondWith(
      fetch(req).then(function (resp) {
        const copy = resp.clone();
        caches.open(CACHE_NAME).then(function (cache) { cache.put(req, copy); }).catch(function () {});
        return resp;
      }).catch(function () {
        return caches.match("./index.html");
      })
    );
    return;
  }
  event.respondWith(
    caches.match(req).then(function (resp) {
      return resp || fetch(req);
    }).catch(function () {
      return caches.match("./index.html");
    })
  );
});
