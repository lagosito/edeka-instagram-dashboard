/* Favoriten (29.12.2026): ein Herz an jeder Idee und jedem Format, wie bei Instagram. Kunde und Team getrennt (k / t),
   damit klar ist, was dem Kunden gefällt. Gespeichert über api/plan (Art „herz“) → data/social/favoriten.json.
   Der Kunde sieht nur seine eigenen Herzen, das Team beide. */
window.HERZ=(function(){
  var DAT={}, ROH='', OFF={}, NR={}, API='https://edeka-ideen.vercel.app/api/plan', URL='data/social/favoriten.json';
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function ich(){return window.TEAM?'t':'k'}
  function an(id,w){return w===ich()&&id in OFF?OFF[id]:!!(DAT[id]&&DAT[id][w])}
  function wer(id){var k=an(id,'k'),t=window.TEAM&&an(id,'t');return k&&t?'Kunde + Team':k?(window.TEAM?'Kunde':'Favorit'):t?'Team':''}
  var SVG='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 20.7 4.3 13a5.2 5.2 0 0 1 0-7.4 5.2 5.2 0 0 1 7.4 0l.3.4.3-.4a5.2 5.2 0 0 1 7.4 7.4z"/></svg>';
  /* roh = ohne Stand, damit sich der erzeugte Text nicht mit jedem Herz ändert; danach malen() */
  function knopf(id,roh){css();return '<button type="button" class="hz'+(!roh&&wer(id)?' an':'')+'" data-herz="'+esc(id)+'" aria-pressed="'+(!roh&&an(id,ich()))+'" aria-label="Als Favorit markieren">'+SVG+'<i>'+(roh?'':wer(id))+'</i></button>'}
  function malen(){
    document.querySelectorAll('[data-herz]').forEach(function(b){var id=b.getAttribute('data-herz'),w=wer(id),a=an(id,ich());b.classList.toggle('an',!!w);b.setAttribute('aria-pressed',a);b.setAttribute('aria-label',(a?'Favorit entfernen':'Als Favorit markieren')+(w&&window.TEAM?' (Favorit von: '+w+')':''));var i=b.querySelector('i');if(i.textContent!==w)i.textContent=w});
    liste();
  }
  function css(){if(document.getElementById('hz-css'))return;var s=document.createElement('style');s.id='hz-css';s.textContent=
    '.hz{display:inline-flex;align-items:center;gap:5px;border:0;background:none;min-width:44px;min-height:44px;margin:-11px -10px -11px 0;padding:0 10px;cursor:pointer;color:#5B574D;font:600 13px/1 "Inter Tight",Inter,sans-serif;white-space:nowrap}.hz svg{flex:none;fill:none;stroke:#16150F;stroke-width:2;stroke-linejoin:round;transition:transform .15s}.hz i{font-style:normal}.hz i:empty{display:none}.hz:hover svg{transform:scale(1.12)}.hz.an{color:#C2183A}.hz.an svg{fill:#E0244B;stroke:#E0244B}.hz:focus-visible{outline:3px solid #2A60FF;outline-offset:-4px;border-radius:12px}'
    +'.ft-cd .hz,.wk-p .hz{margin-left:auto}.ft-cd{align-items:center!important;flex-wrap:wrap}.wk-p{align-items:center}.ft-tx .hz{margin-left:-4px;align-self:center}@media(prefers-reduced-motion:reduce){.hz svg{transition:none}}'
    +'.hz-z{display:flex;align-items:center;gap:6px;margin-top:14px;font-size:15px;font-weight:600}.hz-z .hz{margin:0}#spherz:empty{display:none}#spherz details{background:#fff;border-radius:16px;margin:0 0 18px;padding:0 18px}#spherz summary{display:flex;flex-wrap:wrap;align-items:center;gap:8px;min-height:54px;cursor:pointer;font-size:16px;font-weight:600;list-style:none}#spherz summary::-webkit-details-marker{display:none}#spherz summary svg{fill:#E0244B;stroke:#E0244B}#spherz summary span{font-size:14px;font-weight:500;color:#5B574D}#spherz summary:after{content:"›";margin-left:auto;font-size:22px;transition:transform .15s}#spherz details[open] summary:after{transform:rotate(90deg)}'
    +'#spherz h5{margin:6px 0 4px;font-size:14px;font-weight:600;color:#5B574D}#spherz ul{list-style:none;margin:0 0 14px;padding:0}#spherz li{display:flex;align-items:center;gap:10px;border-top:1px solid #E1DED6;min-height:52px;font-size:15px;line-height:1.3}#spherz li b{flex:none;background:#16150F;color:#fff;border-radius:6px;padding:3px 7px;font-size:12px}#spherz li div{flex:1;min-width:0;padding:6px 0;overflow-wrap:anywhere}#spherz li small{display:block;font-size:13px;color:#6E6A60}#spherz li .hz{margin:0 -10px 0 0}#spherz p{margin:0 0 16px;font-size:15px;line-height:1.45;color:#45423A}';document.head.appendChild(s)}
  /* Übersicht oben in den Ideen: was dem Kunden gefällt, steht zuerst; auch Ideen, die schon in Works oder im Archiv liegen */
  function liste(){
    var el=document.getElementById('spherz'), X=window.SPX; if(!el||!window.TEAM||!X||!X.bereit())return; css();
    var K=[],T=[],nk=0,nt=0;
    function z(id,titel,sub,fm){var k=an(id,'k'),t=an(id,'t');if(!k&&!t)return;if(k)nk++;if(t)nt++;var c=X.code(id);(k?K:T).push({s:fm?0:1,h:'<li>'+(c?'<b>'+esc(c)+'</b>':'')+'<div>'+esc(titel)+'<small>'+esc(sub)+'</small></div>'+knopf(id)+'</li>'})}
    X.themen().forEach(function(t){if(!t.neu)z(t.id,t.titel,'Ganzes Format',1);(t.videos||[]).concat(t.karten||[]).forEach(function(v){var W=window.WORKS;z(v.id,v.hook||v.titel,(t.neu?'Noch ohne Format':t.titel)+(W&&W.archiv(v.id)?' · Archiv':W&&W.drin(v.id)?' · in Works':''))})});
    function ul(L){return '<ul>'+L.sort(function(a,b){return a.s-b.s}).map(function(x){return x.h}).join('')+'</ul>'}
    var d=el.querySelector('details'), h='<summary>'+SVG+'Favoriten<span>Kunde '+nk+' · Team '+nt+'</span></summary>'+(K.length?'<h5>Gefällt dem Kunden</h5>'+ul(K):'')+(T.length?'<h5>Gefällt dem Team</h5>'+ul(T):'')+(K.length||T.length?'':'<p>Noch keine Favoriten. Beim Klick auf ein Herz erscheint die Idee oder das Format hier.</p>');
    if(el._h!==h){el._h=h;var auf=d&&d.open,f=document.activeElement,fi=f&&el.contains(f)&&f.getAttribute('data-herz');el.innerHTML='<details'+(auf?' open':'')+'>'+h+'</details>';if(fi){var n=el.querySelector('[data-herz="'+fi+'"]')||el.querySelector('summary');n.focus({preventScroll:true})}}
  }
  function name(id){var X=window.SPX,r='';if(X&&X.bereit())r=X.name(id);return r||'Favorit'}
  function setze(id){
    OFF[id]=!an(id,ich()); malen(); if(!NR[id])los(id);
  }
  /* je Herz immer nur ein Auftrag unterwegs: schnelles An und Aus kommt so in der richtigen Reihenfolge an */
  function los(id){var w=ich(),a=OFF[id];NR[id]=1;window.EDSEND(API,{art:'herz',id:id,an:a,von:w}).then(function(r){if(r.status!==202)throw 0;warte(id,w,a,36)}).catch(function(){fehl(id)})}
  function fehl(id){delete NR[id];delete OFF[id];malen();var X=window.SPX;if(X&&X.sag)X.sag('„'+name(id)+'“: Das Herz wurde nicht gespeichert. Bitte noch einmal klicken.')}
  function lade(j){var s=JSON.stringify((j&&j.fav)||{});if(s===ROH)return;ROH=s;DAT=JSON.parse(s);malen()}
  function hol(){return fetch(URL+'?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json()})}
  function warte(id,w,a,n){setTimeout(function(){
    hol().then(function(j){if(!!((j.fav||{})[id]||{})[w]!==a)throw 0;delete NR[id];var gleich=OFF[id]===a;if(gleich)delete OFF[id];ROH='';lade(j);if(!gleich)los(id)}).catch(function(){if(n>1)warte(id,w,a,n-1);else fehl(id)})},8000)}
  document.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('[data-herz]');if(!b)return;ev.preventDefault();setze(b.getAttribute('data-herz'))});
  window.addEventListener('beforeunload',function(ev){if(Object.keys(OFF).length){ev.preventDefault();ev.returnValue=''}});
  function neu(){if(!document.hidden)hol().then(lade).catch(function(){})}
  neu(); setInterval(neu,45000);
  return {knopf:knopf,malen:malen};
})();
