const version='ds-public-v1',core=['/','/resources.js','/ds192.png','/ds512.png','/app.webmanifest'],allow=new Set([...core,'/gallery.js','/profile-qr.png','/portrait.webp','/Dharmendra-Shukla.vcf']);
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(core))));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==location.origin||!allow.has(u.pathname))return;
 e.respondWith((async()=>{
 const c=await caches.open(version);
 try{
 const res=await fetch(r);
 if(res.ok&&!res.redirected)await c.put(u.pathname,res.clone()).catch(()=>{});
 return res
 }catch{return (await c.match(u.pathname))||Response.error()}
 })())
})
