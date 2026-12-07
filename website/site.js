/* Porashona website — language, device detection, live timer, latest release */
(function(){
var REPO='NakibBracu/porashona';
var DL='https://github.com/'+REPO+'/releases/latest/download/';
var FILES={win:'Porashona-Windows-Setup.exe',macArm:'Porashona-Mac-AppleSilicon.zip',macIntel:'Porashona-Mac-Intel.zip',
  deb:'Porashona-Linux.deb',appimage:'Porashona-Linux.AppImage',apk:'Porashona-Android.apk',sums:'SHA256SUMS.txt'};
var root=document.documentElement;
function lang(){return root.getAttribute('data-l')==='bn'?'bn':'en'}
var BN='০১২৩৪৫৬৭৮৯';
function n(x){x=String(x);return lang()==='bn'?x.replace(/\d/g,function(d){return BN[d]}):x}

/* language toggle */
document.querySelectorAll('[data-lang-toggle]').forEach(function(b){
  b.addEventListener('click',function(){
    var l=lang()==='bn'?'en':'bn';root.setAttribute('data-l',l);root.lang=l;
    try{localStorage.setItem('pl',l)}catch(e){}
    document.dispatchEvent(new Event('langchange'));
  });
});

/* fill download links */
document.querySelectorAll('[data-file]').forEach(function(a){a.href=DL+FILES[a.getAttribute('data-file')]});

/* device detection */
function detect(cb){
  var ua=navigator.userAgent||'',p=(navigator.userAgentData&&navigator.userAgentData.platform)||navigator.platform||'';
  if(/android/i.test(ua))return cb('android');
  if(/iphone|ipad|ipod/i.test(ua)||(/mac/i.test(p)&&navigator.maxTouchPoints>1))return cb('ios');
  if(/win/i.test(p)||/windows/i.test(ua))return cb('win');
  if(/cros/i.test(ua))return cb('other');
  if(/linux/i.test(p)||/linux/i.test(ua))return cb('linux');
  if(/mac/i.test(p)||/macintosh/i.test(ua)){
    var uad=navigator.userAgentData;
    if(uad&&uad.getHighEntropyValues){uad.getHighEntropyValues(['architecture']).then(function(v){cb(v.architecture==='x86'?'macIntel':'macArm')}).catch(function(){cb('mac')});return}
    try{var gl=document.createElement('canvas').getContext('webgl'),ext=gl&&gl.getExtension('WEBGL_debug_renderer_info'),r=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'';
      if(/apple m\d|apple gpu/i.test(r))return cb('macArm');if(/intel|amd|radeon/i.test(r))return cb('macIntel')}catch(e){}
    return cb('mac');
  }
  cb('other');
}
var LABEL={
  win:['Download for Windows','Windows-এর জন্য ডাউনলোড'],
  macArm:['Download for Mac (Apple Silicon)','Mac-এর জন্য ডাউনলোড (Apple Silicon)'],
  macIntel:['Download for Mac (Intel)','Mac-এর জন্য ডাউনলোড (Intel)'],
  mac:['Download for Mac','Mac-এর জন্য ডাউনলোড'],
  linux:['Download for Linux (.deb)','Linux-এর জন্য ডাউনলোড (.deb)'],
  android:['Download for Android','Android-এর জন্য ডাউনলোড'],
  ios:['Open the iPhone version','iPhone ভার্সন খুলুন'],
  other:['Choose your device','আপনার ডিভাইস বেছে নিন']
};
var HREF={win:DL+FILES.win,macArm:DL+FILES.macArm,macIntel:DL+FILES.macIntel,mac:'download.html#mac',linux:DL+FILES.deb,android:DL+FILES.apk,ios:'app/',other:'download.html'};
detect(function(os){
  document.querySelectorAll('[data-auto]').forEach(function(a){
    a.href=HREF[os];
    var en=a.querySelector('.en'),bn=a.querySelector('.bn');
    if(en)en.textContent=LABEL[os][0];if(bn)bn.textContent=LABEL[os][1];
  });
  var pick=document.getElementById('pick');
  if(pick){
    var key=os==='mac'?'macArm':os;
    pick.querySelectorAll('[data-for]').forEach(function(el){el.hidden=el.getAttribute('data-for').split(' ').indexOf(key)<0});
    var row=document.getElementById(os==='macArm'||os==='macIntel'||os==='mac'?'mac':os==='ios'?'iphone':os);
    if(row)row.setAttribute('data-mine','');
  }
});

/* latest version + sizes from GitHub */
var vEls=document.querySelectorAll('[data-version]'),sEls=document.querySelectorAll('[data-size]');
if(vEls.length||sEls.length){
  fetch('https://api.github.com/repos/'+REPO+'/releases/latest').then(function(r){return r.ok?r.json():null}).then(function(j){
    if(!j)return;
    var v=(j.tag_name||'').replace(/^v/,'');
    vEls.forEach(function(e){e.setAttribute('data-v',v);e.textContent=n(v)});
    var sizes={};(j.assets||[]).forEach(function(a){sizes[a.name]=a.size});
    sEls.forEach(function(e){var s=sizes[FILES[e.getAttribute('data-size')]];if(s){e.setAttribute('data-mb',Math.max(1,Math.round(s/1048576)));e.textContent=n(e.getAttribute('data-mb'))+' MB'}});
  }).catch(function(){});
  document.addEventListener('langchange',function(){
    vEls.forEach(function(e){var v=e.getAttribute('data-v')||e.getAttribute('data-default');if(v)e.textContent=n(v)});
    sEls.forEach(function(e){var m=e.getAttribute('data-mb');if(m)e.textContent=n(m)+' MB'});
  });
}

/* copy buttons */
function toast(t){var d=document.createElement('div');d.className='toast';d.setAttribute('role','status');d.textContent=t;document.body.appendChild(d);setTimeout(function(){d.remove()},1800)}
document.querySelectorAll('[data-copy]').forEach(function(b){
  b.addEventListener('click',function(){
    var v=b.getAttribute('data-copy'),done=function(){toast(lang()==='bn'?'কপি হয়েছে':'Copied')};
    if(navigator.clipboard)navigator.clipboard.writeText(v).then(done,done);else done();
  });
});

/* email links assembled in the browser to keep the address away from spam bots */
document.querySelectorAll('[data-mail]').forEach(function(a){
  var m=a.getAttribute('data-mail').split('|').reverse().join('@');a.href='mailto:'+m;
  var t=a.querySelector('[data-mail-text]');if(t)t.textContent=m;
});

/* live Pomodoro timer in the hero */
var tm=document.getElementById('timer');
if(tm){
  var arc=tm.querySelector('.arc'),time=tm.querySelector('.time'),go=tm.querySelector('[data-t=go]'),reset=tm.querySelector('[data-t=reset]');
  var C=2*Math.PI*112,len=25*60,left=len,end=0,iv=null;
  arc.style.strokeDasharray=C;
  function pad(x){return(x<10?'0':'')+x}
  function draw(){var s=Math.max(0,Math.ceil(left));time.textContent=n(pad(Math.floor(s/60))+':'+pad(s%60));arc.style.strokeDashoffset=C*(1-s/len)}
  function label(){var en=go.querySelector('.en'),bn=go.querySelector('.bn');
    if(iv){en.textContent='Pause';bn.textContent='বিরতি'}else{en.textContent=left<len?'Resume':'Start';bn.textContent=left<len?'আবার চালু':'শুরু করুন'}}
  function tick(){left=(end-Date.now())/1000;if(left<=0){left=0;stop();try{var a=new (window.AudioContext||window.webkitAudioContext)(),o=a.createOscillator(),g=a.createGain();o.frequency.value=880;g.gain.setValueAtTime(.2,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+1.2);o.connect(g).connect(a.destination);o.start();o.stop(a.currentTime+1.2)}catch(e){}}draw()}
  function stop(){clearInterval(iv);iv=null;label()}
  go.addEventListener('click',function(){if(iv){stop();return}if(left<=0)left=len;end=Date.now()+left*1000;iv=setInterval(tick,250);tick();label()});
  reset.addEventListener('click',function(){stop();left=len;draw();label()});
  tm.querySelectorAll('[data-len]').forEach(function(b){b.addEventListener('click',function(){
    tm.querySelectorAll('[data-len]').forEach(function(x){x.setAttribute('aria-pressed',x===b)});stop();len=left=+b.getAttribute('data-len')*60;draw();label()})});
  document.addEventListener('langchange',function(){draw()});
  draw();
}
})();
/* YouTube: load the player only when the visitor presses play */
document.querySelectorAll('.yt[data-yt]').forEach(function(b){
  b.addEventListener('click',function(){
    var f=document.createElement('iframe');
    f.src='https://www.youtube-nocookie.com/embed/'+b.getAttribute('data-yt')+'?autoplay=1&rel=0&playsinline=1';
    f.title=b.getAttribute('aria-label')||'Video';
    f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;
    var w=document.createElement('div');w.className='yt';w.appendChild(f);b.replaceWith(w);
  },{once:true});
});
