// The only network requests here are for the versioned static file list.
// Sessions, cookies, callbacks, links to other sites and URL parameters never
// enter the offline copy. The app saves workout logs separately on the device.
const PREFIX='setwise-offline-',NAME=PREFIX+VERSION,ROOT=self.registration.scope;
const pathFor=file=>new URL(file,ROOT).href;
const allowed=new Set(FILES.map(([file])=>pathFor(file)));
const index=pathFor('index.html');
const total=FILES.reduce((n,f)=>n+f[3],0);
let received=0,reported=-1;
async function report(state){
 const percent=Math.min(99,Math.floor(100*received/total));
 if(state==='saving'&&percent<reported+2)return;
 reported=percent;
 const windows=await self.clients.matchAll({includeUncontrolled:true,type:'window'});
 for(const client of windows)client.postMessage({channel:'setwise-files',state,percent,version:VERSION});
}
const encodeHash=buffer=>Array.from(new Uint8Array(buffer),n=>n.toString(16).padStart(2,'0')).join('');
async function storeFile(cache,old,[file,checksum,type,size]){
 const url=pathFor(file);
 // Reuse only known bytes from a prior release on the same device.
 const cached=old&&await old.match(url);
 if(cached&&cached.headers.get('X-Setwise-Asset')===checksum){
  await cache.put(url,cached);
 }else{
  const res=await fetch(url,{mode:'same-origin',credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(45000)});
  if(res.status!==200||res.redirected)throw Error('Unavailable asset');
  const bytes=await res.arrayBuffer();
  if(bytes.byteLength!==size||encodeHash(await crypto.subtle.digest('SHA-256',bytes))!==checksum)throw Error('Asset changed');
  // Store only the asset and known metadata, never authentication headers.
  await cache.put(url,new Response(bytes,{headers:{'Content-Type':type,'X-Setwise-Asset':checksum}}));
 }
 received+=size;
 await report('saving');
}
async function installCopy(){
 const names=await caches.keys();
 const prior=names.find(n=>n.startsWith(PREFIX)&&n!==NAME);
 const old=prior?await caches.open(prior):null;
 const cache=await caches.open(NAME);
 let pos=0,failed=false;
 async function job(){
  while(!failed&&pos<FILES.length){
   const file=FILES[pos++];
   try{await storeFile(cache,old,file)}catch{
    if(failed)return;
    try{await storeFile(cache,old,file)}catch{failed=true}
   }
  }
 }
 await report('saving');
 await Promise.all(Array.from({length:6},job));
 if(failed)throw Error('Incomplete download');
 // Commit the launch page last. Failed updates leave the previous copy intact.
 await cache.put(index,new Response(SHELL,{headers:{
  'Content-Type':'text/html; charset=utf-8','X-Setwise-Asset':VERSION,
  'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'self'; frame-ancestors 'self'; form-action 'self'"
 }}));
 await self.skipWaiting();
}
self.addEventListener('install',event=>event.waitUntil(installCopy().catch(async error=>{
 await caches.delete(NAME);
 await report('failed');
 throw error;
})));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim();
 const names=await caches.keys();
 await Promise.all(names.filter(n=>n.startsWith(PREFIX)&&n!==NAME).map(n=>caches.delete(n)));
 await report('ready');
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const url=req.url;
 const home=req.mode==='navigate'&&(url===ROOT||url===index);
 if(!home&&!allowed.has(url))return;
 event.respondWith((async()=>{
  const res=await caches.match(home?index:url,{cacheName:NAME}).catch(()=>null);
  return res||fetch(req);
 })());
});
self.addEventListener('message',event=>{
 if(event.data?.type!=='setwise-status'||!event.ports[0])return;
 event.waitUntil((async()=>{
  const cache=await caches.open(NAME);
  const entries=new Set((await cache.keys()).map(req=>req.url));
  const complete=entries.has(index)&&[...allowed].every(url=>entries.has(url));
  event.ports[0].postMessage({complete,version:VERSION});
 })());
});
