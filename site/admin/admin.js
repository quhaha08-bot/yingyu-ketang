'use strict';
/* 管理后台：管理员和老师改内容、管账号。放在软件里，也能单独放到网站上用 */
(function(){
var $=function(s,r){return(r||document).querySelector(s)},app=$('#app'),A=Account,books=CONTENT.books,inApp=!!window.Android;
function all(s,r){return[].slice.call((r||document).querySelectorAll(s))}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function toast(t){var e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(function(){e.style.display='none'},3500)}
function pic(s){if(!s)return'';if(A.PICRE.test(s))return'<svg viewBox="0 0 640 360"><rect width="640" height="360" fill="#fff"/><image width="640" height="360" xlink:href="'+s+'"/></svg>';try{return Scene.render(s,'blue').svg}catch(e){return''}}
function modal(html,small){var m=document.createElement('div');m.className='mask';m.innerHTML='<div class="dlg'+(small?' s':'')+'" role="dialog" aria-modal="true">'+html+'</div>';document.body.appendChild(m);var old=document.activeElement;
 m.close=function(){if(m.parentNode){document.body.removeChild(m);if(old&&old.focus)old.focus()}};m.onclick=function(e){if(e.target===m)m.close()};var f=$('input,button',m);if(f)f.focus();return m}
function ask(t,yes,f){var m=modal('<h3>'+esc(t)+'</h3><div class="bar"><button data-n>取消</button><button class="go" data-y>'+esc(yes)+'</button></div>',true);$('[data-n]',m).onclick=m.close;$('[data-y]',m).onclick=function(){m.close();f()}}
var tab='c',bookId=null,dirty=false,drop=null;
/* 离开没保存的页面前先问一句 */
function safe(f){if(!dirty)return f();ask('有改动还没有保存，确定不要了吗？','不要了',function(){dirty=false;f()})}
window.addEventListener('beforeunload',function(e){if(dirty){e.preventDefault();e.returnValue=''}});
window.appBack=function(){var m=$('.mask');if(m){m.close();return true}if(drop)safe(drop);else safe(leave);return true};
document.addEventListener('keydown',function(e){if(e.key==='Escape'){var m=$('.mask');if(m)m.close()}});
function leave(){if(inApp)location.href='index.html'}

function login(msg){dirty=false;drop=null;app.innerHTML='<form class="lg"><h1>英语课堂 管理后台</h1><p class="err" role="alert">'+esc(msg||'')+'</p><label class="f">账号<input id="u" maxlength="30" autocomplete="username" autocapitalize="none" spellcheck="false"></label><label class="f">密码<input id="p" type="password" maxlength="72" autocomplete="current-password"></label><button class="go">登录</button></form>';
 if(!A.on){$('.lg').innerHTML='<h1>英语课堂 管理后台</h1><p>还没有连接账号服务器。</p>';return}
 $('#u').focus();$('.lg').onsubmit=function(e){e.preventDefault();var b=$('.lg .go');if(b.disabled)return;b.disabled=true;b.textContent='正在登录……';A.login($('#u').value,$('#p').value).then(function(r){/* 后台要等老师改过的内容拿到再打开，否则会盖掉别人的修改 */return r.ok&&A.user()?A.sync(true).then(function(){if(A.user())A.apply();return r}):r}).then(function(r){if(r.ok&&A.user())return start();b.disabled=false;b.textContent='登录';$('.err').textContent=r.error||'没有登录成功，请再试一次';$('#p').value=''})}}
A.onExpired=function(){all('.mask').forEach(function(m){m.close()});login('登录已经失效，请重新登录')};
function start(){if(!A.user())return login();if(!A.staff()){app.innerHTML='<div class="lg"><h1>英语课堂 管理后台</h1><p>学生账号不能进管理后台，请用老师或管理员账号登录。</p><button class="go" id="o">换一个账号</button></div>';$('#o').onclick=function(){A.logout();login()};return}show()}
function frame(html){var u=A.user();app.innerHTML='<header><h1>管理后台</h1><nav><button data-t="c">课程内容</button><button data-t="h">作业</button><button data-t="k">班级</button><button data-t="u">账号</button></nav><span class="sp"></span><span>'+esc(u.name)+'（'+A.ROLE[u.role]+'）</span>'+(inApp?'<button id="bk">返回软件</button>':'<button id="ot">退出登录</button>')+'</header><div class="wrap">'+html+'</div>';
 all('nav button').forEach(function(b){b.className=b.dataset.t===tab?'on':'';b.onclick=function(){safe(function(){tab=b.dataset.t;show()})}});
 if(inApp)$('#bk').onclick=function(){safe(leave)};else $('#ot').onclick=function(){safe(function(){A.logout();login()})}}
function show(){dirty=false;drop=null;scrollTo(0,0);tab==='c'?content():tab==='h'?homework():tab==='k'?classes():people()}

/* ---------- 课程内容 ---------- */
function curBook(){return books.filter(function(b){return b.id===bookId})[0]||books[0]}
function count(u){return[[u.words,'个单词'],[u.sents,'个句子'],[u.talk,'句对话'],[u.stories,'篇短文']].filter(function(x){return(x[0]||[]).length}).map(function(x){return x[0].length+' '+x[1]}).join('，')||'还没有内容'}
function firstPic(u){return(u.stories||[]).reduce(function(a,s){return a.concat(s.lines||[])},[]).concat(u.talk||[],u.sents||[],u.words||[]).map(function(x){return x.s}).filter(Boolean)[0]}
function content(){var b=curBook(),C=A.units();bookId=b.id;
 var rows=A.BASE[b.id].map(function(u){return{id:u.id,u:u,c:C[u.id]}}).concat(Object.keys(C).filter(function(k){return C[k].book===b.id&&!A.HOMEOF[k]&&C[k].data}).map(function(k){return{id:k,u:C[k].data,c:C[k]}}).sort(function(x,y){return x.u.n-y.u.n}));
 frame('<h2>课程内容</h2><p class="hint">点一课就能修改。保存后，联网的设备会自动换成新内容。</p><div class="bar"><select id="bs" aria-label="课本">'+books.map(function(x){return'<option value="'+esc(x.id)+'"'+(x===b?' selected':'')+'>'+esc(x.name)+'</option>'}).join('')+'</select><button class="go" id="nw">添加一课</button></div><div class="list">'+rows.map(function(r,i){var d=r.c&&r.c.data||r.u;return'<button class="li" data-i="'+i+'"><span class="th">'+pic(firstPic(d))+'</span><span><b>'+esc(d.en)+'　'+esc(d.zh)+'</b><small>'+count(d)+(r.c&&r.c.by?'　'+esc(r.c.by)+' 改于 '+day(r.c.at):'')+'</small></span>'+(r.c&&r.c.hidden?'<span class="tag off">已隐藏</span>':'')+(!A.HOMEOF[r.id]?'<span class="tag">自己加的</span>':r.c&&r.c.data?'<span class="tag">改过</span>':'')+'</button>'}).join('')+'</div>');
 $('#bs').onchange=function(){bookId=this.value;content()};$('#nw').onclick=function(){edit(null)};all('.li').forEach(function(e){e.onclick=function(){edit(rows[+e.dataset.i].id)}})}
function day(t){var d=new Date(t);return isNaN(d)?'':(d.getMonth()+1)+'月'+d.getDate()+'日'}

function copy(u){function it(x){var o={en:x.en||'',zh:x.zh||''};if(x.who!==undefined)o.who=x.who;if(x.s)o.s=x.s;return o}
 return{n:u.n||Date.now(),en:u.en||'',zh:u.zh||'',words:(u.words||[]).map(it),sents:(u.sents||[]).map(it),talk:(u.talk||[]).map(it),stories:(u.stories||[]).map(function(s){return{en:s.en||'',zh:s.zh||'',lines:(s.lines||[]).map(it),q:{q:s.q&&s.q.q||'',a:s.q&&s.q.a||''}}})}}
var SEC=[['words','单词','添加单词'],['sents','句子','添加句子'],['talk','对话','添加一句对话']];
function edit(id){var b=curBook(),c=id&&A.units()[id],base=id&&A.HOMEOF[id],d=copy(c&&c.data||base||{}),hidden=!!(c&&c.hidden),isNew=!id;if(isNew)id=b.id+'-c'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
 drop=show;frame('<h2>'+(isNew?'添加一课':'修改这一课')+'</h2><p class="hint">'+esc(b.name)+'。软件里已有的单词和句子会用原来的录音，新写的英文由设备自带的语音来读。</p><div class="box two"><label class="f">英文标题<input data-k="en" maxlength="80"></label><label class="f">中文标题<input data-k="zh" maxlength="80"></label></div>'+SEC.map(function(s){return'<section class="box" data-s="'+s[0]+'"></section>'}).join('')+'<section class="box" data-s="stories"></section><div class="save"><button class="go" id="sv">保存</button><button id="cl">取消</button><label class="chkb"><input type="checkbox" id="hd" style="vertical-align:middle">先藏起来，不给大家看</label><span class="sp"></span>'+(isNew?'':base?(c&&c.data?'<button class="bad" id="rm">恢复原来的内容</button>':''):'<button class="bad" id="rm">删除这一课</button>')+'</div>');
 function mark(){dirty=true}
 ['en','zh'].forEach(function(k){var e=$('.box [data-k="'+k+'"]');e.value=d[k];e.oninput=function(){d[k]=e.value;mark()}});$('#hd').checked=hidden;$('#hd').onchange=function(){hidden=this.checked;mark()};
 function rows(list,el,redo,who){list.forEach(function(x,i){var r=document.createElement('div');r.className='row'+(who?' w':'');
  r.innerHTML='<button class="p" aria-label="选图片">'+(pic(x.s)||'选图片')+'</button>'+(who?'<input data-k="who" maxlength="20" placeholder="谁说的" aria-label="谁说的">':'')+'<input data-k="en" maxlength="400" placeholder="英文" aria-label="英文"><input data-k="zh" maxlength="400" placeholder="中文" aria-label="中文"><span class="ops"><button data-u aria-label="上移"'+(i?'':' disabled')+'>↑</button><button data-d aria-label="下移"'+(i<list.length-1?'':' disabled')+'>↓</button><button class="bad" data-x>删除</button></span>';
  all('input',r).forEach(function(e){var k=e.dataset.k;e.value=x[k]||'';e.oninput=function(){x[k]=e.value;mark()};
   /* 软件里有这个词的图就自动配上 */
   if(k==='en')e.onchange=function(){var s=A.picFor(e.value);if(s&&!x.s){x.s=s;$('.p',r).innerHTML=pic(s)}}});
  $('.p',r).onclick=function(){pick(x,function(s){if(s)x.s=s;else delete x.s;mark();$('.p',r).innerHTML=pic(x.s)||'选图片'})};
  $('[data-u]',r).onclick=function(){list.splice(i-1,0,list.splice(i,1)[0]);mark();redo()};$('[data-d]',r).onclick=function(){list.splice(i+1,0,list.splice(i,1)[0]);mark();redo()};$('[data-x]',r).onclick=function(){list.splice(i,1);mark();redo()};el.appendChild(r)})}
 function adder(el,list,label,redo,who){var p=document.createElement('div');p.className='bar';p.style.margin='12px 0 0';p.innerHTML='<button data-a>'+label+'</button><button data-m>一次粘贴多行</button>';el.appendChild(p);
  $('[data-a]',p).onclick=function(){var o={en:'',zh:''};if(who)o.who=list.length?list[list.length-1].who==='Lily'?'Ben':'Lily':'Lily';list.push(o);mark();redo();var q=all('.row',el);q=q[q.length-1];if(q)$('[data-k="en"]',q).focus()};
  $('[data-m]',p).onclick=function(){var m=modal('<h3>一次粘贴多行</h3><p class="hint">每行一条，英文在前，中文在后'+(who?'，最前面写谁说的，例如：Lily: How are you? 你好吗？':'，例如：apple 苹果')+'</p><textarea aria-label="内容"></textarea><div class="bar"><button data-n>取消</button><button class="go" data-y>加进去</button></div>');$('textarea',m).focus();$('[data-n]',m).onclick=m.close;
   $('[data-y]',m).onclick=function(){var n=0;$('textarea',m).value.split('\n').forEach(function(l){l=l.trim();if(!l)return;var o={};if(who){var w=/^([A-Za-z][\w .]{0,18})[:：]\s*/.exec(l);o.who=w?w[1]:'A';if(w)l=l.slice(w[0].length)}
     var i=l.search(/[\u3400-\u9fff“（《]/);o.en=(i<0?l:l.slice(0,i)).replace(/[\s=|,，\-–:：]+$/,'').trim();o.zh=i<0?'':l.slice(i).trim();if(o.en){if(!who&&A.picFor(o.en))o.s=A.picFor(o.en);list.push(o);n++}});m.close();if(n){mark();redo();toast('加了 '+n+' 条')}else toast('没有找到英文内容')}}}
 function sec(s){var el=$('[data-s="'+s[0]+'"]'),l=d[s[0]],redo=function(){sec(s)};el.innerHTML='<h3>'+s[1]+'</h3>';rows(l,el,redo,s[0]==='talk');adder(el,l,s[2],redo,s[0]==='talk')}
 function stories(){var el=$('[data-s="stories"]');el.innerHTML='<h3>短文</h3>';d.stories.forEach(function(s,i){var v=document.createElement('div');v.className='story';v.innerHTML='<div class="two"><label class="f">短文英文标题<input data-k="en" maxlength="80"></label><label class="f">短文中文标题<input data-k="zh" maxlength="80"></label></div><div class="ls" style="margin-top:12px"></div><div class="two" style="margin-top:12px"><label class="f">问题（英文，可以不填）<input data-k="q"></label><label class="f">答案<input data-k="a"></label></div><div class="bar" style="margin:12px 0 0"><button class="bad" data-x>删除这篇短文</button></div>';
   all('.f input',v).forEach(function(e){var k=e.dataset.k,o=k==='q'||k==='a'?s.q:s;e.value=o[k]||'';e.oninput=function(){o[k]=e.value;mark()}});var ls=$('.ls',v);function redo(){ls.innerHTML='';rows(s.lines,ls,redo);adder(ls,s.lines,'添加一句',redo)}redo();
   $('[data-x]',v).onclick=function(){ask('删除这篇短文吗？','删除',function(){d.stories.splice(i,1);mark();stories()})};el.appendChild(v)});
  var p=document.createElement('button');p.textContent='添加短文';p.onclick=function(){d.stories.push({en:'',zh:'',lines:[{en:'',zh:''}],q:{q:'',a:''}});mark();stories()};el.appendChild(p)}
 SEC.forEach(sec);stories();
 $('#cl').onclick=function(){safe(show)};
 function send(data,h,ok){var b=$('#sv');b.disabled=true;b.textContent='正在保存……';A.api('kt_unit_save',{p_id:id,p_book:b0,p_data:data,p_hidden:h}).then(function(r){if(!A.user())return;if(!r.ok){b.disabled=false;b.textContent='保存';toast(r.error);return}
   return A.sync(true).then(function(){A.apply();dirty=false;toast(ok);if(A.user())show()})})}
 var b0=b.id;
 $('#sv').onclick=function(){var o=JSON.parse(JSON.stringify(d)),miss=0;function keep(l){return l.filter(function(x){x.en=x.en.trim();x.zh=x.zh.trim();if(x.en&&!x.zh||!x.en&&x.zh)miss++;return x.en})}
  o.en=o.en.trim();o.zh=o.zh.trim();if(!o.en||!o.zh){toast('请填写英文标题和中文标题');$('.box [data-k="'+(o.en?'zh':'en')+'"]').focus();return}
  SEC.forEach(function(s){o[s[0]]=keep(o[s[0]])});o.stories.forEach(function(s){s.lines=keep(s.lines);if(!s.en)s.en=o.en;if(!s.zh)s.zh=o.zh;if(!s.q.q.trim())delete s.q});o.stories=o.stories.filter(function(s){return s.lines.length});
  if(miss){toast('有 '+miss+' 条只填了英文或只填了中文，请补全或删除');return}
  if(!(o.words.length+o.sents.length+o.talk.length+o.stories.length)){toast('这一课还是空的，请至少加一个单词或句子');return}
  /* 自带的课只是隐藏、没有改内容时，不存副本，以后还能跟着更新 */
  var same=base&&!(c&&c.data)&&JSON.stringify(copy(base).words.concat(copy(base).sents,copy(base).talk,copy(base).stories))===JSON.stringify(d.words.concat(d.sents,d.talk,d.stories))&&base.en===o.en&&base.zh===o.zh;
  send(same?null:o,hidden,'已保存')};
 if($('#rm'))$('#rm').onclick=function(){base?ask('恢复成软件原来的内容吗？这一课的修改会丢掉。','恢复',function(){send(null,false,'已恢复')}):ask('删除这一课吗？删除后不能找回。','删除',function(){send(null,false,'已删除')})}}

/* 选图片：用软件里的图，或上传自己的 */
var lib=null;
function pick(x,done){if(!lib){var seen={};lib=[];books.forEach(function(b){A.BASE[b.id].forEach(function(u){u.words.forEach(function(w){if(w.s&&!seen[w.s]){seen[w.s]=1;lib.push(w)}})})})}
 var m=modal('<h3>选图片</h3><div class="bar" style="margin:0;justify-content:flex-start"><button class="go" data-f>上传自己的图片</button>'+(x.s?'<button class="bad" data-c>不要图片</button>':'')+'<button data-n>取消</button></div><input type="file" accept="image/*" style="display:none"><label class="f" style="margin-top:14px">或者用软件里的图<input data-q placeholder="输入英文或中文查找"></label><div class="pics"></div>'),q=$('[data-q]',m);
 function list(){var t=q.value.trim().toLowerCase(),l=lib.filter(function(w){return!t||w.en.toLowerCase().indexOf(t)>=0||w.zh.indexOf(t)>=0}).slice(0,24),p=$('.pics',m);p.innerHTML=l.map(function(w,i){return'<button data-i="'+i+'">'+pic(w.s)+esc(w.zh)+'</button>'}).join('')||'没有找到，可以上传自己的图片。';all('button',p).forEach(function(b){b.onclick=function(){m.close();done(l[+b.dataset.i].s)}})}
 q.value=(x.en||'').split(' ').length<3?x.en||'':'';list();if(!$('.pics button',m)){q.value='';list()}q.oninput=list;$('[data-n]',m).onclick=m.close;if($('[data-c]',m))$('[data-c]',m).onclick=function(){m.close();done('')};
 var f=$('[type=file]',m);$('[data-f]',m).onclick=function(){f.click()};
 f.onchange=function(){if(!f.files[0])return;var r=new FileReader();r.onload=function(){var i=new Image();i.onload=function(){var k=Math.min(1,960/i.width,720/i.height),c=document.createElement('canvas');c.width=Math.max(1,Math.round(i.width*k));c.height=Math.max(1,Math.round(i.height*k));var g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);m.close();done(c.toDataURL('image/jpeg',.78))};i.onerror=function(){toast('这张图片打不开，请换一张')};i.src=r.result};r.readAsDataURL(f.files[0])}}

/* ---------- 作业 ---------- */
var KIND={pick:'选择',spell:'拼写',fill:'填空',read:'朗读'};
function unitOf(id){for(var i=0;i<books.length;i++)for(var j=0;j<books[i].units.length;j++)if(books[i].units[j].id===id)return{b:books[i],u:books[i].units[j]}}
function ymd(s){var p=String(s).split('-');return(+p[1])+'月'+(+p[2])+'日'}
function trouble(r){return r.missing?'服务器还没有开通这个功能。请管理员把最新的“服务器设置”整段粘贴到 Supabase 的 SQL Editor 再运行一次。':r.error}
function homework(){frame('<h2>作业</h2><p class="hint">每一课都有自动出好的检查题：选择、拼写、填空、朗读。布置后，学生登录就能看到，做完成绩会自动交上来。</p><div class="bar"><button class="go" id="nw">布置作业</button></div><div class="list"><p style="padding:0 16px">正在读取……</p></div>');
 $('#nw').onclick=function(){assign()};A.api('kt_hw_list').then(function(r){var l=$('.list');if(tab!=='h'||!l||!$('#nw'))return;if(!r.ok){l.innerHTML='<p style="padding:0 16px">'+esc(trouble(r))+'</p>';return}
  l.innerHTML=r.list.map(function(h,i){var f=unitOf(h.unit),all_=h.total&&h.done>=h.total;return'<button class="li" data-i="'+i+'"><span class="th">'+(f?pic(firstPic(f.u)):'')+'</span><span><b>'+esc(h.title)+'</b><small>'+day(h.at)+' 布置'+(h.by?'（'+esc(h.by)+'）':'')+'　'+(h.due?ymd(h.due)+'前交':'不限时间')+'　'+(h.class?esc(h.class):h.all?'全部学生':'指定学生')+(f?'':'　这一课已经不在了')+'</small></span><span class="tag'+(all_?' t':'')+'">'+h.done+' / '+h.total+' 人完成</span></button>'}).join('')||'<p style="padding:0 16px">还没有布置作业，点上面的“布置作业”。</p>';all('.li').forEach(function(e){e.onclick=function(){report(r.list[+e.dataset.i])}})})}
function assign(id){var f=id&&unitOf(id),b=f?f.b:curBook(),studs=null,cls=[];drop=show;
 frame('<h2>布置作业</h2><form><div class="box"><div class="two"><label class="f">课本<select id="hb">'+books.map(function(x){return'<option value="'+esc(x.id)+'">'+esc(x.name)+'</option>'}).join('')+'</select></label><label class="f">哪一课<select id="hu"></select></label><label class="f">哪天前交（可以不填）<input type="date" id="hd"></label></div></div><div class="box"><h3>布置给谁</h3><div class="chk"><label class="f" style="display:block;grid-column:1/-1;max-width:360px"><select id="hk" aria-label="布置给谁"><option value="">全部学生</option><option value="who">自己选学生</option></select></label></div><div class="chk" id="hl" style="display:none">正在读取……</div><p class="hint" id="hn" style="margin:0"></p></div><div class="save"><button class="go" id="sv">布置</button><button type="button" id="cl">取消</button></div></form>');
 function units(){$('#hu').innerHTML=b.units.map(function(u,i){return'<option value="'+esc(u.id)+'">'+(i+1)+'. '+esc(u.en)+'　'+esc(u.zh)+'</option>'}).join('')}
 function sees(s){return!s.books||s.books.indexOf(b.id)>=0}
 /* 看不到这本课本的学生收不到，要说明白 */
 function list(){if(!studs)return;var on=all('#hl input').filter(function(x){return x.checked}).map(function(x){return+x.value}),k=$('#hk').value,no=studs.filter(function(s){return!sees(s)&&(!+k||s.class===+k)});$('#hl').style.display=k==='who'?'':'none';
  $('#hl').innerHTML=studs.map(function(s){var y=sees(s);return'<label'+(y?'':' style="opacity:.55"')+'><input type="checkbox" value="'+s.id+'"'+(y?on.indexOf(s.id)>=0?' checked':'':' disabled')+'>'+esc(s.name)+'</label>'}).join('')||'还没有学生账号。';
  $('#hn').textContent=no.length?no.map(function(s){return s.name}).join('、')+' 看不到这本课本，收不到这份作业。要布置，先到“账号”里给他们勾选这本课本。':''}
 function target(){var k=$('#hk').value;return studs.filter(function(s){return sees(s)&&(!+k||s.class===+k)})}
 $('#hb').value=b.id;units();if(f)$('#hu').value=id;$('#hb').onchange=function(){b=books.filter(function(x){return x.id===$('#hb').value})[0];units();list()};
 $('#hk').onchange=list;$('#cl').onclick=function(){safe(show)};
 A.api('kt_classes').then(function(r){if(!$('#hl'))return;if(!r.ok){$('#hn').textContent=trouble(r);return}studs=r.students.filter(function(s){return s.active});cls=r.classes;
  $('#hk').innerHTML=cls.map(function(c){return'<option value="'+c.id+'">'+esc(c.name)+'（'+studs.filter(function(s){return s.class===c.id}).length+' 人）</option>'}).join('')+$('#hk').innerHTML;$('#hk').selectedIndex=0;list()});
 $('form').onsubmit=function(e){e.preventDefault();var s=$('#sv'),k=$('#hk').value,who=k!=='who'?null:all('#hl input').filter(function(x){return x.checked}).map(function(x){return+x.value}),x=unitOf($('#hu').value);if(s.disabled||!x)return;
  if(who&&!who.length){toast('请至少选一个学生');return}if(!studs)return;if(!who&&!target().length){toast(+k?'这个班还没有学生能看到这本课本':'没有学生能看到这本课本');return}
  s.disabled=true;A.api('kt_hw_save',{p_unit:x.u.id,p_title:(x.b.name+' '+x.u.en+' '+x.u.zh).slice(0,200),p_who:who,p_due:$('#hd').value||null,p_class:+k||null}).then(function(r){if(!A.user())return;s.disabled=false;if(!r.ok){toast(trouble(r));return}bookId=b.id;toast('已布置');show()})}}
function report(h){drop=show;frame('<h2>'+esc(h.title)+(h.class?'　'+esc(h.class):'')+' <span class="tag t" id="dn"></span></h2><p class="hint">'+day(h.at)+' 布置，'+(h.due?ymd(h.due)+'前交':'不限时间')+'。分数是第一次就答对的比例；同一份作业可以重复做，取最好的一次。学生交上来后，这里会自动更新。</p><div class="list"><p style="padding:0 16px">正在读取……</p></div><div class="save"><button id="cl">返回</button><span class="sp"></span><button class="bad" id="rm">取消这份作业</button></div>');
 $('#cl').onclick=show;$('#rm').onclick=function(){ask('取消这份作业吗？学生那边就看不到了。','取消作业',function(){A.api('kt_hw_delete',{p_id:h.id}).then(function(r){if(!A.user())return;if(!r.ok){toast(r.error);return}toast('已取消');show()})})};
 var L=$('.list'),old='';(function load(){if(!document.body.contains(L))return;if(document.hidden){setTimeout(load,3000);return}
 A.api('kt_hw_report',{p_id:h.id}).then(function(r){var l=L;if(!document.body.contains(l))return;setTimeout(load,15000);if(!r.ok&&old)return;var now=JSON.stringify(r);if(now===old)return;old=now;if(!r.ok){l.innerHTML='<p style="padding:0 16px">'+esc(trouble(r))+'</p>';return}
  r.rows.sort(function(a,b){return!!b.n-!!a.n||b.best-a.best});
  $('#dn').textContent=r.rows.filter(function(x){return x.n}).length+' / '+r.rows.length+' 人完成';
  l.innerHTML=r.rows.map(function(s){var d=s.detail||{},k=d.k||{},w=Array.isArray(d.wrong)?d.wrong:[];
   return'<div class="li hr"><span class="tag'+(s.n?' t':' off')+'">'+(s.n?(+s.best)+' 分':'还没做')+'</span><span><b>'+esc(s.name)+'</b>'+(s.n?'<small>做了 '+(+s.n)+' 次，最近 '+when(s.last)+'。最近一次：'+Object.keys(KIND).filter(function(x){return Array.isArray(k[x])&&k[x][1]}).map(function(x){return KIND[x]+' '+(+k[x][0])+'/'+(+k[x][1])}).join('，')+(+d.self?'，朗读 '+(+d.self)+' 题是孩子自己点的，没有检查':'')+'</small>'+(w.length?'<small class="wr">答错：'+w.slice(0,20).map(function(x){return esc(x&&x.en)+' '+esc(x&&x.zh)}).join('、')+'</small>':''):'')+'</span></div>'}).join('')||'<p style="padding:0 16px">没有学生收到这份作业，可能是课本没有开放给他们。</p>'})})()}
/* ---------- 班级 ---------- */
function classes(){frame('<h2>班级</h2><p class="hint">把一起上课的学生放进一个班，布置作业时选这个班就行。同班的孩子能互相看到谁做完了，看不到别人的分数。一个学生只能在一个班。</p><div class="bar"><button class="go" id="nw">添加班级</button></div><div class="list"><p style="padding:0 16px">正在读取……</p></div>');
 var d=null;$('#nw').onclick=function(){if(d)klass(null,d)};
 A.api('kt_classes').then(function(r){var l=$('.list');if(tab!=='k'||!l||!$('#nw'))return;if(!r.ok){l.innerHTML='<p style="padding:0 16px">'+esc(trouble(r))+'</p>';return}d=r;
  l.innerHTML=r.classes.map(function(c,i){var s=r.students.filter(function(x){return x.class===c.id});return'<button class="li" data-i="'+i+'"><span class="tag t">'+s.length+' 人</span><span><b>'+esc(c.name)+'</b><small>'+(s.map(function(x){return esc(x.name)}).join('、')||'还没有学生')+'</small></span></button>'}).join('')||'<p style="padding:0 16px">还没有班级，点上面的“添加班级”。</p>';all('.li').forEach(function(e){e.onclick=function(){klass(r.classes[+e.dataset.i],r)}})})}
function klass(c,d){drop=show;frame('<h2>'+(c?'修改班级':'添加班级')+'</h2><form><div class="box"><label class="f">班级名字<input id="nm" maxlength="30" placeholder="例如：周六上午班"></label></div><div class="box"><h3>班里的学生 <span id="ct"></span></h3><div class="chk">'+(d.students.map(function(s){var o=d.classes.filter(function(x){return x.id===s.class&&(!c||x.id!==c.id)})[0];return'<label><input type="checkbox" value="'+s.id+'"'+(c&&s.class===c.id?' checked':'')+'><span>'+esc(s.name)+(o?'<small>（现在在'+esc(o.name)+'）</small>':'')+(s.active?'':'<small>（已停用）</small>')+'</span></label>'}).join('')||'还没有学生账号，请先到“账号”里添加。')+'</div><p class="hint" style="margin:0">勾选别的班的学生，会转到这个班。</p></div><div class="save"><button class="go" id="sv">保存</button><button type="button" id="cl">取消</button><span class="sp"></span>'+(c?'<button type="button" class="bad" id="rm">删除班级</button>':'')+'</div></form>');
 $('#nm').value=c?c.name:'';function on(){return all('.chk input').filter(function(x){return x.checked}).map(function(x){return+x.value})}function ct(){$('#ct').textContent='（'+on().length+' 人）'}ct();
 $('form').addEventListener('input',function(){dirty=true;ct()});$('#cl').onclick=function(){safe(show)};
 $('form').onsubmit=function(e){e.preventDefault();var b=$('#sv');if(b.disabled)return;b.disabled=true;A.api('kt_class_save',{p_id:c?c.id:null,p_name:$('#nm').value,p_who:on()}).then(function(r){if(!A.user())return;b.disabled=false;if(!r.ok){toast(trouble(r));return}toast('已保存');show()})};
 if($('#rm'))$('#rm').onclick=function(){ask('删除“'+c.name+'”吗？布置给这个班的作业也会取消，学生账号和做过的成绩还在。','删除',function(){A.api('kt_class_delete',{p_id:c.id}).then(function(r){if(!A.user())return;if(!r.ok){toast(r.error);return}toast('已删除');show()})})}}
function when(t){var d=new Date(t);return isNaN(d)?'':day(t)+' '+d.getHours()+':'+('0'+d.getMinutes()).slice(-2)}

/* ---------- 账号 ---------- */
function people(){frame('<h2>账号</h2><p class="hint">'+(A.user().role==='admin'?'管理员管所有账号和内容；老师能改内容、管学生账号；学生只能看到你勾选的功能。':'你可以添加和修改学生账号，学生只能看到你勾选的功能。')+'</p><div class="bar"><button class="go" id="nw">添加账号</button></div><div class="list"><p style="padding:0 16px">正在读取……</p></div>');
 $('#nw').onclick=function(){person(null)};A.api('kt_users').then(function(r){var l=$('.list');if(tab!=='u'||!l||!$('#nw'))return;if(!r.ok){l.innerHTML='<p style="padding:0 16px">'+esc(r.error)+'</p>';return}
  l.innerHTML=r.users.map(function(u,i){return'<button class="li" data-i="'+i+'"><span class="tag'+(u.role==='student'?' t':'')+'">'+A.ROLE[u.role]+'</span><span><b>'+esc(u.name)+'</b><small>账号：'+esc(u.login)+(u.role==='student'?'　能看到：'+(A.FEATS.filter(function(f){return u.feats.indexOf(f[0])>=0}).map(function(f){return f[1]}).join('、')||'还没有开放功能'):'')+'　'+(u.seen?'最近使用：'+day(u.seen):'还没有登录过')+'</small></span>'+(u.active?'':'<span class="tag off">已停用</span>')+'</button>'}).join('')||'<p style="padding:0 16px">还没有学生账号，点上面的“添加账号”。</p>';all('.li').forEach(function(e){e.onclick=function(){person(r.users[+e.dataset.i])}})})}
function person(u){var me=A.user(),self=u&&u.id===me.id,isNew=!u;u=u||{login:'',name:'',role:'student',feats:['kid','school','songs','practice'],books:null,active:true};drop=show;
 frame('<h2>'+(isNew?'添加账号':'修改账号')+'</h2><form><div class="box"><div class="two"><label class="f">名字<input id="nm" maxlength="30"></label><label class="f">登录账号（字母、数字或中文，不能有空格）<input id="ln" maxlength="30" autocapitalize="none" autocomplete="off" spellcheck="false"></label><label class="f">'+(isNew?'密码':'新密码（不改就留空）')+'<input id="pw" maxlength="72" autocomplete="off" autocapitalize="none" spellcheck="false"></label><label class="f">身份<select id="rl"'+(self||me.role!=='admin'?' disabled':'')+'>'+['student','teacher','admin'].map(function(r){return'<option value="'+r+'">'+A.ROLE[r]+'</option>'}).join('')+'</select></label></div><p class="hint" id="ph" style="margin:8px 0 0"></p></div>'+
  '<div class="box" id="st"><h3>能看到的功能</h3><div class="chk">'+A.FEATS.map(function(f){return'<label><input type="checkbox" data-f="'+f[0]+'">'+f[1]+'</label>'}).join('')+'</div><h3>能看到的课本</h3><div class="chk"><label><input type="checkbox" id="ab">全部课本</label></div><div class="chk" id="bl">'+books.map(function(b){return'<label><input type="checkbox" data-b="'+esc(b.id)+'">'+esc(b.name)+'</label>'}).join('')+'</div></div>'+
  (isNew||self||u.role==='admin'?'':'<div class="box"><h3>登录码</h3><p class="hint">对方的网络连不上服务器时用。填这个账号的密码，生成后用微信发过去，在登录页点“用登录码”粘贴。30 天内有效，和密码一样不要公开。</p><div class="two"><label class="f">这个账号的密码<input id="cp" maxlength="72" autocomplete="off" autocapitalize="none" spellcheck="false"></label></div><button type="button" id="mk">生成登录码</button><div id="co" hidden><textarea id="ct" class="code" readonly rows="4"></textarea><button type="button" class="go" id="cc">复制</button></div></div>')+
  '<div class="save"><button class="go" id="sv">保存</button><button type="button" id="cl">取消</button>'+(self?'':'<label><input type="checkbox" id="ac" style="vertical-align:middle">可以登录</label>')+'<span class="sp"></span>'+(isNew||self?'':'<button type="button" class="bad" id="rm">删除账号</button>')+'</div></form>');
 $('#nm').value=u.name;$('#ln').value=u.login;$('#rl').value=u.role;if($('#ac'))$('#ac').checked=u.active;$('#ab').checked=!u.books;all('[data-f]').forEach(function(e){e.checked=u.feats.indexOf(e.dataset.f)>=0});all('[data-b]').forEach(function(e){e.checked=!u.books||u.books.indexOf(e.dataset.b)>=0});
 function ui(){var s=$('#rl').value==='student';$('#st').style.display=s?'':'none';$('#bl').style.display=$('#ab').checked?'none':'';$('#ph').textContent=s?'学生密码至少 6 位。':'老师和管理员的密码至少 8 位。'}ui();
 $('form').addEventListener('input',function(){dirty=true});$('form').addEventListener('change',function(){dirty=true;ui()});$('#cl').onclick=function(){safe(show)};
 $('form').onsubmit=function(e){e.preventDefault();var b=$('#sv');if(b.disabled)return;var st=$('#rl').value==='student',fs=all('[data-f]').filter(function(x){return x.checked}).map(function(x){return x.dataset.f}),bs=$('#ab').checked?null:all('[data-b]').filter(function(x){return x.checked}).map(function(x){return x.dataset.b});
  if(st&&bs&&!bs.length&&(fs.indexOf('kid')>=0||fs.indexOf('school')>=0||fs.indexOf('practice')>=0)){toast('请至少勾选一本课本');return}
  b.disabled=true;A.api('kt_user_save',{p_id:isNew?null:u.id,p_login:$('#ln').value,p_name:$('#nm').value,p_role:$('#rl').value,p_pw:$('#pw').value,p_feats:st?fs:[],p_books:st?bs:null,p_active:$('#ac')?$('#ac').checked:true}).then(function(r){if(!A.user())return;b.disabled=false;if(!r.ok){toast(r.error);return}toast('已保存 '+r.user.name);if(self)A.sync(true);show()})};
 if($('#mk')){['input','change'].forEach(function(n){$('#cp').addEventListener(n,function(e){e.stopPropagation()})});$('#cp').onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();$('#mk').click()}};
  $('#mk').onclick=function(){var b=this;if(!$('#cp').value){toast('请先填这个账号的密码');return}b.disabled=true;b.textContent='正在生成……';A.makeCode(u.login,$('#cp').value).then(function(r){if($('#mk')!==b)return;b.disabled=false;b.textContent='生成登录码';if(!r.ok){toast(r.error);return}$('#ct').value=r.code;$('#co').hidden=false;$('#cc').focus()})};
  $('#cc').onclick=function(){var t=$('#ct');t.focus();t.select();var ok=false;try{ok=document.execCommand('copy')}catch(e){}toast(ok?'已复制，可以去微信粘贴':'请长按或按 Ctrl+C 复制')}}
 if($('#rm'))$('#rm').onclick=function(){ask('删除“'+u.name+'”这个账号吗？','删除',function(){A.api('kt_user_delete',{p_id:u.id}).then(function(r){if(!A.user())return;if(!r.ok){toast(r.error);return}toast('已删除');show()})})}}

A.load(function(){if(!A.user())return login();A.sync(true).then(function(){if(A.user())A.apply();var m=/^#hw(?:=([a-z0-9-]+))?$/.exec(location.hash);if(m&&A.user()&&A.staff())tab='h';start();if(m&&m[1]&&A.user()&&A.staff()&&unitOf(m[1]))assign(m[1])})});
})();
