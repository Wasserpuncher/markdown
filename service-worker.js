// Markdown Notebook Service Worker
// Version: 1.0
// Purpose: Enable offline functionality and caching

const CACHE_VERSION = 'markdown-notebook-v1.0';
const CACHE_URLS = [
    '/',
    '/index.html',
    '/styles.css',
    '/app.js',
    '/manifest.json',
    'https://cdn.jsdelivr.net/npm/marked/marked.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/highlight.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/atom-one-dark.min.css',
    'https://cdnjs.cloudflare.com/ajax/libs/dompurify/3.0.6/purify.min.js'
];

// Install event: Cache essential files
self.addEventListener('install', event => {
    console.log('[Service Worker] Installing...');
    event.waitUntil(
        caches.open(CACHE_VERSION).then(cache => {
            console.log('[Service Worker] Caching app shell');
            // Cache only essential local files, not external CDN files
            return cache.addAll([
                '/',
                '/index.html',
                '/styles.css',
                '/app.js',
                '/manifest.json'
            ]).catch(err => {
                console.warn('[Service Worker] Cache addAll failed:', err);
                // Continue despite caching errors
            });
        })
    );
    self.skipWaiting();
});

// Activate event: Clean up old caches
self.addEventListener('activate', event => {
    console.log('[Service Worker] Activating...');
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheName !== CACHE_VERSION) {
                        console.log('[Service Worker] Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
    self.clients.claim();
});

// Fetch event: Serve from cache, fallback to network
self.addEventListener('fetch', event => {
    const url = new URL(event.request.url);

    // Only handle http/https requests
    if (!url.protocol.startsWith('http')) {
        return;
    }

    // Different strategies for different types of requests
    if (event.request.method === 'GET') {
        // Cache-first strategy for API calls and assets
        if (url.hostname.includes('cdn.jsdelivr.net') ||
            url.hostname.includes('cdnjs.cloudflare.com')) {
            event.respondWith(
                caches.match(event.request).then(response => {
                    if (response) {
                        return response;
                    }
                    return fetch(event.request).then(response => {
                        // Cache successful responses
                        if (response.ok) {
                            const cache = caches.open(CACHE_VERSION);
                            cache.then(c => c.put(event.request, response.clone()));
                        }
                        return response;
                    }).catch(() => {
                        // Return offline page if available
                        return caches.match('/index.html');
                    });
                })
            );
        } else {
            // Network-first strategy for app files
            event.respondWith(
                fetch(event.request)
                    .then(response => {
                        // Cache successful responses
                        if (response.ok && response.status === 200) {
                            const cache = caches.open(CACHE_VERSION);
                            cache.then(c => c.put(event.request, response.clone()));
                        }
                        return response;
                    })
                    .catch(() => {
                        // Fallback to cache when network fails
                        return caches.match(event.request).then(response => {
                            return response || caches.match('/index.html');
                        });
                    })
            );
        }
    }
});

// Handle messages from clients
self.addEventListener('message', event => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }

    if (event.data && event.data.type === 'CLEAR_CACHE') {
        caches.keys().then(cacheNames => {
            cacheNames.forEach(cacheName => {
                caches.delete(cacheName);
            });
        });
    }
});

// Periodic background sync for data sync (future feature)
self.addEventListener('sync', event => {
    if (event.tag === 'sync-notes') {
        // Sync notes when connection is restored
        event.waitUntil(
            (async () => {
                try {
                    // Sync logic would go here
                    console.log('[Service Worker] Syncing notes...');
                } catch (err) {
                    console.error('[Service Worker] Sync failed:', err);
                }
            })()
        );
    }
});

// Push notifications (future feature)
self.addEventListener('push', event => {
    if (event.data) {
        const options = {
            body: event.data.text(),
            icon: '/icon-192.png',
            badge: '/icon-192.png',
            tag: 'notification',
            requireInteraction: false
        };

        event.waitUntil(
            self.registration.showNotification('Markdown Notebook', options)
        );
    }
});

// Notification click handler
self.addEventListener('notificationclick', event => {
    event.notification.close();
    event.waitUntil(
        clients.matchAll({ type: 'window' }).then(clientList => {
            // Check if there's already a window/tab with the target URL open
            for (let i = 0; i < clientList.length; i++) {
                const client = clientList[i];
                if (client.url === '/' && 'focus' in client) {
                    return client.focus();
                }
            }
            // If not, open a new window/tab with the target URL
            if (clients.openWindow) {
                return clients.openWindow('/');
            }
        })
    );
});

console.log('[Service Worker] Loaded successfully');
