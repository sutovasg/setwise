'use strict';
let inventory=null;
const stationName=key=>stations[key][0];
const stationPhotos=key=>key==='pulldown'?['pulldown','pulldown-full','pulldown-angle']:[key];
function stationImage(key,lazy=true){
 return '<img '+(lazy?'loading="lazy" ':'')+'decoding="async" src="gym/'+key+'.jpg" alt="">'
}
function gymSummary(p){
 const n=p.stations.length;
 return [n+' machine'+(n===1?'':'s'),p.extras.includes(2)?'dumbbells':'',p.extras.includes(3)?'bodyweight':''].filter(Boolean).join(' · ')
}
function gymBanner(){
 const settings=gymDefaults(c),n=settings.stations.length;
 const stack=['pulldown-full','press','hips'].map(k=>stationImage(k,false)).join('');
 return '<div class="gymBanner '+(c.gym?'usingGym':'')+'">'+
 btn('mygym','<span class="stackPhotos">'+stack+'</span><span>My gym<small>'+n+' machine'+(n===1?'':'s')+' · Manage</small></span>','manageGym',aria('Manage My gym, '+gymSummary(settings)))+
 btn('gymtoggle',(c.gym?'On':'Off')+'<span class="switchTrack"><i></i></span>','gymToggle','role="switch" aria-label="Use My gym" aria-checked="'+!!c.gym+'"')+'</div>'
}
function toggleGym(){
 if(!c.gym)Object.assign(c,gymDefaults(c));
 c.gym=!c.gym;
 save();render();
}
function openGym(){
 inventory=gymDefaults(c);
 show('My gym','<div id="inventory"></div>','mygym');
 drawGym()
}
function drawGym(){
 const y=sheet.scrollTop,p=inventory;
 const extra=(i,name)=>btn('gymextra:'+i,(p.extras.includes(i)?icon('check',16):'')+name,'chip2',pressed(p.extras.includes(i)));
 const groupsOfStations=[['Chest & shoulders',['chest','press','pec','incline','shoulder']],['Back & arms',['pulldown','row','low','biceps']],['Legs & glutes',['seated','angled','curl','step','kick','hips']]];
 function line(k){
  const [name,activity]=stations[k],on=p.stations.includes(k);
  const box='<span class="mark">'+(on?icon('check',17):'')+'</span>';
  return '<div class="stationLine">'+btn('station:'+k,box+'<span>'+name+'<small>'+activity+'</small></span>','stationChoice','role="checkbox" aria-checked="'+on+'" '+aria(name))+
  btn('machine:'+k,'<span class="stationThumb">'+stationImage(k)+'</span>'+icon('zoom',15),'stationZoom',aria('View '+name+' label'))+'</div>'
 }
 Q('#inventory').innerHTML='<p>Tick the machines you can use. Tap a photo for instructions. Your choices stay saved on this device.</p>'+
 '<div class="stationGroup">Other equipment</div><div class="row extras">'+extra(2,'Dumbbells + bench')+extra(3,'Bodyweight')+'</div>'+
 groupsOfStations.map(([g,keys])=>'<h3 class="stationGroup">'+g+'</h3>'+keys.map(line).join('')).join('')+
 '<div class="pickerfoot"><div class="between"><span role="status">'+p.stations.length+' of '+stationIds.length+' machines</span>'+
 btn('allstations',p.stations.length===stationIds.length?'Clear machines':'Select all','quiet')+'</div>'+
 btn('gymapply',c.gym?'Save changes':'Use my gym','cta wide',p.stations.length||p.extras.length?'':'disabled')+'</div>';
 sheet.scrollTop=y
}
function inventoryAction(a,arg){
 const p=inventory;
 const toggle=(list,val)=>list.includes(val)?list.filter(n=>n!==val):[...list,val];
 if(a==='station')p.stations=toggle(p.stations,arg);
 if(a==='gymextra')p.extras=toggle(p.extras,+arg);
 if(a==='allstations')p.stations=p.stations.length===stationIds.length?[]:stationIds.slice();
 if(a==='gymapply'){
  if(!p.stations.length&&!p.extras.length)return;
  Object.assign(c,p,{gym:true});inventory=null;close();save();render();return
 }
 drawGym()
}
const stationFor=x=>x.station&&(x.gymOnly||active()?.c.gym)?x.station:null;
function equipmentName(x){
 const k=stationFor(x);
 return k?'<span class="yourMachine">'+stationName(k)+'</span>':equipment[types[x.gear]]
}
function machineButton(x){
 const k=stationFor(x);
 if(!k)return '';
 return btn('machine:'+k+':0:'+x.id,'<span class="stationThumb">'+stationImage(k)+'</span><span><small>My gym</small>'+stationName(k)+'</span>'+icon('zoom',19),'machineLink',aria('See my '+stationName(k)+' machine'))
}
function stationViewer(key,j=0,id=''){
 const pictures=stationPhotos(key),ids=stations[key][2],x=exercises[id]||exercises[ids[0]];
 const el=Q('#lightbox'),heading=stationName(key);
 const tabs=pictures.length>1?'<div class="row stationTabs">'+pictures.map((k,i)=>btn('machine:'+key+':'+i+':'+x.id,['Label','Machine','Side'][i],'chip2',pressed(i===j))).join('')+'</div>':'';
 const variants=ids.length>1?'<div class="row stationTabs variants">'+ids.map(o=>btn('machine:'+key+':0:'+o,exercises[o].name,'chip2',pressed(o===x.id))).join('')+'</div>':'<h3 class="stationGroup">'+x.name+'</h3>';
 el.innerHTML='<div class="sheetHead between"><h2>'+heading+'</h2>'+btn('shutphoto',icon('close'),'x',aria('Close photo'))+'</div>'+
 '<div class="stationView"><img src="gym/'+pictures[j]+'.jpg" alt="Your '+heading+' station, '+(j?'equipment':'instruction label')+'"></div>'+
 '<div class="sheetBody">'+tabs+variants+guide(x.id)+'<p class="small top">Start light. If you’re unsure about the settings, ask gym staff before lifting.</p></div>';
 if(!el.open)el.showModal();
 el.scrollTop=0;
}
function machinePair(x){
 return '<button type="button" class="machineStill" data-do="machine:'+x.station+':0:'+x.id+'" aria-label="Enlarge '+x.name+' machine photo">'+stationImage(x.station,false)+
 '<span><small>My gym</small><b>'+stationName(x.station)+'</b><span>'+icon('zoom',16)+' View label</span></span></button>'
}
