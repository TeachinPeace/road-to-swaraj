// Road to Swaraj: offline cache. Bump VERSION whenever the game is updated.
const VERSION='rts-v7';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png',"./assets/music/epic.mp3","./assets/music/level.mp3","./assets/music/menu.mp3","./assets/music/sad.mp3","./assets/sfx/bonk.mp3","./assets/sfx/click.mp3","./assets/sfx/good.mp3","./assets/sfx/land.mp3","./assets/sfx/lathi.mp3","./assets/sfx/pick.mp3","./assets/sfx/select.mp3","./assets/sfx/thud.mp3","./assets/ui/circle.png","./assets/ui/jump.png","./assets/ui/left.png","./assets/ui/right.png","./assets/ui/shield.png","./assets/ui/talk.png","./js/art.js","./js/art2.js","./js/level2.js","./js/engine.js","./js/gandhi.js","./js/levels.js","./js/screens.js","./js/art3.js","./js/level3.js","./js/level3b.js","./js/level3c.js"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==VERSION).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  const u=new URL(e.request.url); const fresh=/\.(html|js|webmanifest)$/.test(u.pathname)||u.pathname.endsWith('/');
  if(fresh){e.respondWith(fetch(e.request).then(res=>{const c=res.clone();caches.open(VERSION).then(x=>x.put(e.request,c));return res}).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))));return;}
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{const c=res.clone();caches.open(VERSION).then(x=>x.put(e.request,c));return res}).catch(()=>caches.match('./index.html'))))});
