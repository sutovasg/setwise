'use strict';
// Enable a local copy only after a deliberate choice on this device.
const offline=(()=>{
 const swPath=new URL('sw.js',location.href);
 const onDevice=!!document.querySelector('meta[name="setwise-copy"]');
 const supported=isSecureContext&&'serviceWorker' in navigator&&'caches' in window;
 const service=supported?navigator.serviceWorker:null;
 const owned=w=>w?.scriptURL?.split('?')[0]===swPath.href;
 const prefix='setwise-offline-';
 const labels={new:'Save offline',saving:'Saving offline',ready:'Ready offline',failed:'Retry offline setup',removing:'Removing copy',unsupported:'Offline setup'};
 let state=supported?'new':'unsupported',percent=0,job=0;
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" aria-hidden="true">';
 function label(){
  return svg+(state==='ready'?'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>':'<path d="M5 16v3a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3M12 4v11m-4-4 4 4 4-4"/>')+'</svg>'+labels[state]+(state==='saving'?' · '+percent+'%':'');
 }
 function button(){
  return btn('offline',label(),'offlineLink', 'data-state="'+state+'"');
 }
 function paint(){
  for(const el of document.querySelectorAll('.offlineLink')){
   el.dataset.state=state;el.innerHTML=label();
  }
  if(drawer==='offline'&&sheet.open){
   const progress=Q('#offlineProgress');
   if(state==='saving'&&progress){progress.value=percent;Q('#offlinePercent').textContent=percent+'%'}
   else panel();
  }
 }
 function change(s){state=s;paint()}
 function panel(){
  let body='';
  if(state==='saving'){
   body='<div class="between"><b>Saving Setwise</b><b class="lime" id="offlinePercent">'+percent+'%</b></div><progress id="offlineProgress" max="100" value="'+percent+'"></progress><p>Keep Setwise open while the exercise photos download. You can plan a workout in the meantime.</p>'+btn('close','Back to Setwise','secondary wide top');
  }else if(state==='ready'){
   body='<p class="offlineSuccess">'+label()+'</p><p>'+(onDevice?'You opened the copy saved on this device.':'Your copy is saved. Close and reopen Setwise to use it.')+'</p><p>You can plan, view photos and track sets without a connection. External articles still need internet.</p><p class="small">Your workouts stay here. Clearing site data can erase them and the offline copy.</p>'+btn('close','Done','cta wide top')+btn('removeOffline','Remove offline copy','quiet wide top');
  }else if(state==='unsupported'){
   body='<p>Open the private Setwise link in Safari or Chrome, add it to your Home Screen and try again from the new icon. Offline storage needs a supported browser with site data enabled.</p>'+btn('close','Close guide','secondary wide top');
  }else if(state==='removing'){
   body='<p>Removing the saved app and photos…</p>';
  }else{
   const guide=!launchedAsApp()&&phoneOS()?'<p class="offlineTip">For the Home Screen app, open its icon first and save the copy there.</p>':'';
   body=(state==='failed'?'<p class="offlineTip">The copy is incomplete. Check your connection, free space and sign-in, then retry. Your workouts are unchanged.</p>':'')+
    '<div class="offlineIntro"><img src="icons/setwise-180.png" alt="" width="56" height="56"><div><b>Setwise</b><p class="small">About 18 MB on this device</p></div></div>'+
    '<p>Save the planner, timers, exercise demos and your gym photos. Open Setwise without a signal.</p>'+guide+
    '<p class="small">Use a personal device. Anyone with access to this browser or app can open the saved copy, even when signed out.</p>'+
    btn('saveOffline',state==='failed'?'Try again':'Save on this device','cta wide top')+
    (!launchedAsApp()&&phoneOS()?btn('phone','Add to Home Screen','quiet wide spaced'):'');
  }
  show('Offline access',body,'offline');
 }
 async function getOurs(){
  const reg=await service.getRegistration(swPath.href);
  if(!reg)return null;
  if(!owned(reg.installing||reg.waiting||reg.active))throw Error('Other registration');
  return reg;
 }
 function check(worker){
  return new Promise(resolve=>{
   const channel=new MessageChannel();
   const timeout=setTimeout(()=>{channel.port1.close();resolve(false)},5500);
   channel.port1.onmessage=e=>{clearTimeout(timeout);channel.port1.close();resolve(e.data?.complete===true)};
   worker.postMessage({type:'setwise-status'},[channel.port2]);
  });
 }
 async function verify(){
  if(!supported||state==='removing')return;
  const id=++job;
  try{
   const reg=await getOurs();
   if(id!==job)return;
   if(reg?.installing||reg?.waiting){
    const pending=reg.installing||reg.waiting;
    change('saving');
    pending.addEventListener('statechange',()=>{
     if(['redundant','activated'].includes(pending.state))verify();
    });
    return;
   }
   if(!reg?.active){
    change(state==='saving'||state==='failed'||onDevice?'failed':'new');
    return;
   }
   const saved=await check(reg.active);
   if(id===job)change(saved?'ready':'failed');
  }catch{if(id===job)change('failed')}
 }
 async function saveCopy(){
  if(!supported||!['new','failed'].includes(state))return;
  const id=++job;
  percent=0;change('saving');
  try{
   const reg=await getOurs();
   if(id!==job)return;
   if(!reg?.installing&&!reg?.waiting){
    // A fresh script version also repairs a partially evicted copy.
    const attempt=new URL(swPath);
    attempt.searchParams.set('install',String(Date.now()));
    await service.register(attempt.href,{scope:'./',updateViaCache:'none'});
   }
   await verify();
  }catch{if(id===job)change('failed')}
 }
 function confirmRemoval(){
  show('Remove offline copy?','<p>This removes the app files and photos saved for offline use. Your workout history and settings stay on this device. You’ll need a connection to reopen Setwise.</p>'+btn('dropOffline','Remove copy','dangerBtn wide top')+btn('close','Cancel','quiet wide top'));
 }
 async function remove(){
  if(!supported)return;
  ++job;
  change('removing');
  try{
   const reg=await getOurs();
   if(reg)await reg.unregister();
   for(const name of await caches.keys())if(name.startsWith(prefix))await caches.delete(name);
   change('new');
   close();note('Offline copy removed. Workout history kept.');
  }catch{
   change('failed');
   show('Couldn’t remove the copy','<p>Close other Setwise windows and try again.</p>'+btn('dropOffline','Retry removal','secondary wide top'));
  }
 }
 if(supported){
  service.addEventListener('message',e=>{
   if(!owned(e.source)||e.data?.channel!=='setwise-files'||state==='removing')return;
   if(e.data.state==='saving'){percent=e.data.percent;change('saving')}
   else if(e.data.state==='ready')verify();
   else if(e.data.state==='failed'){change('failed');if(owned(service.controller))verify()}
  });
  window.addEventListener('load',verify,{once:true});
  window.addEventListener('pageshow',e=>{if(e.persisted)verify()});
 }
 return {button,panel,saveCopy,confirmRemoval,remove};
})();
