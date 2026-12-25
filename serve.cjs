'use strict';
// Development preview bound to the local computer. Serve only built files.
const http=require('node:http'),path=require('node:path'),fs=require('node:fs');
const root=path.join(__dirname,'dist');
const types={js:'text/javascript',html:'text/html; charset=utf-8',css:'text/css',ttf:'font/ttf',png:'image/png',jpg:'image/jpeg',webmanifest:'application/manifest+json',svg:'image/svg+xml',txt:'text/plain'};
const port=Number(process.env.PORT||8080);
http.createServer((req,res)=>{
 if(!['127.0.0.1:'+port,'localhost:'+port].includes(req.headers.host)){res.writeHead(403);return res.end()}
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end()}
 const pathname=req.url.split('?')[0],file=pathname==='/'?'index.html':pathname.slice(1);
 const type=types[path.extname(file).slice(1)];
 if(!/^(?:(gym|photos|icons)\/)?[a-zA-Z0-9_-]+\.[a-z]+$/.test(file)||!type){res.writeHead(404);return res.end()}
 fs.readFile(path.join(root,file),(error,data)=>{
  if(error){res.writeHead(404);return res.end()}
  res.writeHead(200,{'Content-Type':type,'Content-Length':data.length,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});
  res.end(req.method==='HEAD'?undefined:data)
 })
}).listen(port,'127.0.0.1',()=>console.log('Open http://127.0.0.1:'+port+'/'));
