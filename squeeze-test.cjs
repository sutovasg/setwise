'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const model=require('./dist/training');
const squeeze=model.exercises.p367;
const t={id:squeeze.id,log:[],sets:2},run={items:[t],idx:0,phase:'work'};
let remaining=0,target=20;
const ctx=vm.createContext({run,suggest:()=>({target}),timeLeft:()=>remaining,Q:()=>({}),
 setPhase:(phase,total=0)=>{run.phase=phase;run.timer={total};remaining=total}});
for(const file of ['planner.js','sets.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'dist',file),'utf8'),ctx);
assert.match(ctx.photo(squeeze,0),/palmFront.*367-1\.jpg.*forceLeft.*forceRight/);
assert.match(ctx.photo(squeeze,1),/palmSide.*367-0\.jpg.*circle/);
for(target of [10,15,20,30,40]){
 delete t.buffer;
 ctx.startSqueeze();assert.equal(remaining,target+3);
 assert.equal(ctx.squeezeStatus().seconds,3);
 ctx.endSqueeze();assert.equal(t.buffer,undefined);
 ctx.startSqueeze();remaining=target;
 assert.equal(ctx.squeezeStatus().stage,'Press and hold');
 remaining-=5;ctx.endSqueeze();assert.equal(t.buffer.count,'5');
 ctx.startSqueeze();remaining=0;run.pausedAt=1;ctx.updateSqueeze();
 assert.equal(run.phase,'squeeze');run.pausedAt=null;ctx.updateSqueeze();
 assert.equal(run.phase,'work');assert.equal(t.buffer.count,String(target));
 assert.equal(t.log.length,0);
}
t.id='plank';ctx.startSqueeze();assert.equal(run.phase,'work');
console.log('Squeeze photos, countdown, early release, pause and manual logging verified.');
