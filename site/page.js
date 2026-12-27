// 按设备突出合适的下载按钮；微信、QQ 里提示换浏览器打开
(function(){
var ua=navigator.userAgent,tip=document.getElementById('tip'),wx=document.getElementById('wx');
var ios=/iPhone|iPad|iPod/.test(ua)||/Macintosh/.test(ua)&&navigator.maxTouchPoints>1,inApp=/MicroMessenger|\bQQ\//.test(ua);
var me=/Android/.test(ua)?'.apk':/Windows/.test(ua)?'.exe':ios?'.ios':'';
if(me)document.querySelector('.btn'+me).classList.add('me');
if(ios)tip.textContent='你用的是苹果设备，请点“安装苹果版”，按说明添加到主屏幕。';
wx.querySelector('button').onclick=function(){wx.hidden=true};
[].forEach.call(document.querySelectorAll('[data-dl]'),function(a){a.addEventListener('click',function(e){
 if(inApp){e.preventDefault();wx.hidden=false;return}
 tip.textContent='已经开始下载。下载完后点开文件，按下面的步骤安装。';
})});
})();
