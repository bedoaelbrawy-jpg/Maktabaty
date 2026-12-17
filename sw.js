const base=self.registration.scope;
const key='maktabaty-'+base+'-v1';
const home=new URL('index.html',base).href;
const files=['index.html','manifest.webmanifest','icon-192.png','icon-512.png'].map(name=>new URL(name,base).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(key);
 await cache.addAll(files);
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith('maktabaty-'+base+'-v')&&name!==key)await caches.delete(name);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 url.search='';url.hash='';
 const target=url.href===base?home:url.href;
 if(!files.includes(target))return;
 e.respondWith((async()=>{
 const cache=await caches.open(key);
 try{
 const response=await fetch(req);
 if(response.ok&&!response.redirected)await cache.put(target,response.clone());
 if(response.ok)return response;
 return (await cache.match(target))||response;
 }catch{return (await cache.match(target))||Response.error()}
 })());
});
