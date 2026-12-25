'use strict';
// The selected list is separate from the catalogue so unticked rows stay put.
let pickState=null,expandedPhoto=null;
function photoPath(x,j=0){
 const flip=[354,125,79,367].includes(x.photo);
 return 'photos/'+x.photo+'-'+(flip?1-j:j)+'.jpg'
}
// These are two camera angles of one static hold. Show force at the
// point of contact, without making the arms or hands appear to move.
function squeezePhoto(x,j,lazy){
 const alt=j?'Side view of palms together at chest height, elbows bent':'Front view with both palms pressing inwards against each other';
 const cues=j?'<circle cx="176" cy="141" r="67" fill="none" stroke="#c5ff75" stroke-width="3" stroke-dasharray="7 5"/>':
  '<path class="forceLeft" d="M82 160H171M146 136L171 160 146 184"/><path class="forceRight" d="M378 160H289M314 136L289 160 314 184"/>';
 return '<span class="palmView '+(j?'palmSide':'palmFront')+'"><img '+(lazy?'loading="lazy" ':'')+'decoding="async" src="'+photoPath(x,j)+'" alt="'+alt+'">'+
  '<svg viewBox="0 0 460 240" aria-hidden="true" stroke="#c0fc60" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="11">'+cues+'</svg></span>';
}
function photo(x,j=0,lazy=false){
 if(x.id==='p367')return squeezePhoto(x,j,lazy);
 const attr=(lazy?'loading="lazy" ':'')+'decoding="async" alt="'+x.name+' · '+(j?'second position':'first position')+'"';
 if(x.photo==='goblet')return '<span class="joined half'+j+'"><img '+attr+' src="photos/18.jpg"></span>';
 if(!x.photo)return '';
 return '<img '+attr+' src="'+photoPath(x,j)+'">';
}
function thumb(t){
 const x=exercises[t.id];
 return '<span class="thumb'+(x.id==='p367'?' palmThumb':'')+'" aria-hidden="true">'+(x.photo?photo(x,0,true):x.gymOnly?stationImage(x.station):icon('dumbbell'))+'</span>';
}
function photoPair(id){
 const x=exercises[id];
 if(id==='p367'){
  return '<div class="palmDemo">'+btn('enlarge:0:'+id,photo(x)+'<span class="zoomBadge">'+icon('zoom',16)+'</span>','palmZoom',aria('Enlarge the palm pressure guide'))+
   '<div class="palmCue"><span><b>Press your palms together</b><small>Keep your hands still and breathe.</small></span>'+btn('enlarge:1:'+id,'Side view','link')+'</div></div>';
 }
 if(x.gymOnly)return machinePair(x);
 if(!x.photo)return '<p class="help">This movement is from an earlier workout. Open the instructions below or swap to a photo guide.</p>';
 return '<div class="photoPair">'+[0,1].map(j=>btn('enlarge:'+j+':'+id,photo(x,j)+'<span class="zoomBadge">'+icon('zoom',16)+'</span>','still',aria('Enlarge '+x.name+' photo '+(j+1)))).join('')+'</div>'+machineButton(x)
}
function guide(id){
 const x=exercises[id];return '<ol class="steps"><li>'+x.setup+'</li><li>'+x.action+'</li><li>'+x.tip+'</li></ol>'
}
function enlarge(id,j){
 const x=exercises[id];
 if(x.gymOnly)return stationViewer(x.station,0,id);
 if(!expandedPhoto)expandedPhoto={inside:sheet.open,drawer,scroll:sheet.scrollTop};
 const el=Q('#lightbox');
 el.innerHTML='<div class="sheetHead between"><h2>'+x.name+'</h2>'+btn('shutphoto',icon('close'),'x',aria('Close photo'))+'</div><div class="zoomImage">'+photo(x,j)+'</div><div class="sheetBody"><div class="btns top">'+[0,1].map(n=>btn('enlarge:'+n+':'+id,id==='p367'?(n?'Side view':'Front view'):'Photo '+(n+1),'chip2',pressed(n===j))).join('')+'</div>'+machineButton(x)+guide(id)+'</div>';
 if(!el.open)el.showModal();
 el.scrollTop=0;
}
function detail(id){
 const x=exercises[id];
 show(x.name,'<p class="small">'+x.muscle+' · '+equipmentName(x)+'</p>'+photoPair(id)+guide(id)+'<p class="small top">Stop for pain or if you feel unwell.'+(x.gear==='B'?'':' Check the setup instructions on your machine.')+'</p>','details')
}
function exerciseRow(t,i){
 const ex=exercises[t.id];
 return '<div class="box minirow">'+btn('details:'+t.id,thumb(t)+'<span>'+ex.name+'<small>'+amount(t)+' · '+(t.sets>1?t.rest+' s rest':equipmentName(ex))+'</small></span>','linebtn',aria('View '+ex.name+' photos and instructions'))+(t.log.length?'':btn('swap:'+i,icon('swap',18)+'<span>Swap</span>','quiet',aria('Swap '+ex.name)))+'</div>';
}
function prepare(p){
 p.order=p.items.map(t=>t.id);p.remember={};p.excluded=[];
 p.walkTarget=p.cardio;p.cardioOff=!p.cardio;
 return p;
}
const strengthMins=p=>Math.ceil(workTime(p.items)/60);
const roomForWalk=p=>Math.max(0,p.c.time-p.warm/60-strengthMins(p));
const capEach=p=>[1,2,3,3,4][p.c.level];
const capAll=p=>[4,10,12,21,24][p.c.level];
const maxMoves=p=>levels[p.c.level][2];
const selection=(p,id)=>p.items.find(t=>t.id===id);
function fitWalk(p){
 p.cardio=p.cardioOff||p.c.avoid.length||!p.items.length?0:Math.min(p.walkTarget,roomForWalk(p));
 if(p.cardio<3)p.cardio=0;
}
function revise(p,id,delta=0){
 const old=selection(p,id),x=exercises[id];
 if(!old&&!safe(x,p.c))return 'Check equipment and safety filters.';
 if(old&&!delta){
  p.remember[id]=old.sets;
  if(!p.excluded.includes(id))p.excluded.push(id);
  p.items=p.items.filter(t=>t.id!==id);fitWalk(p);return '';
 }
 if(!old&&p.items.length>=maxMoves(p))return 'Untick an exercise first. Your level allows up to '+maxMoves(p)+' exercises.';
 const t=old?{...old}:dose(x,p.c);
 const possible=capAll(p)-total(p)+(old?.sets||0);
 const proposed=old?p.items.map(v=>v===old?t:v):[...p.items,t];
 const position=v=>p.order.includes(v.id)?p.order.indexOf(v.id):p.order.length;
 if(!old)proposed.sort((a,b)=>position(a)-position(b));
 const fits=()=>workTime(proposed)+p.warm<=p.c.time*60;
 if(old)t.sets+=delta;
 else{
   t.sets=Math.min(p.remember[id]||levels[p.c.level][3],possible);
   while(t.sets>1&&!fits())t.sets--;
 }
 if(possible<1||t.sets>possible)return 'Remove a set first. You’ve reached the set limit for this level.';
 if(!fits())return 'There’s no time for that set. Remove another set or increase your time.';
 if(t.sets<1||t.sets>capEach(p))return 'You’ve reached the set limit for this exercise.';
 p.excluded=p.excluded.filter(x=>x!==id);
 if(!p.order.includes(id))p.order.push(id);
 p.items=proposed;
 fitWalk(p);return '';
}
function timeInfo(p){
 const warm=p.warm/60,lift=strengthMins(p),walk=p.cardio,limit=p.c.time,planned=est(p);
 return '<div class="budget"><div class="between"><b>'+icon('clock',18)+limit+' min selected</b><span class="lime">~'+planned+' min planned</span></div>'+
 '<div class="segments" aria-hidden="true">'+[warm,lift,walk].map((m,j)=>'<i class="seg'+j+'" style="width:'+m*100/limit+'%"></i>').join('')+'</div>'+
 '<div class="budgetKey"><span>Warm-up <b>'+warm+' min</b></span><span>Lifting <b>'+lift+' min</b></span>'+(walk?'<span>Walk <b>'+walk+' min</b></span>':'')+(planned<limit?'<span class="free">Free <b>'+(limit-planned)+' min</b></span>':'')+'</div></div>';
}
function checker(id,on,action){
 return btn(action+':'+id,'<span class="mark">'+(on?icon('check',17):'')+'</span>','include',aria((on?'Deselect ':'Select ')+exercises[id].name)+' role="checkbox" aria-checked="'+on+'"')
}
function chosenRow(id){
 const p=draft,x=exercises[id],t=selection(p,id),on=!!t;
 return '<div class="chosen '+(on?'':'off')+'"><div class="chHead">'+checker(id,on,'include')+
 btn('details:'+id,thumb({id})+'<span>'+x.name+'<small>'+x.muscle+' · '+equipmentName(x)+'</small></span>','linebtn',aria('View '+x.name+' photos'))+
 (on?btn('swap:'+p.items.indexOf(t),icon('swap',18),'square',aria('Swap '+x.name)):'')+'</div>'+
 (on?'<div class="chBottom"><div class="stepper">'+btn('minus:'+id,icon('remove',15),'',aria('Fewer sets of '+x.name)+(t.sets===1?' disabled':''))+'<b>'+t.sets+(t.sets===1?' set':' sets')+'</b>'+btn('plus:'+id,icon('plus',15),'',aria('More sets of '+x.name)+(t.sets>=capEach(p)?' disabled':''))+'</div><span>'+t.reps+(t.hold?'':x.sided?'':' reps')+'</span>'+(t.sets>1?'<span>'+t.rest+'s rest</span>':'')+'</div>'+previewLoad(t,p):'')+'</div>';
}
function review(){
 const p=draft,l=libraryFor(p.c),canWalk=!!p.items.length&&!p.c.avoid.length&&(roomForWalk(p)>=3||p.cardio);
 const walk=canWalk?'<div class="box walkRow">'+btn('walktoggle','<span class="mark">'+(p.cardio?icon('check',17):'')+'</span>Optional walk','',pressed(!!p.cardio))+(p.cardio?'<div class="stepper">'+btn('walkless',icon('remove',16),'',aria('Shorten walk')+(p.cardio<=3?' disabled':''))+'<b>'+p.cardio+' min</b>'+btn('walkmore',icon('plus',16),'',aria('Extend walk')+(p.cardio>=Math.min(30,roomForWalk(p))?' disabled':''))+'</div>':'')+'</div>':'';
 return '<div class="rail">'+btn('edit',icon('edit',17)+'Edit workout','quiet')+safetyButton()+'</div>'+
 '<div class="lead planTitle"><h1>'+target(p)+'</h1>'+btn('rotate',icon('reset',17)+'Rotate','secondary')+'</div>'+timeInfo(p)+programBar(p)+
 '<details class="primer"><summary>'+(p.c.gym?'My gym · ':'')+levels[c.level][0]+' · Warm-up & lifting guide</summary><p>'+(p.c.gym?gymSummary(p.c)+'. ':'')+levels[c.level][1]+' '+warmInfo(p)+'</p><p>'+goals[c.goal][1]+' Lifting includes rest between sets and exercises, plus a minute to set up each station. Take longer if you need it. The walk is optional.</p><p>For unilateral exercises, finish both sides before resting. Start light, breathe throughout and increase load only when every rep feels controlled.</p>'+btn('sources','Sources','link')+'</details>'+
 (p.c.time-est(p)>=3?'<p class="small spare">You have '+(p.c.time-est(p))+' min free. '+(p.c.level===0?'Keep your first visit light. Ask staff to show you the equipment.':p.items.length>=maxMoves(p)||total(p)>=capAll(p)?'You’re at the suggested limit for your level. It’s fine to finish early.':'You can adjust the plan or finish early.')+'</p>':'')+
 (p.c.avoid.length?'<p class="small spaced">Excluded · '+p.c.avoid.map(n=>areas[n]).join(', ')+'</p>':'')+
 '<div class="between pickLead"><b>'+p.items.length+' of '+l.length+' exercises</b>'+btn('catalogue',icon('sliders',17)+'Choose exercises','link')+'</div>'+
 '<div class="stack">'+p.order.map(chosenRow).join('')+btn('catalogue',icon('plus',17)+'Browse all '+l.length+' exercises','secondary wide')+walk+'</div>'+
 '<div class="sticky"><div class="footTotal"><b>'+total(p)+' sets</b><span>~'+est(p)+' / '+p.c.time+' min</span></div>'+btn('start',icon('play',16)+'Start workout','cta wide',p.items.length?'':'disabled')+'</div>';
}
function rotatePlan(){
 const p=draft;
 const hist=(p.rotations||[]).slice();
 hist.unshift({items:p.items.map(t=>({id:t.id,log:[{}]}))});
 const rotated=plan(p.c,hist.concat(db.history),true,p.excluded);
 if(rotated.missing.length||rotated.items.every(t=>selection(p,t.id))&&rotated.items.length===p.items.length)return note('No other combination fits. Use Choose exercises to edit.');
 const off=p.cardioOff;
 draft=prepare(rotated);draft.rotations=hist.slice(0,12);draft.cardioOff=off;draft.excluded=p.excluded.slice();
 if(!off&&p.walkEdited){draft.walkTarget=p.walkTarget;draft.walkEdited=true}
 fitWalk(draft);save();render(true);note('New rotation ready');
}
function openCatalogue(){
 const p=structuredClone(draft);
 const list=libraryFor(p.c);
 const ordered=[...list].sort((a,b)=>Number(!!selection(p,b.id))-Number(!!selection(p,a.id))||(p.c.gym?Number(!!b.station)-Number(!!a.station):0)||types[a.gear]-types[b.gear]);
 pickState={p,ordered,filter:-1};
 show('Choose exercises','<div id="chooser"></div>','catalogue');
 drawPicker();
}
function drawPicker(message=''){
 const {p,ordered,filter}=pickState;
 const categories=p.c.focus.length>1?p.c.focus:p.c.focus[0]<7?[]:[0,1,2,3,4,5,6].filter(n=>ordered.some(x=>pools[n].includes(x.fam)));
 const available=filter<0?ordered:ordered.filter(x=>pools[filter].includes(x.fam));
 const scroll=sheet.scrollTop,prev=Q('.filters')?.scrollLeft||0;
 const list=available.map(x=>{
  const t=selection(p,x.id);
  const sub=t?amount(t):x.muscle;
  return '<div class="pickrow '+(t?'on':'')+'">'+checker(x.id,!!t,'pick')+
  btn('pick:'+x.id,'<span>'+x.name+'<small>'+equipmentName(x)+' · '+sub+'</small></span>','pickname')+
  btn('enlarge:0:'+x.id,thumb({id:x.id}),'previewSmall',aria('View '+x.name+' photos'))+'</div>'
 }).join('');
 Q('#chooser').innerHTML='<div class="picktop">'+(categories.length?'<div class="filters">'+[-1,...categories].map(i=>btn('filter:'+i,i<0?'All':groups[i],'chip2',pressed(filter===i))).join('')+'</div>':'')+'<p class="small">Tick to include. Tap a photo for form tips.</p></div>'+list+
 '<div class="pickerfoot"><p aria-live="polite" class="small '+(message?'danger':'')+'">'+(message||p.items.length+' selected · '+total(p)+' sets · ~'+est(p)+' of '+p.c.time+' min')+'</p><div class="row">'+btn('pickclear','Clear all','quiet')+btn('pickdone','Apply selection','cta fill',p.items.length?'':'disabled')+'</div></div>';
 sheet.scrollTop=scroll;
 if(Q('.filters'))Q('.filters').scrollLeft=prev;
}
function pickerAction(a,arg){
 let p=pickState.p;
 if(a==='pickclear'){p.items=[];p.cardio=0;return drawPicker()}
 if(a==='filter'){pickState.filter=Number(arg);sheet.scrollTop=0;return drawPicker()}
 if(a==='pickdone'){
  if(!p.items.length)return;
  draft=p;draft.order=p.items.map(t=>t.id);pickState=null;close();save();render(true);return;
 }
 const msg=revise(p,arg);drawPicker(msg);
}
function editRow(a,id){
 const msg=revise(draft,id,a==='minus'?-1:a==='plus'?1:0);
 if(msg)return note(msg);
 save();render();
}
function changeWalk(a){
 const p=draft;
 if(a==='walktoggle'){
  p.cardioOff=!!p.cardio;
  if(!p.cardioOff)p.walkTarget=Math.min(30,roomForWalk(p));
 }else p.walkTarget=p.cardio+(a==='walkmore'?1:-1);
 p.walkEdited=true;fitWalk(p);save();render()
}
function swap(i){
 const p=active(),t=p.items[i],x=exercises[t.id];
 if(t.log.length)return note('Skip the remaining sets if you need to stop.');
 const candidates=libraryFor(p.c).filter(y=>!selection(p,y.id)&&substitute(p,i,y));
 const same=candidates.filter(y=>y.fam===x.fam);
 const more=candidates.filter(y=>y.fam!==x.fam&&p.c.focus.some(n=>pools[n].includes(y.fam)&&pools[n].includes(x.fam))&&(y.group===x.group||p.c.focus.some(n=>n<7&&pools[n].includes(y.fam)&&pools[n].includes(x.fam)))&&!p.items.some(k=>exercises[k.id].fam===y.fam));
 function option(y){
  const r=substitute(p,i,y);
  return btn('switch:'+i+':'+y.id,thumb({id:y.id})+'<span>'+y.name+'<small>'+equipmentName(y)+' · '+amount(r.t)+(r.cardio!==p.cardio?' · walk '+r.cardio+' min':'')+'</small></span>'+icon('swap',17),'option')
 }
 show('Swap exercise','<p>'+x.name+' · '+x.muscle+'</p><p class="small">For a busy station, choose another exercise. If you feel pain, stop.</p>'+
 (same.length?'<div class="upper top">Same movement</div>'+same.map(option).join(''):'')+(more.length?'<div class="upper top">Other options</div>'+more.map(option).join(''):'')+
 (!same.length&&!more.length?'<p class="top">No suitable replacement fits your equipment and time.</p>':'')+(run?btn('skip','Skip exercise','secondary wide top'):btn('catalogue','Choose exercises','secondary wide top')),'swap')
}
function switchMove(n,id){
 const p=active(),r=substitute(p,n,exercises[id]);
 if(!r)return;
 if(!run){
  p.excluded=p.excluded.filter(x=>x!==id).concat(p.items[n].id);
  const index=p.order.indexOf(p.items[n].id);
  p.order[index]=id;p.order=p.order.filter((v,i)=>v!==id||i===index);
 }
 p.items[n]=r.t;p.cardio=r.cardio;
 close();save();render();note('Swapped to '+exercises[id].name)
}
