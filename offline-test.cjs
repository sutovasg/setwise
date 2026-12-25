'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root='https://setwise.test/',store=new Map(),events={};
const ctx={URL,Response,crypto,AbortSignal,clients:null,
 self:{registration:{scope:root},clients:{matchAll:async()=>[],claim:async()=>{}},skipWaiting:async()=>{},addEventListener:(k,f)=>events[k]=f},
 caches:{
  keys:async()=>[...store.keys()],
  delete:async k=>store.delete(k),
  match:async(u,o)=>store.get(o.cacheName)?.get(u)?.clone(),
  open:async k=>{
   if(!store.has(k))store.set(k,new Map());
   const m=store.get(k);
   return {put:async(u,r)=>m.set(u,r),keys:async()=>[...m.keys()].map(url=>({url})),match:async u=>m.get(u)?.clone()}
  }
 }
};
const file=name=>fs.readFileSync(path.join(__dirname,'dist',name));
function load(src){
 vm.runInNewContext('(()=>{\n'+src+'\nself.resources=FILES;})()',ctx);
}
const invoke=(key,options={})=>new Promise((resolve,reject)=>events[key]({...options,waitUntil:p=>p.then(resolve,reject)}));
function lookup(url,mode='navigate',method='GET'){
 let response;
 events.fetch({request:{url,mode,method},respondWith:f=>response=f});
 return response;
}
(async()=>{
 const src=file('sw.js').toString();
 load(src);
 const normal=async url=>new Response(file(new URL(url).pathname.slice(1)));
 ctx.fetch=normal;
 await invoke('install');await invoke('activate');
 ctx.fetch=async()=>{throw Error('No network')};
 assert.match(await (await lookup(root)).text(),/setwise-copy/);
 for(const [url] of ctx.self.resources){
  const response=await lookup(root+url,'cors');
  assert.deepEqual(Buffer.from(await response.arrayBuffer()),file(url));
 }
 for(const url of ['callback','signin','?code=test','signout','index.html?auth=1','unrelated.json'])assert.equal(lookup(root+url),undefined);
 assert.equal(lookup(root,'navigate','POST'),undefined);
 assert.equal(lookup('https://other.test/'),undefined);
 const deployed=new Map(store);
 const damaged=src.replace(/^const VERSION="[^"]*"/m,'const VERSION="damaged"').replace(ctx.self.resources[0][1],'wrong');
 load(damaged);
 ctx.fetch=async()=>new Response('<html>Sign in</html>');
 await assert.rejects(invoke('install'),/Incomplete download/);
 assert.deepEqual([...deployed.keys()],[...store.keys()]);
 console.log('Cached launch and all files verified. External, login and POST requests excluded. Broken update preserved the working copy.');
})().catch(e=>{console.error(e);process.exitCode=1});
