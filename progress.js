'use strict';
// Only finished sessions count. Group local dates into 7-day blocks from the
// first session so a Sunday/Monday pair is not two weeks of training.
const localDay=ms=>{const d=new Date(ms);return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000};
function cycle(history,level,prefs={},now=Date.now()){
 const length=[4,6,8].includes(prefs.length)?prefs.length:6;
 const easy=[2,2,2,1,1][level],today=localDay(now);
 const logged=history.filter(h=>h.program&&!h.caution&&h.date>=(prefs.from||0)&&h.date<=now&&h.items.some(t=>t.log.length)).map(h=>localDay(h.date));
 let start=today,last=today,reset=false;
 const days=[];
 for(const date of logged){
  if(last-date>=21){reset=true;break}
  days.push(date);start=date;last=date;
 }
 const week=new Set([...days,today].map(d=>Math.floor((d-start)/7))).size;
 const mode=prefs.maintain||week>length?'Maintain':week<=easy?'Ease in':'Build';
 return {week,length,easy,mode,start,reset,from:prefs.from||0,level};
}
const plateIds=['leg','p426','p428','p429','p430','p432','p312','gymPull','gymHip','gymKick','gymFly'];
const dualCables=['cfly','p113','p767','p345','p440','p127','p134','gymOverhead','gymIncline','gymSquat'];
function unitsFor(x,c){
 if(x.gear==='B'||x.id==='p402')return 'Bodyweight';
 if(plateIds.includes(x.id)||(c.gym&&['preacher','mrow'].includes(x.id)))return 'kg added';
 if(x.gear==='D'&&!x.solo)return 'kg each';
 if(dualCables.includes(x.id)||(c.gym&&x.id==='row'))return 'kg / stack';
 return 'kg';
}
function liftKey(x,c){
 return [x.id,c.gym&&'MC'.includes(x.gear)?'gym':'regular',unitsFor(x,c)].join('|');
}
function bounds(t){
 const reps=t.reps.match(/\d+/g).map(Number);
 return {low:reps[0],high:reps[1]||reps[0]};
}
const roundLoad=n=>Math.round(n*1000)/1000;
const numberKg=v=>v!==null&&v!==undefined&&v!==''&&Number.isFinite(+v)&&+v>=0&&+v<=1500?+v:null;
// Low first-try examples, never inferred from age or goal weight. Machines
// differ by lever, pulley ratio, starting resistance and weight stack.
function trialKg(x,c){
 const u=unitsFor(x,c),l=c.level;
 if(u==='Bodyweight')return null;
 if(u==='kg added')return 0;
 const small=['side','rear','front','rotate','fly','scap','hammer','curl','tri','tricepsOH','brace','chop','lateral'].includes(x.fam);
 if(x.gear==='D')return (small?[0.5,1,1,2,2]:x.group>=5?[1,2,2,4,5]:[1,1,2,3,4])[l];
 if(x.fam==='rotate')return [0.5,0.5,1,1,1][l];
 if(u==='kg / stack'||x.sided||x.gear==='C'&&small)return [1,1,1.25,2.5,2.5][l];
 if(small||!x.compound)return [1,1.25,2.5,2.5,5][l];
 if(x.fam==='squat')return [2.5,5,10,15,20][l];
 return [2.5,2.5,5,7.5,10][l];
}
function previousLifts(history,x,c,now){
 const key=liftKey(x,c);
 return history.filter(h=>h.date<=now).map(h=>({
  date:h.date,warning:!!h.caution,level:h.c.level,
  item:h.items.find(i=>i.id===x.id&&i.log.length&&i.liftKey===key)
 })).filter(v=>v.item);
}
function cleanSession(t,kg,high,weighted){
 return !!t&&!t.skip&&t.log.length===t.sets&&t.log.at(-1)?.effort==='easy'&&
 t.log.every(s=>Number(s.count)>=high&&(!weighted||numberKg(s.kg)===kg)&&s.effort!=='hard'&&s.effort!=='close');
}
function recommendation(t,x,c,history,program,settings={},now=Date.now()){
 const units=unitsFor(x,c),weighted=units!=='Bodyweight',added=units==='kg added';
 const {low,high}=bounds(t),first=trialKg(x,c);
 const records=previousLifts(history,x,c,now),last=records[0],prev=last?.item;
 const lastSet=prev?.log.at(-1),current=t.log.at(-1);
 const reserve=[4,3,3,2,2][c.level];
 const room='Leave about '+reserve+' good reps in reserve.';
 const opening=added?'Check the empty machine first. '+room:weighted?'Try the lightest setting first. '+room:t.hold?'Hold only while you can breathe normally.':'Use a comfortable range. '+room;
 const make=(kg,target,tag,tip)=>({kg,target,tag,tip,units,weighted,low,high,reserve});
 const step=numberKg(settings.step)||0;
 function lower(kg){
  if(!weighted)return make(null,low,'Ease off','Rest longer or use an easier variation.');
  if(kg===null||kg<=0)return make(null,low,'Recheck','Use an easier exercise if the minimum is too hard.');
  const reduction=step||Math.max(0.25,Math.ceil(kg*0.1*4)/4);
  const less=roundLoad(kg-reduction);
  if(less<=0&&!added)return make(null,low,'Recheck','Try the lightest setting or choose an easier exercise.');
  return make(Math.max(0,less),low,'Lighter','Use a lighter setting you can control. Stop for pain.');
 }
 if(current){
  const kg=weighted?numberKg(current.kg):null;
  if(current.effort==='hard'||(current.count&&+current.count<low))return lower(kg);
  return make(kg,t.setTarget||low,'Same load',t.hold?opening:room);
 }
 if(last?.warning)return make(null,low,'Check first','You stopped for symptoms. Get advice before returning.');
 if(!prev||last.date<program.from||localDay(last.date)<program.start||localDay(now)-localDay(last.date)>=21||last.level>c.level||last.level<3&&c.level>=3&&c.goal===3){
  const oldKg=numberKg(lastSet?.kg);
  return make(first!==null&&oldKg!==null?Math.min(first,oldKg):first,low,prev?'Recheck':'Trial',opening);
 }
 const kg=weighted?numberKg(lastSet.kg):null;
 if(lastSet.effort==='hard'||(lastSet.count&&+lastSet.count<low))return lower(kg);
 if(weighted&&kg===null)return make(first,low,'Trial',opening);
 // If a difficult set was followed by a manual override, do not carry
 // that weight forward unless the user actually reduced it.
 const hardSet=prev.log.findLast(s=>s.effort==='hard'||(s.count&&+s.count<low));
 if(weighted&&hardSet&&numberKg(hardSet.kg)!==null&&kg>=numberKg(hardSet.kg))return lower(numberKg(hardSet.kg));
 const uniform=!weighted||prev.log.every(s=>numberKg(s.kg)===kg);
 const complete=prev.log.length===prev.sets&&!prev.skip&&prev.log.every(s=>+s.count>=low);
 const comfortable=complete&&uniform&&prev.log.at(-1).effort==='easy'&&prev.log.every(s=>!['hard','close'].includes(s.effort));
 const least=complete?Math.min(high,...prev.log.map(s=>+s.count)):low;
 if(t.hold)return make(null,low,'Repeat',opening);
 if(program.mode==='Maintain')return make(kg,least,'Maintain',weighted?'Repeat a comfortable load. Reduce it whenever needed.':'Repeat comfortable reps with good form.');
 if(!comfortable||prev.sets<t.sets)return make(kg,least,'Repeat',weighted?'Repeat a controlled load and record your reps and effort.':'Keep your form steady and record your reps.');
 if(least<high)return make(kg,least+1,'Add a rep','Try one more controlled rep per set. '+room);
 if(!weighted||program.mode!=='Build')return make(kg,least,'Hold steady','Stay within the target range and keep a few reps in reserve.');
 const prior=records[1];
 const qualifies=prior&&!prior.warning&&prior.date>=program.from&&localDay(prior.date)>=program.start&&
  localDay(last.date)>localDay(prior.date)&&localDay(last.date)-localDay(prior.date)<21&&
  prior.item.sets>=t.sets&&cleanSession(prior.item,kg,high,true)&&cleanSession(prev,kg,high,true);
 if(!qualifies)return make(kg,high,'Repeat','Repeat the top of the range comfortably on another day first.');
 const total=kg+(added?(numberKg(settings.base)||0):0);
 if(total<=0)return make(kg,high,'Check load','Enter the machine’s starting resistance before adding plates.');
 const increase=step||Math.floor(total*0.05*4)/4;
 if(increase<=0||increase>total*0.1||kg+increase>1500)return make(kg,high,'Hold steady','The next jump may be too big. Keep the load or check for a smaller step.');
 return make(roundLoad(kg+increase),low,'Small increase','Two comfortable sessions. Stay at '+kg+' '+units+' if this step is unavailable.');
}
if(typeof module!=='undefined')module.exports={cycle,bounds,numberKg,unitsFor,liftKey,trialKg,previousLifts,recommendation,cleanSession,localDay};
