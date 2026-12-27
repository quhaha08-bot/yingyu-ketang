'use strict';
/* 把一行简短的场景描述画成卡通图（SVG）。
   写法：@背景 人物:表情.动作=手里的东西(气泡内容) 物品 ^天上的物品 3*物品 物品! 物品' 物品% #文字
   ! 大，' 小，% 画叉。背景省略时沿用上一句的背景。 */
var Scene=(function(){
var W=640,H=360,n=function(x){return Math.round(x*10)/10};
function el(t,a,c){var s='<'+t;for(var k in a)if(a[k]!==undefined)s+=' '+k+'="'+a[k]+'"';return s+(c===undefined?'/>':'>'+c+'</'+t+'>')}
/* 纯色自动变成柔和的上亮下暗渐变，让画面有立体感 */
var SK={'#ffd9b8':1,'#f7c49a':1,'#c98a5b':1,'#f0b98a':1},GR={},flat=1;
function mix(h,t,k){var a=parseInt(h.slice(1),16),b=parseInt(t.slice(1),16),o='#';[16,8,0].forEach(function(s){var v=Math.round((a>>s&255)*(1-k)+(b>>s&255)*k);o+=(v<16?'0':'')+v.toString(16)});return o}
function G(f){if(flat||!f||!/^#[0-9a-f]{6}$/i.test(f))return f;f=f.toLowerCase();GR[f]=1;return'url(#g'+f.slice(1)+')'}
function defs(){var o='<linearGradient id="gfff" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#e6ecfa"/></linearGradient><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5bbcf5"/><stop offset=".75" stop-color="#c9f0ff"/></linearGradient><radialGradient id="blush"><stop offset="0" stop-color="#ff7d7d" stop-opacity=".75"/><stop offset="1" stop-color="#ff7d7d" stop-opacity="0"/></radialGradient><radialGradient id="shade"><stop offset="0" stop-color="#2b2350" stop-opacity=".34"/><stop offset="1" stop-color="#2b2350" stop-opacity="0"/></radialGradient><radialGradient id="glow"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>';
 for(var f in GR)o+='<linearGradient id="g'+f.slice(1)+'" x1=".3" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="'+mix(f,'#fffaf0',SK[f]?.25:.26)+'"/><stop offset=".5" stop-color="'+f+'"/><stop offset="1" stop-color="'+(SK[f]?mix(f,'#ee7a4a',.26):mix(f,'#5a2a8a',.12))+'"/></linearGradient>';GR={};return'<defs>'+o+'</defs>'}
function rect(x,y,w,h,f,r){return el('rect',{x:n(x),y:n(y),width:n(w),height:n(h),fill:w>=640?f:G(f),rx:r})}
function circ(x,y,r,f){return el('circle',{cx:n(x),cy:n(y),r:n(r),fill:G(f)})}
function oval(x,y,a,b,f){return el('ellipse',{cx:n(x),cy:n(y),rx:a,ry:b,fill:G(f)})}
function path(d,f,s,w){return el('path',{d:d,fill:G(f)||'none',stroke:s,'stroke-width':w,'stroke-linecap':s?'round':undefined,'stroke-linejoin':s?'round':undefined})}
function esc(t){return t.replace(/&/g,'&amp;').replace(/</g,'&lt;')}

/* ---------- 人物 ---------- */
var S1='#ffd9b8',S2='#f7c49a',S3='#c98a5b';
var P={
 lily:{h:'#2b2230',s:'pig',t:'#f0503c',b:'#3b5ba9',f:1},ben:{h:'#5b3a24',s:'short',t:'#2f86e0',b:'#3a3f5c'},max:{h:'#e8b04a',s:'spike',t:'#ff9a2e',b:'#2f6f6a'},
 mia:{h:'#3a2a3f',s:'bob',t:'#9a5bd6',b:'#ffcf4d',f:1,band:'#ffcf4d',dress:1},amy:{h:'#d9713a',s:'long',t:'#2fae7a',b:'#2fae7a',f:1,dress:1},leo:{h:'#3b2418',s:'curl',t:'#22a3a3',b:'#7a4a2a',k:S2},jack:{h:'#8a5a2e',s:'cap',t:'#ffcf4d',b:'#2f5fb0',hat:'#e8452f'},
 boy:{h:'#2b2230',s:'spike',t:'#4fb556',b:'#4a4f70'},girl:{h:'#4a2c1e',s:'long',t:'#ff7fa8',b:'#ff7fa8',f:1,dress:1},boy2:{h:'#231c28',s:'short',t:'#ef6b4a',b:'#38507a',k:S2},girl2:{h:'#231c28',s:'pig',t:'#36a7d8',b:'#36a7d8',f:1,dress:1},
 baby:{h:'#7a4e2e',s:'baby',t:'#ffe08a',b:'#ffe08a',z:.62},
 mum:{h:'#4a2c1e',s:'long',t:'#ff8a5c',b:'#8a4b7a',f:1,a:1,dress:1},dad:{h:'#2b2230',s:'short',t:'#3c9a6b',b:'#4b4a5e',a:1},
 grandma:{h:'#e9e6ea',s:'bun',t:'#b56ac0',b:'#7a5a9a',f:1,a:1,g:1,dress:1,z:.93},grandpa:{h:'#e9e6ea',s:'bald',t:'#7f9a4a',b:'#6a5a4a',a:1,g:1,z:.95},
 teacher:{h:'#2b2230',s:'bun',t:'#2f9fb0',b:'#34406a',f:1,a:1,g:1,dress:1},mr:{h:'#c98a3a',s:'short',t:'#e9eef5',b:'#4a5a7a',a:1,tie:'#e8452f'},
 man:{h:'#4a3324',s:'short',t:'#5b7fd0',b:'#444a60',a:1},woman:{h:'#5a3020',s:'bob',t:'#f2b233',b:'#c0563a',f:1,a:1,dress:1},uncle:{h:'#1f1a24',s:'short',t:'#d0564a',b:'#3f4560',a:1,k:S2},aunt:{h:'#6a3a24',s:'long',t:'#46b0a0',b:'#46b0a0',f:1,a:1,dress:1},
 farmer:{h:'#4a3324',s:'straw',t:'#e8673f',b:'#3f66ad',a:1,k:S2,hat:'#f2cf6a',bib:1},doctor:{h:'#2b2230',s:'short',t:'#ffffff',b:'#7fb7d8',a:1,coat:1},nurse:{h:'#4a2c1e',s:'nurse',t:'#a8def0',b:'#a8def0',f:1,a:1,dress:1,hat:'#ffffff'},
 police:{h:'#2b2230',s:'peak',t:'#2c4f9e',b:'#22376e',a:1,hat:'#22376e'},fireman:{h:'#2b2230',s:'helm',t:'#e8452f',b:'#8a2a1e',a:1,hat:'#ffcf3c',stripe:1},chef:{h:'#4a3324',s:'chef',t:'#ffffff',b:'#5a6276',a:1,hat:'#ffffff',coat:1},
 worker:{h:'#2b2230',s:'helm',t:'#4d83c4',b:'#35568a',a:1,hat:'#ffa82e',stripe:1},delivery:{h:'#2b2230',s:'cap',t:'#ffb52e',b:'#3f4a66',a:1,hat:'#ffb52e'},guard:{h:'#4a3324',s:'peak',t:'#5a6a4a',b:'#434f38',a:1,hat:'#434f38'},cleaner:{h:'#3a2a20',s:'cap',t:'#ff8a2e',b:'#4a5a7a',a:1,hat:'#ff8a2e',stripe:1},driver:{h:'#3a2a20',s:'peak',t:'#8fc0e8',b:'#3a4560',a:1,hat:'#3a4560'},
 artist:{h:'#7a3a24',s:'bun',t:'#4a4f70',b:'#e0a53a',f:1,a:1,dress:1},astro:{h:'#2b2230',s:'astro',t:'#f4f6fa',b:'#dfe5ee',a:1,stripe:1},soldier:{h:'#2b2230',s:'helm',t:'#6f8a4a',b:'#57703a',a:1,hat:'#57703a'},clay:{h:'#a8825c',s:'topknot',t:'#b8926a',b:'#a07a54',a:1,k:'#c9a47c'},poet:{h:'#e9e6ea',s:'topknot',t:'#6d8fb8',b:'#6d8fb8',a:1,dress:1,beard:'#e9e6ea'},oldman:{h:'#e9e6ea',s:'bald',t:'#a86a4a',b:'#5a5566',a:1,beard:'#e9e6ea',z:.95},oldwoman:{h:'#dcd8e0',s:'bun',t:'#5a9a8a',b:'#4a6a7a',f:1,a:1,dress:1,z:.93},
 king:{h:'#c98a2e',s:'crown',t:'#f2b233',b:'#c0392b',a:1,k:'#f0b98a',hat:'#ffd84a'},spider:{h:'#d0342c',s:'mask',t:'#d0342c',b:'#2c4f9e',a:1,k:'#d0342c'},god:{h:'#f4f1ea',s:'crown',t:'#ffd76a',b:'#ffd76a',a:1,dress:1,beard:'#f4f1ea',hat:'#ffb02e'},
 mk:{pal:'wukong'},pg:{pal:'bajie'},rb:{pal:'yutu'},dr:{pal:'long'},pd:{pal:'xpanda'},tg:{pal:'xtiger'}
};
/* 小伙伴（悟空、八戒、玉兔、小白龙、熊猫、小老虎）是图片 ui/p/，由 talk-v13/pal 里的脚本生成：[x,y,宽,高]，脚下中点为 0
   h 站好 w 招手 u 举手 s 难过 o 吃惊 z 闭眼 g 捧东西 t 生气 */
var PALS={"mk_g":[-65.0,-176.3,130.1,176.8],"mk_h":[-65.0,-176.3,130.1,176.8],"mk_o":[-67.7,-176.3,135.3,176.8],"mk_s":[-65.0,-176.3,130.1,176.8],"mk_t":[-65.0,-176.3,130.1,176.8],"mk_u":[-88.6,-176.3,177.2,176.8],"mk_w":[-65.0,-176.3,143.2,176.8],"mk_z":[-65.0,-176.3,130.1,176.8],"pg_g":[-76.0,-171.5,151.9,172.0],"pg_h":[-76.0,-171.5,151.9,172.0],"pg_o":[-76.0,-171.5,151.9,172.0],"pg_s":[-76.0,-171.5,151.9,172.0],"pg_t":[-76.0,-171.5,151.9,172.0],"pg_u":[-86.0,-171.5,172.0,172.0],"pg_w":[-76.0,-171.5,151.9,172.0],"pg_z":[-76.0,-171.5,151.9,172.0],"rb_g":[-51.9,-205.2,104.3,205.6],"rb_h":[-52.4,-205.2,104.8,205.6],"rb_o":[-64.6,-205.2,129.2,205.6],"rb_s":[-52.4,-205.2,104.8,205.6],"rb_t":[-52.4,-205.2,111.7,205.6],"rb_u":[-86.0,-205.2,172.0,205.6],"rb_w":[-52.4,-205.2,127.9,205.6],"rb_z":[-52.4,-205.2,104.8,205.6],"dr_g":[-68.1,-189.4,136.6,189.9],"dr_h":[-68.1,-189.4,136.6,189.9],"dr_o":[-68.1,-189.4,136.6,189.9],"dr_s":[-68.1,-189.4,136.6,189.9],"dr_t":[-68.1,-189.4,136.6,189.9],"dr_u":[-88.6,-189.4,177.2,189.9],"dr_w":[-68.1,-189.4,146.2,189.9],"dr_z":[-68.1,-189.4,136.6,189.9],"pd_g":[-56.3,-165.4,112.6,165.9],"pd_h":[-56.3,-165.4,112.6,165.9],"pd_o":[-65.0,-165.4,130.1,165.9],"pd_s":[-56.3,-165.4,112.6,165.9],"pd_t":[-56.3,-165.4,116.1,165.9],"pd_u":[-86.9,-165.4,173.7,165.9],"pd_w":[-56.3,-165.4,132.3,165.9],"pd_z":[-56.3,-165.4,112.6,165.9],"tg_g":[-56.3,-165.4,112.6,165.9],"tg_h":[-56.3,-165.4,112.6,165.9],"tg_o":[-65.0,-165.4,130.1,165.9],"tg_s":[-56.3,-165.4,112.6,165.9],"tg_t":[-56.3,-165.4,116.1,165.9],"tg_u":[-86.9,-165.4,173.7,165.9],"tg_w":[-56.3,-165.4,132.3,165.9],"tg_z":[-56.3,-165.4,112.6,165.9]};
function palOf(id,face,pose,held){var f=pose==='z'?'z':face==='s'||face==='c'?'s':face==='a'?'t':face==='o'?'o':pose==='u'||pose==='j'?'u':held||pose==='c'?'g':pose==='w'||pose==='p'||pose==='e'||pose==='n'?'w':pose==='k'?'t':'h',c=PALS[id+'_'+f],h=-PALS[id+'_h'][1],o='<image x="'+c[0]+'" y="'+c[1]+'" width="'+c[2]+'" height="'+c[3]+'" xlink:href="ui/p/'+P[id].pal+'_'+f+'.webp"/>';
 if(pose==='r')o='<g transform="rotate(9)">'+o+'</g>';if(held)o+=item(held,-30,f==='g'?-86:-74,60);
 return{svg:o,h:h+4,w:pose==='z'?h*.62:Math.max(104,c[2]*.9)}}
/* 胳膊角度：0 垂下，90 平伸，180 举高 */
var POSE={d:[14,14],w:[14,150],u:[155,155],c:[48,48],p:[14,95],e:[14,128],n:[14,140],g:[80,80],r:[70,60],j:[140,140],s:[25,25],b:[30,30],k:[60,60],z:[14,14],m:[100,100]};
function shine(r,cy){return path('M'+n(-r*.62)+' '+n(cy-r*.62)+'Q'+n(-r*.3)+' '+n(cy-r*.98)+' '+n(r*.12)+' '+n(cy-r*.94),'none','rgba(255,255,255,.24)',n(r*.15))}
function hairBack(p,r,cy){var h=p.h;switch(p.s){
 case'pig':return[-1,1].map(function(s){return path('M'+n(s*r*.86)+' '+n(cy-r*.3)+'Q'+n(s*r*1.72)+' '+n(cy-r*.52)+' '+n(s*r*1.6)+' '+n(cy+r*.3)+'Q'+n(s*r*1.5)+' '+n(cy+r*.86)+' '+n(s*r*1.12)+' '+n(cy+r*.8)+'Q'+n(s*r*1.3)+' '+n(cy+r*.3)+' '+n(s*r*.86)+' '+n(cy+r*.1)+'Z',h)+circ(s*r*1.02,cy-r*.2,r*.15,'#ff5d7e')}).join('');
 case'long':return path('M'+n(-r*1.06)+' '+n(cy-r*.2)+'Q'+n(-r*1.3)+' '+n(cy+r*1.1)+' '+n(-r*1.02)+' '+n(cy+r*1.62)+'Q'+n(-r*.5)+' '+n(cy+r*1.5)+' 0 '+n(cy+r*1.5)+'Q'+n(r*.5)+' '+n(cy+r*1.5)+' '+n(r*1.02)+' '+n(cy+r*1.62)+'Q'+n(r*1.3)+' '+n(cy+r*1.1)+' '+n(r*1.06)+' '+n(cy-r*.2)+'Z',h);
 case'bob':case'nurse':return path('M'+n(-r*1.1)+' '+n(cy-r*.2)+'Q'+n(-r*1.26)+' '+n(cy+r*.8)+' '+n(-r*.92)+' '+n(cy+r)+'Q0 '+n(cy+r*1.1)+' '+n(r*.92)+' '+n(cy+r)+'Q'+n(r*1.26)+' '+n(cy+r*.8)+' '+n(r*1.1)+' '+n(cy-r*.2)+'Z',h);
 case'bun':return circ(0,cy-r*1.14,r*.42,h)+circ(-r*.1,cy-r*1.25,r*.13,'rgba(255,255,255,.3)');case'topknot':return circ(0,cy-r*1.12,r*.3,h)}return''}
function hairFront(p,r,cy){var h=p.h,c=p.hat,o='';
 function P2(a){return a.replace(/(-?[\d.]+),(-?[\d.]+)/g,function(_,x,y){return n(x*r)+' '+n(cy+y*r)})}
 function H(d){return path(P2(d),h)}
 var top='M-1.07,.12Q-1.2,-.55 -.78,-.88Q-.4,-1.2 .08,-1.16Q.68,-1.14 .95,-.7Q1.17,-.36 1.07,.12';
 function fringe(d){var k=d||0;
  if(p.f)return H(top+'Q1,-.12 .86,-.3Q.4,'+(-.36+k)+' .1,-.72Q-.18,'+(-.34+k)+' -.84,-.26Q-1,-.1 -1.07,.12Z');
  return H(top+'Q1,-.1 .9,-.28Q.78,-.3 .62,-.5Q.5,'+(-.3+k)+' .22,-.32Q.16,-.42 .1,-.54Q-.14,'+(-.24+k)+' -.46,-.24Q-.5,-.36 -.52,-.48Q-.66,-.26 -.88,-.2Q-1,-.06 -1.07,.12Z')}
 switch(p.s){
 case'bald':return H('M-1.05,.2Q-1.2,-.4 -.86,-.6Q-.92,-.1 -.88,.22ZM1.05,.2Q1.2,-.4 .86,-.6Q.92,-.1 .88,.22Z');
 case'baby':return path('M-4 '+n(cy-r*.98)+'q-8 -18 8 -17q11 4 2 12','none',h,5.5)+path('M2 '+n(cy-r*.98)+'q10 -10 14 0','none',h,5);
 case'spike':return H('M-1.06,.1Q-1.24,-.3 -1.08,-.66Q-1.02,-.86 -.82,-.88Q-.86,-1.16 -.5,-1.12Q-.36,-1.42 -.02,-1.22Q.3,-1.48 .5,-1.16Q.86,-1.24 .86,-.9Q1.14,-.8 1.1,-.4Q1.14,-.1 1.06,.1Q1,-.12 .9,-.28Q.74,-.26 .62,-.46Q.44,-.24 .2,-.3Q.14,-.4 .08,-.5Q-.12,-.22 -.44,-.22Q-.5,-.34 -.52,-.44Q-.66,-.24 -.88,-.18Q-1,-.06 -1.06,.1Z')+shine(r,cy);
 case'curl':o=fringe();for(var i=-4;i<=4;i++)o+=circ(i*r*.26,cy-r*(1.04-Math.abs(i)*Math.abs(i)*.035),r*.25,h);return o+circ(-r*.42,cy-r*.98,r*.09,'rgba(255,255,255,.25)')+circ(r*.08,cy-r*1.08,r*.09,'rgba(255,255,255,.25)');
 case'cap':return fringe(.02)+path(P2('M-1.09,-.36Q-1.06,-1.26 0,-1.27Q1.06,-1.26 1.09,-.36Q0,-.7 -1.09,-.36Z'),c)+path(P2('M-.2,-.56Q.9,-.72 1.62,-.26Q1.66,-.1 1.44,-.14Q.7,-.4 -.2,-.34Z'),mix(c,'#000000',.14))+circ(0,cy-r*1.27,r*.1,mix(c,'#000000',.14))+path(P2('M-.66,-.86Q-.4,-1.08 -.1,-1.1'),'none','rgba(255,255,255,.4)',n(r*.1));
 case'peak':return fringe(.02)+path(P2('M-1.2,-.78Q-.9,-1.34 0,-1.36Q.9,-1.34 1.2,-.78Q1.04,-.56 .98,-.44Q0,-.7 -.98,-.44Q-1.04,-.56 -1.2,-.78Z'),c)+path(P2('M-.86,-.5Q0,-.74 .86,-.5Q.7,-.26 0,-.36Q-.7,-.26 -.86,-.5Z'),'#1a1f33')+path(P2('M-.14,-1.06L.14,-1.06L.12,-.84L0,-.74L-.12,-.84Z'),'#ffd84a');
 case'helm':return fringe(.02)+path(P2('M-1.12,-.4Q-1.1,-1.34 0,-1.35Q1.1,-1.34 1.12,-.4Q0,-.62 -1.12,-.4Z'),c)+path(P2('M-1.3,-.34Q0,-.74 1.3,-.34Q1.32,-.2 1.18,-.22Q0,-.52 -1.18,-.22Q-1.32,-.2 -1.3,-.34Z'),mix(c,'#000000',.12))+rect(-r*.13,cy-r*1.4,r*.26,r*.8,'rgba(255,255,255,.4)',r*.12);
 case'straw':return fringe(.02)+path(P2('M-1.6,-.46Q0,-1 1.6,-.46Q1.5,-.2 0,-.42Q-1.5,-.2 -1.6,-.46Z'),c)+path(P2('M-.84,-.62Q-.74,-1.4 0,-1.4Q.74,-1.4 .84,-.62Q0,-.8 -.84,-.62Z'),c)+path(P2('M-.84,-.7Q0,-.94 .84,-.7'),'none','#e8452f',n(r*.17));
 case'chef':return fringe(.02)+circ(-r*.55,cy-r*1.27,r*.42,c)+circ(r*.55,cy-r*1.27,r*.42,c)+circ(0,cy-r*1.47,r*.5,c)+path(P2('M-.84,-1.2L.84,-1.2L.82,-.56Q0,-.76 -.82,-.56Z'),c);
 case'nurse':return fringe()+shine(r,cy)+path(P2('M-.62,-1.02Q0,-1.44 .62,-1.02L.54,-.74Q0,-.94 -.54,-.74Z'),c)+rect(-r*.05,cy-r*1.14,r*.1,r*.24,'#e8452f')+rect(-r*.12,cy-r*1.07,r*.24,r*.1,'#e8452f');
 case'crown':return fringe()+path(P2('M-.8,-.66L-.94,-1.4L-.42,-1.1L0,-1.64L.42,-1.1L.94,-1.4L.8,-.66Q0,-.86 -.8,-.66Z'),c)+circ(0,cy-r*.98,r*.13,'#e8452f')+circ(-r*.94,cy-r*1.4,r*.08,'#fff3b0')+circ(r*.94,cy-r*1.4,r*.08,'#fff3b0')+circ(0,cy-r*1.64,r*.08,'#fff3b0');
 case'mask':return'';case'astro':return fringe()+el('circle',{cx:0,cy:n(cy),r:n(r*1.3),fill:'rgba(190,225,255,.22)',stroke:'#ffffff','stroke-width':7})+path(P2('M-.95,-.5Q-.7,-.95 -.3,-1.1'),'none','rgba(255,255,255,.8)',5);
 }return fringe()+shine(r,cy)+(p.band?path(P2('M-1.04,-.42Q-.6,-1.12 .06,-1.08Q.74,-1.08 1.02,-.46'),'none',p.band,n(r*.18))+circ(r*.62,cy-r*.98,r*.17,'#ff7fa8'):'')}
function faceOf(f,r,cy,p){var o='',e='#3a2030',ey=cy+r*.12,ex=r*.43,m=cy+r*.56,w=n(r*.085);
 if(p.s==='mask')return oval(-ex,ey,r*.28,r*.36,'#fff')+oval(ex,ey,r*.28,r*.36,'#fff');
 function eyes(k){return[-1,1].map(function(s){var x=s*ex,a=r*(k==='big'?.21:.175),b=r*(k==='big'?.27:.235);
  if(k==='line')return path('M'+n(x-r*.17)+' '+n(ey)+'q'+n(r*.17)+' '+n(r*.17)+' '+n(r*.34)+' 0','none',e,w);
  if(k==='arc')return path('M'+n(x-r*.18)+' '+n(ey+r*.08)+'q'+n(r*.18)+' '+n(-r*.28)+' '+n(r*.36)+' 0','none',e,n(w*1.15));
  return el('ellipse',{cx:n(x),cy:n(ey),rx:n(a),ry:n(b),fill:'#33191f'})+el('ellipse',{cx:n(x),cy:n(ey+b*.42),rx:n(a*.72),ry:n(b*.46),fill:'#9a5a35',opacity:.85})+el('circle',{cx:n(x-a*.28),cy:n(ey-b*.36),r:n(a*.42),fill:'#fff'})+el('circle',{cx:n(x+a*.4),cy:n(ey+b*.38),r:n(a*.2),fill:'#fff',opacity:.85})+(p.f?path('M'+n(x+s*a*.75)+' '+n(ey-b*.72)+'l'+n(s*r*.13)+' '+n(-r*.09),'none',e,n(w*.75)):'')}).join('')}
 function brow(d,y){y=ey-r*(y||.4);var c=mix(p.h,'#3a2030',.45);return[-1,1].map(function(s){return path('M'+n(s*(ex-r*.15))+' '+n(y+d)+'Q'+n(s*ex)+' '+n(y-r*.08+d*.2)+' '+n(s*(ex+r*.17))+' '+n(y-d),'none',c,n(w*.95))}).join('')}
 var smile=path('M'+n(-r*.2)+' '+n(m-r*.06)+'q'+n(r*.2)+' '+n(r*.24)+' '+n(r*.4)+' 0','none',e,w),
  open=path('M'+n(-r*.27)+' '+n(m-r*.1)+'Q0 '+n(m-r*.02)+' '+n(r*.27)+' '+n(m-r*.1)+'Q'+n(r*.22)+' '+n(m+r*.3)+' 0 '+n(m+r*.3)+'Q'+n(-r*.22)+' '+n(m+r*.3)+' '+n(-r*.27)+' '+n(m-r*.1)+'Z','#8f2136')+el('ellipse',{cx:0,cy:n(m+r*.2),rx:n(r*.13),ry:n(r*.08),fill:'#ff8291'}),
  frown=path('M'+n(-r*.17)+' '+n(m+r*.1)+'q'+n(r*.17)+' '+n(-r*.2)+' '+n(r*.34)+' 0','none',e,w);
 [-1,1].forEach(function(s){o+=el('ellipse',{cx:n(s*r*.68),cy:n(cy+r*.44),rx:n(r*.24),ry:n(r*.17),fill:f==='i'?'#a9d08a':'url(#blush)',opacity:f==='y'?1:.8})});
 o+=el('ellipse',{cx:0,cy:n(cy+r*.34),rx:n(r*.07),ry:n(r*.05),fill:'rgba(190,80,50,.5)'});
 switch(f){case's':o+=eyes()+brow(-r*.09)+frown;break;case'a':o+=eyes()+brow(r*.11,.36)+frown;break;case't':o+=eyes('line')+el('ellipse',{cx:0,cy:n(m+1),rx:n(r*.09),ry:n(r*.07),fill:'#8f2136'});break;
 case'o':o+=eyes('big')+brow(0,.5)+el('ellipse',{cx:0,cy:n(m+r*.05),rx:n(r*.14),ry:n(r*.19),fill:'#8f2136'});break;case'l':o+=eyes('arc')+brow(0,.42)+open;break;case'c':o+=eyes('line')+brow(-r*.09)+frown+[-1,1].map(function(s){return path('M'+n(s*ex)+' '+n(ey+r*.14)+'q'+n(-r*.12)+' '+n(r*.24)+' 0 '+n(r*.3)+'q'+n(r*.12)+' '+n(-r*.06)+' 0 '+n(-r*.3)+'Z','#59b7f0')}).join('');break;
 case'i':o+=eyes('line')+brow(-r*.06)+path('M'+n(-r*.2)+' '+n(m)+'q'+n(r*.1)+' '+n(-r*.14)+' '+n(r*.2)+' 0t'+n(r*.2)+' 0','none',e,w);break;case'y':o+=eyes()+brow(0)+smile;break;case'k':o+=eyes()+brow(-r*.03,.44)+el('ellipse',{cx:n(r*.04),cy:n(m+r*.03),rx:n(r*.11),ry:n(r*.1),fill:'#8f2136'});break;
 default:o+=eyes()+brow(0)+smile}
 if(p.g)o+=[-1,1].map(function(s){return el('circle',{cx:n(s*ex),cy:n(ey),r:n(r*.31),fill:'rgba(255,255,255,.18)',stroke:'#6b4a5a','stroke-width':n(r*.07)})}).join('')+path('M'+n(-ex+r*.31)+' '+n(ey)+'q'+n(r*.12)+' '+n(-r*.08)+' '+n(2*ex-r*.62)+' 0','none','#6b4a5a',n(r*.07));
 if(p.beard)o+=path('M'+n(-r*.66)+' '+n(cy+r*.5)+'Q0 '+n(cy+r*.8)+' '+n(r*.66)+' '+n(cy+r*.5)+'Q'+n(r*.4)+' '+n(cy+r*1.55)+' 0 '+n(cy+r*1.65)+'Q'+n(-r*.4)+' '+n(cy+r*1.55)+' '+n(-r*.66)+' '+n(cy+r*.5)+'Z',p.beard);
 return o}
function wear(p,w){var c={},k;for(k in p)c[k]=p[k];
 if(w==='coat'){c.t='#e2603f';c.coat=1;c.dress=1;c.scarf='#ffd84a'}else if(w==='scarf')c.scarf='#e8452f';else if(w==='hat'){c.s='straw';c.hat='#f2cf6a'}else if(w==='cap'){c.s='cap';c.hat='#e8452f'}
 else if(w==='helmet'){c.s='helm';c.hat='#ff9a2e'}else if(w==='crown'){c.s='crown';c.hat='#ffd84a'}else if(w==='glasses')c.g=1;else if(w==='raincoat'){c.t='#ffd23e';c.dress=1;c.s='helm';c.hat='#ffd23e'}else if(w==='uniform'){c.t='#ffffff';c.tie='#e8452f'}else if(w==='shorts'){c.t='#ffcf3c'}else if(w==='dress'){c.dress=1;c.t='#ff6f9c'}else if(w==='astro'){c.s='astro';c.t='#f4f6fa';c.b='#dfe5ee';c.stripe=1}else if(w==='chef'){c.s='chef';c.hat='#fff';c.t='#fff'}return c}
function limb(x1,y1,x2,y2,w,f){var L=Math.hypot(x2-x1,y2-y1),a=Math.atan2(y2-y1,x2-x1)*180/Math.PI;return'<g transform="translate('+n(x1)+' '+n(y1)+') rotate('+n(a-90)+')">'+rect(-w/2,-w/2,w,L+w,f,w/2)+'</g>'}
function shoe(x,y,s){return path('M'+n(x-9)+' '+n(y+4)+'Q'+n(x-10)+' '+n(y-9)+' '+n(x-1)+' '+n(y-9)+'Q'+n(x+s*3+8)+' '+n(y-8)+' '+n(x+s*3+12)+' '+n(y+4)+'Z','#e2503f')+rect(x-11,y+2,26,5,'#ffffff',2.5)}
/* 高年级用动漫人物的图片（ui/c/，清单在 cast.js）。没有这个动作时退到最接近的，再没有就用下面画的 */
var PM={n:'e',j:'u',m:'u',s:'d',k:'d'},FM={c:'s',i:'s',y:'h'};
function key(id,face,pose,held){pose=PM[pose]||pose;if(held&&pose==='d')pose='h';if(pose==='z')face='t';return id+'_'+(FM[face]||face)+'_'+pose}
function anime(id,face,pose,held){var C=window.CAST;if(!Scene.anime||!C)return null;var k=key(id,face,pose,held),q=k.split('_'),b=id.split('+')[0],c=C[k]||C[q[0]+'_h_'+q[2]]||C[q[0]+'_'+q[1]+'_d']||C[q[0]+'_h_d']||C[b+'_'+q[1]+'_'+q[2]]||C[b+'_h_'+q[2]]||C[b+'_h_d'];if(!c)return null;
 var n_=c[0],o='<image x="'+c[1]+'" y="'+c[2]+'" width="'+c[3]+'" height="'+c[4]+'" xlink:href="ui/c/'+n_+'.webp"/>';
 if(held){var z=66,x=c[5],y=c[6];if(q[2]==='c')o+=item(held,-z/2,y-z*.62,z);else if(q[2]==='e')o+=item(held,x-22,y-34,46);else if(q[2]==='p'||q[2]==='g')o+=item(held,x-z/2+10,y-z+8,z);else o+=item(held,x-z/2+4,y-z*.72,z)}
 return{svg:o,h:c[7],w:112,a:1}}
/* 返回以脚底为原点的人物，高约 180 */
function person(id,face,pose,held){if(P[id]&&P[id].pal)return palOf(id,face,pose,held);var an=anime(id,face,pose,held);if(an)return an;var q=id.split('+'),p=P[q[0]];if(q[1])p=wear(p,q[1]);var a=p.a,sk=p.k||S1,r=a?37:42,hip=a?-56:-36,sh=a?-108:-80,cy=sh-r*.86,A=POSE[pose]||POSE.d,o='',bw=a?25:23,lw=a?17:16;
 var sit=pose==='s',run=pose==='r'||pose==='k',jump=pose==='j';if(sit){hip+=22;sh+=22;cy+=22}
 o+=hairBack(p,r,cy);
 function leg(s){var x=s*11,c=p.dress?sk:p.b,x2=x,y2=-12,o='';if(sit)return limb(x,hip-4,x+s*17,hip+4,lw,c)+limb(x+s*17,hip+4,x+s*19,-12,lw,c)+shoe(x+s*19-2,-7,s);
  if(run){x2=x+s*18;y2=s>0?-24:-12}if(jump){x2=x+s*14;y2=-20}return limb(x,hip-4,x2,y2,lw,c)+shoe(x2-2,y2+5,s)}
 o+=leg(-1)+leg(1);
 var y0=sh-2,y1=hip+(p.dress?12:6),fl=p.dress?bw+13:bw+1;
 o+=path('M'+(-bw+7)+' '+y0+'Q0 '+(y0-6)+' '+(bw-7)+' '+y0+'Q'+(bw+1)+' '+(y0+3)+' '+(bw+1)+' '+(y0+15)+'L'+fl+' '+(y1-4)+'Q'+(fl-1)+' '+(y1+4)+' '+(fl-7)+' '+(y1+4)+'Q0 '+(y1+9)+' '+(-fl+7)+' '+(y1+4)+'Q'+(-fl+1)+' '+(y1+4)+' '+-fl+' '+(y1-4)+'L'+(-bw-1)+' '+(y0+15)+'Q'+(-bw-1)+' '+(y0+3)+' '+(-bw+7)+' '+y0+'Z',p.t);
 if(p.dress&&!p.coat)o+=path('M'+n(-fl+5)+' '+n(y1-1)+'Q0 '+n(y1+5)+' '+n(fl-5)+' '+n(y1-1),'none','rgba(255,255,255,.5)',4);
 else if(!p.coat&&!p.tie&&!p.bib&&!p.stripe&&p.s!=='mask')o+=path('M'+n(-bw+1)+' '+n(y0+30)+'Q0 '+n(y0+36)+' '+n(bw-1)+' '+n(y0+30),'none','rgba(255,255,255,.5)',7);
 if(p.coat)o+=path('M0 '+(y0+4)+'V'+y1,'none','#c9d3e0',2.5)+circ(6,y0+22,2.6,'#ffd84a')+circ(6,y0+36,2.6,'#ffd84a');if(p.stripe)o+=rect(-bw,(y0+y1)/2-3,bw*2,8,'#fff6b0');if(p.tie)o+=path('M0 '+(y0+4)+'l-6 8l6 28l6 -28Z',p.tie);if(p.bib)o+=rect(-15,y0+20,30,y1-y0-16,p.b,6)+path('M-13 '+(y0+24)+'V'+(y0+2)+'M13 '+(y0+24)+'V'+(y0+2),'none',p.b,5);
 if(p.scarf)o+=rect(-23,y0-7,46,15,p.scarf,7.5)+rect(6,y0,13,30,p.scarf,6);
 var sl=p.t==='#ffffff'?'#e9eef6':p.t;
 function arm(s,deg){var L=a?42:33,x=s*(bw-4),y=y0+12,q=deg*Math.PI/180,x2=x+s*Math.sin(q)*L,y2=y+Math.cos(q)*L;return limb(x,y,x2,y2,14,sl)+circ(x2+s*Math.sin(q)*6,y2+Math.cos(q)*6,8.5,sk)}
 function hand(s,deg){var L=a?48:39,q=deg*Math.PI/180;return[s*(bw-4)+s*Math.sin(q)*L,y0+12+Math.cos(q)*L]}
 var eat=pose==='e'||pose==='n',front=A[0]>120||A[1]>120,arms=(eat?arm(-1,A[0]):arm(-1,A[0])+arm(1,A[1]));
 if(pose!=='c'||!held)o+=arms;
 o+=[-1,1].map(function(s){return circ(s*r*1.0,cy+r*.16,r*.2,sk)+circ(s*r*1.0,cy+r*.17,r*.1,'rgba(230,110,80,.4)')}).join('');
 o+=path('M'+n(-r*1.02)+' '+n(cy-r*.1)+'Q'+n(-r)+' '+n(cy-r)+' 0 '+n(cy-r)+'Q'+n(r)+' '+n(cy-r)+' '+n(r*1.02)+' '+n(cy-r*.1)+'Q'+n(r*1.08)+' '+n(cy+r*.62)+' '+n(r*.6)+' '+n(cy+r*.88)+'Q0 '+n(cy+r*1.1)+' '+n(-r*.6)+' '+n(cy+r*.88)+'Q'+n(-r*1.08)+' '+n(cy+r*.62)+' '+n(-r*1.02)+' '+n(cy-r*.1)+'Z',sk)+faceOf(face,r,cy,p)+hairFront(p,r,cy);
 if(p.s==='mask')o+=path('M0 '+n(cy-r)+'V'+n(cy+r)+'M'+-r+' '+n(cy)+'H'+r+'M'+n(-r*.7)+' '+n(cy-r*.7)+'L'+n(r*.7)+' '+n(cy+r*.7)+'M'+n(r*.7)+' '+n(cy-r*.7)+'L'+n(-r*.7)+' '+n(cy+r*.7),'none','rgba(0,0,0,.25)',2);
 if(front&&!eat){for(var s=-1;s<2;s+=2)if(A[s<0?0:1]>120&&!(held&&s>0)){var hh=hand(s,A[s<0?0:1]);o+=circ(hh[0],hh[1],8.5,sk)}}
 if(held){var hz=a?66:60,h=hand(1,A[1]);
  if(pose==='c')o+=item(held,-hz/2-3,y0+18,hz+6)+circ(-hz/2-2,y0+44,8.5,sk)+circ(hz/2+2,y0+44,8.5,sk);
  else if(pose==='e')o+=item(held,2,cy+r*.36,42)+limb(bw-3,y0+11,27,cy+r*.98,14,sl)+circ(26,cy+r*.86,8.5,sk);
  else o+=item(held,h[0]-hz/2+8,h[1]-(A[1]>60?hz-6:8),hz)+circ(h[0],h[1],8.5,sk)}
 else if(eat)o+=limb(bw-3,y0+11,bw+8,y0+14,14,sl)+limb(bw+8,y0+14,15,cy+r*.9,13,sl)+circ(12,cy+r*.72,8.5,sk);
 var k=p.z||1;return{svg:k===1?o:'<g transform="scale('+k+')">'+o+'</g>',h:(-cy+r*1.35)*k,w:(a?96:96)*k}}

/* ---------- 自己画的物品（100×100） ---------- */
function T(t,x,y,s,f,w){return el('text',{x:x,y:y,'font-size':s,'font-weight':700,fill:f||'#33232b','text-anchor':'middle','font-family':'Nunito,Arial Rounded MT Bold,Arial,Microsoft YaHei,sans-serif'},esc(t))}
function balloon(c){return path('M50 70q-8 14 2 28','none','#8a9ab0',3)+oval(50,36,29,34,c)+path('M44 74L50 66L56 74Z',c)+oval(40,24,7,11,'rgba(255,255,255,.45)')}
/* 国旗 */
function flagD(f){return function(){return rect(4,6,5,94,'#a9692f',2)+'<svg x="9" y="10" width="88" height="58" viewBox="0 0 60 40" preserveAspectRatio="none">'+f+'</svg>'+el('rect',{x:9,y:10,width:88,height:58,fill:'none',stroke:'rgba(0,0,0,.18)','stroke-width':1.5})}}
function hs(a,b,c){return rect(0,0,60,13.4,a)+rect(0,13.3,60,13.4,b)+rect(0,26.6,60,13.4,c)}
function vs(a,b,c){return rect(0,0,20,40,a)+rect(20,0,20,40,b)+rect(40,0,20,40,c)}
function star5(x,y,r,f){var d='',i,a;for(i=0;i<10;i++){a=Math.PI*i/5-Math.PI/2;d+=(i?'L':'M')+n(x+Math.cos(a)*(i%2?r*.42:r))+' '+n(y+Math.sin(a)*(i%2?r*.42:r))}return path(d+'Z',f)}
var UKF=rect(0,0,60,40,'#1f3a8a')+path('M0 0L60 40M60 0L0 40','none','#fff',8)+path('M0 0L60 40M60 0L0 40','none','#d0202e',3)+path('M30 0V40M0 20H60','none','#fff',13)+path('M30 0V40M0 20H60','none','#d0202e',7);
function union(x){return rect(0,0,60,40,'#1f3a8a')+'<svg width="30" height="20" viewBox="0 0 60 40">'+UKF+'</svg>'+x}
var D={
 uk:flagD(UKF),italy:flagD(vs('#2a9a50','#fff','#d0303a')),france:flagD(vs('#2347a5','#fff','#e0343e')),russia:flagD(hs('#fff','#2a4fb0','#d8322e')),
 japan:flagD(rect(0,0,60,40,'#fff')+circ(30,20,11,'#d0203a')),egypt:flagD(hs('#d0202e','#fff','#222')+path('M26 16h8l-1 8h-6Z','#c9992e')),india:flagD(hs('#ff9a3a','#fff','#2a8a3a')+el('circle',{cx:30,cy:20,r:5,fill:'none',stroke:'#1f3a8a','stroke-width':1.5})+path('M30 15V25M25 20H35M26.500 16.500L33.500 23.500M33.500 16.500L26.500 23.500','none','#1f3a8a',.7)),
 usa:flagD(rect(0,0,60,40,'#fff')+[0,2,4,6,8,10,12].map(function(i){return rect(0,i*3.08,60,3.08,'#c8283c')}).join('')+rect(0,0,26,21.5,'#2a3f80')+[4,10,16,22].map(function(x){return[4,10.5,17].map(function(y){return star5(x,y,2,'#fff')}).join('')}).join('')),
 canada:function(){flat++;var o=flagD(vs('#d8282e','#fff','#d8282e')+rect(14,0,32,40,'#fff')+item('maple-leaf',19,9,22))();flat--;return o},
 australia:flagD(union(star5(15,31,5.5,'#fff')+star5(46,7,3,'#fff')+star5(39,18,3,'#fff')+star5(53,16,3,'#fff')+star5(46,33,3,'#fff'))),
 newzealand:flagD(union([[46,8],[39,18],[53,17],[46,32]].map(function(q){return star5(q[0],q[1],3.6,'#fff')+star5(q[0],q[1],2.5,'#d0202e')}).join(''))),
 desk:function(){return rect(2,42,96,12,'#c98548',4)+rect(8,54,9,46,'#a9692f')+rect(83,54,9,46,'#a9692f')+rect(20,54,60,14,'#b87639',3)},
 table:function(){return oval(50,50,49,13,'#d79a5c')+rect(44,56,12,38,'#a9692f')+oval(50,95,24,5,'#a9692f')},
 shelf:function(){return rect(4,2,92,96,'#a9692f',5)+rect(11,9,78,38,'#e9c08e')+rect(11,54,78,38,'#e9c08e')+rect(16,16,9,31,'#e8452f')+rect(26,20,8,27,'#2f86e0')+rect(35,14,10,33,'#ffcf3c')+rect(60,22,9,25,'#4fb556')+rect(18,62,10,30,'#9a5bd6')+rect(30,66,8,26,'#ff9a2e')+circ(68,80,12,'#ff7fa8')},
 emptyshelf:function(){return rect(4,2,92,96,'#a9692f',5)+rect(11,9,78,38,'#e9c08e')+rect(11,54,78,38,'#e9c08e')},
 board:function(){return rect(0,14,100,66,'#a9692f',5)+rect(6,20,88,54,'#2f7a5c',3)+path('M16 34h30M16 46h44M16 58h24','none','#e9f6ee',4)},
 openbox:function(){return path('M8 44L50 56L92 44V90L50 100L8 90Z','#d79a5c')+path('M50 56V100L92 90V44Z','#c08343')+path('M8 44L0 28L42 38L50 56Z','#e9b67a')+path('M92 44L100 28L58 38L50 56Z','#e9b67a')},
 bed:function(){return rect(2,24,10,72,'#a9692f',4)+rect(88,48,10,48,'#a9692f',4)+rect(8,56,84,28,'#fff')+rect(34,50,58,32,'#6fa8e8',8)+rect(14,44,24,18,'#fff',7)},
 blackcloud:function(){return circ(30,58,22,'#4a4a5a')+circ(54,44,27,'#4a4a5a')+circ(76,60,20,'#4a4a5a')+rect(28,56,50,24,'#4a4a5a',12)},
 pyramid:function(){return path('M50 8L98 92H2Z','#e9bd62')+path('M50 8L98 92H62Z','#c9973f')},
 greatwall:function(){return path('M0 78Q30 40 60 56T100 34V60Q80 66 62 76T0 100Z','#b9a68c')+path('M0 78Q30 40 60 56T100 34','none','#8c7a62',7)+rect(48,28,24,34,'#a8947a')+path('M46 30v-9h7v6h6v-6h6v6h6v-6h5v9Z','#8c7a62')},
 waterfall:function(){return path('M4 20Q30 4 50 14T96 20V100H4Z','#7b8c78')+path('M34 14H66V92H34Z','#7fd0f5')+path('M42 18v64M52 22v66M60 16v60','none','#e3f6ff',4)+oval(50,93,40,8,'#a8e2fb')},
 fan:function(){return[0,120,240].map(function(a){return'<g transform="rotate('+a+' 50 36)">'+oval(50,16,11,20,'#6fc0e8')+'</g>'}).join('')+circ(50,36,7,'#33506e')+rect(46,60,8,30,'#9aa8b8')+rect(28,88,44,9,'#7a8898',4)+el('circle',{cx:50,cy:36,r:36,fill:'none',stroke:'#9aa8b8','stroke-width':3})},
 eraser:function(){return'<g transform="rotate(-18 50 50)">'+rect(8,32,84,38,'#ff8fa8',9)+rect(38,32,54,38,'#4a83d0',4)+'</g>'},
 bird:function(){return path('M4 40L22 32L24 48Z','#ff9a2e')+path('M60 58L98 40L92 66Z','#2a6fc4')+oval(52,58,32,25,'#4a9be8')+circ(34,38,21,'#4a9be8')+oval(48,68,18,13,'#d9efff')+path('M50 50Q76 36 82 62Q62 74 50 50Z','#2a6fc4')+circ(30,34,4.5,'#33232b')+circ(31.500,32.500,1.500,'#fff')+circ(38,46,4,'#ff9f93')+path('M46 82v14M58 82v14','none','#ff9a2e',5)},
 balloonb:function(){return balloon('#2f86e0')},balloony:function(){return balloon('#ffcf3c')},balloonr:function(){return balloon('#f0503c')},
 shovel:function(){return rect(45,6,10,56,'#a9692f',4)+rect(32,2,36,9,'#a9692f',4)+path('M28 56H72V80Q50 108 28 80Z','#9aa8b8')},
 redpanda:function(){return path('M14 34L22 4L46 22Z','#a8452a')+path('M86 34L78 4L54 22Z','#a8452a')+path('M20 27L25 12L38 22Z','#fff')+path('M80 27L75 12L62 22Z','#fff')+oval(50,52,42,38,'#c9582f')+oval(24,60,15,16,'#fff')+oval(76,60,15,16,'#fff')+oval(50,70,20,16,'#fff')+oval(32,36,8,5,'#fff')+oval(68,36,8,5,'#fff')+circ(34,50,5.500,'#33232b')+circ(66,50,5.500,'#33232b')+oval(50,63,6,4.500,'#33232b')+path('M42 72q8 8 16 0','none','#33232b',3)},
 rover:function(){return rect(18,44,64,22,'#e8ecf2',5)+rect(8,34,84,10,'#2c5fb0',3)+rect(60,10,6,26,'#9aa8b8')+rect(50,4,26,13,'#4a5168',4)+circ(57,10,4,'#7fd0f5')+circ(69,10,4,'#7fd0f5')+[22,50,78].map(function(x){return circ(x,80,14,'#3a4056')+circ(x,80,6,'#b9c6d6')}).join('')},
 hotair:function(){return oval(50,36,36,35,'#e8452f')+oval(50,36,20,35,'#ffcf3c')+oval(50,36,7,35,'#e8452f')+path('M30 64L40 82M70 64L60 82','none','#8a5a3a',3)+rect(38,80,24,17,'#b5793f',4)},
 candyhouse:function(){return path('M4 50L50 8L96 50Z','#fff')+path('M12 46L50 12L88 46Z','#8a4b2a')+rect(16,46,68,50,'#c07840')+rect(41,62,18,34,'#ff9fb5',9)+circ(28,60,7,'#ffcf3c')+circ(72,60,7,'#5fb554')+circ(28,82,5,'#e8452f')+circ(72,82,5,'#2f86e0')+circ(50,32,6,'#ff6f8d')+path('M8 50q7 9 14 0t14 0t14 0t14 0t14 0t14 0','none','#fff',5)},
 towel:function(){return rect(4,10,92,8,'#a9692f',4)+rect(20,12,60,76,'#7fd0f5',5)+rect(20,66,60,7,'#fff')+rect(20,76,60,4,'#fff')},
 toothpaste:function(){return'<g transform="rotate(-20 50 50)">'+path('M10 34H78V66H10Z','#e8f4fb')+rect(6,30,8,40,'#2f86e0',3)+rect(24,34,36,32,'#2fae7a')+rect(78,41,14,18,'#e8452f',3)+'</g>'},
 pouch:function(){return rect(6,30,88,46,'#2f86e0',14)+path('M12 42H88','none','#ffcf3c',5)+circ(82,46,5,'#ffcf3c')+circ(34,60,7,'#ff9fb5')+circ(56,60,7,'#ffcf3c')},
 lamp:function(){return path('M30 12H70L88 48H12Z','#ffcf3c')+rect(46,48,8,36,'#8a5a3a')+rect(26,84,48,10,'#8a5a3a',5)+path('M20 56L12 72M80 56L88 72','none','#ffe89a',5)},
 rope:function(){return path('M14 20Q-10 110 50 90T86 20','none','#ef6b4a',6)+rect(8,8,12,24,'#33506e',5)+rect(80,8,12,24,'#33506e',5)},
 pot:function(){return rect(14,40,72,44,'#d0564a',10)+rect(8,34,84,10,'#a83c32',5)+rect(0,50,14,9,'#a83c32',4)+rect(86,50,14,9,'#a83c32',4)+path('M34 26q-6 -8 0 -16M52 26q-6 -8 0 -16M68 26q-6 -8 0 -16','none','#c8d3de',5)},
 pumpkin:function(){return oval(26,60,24,30,'#f08a24')+oval(74,60,24,30,'#f08a24')+oval(50,60,26,33,'#ff9f36')+path('M50 28q-2 -14 10 -18','none','#5a8a3a',8)},
 field:function(){return path('M0 60L100 60V100H0Z','#9acb55')+[10,30,50,70,90].map(function(x){return path('M'+x+' 90V46M'+x+' 62q-9 -4 -10 -14M'+x+' 62q9 -4 10 -14','none','#5f9a2e',5)}).join('')},
 bamboo:function(){return[22,50,78].map(function(x){return rect(x-6,0,12,100,'#7cbf4a',4)+path('M'+(x-6)+' 30h12M'+(x-6)+' 64h12','none','#4f8a2c',3)}).join('')+path('M28 30q14 -14 18 2M56 62q16 -12 18 4','none','#4f8a2c',6)},
 cave:function(){return path('M0 100Q4 20 50 14T100 100Z','#d3a468')+path('M26 100Q26 50 50 48T74 100Z','#6a4526')+path('M38 100V74h24v26','#f2c14e')},
 stonebridge:function(){return path('M0 70Q50 14 100 70V84H84Q50 38 16 84H0Z','#a8a29a')+path('M0 70Q50 14 100 70','none','#8a847c',6)},
 longbridge:function(){return path('M0 60H100','none','#8a9ab0',8)+path('M26 60V14M74 60V14','none','#e8452f',6)+path('M0 56L26 16L50 56L74 16L100 56','none','#c8d3de',3)+[10,42,58,90].map(function(x){return rect(x-3,62,6,36,'#8a9ab0')}).join('')},
 eiffel:function(){return path('M50 0L56 40L70 74L88 100H72Q50 70 28 100H12L30 74L44 40Z','#8a6a4a')+path('M36 52H64M28 74H72','none','#5a4028',5)},
 canal:function(){return path('M0 30L100 10V44L0 70Z','#8c7a62')+path('M0 42L100 20V34L0 58Z','#5ec0ee')},
 lantern:function(){return rect(46,0,8,14,'#7a2a1e')+oval(50,48,36,30,'#e8452f')+rect(32,14,36,8,'#ffcf3c',3)+rect(32,74,36,8,'#ffcf3c',3)+path('M50 82v16M42 82v12M58 82v12','none','#ffcf3c',4)},
 dragonboat:function(){return path('M2 56Q50 84 92 50L98 34Q86 40 80 50Q40 66 4 46Z','#e8452f')+circ(90,34,9,'#ffcf3c')+circ(92,32,2.5,'#33232b')+path('M24 40L16 84M42 44L36 88M60 44L56 86','none','#a9692f',5)},
 solar:function(){return path('M18 24H92L82 74H8Z','#2c5fb0')+path('M43 24L33 74M67 24L58 74M14 48H87','none','#a8d0f5',3)+rect(42,74,10,22,'#8a9ab0')},
 trash:function(){return path('M16 80q10 -26 26 -12M52 84l14 -22 14 20Z','#c8d3de')+rect(38,60,12,28,'#7fd0f5',4)+circ(24,78,9,'#e8452f')+path('M64 60l20 -8','none','#ffcf3c',7)},
 tooth:function(){return path('M50 24Q38 12 25 17Q9 24 14 46Q17 60 22 70Q26 92 33 90Q40 88 42 68Q44 58 50 58Q56 58 58 68Q60 88 67 90Q74 92 78 70Q83 60 86 46Q91 24 75 17Q62 12 50 24Z','#ffffff','#b9cbe0',3)+oval(31,34,7,11,'rgba(190,215,240,.75)')+circ(39,46,3.2,'#33232b')+circ(61,46,3.2,'#33232b')+path('M43 53Q50 59 57 53','none','#33232b',3)},
 tower:function(){return[['#e8604a',30],['#ffb02e',34],['#5fb554',28],['#3f9fe0',32],['#9a5bd6',30]].map(function(b,i){var w=b[1],x=50-w/2+[0,2,-2,1,-1][i],y=80-i*19;return rect(x,y,w,18,b[0],4)+rect(x+4,y+3,w-8,4,'rgba(255,255,255,.35)',2)}).join('')},
 fishbottle:function(){return rect(40,4,20,12,'#e8604a',4)+path('M42 16H58V28Q80 36 80 54V86Q80 96 70 96H30Q20 96 20 86V54Q20 36 42 28Z','#d6f0fb','#8fbfd8',3)+path('M22 58Q36 52 50 58T78 58V86Q78 94 70 94H30Q22 94 22 86Z','#8fd4f2')+oval(47,74,15,9.5,'#ff8a2e')+path('M60 74L73 65V83Z','#ff8a2e')+circ(39,72,2.4,'#33232b')+circ(31,62,2.2,'#fff')+circ(35,55,1.6,'#fff')+path('M28 44V84','none','rgba(255,255,255,.7)',4)},
 hole:function(){return oval(50,72,42,14,'#6a4526')+oval(50,76,34,9,'#3f2714')},
 house3:function(){return path('M8 48L50 12L92 48Z','#e8673f')+rect(16,46,68,52,'#ffe3b0')+rect(42,66,18,32,'#a9692f',3)+rect(22,58,14,14,'#8fd3f5')+rect(66,58,12,14,'#8fd3f5')},
 cage:function(){return rect(10,14,80,80,'rgba(255,255,255,.2)',8)+[10,26,42,58,74,90].map(function(x){return path('M'+x+' 14V94','none','#7a8898',4)}).join('')},
 torn:function(){return path('M14 10H86V60L70 52L58 64L44 54L30 66L14 56Z','#fff')+path('M26 24h48M26 36h40','none','#9aa8b8',4)},
 greet:function(){return rect(10,14,80,72,'#fff',6)+path('M50 70C10 44 30 22 50 40C70 22 90 44 50 70Z','#e8452f')},
 couplet:function(){return rect(14,4,24,92,'#d8342a',3)+rect(62,4,24,92,'#d8342a',3)+T('春',26,36,20,'#ffd84a')+T('福',26,72,20,'#ffd84a')+T('新',74,36,20,'#ffd84a')+T('年',74,72,20,'#ffd84a')},
 hamper:function(){return path('M18 50Q18 6 50 6T82 50','none','#a9692f',7)+path('M8 44H92L82 90Q80 96 72 96H28Q20 96 18 90Z','#d79a5c')+[56,68,80].map(function(y){return path('M'+(12+(y-44)*.2)+' '+y+'H'+(88-(y-44)*.2),'none','#b87639',4)}).join('')+[28,42,58,72].map(function(x){return path('M'+x+' 48L'+(50+(x-50)*.8)+' 92','none','#b87639',4)}).join('')+rect(4,38,92,12,'#c08343',6)},
 tri:function(){return path('M50 10Q55 10 58 15L95 80Q98 90 88 90H12Q2 90 5 80L42 15Q45 10 50 10Z','#f0453a')+path('M48 24L26 62','none','rgba(255,255,255,.45)',6)},
 mud:function(){return path('M10 84Q-2 66 18 62Q24 44 44 54Q62 40 74 58Q100 58 92 80Q88 94 50 92Q16 96 10 84Z','#8a5a36')+circ(26,34,6,'#8a5a36')+circ(76,30,8,'#8a5a36')+circ(52,24,5,'#8a5a36')},
 plug:function(){return rect(34,34,34,34,'#4a4f60',8)+path('M42 34V18M60 34V18','none','#9aa8b8',7)+path('M51 68Q51 98 84 92','none','#4a4f60',7)},
 aircon:function(){return rect(2,20,96,38,'#f4f6fa',8)+rect(10,46,80,5,'#9aa8b8')+path('M24 68q-6 10 0 20M50 68q-6 10 0 20M76 68q-6 10 0 20','none','#7fd0f5',5)},
 jars3:function(){return[17,50,83].map(function(x,i){var c=['#ff9a2e','#2f86e0','#ff5f7e'][i];return rect(x-14,26,28,66,'#e3f3fb',7)+rect(x-11,20-0,22,9,'#a9692f',3)+rect(x-11,58,22,30,c,4)}).join('')},
 china:function(){return rect(8,8,5,92,'#a9692f',2)+rect(13,10,80,54,'#de2f22',3)+el('path',{d:'M30 18l3.5 9h9.5l-7.7 6 3 9.500-8.300-5.700-8.300 5.700 3-9.500-7.700-6h9.500Z',fill:'#ffde2e'})+[[50,18],[57,25],[57,35],[50,42]].map(function(c){return circ(c[0],c[1],2.6,'#ffde2e')}).join('')},
 thermosmoke:function(){return rect(34,60,32,40,'#b9a68c')+path('M50 58Q30 40 50 26T48 0','none','#8a8a94',14)}
};

flat=0;
/* ---------- 物品 ---------- */
var AL=window.EMOJI_ALIAS||{};
/* 汉字、假名按两个字母宽算 */
function tw(t){return t.replace(/[^\u0000-\u0400]/g,'mm').length}
function item(name,x,y,s){var rel=/^(.+)([\/>_])(.+)$/.exec(name);if(rel&&name.charAt(0)!=='#')return relate(rel[1],rel[2],rel[3],x,y,s);var cross=/%$/.test(name),b=name.replace(/[%!']+$/,''),o,m;
 if(b.charAt(0)==='#'){var t=b.slice(1).replace(/_/g,' '),w=Math.max(s*.7,tw(t)*s*.27+s*.24);o='<g transform="translate('+n(x+s/2-w/2)+' '+n(y+s*.18)+')">'+rect(0,0,w,s*.66,'#fff',s*.14)+el('rect',{width:n(w),height:n(s*.66),rx:n(s*.14),fill:'none',stroke:'#ff9a2e','stroke-width':n(s*.05)})+T(t,n(w/2),n(s*.47),n(s*.42))+'</g>'}
 else if(P[b.split('+')[0]]){var pr=person(b,'h','d');m=s/190;o='<g transform="translate('+n(x+s/2)+' '+n(y+s)+') scale('+n(m*100)/100+')">'+pr.svg+'</g>'}
 else if(D[b])o='<g transform="translate('+n(x)+' '+n(y)+') scale('+n(s)/100+')">'+D[b]()+'</g>';
 else{Scene.used[AL[b]||b]=1;var e=(window.EMOJI||{})[AL[b]||b];if(!e){Scene.missing[b]=1;o=rect(x,y,s,s,'#f0f')}else o=e===1?'<image href="'+Scene.img+(Scene.live&&(window.ANIM||{})[AL[b]||b]?'a-':'')+(AL[b]||b)+'.webp" x="'+n(x)+'" y="'+n(y)+'" width="'+n(s)+'" height="'+n(s)+'"/>':'<svg x="'+n(x)+'" y="'+n(y)+'" width="'+n(s)+'" height="'+n(s)+'" viewBox="0 0 32 32">'+e+'</svg>'}
 if(cross)o+=path('M'+n(x+s*.1)+' '+n(y+s*.1)+'L'+n(x+s*.9)+' '+n(y+s*.9)+'M'+n(x+s*.9)+' '+n(y+s*.1)+'L'+n(x+s*.1)+' '+n(y+s*.9),'none','#e8312a',n(s*.11));
 return o}

/* a/b 在上面，a>b 在里面，a_b 在下面 */
function relate(a,r,b,x,y,s){var t=b==='tree'||b==='pine',q=s*.5;
 if(r==='/')return item(b,x+s*.14,y+s*.28,s*.72)+item(a,x+(s-q)/2,y+(t?s*.12:b==='bed'?s*.1:b==='desk'||b==='table'?s*.09:s*.02),q);
 if(r==='>')return item(a,x+(s-q)/2,y+s*.02,q)+item(b,x+s*.08,y+s*.2,s*.84);
 return item(b,x,y,s)+item(a,x+s*(t?.55:.29),y+s*(t?.58:.56),s*.42)}

/* ---------- 背景 ---------- */
function sunny(x,y,r){return circ(x,y,r*1.9,'rgba(255,236,150,.35)')+circ(x,y,r*1.4,'rgba(255,230,120,.5)')+circ(x,y,r,'#ffcf3a')}
function cloud(x,y,k){return'<g transform="translate('+x+' '+y+') scale('+k+')"><path d="M-14 20Q-30 18 -28 3Q-26 -12 -9 -12Q-4 -36 22 -36Q44 -36 50 -18Q76 -20 78 1Q79 20 62 20Z" fill="url(#gfff)"/></g>'}
function tree(x,y,k,c){c=c||'#4fb85a';return'<g transform="translate('+x+' '+y+') scale('+k+')">'+oval(0,0,46,9,'url(#shade)')+path('M-9 0Q-5 -30 -8 -64H8Q5 -30 11 0Z','#a56a3c')+circ(-27,-76,29,c)+circ(28,-74,29,c)+circ(0,-100,41,c)+circ(-14,-116,15,'rgba(255,255,255,.22)')+circ(20,-84,8,'rgba(255,255,255,.14)')+'</g>'}
function pine(x,y,k,c){c=c||'#2f8a5a';return'<g transform="translate('+x+' '+y+') scale('+k+')">'+oval(0,0,36,7,'url(#shade)')+rect(-7,-24,14,24,'#8a5a36',4)+path('M0 -66Q30 -40 42 -20Q0 -8 -42 -20Q-30 -40 0 -66Z',c)+path('M0 -100Q24 -74 35 -54Q0 -42 -35 -54Q-24 -74 0 -100Z',c)+path('M0 -134Q16 -106 26 -88Q0 -78 -26 -88Q-16 -106 0 -134Z',c)+'</g>'}
function tuft(x,y,c){return path('M'+x+' '+y+'q-3 -9 -8 -12M'+x+' '+y+'q0 -10 1 -15M'+x+' '+y+'q3 -8 9 -11','none',c,3)}
function hills(a,b){var d=mix(b,'#1f7a4a',.22);return path('M0 246Q120 160 260 228T520 204T640 236V360H0Z',mix(a,'#d5f0ff',.32))+path('M0 262Q90 204 230 244T470 232T640 250V360H0Z',a)+path('M0 286Q160 240 330 272T640 266V360H0Z',b)+tuft(36,322,d)+tuft(148,350,d)+tuft(508,346,d)+tuft(610,312,d)}
function out(sky,a,b,x){return rect(0,0,W,H,sky)+'<ellipse cx="320" cy="250" rx="420" ry="130" fill="url(#glow)" opacity=".6"/>'+(x||'')+hills(a,b)}
function room(wall,floor,x){return rect(0,0,W,H,wall)+rect(0,268,W,92,floor)+rect(0,262,W,8,'rgba(255,255,255,.7)')+(x||'')}
function win(x,y,c){return rect(x,y,104,88,'#fff',8)+rect(x+8,y+8,88,72,c||'#9bdcf7',3)+rect(x+49,y+6,6,76,'#fff')+rect(x+6,y+41,92,6,'#fff')}
function stars(c){var o='';for(var i=0;i<34;i++)o+=circ((i*97+31)%640,(i*53+17)%220,1+(i%3)*.9,c||'#fff6c8');return o}
function house(x,y,w,h,c,r){return rect(x,y-h,w,h,c)+path('M'+(x-10)+' '+(y-h)+'L'+(x+w/2)+' '+(y-h-44)+'L'+(x+w+10)+' '+(y-h)+'Z',r)+rect(x+w/2-11,y-38,22,38,'#9a6536',3)+rect(x+10,y-h+14,20,20,'#c8ecfb',3)+rect(x+w-30,y-h+14,20,20,'#c8ecfb',3)}
function block(x,y,w,h,c){var o=rect(x,y-h,w,h,c,4);for(var i=0;i<Math.floor(h/30)-1;i++)for(var j=0;j<Math.floor(w/26);j++)o+=rect(x+8+j*26,y-h+12+i*30,14,17,'rgba(255,255,255,.65)',2);return o}
var B={
 meadow:function(){return rect(0,0,W,H,'#8fd6fb')+'<rect width="640" height="360" fill="url(#sky)"/>'+sunny(566,54,30)+'<ellipse cx="320" cy="262" rx="460" ry="150" fill="url(#glow)" opacity=".75"/>'+hills('#a9df78','#86cf5c')+tree(34,290,.95)+tree(606,284,.85)+tree(560,268,.5,'#6cc766')+tree(92,270,.5,'#6cc766')+[[60,336],[120,322],[200,346],[430,344],[520,326],[590,340]].map(function(q,i){return[0,72,144,216,288].map(function(a){return circ(q[0]+4.4*Math.cos(a*Math.PI/180),q[1]+4.4*Math.sin(a*Math.PI/180),3.4,['#ff8fb0','#ffffff','#ffd54a'][i%3])}).join('')+circ(q[0],q[1],2.6,'#ffb02e')}).join('')},
 none:function(){return''},
 plain:function(){return rect(0,0,W,H,'#ffe9a8')+circ(90,60,120,'#fff2c8')+circ(560,330,170,'#ffdf86')+oval(320,318,290,30,'#f7cf66')},
 blue:function(){return rect(0,0,W,H,'#c9ecfb')+circ(560,60,130,'#dcf4fd')+circ(70,330,150,'#b3e2f7')+oval(320,318,290,30,'#93d1ee')},
 pink:function(){return rect(0,0,W,H,'#ffdbe2')+circ(90,60,120,'#ffe8ec')+circ(570,330,160,'#ffc9d4')+oval(320,318,290,30,'#ffb0c0')},
 park:function(){return out('#a9e2fa','#a6dc7d','#8bcf64',sunny(568,58,30)+cloud(90,70,1)+cloud(370,50,.8))+tree(56,276,1)+tree(604,270,.9)},
 garden:function(){var o=out('#b9e8fb','#a6dc7d','#8bcf64',cloud(120,60,.9)+cloud(440,70,1));for(var i=0;i<14;i++)o+=rect(i*48,214,30,62,'#fff',6);o+=rect(0,232,W,9,'#fff');for(i=0;i<12;i++)o+=circ(26+i*54,284+(i%2)*8,7,['#ff6f8d','#ffcf3c','#ff9a2e','#c07fe0'][i%4])+circ(26+i*54,284+(i%2)*8,3,'#fff6c8');return o},
 farm:function(){return out('#b9e8fb','#c9dc6a','#9fce5a',cloud(300,60,.9)+sunny(70,60,28))+rect(470,170,110,90,'#d8483a')+path('M458 172L525 118L592 172Z','#a83226')+rect(505,206,40,54,'#fff')+path('M505 206L545 260M545 206L505 260','none','#d8483a',4)+path('M0 262H640M0 246H440','none','#c79a5e',6)+[20,90,160,230,300,370,440].map(function(x){return rect(x,236,8,36,'#b5864a')}).join('')},
 street:function(){return rect(0,0,W,H,'#bfe8fa')+cloud(300,50,.9)+block(10,262,110,190,'#f2a65a')+block(130,262,90,140,'#7fb8d8')+block(420,262,96,170,'#e88a8a')+block(526,262,110,130,'#8fc78a')+house(258,262,124,80,'#ffe3a0','#d8604a')+rect(0,262,W,20,'#d9d3cc')+rect(0,282,W,78,'#7a8290')+[20,140,260,380,500,620].map(function(x){return rect(x,318,64,6,'#fff3b0')}).join('')},
 town:function(){return out('#bfe8fa','#a6dc7d','#8bcf64',cloud(330,56,1))+house(40,262,110,80,'#ffe3a0','#e8673f')+house(480,262,120,90,'#fbd0d6','#5f8fd0')+tree(196,266,.7)+tree(440,266,.7)},
 school:function(){return out('#a9e2fa','#a6dc7d','#8bcf64',cloud(70,60,.9)+cloud(520,60,.8))+rect(170,130,300,130,'#ffd58a')+rect(270,92,100,168,'#ffc062')+path('M258 94L320 50L382 94Z','#e8604a')+circ(320,118,17,'#fff')+path('M320 118V107M320 118H328','none','#33232b',3)+rect(300,206,40,54,'#a9692f',4)+[186,224,384,422].map(function(x){return rect(x,154,28,28,'#bfeafa',3)+rect(x,204,28,28,'#bfeafa',3)}).join('')},
 play:function(){return out('#a9e2fa','#a6dc7d','#8bcf64',sunny(580,54,28)+cloud(140,60,1))+path('M30 262L60 150L90 262M60 150H170M140 262L170 150L200 262','none','#e8604a',8)+path('M92 154V226M136 154V226','none','#8a9ab0',4)+rect(84,224,60,8,'#ffb02e',4)+path('M600 262V160H560Q540 220 480 256','none','#2f86e0',11)},
 classroom:function(){return room('#fdeec4','#d9a566',rect(150,40,340,136,'#a9692f',8)+rect(160,50,320,116,'#2f7a5c',4)+rect(290,176,60,8,'#fff')+win(20,56)+rect(516,70,100,70,'#fff',4)+T('Aa',566,118,38,'#e8604a'))},
 living:function(){return room('#ffe2c4','#c98f58',win(60,54)+rect(250,70,84,64,'#a9692f',4)+rect(257,77,70,50,'#a8dff5')+path('M257 127L285 96L305 114L318 102L327 127Z','#5fb554')+rect(420,176,190,70,'#6fa0d8',18)+rect(406,204,218,56,'#5a8ac4',16)+rect(500,60,12,70,'#a9692f')+path('M482 60H530L544 96H468Z','#ffcf3c')+oval(310,316,250,24,'#e8876a'))},
 bedroom:function(){return room('#d9e6fb','#c9a27a',win(270,46,'#2f4a86')+circ(340,78,12,'#ffe89a')+rect(16,130,14,134,'#a9692f',5)+rect(20,196,200,60,'#fff',8)+rect(84,186,140,64,'#ff9fb5',14)+rect(30,170,60,36,'#fff',12)+rect(480,130,110,132,'#d79a5c',6)+rect(490,142,90,48,'#c08343',3)+rect(490,202,90,48,'#c08343',3)+circ(535,166,4,'#fff')+circ(535,226,4,'#fff'))},
 kitchen:function(){return room('#fff0cf','#e0b98a',rect(0,176,W,88,'#7fc4b4')+rect(0,166,W,14,'#f4f6fa')+[20,150,280,410,540].map(function(x){return rect(x,192,92,60,'#6ab0a0',4)+circ(x+46,204,4,'#fff')}).join('')+win(260,36)+rect(30,30,150,70,'#7fc4b4',6)+rect(460,30,150,70,'#7fc4b4',6)+rect(103,34,3,62,'#5a9a8a')+rect(533,34,3,62,'#5a9a8a')+rect(420,140,80,28,'#4a4f60',4))},
 dining:function(){return room('#ffe7c9','#c98f58',win(268,40)+rect(60,60,90,70,'#ff9a6a',6)+T('YUM',105,106,28,'#fff')+rect(500,60,90,110,'#a9692f',5)+rect(508,68,74,44,'#e9c08e')+rect(508,118,74,44,'#e9c08e')+circ(526,98,12,'#fff')+circ(560,98,12,'#fff'))},
 bath:function(){var o=room('#cdeef2','#9fcfd6','');for(var i=0;i<16;i++)o+=path('M'+i*42+' 0V262','none','#e3f7f9',3);for(i=0;i<6;i++)o+=path('M0 '+i*46+'H640','none','#e3f7f9',3);return o+rect(270,40,100,110,'#fff',20)+rect(280,50,80,90,'#e8f8ff',14)+rect(250,190,140,26,'#fff',12)+rect(300,214,40,50,'#eef3f6')+path('M320 190V172H340','none','#8a9ab0',7)+rect(440,200,190,66,'#fff',26)+rect(430,192,206,16,'#eef3f6',8)},
 shop:function(){return room('#ffe0ea','#d9b38a',rect(20,30,600,26,'#e8604a',6)+[0,1,2,3,4,5,6,7,8,9].map(function(i){return path('M'+(20+i*60)+' 56h30v14a15 15 0 0 1 -30 0Z','#fff')+path('M'+(50+i*60)+' 56h30v14a15 15 0 0 1 -30 0Z','#e8604a')}).join('')+rect(40,110,190,140,'#c08343',5)+rect(410,110,190,140,'#c08343',5)+[116,162,208].map(function(y){return rect(48,y,174,38,'#f4d3a4')+rect(418,y,174,38,'#f4d3a4')+[0,1,2,3,4].map(function(i){return circ(66+i*34,y+25,12,['#ff6f8d','#ffcf3c','#5fb554','#2f86e0','#ff9a2e'][(i+y)%5])+rect(426+i*34,y+10,20,28,['#9a5bd6','#5fb554','#ff9a2e','#e8452f','#2fa3b5'][(i+y)%5],4)}).join('')}).join(''))},
 library:function(){var o=room('#f7e3c2','#b98a5a','');[20,340].forEach(function(x){o+=rect(x,30,280,226,'#a9692f',6);[40,96,152,206].forEach(function(y,r){o+=rect(x+10,y,260,44,'#e9c08e');for(var i=0;i<16;i++){var h=26+((i*7+r*5)%14);o+=rect(x+14+i*16,y+44-h,12,h,['#e8452f','#2f86e0','#ffcf3c','#4fb556','#9a5bd6','#ff9a2e'][(i+r*2)%6],2)}})});return o},
 hospital:function(){return room('#e3f4f4','#b9d8d8',win(60,50)+rect(290,50,64,64,'#fff',10)+rect(315,60,14,44,'#e8452f')+rect(300,75,44,14,'#e8452f')+rect(430,196,190,40,'#fff',8)+rect(430,232,190,14,'#8ab8c0')+rect(440,246,10,20,'#8ab8c0')+rect(600,246,10,20,'#8ab8c0')+rect(436,176,50,30,'#fff',10))},
 zoo:function(){return out('#a9e2fa','#a6dc7d','#8bcf64',cloud(90,60,1)+cloud(430,50,.9))+tree(50,262,.9)+rect(250,96,140,46,'#a9692f',8)+T('ZOO',320,130,34,'#ffe89a')+rect(262,140,10,120,'#8a5528')+rect(368,140,10,120,'#8a5528')+tree(600,262,1)},
 ocean:function(){var b='';[[90,120,9],[118,84,6],[540,150,10],[566,104,7],[330,60,6]].forEach(function(c){b+='<circle cx="'+c[0]+'" cy="'+c[1]+'" r="'+c[2]+'" fill="#dff5ff" opacity=".7"/>'});return rect(0,0,W,360,'#4fb8e6')+path('M60 0L0 250H120L150 0ZM300 0L270 250H390L390 0ZM520 0L560 250H640V0Z','#7fd0f0')+b+path('M0 300Q160 268 330 296T640 288V360H0Z','#ffe3a0')+path('M60 306q-14 -30 0 -56t0 -50M86 306q12 -26 0 -46M570 300q14 -30 0 -56t0 -44M546 302q-12 -24 0 -44','none','#3fae7a',9)},
 sea:function(){return rect(0,0,W,200,'#b5e8fb')+sunny(560,60,32)+cloud(100,64,1)+rect(0,170,W,190,'#4fb8e6')+path('M0 190q20 -10 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0','none','#a8e0f8',5)+path('M0 262Q180 236 330 258T640 250V360H0Z','#ffe3a0')+path('M0 262Q180 236 330 258T640 250','none','#fff',7)},
 water:function(){return rect(0,0,W,H,'#b5e8fb')+cloud(90,60,1)+cloud(440,70,.9)+rect(0,176,W,184,'#58bdea')+[196,244,300].map(function(y,i){return path('M'+(-20*i)+' '+y+'q20 -10 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0','none','#a8e0f8',5)}).join('')},
 under:function(){return rect(0,0,W,H,'#3f9fd8')+rect(0,0,W,120,'#59b5e6')+path('M0 310Q160 280 320 306T640 296V360H0Z','#e9cf8e')+path('M60 316q-16 -40 0 -70t0 -60M90 320q14 -30 0 -56M560 310q-16 -40 0 -70t0 -50','none','#3f9a5a',10)+[120,300,470,520].map(function(x,i){return circ(x,60+i*36,8-i,'rgba(255,255,255,.5)')}).join('')},
 river:function(){return out('#b9e8fb','#a6dc7d','#8bcf64',cloud(120,60,1)+cloud(420,60,.9))+tree(60,262,.9)+path('M640 230Q480 250 420 282T180 360H640Z','#58bdea')+path('M620 262Q500 280 450 312M600 306q-60 6 -90 30','none','#a8e0f8',5)},
 forest:function(){return rect(0,0,W,H,'#c4eed2')+[30,110,190,270,350,430,510,590].map(function(x,i){return pine(x,262,1.25+(i%3)*.15,i%2?'#4aa56e':'#3b935f')}).join('')+rect(0,256,W,104,'#7cc468')+tree(24,300,1.15)+tree(622,300,1.1)},
 mountain:function(){return out('#bfe8fa','#a6dc7d','#8bcf64',path('M40 260L200 70L340 260Z','#8fa3b8')+path('M260 260L440 40L640 260Z','#7a90a8')+path('M200 70L166 112L190 104L206 118L232 108Z','#fff')+path('M440 40L398 92L426 82L446 100L482 90Z','#fff')+cloud(80,60,.8))},
 snow:function(){var o=rect(0,0,W,H,'#bcdcf0')+path('M0 240Q160 190 330 236T640 220V360H0Z','#eaf5fc')+pine(60,262,.9,'#6aa892')+pine(590,262,1,'#6aa892')+path('M0 268Q200 240 400 266T640 258V360H0Z','#fff');for(var i=0;i<30;i++)o+=circ((i*83+20)%640,(i*47+12)%240,3+(i%3),'#fff');return o},
 autumn:function(){var o=out('#ffe7c2','#eec07a','#e0a85a',cloud(300,60,.9))+tree(70,272,1.1,'#ee8a34')+tree(590,270,1.05,'#e86a3a');for(var i=0;i<12;i++)o+=oval((i*71+40)%640,120+(i*37)%190,7,4,['#ee8a34','#e8553a','#f2bd3c'][i%3]);return o},
 rain:function(){var o=rect(0,0,W,H,'#9db8cc')+hills('#86b07a','#74a268')+[[100,60,1.2],[300,50,1.3],[500,62,1.2]].map(function(c){return'<g opacity=".85">'+cloud(c[0],c[1],c[2])+'</g>'}).join('');for(var i=0;i<34;i++)o+=path('M'+((i*61+10)%640)+' '+(90+(i*43)%180)+'l-6 18','none','#dff1fb',4);return o},
 night:function(){return rect(0,0,W,H,'#27336b')+stars()+circ(550,66,32,'#ffe89a')+circ(562,58,27,'rgb(39,51,107)')+hills('#2f5a56','#264a48')},
 nightcity:function(){return rect(0,0,W,H,'#27336b')+stars()+circ(560,54,28,'#ffe89a')+[[0,100,170],[110,80,120],[200,96,200],[306,90,140],[406,100,184],[516,120,130]].map(function(b,i){return block(b[0],270,b[1],b[2],['#3f4d8f','#4a5aa0','#38467f'][i%3])}).join('')+rect(0,268,W,92,'#4a527a')},
 space:function(){return rect(0,0,W,H,'#1d1f4f')+stars('#fff')+circ(80,70,24,'#e88a5a')+oval(80,70,42,8,'rgba(255,220,160,.55)')+circ(590,300,90,'#3f9fe0')+path('M530 270q30 -30 60 -14t30 40q-40 20 -90 -26Z','#6ac46a')},
 station:function(){return rect(0,0,W,H,'#d5dde8')+rect(0,270,W,90,'#a8b4c4')+circ(320,120,88,'#8fa0b4')+circ(320,120,74,'#1d1f4f')+circ(338,170,52,'#3f9fe0')+path('M310 150q20 -14 40 0t24 20q-40 14 -64 -20Z','#6ac46a')+circ(290,80,2.5,'#fff')+circ(330,70,2,'#fff')+circ(360,92,2.5,'#fff')+[30,520].map(function(x){return rect(x,40,90,60,'#b9c6d6',8)+rect(x,116,90,60,'#b9c6d6',8)+circ(x+20,70,8,'#5fb554')+circ(x+45,70,8,'#ffb02e')+circ(x+70,70,8,'#e8452f')}).join('')},
 mars:function(){return rect(0,0,W,H,'#f2b48a')+circ(540,60,14,'#fff3d8')+path('M0 236Q120 190 260 228T520 206T640 230V360H0Z','#d9774a')+path('M0 276Q200 246 400 272T640 262V360H0Z','#c8623a')+oval(120,310,40,10,'#a84c2a')+oval(520,320,54,12,'#a84c2a')},
 moonland:function(){return rect(0,0,W,H,'#1d1f4f')+stars('#fff')+circ(520,80,40,'#3f9fe0')+path('M494 66q20 -20 40 -8t18 24q-30 12 -58 -16Z','#6ac46a')+path('M0 260Q200 230 400 256T640 246V360H0Z','#d8dae4')+oval(130,304,46,12,'#b8bccb')+oval(500,320,58,13,'#b8bccb')},
 sky:function(){return rect(0,0,W,H,'#9bdcf7')+cloud(70,80,1.2)+cloud(420,60,1.1)+cloud(240,170,1)+cloud(500,250,1.3)+cloud(50,290,1.3)},
 sunrise:function(){return rect(0,0,W,H,'#ffd0a0')+rect(0,0,W,90,'#ffb88a')+circ(320,236,70,'#ffdf6a')+hills('#a6cf7d','#8bc264')},
 desert:function(){return rect(0,0,W,H,'#ffe6b0')+circ(560,60,34,'#ffb02e')+path('M0 236Q140 180 300 226T640 200V360H0Z','#f2c878')+path('M0 280Q200 236 420 270T640 256V360H0Z','#e9b65c')},
 stage:function(){return rect(0,0,W,H,'#5a2a5a')+rect(0,268,W,92,'#d99a5a')+path('M320 0L180 268H460Z','rgba(255,240,180,.35)')+path('M0 0H640V46Q600 74 560 46T480 46T400 46T320 46T240 46T160 46T80 46T0 46Z','#d8342a')+path('M0 40H80Q70 160 24 268H0ZM640 40H560Q570 160 616 268H640Z','#c02a22')},
 gym:function(){return room('#d9ecfb','#e8b070',rect(40,50,560,110,'#bfdcf2',8)+path('M0 306H640','none','#fff',6)+el('circle',{cx:320,cy:306,r:50,fill:'none',stroke:'#fff','stroke-width':6})+path('M60 160V60M600 160V60','none','#fff',4))},
 track:function(){return out('#a9e2fa','#a6dc7d','#8bcf64',cloud(120,60,1)+cloud(440,60,.9))+rect(0,256,W,104,'#e0704a')+[282,312,342].map(function(y){return rect(0,y,W,4,'#fff')}).join('')},
 bus:function(){return rect(0,0,W,H,'#ffd76a')+[20,176,332,488].map(function(x){return rect(x,40,132,120,'#fff',14)+rect(x+8,48,116,104,'#a9e2fa',8)+path('M'+(x+8)+' 152v-30q30 -24 60 -6t56 -4v40Z','#8bcf64')}).join('')+rect(0,18,W,8,'#e8604a')+rect(0,270,W,90,'#8a94a4')+[100,330,560].map(function(x){return rect(x-4,26,8,244,'#e8604a')}).join('')},
 museum:function(){return room('#efe6d4','#b9a07a',[60,260,460].map(function(x){return rect(x,40,130,96,'#a9692f',4)+rect(x+9,49,112,78,'#cfe3c8')}).join('')+circ(105,88,16,'#e8604a')+path('M272 126L310 76L336 104L352 88L380 126Z','#5fa0c8')+circ(525,88,20,'#ffcf3c'))},
 palace:function(){return out('#bfe8fa','#d9cfae','#cfc096',cloud(80,50,.8)+cloud(500,50,.8))+rect(130,170,380,90,'#c0392b')+path('M96 172Q320 90 544 172L560 160Q500 146 460 112H180Q140 146 80 160Z','#f0a92e')+[160,226,292,358,424,470].map(function(x){return rect(x,176,12,84,'#e8604a')}).join('')+rect(296,204,48,56,'#7a241a')+rect(100,256,440,10,'#f4f1ea')},
 village:function(){return out('#c9ecfb','#b5dc7d','#97cc62',path('M300 250L460 100L620 250Z','#8fb07a')+cloud(120,60,.9))+house(60,264,110,70,'#f6e0bd','#8a6a4a')+house(200,258,96,60,'#f1d2a8','#7a5a3e')+house(480,262,110,72,'#f6e0bd','#8a6a4a')},
 grass:function(){return out('#a9e2fa','#a9d868','#8cc94c',cloud(100,60,1.1)+cloud(420,70,1.2)+sunny(570,50,26))},
 mountains2:function(){return rect(0,0,W,H,'#d5ecf5')+path('M-20 270L150 40L320 270Z','#6f9a6a')+path('M250 270L440 24L660 270Z','#5c8a5e')+path('M0 262Q320 240 640 262V360H0Z','#a9cf7a')},
 fairy:function(){return rect(0,0,W,H,'#ffd9ec')+cloud(80,80,1.2)+cloud(420,60,1.1)+path('M40 260A280 250 0 0 1 600 260','none','#ff9a8a',14)+path('M54 260A266 236 0 0 1 586 260','none','#ffd86a',14)+path('M68 260A252 222 0 0 1 572 260','none','#8fd87a',14)+path('M82 260A238 208 0 0 1 558 260','none','#7fc0f0',14)+cloud(20,260,1.7)+cloud(500,264,1.7)+oval(320,330,330,50,'#fff')}
};

/* ---------- 排版 ---------- */
function parse(t){if(t.charAt(0)==='#')return{n:1,id:t,base:t.replace(/!$/,''),face:'h',pose:'d',who:false};t=t.replace(/^([\w-]+)((?::\w)?(?:\.\w)?)(['!]+)(.*)$/,'$1$3$2$4');var m=/^(?:(\d+)\*)?(\^)?([^:.=(]+)(?::(\w))?(?:\.(\w))?(?:=([^(]+))?(?:\((.*)\))?$/.exec(t);if(!m)throw Error('bad token '+t);
 var x={n:+(m[1]||1),up:!!m[2],id:m[3],face:m[4]||'h',pose:m[5]||'d',held:m[6],say:m[7]?m[7].split(','):null};x.base=x.id.replace(/[%!']+$/,'');x.who=t.charAt(0)!=='#'&&!!P[x.base.split('+')[0]];return x}
function bubble(x,y,items,dark){var s=items.length>2?42:items.length>1?50:60,w=items.reduce(function(a,i){return a+(i.charAt(0)==='#'?Math.max(s,(i.length-1)*s*.27+s*.3):s)+6},14),h=s+18,o='';
 if(x+w/2>W-6)x=W-6-w/2;if(x-w/2<6)x=6+w/2;if(y-h<4)y=h+4;
 o+=path('M'+n(x-12)+' '+n(y-4)+'l4 18l14 -18Z','#fff')+rect(x-w/2,y-h,w,h,'#fff',18);var cx=x-w/2+10;items.forEach(function(i){var ww=i.charAt(0)==='#'?Math.max(s,(i.length-1)*s*.27+s*.3):s;
  if(i.charAt(0)==='#')o+=T(i.slice(1).replace(/_/g,' '),n(cx+ww/2),n(y-h/2+s*.18),n(s*.5));else o+=item(i,cx+(ww-s)/2,y-h+9,s);cx+=ww+6});return o}
function rows(x){var r=x.n>8?3:2,c=Math.ceil(x.n/r),z=c>3?66:74,o='',i;for(i=0;i<x.n;i++)o+=item(x.id,(i%c)*z,Math.floor(i/c)*z,z-6);return{x:x,w:c*z,h:r*z,g:o}}
function render(str,bgDefault){var toks=str.trim().split(/\s+/),bg=bgDefault||'plain',o='',sky=[],gr=[];
 toks.forEach(function(t){if(!t)return;if(t.charAt(0)==='@'){bg=t.slice(1);return}var x=parse(t);(x.up?sky:gr).push(x)});
 if(!B[bg]){Scene.missing['@'+bg]=1;bg='plain'}
 o+=B[bg]();
 var units=[];gr.forEach(function(x){if(x.n>5&&!x.who){units.push(rows(x));return}for(var i=0;i<x.n;i++){var u={x:x};
  if(x.who){var p=person(x.base,x.face,x.pose,x.held);u.svg=p.svg;u.h=p.h;u.w=p.w+(x.pose==='g'||x.pose==='u'||x.pose==='j'||x.pose==='r'?22:0)+(x.held?26:0);u.a=p.a;if(x.pose==='z'&&!p.a){u.w=p.h+10;u.h=112}if(/!/.test(x.id)){u.k=1.25;u.w*=1.25;u.h*=1.25}if(/'/.test(x.id)){u.k=.6;u.w*=.6;u.h*=.6}}
  else{var big=/!/.test(x.id)||/[\/>_]/.test(x.id)&&x.id.charAt(0)!=='#',sm=/'/.test(x.id);u.s=(big?170:sm?52:104)*(x.n>6?.5:x.n>3?.62:x.n>1?.8:1);u.w=u.s+8;u.h=u.s;if(x.id.charAt(0)==='#')u.w=Math.max(u.w,(tw(x.base)-1)*u.s*.27+u.s*.3)}
  units.push(u)}});
 var gap=10,tot=units.reduce(function(a,u){return a+u.w+gap},-gap),k=Math.min(1.5,(W-40)/Math.max(tot,1));
 var maxh=units.reduce(function(a,u){return Math.max(a,u.h+(u.x.say?58:0))},1);k=Math.min(k,318/maxh);
 if(sky.length&&units.some(function(u){return u.x.who}))k=Math.min(k,(sky.some(function(x){return/!/.test(x.id)})?212:248)/maxh);
 var cx=(W-tot*k)/2,base0=338,late='';
 units.forEach(function(u){var base=u.a?H:base0;var x=cx+u.w*k/2,s;if(u.x.who){var kk=k*(u.k||1);
   s=u.x.pose==='z'&&!u.a?'<g transform="translate('+n(cx+4)+' '+n(base-50*kk)+') scale('+n(kk*100)/100+') rotate(-90) translate(0 '+n(u.h?u.w/(u.k||1)-14:0)+')">'+u.svg+'</g>'+item('zzz',x+u.w*k*.1,base-120*k,40):'<g transform="translate('+n(x)+' '+(u.x.pose==='j'&&!u.a?base-24:base)+') scale('+n(kk*100)/100+')">'+(u.x.pose==='b'&&!u.a?'<g transform="rotate(18)">'+u.svg+'</g>':u.svg)+'</g>';
   if(u.a&&u.x.pose==='z')late+=item('zzz',x+22*kk,base-u.h*kk-6,40*Math.min(1,kk));if(u.x.pose!=='z'&&!u.a)o+=oval(x,base,n(50*kk),n(11*kk),'url(#shade)');
   if(u.x.say)late+=bubble(x+34*kk,base-u.h*k+2,u.x.say)}
  else if(u.g)s='<g transform="translate('+n(cx)+' '+n(base-u.h*k)+') scale('+n(k*100)/100+')">'+u.g+'</g>';
  else{if(u.x.id.charAt(0)!=='#')o+=oval(x,base-1,n(u.s*k*.46),n(u.s*k*.075),'url(#shade)');s=item(u.x.id,x-u.s*k/2,base-u.s*k+u.s*k*.04,u.s*k)}
  o+=s;cx+=(u.w+gap)*k});
 var ns=sky.reduce(function(a,x){return a+x.n},0),si=0;sky.forEach(function(x){for(var i=0;i<x.n;i++){var s=(/!/.test(x.id)?120:/'/.test(x.id)?44:78)*(ns>5?.7:1);o+=item(x.id,W*(si+1)/(ns+1)-s/2,14+(si%2)*18,s);si++}});
 return{svg:'<svg class="scene" viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+defs()+o+late+'</svg>',bg:bg}}
return{render:render,key:key,anime:false,item:function(name){var o=item(name,2,2,96);return'<svg class="pic" viewBox="0 0 100 100" aria-hidden="true">'+defs()+o+'</svg>'},img:'img/',people:P,draw:D,bgs:B,missing:{},used:{},parse:parse}
})();
