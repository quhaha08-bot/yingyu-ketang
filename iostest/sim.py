import json,subprocess,sys,time,urllib.request,base64,os,shutil,threading,http.server,functools
DEV=sys.argv[1];os.makedirs('shots',exist_ok=True)
# 测试副本：账号服务器留空，用 4 位密码
shutil.copytree('site','t');ix=json.load(open('t/ios/index.json'));b=b'window.KT_SERVER={};';open('t/ios/packs/test.bin','wb').write(b)
ix['packs'].append(['test.bin',len(b)]);ix['core'].append(len(ix['packs'])-1);ix['files']['config.js']=[len(ix['packs'])-1,0,len(b)];json.dump(ix,open('t/ios/index.json','w'))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def do_GET(s):
        r=s.headers.get('Range')
        if r and '/packs/' in s.path:
            a,z=r[6:].split('-');d=open('t'+s.path,'rb').read();n=len(d);d=d[int(a):int(z)+1];s.send_response(206);s.send_header('Content-Range',f'bytes {a}-{z}/{n}');s.send_header('Content-Length',str(len(d)));s.end_headers();s.wfile.write(d)
        else:super().do_GET()
threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1',8123),functools.partial(H,directory='t')).serve_forever,daemon=True).start()
sh=lambda *a:subprocess.run(a,capture_output=True,text=True)
L=json.loads(sh('xcrun','simctl','list','devices','available','-j').stdout)['devices'];rt=sorted(k for k in L if 'iOS' in k and any(d['name']==DEV for d in L[k]))[-1];ud=[d for d in L[rt] if d['name']==DEV][0]['udid'];ver=rt.split('iOS-')[1].replace('-','.')
print(DEV,ver,ud,flush=True);sh('xcrun','simctl','boot',ud);print(sh('xcrun','simctl','bootstatus',ud,'-b').stdout[-200:],flush=True)
def cam(n):
    sh('xcrun','simctl','io',ud,'screenshot','--type=jpeg',f'shots/{n}.jpg');sh('sips','-Z','620','-s','formatOptions','45',f'shots/{n}.jpg','--out','/tmp/s.jpg')
    print('IMG',n,base64.b64encode(open('/tmp/s.jpg','rb').read()).decode(),flush=True)
sh('xcrun','simctl','openurl',ud,'http://localhost:8123/ios/');time.sleep(25);cam('0-guide')
sh('sudo','safaridriver','--enable');d=subprocess.Popen(['safaridriver','-p','4455']);time.sleep(3);B='http://localhost:4455'
def rq(m,p,b=None,to=120):
    r=urllib.request.Request(B+p,method=m,data=None if b is None else json.dumps(b).encode(),headers={'Content-Type':'application/json'})
    try:return json.load(urllib.request.urlopen(r,timeout=to))['value']
    except urllib.error.HTTPError as e:raise Exception(e.read().decode()[:500])
bad=0
def t(n,ok,m=''):
    global bad;bad+=not ok;print('ok  ' if ok else 'FAIL',n,m,flush=True)
s=None
for k in range(3):
    try:s='/session/'+rq('POST','/session',{'capabilities':{'alwaysMatch':{'browserName':'safari','platformName':'iOS','safari:useSimulator':True,'safari:deviceUDID':ud}}},300)['sessionId'];break
    except Exception as e:print('session',e,flush=True);time.sleep(10)
js=lambda x:rq('POST',s+'/execute/sync',{'script':x,'args':[]})
ay=lambda x:rq('POST',s+'/execute/async',{'script':'var ok=arguments[0];(async function(){'+x+'})().then(ok,function(e){ok("ERR "+e)})','args':[]})
def click(q):
    if not until('document.querySelector('+json.dumps(q)+')',8):print('找不到',q,flush=True);cam('x')
    js('var e=document.querySelector('+json.dumps(q)+');e&&e.scrollIntoView({block:"nearest",inline:"center"})')
    e=rq('POST',s+'/element',{'using':'css selector','value':q})
    if MODE==0:return rq('POST',s+'/element/'+list(e.values())[0]+'/click',{})
    rq('POST',s+'/actions',{'actions':[{'type':'pointer','id':'f','parameters':{'pointerType':'touch'},'actions':[{'type':'pointerMove','duration':0,'x':0,'y':0,'origin':e},{'type':'pointerDown','button':0},{'type':'pause','duration':60},{'type':'pointerUp','button':0},{'type':'pause','duration':60}]}]})
    # 模拟器只给触摸、不给点击：先真的触摸一下（用来打开声音），再由页面补一次点击
    # 触摸动作收尾后点击才会到。等一下，真的没到才由页面补一次
    if MODE==2:
        rq('DELETE',s+'/actions')
        for _ in range(30):
            if js('return window.CK||0'):js('window.CK=0');return
            time.sleep(.25)
        print('补点',q,flush=True);js('var e=document.querySelector('+json.dumps(q)+');e&&e.click();window.CK=0')
MODE=0
def until(x,n=40):
    for _ in range(n*2):
        if js('return !!('+x+')'):return True
        time.sleep(.5)
    return False
rq('POST',s+'/timeouts',{'script':110000});
open('t/plain.html','w').write('<meta name=viewport content="width=device-width"><button id=a style="font-size:40px">a</button><script>TE=[];["touchstart","touchend","click"].forEach(function(e){addEventListener(e,function(){TE.push(e+Math.round(performance.now()))},true)})</script>')
rq('POST',s+'/url',{'url':'http://localhost:8123/plain.html'});good=[]
for MODE in(0,1):
    try:
        for k in range(3):click('#a');time.sleep(1.5)
        q=js('return TE.splice(0)');print('对照',MODE,q,flush=True)
        if sum('click' in x for x in q)>=3:good.append(MODE)
    except Exception as e:print('对照',MODE,e,flush=True)
MODE=good[0] if good else 2;print('点法',MODE,flush=True)
rq('POST',s+'/url',{'url':'http://localhost:8123/ios/?web=1'})
t('打开',until("document.querySelector('.pad')",60),js('return navigator.userAgent+" 声音设置:"+(navigator.audioSession&&navigator.audioSession.type)'));cam('1-pin')
js("window.ER=[];addEventListener('error',function(e){ER.push(String(e.message))});window.PL=[];var o=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){var t=this;(window.PP=window.PP||[]).push([t,(t.src||'').slice(-22)]);t.addEventListener('ended',function(){PL.push(Math.round(t.duration*100)/100)},{once:true});var p=o.call(t);if(p)p.catch(function(e){PL.push(e.name+' '+(t.src||'').slice(-22))});return p}")
st=lambda:js("var m=document.querySelector('#msg');return m?m.textContent.slice(0,6)+document.querySelectorAll('#dots .f').length:'进去了'")
js("window.CK=0;addEventListener('click',function(){CK++},true);window.TE=[];['touchstart','touchend','click'].forEach(function(e){addEventListener(e,function(x){TE.push(e[0]+e.slice(-1)+Math.round(performance.now())%100000)},true)})")
for k in range(24):
    if js("return !!document.querySelector('.home,.uh')"):break
    n=js("return document.querySelectorAll('#dots .f').length");click(f'.pad [data-k="{n+1}"]');time.sleep(.5)
print('输密码点了',k,'下',js('return TE.splice(0).join()')[:300],flush=True)
t('首页',until("document.querySelector('.home,.uh')"));time.sleep(2);cam('2-home')
import traceback
def part(n,f):
    try:f()
    except Exception as e:t(n,False,traceback.format_exc()[-300:].replace('\n',' '))
def p0():
    click('#d2');time.sleep(1);click('[data-b="3a"]');time.sleep(1);click('.unit');time.sleep(1);js('PL.length=0');click('#face');until('PL.filter(function(x){return x>.2}).length>=2',15);p=js('return PL');t('点卡片放出英文和中文',len([x for x in p if isinstance(x,(int,float)) and x>.2])>=2,p);cam('3-word');click('[data-t="t"]');time.sleep(5);cam("3-talk")
def p2():
    for _ in range(8):
        if js("return !!document.querySelector('.home,.uh')"):break
        js('appBack()');time.sleep(.5)
    click('#d3');time.sleep(1);click('.songs button');time.sleep(1);js('PL.length=0;PP.length=0');click('#sg');time.sleep(8);cam('4-song');print('播放记录',js('return JSON.stringify([PL.slice(-6),PP.slice(-3).map(function(x){return [x[1],x[0].paused,x[0].currentTime,x[0].readyState,x[0].error&&x[0].error.code]})])'),flush=True);t('儿歌在放',js("return document.querySelector('.ka i.y')!==null"));js('appBack();appBack()');time.sleep(1)
def p3():
    for _ in range(8):
        if js("return !!document.querySelector('.home,.uh')"):break
        js('appBack()');time.sleep(.5)
    click('#d5');time.sleep(5);cam('5-play');t('小游戏打开',js("var w=document.querySelector('.gf').contentWindow;return !!w.scene||w.eval('scene.id')==='hub'"));
    q=js("var w=document.querySelector('.gf').contentWindow;return w.eval('AC&&AC.state')+' '+w.eval('Math.round(1/dtA*1)||0')") if False else js("return document.querySelector('.gf').contentWindow.eval('String(AC&&AC.state)')");print('小游戏声音状态',q)
    v=js("var w=document.querySelector('.gf').contentWindow;return [innerWidth,innerHeight]")
    def tapxy(x,y):
        rq('POST',s+'/actions',{'actions':[{'type':'pointer','id':'f','parameters':{'pointerType':'touch'},'actions':[{'type':'pointerMove','duration':0,'x':int(x),'y':int(y)},{'type':'pointerDown','button':0},{'type':'pause','duration':60},{'type':'pointerUp','button':0},{'type':'pause','duration':60}]}]});rq('DELETE',s+'/actions');time.sleep(4)
    G=lambda x:js("return document.querySelector('.gf').contentWindow.eval("+json.dumps(x)+")")
    G("window.GE=[];['touchstart','touchend','click'].forEach(function(e){addEventListener(e,function(x){GE.push(e+' '+x.isTrusted+' '+(AC?AC.state:'无')+' '+(navigator.userActivation?navigator.userActivation.isActive:'?'))},true)});1")
    for k in range(5):
        tapxy(v[0]/2,v[1]*.9)
        for _ in range(20):
            if G("String(AC&&AC.state)")=='running':break
            time.sleep(.5)
        print('点小游戏',k+1,G("(AC?AC.state+' '+AC.currentTime:'没有')+' '+GE.splice(0).join(' | ')"),flush=True)
        if G("String(AC&&AC.state)")=='running':break
    c0=G("AC?AC.currentTime:0");time.sleep(2);c1=G("AC?AC.currentTime:0");t('小游戏点一下后有声音',c1>c0,[c0,c1])
    js('document.querySelector(".gf").contentWindow.eval(\'start("momo")\')');time.sleep(3);cam('6-momo')
    js("appBack();appBack()");time.sleep(1);js('for(var i=0;i<5;i++)if(!document.querySelector(".home,.uh"))appBack()');time.sleep(2);js('if(!document.querySelector(".home,.uh"))appBack()');time.sleep(1)
part('第 3 段',p3)
def p4():
    for _ in range(8):
        if js("return !!document.querySelector('.home,.uh')"):break
        js('appBack()');time.sleep(.5)
    click('#d6');time.sleep(1);click('[data-b="3a"]');time.sleep(1);click('.unit');time.sleep(2);cam('7-hw')
def p1():
    n=ay("for(var i=0;i<250;i++){var c=await caches.open('ktpacks'),x=await(await(await caches.open('ktstate')).match('now')).json(),n=(await c.keys()).length;if(n===x.packs.length)return n;await new Promise(r=>setTimeout(r,400))}return 'no '+n");t('全部下载好',isinstance(n,int),n)
    # 放一个真的按钮，点了才开始，和孩子点“开始读”一样
    js("""window.RR=null;var k=document.createElement('button');k.id='tt';k.textContent='识别';k.style.cssText='position:fixed;left:30%;top:40%;width:40%;height:90px;z-index:99';document.body.appendChild(k);
     k.onclick=async function(){try{k.textContent='1';var A=new AudioContext();await A.resume();k.textContent='2';var a=CONTENT.books.flatMap(b=>b.units.flatMap(u=>u.words)).find(w=>w.en==='apple').a,b=await A.decodeAudioData(await(await fetch('audio/'+a+'.ogg')).arrayBuffer()),d=A.createMediaStreamDestination();k.textContent='3';
     MediaDevices.prototype.getUserMedia=async function(){var s=A.createBufferSource();s.buffer=b;s.connect(d);s.start(A.currentTime+.7);return d.stream};
     Mic.warm(function(y){k.textContent='4';if(!y){RR='引擎没起来';return}var t=performance.now();Mic.listen({words:['apple'],max:9000},function(x){RR=JSON.stringify({heard:x.heard,match:x.match,text:x.text,error:x.error,ms:Math.round(performance.now()-t),ac:A.state})})})}catch(e){RR='ERR '+e}}""")
    click('#tt');until('RR',90);r=js("var x=RR||'没有结果，停在 '+document.querySelector('#tt').textContent;document.querySelector('#tt').remove();return x");t('识别 apple（用录音当麦克风）','"match":true' in str(r),r)
t('没有报错（中途）',not js('return ER'),js('return ER'))
def p9():
    # 对照：什么都不带的网页，点一下以后 Web Audio 的时钟走不走
    open('t/wa.html','w').write('<meta name=viewport content="width=device-width"><button id=a style="font-size:40px;margin:80px">a</button><script>L="没点";addEventListener("click",function(){CK=1;var A=new AudioContext(),o=A.createOscillator();o.connect(A.destination);o.start();A.resume();var t=0,p=A.createScriptProcessor(2048,1,1),n=0;o.connect(p);p.connect(A.destination);p.onaudioprocess=function(){n++};setInterval(function(){L=A.state+" 时钟 "+A.currentTime.toFixed(2)+" 处理 "+n+" 次"},200)})</script>')
    rq('POST',s+'/url',{'url':'http://localhost:8123/wa.html'});click('#a');time.sleep(4);print('对照：普通网页的 Web Audio',js('return L'),flush=True)
rq('DELETE',s);d.terminate();print('有问题' if bad else '全部通过',bad);sys.exit(bad>0)
