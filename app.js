'use strict';
icons.zoom='<circle cx="10" cy="10" r="6.7"/><path d="M15 15l6 6M7 10h6M10 7v6"/>';icons.list='<path d="M9 6h12M9 12h12M9 18h12M3 6h.5M3 12h.5M3 18h.5"/>';
const Q=s=>document.querySelector(s),main=Q('#main'),sheet=Q('#sheet'),KEY='setwise.local.1';
let db={c:defaults(),history:[],session:null},storageOk=true;
try{const raw=localStorage.getItem(KEY);if(raw){const stored=JSON.parse(raw);if(stored.c&&stored.history)db=stored}}catch{storageOk=false}
let c=db.c,run=db.session,page=run?'run':db.draft?'review':'home',draft=db.draft||null,drawer='',edit=[],noticeId,recordIndex=0;
const button=(a,html,cl='',attr='')=>'<button type="button" class="'+cl+'" data-do="'+a+'" '+attr+'>'+html+'</button>';
const btn=button;
const pressed=b=>'aria-pressed="'+!!b+'"';
const aria=s=>'aria-label="'+s+'"';
const clock=n=>Math.floor(n/60).toString().padStart(2,'0')+':'+(n%60).toString().padStart(2,'0');
const timeLeft=()=>!run||!run.timer?0:Math.max(0,run.timer.paused??Math.ceil((run.timer.end-Date.now())/1000));
const total=p=>p.items.reduce((n,i)=>n+i.sets,0),done=p=>p.items.reduce((n,i)=>n+i.log.length,0);
const active=()=>run||draft;
const target=p=>p.c.focus.map(i=>groups[i]).join(' + ');
const niceDate=t=>new Date(t).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
const timeSpent=()=>Math.max(0,Math.floor(((run.pausedAt||Date.now())-run.start-run.pausedMs)/1000));
const amount=t=>t.sets+' × '+t.reps;
function save(){
 db.session=run;db.draft=draft;
 try{localStorage.setItem(KEY,JSON.stringify(db));storageOk=true}catch{storageOk=false}
}
function note(message){
 clearTimeout(noticeId);const el=Q('#note');el.textContent=message;el.classList.add('visible');
 noticeId=setTimeout(()=>el.classList.remove('visible'),3100)
}
function show(title,html,type='general'){
 drawer=type;
 sheet.innerHTML='<div class="sheetHead between"><h2 id="sheetTitle">'+title+'</h2>'+btn('close',icon('close'),'x',aria('Close'))+'</div><div class="sheetBody">'+html+'</div>';
 sheet.classList.toggle('catalogue',type==='catalogue');if(!sheet.open)sheet.showModal();
 sheet.scrollTop=0;

}
const close=()=>{if(sheet.open)sheet.close();drawer='';sheet.innerHTML=''};
sheet.addEventListener('cancel',e=>{e.preventDefault();close()});
sheet.addEventListener('click',e=>{if(e.target!==sheet)return;const r=sheet.getBoundingClientRect();if(e.clientY<r.top||e.clientX<r.left||e.clientX>r.right||e.clientY>r.bottom)close()});
const field=(a,i,t,other='',label='')=>btn(a,icon(i,19)+t+icon('down',16),'field '+other,aria(label+', '+t));
const safetyButton=()=>btn('safety',icon('shield',20)+(c.avoid.length?c.avoid.length+' areas excluded':'Pain or injury?'),'safety');
function home(){
 return (launchedAsApp()?'<div class="deviceBar topDevice">'+offline.button()+'</div>':'')+'<div class="hero"><h1>Today’s workout</h1><div class="fields">'+field('goal','target',goals[c.goal][0],'','Goal')+field('level','level',levels[c.level][0],'','Experience')+(!c.gym?field('gear','sliders',preference(c.gear),'desktop','Equipment'):'')+'</div></div>'+gymBanner()+
  '<div class="lead"><h2>Target muscles</h2><div class="row">'+(c.focus.length?btn('clear','Clear','link'):'<span class="small dim desktop">Select one or more</span>')+(c.gym?'':btn('gear',icon('sliders',17)+'Equipment','mobile quiet',aria('Equipment, '+preference(c.gear))))+'</div></div>'+
  '<div class="parts" role="group" aria-label="Target muscles">'+groups.map((name,i)=>btn('focus:'+i,anatomy(i)+'<span>'+name+'</span><span class="tick">'+icon('check',14)+'</span>','part a'+i,pressed(c.focus.includes(i)))).join('')+'</div>'+
  '<section class="duration"><div class="lead"><h2>Duration</h2>'+btn('custom',icon('clock',17)+(timing.includes(c.time)?'Custom':c.time+' min'),'quiet '+(!timing.includes(c.time)?'lime':''))+'</div><div class="times" role="group" aria-label="Time limit">'+timing.map(t=>btn('time:'+t,t+'<span>min</span>','chip',pressed(t===c.time))).join('')+'</div></section>'+
  '<div class="bottom">'+safetyButton()+btn('build',icon('bolt',19)+'Build workout','cta')+'</div>'+(!launchedAsApp()?'<div class="deviceBar">'+phoneLink('home')+offline.button()+'</div>':'')
}
function render(reset=false){
 let history=page==='history'||page==='record';
 Q('#bar').innerHTML=btn('workout',brand+'Setwise','brand',aria('Setwise workout'))+
 btn('workout',icon('dumbbell',19)+(run?'Session':'Workout'),'nav '+(history?'':'active'))+btn('history',icon('history',19)+'History','nav '+(history?'active':''))+(!run?phoneLink('header'):'')+'<span class="sep"></span>'+btn('profile',icon('user',21),'profile',aria('My profile'));
 main.innerHTML=(!storageOk?'<div class="help warn">Browser storage is unavailable. Keep this tab open to retain your workout.</div>':'')+
  (page==='home'?home():'<div class="narrow">'+(page==='review'?review():page==='history'?historyPage():page==='record'?recordPage():live())+'</div>');
 if(reset)window.scrollTo(0,0);
 tick();
}
function pickOption(k){
 const l=k==='level'?levels:goals;
 show(k==='level'?'Your experience':'Your goal',l.map(([n,txt],i)=>btn('set'+k+':'+i,'<span>'+n+'<small>'+txt+'</small></span>'+(c[k]===i?icon('check'):''),'option',pressed(c[k]===i))).join('')+(k==='goal'?'<p class="small top">Choosing a muscle trains that area. Fat loss happens across the body and also depends on nutrition.</p>':''),k)
}
function editList(k,initial=false){
 const gear=k==='gear',labels=gear?equipment:areas;
 if(initial)edit=c[k].slice();
 show(gear?'Available equipment':'Areas to avoid',
  (gear?'<p>Keep the equipment you can use. Machines and cables come first. You can swap an individual exercise later.</p>':'<div class="help warn">If you have pain now, stop and get advice before training. Use these filters only for movements you’ve been cleared to do.</div><p class="spaced">Exclude exercises that commonly load these areas. This filter cannot assess an injury.</p>')+
  '<div class="opts">'+labels.map((n,i)=>btn('toggle:'+i,(edit.includes(i)?icon('check',17):'')+n,'chip2',pressed(edit.includes(i)))).join('')+'</div>'+
  '<div class="between top">'+btn('listreset',gear?'All equipment':'Clear','quiet')+btn('apply','Apply','cta',gear&&!edit.length?'disabled':'')+'</div>',k)
}
function profile(){
 show('My profile',programBar(active())+'<div class="profileOffline">'+offline.button()+'</div><p>Saved in this browser. Both fields are optional.</p><form id="profileForm"><label class="input">Age in years<input type="number" min="18" max="120" inputmode="numeric" step="1" placeholder="18+" name="age" value="'+c.age+'"></label><label class="input">Target weight in kg<input name="target" type="number" min="1" max="999" step="0.1" inputmode="decimal" placeholder="Optional" value="'+c.target+'"></label><p class="small top">Designed for adults. Your target is a personal reference. Your experience and form guide the weight you lift.</p><button class="cta top wide">Save profile</button></form><div class="line"></div><div class="between">'+btn('sources','Training sources','quiet')+btn('wipe','Clear workout data','quiet')+'</div>','profile')
}
const emergency='<div class="help warn">'+icon('shield')+'<div><b>Call 999 in the UK</b> for chest tightness or heaviness, chest pain that persists or spreads, chest pain with sweating, nausea, dizziness or breathlessness, or severe difficulty breathing. Ask gym staff for help. Do not drive yourself.</div></div>';
function safety(inSession){
 show(inSession?'Stop exercising':'Pain or injury?',
 '<p class="spaced">Stop immediately for pain, dizziness, unusual breathlessness or feeling unwell. Put the weight down safely and tell gym staff.</p><div class="top">'+emergency+'</div>'+
 '<p class="top">For sharp, joint or spreading pain, tingling or numbness, stop the movement. Do not try a substitute to push through it. Seek medical advice before resuming. Use NHS 111 if you need urgent advice.</p>'+
 (inSession?btn('stopNow','End workout','dangerBtn wide top'):'<p class="top">Have an injury, symptoms or a recent operation? Check with a healthcare professional before you start.</p>'+btn('avoid','Set areas to avoid','secondary wide top'))+
 '<div class="centre spaced">'+btn('sources','Read the guidance','quiet')+'</div>','safety')
}
const refs=[
 ['Mayo Clinic · Isometric holds','https://www.mayoclinic.org/healthy-lifestyle/fitness/expert-answers/isometric-exercises/faq-20058186'],
 ['Forte · Isometric chest squeeze','https://forteapp.co/exercises/isometric-chest-squeezes'],
 ['ACSM · Resistance training for healthy adults','https://pubmed.ncbi.nlm.nih.gov/41843416/'],
 ['ACSM · Training effort and progression','https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823/'],
 ['ACSM · Progression models','https://pubmed.ncbi.nlm.nih.gov/19204579/'],
 ['NHS · Strength and flexibility','https://www.nhs.uk/live-well/exercise/how-to-improve-strength-flexibility/'],
 ['NHS · Warm-up and when to stop','https://www.nhs.uk/live-well/exercise/how-to-warm-up-before-exercising/'],
 ['NHS · Knee exercises','https://www.leedsth.nhs.uk/patients/resources/knee-exercises/'],
 ['NHS · When to use 111','https://www.londonambulance.nhs.uk/our-services/urgent-care/when-to-use-111/'],
 ['NHS · Chest pain','https://www.nhs.uk/symptoms/chest-pain/'],
 ['NHS · Shortness of breath','https://www.nhs.uk/symptoms/shortness-of-breath/'],
 ['Mayo Clinic · Lifting technique','https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/weight-training/art-20045842'],
 ['ACE · Exercise library','https://www.acefitness.org/resources/everyone/exercise-library/experience/beginner/'],
 ['PureGym · Cable machines','https://www.puregym.com/blog/a-beginner-s-guide-to-cable-machines/'],
 ['PureGym · Seated hip abduction','https://www.puregym.com/exercises/legs/inner-outer-thigh/seated-hip-abduction/'],
 ['PureGym · Pallof press','https://www.puregym.com/exercises/abs/pallof-press/'],
 ['Research review · Rest between sets','https://pubmed.ncbi.nlm.nih.gov/39205815/'],
 ['Research review · Targeted fat loss','https://hummov.awf.wroc.pl/A-proposed-model-to-test-the-hypothesis-of-exercise-induced-localized-fat-reduction%2C143162%2C0%2C2.html'],
 ['PureGym · Chest exercises','https://www.puregym.com/exercises/chest/'],
 ['PureGym · Machine setup','https://www.puregym.com/blog/how-to-use-gym-equipment/'],
 ['Technogym · Kinesis station guide','https://cdn.innocode.digital/qicraft.no/uploads/sites/12/2020/11/um-0sm01094_kinesisstations_en-en.pdf#page=39'],
 ['Technogym · Rear Kick','https://www.technogym.com/en-GB/product/pure-strength-rear-kick_MG40.html'],
 ['PureGym · Hip thrust','https://www.puregym.com/exercises/glutes/hip-thrusts/'],
 ['Exercise photos · Free Exercise DB','https://github.com/yuhonas/free-exercise-db']
];
function sources(){show('Training sources','<p>These sources inform the exercise cues and training principles. Setwise uses its own trial weights, weekly phases and adjustment rules. These are estimates for healthy adults. Your target body weight is never used to choose a load.</p><div class="line"></div><div class="stack">'+refs.map(([n,url])=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+n+'</a>').join('')+'</div>')}
function build(){
 if(!c.focus.length){note('Choose one or more muscles first.');Q('.part').focus();return}
 let p=plan(c,db.history);
 if(p.missing.length){
  show('Adjust your choices','<p>We couldn’t fit '+p.missing.map(n=>groups[n]).join(', ')+' with this time limit, experience and equipment. Try fewer muscles, more time or different equipment. Keep any safety restrictions you need.</p>'+(c.gym?btn('mygym','Manage my gym','secondary wide top'):'')+btn('close','Edit workout','cta wide top'));
  return;
 }
 draft=prepare(p);save();page='review';render(true)
}
const warmInfo=p=>(p.c.avoid.length?'Use 6 minutes of easy, pain-free movement cleared for you.':'Walk or march gently for 6 minutes, gradually increasing your pace.')+' Take '+(p.warm/60-6)+' min to practise the first movement with very little resistance. Check the seat, pins and safety stops.';
function setPhase(phase,seconds=0){
 run.phase=phase;
 run.timer=seconds?{end:Date.now()+seconds*1000,total:seconds,paused:null}:null;
 if(run.timer&&run.pausedAt)run.timer.paused=seconds;
 save();render(true)
}
function pause(){
 if(!run||run.pausedAt)return;
 if(run.timer)run.timer.paused=timeLeft();
 run.pausedAt=Date.now();save()
}
function resume(){
 if(!run?.pausedAt)return;
 run.pausedMs+=Date.now()-run.pausedAt;run.pausedAt=null;
 if(run.timer){run.timer.end=Date.now()+run.timer.paused*1000;run.timer.paused=null}
 save();render(true)
}
function finish(){
 const entry={date:run.start,elapsed:timeSpent(),program:progFor(run),caution:!!run.caution,c:{focus:run.c.focus,level:run.c.level,gym:!!run.c.gym,time:run.c.time,goal:run.c.goal},walkPlan:run.cardio,items:run.items,walk:run.phase==='walk'?Math.max(0,run.cardio*60-timeLeft()):0};
 if(done(entry)||entry.walk>0){
  db.history.unshift(entry);db.history=db.history.slice(0,120);
  recordIndex=0;page='record';
 }else page='home';
 run=null;draft=null;c.focus=[];save();render(true)
}
function logText(l,t){
 const units=t.units||'kg';
 const text=[l.kg?l.kg+' '+units:'',l.count?l.count+(t.hold?' sec':exercises[t.id].sided?' / side':' reps'):''].filter(Boolean).join(' × ')||'Completed';
 return text+(effortLabels[l.effort]?' · '+effortLabels[l.effort]:'')
}
function historyPage(){
 return '<div class="lead"><h1>History</h1>'+btn('workout',run?'Resume session':'Plan workout','link')+'</div>'+programBar(active())+
  (!db.history.length?'<div class="box summaryBox">'+icon('history',38)+'<h2>No sessions yet</h2><p class="top">Your finished workouts and any weights you log will appear here on this device.</p></div>':'<div class="stack">'+db.history.map((h,i)=>btn('record:'+i,'<span>'+target(h)+'<small>'+niceDate(h.date)+' · '+done(h)+(done(h)===1?' set · ':' sets · ')+clock(h.elapsed)+'</small></span>'+icon('history',17),'box historyRow')).join('')+'</div><p class="small top">Up to 120 workouts saved in this browser.</p>')
}
// Show what the planner would use for a repeat of the latest session.
// Recompute with the current phase, preserving the original log and its units.
function nextTarget(h,t){
 if(recordIndex!==0||!t.log.length||!t.liftKey||!h.program||run)return '';
 if(h.caution)return '<p class="small spaced">You stopped for symptoms. Get advice before returning.</p>';
 const x=exercises[t.id],now=Date.now(),g=cycle(db.history,h.c.level,db.program,now);
 const r=recommendation({...t,log:[],skip:false},x,h.c,db.history,g,loadSettings(x,h.c),now);
 if(r.weighted&&r.kg===null)return '<p class="small spaced">'+r.tip+'</p>';
 const amount=(r.weighted?labelKg(r.kg,r.units)+' · ':'')+r.target+' '+repUnit(t);
 return '<details class="nextLoad"><summary>Next time · '+amount+'</summary><p class="small">'+r.tip+'</p></details>';
}
// Rebuild the exercise list with today's restrictions and fresh weight
// suggestions. Do not transfer any completed sets or manual overrides.
function repeatPlan(h,config){
 if(!h.program||h.caution||h.c.level!==config.level||!!h.c.gym!==!!config.gym)return null;
 const cfg={...config,focus:h.c.focus};
 const available=libraryFor(cfg);
 if(!h.items.length||h.items.some(t=>!available.includes(exercises[t.id])))return null;
 const p=plan(cfg);
 p.items=h.items.map(t=>({...dose(exercises[t.id],cfg),sets:t.sets}));
 if(p.items.length>maxMoves(p)||total(p)>capAll(p)||p.items.some(t=>t.sets>capEach(p))||p.warm+workTime(p.items)>cfg.time*60)return null;
 p.missing=[];
 if(h.walkPlan!==undefined&&h.c.time===cfg.time&&cfg.goal===h.c.goal&&!cfg.avoid.length)p.cardio=h.walkPlan;
 prepare(p);fitWalk(p);
 return p;
}
function recordPage(){
 const h=db.history[recordIndex];
 return '<div class="lead">'+btn('history','All history','quiet')+btn('delete','Delete session','quiet')+'</div><h1>'+target(h)+'</h1><p class="top">'+niceDate(h.date)+' · '+clock(h.elapsed)+' · '+done(h)+' of '+total(h)+' sets</p>'+(h.program?'<p class="lime spaced">'+weekText(h.program)+'</p>':'')+
  (!run&&!draft&&repeatPlan(h,c)?btn('repeat',icon('reset',17)+'Repeat workout','secondary wide spaced'):'')+
  '<div class="stack top">'+h.items.map(t=>'<div class="box"><b>'+exercises[t.id].name+'</b><div class="hdata">'+(t.log.map((l,i)=>'<span>'+(i+1)+'. '+logText(l,t)+'</span>').join('')||'Skipped')+'</div>'+nextTarget(h,t)+'</div>').join('')+
  (h.walk?'<p>Walk · '+clock(h.walk)+'</p>':'')+'</div>'+btn('workout',run?'Resume session':'Plan another workout','cta top wide')
}
function confirmEnd(){
 pause();page='run';render();show('End workout?','<p>Completed sets will be saved in your history.</p><div class="btns top">'+btn('resume','Keep training','secondary')+btn('stopNow','End workout','dangerBtn')+'</div>')
}
function navigate(to){close();page=to;render(true)}
function updateChoice(a){
 save();const y=window.scrollY;render();let b=document.querySelector('[data-do="'+a+'"]');if(b)b.focus({preventScroll:true});window.scrollTo(0,y)
}
document.addEventListener('click',ev=>{
 const el=ev.target.closest('button[data-do]');if(!el)return;
 const [a,arg,id,mode]=el.dataset.do.split(':'),n=Number(arg);
 switch(a){
 case 'close':return close();
 case 'workout':return navigate(run?'run':draft?'review':'home');
 case 'history':if(run)pause();return navigate('history');
 case 'record':recordIndex=n;return navigate('record');
 case 'repeat':{
  if(run||draft)return;
  const p=repeatPlan(db.history[recordIndex],c);
  if(!p)return note('Review your time and equipment before repeating this workout.');
  c.focus=p.c.focus.slice();draft=p;save();return navigate('review')
 }
 case 'profile':return profile();
 case 'offline':return offline.panel();
 case 'saveOffline':return offline.saveCopy();
 case 'removeOffline':return offline.confirmRemoval();
 case 'dropOffline':return offline.remove();
 case 'phone':return phoneGuide(arg);
 case 'copyPhone':return copyPhoneLink();
 case 'androidInstall':return requestInstall();
 case 'program':return openProgram();
 case 'weeks':case 'maintain':case 'automode':case 'restartprogram':case 'confirmrestart':case 'saveprogram':return changeProgram(a,arg);
 case 'load':return editLoad(arg);
 case 'autokg':return applyLoad(arg,null);
 case 'decCount':case 'incCount':case 'fillCount':return countChange(a);
 case 'effort':return rateSet(arg);
 case 'goal':case 'level':return pickOption(a);
 case 'setgoal':case 'setlevel':c[a.slice(3)]=n;close();return updateChoice(a.slice(3));
 case 'custom':return show('Time limit','<form id="customForm"><label class="input">Minutes (15–120)<input required type="number" min="15" max="120" name="time" inputmode="numeric" value="'+c.time+'"></label><button class="cta wide top">Set duration</button></form>');
 case 'mygym':return openGym();
 case 'gymtoggle':return toggleGym();
 case 'station':case 'gymextra':case 'allstations':case 'gymapply':return inventoryAction(a,arg);
 case 'machine':return stationViewer(arg,Number(id)||0,mode);
 case 'gear':case 'avoid':return editList(a,true);
 case 'listreset':edit=drawer==='gear'?[0,1,2,3]:[];return editList(drawer);
 case 'toggle':edit=edit.includes(n)?edit.filter(v=>v!==n):edit.concat(n);return editList(drawer);
 case 'apply':c[drawer]=edit;close();save();if(page==='review'){draft=null;page='home';render(true);build()}else render();break;
 case 'safety':return safety(false);
 case 'sources':return sources();
 case 'clear':c.focus=[];return updateChoice('clear');
 case 'time':c.time=n;return updateChoice(el.dataset.do);
 case 'focus':
   if(c.focus.includes(n))c.focus=c.focus.filter(x=>x!==n);
   else if(n>=7||c.focus.some(i=>i>=7))c.focus=[n];
   else c.focus.push(n);
   return updateChoice(el.dataset.do);
 case 'build':return build();
 case 'edit':draft=null;save();return navigate('home');

 case 'details':return detail(arg);
 case 'undo':return undoSet();
 case 'switch':return switchMove(n,id);
 case 'include':case 'plus':case 'minus':return editRow(a,arg);
 case 'enlarge':return enlarge(id,n);
 case 'shutphoto':return Q('#lightbox').close();
 case 'catalogue':return openCatalogue();
 case 'pick':case 'filter':case 'pickdone':case 'pickclear':return pickerAction(a,arg);
 case 'overview':return overview();
 case 'rotate':return rotatePlan();
 case 'walktoggle':case 'walkless':case 'walkmore':return changeWalk(a);
 case 'swap':return swap(n);
 case 'start':return show('Ready to train?','<p>Only start if you feel well and can perform these movements comfortably. If you have an injury or symptoms, get advice first.</p><div class="help warn top">'+icon('shield')+'<span>Stop if you feel pain, dizziness or unusual breathlessness. Tap <b>Pain? Stop</b> at any point.</span></div>'+btn('begin','I’m ready · Start warm-up','cta wide top')+'<div class="centre spaced">'+safetyButton()+'</div>');
 case 'begin':if(!draft?.items.length)return;close();run={...draft,program:progFor(draft),c:{...draft.c,age:'',target:''},start:Date.now(),idx:0,pausedAt:null,pausedMs:0};draft=null;page='run';return setPhase('warm',run.warm);
 case 'startSqueeze':return startSqueeze();
 case 'release':return endSqueeze();
 case 'advance':
  if(run.phase==='walk')return finish();
  if(['transfer','last'].includes(run.phase))return nextMove();
  return setPhase('work');
 case 'endWalk':return finish();
 case 'less':case 'more':{
  const left=Math.max(0,timeLeft()+(a==='less'?-15:15));
  run.timer.end=Date.now()+left*1000;run.timer.total=Math.max(run.timer.total,left);save();tick();break;
 }
 case 'skip':close();return show('Skip this exercise?', '<p>Any sets you’ve already completed will stay in your log.</p><div class="btns top">'+btn('close','Cancel','secondary')+btn('doSkip','Skip','cta')+'</div>');
 case 'doSkip':close();run.items[run.idx].skip=true;return nextMove();
 case 'pause':if(run.pausedAt)return resume();pause();render();break;
 case 'resume':close();return resume();
 case 'pain':run.caution=true;pause();render(true);return safety(true);
 case 'end':return confirmEnd();
 case 'stopNow':close();return finish();
 case 'wipe':return show('Clear workout data?','<p>This removes your saved profile, sessions and workout history here. Manage downloaded app files separately under Offline access.</p>'+btn('confirmWipe','Clear workout data','dangerBtn wide top'));
 case 'confirmWipe':db={c:defaults(),history:[],session:null};c=db.c;run=null;draft=null;save();return navigate('home');
 case 'delete':return show('Delete this session?',btn('doDelete','Delete permanently','dangerBtn wide top'));
 case 'doDelete':db.history.splice(recordIndex,1);save();return navigate('history');
 }
});
document.addEventListener('input',ev=>{
 if(ev.target.closest('#logForm')&&run?.phase==='work'&&ev.target.validity.valid){
  const t=run.items[run.idx];t.buffer=t.buffer||{};t.buffer[ev.target.name]=ev.target.value;save()
 }
});
// Only the tick should save a set. The phone keyboard’s Done key just
// finishes editing, so it cannot accidentally advance to rest.
document.addEventListener('keydown',ev=>{
 if(ev.key==='Enter'&&ev.target.matches('#logForm input')){
  ev.preventDefault();ev.target.blur();
 }
});
document.addEventListener('submit',ev=>{
 ev.preventDefault();const form=ev.target,d=new FormData(form);
 if(form.id==='loadForm')return applyLoad(form.dataset.ex,d);
 if(form.id==='logForm'&&run?.phase==='work'){
  const t=run.items[run.idx];
  const x=exercises[t.id],r=suggest(t);
  t.liftKey=liftKey(x,run.c);t.units=r.units;t.setTarget=r.target;
  t.log.push({kg:d.get('kg')||'',count:d.get('count')||'',target:r.target});
  delete t.buffer;return afterTick(t)
 }
 if(form.id==='profileForm'){c.age=d.get('age');c.target=d.get('target');note('Profile saved')}
 if(form.id==='customForm')c.time=Number(d.get('time'));
 close();save();render()
});
Q('#lightbox').addEventListener('close',()=>{expandedPhoto=null;Q('#lightbox').innerHTML=''});
setInterval(tick,300);
render();
