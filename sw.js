const prefix='franzi:'+self.registration.scope+':';
const files={"weather.bin":"e83334ff09ffbe505d5a574c738df3151f632f2697cefa1632fce2f52e4f2092","180.png":"203e0cd4ae9486a1032494506209b2e61b2c337bb9fa964927c82d510e3dd608","192.png":"9a7ab04a4decb85554ea08806c6b94897c75ca24a657e8a93365238f32e74acd","512.png":"fa525f03bf7e3764a4a3aa108d902baba4b141a742378344bde54f72ec2d8868","manifest.webmanifest":"7481f1a61aa95be032dd2a5a45a5c7d117f90c337daaee76fd969c9d15eb388d","index.html":"4158650cb01de4e06907e989d5c39ade87844782914e8fa2733484cf751bca95"};
const version=prefix+'2026-12-27-9febda88';
const base=self.registration.scope;
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version);
 await Promise.all(Object.entries(files).map(async([name,hash])=>{
  const url=base+name;
  const response=await fetch(url,{cache:'no-store'});
  if(!response.ok)throw Error(name);
  const digest=await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer());
  if(Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')!==hash)throw Error('Unvollständige Version');
  await cache.put(url,response)
 }));
 await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key);
 await self.clients.claim()
})()));
self.addEventListener('fetch',event=>{
 const url=event.request.url.split('?')[0];
 if(!url.startsWith(base))return;
 const name=url.slice(base.length)||'index.html';
 if(Object.hasOwn(files,name))event.respondWith(caches.open(version).then(async cache=>(await cache.match(base+name))||fetch(event.request)))
});
