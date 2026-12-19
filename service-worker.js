// ============================================
// Volleyball Scout Service Worker
// ============================================

// IMPORTANT:
// Increment this version whenever deploying
// updated application files.

const CACHE_VERSION = "1.0.15";

const CACHE_PREFIX = "volleyball-scout-";

const CACHE_NAME =
  `${CACHE_PREFIX}${CACHE_VERSION}`;

// ============================================
// Application Files
// ============================================

const FILES_TO_CACHE = [
  "./",
  "./index.html",
  "./manifest.json",

  // Application icons
  "./icons/favicon-32.png",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",

  // Styles
  "./css/styles.css",

  // JavaScript
  "./js/app.js",
  "./js/storage.js",
  "./js/reports.js",
  "./js/scouting.js",
  "./js/mtp.js",
  "./js/backup.js"
];

// ============================================
// Install
// ============================================

self.addEventListener("install", event => {

  console.log(
    "Installing Volleyball Scout:",
    CACHE_VERSION
  );

  event.waitUntil(

    caches.open(CACHE_NAME)
      .then(cache => {

        const requests = FILES_TO_CACHE.map(
          file => new Request(file, {
            cache: "reload"
          })
        );

        return cache.addAll(requests);

      })

  );

});

// ============================================
// Activate
// ============================================

self.addEventListener("activate", event => {

  console.log(
    "Activating Volleyball Scout:",
    CACHE_VERSION
  );

  event.waitUntil(

    caches.keys()
      .then(cacheNames => {

        return Promise.all(

          cacheNames.map(cacheName => {

            if (
              cacheName.startsWith(CACHE_PREFIX) &&
              cacheName !== CACHE_NAME
            ) {

              console.log(
                "Removing old cache:",
                cacheName
              );

              return caches.delete(cacheName);

            }

            return Promise.resolve();

          })

        );

      })
      .then(() => self.clients.claim())

  );

});

// ============================================
// Fetch
// ============================================

self.addEventListener("fetch", event => {

  const request = event.request;

  // Only handle GET requests
  if (request.method !== "GET") {
    return;
  }

  const url = new URL(request.url);

  // Do not intercept external resources
  if (url.origin !== self.location.origin) {
    return;
  }

  event.respondWith(

    caches.open(CACHE_NAME)
      .then(async cache => {

        // Check current version's cache
        const cachedResponse =
          await cache.match(request);

        if (cachedResponse) {
          return cachedResponse;
        }

        // Otherwise use network
        return fetch(request);

      })

  );

});

/// ============================================
// Service Worker Messages
// ============================================

self.addEventListener("message", event => {

  if (!event.data) {
    return;
  }

  // =====================================
  // Activate Waiting Update
  // =====================================

  if (event.data.type === "SKIP_WAITING") {

    event.waitUntil(self.skipWaiting());
    return;

  }

  // =====================================
  // Return Application Version
  // =====================================

  if (event.data.type === "GET_VERSION") {

    const replyPort = event.ports[0];

    if (replyPort) {

      replyPort.postMessage({
        version: CACHE_VERSION
      });

    }

  }

});