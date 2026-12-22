/* Service worker de Menkaah Budget. Réseau d'abord, copie locale hors connexion ou si le réseau traîne.
   Ne touche jamais aux données. Ne supprime que ses propres caches (adresse partagée avec d'autres applications). */
const PREFIXE='menkaah-budget-',V=PREFIXE+'v1.0.0',MARQUEUR='name="menkaah-budget"';
const FICHIERS=['index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FICHIERS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(PREFIXE)&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;e.respondWith(repondre(q,e))});
async function repondre(q,e){
 const page=q.mode==='navigate',cle=page?'index.html':q,c=await caches.open(V),copie=await c.match(cle);
 const reseau=(async()=>{const r=await fetch(q.url,{cache:'no-cache'});
  if(!r.ok||(page&&(r.redirected||!(await r.clone().text()).includes(MARQUEUR))))throw new Error('réponse refusée');
  await c.put(cle,r.clone());return r})();
 e.waitUntil(reseau.catch(()=>{}));
 if(!copie)return reseau.catch(()=>Response.error());
 return Promise.race([reseau,new Promise(f=>setTimeout(()=>f(copie),3000))]).catch(()=>copie)}
