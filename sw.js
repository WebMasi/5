const CACHE_NAME='teavixo-v5';
const ASSETS=['./','./index.html','./auth.html','./auth.js','./3746592873.html','./styles.css','./app.js','./config.js','./manifest.webmanifest','./assets/favicon.svg','./assets/teavixo-logo.webp','./404.html','./terms.html','./privacy.html','./cookies.html','./legal.css','./legal.js'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('teavixo-')&&key!==CACHE_NAME).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;
  // Network-first: el navegador recibe primero la versión publicada más reciente.
  event.respondWith(fetch(event.request).then(response=>{
    if(response&&response.ok){const copy=response.clone();caches.open(CACHE_NAME).then(cache=>cache.put(event.request,copy));}
    return response;
  }).catch(()=>caches.match(event.request).then(cached=>cached||caches.match('./404.html'))));
});
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(windows=>{
    const existing=windows.find(client=>client.url.includes(self.location.origin));
    return existing?existing.focus():self.clients.openWindow(event.notification.data?.url||'./');
  }));
});
