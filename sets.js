'use strict';
function nextMove(){
 run.idx++;
 if(run.idx<run.items.length)setPhase('work');
 else if(run.cardio)setPhase('walk',run.cardio*60);
 else finish()
}
function afterTick(t){
 if(t.log.length<t.sets)setPhase('rest',t.rest);
 else if(run.idx+1<run.items.length)setPhase('transfer',stationTime(t));
 else setPhase('last')
}
function undoSet(){
 const i=run.items.findLastIndex(t=>t.log.length);
 if(i>=0){
  run.idx=i;const t=run.items[i];t.buffer=t.log.pop();
  run.items.slice(i).forEach(t=>t.skip=false);setPhase('work');
 }
}
const prepSeconds=3;
function startSqueeze(){
 if(!run||run.pausedAt||run.phase!=='work')return;
 const t=run.items[run.idx];
 if(t?.id!=='p367'||t.log.length>=t.sets)return;
 setPhase('squeeze',prepSeconds+suggest(t).target);
}
function endSqueeze(){
 if(run?.phase!=='squeeze'||run.pausedAt)return;
 const t=run.items[run.idx],seconds=Math.max(0,run.timer.total-prepSeconds-timeLeft());
 if(seconds>0)t.buffer={count:String(seconds),timed:true};
 setPhase('work');
}
function squeezeStatus(){
 const left=timeLeft(),holding=run.timer.total-prepSeconds;
 return left>holding?{seconds:left-holding,stage:'Get ready',hint:'Bring your palms together.'}:
  {seconds:left,stage:'Press and hold',hint:'Keep breathing. Release if uncomfortable.'};
}
function squeezeTimer(t){
 const info=squeezeStatus();
 return '<div class="lead"><h2>'+exercises[t.id].name+'</h2><span class="small">Set '+(t.log.length+1)+' of '+t.sets+'</span></div>'+
  '<div class="palmDemo"><div class="holdImage">'+photo(exercises[t.id])+'</div></div>'+
  '<div class="centre holdTimer"><div class="lime" id="holdStage" role="status">'+info.stage+'</div><div class="timer" id="holdSeconds">'+clock(info.seconds)+'</div>'+
  '<p id="holdHint">'+info.hint+'</p>'+btn('release','Release early','secondary wide top')+'</div>';
}
function updateSqueeze(){
 if(run.pausedAt||!Q('#holdSeconds'))return;
 if(!timeLeft())return endSqueeze();
 const info=squeezeStatus();
 if(Q('#holdStage').textContent!==info.stage){
  Q('#holdStage').textContent=info.stage;
  Q('#holdHint').textContent=info.hint;
 }
 Q('#holdSeconds').textContent=clock(info.seconds);
}
function squeezeStart(t){
 const cue=t.buffer?.timed?'Release gently. Check your seconds, then tick.':'You’ll have 3 seconds to get ready.';
 const label=(t.buffer?.timed?'Restart ':'Start ')+suggest(t).target+' sec hold';
 return '<div class="palmStart">'+btn('startSqueeze',icon('play',16)+label,'secondary wide')+'<p class="small" role="status">'+cue+'</p></div>';
}
function tick(){
 if(!run||page!=='run')return;
 if(Q('#elapsed'))Q('#elapsed').textContent=clock(timeSpent());
 if(Q('#timeout'))Q('#timeout').hidden=timeSpent()<run.c.time*60;
 if(run.phase==='squeeze')return updateSqueeze();
 if(!run.timer||!Q('#clock'))return;
 const left=timeLeft();
 if(!left&&!run.pausedAt&&run.phase==='rest')return setPhase('work');
 Q('#clock').textContent=clock(left);
 Q('#timeBar').style.width=(left/run.timer.total*100)+'%';
 Q('#timeLabel').textContent=left?({warm:'Warm-up',walk:'Optional walk',rest:'Rest',change:'Change stations',transfer:'Rest & switch'}[run.phase]):'Time’s up';
 const b=Q('#timerNext');
 if(b)b.textContent=run.phase==='warm'?'Warm-up complete':run.phase==='walk'?'Finish workout':['change','transfer'].includes(run.phase)?'Next exercise':left?'End rest':'Start next set';
}
function timerUI(){
 const w=run.phase==='warm';
 return '<div class="box centre top"><div class="upper" id="timeLabel"></div><div class="timer" id="clock"></div><div class="timerTrack"><i id="timeBar"></i></div>'+
  '<p class="top">'+(w?warmInfo(run):run.phase==='change'?'Rest and set up your next exercise.':'Walk at a pace where you can talk. Ease off gradually before you stop.')+'</p>'+
  btn('advance','Continue','cta wide top','id="timerNext"')+(!w?btn('endWalk','Skip walk','quiet top'):'')+'</div>';
}
function restBlock(){
 const r=run.phase==='rest';
 return '<div class="compactTimer"><div class="between"><div><span id="timeLabel"></span> <b id="clock"></b></div><div class="row">'+btn('less','−15s','chip2')+btn('more','+15s','chip2')+'</div></div><div class="timerTrack"><i id="timeBar"></i></div>'+
 (!r?'<p class="small nextHint">Next · '+exercises[run.items[run.idx+1].id].name+'</p>':'')+btn('advance',r?'End rest':'Next exercise','cta wide','id="timerNext"')+'</div>'
}
function setTable(t){
 const x=exercises[t.id],r=suggest(t),bw=!r.weighted,countLabel=t.hold?'Sec':x.sided?'Reps / side':'Reps';
 const kgLabel=r.units;
 let list='';
 for(let i=0;i<t.sets;i++){
  const logged=t.log[i],turn=i===t.log.length&&run.phase==='work';
  const canUndo=!!logged&&i===t.log.length-1;
  const values=logged||(turn?t.buffer:null)||{};
  const kg=values.kg??(turn?r.kg??'':'');
  const suggested=t.reps.replace(' / side','').replace(' sec','');
  function input(name,value,hint){
   const isKG=name==='kg';
   return '<input class="setInput" inputmode="'+(isKG?'decimal':'numeric')+'" name="'+name+'" aria-label="'+(isKG?kgLabel:countLabel)+' for set '+(i+1)+'" type="number" min="'+(isKG?0:1)+'" max="'+(isKG?1500:999)+'" step="'+(isKG?'any':'1')+'" value="'+value+'" placeholder="'+hint+'">'
  }
  list+='<div class="setLine '+(turn?'now':logged?'checked':'waiting')+'"><strong>'+(i+1)+'</strong>'+
  (bw?'':turn?input('kg',kg,'—'):'<span>'+(logged?.kg||'—')+'</span>')+
  (turn?input('count',values.count||'','0'):'<span>'+(logged?logged.count||'—':suggested)+'</span>')+
  '<div class="tickCell">'+(turn?'<button class="setTick" type="submit" role="checkbox" aria-checked="false" aria-label="Complete set '+(i+1)+'"></button>':btn('undo',logged?icon('check',22):'','setTick',aria((canUndo?'Undo set ':logged?'Completed set ':'Set ')+(i+1))+' role="checkbox" aria-checked="'+!!logged+'" '+(!canUndo?'disabled':'')))+'</div></div>'
 }
 return '<form id="logForm" class="setbox '+(bw?'bodyOnly':'')+'"><div class="setLine setHead"><span>Set</span>'+(bw?'':'<span>'+kgLabel+'</span>')+'<span>'+countLabel+'</span><span>Done</span></div>'+list+(run.phase==='work'?counter(t,r):'')+'</form>';
}
function currentMove(){
 const t=run.items[run.idx],x=exercises[t.id],prev=previousLifts(db.history,x,run.c,run.start)[0]?.item;
 const hint=prev?.log.findLast(l=>l.kg||l.count),completed=t.log.length===t.sets;
 const check=completed?'<span class="success">'+icon('check',18)+' Done</span>':(!t.log.length?btn('swap:'+run.idx,icon('swap',17)+'Swap','quiet'):'');
 const timing=['rest','transfer'].includes(run.phase);
 return '<div class="lead"><div><h2>'+x.name+'</h2><p class="small">'+amount(t)+' · '+(t.sets>1?t.rest+'s rest':'Rest as needed')+' · '+x.muscle+'</p></div>'+check+'</div>'+
 photoPair(t.id)+'<details class="guide moveTips"><summary>How to do it</summary>'+guide(x.id)+'</details>'+
 (run.phase==='work'?(t.id==='p367'?squeezeStart(t):liveAdvice(t,suggest(t))):'')+setTable(t)+effortPanel(t)+
 (timing?restBlock():run.phase==='last'?'<div class="top">'+btn('advance',run.cardio?'Start '+run.cardio+' min walk':'Finish workout','cta wide')+(run.cardio?btn('endWalk','Finish without walk','quiet wide spaced'):'')+'</div>':'<p class="small spaced centre">Log after the set. Check the numbers, then tick to save.</p>')+
 (hint?'<p class="small spaced">Last time · '+logText(hint,prev)+'</p>':'')+
 '<div class="between spaced">'+(!completed?btn('skip','Skip '+(t.log.length?'remaining sets':'exercise'),'quiet'):'')+(done(run)?btn('undo','Undo last set','quiet'):'')+'</div>';
}
function live(){
 const t=run.items[run.idx];const isOldChange=run.phase==='change';
 const status=run.pausedAt?'<div class="box centre"><h2>Workout paused</h2><p class="top">Resume only when you feel well. If you stopped for pain, end the session and get advice.</p>'+btn('resume',icon('play',16)+'Resume workout','cta wide top')+btn('stopNow','End workout','quiet top')+'</div>':
 run.phase==='squeeze'?squeezeTimer(t):
 (run.phase==='warm'||run.phase==='walk'||isOldChange?timerUI()+(t?'<div class="upper top">Up next</div><div class="spaced">'+exerciseRow(t,run.idx)+'</div>':''):currentMove());
 return '<div class="run"><div class="rail">'+btn('pause',icon(run.pausedAt?'play':'pause',16)+'<span id="elapsed" class="num"></span>','secondary',aria(run.pausedAt?'Resume':'Pause'))+
 btn('pain',icon('shield',18)+'Pain? Stop','quiet danger')+btn('end','End','quiet')+'</div>'+
 '<div class="progress"><i style="width:'+done(run)/total(run)*100+'%"></i></div>'+
 '<div id="timeout" hidden><p class="spaced">You’ve reached your time limit. Don’t rush any remaining sets.</p></div>'+
 '<div class="between">'+btn('overview',icon('list',17)+(t?'Exercise '+(run.idx+1)+' of '+run.items.length:'Exercises'),'quiet viewList')+'<span class="small dim">'+done(run)+' / '+total(run)+' sets</span></div>'+status+'</div>'
}
function overview(){
 show('Workout checklist','<p class="small">'+done(run)+' of '+total(run)+' sets completed</p>'+run.items.map((t,i)=>{
 const complete=t.log.length===t.sets;
 return '<div class="option">'+thumb(t)+'<span class="'+(run.idx===i?'lime':'')+'">'+exercises[t.id].name+'<small>'+t.log.length+' / '+t.sets+' sets'+(t.skip?' · Skipped':run.idx===i&&!complete?' · Current':'')+'</small></span>'+(complete?icon('check'):'')+'</div>'
 }).join('')+btn('close','Back to session','secondary wide top'));
}
