/* eslint-disable no-restricted-globals */
const CACHE_NAME = 'malla-ia-v1';
const API_BASE = '/api/v1/malla-proxy/';
const IDB_NAME = 'malla-offline-db';
const IDB_STORE = 'pending_requests';

// Install logic
self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// IndexedDB Helper
function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(IDB_NAME, 1);
    request.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE, { autoIncrement: true });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveRequestToIDB(request) {
  const db = await openDB();
  const tx = db.transaction(IDB_STORE, 'readwrite');
  const clonedReq = request.clone();
  const body = await clonedReq.json();
  
  tx.objectStore(IDB_STORE).add({
    url: request.url,
    method: request.method,
    headers: Object.fromEntries(request.headers.entries()),
    body: body,
    timestamp: Date.now()
  });
  return tx.complete;
}

// Fetch Interceptor
self.addEventListener('fetch', (event) => {
  if (event.request.url.includes(API_BASE) && event.request.method === 'POST') {
    if (!navigator.onLine) {
      // Offline strategy for API calls: Queue in IDB
      event.respondWith(
        (async () => {
          await saveRequestToIDB(event.request);
          return new Response(JSON.stringify({ 
            status: 'offline_queued', 
            message: 'Sin conexión. Tu avance se ha guardado localmente y se sincronizará automáticamente.' 
          }), {
            headers: { 'Content-Type': 'application/json' }
          });
        })()
      );
    }
  }
});

// Sync Logic (triggered when back online logic is handled by client or Background Sync API if supported)
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-evidences') {
    // Logic to replay IDB requests would go here
    console.log('Background sync triggered');
  }
});
