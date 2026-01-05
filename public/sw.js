// Service Worker for BetGroupGlobal Website
// Implements aggressive caching for performance optimization

const CACHE_NAME = 'betgroup-v1.0.0';
const STATIC_CACHE_NAME = `${CACHE_NAME}-static`;
const DYNAMIC_CACHE_NAME = `${CACHE_NAME}-dynamic`;
const MAX_DYNAMIC_CACHE_SIZE = 50;

// Assets to cache on install
const STATIC_ASSETS = [
  '/',
  '/manifest.json',
  '/file.svg',
  '/next.svg',
  '/vercel.svg',
  '/globe.svg',
  '/window.svg',
  // Add other critical static assets
];

// Routes that should be cached dynamically
const CACHE_ROUTES = [
  '/',
  '/api/payment/create',
];

// Routes that should never be cached
const NO_CACHE_ROUTES = [
  '/api/analytics',
  '/api/tracking',
];

// Utility function to limit cache size
async function limitCacheSize(cacheName, maxSize) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  
  if (keys.length > maxSize) {
    const keysToDelete = keys.slice(0, keys.length - maxSize);
    await Promise.all(keysToDelete.map(key => cache.delete(key)));
  }
}

// Install event - cache static assets
self.addEventListener('install', event => {
  console.log('[SW] Installing service worker...');
  
  event.waitUntil(
    (async () => {
      try {
        const staticCache = await caches.open(STATIC_CACHE_NAME);
        console.log('[SW] Caching static assets...');
        
        // Cache static assets with error handling
        const cachePromises = STATIC_ASSETS.map(async asset => {
          try {
            const response = await fetch(asset);
            if (response.ok) {
              await staticCache.put(asset, response);
              console.log(`[SW] Cached: ${asset}`);
            }
          } catch (error) {
            console.warn(`[SW] Failed to cache ${asset}:`, error);
          }
        });
        
        await Promise.all(cachePromises);
        console.log('[SW] Static assets cached successfully');
        
        // Skip waiting to activate immediately
        self.skipWaiting();
      } catch (error) {
        console.error('[SW] Install failed:', error);
      }
    })()
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
  console.log('[SW] Activating service worker...');
  
  event.waitUntil(
    (async () => {
      try {
        // Clean up old caches
        const cacheNames = await caches.keys();
        const oldCaches = cacheNames.filter(name => 
          name.startsWith('betgroup-') && 
          name !== STATIC_CACHE_NAME && 
          name !== DYNAMIC_CACHE_NAME
        );
        
        await Promise.all(oldCaches.map(name => {
          console.log(`[SW] Deleting old cache: ${name}`);
          return caches.delete(name);
        }));
        
        // Take control of all clients
        await self.clients.claim();
        console.log('[SW] Service worker activated successfully');
      } catch (error) {
        console.error('[SW] Activation failed:', error);
      }
    })()
  );
});

// Fetch event - implement caching strategies
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  
  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }
  
  // Skip chrome-extension and other non-http(s) requests
  if (!url.protocol.startsWith('http')) {
    return;
  }
  
  // Skip no-cache routes
  if (NO_CACHE_ROUTES.some(route => url.pathname.startsWith(route))) {
    return;
  }
  
  event.respondWith(handleFetch(request));
});

async function handleFetch(request) {
  const url = new URL(request.url);
  
  try {
    // Strategy 1: Cache First for static assets
    if (isStaticAsset(url)) {
      return await cacheFirst(request);
    }
    
    // Strategy 2: Network First for API routes
    if (isApiRoute(url)) {
      return await networkFirst(request);
    }
    
    // Strategy 3: Stale While Revalidate for pages
    if (isPageRoute(url)) {
      return await staleWhileRevalidate(request);
    }
    
    // Strategy 4: Network First for everything else
    return await networkFirst(request);
    
  } catch (error) {
    console.error('[SW] Fetch error:', error);
    
    // Fallback to cache or offline page
    return await getCachedResponse(request) || createOfflineResponse();
  }
}

// Cache First Strategy
async function cacheFirst(request) {
  const cachedResponse = await getCachedResponse(request);
  
  if (cachedResponse) {
    return cachedResponse;
  }
  
  const networkResponse = await fetch(request);
  
  if (networkResponse.ok) {
    const cache = await caches.open(STATIC_CACHE_NAME);
    await cache.put(request, networkResponse.clone());
  }
  
  return networkResponse;
}

// Network First Strategy
async function networkFirst(request) {
  try {
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok && request.url.startsWith(self.location.origin)) {
      const cache = await caches.open(DYNAMIC_CACHE_NAME);
      await cache.put(request, networkResponse.clone());
      await limitCacheSize(DYNAMIC_CACHE_NAME, MAX_DYNAMIC_CACHE_SIZE);
    }
    
    return networkResponse;
  } catch (error) {
    console.log('[SW] Network failed, trying cache...', error);
    return await getCachedResponse(request) || createOfflineResponse();
  }
}

// Stale While Revalidate Strategy
async function staleWhileRevalidate(request) {
  const cache = await caches.open(DYNAMIC_CACHE_NAME);
  const cachedResponse = await cache.match(request);
  
  // Start network request in background
  const networkPromise = fetch(request).then(async response => {
    if (response.ok) {
      await cache.put(request, response.clone());
      await limitCacheSize(DYNAMIC_CACHE_NAME, MAX_DYNAMIC_CACHE_SIZE);
    }
    return response;
  }).catch(error => {
    console.warn('[SW] Background fetch failed:', error);
  });
  
  // Return cached response immediately if available
  if (cachedResponse) {
    networkPromise; // Continue in background
    return cachedResponse;
  }
  
  // Wait for network if no cache available
  return await networkPromise || createOfflineResponse();
}

// Helper functions
function isStaticAsset(url) {
  return /\.(js|css|svg|png|jpg|jpeg|gif|webp|woff2?|ttf|eot|ico)$/i.test(url.pathname) ||
         url.pathname.startsWith('/_next/static/');
}

function isApiRoute(url) {
  return url.pathname.startsWith('/api/');
}

function isPageRoute(url) {
  return url.origin === self.location.origin && 
         !isStaticAsset(url) && 
         !isApiRoute(url);
}

async function getCachedResponse(request) {
  const staticCache = await caches.open(STATIC_CACHE_NAME);
  const staticResponse = await staticCache.match(request);
  
  if (staticResponse) {
    return staticResponse;
  }
  
  const dynamicCache = await caches.open(DYNAMIC_CACHE_NAME);
  return await dynamicCache.match(request);
}

function createOfflineResponse() {
  return new Response(
    `
    <!DOCTYPE html>
    <html>
      <head>
        <title>Offline - BetGroupGlobal</title>
        <style>
          body { 
            font-family: system-ui, sans-serif; 
            text-align: center; 
            padding: 2rem;
            background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
            color: white;
            margin: 0;
            height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-direction: column;
          }
          .offline-icon { font-size: 4rem; margin-bottom: 1rem; }
          h1 { color: #ed6b2b; margin-bottom: 0.5rem; }
          p { color: #ccc; margin-bottom: 2rem; }
          button { 
            background: #ed6b2b; 
            border: none; 
            padding: 1rem 2rem; 
            border-radius: 0.5rem; 
            color: white; 
            cursor: pointer;
            font-size: 1rem;
          }
          button:hover { background: #de5221; }
        </style>
      </head>
      <body>
        <div class="offline-icon">🌐</div>
        <h1>You're Offline</h1>
        <p>Please check your internet connection and try again.</p>
        <button onclick="window.location.reload()">Retry</button>
      </body>
    </html>
    `,
    {
      status: 200,
      headers: {
        'Content-Type': 'text/html',
        'Cache-Control': 'no-store'
      }
    }
  );
}

// Background sync for failed requests (optional)
self.addEventListener('sync', event => {
  if (event.tag === 'background-sync') {
    event.waitUntil(doBackgroundSync());
  }
});

async function doBackgroundSync() {
  console.log('[SW] Performing background sync...');
  // Implement background sync logic here if needed
}

// Push notifications (optional)
self.addEventListener('push', event => {
  if (event.data) {
    const options = {
      body: event.data.text(),
      icon: '/file.svg',
      badge: '/file.svg',
      vibrate: [100, 50, 100],
      data: {
        dateOfArrival: Date.now(),
        primaryKey: '2'
      },
      actions: [
        {
          action: 'explore',
          title: 'Explore',
          icon: '/file.svg'
        },
        {
          action: 'close',
          title: 'Close',
          icon: '/file.svg'
        }
      ]
    };
    
    event.waitUntil(
      self.registration.showNotification('BetGroupGlobal', options)
    );
  }
});

console.log('[SW] Service worker script loaded successfully');