// 按设备突出合适的下载按钮；微信、QQ 里提示换浏览器打开
(function(){
var ua=navigator.userAgent,tip=document.getElementById('tip'),wx=document.getElementById('wx');
var ios=/iPhone|iPad|iPod/.test(ua),inApp=/MicroMessenger|\bQQ\//.test(ua);
var me=/Android/.test(ua)?'.apk':/Windows/.test(ua)?'.exe':'';
if(me)document.querySelector('.btn'+me).classList.add('me');
if(ios)tip.textContent='你用的是苹果设备，不能安装。请用安卓手机、安卓电视或 Windows 电脑打开这个网站。';
wx.querySelector('button').onclick=function(){wx.hidden=true};
[].forEach.call(document.querySelectorAll('[data-dl]'),function(a){a.addEventListener('click',function(e){
 if(inApp){e.preventDefault();wx.hidden=false;return}
 tip.textContent='已经开始下载。下载完后点开文件，按下面的步骤安装。';
})});
})();
