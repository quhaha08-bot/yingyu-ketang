'use strict';
/* 账号、权限、老师改过的内容。服务器部分在 server/setup.sql；app.js 和 admin.js 都用它 */
window.Account=(function(){
var S=window.KT_SERVER||{},on=!!(S.url&&S.key),DAYS=30;
var FEATS=[['kid','幼儿乐园','teddy-bear'],['school','小学课本','backpack'],['songs','唱儿歌','musical-notes'],['play','小游戏','joker'],['practice','玩一玩和练习','video-game'],['my','我的单词','pencil']];
var ROLE={admin:'管理员',teacher:'老师',student:'学生'};
function get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
function put(k,v){try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
var me=on?get('acct'):null;/* {token,user,at} at：上次联网确认的时间 */
var units={},rev=0,dirty=false,busy=false,last=0;
/* 服务器在国外，先把连接建好，点登录时就不用再等 */
if(on)try{var pc=document.createElement('link');pc.rel='preconnect';pc.href=S.url;pc.crossOrigin='anonymous';document.head.appendChild(pc)}catch(e){}
/* 这几个重发一次没有坏处，连接断了就自动再试 */
var AGAIN={kt_login:1,kt_sync:1,kt_hw_list:1};

/* ---------- 服务器 ---------- */
function call(fn,args){return new Promise(function(ok){var done=false,end=function(r){if(!done){done=true;clearTimeout(t);ok(r)}},t=setTimeout(function(){end({ok:false,net:true,error:'连接太慢，请检查网络后再试'})},fn==='kt_unit_save'?90000:20000);
 (function go(n){fetch(S.url.replace(/\/+$/,'')+'/rest/v1/rpc/'+fn,{method:'POST',headers:{'Content-Type':'application/json',apikey:S.key},body:JSON.stringify(args)}).then(function(r){
  if(!r.ok)return end({ok:false,net:true,missing:r.status===404,error:'服务器暂时用不了，请稍后再试'});return r.json().then(end)}).catch(function(){if(done)return;if(n>0)setTimeout(function(){if(!done)go(n-1)},1200);else end({ok:false,net:true,error:'连不上网络，请检查后再试'})})})(AGAIN[fn]?2:0)})}
/* 登录后才能用的接口；登录失效时统一处理 */
function api(fn,args){args=args||{};var tk=me&&me.token;args.p_token=tk||'';return call(fn,args).then(function(r){if(r.error==='login'&&me&&me.token===tk){forget();if(A.onExpired)A.onExpired()}return r})}
function forget(){me=null;put('acct',null);units={};rev=0;save(function(){})}
function login(l,p){return call('kt_login',{p_login:l,p_pw:p}).then(function(r){if(!r.ok)return r;use(r.token,r.user);
 /* 账号对了就先进去，老师改过的内容由打开首页时的 sync 在后台拿。以前在这里等它，网络慢时要多等一倍 */
 apply();return r})}
function use(token,user){var same=get('acctWho')===user.id;me={token:token,user:user,at:Date.now()};put('acct',me);put('acctWho',user.id);if(!same){units={};rev=0}}
/* 登录码：有的网络连不上服务器。老师在能联网的地方替学生登录一次，把结果做成一段文字发过去，粘贴就能进，30 天内有效。
   里面是真的登录凭证，和密码一样不能公开；能连上服务器时照常同步。 */
function makeCode(l,p){return call('kt_login',{p_login:l,p_pw:p}).then(function(r){if(!r.ok)return r;if(r.user.role==='admin')return{ok:false,error:'管理员账号不能用登录码'};
 var u={};['id','login','name','role','feats','books','class'].forEach(function(k){u[k]=r.user[k]});
 return{ok:true,code:'KT1.'+btoa(unescape(encodeURIComponent(JSON.stringify({k:r.token,u:u,t:Date.now()})))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}})}
function useCode(s){var c=null,m=/KT1\.([\w-]+)/.exec(String(s).replace(/\s+/g,''));try{c=JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g,'+').replace(/_/g,'/')))))}catch(e){}
 var u=c&&c.u;if(!u||typeof c.k!=='string'||typeof u.id!=='number'||typeof u.name!=='string'||(u.role!=='student'&&u.role!=='teacher')||!Array.isArray(u.feats)||!(u.books===null||Array.isArray(u.books)))return{ok:false,error:'登录码不完整，请重新复制整段'};
 if(!(Math.abs(Date.now()-c.t)<DAYS*864e5))return{ok:false,error:'登录码过期了，或者这台设备的日期不对'};
 use(c.k,u);apply();return{ok:true,user:u}}
function logout(){var t=me&&me.token;forget();apply();if(t)call('kt_logout',{p_token:t})}

/* ---------- 同步 ---------- */
function sync(force){if(!on||!me||busy||(!force&&Date.now()-last<60000))return Promise.resolve(false);busy=true;var tk=me.token,b0=JSON.stringify(me.user.books);
 function pull(since){return api('kt_sync',{p_since:since}).then(function(r){if(!r.ok||!me||me.token!==tk)return false;
  /* 能看的课本变了，要从头再拿一遍 */
  if(since&&JSON.stringify(r.user.books)!==b0){units={};b0=JSON.stringify(r.user.books);return pull(0)}
  last=Date.now();var ch=JSON.stringify(me.user)!==JSON.stringify(r.user);me.user=r.user;me.at=last;put('acct',me);
  if(!since)units={};r.units.forEach(function(u){units[u.id]=u;ch=true});if(r.units.length||rev!==r.rev){rev=r.rev;save(function(){})}
  if(ch)dirty=true;return ch})}
 return pull(rev).then(function(x){busy=false;return x},function(){busy=false;return false})}

/* ---------- 存在本机，断网也能用 ---------- */
var db=null;
function openDb(cb){var fin=false;function end(){if(!fin){fin=true;cb()}}try{var r=indexedDB.open('cloud',1);r.onupgradeneeded=function(){r.result.createObjectStore('k')};r.onerror=end;r.onsuccess=function(){db=r.result;var q=db.transaction('k').objectStore('k').get('units');q.onsuccess=function(){var v=q.result;if(v&&me&&v.who===me.user.id){units=v.units;rev=v.rev}end()};q.onerror=end}}catch(e){end()}}
function save(cb){if(!db)return cb();try{var t=db.transaction('k','readwrite');t.objectStore('k').put({who:me?me.user.id:0,units:units,rev:rev},'units');t.oncomplete=t.onerror=function(){cb()}}catch(e){cb()}}

/* ---------- 把改过的内容放进课本 ---------- */
var books=window.CONTENT.books,BASE={},HOMEOF={},snd=null,PICRE=/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/;
books.forEach(function(b){BASE[b.id]=b.units.slice();b.units.forEach(function(u){HOMEOF[u.id]=u})});
function key(t){return String(t).trim().toLowerCase()}
/* 课程里已有的录音和配图，按文字找 */
function sounds(){if(snd)return snd;snd={en:{},zh:{},s:{}};function add(x,w){var k=key(x.en);if(x.a&&!snd.en[k])snd.en[k]=x.a;if(x.z&&!snd.zh[x.zh.trim()])snd.zh[x.zh.trim()]=x.z;if(w&&x.s&&!snd.s[k])snd.s[k]=x.s}
 books.forEach(function(b){BASE[b.id].forEach(function(u){u.words.forEach(function(x){add(x,true)});u.sents.concat(u.talk).forEach(function(x){add(x)});u.stories.forEach(function(s){s.lines.forEach(function(x){add(x)})})})});return snd}
function str(v,n){return typeof v==='string'?v.slice(0,n||400).trim():''}
function arr(v){return Array.isArray(v)?v.slice(0,200):[]}
function clean(d,id){var K=sounds(),old=HOMEOF[id],own={};
 if(old)old.words.concat(old.sents,old.talk,[].concat.apply([],old.stories.map(function(s){return s.lines}))).forEach(function(x){own[(x.who||'')+'|'+key(x.en)]=x});
 function item(x,word){x=x||{};var o={en:str(x.en),zh:str(x.zh)};if(!o.en)return null;if(x.who!==undefined)o.who=str(x.who,20)||'A';
  var w=own[(o.who||'')+'|'+key(o.en)],a=w&&w.a||K.en[key(o.en)],z=K.zh[o.zh];if(a)o.a=a;if(z)o.z=z;
  var s=typeof x.s==='string'?x.s:'';if(PICRE.test(s)||(s&&s.length<400&&!/[<>&"]/.test(s)&&s.indexOf('data:')))o.s=s;else if(word&&K.s[key(o.en)])o.s=K.s[key(o.en)];return o}
 function list(v,w){return arr(v).map(function(x){return item(x,w)}).filter(Boolean)}
 var u={id:id,en:str(d.en,80),zh:str(d.zh,80),words:list(d.words,true),sents:list(d.sents),talk:list(d.talk).map(function(x){if(!x.who)x.who='A';return x}),stories:arr(d.stories).map(function(s){s=s||{};var o={en:str(s.en,80),zh:str(s.zh,80),lines:list(s.lines)};if(s.q&&str(s.q.q))o.q={q:str(s.q.q),a:str(s.q.a)};return o}).filter(function(s){return s.lines.length})};
 if(old&&old.z&&old.zh===u.zh)u.z=old.z;return u}
function apply(){dirty=false;books.forEach(function(b){var mine=Object.keys(units).map(function(k){return units[k]}).filter(function(u){return u.book===b.id});
 b.units=BASE[b.id].map(function(u){var c=units[u.id];if(!c||c.book!==b.id)return u;if(c.hidden)return null;return c.data?clean(c.data,u.id):u}).filter(Boolean)
  .concat(mine.filter(function(c){return!HOMEOF[c.id]&&c.data&&!c.hidden}).sort(function(a,b){return a.data.n-b.data.n||(a.id<b.id?-1:1)}).map(function(c){return clean(c.data,c.id)}));
 b.units=b.units.filter(function(u){return u.words.length+u.sents.length+u.talk.length+u.stories.length})})}

/* ---------- 权限 ---------- */
function staff(){return!on||!!me&&me.user.role!=='student'}
function can(f){return staff()||!!me&&me.user.feats.indexOf(f)>=0}
function canBook(id){return staff()||!!me&&(!me.user.books||me.user.books.indexOf(id)>=0)}
/* 能不能打开这一课：课本和所在的栏目都要允许 */
function canUnit(id){var b=id.split('-')[0];return canBook(b)&&can(b.charAt(0)==='k'?'kid':'school')}
var A={on:on,FEATS:FEATS,ROLE:ROLE,PICRE:PICRE,BASE:BASE,HOMEOF:HOMEOF,api:api,login:login,makeCode:makeCode,useCode:useCode,logout:logout,sync:sync,apply:apply,staff:staff,can:can,canBook:canBook,canUnit:canUnit,
 picFor:function(en){return sounds().s[key(en)]||''},
 user:function(){return me&&me.user},units:function(){return units},
 dirty:function(){return dirty},
 /* 离线超过 30 天要联网登录一次 */
 stale:function(){return!me||Date.now()-me.at>DAYS*864e5},
 key:function(k){return on&&me?k+':'+me.user.id:k},
 load:function(cb){if(!on)return cb();openDb(function(){if(me)apply();cb()})}};
return A})();
