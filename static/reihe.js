/* Formate in den Ideen ein- und ausklappen und ziehen (29.12.2026).
   Reihenfolge: Griff neben der Nummer ziehen oder mit den Pfeiltasten verschieben; gilt für alle (api/plan, Art „reihe“ → data/social/reihenfolge.json).
   Eingeklappt merkt sich nur der eigene Browser. „Installationen & Aktionen“ bleibt immer am Ende, „Eingereichte Ideen“ oben. */
window.REIHE=(function(){
  var DAT=[], OFF=null, FLUG=false, UHR=null, Z=null, KEY='edeka-formate-zu', API='https://edeka-ideen.vercel.app/api/plan', URL='data/social/reihenfolge.json', ZU={};
  try{ZU=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function box(){return document.getElementById('spthemen')}
  function css(){if(document.getElementById('re-css'))return;var s=document.createElement('style');s.id='re-css';s.textContent=
    '#spthemen .ft-griff{flex:none;align-self:center;display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;margin:-8px -8px -8px -12px;border:0;background:none;border-radius:12px;cursor:grab;touch-action:none;color:#6E6A60}#spthemen .ft-griff:hover{background:#E1DED6;color:#16150F}#spthemen .ft-griff svg{fill:currentColor;pointer-events:none}'
    +'#spthemen .ft-auf{flex:none;align-self:center;display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;margin:-8px 0;border:0;border-radius:50%;background:#E1DED6;color:#16150F;cursor:pointer}#spthemen .ft-tx>:not(.ft-weg)+.ft-auf{margin-left:auto}#spthemen .ft-auf svg{fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;transform:rotate(180deg);transition:transform .15s}#spthemen .zu .ft-auf svg{transform:none}#spthemen .ft-tx h4{cursor:pointer}'
    +'#spthemen .ft-n{display:none;font-size:14px;font-weight:500;color:#5B574D;align-self:center}#spthemen .zu .ft-n,#spthemen.zieht .ft-n{display:inline}#spthemen .zu>:not(.ft-tx),#spthemen.zieht>.ft-row>:not(.ft-tx),#spthemen .zu .ft-tx p,#spthemen.zieht .ft-tx p,#spthemen .zu .ft-weg,#spthemen.zieht .ft-weg,#spthemen.zieht .ft-gel{display:none!important}#spthemen .zu .ft-auf{margin-left:auto}#spfmt #spthemen .ft-row.zu,#spfmt #spthemen.zieht .ft-row{padding:14px 0}'
    +'#spthemen.zieht{user-select:none;-webkit-user-select:none}#spthemen.zieht .ft-auf{visibility:hidden}#spthemen .ft-row.greift{background:#fff;border-radius:14px;box-shadow:0 10px 28px rgba(22,21,15,.18);border-top-color:transparent;position:relative;z-index:2}body.re-zieht,body.re-zieht *{cursor:grabbing!important}'
    +'#spreihe{margin:0 0 14px}#spreihe button{border:0;background:none;color:#2A60FF;font:600 14px/1.2 "Inter Tight",Inter,sans-serif;min-height:44px;padding:0;cursor:pointer}#spreihe button:hover{text-decoration:underline}#spreihe .nur{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}:is(#spthemen,#spreihe) :is(.ft-griff,.ft-auf,button):focus-visible{outline:3px solid #2A60FF;outline-offset:2px}'
    +'@media(max-width:640px){#spthemen .ft-tx h4{flex:1 1 60%}}@media(prefers-reduced-motion:reduce){#spthemen .ft-auf svg{transition:none}}';document.head.appendChild(s)}
  function griff(t){if(!window.TEAM)return '';css();return '<button type="button" class="ft-griff" data-griff="1" title="Ziehen, um das Format zu verschieben" aria-label="'+esc(t.titel)+' verschieben: ziehen oder Pfeiltasten hoch und runter"><svg width="12" height="20" viewBox="0 0 12 20" aria-hidden="true"><circle cx="2.5" cy="3" r="2"/><circle cx="9.5" cy="3" r="2"/><circle cx="2.5" cy="10" r="2"/><circle cx="9.5" cy="10" r="2"/><circle cx="2.5" cy="17" r="2"/><circle cx="9.5" cy="17" r="2"/></svg></button>'}
  function pfeil(t){css();return '<button type="button" class="ft-auf" data-auf="1" aria-expanded="'+!ZU[t.id]+'" aria-label="'+esc(t.titel)+' ein- oder ausklappen"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>'}
  function zeilen(){return [].slice.call(box().querySelectorAll(':scope>.ft-row'))}
  function merk(){try{localStorage.setItem(KEY,JSON.stringify(ZU))}catch(e){}leiste()}
  function klapp(r,zu){var id=r.getAttribute('data-fid');if(zu)ZU[id]=1;else delete ZU[id];r.classList.toggle('zu',zu);r.querySelector('.ft-auf').setAttribute('aria-expanded',!zu);if(zu)r.querySelectorAll('video').forEach(function(v){v.pause()})}
  function leiste(){var e=document.getElementById('spreihe');if(!e||!box())return;css();var R=zeilen(),alle=R.length&&R.every(function(r){return r.classList.contains('zu')||r.style.display==='none'});
    if(!e.firstChild)e.innerHTML='<button type="button" data-reall="1"></button><span class="nur" role="status"></span>';e.firstChild.textContent=alle?'Alle Formate ausklappen':'Alle Formate einklappen'}
  document.addEventListener('click',function(ev){
    var t=ev.target.closest&&ev.target.closest('#spthemen [data-auf],#spthemen .ft-tx h4,[data-reall]');if(!t||Z)return;
    if(t.hasAttribute('data-reall')){var zu=/einklappen/.test(t.textContent);zeilen().forEach(function(r){klapp(r,zu)});merk();return}
    var r=t.closest('.ft-row');klapp(r,!r.classList.contains('zu'));merk();
  });
  /* Verschieben */
  function frei(r){return !!r&&!!r.querySelector('[data-griff]')}
  function sichtbar(){return zeilen().filter(function(r){return frei(r)&&r.style.display!=='none'})}
  function nummern(){var n=0;zeilen().forEach(function(r){if(r.style.display!=='none'&&!r.hasAttribute('data-neu')){n++;r.querySelector('.ft-nr').textContent=String(n).padStart(2,'0')}})}
  function stand(){return zeilen().filter(frei).map(function(r){return r.getAttribute('data-fid')})}
  function sagen(r){var s=document.querySelector('#spreihe .nur'),S=sichtbar();if(s)s.textContent=r.querySelector('h4').textContent+': Platz '+(S.indexOf(r)+1)+' von '+S.length}
  function auf(ev,g){
    var r=g.closest('.ft-row');Z={r:r,vor:stand(),y:ev.clientY,pid:ev.pointerId,x:r.nextSibling,bew:false};
  }
  function los0(){Z.bew=true;var r=Z.r;box().classList.add('zieht');document.body.classList.add('re-zieht');r.classList.add('greift');
    window.scrollBy(0,r.getBoundingClientRect().top+r.offsetHeight/2-Z.y);tick()}
  function ordne(){var y=Z.y,r=Z.r,S=sichtbar(),i=S.indexOf(r),v=S[i-1],n=S[i+1],b;
    if(v){b=v.getBoundingClientRect();if(y<b.top+b.height/2){box().insertBefore(r,v);nummern();return true}}
    if(n){b=n.getBoundingClientRect();if(y>b.top+b.height/2){box().insertBefore(r,n.nextSibling);nummern();return true}}
    return false}
  function tick(){if(!Z||!Z.bew)return;var h=window.innerHeight,d=Z.y<130?-(130-Z.y)/4:Z.y>h-90?(Z.y-h+90)/4:0;if(d)window.scrollBy(0,d);for(var k=0;k<40&&ordne();k++);requestAnimationFrame(tick)}
  function ab(ok){
    if(!Z)return;var z=Z,r=z.r;Z=null;if(!z.bew)return;
    box().classList.remove('zieht');document.body.classList.remove('re-zieht');r.classList.remove('greift');
    if(!ok){window.SPX.zeilen();return}
    window.scrollBy(0,r.getBoundingClientRect().top-140);sagen(r);var n=stand();if(n.join()!==z.vor.join())setze(n);
  }
  document.addEventListener('pointerdown',function(ev){var g=ev.target.closest&&ev.target.closest('[data-griff]');if(!g||ev.button||Z)return;ev.preventDefault();g.focus({preventScroll:true});auf(ev,g)});
  document.addEventListener('pointermove',function(ev){if(!Z||ev.pointerId!==Z.pid)return;var d=Math.abs(ev.clientY-Z.y);if(!Z.bew){if(d<4)return;Z.y=ev.clientY;los0();return}Z.y=ev.clientY});
  document.addEventListener('pointerup',function(ev){if(Z&&ev.pointerId===Z.pid)ab(true)});
  document.addEventListener('pointercancel',function(ev){if(Z&&ev.pointerId===Z.pid)ab(false)});
  document.addEventListener('keydown',function(ev){
    if(Z){if(ev.key==='Escape')ab(false);return}
    var g=ev.target.closest&&ev.target.closest('[data-griff]');if(!g||(ev.key!=='ArrowUp'&&ev.key!=='ArrowDown'))return;ev.preventDefault();
    var r=g.closest('.ft-row'),S=sichtbar(),i=S.indexOf(r),o=S[i+(ev.key==='ArrowUp'?-1:1)];if(!o)return;
    box().insertBefore(r,ev.key==='ArrowUp'?o:o.nextSibling);nummern();g.focus({preventScroll:true});window.scrollBy(0,r.getBoundingClientRect().top-140);sagen(r);setze(stand());
  });
  /* Speichern für alle: kurz warten, ob noch mehr verschoben wird, dann immer nur ein Auftrag zur Zeit */
  function setze(ids){OFF=ids;clearTimeout(UHR);if(!FLUG)UHR=setTimeout(senden,1500)}
  function senden(){var a=OFF;UHR=null;FLUG=true;window.EDSEND(API,{art:'reihe',ids:a}).then(function(r){if(r.status!==202)throw 0;warte(a,36)}).catch(fehl)}
  function fehl(){FLUG=false;OFF=null;window.SPX.zeilen();window.SPX.sag('Die Reihenfolge wurde nicht gespeichert, die alte bleibt. Bitte noch einmal verschieben.')}
  function hol(){return fetch(URL+'?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json()})}
  function warte(a,n){setTimeout(function(){hol().then(function(j){if((j.formate||[]).join()!==a.join())throw 0;DAT=j.formate;FLUG=false;if(OFF.join()===a.join()){OFF=null;window.SPX.sag('Reihenfolge für alle gespeichert.')}else senden()}).catch(function(){if(n>1)warte(a,n-1);else fehl()})},8000)}
  window.addEventListener('beforeunload',function(ev){if(OFF){ev.preventDefault();ev.returnValue=''}});
  function neu(){if(document.hidden||Z)return;hol().then(function(j){var f=j.formate||[];if(f.join()===DAT.join())return;DAT=f;if(!OFF&&window.SPX&&window.SPX.bereit()&&box())window.SPX.zeilen()}).catch(function(){})}
  neu();setInterval(neu,45000);
  return {ids:function(){return OFF||DAT},zu:function(id){return !!ZU[id]},zieht:function(){return !!Z},griff:griff,pfeil:pfeil,leiste:leiste};
})();
