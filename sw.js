/* BeezyKidz offline cache. Same-origin files only; it never fetches anything else. */
'use strict';
var CACHE = 'beezykidz-v7';
var FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return (k.indexOf('clickety-') === 0 || k.indexOf('beezykidz-') === 0) && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;     // never touch other origins

  if (req.mode === 'navigate') {
    // Fresh page when the network answers within 3 s, the saved copy otherwise.
    e.respondWith(new Promise(function (resolve) {
      var done = false;
      var fallback = function () {
        if (done) return; done = true;
        caches.match('./index.html').then(function (r) { resolve(r || Response.error()); });
      };
      var t = setTimeout(fallback, 3000);
      fetch(req).then(function (res) {
        clearTimeout(t);
        if (done) return;
        done = true;
        if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put('./index.html', copy); }); }
        resolve(res);
      }).catch(function () { clearTimeout(t); fallback(); });
    }));
    return;
  }

  e.respondWith(caches.match(req).then(function (hit) {
    return hit || fetch(req).then(function (res) {
      if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
      return res;
    });
  }));
});
