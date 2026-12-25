'use strict';
// Keep sign-in parameters out of the copied link.
const phoneURL = new URL('./', location.href).href;
icons.phone='<rect x="5.5" y="2" width="13" height="20" rx="3"/><path d="M10.5 18.5h3"/>';
const launchedAsApp=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
const phoneOS=()=>/Android/i.test(navigator.userAgent)?'android':/iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)?'ios':'';
let androidPrompt=null,addedHere=false;
function phoneLink(place){
 if(launchedAsApp()||addedHere)return '';
 return btn('phone',icon('phone',18)+(place==='header'?'Get on phone':'Add to Home Screen'),'phoneLink phone-'+place);
}
window.addEventListener('beforeinstallprompt',event=>{
 if(phoneOS()!=='android')return;
 event.preventDefault();
 androidPrompt=event;
 const install=document.querySelector('#androidInstall');
 if(install)install.hidden=false;
});
window.addEventListener('appinstalled',()=>{
 addedHere=true;androidPrompt=null;
 document.querySelectorAll('.phoneLink').forEach(e=>e.remove());
 if(drawer==='phone')show('Setwise added','<p>Open Setwise from your Home Screen and tap Save offline.</p>'+btn('close','Done','cta top wide'));
});
function phoneGuide(os=phoneOS()||'ios'){
 const ios=os==='ios',onPhone=!!phoneOS()||matchMedia('(max-width:760px)').matches;
 const intro=onPhone?'<div class="installBrand"><img src="icons/setwise-180.png" width="54" height="54" alt=""><div><strong>Setwise</strong><p class="small">Your gym planner</p></div></div>':
 '<p>Open this site on your phone. Use Copy Setwise link below to transfer the address. A local preview only works on this computer.</p>';
 const tabs='<div class="btns installTabs">'+btn('phone:ios','iPhone','chip2',pressed(ios))+btn('phone:android','Android','chip2',pressed(!ios))+'</div>';
 const steps=ios?[
  'Open Setwise in <b>Safari</b> and sign in if asked.',
  'Tap <b>Share</b>, then <b>Add to Home Screen</b>. You may find Share under the page menu.',
  'Turn on <b>Open as Web App</b> if shown, then tap <b>Add</b>.'
 ]:[
  'Open Setwise in <b>Chrome</b> and sign in if asked.',
  'Tap <b>⋮</b> and choose <b>Install app</b>, <b>Install and create shortcut</b> or <b>Add to Home screen</b>.',
  'Confirm with <b>Install</b> or <b>Add</b>.'
 ];
 const install=!ios&&phoneOS()==='android'?btn('androidInstall','Install Setwise','cta wide spaced','id="androidInstall"'+(androidPrompt?'':' hidden')):'';
 show(onPhone?'Add to Home Screen':'Get Setwise on your phone',intro+tabs+install+
  '<ol class="installSteps">'+steps.map(s=>'<li>'+s+'</li>').join('')+'</ol>'+
  '<p class="small localNote">Open the new icon while connected. Tap <b>Save offline</b> and wait for <b>Ready offline</b>. Your history stays in that app.</p>'+
  btn('copyPhone','Copy Setwise link','secondary wide top','id="copyPhone"')+
  '<div role="status" id="copyStatus"></div>','phone');
}
async function requestInstall(){
 const evt=androidPrompt;
 if(!evt)return;
 androidPrompt=null;
 document.querySelector('#androidInstall').hidden=true;
 try{await evt.prompt()}catch{if(drawer==='phone')phoneGuide('android')}
}
async function copyPhoneLink(){
 const status=document.querySelector('#copyStatus');
 try{
  await navigator.clipboard.writeText(phoneURL);
  status.textContent='Link copied';
 }catch{
  const field=document.createElement('input');
  field.readOnly=true;field.value=phoneURL;field.setAttribute('aria-label','Setwise link');
  status.replaceChildren('Select and copy this link',field);
  field.focus();field.select();
 }
}
