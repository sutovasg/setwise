'use strict';
const progFor=p=>p?.program||cycle(db.history,p?.c?.level??c.level,db.program);
const loadSettings=(x,cfg)=>db.loadSettings?.[liftKey(x,cfg)]||{};
const labelKg=(kg,u)=>u==='Bodyweight'?u:kg===null?'Check load':kg+' '+u;
const repUnit=t=>t.hold?'sec':exercises[t.id].sided?'per side':'reps';
function suggest(t,p=active()){
 const x=exercises[t.id],cfg=p.c;
 const res=recommendation(t,x,cfg,db.history,progFor(p),loadSettings(x,cfg),p.start||Date.now());
 if(!t.log.length&&res.weighted&&t.customKg!==undefined&&res.tag!=='Check first'){
  res.kg=numberKg(t.customKg);res.tag='Your load';res.tip='Adjust if needed. Use a weight you can control.';
 }
 return res;
}
const weekText=g=>g.mode==='Maintain'?'Maintenance':'Week '+g.week+' of '+g.length+' · '+g.mode;
function programBar(p){
 const g=progFor(p),maintain=g.mode==='Maintain';
 const track=Array.from({length:g.length},(_,i)=>'<i class="'+(maintain||i<g.week?'filled':'')+'"></i>').join('');
 return btn('program','<span><strong>'+weekText(g)+'</strong><span class="weektrack">'+track+'</span></span><span class="progEdit">'+(run?'Plan':'Edit plan')+icon('sliders',16)+'</span>','programBar',aria('Training plan, '+weekText(g)));
}
let progDraft=null;
function openProgram(){
 progDraft={length:6,maintain:false,...db.program};
 showProgram()
}
function showProgram(){
 const level=run?.c.level??c.level;
 const g=run?.program||cycle(db.history,level,progDraft);
 const pane=(key,label,description)=>'<div class="stage '+(g.mode===key?'selected':'')+'"><strong>'+label+'</strong><p class="small">'+description+'</p></div>';
 const opt=(a,title,on)=>btn(a,title,'chip2',pressed(on));
 const controls=run?'<p class="small top">Finish the session to change your plan.</p>':'<div class="btns top">'+opt('automode','Build first',!progDraft.maintain)+opt('maintain','Maintain now',progDraft.maintain)+'</div>'+
 (progDraft.maintain?'':'<div class="btns spaced">'+[4,6,8].map(n=>opt('weeks:'+n,n+' weeks',n===g.length)).join('')+'</div>');
 show('Training plan','<p class="lime">'+levels[level][0]+' · '+weekText(g)+'</p>'+controls+
 '<div class="stages">'+pane('Ease in',(g.easy===1?'Week 1':'Weeks 1–'+g.easy)+' · Ease in','Check each starting weight. Improve your reps at a comfortable load.')+
 pane('Build','Weeks '+(g.easy+1)+'–'+g.length+' · Build','Add reps first. A small increase needs two days at the top of the range for every set, with 3+ good reps left on the final set.')+
 pane('Maintain',progDraft.maintain?'Maintain now':'Week '+(g.length+1)+' onwards · Maintain','Keep your comfortable weight and reps. Reduce the weight if it feels too hard.')+'</div>'+
 '<p class="small">Only weeks with logged sets count. The first starts with your first workout. After three weeks away, recheck your weights.</p>'+
 '<details class="guide spaced"><summary>How weights are chosen</summary><p>First weights are light trial estimates based on the exercise and experience. Check the lowest setting first. Leave about '+[4,3,3,2,2][level]+' good reps in reserve.</p><p>Record your actual weight and reps. Mark the last set “3+ left” only if you could do at least three more clean reps. Missed reps or a hard set can lower the next suggestion.</p><p>In Build, the usual increase is up to 5%. You can specify the smallest available step for each exercise. Steps over 10% are held back. Never round up to a heavier setting.</p><p>These weeks and numbers are adjustable coaching defaults. They cannot assess injury or your individual strength.</p>'+btn('sources','Training sources','link')+'</details>'+
 (run?btn('close','Back to workout','cta wide top'):btn('saveprogram','Save plan','cta wide top')+btn('restartprogram','Restart at week 1','quiet wide top')),'program')
}
function changeProgram(action,arg){
 if(run)return;
 if(action==='restartprogram'){
  return show('Restart at week 1?','<p>Start with light trial weights again. Your previous workout logs and equipment settings will stay in History and My gym.</p><div class="btns top">'+btn('program','Cancel','secondary')+btn('confirmrestart','Restart','cta')+'</div>')
 }
 if(action==='saveprogram'||action==='confirmrestart'){
  if(action==='confirmrestart'){
   progDraft.from=Date.now();progDraft.maintain=false;
   draft?.items.forEach(t=>delete t.customKg)
  }
  db.program=progDraft;close();save();render();return
 }
 if(action==='weeks')progDraft.length=Number(arg);
 if(action==='automode'||action==='maintain')progDraft.maintain=action==='maintain';
 showProgram()
}
function previewLoad(t,p){
 const x=exercises[t.id],r=suggest(t,p);
 const amount=labelKg(r.kg,r.units);
 const copy='<span>'+amount+' · '+r.target+' '+repUnit(t)+'</span>';
 if(!r.weighted)return '<div class="loadLine static">'+copy+'</div>';
 return btn('load:'+t.id,'<small>'+r.tag+'</small>'+copy+icon('edit',15),'loadLine',aria('Weight for '+x.name+', '+amount))
}
function editLoad(id){
 const p=active(),t=selection(p,id),x=exercises[id],r=suggest(t,p),settings=loadSettings(x,p.c);
 const shown=t.buffer?.kg??r.kg;
 const field=(name,label,value,placeholder,min=0)=>'<label class="input">'+label+'<input type="number" min="'+min+'" max="1500" step="any" inputmode="decimal" name="'+name+'" placeholder="'+placeholder+'" value="'+(value??'')+'"></label>';
 const unitNote={'kg each':'Record one dumbbell, even if you use two.','kg added':'Count all plates on both sides together. The empty machine already has resistance.','kg / stack':'Use the displayed weight on one stack. Keep both stacks equal.','kg':x.gear==='D'?'Record the weight of the single dumbbell.':'Use the marked setting on this machine.'}[r.units];
 show(x.name,'<p class="small">'+r.tag+' · '+r.target+' '+repUnit(t)+'</p><p class="spaced">'+r.tip+'</p>'+
 '<form id="loadForm" data-ex="'+id+'">'+field('kg','This workout · '+r.units,shown,'Enter weight')+
 '<p class="small spaced">'+unitNote+' Round down if needed. If the lightest setting is too heavy, skip the lift.</p>'+
 field('step','Smallest increase in kg (optional)',settings.step,'Automatic')+
 (r.units==='kg added'?field('base','Unloaded resistance in kg (optional)',settings.base,'Only if shown on the machine'):'')+
 '<p class="small spaced">Saved per exercise. Check the machine label or ask gym staff if unsure.</p>'+
 '<button type="submit" class="cta wide top">Apply weight</button></form>'+
 btn('autokg:'+id,'Use suggested weight','quiet wide spaced'),'load')
}
function applyLoad(id,data){
 const p=active(),t=selection(p,id),x=exercises[id];
 if(data){
  db.loadSettings=db.loadSettings||{};
  db.loadSettings[liftKey(x,p.c)]={step:numberKg(data.get('step')),base:numberKg(data.get('base'))}
 }
 if(run&&run.phase==='work'){
  t.buffer=t.buffer||{};
  if(data)t.buffer.kg=data.get('kg');else{delete t.buffer.kg;delete t.customKg}
 }else if(data&&data.get('kg')!=='')t.customKg=Number(data.get('kg'));
 else delete t.customKg;
 close();save();render()
}
function liveAdvice(t,r){
 const kg=r.weighted?labelKg(r.kg,r.units)+' · ':'';
 const tag=r.weighted?r.tag+' · ':'';
 const title='<span>'+tag+'<b>'+kg+r.target+' '+repUnit(t)+'</b></span>';
 const note=r.tip;
 return '<div class="coach">'+(r.weighted?btn('load:'+t.id,title+icon('edit',16),'coachEdit',aria('Edit weight for '+exercises[t.id].name)):title)+'<small>'+note+'</small></div>'
}
function counter(t,r){
 const suffix=t.hold?'second':'rep';
 return '<div class="counter">'+btn('decCount',icon('remove',20),'countBtn',aria('Remove one '+suffix))+
 btn('fillCount','Use '+r.target+' '+repUnit(t),'logTarget')+
 btn('incCount',icon('plus',21)+' 1','countBtn addCount',aria('Add one '+suffix))+'</div>'
}
function countChange(action){
 const t=run.items[run.idx],input=Q('#logForm input[name="count"]');
 if(!input||!t||run.phase!=='work')return;
 const r=suggest(t);
 const number=action==='fillCount'?r.target:Math.max(0,Math.min(999,(parseInt(input.value,10)||0)+(action==='incCount'?1:-1)));
 input.value=number||'';input.dispatchEvent(new Event('input',{bubbles:true}));
}
const effortLabels={easy:'3+ left',close:'1–2 left',hard:'Too hard'};
function effortPanel(t){
 const l=t.log.at(-1);if(!l||t.hold||run.phase==='work')return '';
 const message=l.effort==='hard'?'Go lighter if you continue. Stop for pain.':l.effort==='easy'?'Saved. We’ll use this to guide your next workout.':l.effort==='close'?'Keep the load steady or reduce it.':'Optional · Estimate clean reps left after this set.';
 return '<div class="effort"><div class="between"><b>How did set '+t.log.length+' feel?</b></div><div class="btns">'+
 Object.entries(effortLabels).map(([key,name])=>btn('effort:'+key,name,'chip2',pressed(l.effort===key))).join('')+'</div><p class="small" role="status">'+message+'</p></div>'
}
function rateSet(key){
 const t=run.items[run.idx],l=t?.log.at(-1);
 if(!l||run.phase==='work')return;
 if(l.effort===key)delete l.effort;else l.effort=key;
 save();Q('.effort').outerHTML=effortPanel(t)
}
