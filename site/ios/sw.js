// 苹果网页版：把 packs/ 大包里的文件当成一个个普通文件给网页。没下载的先从网上取那一小段。构建号 9a86b4aff01f
'use strict';
const SHELL='ktshell-9a86b4aff01f',FILES=['./','index.html','boot.js','boot.css','manifest.webmanifest','icon-180.png'],BASE=new URL('./',self.location).href;
const TYPES={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',txt:'text/plain; charset=utf-8',m4a:'audio/mp4',mp3:'audio/mpeg',webp:'image/webp',woff2:'font/woff2',wasm:'application/wasm'};
let index=null,recent=new Map();
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(SHELL).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'no-store'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('ktshell-')&&k!==SHELL).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='reload'){index=null;recent.clear();e.ports[0].postMessage(1)}});
function dir(){return index||(index=caches.open('ktstate').then(c=>c.match('now')).then(r=>r?r.json():null).then(x=>{if(!x)index=null;return x}))}
// 最近用过的几个包留在手边，同一课的录音在同一个包里
function pack(name){let p=recent.get(name);if(p){recent.delete(name);recent.set(name,p);return p}
 p=caches.open('ktpacks').then(c=>c.match(BASE+'packs/'+name)).then(r=>r?r.blob():null).then(b=>{if(!b)recent.delete(name);return b},()=>{recent.delete(name);return null});
 recent.set(name,p);if(recent.size>6)recent.delete(recent.keys().next().value);return p}
async function file(path,range){const ix=await dir();if(!ix)return null;const f=ix.files[path.endsWith('.ogg')?path.slice(0,-3)+'m4a':path];if(!f)return new Response('',{status:404});
 const [i,at,n]=f,name=ix.packs[i][0],type=TYPES[path.endsWith('.ogg')?'m4a':path.split('.').pop()]||'application/octet-stream';let b=await pack(name);
 if(b)b=b.slice(at,at+n,type);
 else{const r=await fetch(BASE+'packs/'+name,{headers:{Range:`bytes=${at}-${at+n-1}`}});if(r.status===206)b=await r.blob();else if(r.status===200)b=(await r.blob()).slice(at,at+n);else return new Response('',{status:404});b=b.slice(0,n,type)}
 const h={'Content-Type':type,'Accept-Ranges':'bytes','Cache-Control':'no-cache'},m=/^bytes=(\d*)-(\d*)$/.exec(range||'');
 if(m&&(m[1]||m[2])){let a=m[1]?+m[1]:Math.max(0,n-m[2]),z=m[1]&&m[2]?Math.min(+m[2],n-1):n-1;if(a<=z){h['Content-Range']=`bytes ${a}-${z}/${n}`;h['Content-Length']=String(z-a+1);return new Response(b.slice(a,z+1,type),{status:206,headers:h})}}
 h['Content-Length']=String(n);return new Response(b,{headers:h})}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||!u.href.startsWith(BASE))return;let p=decodeURIComponent(u.pathname.slice(new URL(BASE).pathname.length));
 if(p.startsWith('packs/')||p==='index.json'||p==='sw.js')return;
 if(!p||FILES.includes(p)){e.respondWith(caches.open(SHELL).then(c=>c.match(p||'./')).then(r=>r||fetch(e.request)));return}
 e.respondWith(file(p,e.request.headers.get('Range')).then(r=>r||fetch(e.request)))});
