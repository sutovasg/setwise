const assert = require('node:assert/strict');
const {exercises,defaults,plan,est,pools,timing,moves,types,safe,substitute,areas,goals,levels,families,workTime}=require('./dist/training');
let ok=0,swaps=0,skips=0,restricted=0;const bad=[];
const list=Object.values(exercises);
function check(c,h=[]){
 let p=plan(c,h);
 let unique=new Set();
 for(let [i,t] of p.items.entries()){
   const x=exercises[t.id];
   assert(x&&safe(x,c));
   assert(!unique.has(x.fam));unique.add(x.fam);
   assert(t.sets>0&&t.sets<=levels[c.level][3]);
   assert.ok(c.focus.some(n=>pools[n].includes(x.fam)));
   assert(t.reps&&t.work>0&&t.rest>=60);
   assert.ok('MC'.includes(x.gear)||!moves(x.fam,c).some(y=>'MC'.includes(y.gear)));
   for(let o of moves(x.fam,c)){
    if(o.id===x.id)continue;
    const s=substitute(p,i,o);if(!s)continue;
    const u={...p,items:p.items.map((it,j)=>i===j?s.t:it),cardio:s.cardio};
    assert.ok(est(u)<=c.time&&s.t.sets>=1);swaps++;
   }
 }
 assert.ok(est(p)<=c.time);
 if(p.missing.length)skips++;if(c.avoid.length)restricted++;
 if(!c.avoid.length&&c.gear.length===4&&c.focus.length===1&&!p.items.length)bad.push(c);
 ok++;
}
for(let goal=0;goal<6;goal++)for(let level=0;level<5;level++)for(let time of timing.concat([18,29,47,120]))for(let part=0;part<10;part++)check({...defaults(),goal,level,time,focus:[part]});
for(let mask=1;mask<16;mask++)for(let l=0;l<5;l++)for(let part=0;part<10;part++)for(let k=-1;k<areas.length;k++)for(let time of [15,30,45,60,90]){
 check({...defaults(),level:l,goal:(mask+part)%6,gear:[0,1,2,3].filter(i=>mask>>i&1),focus:[part],time,avoid:k<0?[]:[k]});
}
for(let i=1;i<128;i++)for(let level=0;level<5;level++)for(const time of timing){
 const c={...defaults(),time,level,focus:[0,1,2,3,4,5,6].filter(n=>i>>n&1)};
 const p=plan(c);p.items.forEach(t=>t.log.push({count:8}));check(c,[p]);
}
console.log({ok,swaps,restricted,skips,bad:bad.length});
assert(!bad.length)

// Photo and duration regressions for the phone workout.
const model=require('./dist/training');
const {library,libraryFor}=model;
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const readFile=name=>fs.readFileSync(path.join(__dirname,'dist',name));
const ui=vm.createContext({...model,total:p=>p.items.reduce((n,i)=>n+i.sets,0)});
vm.runInContext(readFile("planner.js").toString()+"\nObject.assign(this,{prepare,revise,fitWalk,photoPath,capAll,capEach});",ui);
assert.equal(library.length,106);
assert.equal(new Set(library.map(x=>x.photo)).size,library.length);
assert.equal(new Set(library.map(x=>x.name)).size,library.length);
for(const x of library){
 assert(x.setup&&x.action&&x.tip);
 const paths=x.photo==='goblet'?['photos/18.jpg']:[ui.photoPath(x,0),ui.photoPath(x,1)];
 const buffers=paths.map(readFile);
 for(const b of buffers)assert(b.length>1000&&b[0]===255&&b[1]===216&&b.at(-2)===255&&b.at(-1)===217,'Invalid photo for '+x.name);
 if(buffers.length>1)assert(!buffers[0].equals(buffers[1]),x.name);
}
const chest={...defaults(),focus:[0]};
const m=ui.prepare(plan(chest));
assert.equal(libraryFor(chest).length,19);
assert.equal(m.items.length,5);
assert.equal(ui.total(m),10);
assert.equal(est(m),45);
assert.deepEqual([m.warm/60,Math.ceil(workTime(m.items)/60),m.cardio],[8,28,9]);
for(let goal=0;goal<6;goal++)assert.equal(est(plan({...chest,goal})),45);
const fly=m.items[1].id;
assert.equal(ui.revise(m,fly),'');
assert(!m.items.some(t=>t.id===fly)&&est(m)<45);
const rotation=plan(chest,[{items:m.items.map(t=>({id:t.id,log:[{}]}))}],true,m.excluded);
assert(!rotation.items.some(t=>t.id===fly));
assert(rotation.items.some(t=>!m.items.some(i=>i.id===t.id)));
assert.equal(ui.revise(m,fly),'');
assert.equal(m.items[1].id,fly);
assert.equal(est(m),45);
assert.equal(ui.revise(m,fly,1),'');
assert.equal(m.items[1].sets,3);
assert(m.cardio<9&&est(m)<=45);
assert.equal(ui.revise(m,fly,-1),'');
assert.equal(m.cardio,9);
const countByGroup=[];
let adjustments=0;
for(let n=0;n<10;n++){
 const options=libraryFor({...chest,focus:[n]});
 assert(options.length>=13);
 countByGroup.push(options.length);
 for(let level=0;level<5;level++) for(const time of timing){
  const config={...chest,time,level,focus:[n]};
  const p=ui.prepare(plan(config));
  for(let t of [...p.items])assert.equal(ui.revise(p,t.id),'');
  assert(!p.items.length&&!p.cardio);
  for(const x of libraryFor(config)){
    const msg=ui.revise(p,x.id);
    if(!msg){
     ui.revise(p,x.id,1);
     assert(p.items.every(t=>t.sets>0&&t.sets<=ui.capEach(p)));
     assert(ui.total(p)<=ui.capAll(p)&&est(p)<=time);
     assert.equal(new Set(p.items.map(t=>t.id)).size,p.items.length);
     adjustments++;
    }else assert(!p.items.some(t=>t.id===x.id));
  }
 }
}
console.log({photos:library.length,adjustments,countByGroup});

// Test every photographed station and the limits of a machine-only session.
const {stationIds,stations,gymDefaults,allMoves}=model;
const profile={...chest,...gymDefaults(chest),gym:true};
const machines={...profile,extras:[]};
assert.equal(stationIds.length,15);
assert.equal(allMoves.filter(x=>x.station).length,18);
assert.equal(libraryFor(machines).length,5);
assert.equal(libraryFor(profile).length,13);
assert.equal(libraryFor({...profile,gym:false}).length,19);
assert.equal(est(plan(profile)),45);
assert.equal(plan(profile).items.length,5);
assert.deepEqual(stations.pec[2],['fly','reverse']);
assert(libraryFor(machines,2).some(x=>x.id==='reverse'));
assert(!libraryFor(machines,2).some(x=>x.id==='fly'));
assert(!libraryFor(machines,4).length);
assert.deepEqual(plan({...machines,focus:[4]}).missing,[4]);
for(const key of stationIds){
 assert(readFile('gym/'+key+'.jpg').length>1000);
 const station=stations[key];
 for(const id of station[2]){
  const x=exercises[id];
  assert(x&&x.station===key&&x.setup&&x.action&&x.tip);
  assert(safe(x,{...machines,stations:[key]}));
  assert(!safe(x,{...machines,stations:stationIds.filter(k=>k!==key)}));
  assert(libraryFor({...machines,stations:[key]},x.group).includes(x));
 }
}
assert.equal(fs.readdirSync(path.join(__dirname,'dist/gym')).filter(f=>f.endsWith('.jpg')).length,17);
let gymChecks=0;
for(const extras of [[],[2],[3],[2,3]]) for(const level of [0,1,2,3,4]) for(const time of timing) for(const focus of [[0],[1],[2],[3],[4],[5],[6],[7],[8],[9],[0,2],[5,6]]){
 for(const unavailable of [null,'pec','chest','seated','step','shoulder','pulldown','row','kick']){
  const config={...profile,focus,extras,time,level,stations:stationIds.filter(x=>x!==unavailable)};
  const first=plan(config),history=[{items:first.items.map(t=>({id:t.id,log:[{}]}))}];
  const opts=libraryFor(config);
  for(const result of [first,plan(config,history,true)]){
   assert(est(result)<=time);
   const taken=new Set();
   for(const t of result.items){
    const x=exercises[t.id];assert(safe(x,config)&&opts.includes(x));
    if(x.station)assert(config.stations.includes(x.station));
    else assert(extras.includes(types[x.gear])&&!x.gymOnly);
    assert(!taken.has(x.fam));taken.add(x.fam);
    if(!extras.length)assert(x.station);
   }
   gymChecks++;
  }
 }
}
console.log({gymChecks,stations:stationIds.length});
