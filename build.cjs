'use strict';
// This is a static app. Unpack the photo sets at build time so that phones
// fetch only the pictures they actually use until "Save offline" is chosen.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const out=path.join(__dirname,'dist');
const from=f=>path.join(__dirname,f);
const files=['index.html','app.webmanifest','mark.svg','400Regular.ttf','700Bold.ttf',
  'DM-Sans-Licence.txt','gym.png','style.css','training.css','gym.css','progress.css',
  'art.js','training.js','gym.js','planner.js','progress.js','coaching.js','sets.js',
  'phone.js','offline.js','app.js'];
fs.mkdirSync(out,{recursive:true});
for(const file of files){
 if(file.endsWith('.js'))new vm.Script(fs.readFileSync(from(file),'utf8'),{filename:file});
 fs.copyFileSync(from(file),path.join(out,file));
}
for(const [dir,count] of [['gym',17],['photos',211],['icons',4]]){
 const images=JSON.parse(fs.readFileSync(from(dir+'-images.json'),'utf8'));
 if(Object.keys(images).length!==count)throw Error('Missing or extra images in '+dir);
 const folder=path.join(out,dir);
 fs.mkdirSync(folder,{recursive:true});
 for(const [name,b64] of Object.entries(images)){
  if(!/^[a-z0-9_-]+\.(jpg|png)$/.test(name))throw Error('Invalid image name');
  const data=Buffer.from(b64,'base64');
  if(data.length<100||data.toString('base64')!==b64)throw Error('Bad image '+name);
  fs.writeFileSync(path.join(folder,name),data);
 }
}
require('./offline-build.cjs');
