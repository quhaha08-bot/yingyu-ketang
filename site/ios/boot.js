// 苹果网页版的启动程序：没装的时候教人添加到主屏幕；装好后准备文件、打开软件、在后台下载录音。
// 文件都在 packs/ 的大包里，目录在 index.json：{version, core:[包], packs:[[名字,大小]], files:{路径:[第几个包,开始,长度]}}。由 sw.js 取出来给网页用。
(function(){
'use strict';
var D=document,$=function(i){return D.getElementById(i)},box=$('boot'),UA=navigator.userAgent,SW=navigator.serviceWorker;
var ios=/iPhone|iPad|iPod/.test(UA)||(/Macintosh/.test(UA)&&navigator.maxTouchPoints>1),pad=ios&&!/iPhone|iPod/.test(UA);
var app=navigator.standalone===true||matchMedia('(display-mode:standalone)').matches,force=/[?&]web=1/.test(location.search);
// 试用时从管理后台回来，不要再出安装说明
try{if(force)sessionStorage.setItem('ktweb','1');else force=!!sessionStorage.getItem('ktweb')}catch(e){}
var ICON='<img class="i" alt="" src="icon-180.png">',STATE='ktstate',PACKS='ktpacks',busy=null,cur=null;
var SHARE='<svg viewBox="0 0 24 24" fill="none" stroke="#1f7ae0" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M8 6.5L12 2.8L16 6.5M8 10H5.5V21H18.5V10H16"/></svg>',PLUS='<svg viewBox="0 0 24 24" fill="none" stroke="#3a2a5e" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8V16M8 12H16"/></svg>';
function show(h){box.innerHTML='<div class="w">'+h+'</div>'}

/* ---------- 安装说明 ---------- */
function guide(){
 if(/MicroMessenger|QQ\/|DingTalk|Weibo/i.test(UA))return show(ICON+'<h1>英语课堂</h1><p>这里不能安装，请换到 Safari 打开：</p><ol><li>点右上角的 <b>···</b></li><li>选 <b>在 Safari 中打开</b>（或“在浏览器打开”）</li></ol>');
 if(!ios)return show(ICON+'<h1>英语课堂</h1><p>这个网址是给 iPhone 和 iPad 安装用的，请用 iPhone 或 iPad 的 Safari 打开。</p><p>安卓和 Windows 请到下载网站安装。</p><a class="b" href="../">去下载网站</a><button class="q" id="go">直接在浏览器里打开</button>'),start();
 show(ICON+'<h1>安装英语课堂</h1><p>'+(pad?'iPad':'iPhone')+' 不用下载安装包，三步就好：</p><ol><li>点 Safari '+(pad?'右上角':'下面')+'的分享按钮 '+SHARE+'<br><small>没看到的话，先点 <b>···</b>，再点“共享”。</small></li><li>往下找，点 <b>添加到主屏幕</b> '+PLUS+'<br><small>如果有“作为网页 App 打开”，请保持打开。</small></li><li>点右上角的 <b>添加</b>，再从主屏幕打开“英语课堂”</li></ol><small>第一次打开要联网，建议连 Wi-Fi，会下载约 '+'230'+' MB 的录音和图片。下载完，断网也能上课。</small><button class="q" id="go">先不安装，直接试用</button>');start()}
function start(){$('go').onclick=function(){try{sessionStorage.setItem('ktweb','1')}catch(e){}run()}}

/* ---------- 准备文件 ---------- */
function url(n){return new URL('packs/'+n,location.href).href}
function read(k){return caches.open(STATE).then(function(c){return c.match(k)}).then(function(r){return r?r.json():null})}
function write(k,v){return caches.open(STATE).then(function(c){return c.put(k,new Response(JSON.stringify(v),{headers:{'Content-Type':'application/json'}}))})}
function latest(){return fetch('index.json',{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('index');return r.json()})}
function wait(ms){return new Promise(function(r){setTimeout(r,ms)})}
/* 下载还没有的包。断了会重试；下好的不用再下。包的大小不对就不要 */
function get(ix,which,tick){return caches.open(PACKS).then(function(c){return c.keys().then(function(ks){var have={},done=0,all=0,q=[];ks.forEach(function(k){have[k.url]=1});
  which.forEach(function(i){var p=ix.packs[i];all+=p[1];if(have[url(p[0])])done+=p[1];else q.push(p)});tick(done,all);
  function one(p,n){return fetch(url(p[0]),{cache:'no-store'}).then(function(r){if(r.status!==200)throw new Error('http '+r.status);return r.blob()}).then(function(b){if(b.size!==p[1])throw new Error('size');return c.put(url(p[0]),new Response(b,{headers:{'Content-Length':String(b.size)}}))}).catch(function(e){if(e&&e.name==='QuotaExceededError'){e.full=true;throw e}if(n>=5)throw e;return wait(1000*Math.pow(2,n)).then(function(){return one(p,n+1)})})}
  function lane(){var p=q.shift();if(!p)return Promise.resolve();return one(p,0).then(function(){done+=p[1];tick(done,all);return lane()})}
  return Promise.all([lane(),lane(),lane()])})})}
function tell(m){return new Promise(function(ok){var ch=new MessageChannel();ch.port1.onmessage=function(){ok()};SW.controller.postMessage(m,[ch.port2]);setTimeout(ok,3000)})}
/* 只留目录里还用得到的包 */
function sweep(a){return caches.open(PACKS).then(function(c){return c.keys().then(function(ks){var keep={};a.forEach(function(ix){if(ix)ix.packs.forEach(function(p){keep[url(p[0])]=1})});return Promise.all(ks.map(function(k){return keep[k.url]?0:c.delete(k)}))})})}
function control(){return SW.register('sw.js').then(function(){return SW.ready}).then(function(){if(SW.controller)return;return new Promise(function(ok,no){SW.addEventListener('controllerchange',function(){ok()});setTimeout(function(){SW.controller?ok():no(new Error('sw'))},8000)})})}
function run(){
 if(!SW||!window.caches)return show(ICON+'<h1>英语课堂</h1><p>这里打不开。请关掉 Safari 的“无痕浏览”，或者把系统更新到 iOS 15 以上，再试一次。</p>');
 show(ICON+'<h1>英语课堂</h1><div class="g"><i id="gi"></i></div><p id="gt">正在打开……</p>');
 var t=function(a,b){if($('gi')){$('gi').style.width=Math.round(a*100/b)+'%';if(a<b)$('gt').textContent='第一次打开，正在准备…… '+Math.round(a*100/b)+'%'}};
 control().then(function(){return read('next')}).then(function(n){if(!n)return read('now');
   /* 上次下载好的新内容，从现在开始用 */
   return write('now',n).then(function(){return caches.open(STATE)}).then(function(c){return c.delete('next')}).then(function(){return n})})
 .then(function(ix){return ix||latest().then(function(n){return write('now',n).then(function(){return n})})})
 .then(function(ix){cur=ix;return get(ix,ix.core,t)}).then(function(){return tell('reload')}).then(open)
 .catch(function(e){show(ICON+'<h1>英语课堂</h1><p>'+(e&&e.full?'这台设备的空间不够了，请清理一些再打开。':'没有准备好，请检查网络后再试一次。')+'</p><button id="re">再试一次</button>');$('re').onclick=run})}
function open(){sounds();shell();var i=0;
 (["font.css", "style.css", "theme.css", "update.css"]).forEach(function(h){var l=D.createElement('link');l.rel='stylesheet';l.href=h;D.head.appendChild(l)});
 var js=["config.js", "content.js", "account.js", "icons.js", "anim.js", "scene.js", "cast.js", "theme.js", "confetti.js", "mic.js", "homework.js", "app.js", "changelog.js", "update.js"];js.forEach(function(s){var e=D.createElement('script');e.src=s;e.async=false;e.onload=function(){if(++i===js.length){box.parentNode.removeChild(box);later()}};D.body.appendChild(e)})}
/* 软件打开以后，再在后台下载其余的录音和图片 */
function later(){if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){});rest().then(function(){check(false)})}
function rest(){var el=null,all=cur.packs.map(function(_,i){return i});return get(cur,all,function(a,b){if(a<b){if(!el){el=D.createElement('div');el.id='dl';D.body.appendChild(el)}el.textContent='正在下载录音和图片 '+Math.floor(a*100/b)+'%'}})
 .then(function(){if(el){el.textContent='下载好了，断网也能用';setTimeout(function(){el.parentNode.removeChild(el)},4000)}return sweep([cur])},function(e){if(el)el.parentNode.removeChild(el);if(e&&e.full){var t=$('toast');t.textContent='设备空间不够，有些录音要联网才能听';t.style.display='block';setTimeout(function(){t.style.display='none'},6000)}else addEventListener('online',function f(){removeEventListener('online',f);rest()})})}
/* 有新内容就先全部下好，下次打开时换上 */
function check(manual){var say=function(s,m){if(window.onUpdate)onUpdate(s,m)};if(busy)return busy;
 busy=latest().then(function(n){if(n.id===cur.id){say('latest','已经是最新内容。');return}return read('next').then(function(x){if(x&&x.id===n.id){say('latest','新内容已下载，下次打开时生效。');return}
  return get(n,n.packs.map(function(_,i){return i}),function(){}).then(function(){return write('next',n)}).then(function(){return sweep([cur,n])}).then(function(){say('ready','新内容已下载，下次打开时生效。')})})})
 .catch(function(){if(manual)say('error','更新失败，请检查网络后再试。')}).then(function(){busy=null});return busy}

/* ---------- 和安卓外壳一样的接口 ---------- */
function shell(){window.Android={mic:function(){return true},updateInfo:function(){return JSON.stringify({url:'',version:cur.version})},setUpdateUrl:function(){return true},checkUpdate:function(m){if(m)check(true)}}}

/* ---------- 声音：苹果要求先点一下屏幕才能出声 ---------- */
function sounds(){var NA=window.Audio,AC=null,waiting=[],buf={},A=window.AudioContext||window.webkitAudioContext;
 // 44 字节的文件头加一小段静音，用来“解锁”
 var b=new Uint8Array(44+1600),v=new DataView(b.buffer);[0x52494646,0,0x57415645,0x666d7420].forEach(function(x,i){v.setUint32(i*4,x)});v.setUint32(4,36+1600,true);v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,16000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);v.setUint32(36,0x64617461);v.setUint32(40,1600,true);
 var quiet=URL.createObjectURL(new Blob([b],{type:'audio/wav'}));
 function ctx(){if(!AC&&A)AC=new A();return AC}
 /* 短音效用 Web Audio 放：不用每个都解锁，也没有延迟 */
 function Fx(src){this.src=src;this.currentTime=0}
 Fx.prototype.pause=function(){};Fx.prototype.play=function(){var c=ctx(),s=this.src;if(!c)return Promise.resolve();buf[s]=buf[s]||fetch(s).then(function(r){return r.arrayBuffer()}).then(function(d){return new Promise(function(ok,no){c.decodeAudioData(d,ok,no)})});
  return buf[s].then(function(x){var n=c.createBufferSource();n.buffer=x;n.connect(c.destination);n.start()},function(){delete buf[s]})};
 window.Audio=function(src){if(src&&/^fx\//.test(src))return new Fx(src);var a=src===undefined?new NA():new NA(src);a.setAttribute('playsinline','');waiting.push(a);return a};window.Audio.prototype=NA.prototype;
 function touch(){var c=ctx();if(c&&c.state!=='running')c.resume();waiting.splice(0).forEach(function(a){if(a.src&&!a.paused)return;if(!a.src)a.src=quiet;var p=a.play();if(p)p.catch(function(){})})}
 ['touchend','click','keydown'].forEach(function(e){addEventListener(e,touch,true)});
 session(navigator)}
function session(n){function set(t){try{if(n.audioSession&&n.audioSession.type!==t)n.audioSession.type=t}catch(e){}}set('playback');
 /* 要改原型，改在 navigator.mediaDevices 上的过一会儿会丢 */
 var md=window.MediaDevices&&MediaDevices.prototype,g=md&&md.getUserMedia;if(g)md.getUserMedia=function(c){set('play-and-record');return g.call(this,c).then(function(s){s.getTracks().forEach(function(t){var stop=t.stop;t.stop=function(){stop.call(t);set('playback')}});return s},function(e){set('playback');throw e})}}

if(app||force)run();else guide();
})();
