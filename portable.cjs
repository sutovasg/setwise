'use strict';
// Optional standalone file for browsers that can open local HTML. Do not put
// this file in dist. It carries the full personal photo set but no account data.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'dist'),output=process.argv[2]&&path.resolve(process.argv[2]);
if(!output||!path.isAbsolute(output))throw Error('Provide an output filename');
const read=f=>fs.readFileSync(path.join(root,f));
const data=(f,type)=>'data:'+type+';base64,'+read(f).toString('base64');
const photos={};
for(const dir of ['gym','photos'])for(const file of fs.readdirSync(path.join(root,dir))){
 if(file.endsWith('.jpg'))photos[dir+'/'+file]=data(dir+'/'+file,'image/jpeg');
}
const setup=[
 'const bundledPhotos='+JSON.stringify(photos)+';',
 'const launchedAsApp=()=>false,phoneLink=()=>"";',
 'const offline={button:()=>btn("offline",icon("check",17)+"Offline file","offlineLink"),panel:()=>show("Standalone copy","<p>All exercise demos, timers and planning tools are stored in this file. Only the external reference links need internet.</p><p>Open the same file in the same browser to return to your history. Some file viewers cannot keep local data. Keep the file private as it contains your gym photos.</p>"+btn("close","Done","cta wide top"))};'
].join('\n');
let html=read('index.html').toString()
 .replace(/<link rel="(?:manifest|apple-touch-icon|preload)"[^>]*>\s*/g,'')
 .replace('href="mark.svg"','href="'+data('mark.svg','image/svg+xml')+'"')
 .replace('<title>Setwise · My gym plan</title>','<title>Setwise · Offline</title>')
 .replace('<head>','<head><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; font-src data:; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; form-action \'none\'; base-uri \'none\'">')
 .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,f)=>'<style>'+(f==='style.css'?':root{--gym-photo:url('+data('gym.png','image/png')+')}':'')+read(f).toString()
   .replaceAll('url(gym.png)','var(--gym-photo)')
   .replace(/url\((400Regular.ttf|700Bold.ttf)\)/g,(_,file)=>'url('+data(file,'font/ttf')+')')+'</style>')
 .replace(/<script src="([^"]+)"><\/script>/g,(_,f)=>{
  if(f==='phone.js')return '';
  let js=f==='offline.js'?setup:read(f).toString();
  if(f==='gym.js'){
   js=js.replaceAll("gym/'+key+'.jpg", "'+bundledPhotos['gym/'+key+'.jpg']+'")
        .replaceAll("gym/'+pictures[j]+'.jpg", "'+bundledPhotos['gym/'+pictures[j]+'.jpg']+'");
  }
  if(f==='planner.js'){
   js=js.replace("return 'photos/'+x.photo+'-'+(flip?1-j:j)+'.jpg'","return bundledPhotos['photos/'+x.photo+'-'+(flip?1-j:j)+'.jpg']")
    .replace('src="photos/18.jpg"', 'src="'+photos['photos/18.jpg']+'"');
  }
  if(f==='app.js'){
   js=js.replace('setwise.local.1','setwise.portable.1').replace(' Manage downloaded app files separately under Offline access.','');
  }
  new vm.Script(js,{filename:f});
  return '<script>'+js+'</script>';
 })
 .replace('</head>',()=>'<script type="text/plain" id="font-licence">'+read('DM-Sans-Licence.txt')+'</script></head>');
assert(!/chatgpt|<script src=|<link rel="stylesheet"|src="(?:photos|gym)\//i.test(html));
assert.equal(Object.keys(photos).length,228);
fs.writeFileSync(output,html);
console.log('Standalone app bundled with',Object.keys(photos).length,'photographs and no remote dependencies.');
