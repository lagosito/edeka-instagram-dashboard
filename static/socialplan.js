/* Social-Plan @edeka.berlin: was wirkt, diese Woche, bei anderen abschauen, Formate, Monatsvorschlag.
   Daten: data/social/*.json (scripts/social_plan.py, täglich bzw. montags und am 20. per GitHub Action).
   Maßstab überall: der normale Beitrag des eigenen Kontos (Median). Ab 2x stark, bis 0,5x schwach. */
/* Videos laden erst, wenn sie in die Nähe des Bildschirms kommen, laufen nur, solange man sie sieht, und zeigen bis dahin ein Standbild
   (NAME.poster.jpg neben NAME.mp4, erzeugt mit scripts/poster.py). LAZYV.attr(src) liefert die Attribute für das <video>. */
window.LAZYV=(function(){
  function e(x){return String(x).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')}
  function zu(){return !document.getElementById('spvp')}
  function start(v){if(!v.getAttribute('src'))v.src=v.getAttribute('data-src');v._an=1;if(zu()){var p=v.play();if(p&&p.catch)p.catch(function(){})}}
  function stop(v){v._an=0;if(v.getAttribute('src'))v.pause()}
  var io=window.IntersectionObserver?new IntersectionObserver(function(L){L.forEach(function(x){x.isIntersecting?start(x.target):stop(x.target)})},{rootMargin:'150px 0px'}):null;
  function such(n){if(n.nodeType!==1)return;var L=n.matches('video[data-src]')?[n]:n.querySelectorAll('video[data-src]');for(var i=0;i<L.length;i++){if(L[i]._lz)continue;L[i]._lz=1;L[i].muted=true;io?io.observe(L[i]):start(L[i])}}
  function weg(n){if(n.nodeType!==1||!io)return;var L=n.matches('video[data-src]')?[n]:n.querySelectorAll('video[data-src]');for(var i=0;i<L.length;i++){if(L[i].isConnected)continue;io.unobserve(L[i]);L[i]._lz=0;stop(L[i])}}
  such(document.documentElement);
  new MutationObserver(function(M){M.forEach(function(m){m.addedNodes.forEach(such);m.removedNodes.forEach(weg)})}).observe(document.documentElement,{childList:true,subtree:true});
  return {attr:function(src,bild){var po=bild||(/^video\/(format|gast)\/.+\.mp4$/.test(src)?src.replace(/\.mp4$/,'.poster.jpg'):'');return 'data-src="'+e(src)+'" preload="none" muted loop playsinline'+(po?' poster="'+e(po)+'"':'')},
    weiter:function(){document.querySelectorAll('video[data-src]').forEach(function(v){if(v._an)start(v)})}};
})();
(function(){
  var CSS = ''
  + '#sp .sp-big{font-size:34px;line-height:1.12;font-weight:700;letter-spacing:-1px;margin:4px 0 18px;max-width:900px}'
  + '#sp .tm-kl{margin-top:12px;display:grid;gap:6px}#sp .tm-kz{background:#fff;border-radius:12px;padding:12px 14px;display:grid;grid-template-columns:170px minmax(0,1fr) auto;gap:12px;align-items:center;font-size:15px}#sp .tm-kz small{display:block;color:#6E6A60;font-size:13px}#sp .tm-kz p{margin:4px 0 0}#sp .tm-kz button{border:1px solid #16150F;background:#fff;color:#16150F;border-radius:999px;padding:8px 14px;min-height:38px;font:600 13px/1.2 inherit;font-family:inherit;cursor:pointer}#sp .tm-st{justify-self:start;font-size:12px;font-weight:600;border-radius:999px;padding:5px 10px;background:#E9EEFF;color:#1D45C4}#sp .tm-st.aend{background:#FFE9C7;color:#7A4B00}#sp .tm-st.ok{background:#D9F3E9;color:#0B6B4F}@media(max-width:640px){#sp .tm-kz{grid-template-columns:minmax(0,1fr) auto}#sp .tm-st{grid-column:1/-1}}'
  + '#sp .sp-mix{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}#sp .sp-mix span{border-radius:999px;padding:9px 16px;font-size:15px;font-weight:600}#sp .ha{background:#D9F3E9;color:#0B6B4F}#sp .ne{background:#E9EEFF;color:#1D45C4}#sp .sp-art{display:inline-block;font-size:11.5px;font-weight:700;border-radius:999px;padding:4px 9px;margin-right:4px}#sp .sp-play{border:0;background:#16150F;color:#fff;border-radius:999px;padding:10px 16px;min-height:40px;font:600 14px/1 inherit;font-family:inherit;cursor:pointer}'
  + '#sp .sp-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}'
  + '#sp .sp-st{background:rgba(255,255,255,.14);border-radius:12px;padding:12px 14px}'
  + '#sp .sp-st b{display:block;font-size:26px;letter-spacing:-.5px}#sp .sp-st span{font-size:13px;opacity:.9;line-height:1.35;display:block}'
  + '#sp .sp-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}'
  + '#sp .sp-tile{background:#fff;border-radius:12px;overflow:hidden;display:flex;flex-direction:column;color:#16150F}'
  + '#sp .sp-tile .im{aspect-ratio:4/5;background:#E7E4DC center/cover no-repeat;position:relative}'
  + '#sp .sp-tile .tx{padding:9px 10px 11px;font-size:12.5px;line-height:1.35;color:#3E3B33}'
  + '#sp .sp-tile .tx b{display:block;font-size:13px;color:#16150F;margin-bottom:2px}'
  + '#sp .sp-u{position:absolute;left:8px;top:8px;font-size:12px;font-weight:700;padding:4px 9px;border-radius:999px;background:#fff;color:#16150F}'
  + '#sp .sp-u.stark{background:#2A60FF;color:#fff}#sp .sp-u.schwach{background:#FDE4DE;color:#A3301B}#sp .sp-u.pruefen{background:#FFD43B;color:#16150F}'
  + '#sp .sp-bars{display:grid;gap:8px}#sp .sp-bar{display:grid;grid-template-columns:150px minmax(0,1fr) 92px;gap:10px;align-items:center;font-size:13.5px}'
  + '#sp .sp-bar .tr{height:12px;background:#fff;border-radius:6px;position:relative;overflow:hidden}'
  + '#sp .sp-bar .fl{position:absolute;left:0;top:0;bottom:0;border-radius:6px;background:#C9D6FF}#sp .sp-bar .fl.gut{background:#2A60FF}#sp .sp-bar .fl.klein{background:#E7E4DC}'
  + '#sp .sp-bar .ln{position:absolute;top:-3px;bottom:-3px;width:2px;background:#16150F;opacity:.35}'
  + '#sp .sp-bar .v{font-weight:700;text-align:right}#sp .sp-bar .v small{display:block;font-weight:500;color:#6E6A60;font-size:11.5px}'
  + '#sp h4{font-size:15px;margin:16px 0 8px}#sp h4:first-of-type{margin-top:4px}'
  + '#sp .sp-refs{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px}'
  + '#sp .sp-ref{background:#fff;border-radius:12px;padding:12px 14px;font-size:13.5px;line-height:1.4;color:#3E3B33;display:flex;flex-direction:column;gap:6px}'
  + '#sp .sp-ref .hd{display:flex;justify-content:space-between;gap:8px;align-items:center}#sp .sp-ref .hd b{color:#16150F}'
  + '#sp .sp-chip{font-size:11.5px;font-weight:700;padding:3px 9px;border-radius:999px;background:#F2F0EB;color:#3E3B33;white-space:nowrap}'
  + '#sp .sp-chip.blue{background:#2A60FF;color:#fff}#sp .sp-mech{background:#E9EEFF;border-radius:8px;padding:7px 9px;color:#16150F}'
  + '#sp .sp-cols{display:grid;grid-template-columns:1fr 1fr;gap:14px}'
  + '#sp .sp-f{background:#fff;border-radius:12px;padding:11px 13px;margin-bottom:8px;font-size:13.5px;line-height:1.4}'
  + '#sp .sp-f b{display:block;color:#16150F}#sp .sp-f small{color:#6E6A60}'
  + '#sp .sp-wk{margin:14px 0 6px;font-size:13px;color:#6E6A60}#sp .sp-wk b{color:#16150F}'
  + '#sp details.sp-e{background:#fff;border-radius:12px;margin-bottom:6px}'
  + '#sp details.sp-e>summary{list-style:none;cursor:pointer;display:grid;grid-template-columns:96px 142px minmax(0,1fr) auto;gap:10px;align-items:center;padding:10px 12px;font-size:13.5px}'
  + '#sp details.sp-e>summary::-webkit-details-marker{display:none}'
  + '#sp .sp-e .bd{padding:0 12px 12px 12px;font-size:13.5px;line-height:1.5;color:#3E3B33;display:grid;gap:8px}'
  + '#sp .sp-e .bd p{margin:0}#sp .sp-e .bd i{font-style:normal;color:#6E6A60;font-size:12.5px;display:block}'
  + '#sp .sp-e .cap{white-space:pre-wrap;background:#F2F0EB;border-radius:8px;padding:8px 10px}'
  + '#sp .sp-e table{border-collapse:collapse;width:100%}#sp .sp-e td{padding:3px 8px 3px 0;vertical-align:top}#sp .sp-e td:first-child{white-space:nowrap;color:#6E6A60}'
  + '#sp .sp-bo{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:600;white-space:nowrap}#sp .sp-bo i{width:9px;height:9px;border-radius:50%;background:var(--b)}'
  + '#sp .sp-st2{font-size:12px;font-weight:600;padding:3px 10px;border-radius:999px;background:#E9EEFF;color:#2A60FF;white-space:nowrap}#sp .sp-st2.z{background:#FDE4DE;color:#A3301B}'
  + '#sp .sp-empty{background:#fff;border-radius:12px;padding:16px;color:#6E6A60;font-size:14px}'
  + '#sp .sp-split{display:grid;grid-template-columns:minmax(0,1fr) 360px;gap:18px;align-items:start}'
  + '#sp .sp-feed{background:#fff;border-radius:14px;padding:14px 0 6px;position:sticky;top:90px;max-height:calc(100vh - 110px);overflow:auto}'
  + '#sp .sp-feed .ig-t.vor{background:color-mix(in srgb,var(--b) 10%,#fff);outline:2px dashed var(--b);outline-offset:-4px;cursor:default}'
  + '#sp .sp-feed .ig-t.vor.has .ig-pl{background:linear-gradient(transparent,rgba(0,0,0,.65));color:#fff}'
  + '#sp .sp-feed .ig-t.vor .ig-dt{background:#16150F}'
  + '@media(max-width:640px){#sp .rp-fold>summary{flex-wrap:wrap}#sp .rp-fold>summary h3{max-width:calc(100% - 50px);overflow-wrap:anywhere}#sp .rp-fold>summary .sm{white-space:normal}}@media(max-width:1100px){#sp .sp-split{grid-template-columns:1fr}#sp .sp-feed{position:static;max-height:none}}'
  + '#sp .sp-fl{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}#sp .sp-fl button{font:inherit;font-size:13px;font-weight:600;border:0;border-radius:999px;padding:7px 13px;background:#fff;color:#3E3B33;cursor:pointer;min-height:36px}'
  + '#sp .sp-fl button.on{background:#16150F;color:#fff}#sp .sp-fl button:focus-visible{outline:3px solid #2A60FF;outline-offset:2px}'
  + '#sp .sp-ideen{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:10px}'
  + '#sp .sp-idee{background:#fff;border-radius:12px;padding:13px 14px;display:flex;flex-direction:column;gap:7px;font-size:13.5px;line-height:1.45;color:#3E3B33}'
  + '#sp .sp-idee b.t{font-size:15.5px;color:#16150F;line-height:1.3}#sp .sp-idee .hk{color:#16150F;font-weight:600}'
  + '#sp .sp-idee .mt{display:flex;flex-wrap:wrap;gap:6px;align-items:center}'
  + '#sp .sp-kz{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 14px}#sp .sp-kz span{background:#fff;border-radius:999px;padding:5px 11px;font-size:12.5px}#sp .sp-kz b{color:#16150F}'
  + '#sp .sp-wnav{display:flex;align-items:center;gap:10px;margin:0 0 14px;flex-wrap:wrap}#sp .sp-wnav b{font-size:18px}#sp .sp-wnav button{width:40px;height:40px;border-radius:50%;border:0;background:#fff;font-size:22px;cursor:pointer}'
  + '#sp .sp-fokus{margin:0 0 12px}#sp .sp-fokus label{display:block;margin:0 0 6px;font-size:14px}#sp .sp-fokus input{width:100%;font:inherit;font-size:16px;padding:11px 14px;border-radius:12px;border:1px solid #DDD9CF;background:#fff}'
  + '#sp .sp-act{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:0 0 16px}#sp .sp-act button{font:inherit;font-weight:600;font-size:14px;border:0;border-radius:999px;padding:11px 18px;background:#fff;cursor:pointer;min-height:44px}#sp .sp-act button.pri{background:#2A60FF;color:#fff}'
  + '#sp .sp-ib{display:flex;gap:8px;margin-top:4px}#sp .sp-ib button{font:inherit;font-size:13px;font-weight:600;border:0;border-radius:999px;padding:8px 14px;background:#F2F0EB;cursor:pointer;min-height:38px}#sp .sp-ib button.on{background:#16150F;color:#fff}'
  + '#sp .sp-idee.fixiert{box-shadow:inset 0 0 0 2px #16150F}#sp .sp-idee.verworfen{opacity:.45}#sp .sp-idee .cap{white-space:pre-wrap;background:#F2F0EB;border-radius:8px;padding:8px 10px;margin-top:6px}'
  + '#sp .sp-act button:focus-visible,#sp .sp-ib button:focus-visible,#sp .sp-wnav button:focus-visible{outline:3px solid #2A60FF;outline-offset:2px}'
  + '#sp .sp-wbar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:0 0 12px}'
  + '#sp .sp-pri,#sp .sp-sec{font:inherit;font-weight:600;font-size:14px;border:0;border-radius:999px;padding:11px 18px;cursor:pointer;min-height:44px}#sp .sp-pri{background:#2A60FF;color:#fff}#sp .sp-sec{background:#fff;color:#16150F}'
  + '#sp .sp-pri:focus-visible,#sp .sp-sec:focus-visible{outline:3px solid #2A60FF;outline-offset:2px}'
  + '#sp .rp-ev.sp-ich{cursor:pointer;background:#fff;color:#16150F;box-shadow:inset 0 0 0 2px var(--c);outline:2px dashed var(--c);outline-offset:-2px}'
  + '#sp .rp-ev.sp-ich.fixiert{background:var(--c);color:var(--t);outline:0}#sp .rp-ev.sp-ich.verworfen{opacity:.4;text-decoration:line-through}'
  + '#sp .rp-ev.sp-ich.archiv{opacity:.6;outline-style:dotted}#sp .sp-arch{margin-top:14px}#sp .sp-arch summary{cursor:pointer}#sp .sp-arch .sp-ohne{margin-top:8px}#sp .rp-ev.sp-ich.sel{box-shadow:inset 0 0 0 2px var(--c),0 0 0 3px #16150F}#sp .rp-ev.sp-ich:focus-visible{outline:3px solid #2A60FF;outline-offset:2px}'
  + '#sp .rp-ev.sp-gepl{opacity:.45;cursor:default}'
  + '#sp .sp-ohne{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:6px}'
  + '#sp .sp-idet{background:#fff;border-radius:12px;padding:14px 16px;margin-top:12px;display:flex;flex-direction:column;gap:8px;font-size:14px;line-height:1.5}'
  + '#sp .sp-idet b.t{font-size:18px;color:#16150F}#sp .sp-idet .hk{font-weight:600}#sp .sp-idet p{margin:0}#sp .sp-idet i{font-style:normal;color:#6E6A60;font-size:12.5px;display:block}#sp .sp-idet .mt{display:flex;flex-wrap:wrap;gap:6px;align-items:center}'
  + '#sp .sp-idet .cap{white-space:pre-wrap;background:#F2F0EB;border-radius:8px;padding:8px 10px}'
  + '#sp details.sp-fokus{margin:14px 0 0}#sp details.sp-fokus summary{cursor:pointer;margin:0 0 8px}'
  + '#sp ul.sp-l{margin:0;padding-left:18px;font-size:14px;line-height:1.55;color:#3E3B33}'
  + '@media(max-width:900px){#sp .sp-stats{grid-template-columns:1fr 1fr}#sp .sp-cols{grid-template-columns:1fr}#sp .sp-bar{grid-template-columns:110px minmax(0,1fr) 80px}'
  + '#sp details.sp-e>summary{grid-template-columns:minmax(0,1fr) auto}#sp details.sp-e>summary>span:nth-child(3){grid-column:1/-1;grid-row:2}#sp details.sp-e>summary .ch{display:none}#sp .sp-big{font-size:26px}}';
  var CH = {reel:['Instagram Reel','rp-reel'],karussell:['Instagram Feed','rp-karussell'],story:['Instagram Story','rp-story'],tiktok:['TikTok','rp-tiktok'],whatsapp:['WhatsApp','rp-whatsapp'],aktion:['Gewinnspiel / Aktion','rp-aktion']};
  var BO = {frequenz:['Frequenz','#E8590C'],app:['App','#7048E8'],frische:['Frische','#0CA678'],region:['Regionalität','#8B5E34']};
  var WEG = {dreh:'Echter Dreh / Foto','ki-video':'KI-Video (Seedance 2.5)',design:'Design'};
  var WT = ['So','Mo','Di','Mi','Do','Fr','Sa'];
  var KZ=null, FEED=null, RP=null, PB={}, IMCH={reel:1,karussell:1,aktion:1};

  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function xs(v){return v==null?'–':(Math.round(v*10)/10).toLocaleString('de-DE')+'x'}
  function num(v){return v==null?'–':Number(v).toLocaleString('de-DE')}
  function dt(iso){if(!iso)return'';var d=new Date(iso.length<=10?iso+'T12:00:00':iso);return WT[d.getDay()]+' '+d.getDate()+'.'+(d.getMonth()+1)+'.'}
  /* Laden mit Wiederholung: manche In-App-Browser (z. B. Link-Vorschau in Messengern) brechen den ersten Abruf ab */
  function get(p,n){n=n||0;return fetch(p+(p.indexOf('?')<0?'?':'&')+'t='+Date.now(),n?{}:{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.json()}).catch(function(){return n<3?new Promise(function(ok){setTimeout(function(){ok(get(p,n+1))},700*(n+1))}):null})}
  function bo(k){var b=BO[k];return b?'<span class="sp-bo" style="--b:'+b[1]+'"><i></i>'+b[0]+'</span>':''}
  function tag(ch){var c=CH[ch]||[ch,''];return '<span class="rp-tag '+c[1]+'"><i></i>'+esc(c[0])+'</span>'}
  function ulabel(u){return {stark:'stark','über normal':'gut',normal:'normal','unter normal':'unter normal',schwach:'schwach','prüfen':'prüfen',unbekannt:'?'}[u]||u}

  function bars(list, max){
    var top=Math.max(2,Math.max.apply(null,list.map(function(g){return g.multiple||0})));
    return '<div class="sp-bars">'+list.slice(0,max||6).map(function(g){
      var w=Math.min(100,(g.multiple||0)/top*100), cls=!g.belastbar?'klein':(g.multiple>=1.5?'gut':'');
      var lab=!g.belastbar?'zu wenig Daten':(g.multiple>=2?'stark':g.multiple>=1.5?'über normal':g.multiple<=0.5?'schwach':g.multiple<1?'unter normal':'normal');
      return '<div class="sp-bar"><span>'+esc(g.gruppe)+'</span><div class="tr"><div class="fl '+cls+'" style="width:'+w+'%"></div><div class="ln" style="left:'+(100/top)+'%"></div></div><span class="v">'+xs(g.multiple)+'<small>'+lab+' · '+g.beitraege+' Beitr.</small></span></div>'}).join('')+'</div>';
  }

  function render(a, w, f, v, st){
    var el=document.getElementById('sp'); if(!el)return;
    if(!window.TEAM){fgButtons();return} /* Kundenansicht: Ideen-Werkstatt gar nicht erst aufbauen, nur die Zahl am Tab Freigabe */
    /* Ohne Auswertung (analyse.json nicht geladen) trotzdem Format-Ideen und Ideen-Werkstatt zeigen, nur ohne die Analyse-Blöcke */
    var ohneA=!a; a=a||{};
    /* Seite ab 18.12.2026: Ideen-Werkstatt zuerst, dann Format-Ideen (Raster wie im Wochenplan),
       danach Was wirkt, Botschaften und Bei anderen abschauen als Akkordeons.
       25.12.2026: Diese Woche, Format zum Testen, Monatsvorschlag und Markenstimme sind zurück, zugeklappt und nur im Team
       (die Kundenansicht baut diesen Tab gar nicht auf). */
    /* 18.12.2026 (Skizze): oben Format-Ideen als Themen mit je zwei Videos, darunter die Ideen-Werkstatt zugeklappt. */
    var h='<details class="card span6 rp-fold" open><summary><span class="cv" aria-hidden="true">›</span><h3>Format-Ideen</h3><span class="sm">Videos, noch nicht geplant</span></summary><div id="spfmt"></div></details>';
    h+='<details class="card span6 rp-fold"><summary><span class="cv" aria-hidden="true">›</span><h3>Automatisch erzeugte Ideen</h3><span class="sm">jede Woche neu, von der KI</span></summary><div id="spideen"></div></details>';
    function fold(t,sm,body){return '<details class="card span6 rp-fold"><summary><span class="cv" aria-hidden="true">›</span><h3>'+t+'</h3>'+(sm?'<span class="sm">'+sm+'</span>':'')+'</summary>'+body+'</details>'}
    function put(id,x){var p=document.getElementById(id);if(p)p.innerHTML=x}
    if(ohneA){el.innerHTML=h;ideenRender();themenRender();return}
    /* Analyse = eigene Zahlen, Wettbewerb = alles von außen (25.12.2026). In den Ideen bleibt nur, was wir produzieren. */
    put('tm-woche',wocheHtml(a,w,fold).replace('rp-fold"','rp-fold" open'));
    var wi=a.wirkt||{};
    put('tm-wirkt',fold('Was bei @edeka.berlin wirkt','Format · Tageszeit · Thema','<p class="hint">Balken = Vielfaches eines normalen Beitrags, Strich = normal. Blau = mindestens 1,5x. Grau = zu wenige Beiträge für eine Aussage.</p>'
      +'<div class="sp-cols"><div><h4>Format</h4>'+bars(wi.format||[])+'<h4>Tageszeit</h4>'+bars(wi.tageszeit||[])+'</div><div><h4>Thema</h4>'+bars(wi.thema||[],5)
      +((wi.caption&&wi.caption.length)?'<h4>Caption</h4>'+bars(wi.caption,4):'')+'</div></div>'));
    var bb=(a.botschaften||[]).map(function(b){return {gruppe:(BO[b.botschaft]||[b.botschaft])[0],multiple:b.multiple,beitraege:b.beitraege,belastbar:b.beitraege>=2}});
    put('tm-bo',fold('Botschaften 2027','letzte 90 Tage','<p class="hint">Wie oft jede Botschaft in den letzten 90 Tagen vorkam und wie sie lief. Automatisch zugeordnet; '+num(a.ohne_botschaft)+' Beiträge ohne klare Botschaft.</p>'+bars(bb)));
    var mech={}; ((w&&w.mechaniken)||[]).forEach(function(m){mech[m.url]=m.mechanik});
    var MM=(MECH&&MECH.mechaniken)||{}; Object.keys(MM).forEach(function(u){mech[u]=MM[u].mechanik});
    var refs=a.referenz||[];
    put('tm-refs',fold('Bei anderen abschauen',refs.length?Math.min(refs.length,12)+' Beispiele':'','<p class="hint">Beiträge anderer Konten, die für ihre Verhältnisse stark waren. Im blauen Feld steht, was wir uns abschauen können, abgeleitet aus Text und Format des Beitrags. Übernommen wird nur die Machart, nie Inhalt oder Bilder.</p><div class="sp-refs">'
      +refs.slice(0,12).map(function(r){return '<div class="sp-ref"><div class="hd"><b>@'+esc(r.handle)+'</b><span class="sp-chip'+(r.multiple?' blue':'')+'">'+(r.multiple?xs(r.multiple)+' ihr Normal':esc(r.gruppe))+'</span></div>'
        +'<span>'+esc(r.caption_anfang||'')+'</span>'+(mech[r.url]?'<span class="sp-mech">'+esc(mech[r.url])+'</span>':'')
        +'<span class="sub2">'+esc(r.format||'')+' · <a href="'+esc(r.url)+'" target="_blank" rel="noopener">ansehen</a></span></div>'}).join('')+'</div>').replace('rp-fold"','rp-fold" open'));
    var vm=v&&v.monat?new Date(+v.monat.slice(0,4),+v.monat.slice(5)-1,1).toLocaleDateString('de-DE',{month:'long',year:'numeric'}):'';
    h+=fold('Monatsvorschlag'+(vm?' '+vm:''),v?(v.mischung?v.mischung.vorhanden+' haben wir schon · '+v.mischung.neu+' neu':(v.entries||[]).length+((v.entries||[]).length===1?' Idee':' Ideen')+' von der KI')+(v.status==='uebernommen'?', im Plan':', noch nicht im Plan'):'noch keiner da','<div id="spplan">'+plan(v).replace(/^<h3>.*?<\/h3>/,'')+'</div>');
    h+=testHtml(w,f,fold);
    if(st)put('tm-stimme',fold('Markenstimme',st.status==='entwurf'?'Entwurf':'',stimmeHtml(st)));
    el.innerHTML=h;
    ideenRender();
    themenRender();
  }
  var MECH=null;
  /* Diese Woche: eigene Beiträge mit Grund, Lektionen und Post-Ideen aus den Kommentaren */
  function wocheHtml(a,w,fold){
    if(!a.woche)return '';
    var posts=a.woche.posts||[], why={}; ((w&&w.eigen)||[]).forEach(function(e){why[e.url]=e.warum});
    var stand=w&&w.woche?'Wochencheck vom '+dt(w.erstellt||w.woche):'', li=function(l){return '<ul class="sp-l">'+l.join('')+'</ul>'};
    return fold('Diese Woche',posts.length+(posts.length===1?' Beitrag':' Beiträge')+' · was wir daraus lernen','<p class="hint">'+esc(dt(a.woche.von))+' bis '+esc(dt(a.woche.bis))+' · Die Zahl zeigt das Vielfache eines normalen Beitrags von @edeka.berlin ('+num(a.normal)+' Likes und Kommentare). Gelb = auffällig hoch, prüfen, ob beworben.</p>'
      +(posts.length?'<div class="sp-tiles">'+posts.map(function(p){
        return '<a class="sp-tile" href="'+esc(p.url)+'" target="_blank" rel="noopener"><div class="im" style="'+(p.img?'background-image:url('+esc(p.img)+')':'')+'"><span class="sp-u '+(p.urteil==='prüfen'?'pruefen':esc(p.urteil))+'">'+xs(p.multiple)+' · '+esc(ulabel(p.urteil))+'</span></div>'
          +'<div class="tx"><b>'+esc(dt(p.datum))+' · '+esc(p.format)+'</b>'+esc(why[p.url]||p.caption_anfang)+'</div></a>'}).join('')+'</div>':'<div class="sp-empty">Diese Woche noch keine Beiträge erfasst.</div>')
      +((w&&(w.erkenntnisse||[]).length)?'<h4>Was wir daraus mitnehmen</h4><p class="hint">'+esc(stand)+'</p>'+li(w.erkenntnisse.map(function(e){return '<li>'+esc(e.text)+' '+bo(e.botschaft)+'</li>'})):'')
      +((w&&(w.post_ideen_aus_kommentaren||[]).length)?'<h4>Post-Ideen aus den Kommentaren</h4>'+li(w.post_ideen_aus_kommentaren.map(function(t){return '<li>'+esc(t)+'</li>'})):''));
  }
  /* Format zum Testen: neueste Kandidaten aus dem Wochencheck, mit Ablauf */
  function testHtml(w,f,fold){
    var L=((f&&f.formate)||[]).filter(function(x){return x.regal==='testen'&&x.status==='kandidat'}).reverse().slice(0,3);
    if(!L.length)return '';
    return fold('Format zum Testen',esc(L[0].name),L.map(function(x){return '<div class="sp-f"><b>'+esc(x.name)+'</b>'+esc(x.warum||'')
      +(x.quelle?' <a href="'+esc(x.quelle)+'" target="_blank" rel="noopener">Vorbild ansehen</a>':'')
      +((x.rezept||[]).length?'<ul class="sp-l">'+x.rezept.map(function(z){return '<li><b>'+esc(z[0])+'</b> '+esc(z[1])+'</li>'}).join('')+'</ul>':'')+'</div>'}).join(''));
  }
  function stimmeHtml(st){
    var li=function(l){return '<ul class="sp-l">'+(l||[]).map(function(t){return '<li>'+esc(t)+'</li>'}).join('')+'</ul>'};
    return '<p class="hint">'+(st.status==='entwurf'?'Entwurf, aus ':'Aus ')+esc(st.quelle||'')+'</p><p>'+esc(st.zusammenfassung)+'</p><div class="sp-cols"><div><h4>Klingt so</h4>'+li(st.klingt_so)+'</div><div><h4>Klingt nie so</h4>'+li(st.klingt_nie)+'</div></div>'
      +'<h4>Muster mit echten Beispielen</h4>'+(st.muster||[]).map(function(m){return '<div class="sp-f"><b>'+esc(m.stueck)+'</b>'+esc(m.struktur)+'<small>'+(m.beispiele||[]).map(function(b){return '<br>„'+esc(b)+'“'}).join('')+'</small></div>'}).join('');
  }
  /* Format-Ideen: Ideen aus dem Wochenplan (data/social/wochenplan.json → formate) und Testformate
     (data/social/formate.json, Regal „testen“), jeweils als Instagram-Mockup wie im Wochenplan. */
  var WPD=null;
  /* Freigabe in zwei Schritten: Das Team schickt ein Video in der Ideen-Werkstatt mit „Zur Freigabe“ an den Kunden (frei → an),
     erst dann steht es im Tab Freigabe; dort gibt der Kunde es frei (an → ok). Gespeichert für alle über
     edeka-ideen.vercel.app/api/plan (art: freigabe) → data/social/freigaben.json. Aufträge nacheinander, wie beim Redaktionsplan. */
  var FRG={}, FGQ=[], FGBUSY=false, FGMSG={}, PAPI2='https://edeka-ideen.vercel.app/api/plan';
  function fgSt(id,def){return (FRG[id]&&FRG[id].st)||def}
  function fgButtons(){
    if(window.freiZahl)window.freiZahl('video',freiListe().filter(function(x){return x.st==='an'}).length);
    fmtSicht();
    document.querySelectorAll('#spfmt .ft-fg,#spfmt [data-fgid] .w-tags .w-tg:nth-of-type(3)').forEach(function(x){x.remove()}); /* zur Freigabe geht es aus Works */
    if(window.WORKS)window.WORKS.render();
    document.querySelectorAll('#spfrei [data-fgid]').forEach(function(c){
      var id=c.getAttribute('data-fgid'), st=fgSt(id,'frei'), kd=!!c.closest('#spfrei'), tg=c.querySelector('.ft-fg')||c.querySelectorAll('.w-tags .w-tg')[2]; if(!tg)return;
      var b=document.createElement('button');b.type='button';b.className='w-tg o ft-fg'+(st==='ok'?' ok':st==='aend'?' ae':'');b.setAttribute('data-fg',id);
      b.setAttribute('aria-pressed',st==='ok');
      b.innerHTML='<span class="wp-dot" style="background:'+(st==='ok'?'#0CA678':'#2A60FF')+'"></span>'+(st==='ok'?'✓ Freigegeben':st==='aend'?(window.TEAM?'✎ Neue Version schicken':'✎ Änderung gewünscht'):kd?'Freigeben':st==='an'?'Beim Kunden':'Zur Freigabe');
      b.title=st==='ok'?'Freigegeben. Klicken, um die Freigabe zurückzunehmen.':st==='aend'?(window.TEAM?'Neue Version ist online: wieder zur Freigabe an den Kunden':'Änderungswunsch zurücknehmen'):kd?'Klicken zum Freigeben':st==='an'?'Liegt beim Kunden zur Freigabe. Klicken, um es zurückzuholen.':'An den Kunden zur Freigabe schicken';
      if(!kd&&st==='an')b.classList.add('an');
      tg.replaceWith(b);
      var ab=c.querySelector('.fr-ab'); if(ab&&ab.getAttribute('data-st')!==st){ab.setAttribute('data-st',st);
        ab.innerHTML=st==='an'?'<button type="button" class="fr-ae" data-frauf="'+esc(id)+'">✎ Änderung wünschen</button>':''}
      var kt=c.querySelector('.fr-k'); if(!kt){kt=document.createElement('p');kt.className='fr-k';c.appendChild(kt)}
      var kv=st==='aend'?'„'+((FRG[id]&&FRG[id].k)||'')+'“':''; kt.textContent=kv; kt.hidden=!kv;
      var old=c.querySelector('.ft-fgm');if(old)old.remove();
      var m=FGMSG[id]; if(m){var n=document.createElement('div');n.className='ft-fgm';n.setAttribute('role','status');n.textContent=m;b.parentNode.after(n)}
    });
  }
  function frgAlt(){try{return JSON.parse(FRGROH||'{}')||{}}catch(e){return {}}}
  /* Was in Works liegt (auch beim Kunden, geplant oder gepostet), steht nicht mehr in den Ideen */
  function fmtSicht(){
    var n=0, W=window.WORKS; document.querySelectorAll('#spfmt .ft-row').forEach(function(z){
      var da=0; z.querySelectorAll('[data-cid]').forEach(function(c){
        var weg=W&&W.drin(c.getAttribute('data-cid')); if(weg&&c.style.display!=='none'){var v=c.querySelector('video');if(v)v.pause()} c.style.display=weg?'none':''; if(!weg)da++});
      z.style.display=da?'':'none'; if(da&&!z.hasAttribute('data-neu')){n++;var nr=z.querySelector('.ft-nr');if(nr)nr.textContent=String(n).padStart(2,'0')}
    });
    packen();
  }
  /* Kleine Formate nebeneinander: aufeinanderfolgende füllen eine Zeile bis vier Spalten, die Reihenfolge bleibt. Allein in der Zeile = volle Breite. */
  function packen(){
    var P=[],s=0;
    function zu(){P.forEach(function(x){x.z.classList.toggle('ft-p',P.length>1);x.z.style.setProperty('--n',x.n)});P=[];s=0}
    document.querySelectorAll('#spthemen>.ft-row').forEach(function(z){
      if(z.style.display==='none'){z.classList.remove('ft-p');return}
      var n=z.hasAttribute('data-neu')||z.querySelector('.ft-ak')?4:[].filter.call(z.querySelectorAll('[data-cid]'),function(k){return k.style.display!=='none'}).length;
      n=Math.min(4,n); if(s+n>4)zu(); P.push({z:z,n:n});s+=n;
    }); zu();
  }
  var HIN=null;
  function hinweis(){
    var el=document.getElementById('sphin'); if(!el){el=document.createElement('div');el.id='sphin';el.setAttribute('role','status');document.body.appendChild(el);
      el.style.cssText='position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:70;display:none;align-items:center;gap:14px;width:max-content;max-width:calc(100vw - 32px);box-sizing:border-box;background:#16150F;color:#fff;border-radius:16px;padding:10px 10px 10px 18px;font:500 14px/1.4 "Inter Tight",Inter,sans-serif;box-shadow:0 14px 40px rgba(0,0,0,.28)'}
    el.style.display=HIN?'flex':'none';
    if(HIN)el.innerHTML='<span>'+esc(HIN.t)+'</span>'+(HIN.id?'<button type="button" '+(HIN.wk?'data-wkraus':HIN.weg?'data-wzur':'data-frueck')+'="'+esc(HIN.id)+'" style="flex:none;border:0;border-radius:999px;padding:9px 16px;min-height:38px;background:#fff;color:#16150F;font:600 13.5px inherit;font-family:inherit;cursor:pointer">Rückgängig</button>':'<span style="padding:9px 8px 9px 0"></span>');
  }
  function sag(t,id,weg,wk){clearTimeout(sag.t);HIN={t:t,id:id,weg:weg,wk:wk};hinweis();sag.t=setTimeout(function(){HIN=null;hinweis()},9000)}
  function vName(id){var x=freiListe().filter(function(y){return y.v.id===id})[0];return x?'„'+(x.v.hook||x.t.titel)+'“':'Das Video'}
  document.addEventListener('click',function(ev){var t=ev.target.closest&&ev.target.closest('[data-frueck]');if(!t)return;var id=t.getAttribute('data-frueck');fgSet(id,'frei');sag(vName(id)+' ist nicht mehr beim Kunden.')});
  function fgSet(id,st,k){
    k=st==='aend'?(k||'').trim().slice(0,1000):'';
    FRG[id]=k?{st:st,k:k}:{st:st};FGMSG[id]='Wird für alle gespeichert …';FGQ.push({id:id,st:st,k:k,vor:JSON.stringify(frgAlt()[id]||null)});fgButtons();freiNeu();if(window.rpNeu)window.rpNeu();fgNext();
  }
  function fgNext(){
    if(FGBUSY||!FGQ.length)return; FGBUSY=true; var a=FGQ.shift();
    window.EDSEND(PAPI2,{art:'freigabe',id:a.id,st:a.st,k:a.k||undefined})
      .then(function(r){if(r.status!==202)throw 0;fgWait(a,Date.now())})
      .catch(function(){var alt=frgAlt()[a.id];if(alt)FRG[a.id]=alt;else delete FRG[a.id];FGMSG[a.id]='Speichern hat nicht geklappt. Bitte später noch mal klicken.';sag(vName(a.id)+': Speichern hat nicht geklappt, der alte Stand bleibt. Bitte noch einmal versuchen.');FGBUSY=false;fgButtons();freiNeu();fgNext()});
  }
  function fgWait(a,t0){
    /* GitHub hält nur einen wartenden Lauf: ist unser Auftrag nach 3 Minuten nicht da, einmal neu schicken */
    if(Date.now()-t0>3*60000&&!a.neu){a.neu=1;window.EDSEND(PAPI2,{art:'freigabe',id:a.id,st:a.st,k:a.k||undefined}).catch(function(){})}
    if(Date.now()-t0>8*60000){FGMSG[a.id]='Dauert länger als üblich. Seite später neu laden.';FGBUSY=false;fgButtons();fgNext();return}
    setTimeout(function(){fetch('data/social/freigaben.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){
      var x=j&&j.freigaben&&j.freigaben[a.id];
      /* Fertig, sobald unser Stand da ist, oder jemand ihn schon weitergeführt hat (z. B. der Kunde hat gleich freigegeben) */
      if(x&&(x.st!==a.st||(x.k||'')!==(a.k||''))&&JSON.stringify(x)!==a.vor&&!FGQ.some(function(q){return q.id===a.id})){FRG[a.id]=x;a.st=x.st;a.k=x.k||''}
      if(x&&x.st===a.st&&(x.k||'')===(a.k||'')){FRGROH=JSON.stringify(j.freigaben);if(!FGQ.some(function(q){return q.id===a.id}))FGMSG[a.id]=a.st==='frei'?'Zurückgeholt, für alle gespeichert.':'Für alle gespeichert.';FGBUSY=false;fgButtons();
        setTimeout(function(){if(FGMSG[a.id]&&/gespeichert\./.test(FGMSG[a.id])){delete FGMSG[a.id];fgButtons()}},6000);fgNext()}
      else fgWait(a,t0)}).catch(function(){fgWait(a,t0)})},12000);
  }
  document.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('#spfmt [data-fg],#spfrei [data-fg]');if(!b)return;
    var id=b.getAttribute('data-fg'), st=fgSt(id,'frei'), kd=!!b.closest('#spfrei');
    if(st==='aend'){if(!window.confirm(window.TEAM?'Ist die neue Version online? Dann geht das Video wieder zur Freigabe an den Kunden.':'Änderungswunsch zurücknehmen?'))return;fgSet(id,'an')}
    else if(st==='ok'){if(!window.confirm('Freigabe für dieses Video zurücknehmen?'))return;fgSet(id,'an')}
    else if(kd)fgSet(id,'ok');
    else if(st==='an'){if(!window.confirm('Video beim Kunden zurückholen? Es verschwindet dann aus dem Tab Freigabe.'))return;fgSet(id,'frei')}
    else{fgSet(id,'an');sag(vName(id)+' liegt jetzt beim Kunden im Tab Freigabe.',id)}});
  /* Änderung wünschen: Kommentar direkt unter dem Video */
  document.addEventListener('click',function(ev){
    var t=ev.target.closest&&ev.target.closest('[data-frauf],[data-frzu],[data-frsend]'); if(!t)return;
    var ab=t.closest('.fr-ab'), id=t.getAttribute('data-frauf')||t.getAttribute('data-frzu')||t.getAttribute('data-frsend');
    if(t.hasAttribute('data-frauf')){ab.innerHTML='<label>Was soll geändert werden?<textarea rows="3" placeholder="z. B. Preis größer, Musik leiser"></textarea></label><button type="button" class="fr-ae pri" data-frsend="'+esc(id)+'">Senden</button> <button type="button" class="fr-ae" data-frzu="'+esc(id)+'">Abbrechen</button>';ab.querySelector('textarea').focus();return}
    if(t.hasAttribute('data-frzu')){ab.removeAttribute('data-st');fgButtons();return}
    var ta=ab.querySelector('textarea'); if(!ta.value.trim()){ta.focus();ta.placeholder='Bitte kurz schreiben, was geändert werden soll.';return}
    fgSet(id,'aend',ta.value);
  });
  /* Stände der anderen nachladen, solange hier nichts gespeichert wird: so erscheint ein Video beim Kunden ohne Neuladen */
  var FRGROH='';
  function frgPull(){
    if(document.hidden||FGBUSY||FGQ.length)return;
    fetch('data/social/freigaben.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){
      if(!j||!j.freigaben||FGBUSY||FGQ.length||JSON.stringify(j.freigaben)===FRGROH)return;
      FRGROH=JSON.stringify(j.freigaben);FRG=j.freigaben;fgButtons();freiNeu();if(window.rpNeu)window.rpNeu()}).catch(function(){});
  }
  setInterval(frgPull,45000); window.addEventListener('focus',frgPull);
  /* Schnittstelle für den Redaktionsplan: Video einer Karte, Freigabestand, Abspielen */
  window.FREI={
    /* alle Videos und Ideen, nach Code */
    list:function(){var L=[],da={};function rein(t,v,vi){if(da[v.id])return;da[v.id]=1;L.push({id:v.id,v:v.v||'',img:v.img||'',th:t.neu?'':t.titel,wk:window.WORKS&&window.WORKS.drin(v.id)?1:0,ar:window.WORKS&&window.WORKS.archiv(v.id)?1:0,intern:window.WORKS&&window.WORKS.wk(v.id)['in']?1:0,vid:vi?1:0,name:(COD[v.id]?COD[v.id]+' · ':'')+t.titel+': '+(v.hook||v.titel||v.id)+(vi?'':' (Idee, noch ohne Video)'),ti:v.hook||v.titel||'',bo:v.bo||t.bo||'',c:COD[v.id]||'~'})}
      freiListe().forEach(function(x){rein(x.t,x.v,1)});themen().forEach(function(t){(t.videos||[]).concat(t.karten||[]).forEach(function(v){rein(t,v,v.v||(v.feed&&v.img))})});
      return L.sort(function(a,b){return a.c<b.c?-1:a.c>b.c?1:0})},
    code:function(id){return COD[id]||''},
    get:function(id){var x=freiListe().filter(function(y){return y.v.id===id})[0];return x?{st:x.st,src:x.v.v,img:x.v.v?'':x.v.img,k:(FRG[id]&&FRG[id].k)||''}:null},
    set:function(id,st,k){fgSet(id,st,k)}, play:function(src,bild){vpOpen(src,bild)}};
  /* Video anklicken: Pop-up mit nur diesem Video, groß, mit Ton und Steuerung. Schließen: ×, Klick daneben oder Esc. */
  function vpOpen(src,bild){
    vpClose();
    var d=document.createElement('div');d.id='spvp';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label',bild?'Bild':'Video');
    d.innerHTML='<button type="button" class="x" aria-label="Schließen">×</button>'+(bild?'<img src="'+esc(src)+'" alt="" style="max-width:100%;max-height:calc(100vh - 48px);border-radius:14px">':'<video src="'+esc(src)+'" controls autoplay playsinline></video>');
    document.body.appendChild(d);document.body.style.overflow='hidden';
    document.querySelectorAll('.ft-vid video').forEach(function(v){v.pause()});
    d.querySelector('.x').focus();
  }
  function vpClose(){var d=document.getElementById('spvp');if(!d)return;var v=d.querySelector('video');if(v)v.pause();d.remove();document.body.style.overflow='';
    window.LAZYV.weiter()}
  document.addEventListener('click',function(ev){
    var vp=document.getElementById('spvp');
    if(vp){if(ev.target===vp||ev.target.closest('#spvp .x'))vpClose();return}
    var c=ev.target.closest&&ev.target.closest(':is(#spfmt,#spfrei,#wkfmt) .ft-vid .w-ph');if(!c)return;
    var v=c.querySelector('video,.ft-feed img');if(v){ev.preventDefault();vpOpen(v.getAttribute('data-src')||v.getAttribute('src'),v.tagName==='IMG')}
  });
  document.addEventListener('keydown',function(ev){if(ev.key==='Escape')vpClose()});
  var KOMM=null, FTH=null, GAST=[], GROH='', COD={}; /* COD: feste Codes je Video/Idee (data/social/codes.json, scripts/codes.py) */
  /* Alle Formate mit unseren Videos und den eingereichten Ideen (data/social/gast_ideen.json), ohne Gelöschtes; themen(1) = mit Gelöschtem */
  function gastKarte(i){
    var hoch=!i.b||i.h/i.b>1.2;
    return {id:i.id,gast:i,f:'reel',v:i.v||'',img:i.img||'',feed:hoch&&!i.img?'':(i.b||9)+'/'+(i.h||16),st:(i.v||i.img)?'frei':'idee',hook:i.titel,idee:i.idee,ch:window.TEAM?'Idee von '+(i.von||'Gast'):'Instagram Reel'};
  }
  /* Format einer Arbeit: in Works geändert (fo) geht vor; unbekannte Namen sind eigene Formate wie „Ask Toni“ */
  function themen(alle){
    var T=(FTH&&FTH.themen)||[], da=function(x){return alle||!istWeg(x.id)}; if(!T.length)return [];
    var B={},L=[],neu={id:'eingereicht',neu:1,titel:'Eingereichte Ideen',bo:'marke',was:'Neue Ideen aus dem Team und von Partnern, noch ohne festes Format.',videos:[],karten:[]};
    function tx(v,a,b){var o=TOFF[v.id];if(!o)return v;var n=Object.assign({},v);if('titel' in o)n[a]=o.titel;if('text' in o)n[b]=o.text;return n}
    T.forEach(function(t){var n={};for(var k in t)n[k]=t[k];n.videos=[];n.karten=[];B[t.titel]=n;L.push(n)});
    function topf(name){if(!name)return neu;if(!B[name]){B[name]={id:('e-'+name.toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,'-')).slice(0,40),eigen:1,titel:name,bo:'marke',was:'',videos:[],karten:[]};L.push(B[name])}return B[name]}
    function fo(id,sonst){var w=window.WORKS&&window.WORKS.wk(id);return w&&w.fo!=null&&w.fo!==''?w.fo:sonst}
    T.forEach(function(t){(t.videos||[]).filter(da).forEach(function(v){topf(fo(v.id,t.titel)).videos.push(tx(v,'hook','idee'))});(t.karten||[]).filter(da).forEach(function(v){topf(fo(v.id,t.titel)).karten.push(tx(v,'titel','text'))})});
    GAST.map(gastNeu).forEach(function(i){var v=gastKarte(i);if(da(v))topf(TOFF[i.id]&&'kategorie' in TOFF[i.id]?i.kategorie:fo(i.id,i.kategorie)).videos.push(v)});
    L=L.filter(da); if(neu.videos.length)L.unshift(neu);
    return L;
  }
  /* Formatwahl in Formularen: vorhandene, eigene oder ein neuer Name */
  function formatFeld(sel){
    var N=[];themen(1).forEach(function(t){if(!t.neu)N.push(t.titel)}); if(sel&&N.indexOf(sel)<0)N.push(sel);
    return '<label>Format<select name="kategorie" data-fosel="1"><option value="">Noch ohne Format</option><option value="+">+ Neues Format anlegen</option>'+N.map(function(n){return '<option'+(n===sel?' selected':'')+'>'+esc(n)+'</option>'}).join('')+'</select><input name="fneu" maxlength="80" placeholder="Name, z. B. Ask Toni" aria-label="Name des neuen Formats" hidden></label>';
  }
  /* Name des Formats aus dem Formular; null = neues Format ohne Namen */
  function formatWert(f){var v=f.elements.kategorie.value;return v==='+'?(f.elements.fneu.value.replace(/\s+/g,' ').trim()||null):v}
  document.addEventListener('change',function(ev){if(!ev.target.matches||!ev.target.matches('[data-fosel]'))return;var i=ev.target.parentNode.querySelector('[name=fneu]');i.hidden=ev.target.value!=='+';if(!i.hidden)i.focus()});

  /* Eingereichte Ideen (data/social/gast_ideen.json): stehen im gewählten Format wie unsere eigenen, ohne Format oben unter „Eingereichte Ideen“. */
  /* Einreichen direkt in der Ideen-Werkstatt (Team-Ansicht). Gleicher Weg und gleicher Schlüsselspeicher wie idee.html:
     jeder kann nur löschen, was er in diesem Browser eingereicht hat. */
  var GAPI='https://edeka-ideen.vercel.app/api/gast', GKEY='edeka-gast-ideen';
  function einStore(){try{return JSON.parse(localStorage.getItem(GKEY)||'{}')}catch(e){return {}}}
  function einSave(o){try{localStorage.setItem(GKEY,JSON.stringify(o))}catch(e){}}
  function einRnd(n){var a=new Uint8Array(n);crypto.getRandomValues(a);return Array.from(a,function(b){return 'abcdefghijklmnopqrstuvwxyz0123456789'[b%36]}).join('')}
  function einSend(b){return window.EDSEND(GAPI,b).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.fehler||'Fehler '+r.status);return j})})}
  function einRender(el){
    if(!el)return;
    if(!document.getElementById('spein-css')){var c=document.createElement('style');c.id='spein-css';c.textContent=
      '.spein [hidden]{display:none!important}.spein{margin:12px 0 18px}.spein>button,.spein form button{font:600 15px/1.2 "Inter Tight",Inter,sans-serif;border:0;border-radius:999px;padding:13px 20px;min-height:46px;cursor:pointer;background:#2A60FF;color:#fff}.spein button.o{background:#fff!important;color:#16150F!important}.spein form button.o{background:#F2F0EB;color:#16150F}.spein button:disabled{opacity:.5}.spein button:focus-visible{outline:2px solid #2A60FF;outline-offset:2px}'
      +'.spein form{background:#fff;border-radius:16px;padding:20px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 16px;max-width:760px}.spein label{display:block;font-size:13px;font-weight:600;color:#5B574D}.spein .w{grid-column:1/-1}'
      +'.spein input,.spein textarea,.spein select{display:block;width:100%;box-sizing:border-box;margin-top:5px;font:16px/1.4 "Inter Tight",Inter,sans-serif;min-height:44px;border:0;border-radius:10px;padding:9px 12px;background:#F2F0EB;color:#16150F}.spein textarea{min-height:90px;resize:vertical}.spein small{display:block;font-weight:500;margin-top:5px;color:#6E6A60}'
      +'.spein .ms{font-weight:600;color:#2A60FF;margin:0}.spein .ms.err{color:#A3301B}@media(max-width:640px){.spein form{grid-template-columns:1fr}}';document.head.appendChild(c)}
    el.innerHTML='<button type="button" data-einauf="1">'+(el.hasAttribute('data-works')?'+ Arbeit hinzufügen':'+ Idee, Video oder Dokument einreichen')+'</button><div role="status"></div>';
  }
  function einForm(el){
    var wk=el.hasAttribute('data-works'), von='';try{von=localStorage.getItem(GKEY+'-von')||''}catch(e){}
    el.innerHTML='<form autocomplete="off"><label>Dein Name<input name="von" maxlength="40" required value="'+esc(von)+'"></label>'
      +formatFeld('')
      +'<label class="w">Titel<input name="titel" maxlength="120" required></label>'
      +'<label class="w">Video-Link<input name="link" type="url" maxlength="500" placeholder="https://…"><small>Google Drive, Dropbox, YouTube, Instagram oder TikTok. Der Link muss für alle zu öffnen sein.</small></label>'
      +'<label class="w">Oder Dateien hochladen<input name="dateien" type="file" multiple accept="'+window.EDHOCH.accept+'"><small>Ein Video (bis 100 MB) und bis zu zehn Bilder oder Dokumente (PDF, Word, PowerPoint, Excel, Bilder, je bis 10 MB).</small></label>'
      +'<label class="w">'+(wk?'Notiz':'Die Idee')+'<textarea name="idee" maxlength="10000" placeholder="'+(wk?'Worum geht es? Optional.':'Was sieht man? Wofür ist es gut?')+'"></textarea></label>'
      +(wk?'<label>Schon gepostet am<input name="wd" type="date"><small>Leer lassen, wenn es noch kommt.</small></label><label>Instagram-Link<input name="wig" type="url" placeholder="https://www.instagram.com/p/…"><small>Nur wenn schon gepostet: damit kommen Likes und Kommentare dazu.</small></label><label class="ck w"><input name="win" type="checkbox"> Nur intern, wird nicht gepostet</label>':'')
      +'<div class="w"><button type="submit">'+(wk?'Hinzufügen':'Einreichen')+'</button> <button type="button" class="o" data-einzu="1">Abbrechen</button></div><p class="w ms" role="status"></p></form>';
    el.querySelector(von?'[name=titel]':'[name=von]').focus();
  }
  function einWarte(id,da,n){if(n<1)return;setTimeout(function(){fetch('data/social/gast_ideen.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){
    if(((j&&j.ideen)||[]).some(function(i){return i.id===id})===da){gastHol();document.querySelectorAll('.spein>[role=status]').forEach(function(m){m.textContent=''});if(!da){var S=einStore();delete S[id];einSave(S)}}else einWarte(id,da,n-1)}).catch(function(){einWarte(id,da,n-1)})},10000)}
  document.addEventListener('submit',function(ev){
    var f=ev.target.closest&&ev.target.closest('.spein form'); if(!f)return; ev.preventDefault();
    var g=function(k){return f.elements[k].value.trim()}, ms=f.querySelector('.ms'), b={art:'neu',id:'g-'+einRnd(12),schluessel:einRnd(32),von:g('von'),titel:g('titel'),kategorie:formatWert(f),idee:g('idee'),link:g('link')}, box=f.closest('.spein'), wk=box.hasAttribute('data-works');
    ms.className='w ms err';
    if(b.kategorie===null){ms.textContent='Bitte einen Namen für das neue Format eintragen.';return}
    if(wk){b.w={an:true};if(g('wd'))b.w.d=g('wd');if(g('wig'))b.w.ig=g('wig');if(f.elements.win.checked)b.w['in']=true;if(b.w.ig&&!/^https:\/\/(www\.)?instagram\.com\/[^\s"'<>]{3,200}$/.test(b.w.ig)){ms.textContent='Bitte den vollständigen Instagram-Link eintragen (https://www.instagram.com/…).';return}}
    var DL=Array.from(f.elements.dateien.files||[]), df=window.EDHOCH.pruefe(DL);
    if(!b.idee&&!b.link&&!DL.length){ms.textContent='Bitte einen Text schreiben, einen Video-Link eintragen oder eine Datei hochladen.';return}
    if(df){ms.textContent=df;return}
    if(b.link&&!/^https:\/\/[^\s"'<>]+$/.test(b.link)){ms.textContent='Der Link muss mit https:// beginnen.';return}
    ms.className='w ms';ms.textContent='Wird gesendet …';var bt=f.querySelector('[type=submit]');bt.disabled=true;
    (DL.length?window.EDHOCH.sende(DL,function(t){ms.textContent=t}):Promise.resolve({video:'',dateien:[]})).then(function(u){if(u.video)b.link=u.video;b.dateien=u.dateien;ms.textContent='Wird gesendet …';return einSend(b)}).then(function(){var S=einStore();S[b.id]={schluessel:b.schluessel,titel:b.titel};einSave(S);try{localStorage.setItem(GKEY+'-von',b.von)}catch(e){}
      einRender(box);var m=box.querySelector('[role=status]');m.style.cssText='margin-top:10px;font-weight:600;color:#1A7F37';m.textContent='Danke! „'+b.titel+'“ steht in 1 bis 2 Minuten hier, für alle im Team.'+(b.link?' Das Video folgt kurz danach.':'');einWarte(b.id,true,30)})
      .catch(function(e){bt.disabled=false;ms.className='w ms err';ms.textContent='Das hat nicht geklappt: '+e.message+'. Dein Text ist noch da, bitte noch einmal versuchen.'});
  });
  document.addEventListener('click',function(ev){
    var t=ev.target.closest&&ev.target.closest('[data-einauf],[data-einzu]'); if(!t)return;
    if(t.hasAttribute('data-einauf')){einForm(t.closest('.spein'));return} if(t.hasAttribute('data-einzu')){einRender(t.closest('.spein'));return}
  });
  /* Eingereichte Ideen und Löschungen der anderen nachladen; neu gezeichnet wird nur, wenn sich etwas geändert hat */
  function gastSetz(g,o){
    var a=JSON.stringify((g&&g.ideen)||[]), b=JSON.stringify((o&&o.weg)||{}), neu=(g&&a!==GROH)||(o&&b!==WROH);
    if(g){GROH=a;GAST=g.ideen||[]} if(o){WROH=b;WEG=o.weg||{}} return neu;
  }
  function gastHol(){
    var h=function(u){return fetch(u+'?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).catch(function(){return null})};
    return Promise.all([h('data/social/gast_ideen.json'),h('data/social/geloescht.json'),h('data/social/codes.json'),h('data/social/works.json'),h('data/social/format_themen.json')]).then(function(r){var fn=0;if(r[4]&&r[4].themen&&JSON.stringify(r[4])!==JSON.stringify(FTH)){FTH=r[4];fn=1}if(r[2]&&r[2].codes)COD=r[2].codes;var wn=r[3]&&window.WORKS&&window.WORKS.lade(r[3]);if(gastSetz(r[0],r[1])||wn||fn){zeilen();freiNeu()}});
  }
  setInterval(function(){if(!document.hidden&&FTH)gastHol()},45000);
  function endung(n){return (/\.(\w{2,5})$/.exec(n||'')||['','Datei'])[1].toUpperCase()}
  function gastEinbetten(l){
    var m;
    if(m=/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,20})/.exec(l))return {u:'https://www.youtube-nocookie.com/embed/'+m[1],r:/shorts\//.test(l)?'9/16':'16/9'};
    if(m=/instagram\.com\/(?:[\w.]+\/)?(p|reels?|tv)\/([\w-]+)/.exec(l))return {u:'https://www.instagram.com/'+(m[1]==='reels'?'reel':m[1])+'/'+m[2]+'/embed/',r:'9/16'};
    if(m=/tiktok\.com\/.*video\/(\d+)/.exec(l))return {u:'https://www.tiktok.com/player/v1/'+m[1],r:'9/16'};
    if(m=/vimeo\.com\/(?:video\/)?(\d+)/.exec(l))return {u:'https://player.vimeo.com/video/'+m[1],r:'16/9'};
    return null;
  }
  var GST={laedt:'Das Video wird gerade geladen, das dauert 1 bis 3 Minuten.',privat:'Das Video lässt sich nicht laden. Bitte den Link für alle freigeben („Jeder mit dem Link“) und über „Bearbeiten“ neu eintragen.',
    link:'Von dieser Seite lässt sich das Video nicht holen. Bitte die Datei hochladen oder einen Google-Drive-Link nehmen.',gross:'Das Video ist zu groß. Bitte über „Bearbeiten“ eine kleinere Version hochladen.','kein-video':'Unter dem Link liegt kein Video.'};
  /* Idee ohne eigenes Video: eingebettet (YouTube, Instagram, TikTok) oder als Textkarte, nie als leeres Handy */
  function gastText(p){
    var i=p.gast, e=gastEinbetten(i.link||''), l=/^https:\/\//.test(i.link||'')?'<a class="ft-dl" href="'+esc(i.link)+'" target="_blank" rel="noopener">Link öffnen &#8599;</a>':'';
    if(e)return '<div class="wp-cell ft-feed gi-e"><iframe src="'+esc(e.u)+'" style="aspect-ratio:'+e.r+'" loading="lazy" allow="fullscreen; encrypted-media; picture-in-picture" allowfullscreen title="'+esc(i.titel)+'"></iframe><div class="ft-fmeta"><span class="ft-fch">'+esc(p.ch)+'</span></div><b class="ft-fhk">'+esc(i.titel)+'</b><p class="ft-fid">'+esc(i.idee)+'</p>'+l+'</div>';
    var lang=(i.idee||'').length>320;
    return '<div class="wp-cell gi-t">'+gastSlider(i)+'<span class="gi-v">'+esc(p.ch)+'</span><b>'+esc(i.titel)+'</b>'+(i.idee?'<p'+(lang?' class="gi-lt" tabindex="0" role="region" aria-label="Text zur Idee, scrollbar"':'')+'>'+esc(i.idee)+'</p>':'')+(GST[i.vst]?'<p class="gi-s">'+GST[i.vst]+'</p>':'')+l+'</div>';
  }
  /* Hochgeladene Bilder und PDF-Seiten direkt in der Karte, mehrere als Slider. Einwilligungen (Daten von Privatpersonen) und Office-Dateien bleiben Knöpfe. */
  function bildDok(d){return /\/image\/upload\//.test(d.url)&&!/einwillig|einverst/i.test(d.name)}
  function gastSlider(i){
    if(!window.TEAM)return '';
    var S=[];(i.dateien||[]).forEach(function(d,n){if(!bildDok(d))return;var z=Math.min(d.seiten||0,60)||1,k;for(k=1;k<=z;k++)S.push([n,k,d.url.replace('/upload/','/upload/'+(d.seiten?'pg_'+k+',f_jpg':'f_auto')+',q_auto,w_900,c_limit/'),d.name+(z>1?', Seite '+k:'')])});
    return S.length?'<div class="gi-sl"><div class="gi-sr">'+S.map(function(s,k){return '<button type="button" data-dok="'+esc(i.id)+':'+s[0]+':'+s[1]+'" aria-label="Groß ansehen: '+esc(s[3])+'"><img src="'+esc(s[2])+'" alt="'+esc(s[3])+'" loading="lazy"></button>'}).join('')+'</div>'
      +(S.length>1?'<button type="button" class="gi-pf l" data-gsl="-1" aria-label="Zurück" disabled>‹</button><button type="button" class="gi-pf r" data-gsl="1" aria-label="Weiter">›</button><span class="gi-nr">1 / '+S.length+'</span>':'')+'</div>':'';
  }
  /* Höhe nach dem ersten Bild, damit nichts beschnitten wird; load und scroll steigen nicht auf, daher capture */
  document.addEventListener('load',function(ev){var m=ev.target;if(!m.matches||!m.matches('.gi-sr>button:first-child img')||!m.naturalWidth)return;m.closest('.gi-sr').style.aspectRatio=Math.max(.5625,Math.min(1.7778,m.naturalWidth/m.naturalHeight))},true);
  document.addEventListener('scroll',function(ev){var r=ev.target;if(!r.classList||!r.classList.contains('gi-sr'))return;var b=r.parentNode,n=r.children.length,k=Math.round(r.scrollLeft/r.clientWidth),e=b.querySelector('.gi-nr');if(!e)return;e.textContent=(k+1)+' / '+n;b.querySelector('.l').disabled=k<1;b.querySelector('.r').disabled=k>n-2},true);
  document.addEventListener('click',function(ev){
    var t=ev.target.closest&&ev.target.closest('[data-gsl]'); if(!t)return;
    var r=t.parentNode.querySelector('.gi-sr');r.scrollBy({left:+t.getAttribute('data-gsl')*r.clientWidth,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
  });
  function gastZusatz(i){
    if(!window.TEAM)return '';
    var k=(i.dateien||[]).map(function(d,n){return bildDok(d)?'':'<button type="button" data-dok="'+esc(i.id)+':'+n+'"><b>'+esc(endung(d.name))+'</b>'+esc(d.name)+'</button>'}).join('');
    return (i.v||i.img||gastEinbetten(i.link||'')?gastSlider(i):'')+(k?'<div class="gi-d">'+k+'</div>':'');
  }
  /* Dokument ansehen: PDF-Seiten und Bilder direkt hier, Office-Dateien als Download */
  document.addEventListener('click',function(ev){
    var z=document.getElementById('spdok'); if(z&&(ev.target===z||ev.target.closest('#spdok .x'))){z.remove();document.body.style.overflow='';return}
    var t=ev.target.closest&&ev.target.closest('[data-dok]'); if(!t)return;
    var a=t.getAttribute('data-dok').split(':'), i=GAST.filter(function(x){return x.id===a[0]}).map(gastNeu)[0], d=i&&i.dateien[+a[1]]; if(!d)return;
    if(!/\/image\/upload\//.test(d.url)){window.open(d.url.replace('/upload/','/upload/fl_attachment/'),'_blank','noopener');return}
    var n=Math.min(d.seiten||0,60), S=[], k;
    if(n)for(k=1;k<=n;k++)S.push(d.url.replace('/upload/','/upload/pg_'+k+',f_jpg,q_auto,w_1400/')); else S.push(d.url.replace('/upload/','/upload/f_auto,q_auto,w_1800,c_limit/'));
    z=document.createElement('div');z.id='spdok';z.setAttribute('role','dialog');z.setAttribute('aria-modal','true');z.setAttribute('aria-label',d.name);
    z.innerHTML='<div class="k"><b>'+esc(d.name)+'</b>'+(d.seiten>1?'<span>'+d.seiten+' Seiten</span>':'')+'<button type="button" class="x" aria-label="Schließen">×</button></div><div class="s">'+S.map(function(u,k){return '<img src="'+esc(u)+'" alt="Seite '+(k+1)+'" loading="'+(k<2?'eager':'lazy')+'">'}).join('')+'</div>';
    document.body.appendChild(z);document.body.style.overflow='hidden';z.querySelector('.x').focus();
    if(+a[2]>1){var zi=z.querySelectorAll('.s img');zi.forEach(function(m,k){if(k<+a[2])m.loading='eager'});Promise.all([].slice.call(zi,0,+a[2]).map(function(m){return m.decode().catch(function(){})})).then(function(){if(z.isConnected&&!z.scrollTop)z.scrollTop=zi[+a[2]-1].offsetTop-z.querySelector('.k').offsetHeight-8})}
  });
  document.addEventListener('keydown',function(ev){var z=document.getElementById('spdok');if(ev.key==='Escape'&&z){z.remove();document.body.style.overflow=''}});
  /* Löschen (27.12.2026): Videos, Ideen und ganze Formate verschwinden für alle, bleiben aber unter „Gelöscht“ wiederherstellbar.
     Gespeichert über api/plan (Art „weg“) → data/social/geloescht.json. WOFF = hier geklickt, noch nicht bestätigt. */
  var WEG={}, WROH='{}', WOFF={};
  function istWeg(id){return id in WOFF?WOFF[id]:!!WEG[id]}
  function wName(id){var n='';themen(1).forEach(function(t){if(t.id===id)n=t.titel;(t.videos||[]).concat(t.karten||[]).forEach(function(v){if(v.id===id)n=v.hook||v.titel})});return n}
  function wKnopf(id,was){return window.TEAM?'<button type="button" class="ft-weg" data-weg="'+esc(id)+'">'+was+'</button>':''}
  /* Bearbeiten: Fenster aus static/bearbeiten.js. TOFF = hier geändert, noch nicht für alle da. */
  var TOFF={};
  function bKnopf(id){return window.TEAM?'<button type="button" class="ft-weg ft-be" data-bearb="'+esc(id)+'">Bearbeiten</button>':''}
  function gastNeu(i){var o=TOFF[i.id];if(!o)return i;var n=Object.assign({},i,o);if('text' in o)n.idee=o.text;if('link' in o){n.v=n.img='';n.vst=o.link&&!gastEinbetten(o.link)?'laedt':''}return n}
  function bAuf(id){
    var g=GAST.filter(function(x){return x.id===id}).map(gastNeu)[0], v=null, t=null;
    themen(1).forEach(function(x){(x.videos||[]).concat(x.karten||[]).forEach(function(y){if(y.id===id){v=y;t=x}})}); if(!v)return;
    var fa=t.neu?'':t.titel;
    window.EDBEARB.auf({name:(COD[id]?COD[id]+' ':'Idee '),titel:g?g.titel:v.hook||v.titel||'',text:g?g.idee:v.text||v.idee||'',voll:!!g,link:g?g.link:'',dateien:g?g.dateien:null,
      formatHtml:g?formatFeld(fa):'',format:g?formatWert:null,formatAlt:fa,
      sende:function(n){var b={art:g?'aendern':'text',id:id};Object.keys(n).forEach(function(k){b[g&&k==='text'?'idee':k]=n[k]});
        return g?einSend(b):window.EDSEND(PAPI2,b).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.fehler||'Fehler '+r.status)})})},
      fertig:function(n){TOFF[id]=Object.assign({},TOFF[id],n);bNeu();sag('„'+wName(id)+'“ ist geändert, in 1 bis 2 Minuten für alle.'+(n.link?' Das neue Video folgt kurz danach.':''));bWarte(id,n,!!g,36)}});
  }
  function bNeu(){zeilen();freiNeu();if(window.WORKS)window.WORKS.render()}
  function bWarte(id,n,g,z){setTimeout(function(){
    /* inzwischen noch einmal geändert: der spätere Auftrag wartet selbst */
    var a=TOFF[id]||{}, m={};Object.keys(n).forEach(function(k){if(JSON.stringify(a[k])===JSON.stringify(n[k]))m[k]=n[k]});if(!Object.keys(m).length)return;n=m;
    fetch('data/social/'+(g?'gast_ideen':'format_themen')+'.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){
      var x=null;
      if(g){x=(j.ideen||[]).filter(function(i){return i.id===id})[0];if(x)x=Object.assign({},x,{text:x.idee})}
      else (j.themen||[]).forEach(function(t){(t.videos||[]).forEach(function(v){if(v.id===id)x={titel:v.hook,text:v.idee}});(t.karten||[]).forEach(function(v){if(v.id===id)x=v})});
      if(!window.EDBEARB.da(x,n))throw 0;
      var o=TOFF[id]||{};Object.keys(n).forEach(function(k){if(JSON.stringify(o[k])===JSON.stringify(n[k]))delete o[k]});if(!Object.keys(o).length)delete TOFF[id];
      return gastHol().then(bNeu)}).catch(function(){if(z>1){bWarte(id,n,g,z-1);return}delete TOFF[id];bNeu();sag('„'+wName(id)+'“: Speichern hat nicht geklappt, der alte Stand bleibt. Bitte noch einmal versuchen.')})},10000)}
  document.addEventListener('click',function(ev){var t=ev.target.closest&&ev.target.closest('[data-bearb]');if(t)bAuf(t.getAttribute('data-bearb'))});
  function wegSet(id,weg){
    WOFF[id]=weg; zeilen(); freiNeu();
    sag('„'+wName(id)+'“ '+(weg?'ist gelöscht.':'ist wieder da.'),weg?id:null,weg);
    window.EDSEND(PAPI2,{art:'weg',id:id,weg:weg}).then(function(x){if(x.status!==202)throw 0;wegWarte(id,weg,36)}).catch(function(){wegFehl(id,weg)});
  }
  function wegFehl(id,weg){if(WOFF[id]!==weg)return;delete WOFF[id];zeilen();sag('„'+wName(id)+'“: Speichern hat nicht geklappt, der alte Stand bleibt. Bitte noch einmal versuchen.')}
  function wegWarte(id,weg,n){setTimeout(function(){
    if(WOFF[id]!==weg)return;
    fetch('data/social/geloescht.json?t='+Date.now(),{cache:'no-store'}).then(function(x){return x.ok?x.json():{}}).then(function(j){
      var w=j.weg||{};if(!!w[id]===weg){WEG=w;WROH=JSON.stringify(w);delete WOFF[id]}else if(n>1)wegWarte(id,weg,n-1);else wegFehl(id,weg)}).catch(function(){if(n>1)wegWarte(id,weg,n-1);else wegFehl(id,weg)})},10000)}
  function wegListe(){
    var L=[];themen(1).forEach(function(t){if(istWeg(t.id))L.push([t.id,t.titel,'Format']);(t.videos||[]).concat(t.karten||[]).forEach(function(v){if(istWeg(v.id))L.push([v.id,v.hook||v.titel,t.titel])})});
    return L.length&&window.TEAM?'<details class="ft-gel"'+(document.querySelector('.ft-gel[open]')?' open':'')+'><summary>Gelöscht ('+L.length+')</summary>'+L.map(function(x){return '<div><span><b>'+esc(x[1])+'</b><small>'+esc(x[2])+'</small></span><button type="button" data-wzur="'+esc(x[0])+'">Wiederherstellen</button></div>'}).join('')+'</details>':'';
  }
  document.addEventListener('click',function(ev){
    var t=ev.target.closest&&ev.target.closest('[data-weg],[data-wzur]'); if(!t)return;
    if(t.hasAttribute('data-wzur')){wegSet(t.getAttribute('data-wzur'),false);return}
    var id=t.getAttribute('data-weg'), f=themen(1).some(function(x){return x.id===id});
    if(window.confirm((f?'Das ganze Format „':'„')+wName(id)+'“ '+(f?'mit allen Ideen ':'')+'für alle löschen? Unter „Gelöscht“ lässt es sich wiederherstellen.'))wegSet(id,true);
  });
  window.addEventListener('beforeunload',function(ev){if(Object.keys(WOFF).length||Object.keys(TOFF).length||FGBUSY){ev.preventDefault();ev.returnValue=''}});
  function fmtCss(M){
    if(!document.getElementById('spfmt-css')){var s=document.createElement('style');s.id='spfmt-css';s.textContent=(M.css
      +'#spfmt .ft-row{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));column-gap:28px;row-gap:18px;padding:24px 0;border-top:1px solid #E1DED6;align-items:start}'
      +'#spthemen{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));column-gap:28px}#spthemen>*{grid-column:1/-1}@media(min-width:861px){#spthemen>.ft-row.ft-p{grid-column:span var(--n);grid-row:span 2;grid-template-columns:repeat(var(--n),minmax(0,1fr));grid-template-rows:subgrid;border-top:1px solid #E1DED6;padding:24px 0}#spthemen>.ft-p .ft-tx{align-content:flex-start;row-gap:10px}#spthemen>.ft-p .ft-tx .ft-weg{order:5;margin-left:0;padding:0}#spthemen>.ft-p .ft-tx p.ft-zi{margin-top:0}}'
      +'#spfmt .ft-vid .w-sc{aspect-ratio:9/16;border-radius:14px;background:#000}#spfmt .ft-vid .w-fr{background:none;padding:0;box-shadow:0 8px 22px rgba(22,21,15,.16);border-radius:14px}#spfmt .ft-vid .w-med video{object-fit:contain;background:#000}'
      +'#spfmt .ft-fg{cursor:pointer;font:inherit;border:1px solid #2A60FF;color:#2A60FF;background:#fff;font-weight:600}#spfmt .ft-fg:hover{background:#E9EEFF}#spfmt .ft-fg.ok{border-color:#0CA678;color:#fff;background:#0CA678}#spfmt .ft-fg.ok .wp-dot{background:#fff!important}#spfmt .ft-fg:focus-visible{outline:2px solid #2A60FF;outline-offset:2px}#spfmt .ft-fgm{font-size:12px;color:#2A60FF;font-weight:600;margin-top:-2px}'
      +'#spfmt .ft-vid .w-ph{cursor:zoom-in}#spfmt .ft-vid .w-ph:hover .w-fr{box-shadow:0 12px 30px rgba(22,21,15,.28)}'
      +'#spvp{position:fixed;inset:0;z-index:9999;background:rgba(10,10,10,.88);display:flex;align-items:center;justify-content:center;padding:24px}'
      +'#spvp video{max-height:calc(100vh - 48px);max-width:100%;aspect-ratio:9/16;border-radius:14px;background:#000;box-shadow:0 20px 60px rgba(0,0,0,.5)}'
      +'#spvp .x{position:absolute;top:16px;right:20px;width:44px;height:44px;border-radius:50%;border:0;background:#fff;color:#16150F;font:600 28px/1 inherit;cursor:pointer}'
      +'#spvp .x:focus-visible{outline:3px solid #2A60FF;outline-offset:2px}'
      +'#spfmt .ft-vid .w-sh,#spfmt .ft-vid .w-rt,#spfmt .ft-vid .w-rr,#spfmt .ft-vid .w-rb,#spfmt .ft-vid .w-nb,#spfmt .ft-vid .w-hb,#spfmt .ft-vid .w-sb,#spfmt .ft-vid .w-isl{display:none}'
      +'#spfmt .ft-ak{grid-column:1/-1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}#spfmt .ft-ak article{background:#fff;border-radius:16px;padding:18px}#spfmt .ft-ak span{display:inline-block;background:#F2F0EB;border-radius:999px;padding:5px 11px;font-size:12px;font-weight:600;color:#5B574D}#spfmt .ft-ak h5{margin:12px 0 6px;font-size:18px;line-height:1.2;letter-spacing:-.2px}#spfmt .ft-ak p{margin:0;font-size:14.5px;line-height:1.45;color:#3E3B33}@media(max-width:860px){#spfmt .ft-ak{grid-template-columns:repeat(auto-fill,minmax(230px,1fr))}}'
      +'#spfmt .ft-row:first-of-type{border-top:0;padding-top:8px}'
      +'#spfmt .gi-t{background:#fff;border-radius:16px;padding:18px}#spfmt .gi-t b{display:block;margin:12px 0 6px;font-size:18px;line-height:1.2;letter-spacing:-.2px}#spfmt .gi-t p{margin:0;font-size:14.5px;line-height:1.45;color:#3E3B33;white-space:pre-line;overflow-wrap:anywhere}#spfmt .gi-t .gi-s{margin-top:8px;font-weight:600}#spfmt .ft-row>.gi-t.wp-cell,#spfmt .gi-e+.wp-cell{grid-column-start:auto!important}#spfmt .gi-v{display:inline-block;align-self:flex-start;background:#F2F0EB;border-radius:999px;padding:5px 11px;font-size:12px;font-weight:600;color:#5B574D}'
      +'#spfmt .gi-e iframe{display:block;width:100%;border:0;border-radius:14px;background:#F2F0EB}#spfmt .wp-cell>.ft-dl{align-self:flex-start;max-width:100%;box-sizing:border-box;white-space:normal}'
      +'#spfmt .gi-d{display:grid;gap:6px;margin-top:10px}#spfmt .gi-d button{display:flex;align-items:center;gap:9px;text-align:left;border:0;border-radius:12px;background:#fff;color:#16150F;padding:9px 11px;min-height:44px;font:600 13.5px/1.3 "Inter Tight",Inter,sans-serif;cursor:pointer;overflow-wrap:anywhere}#spfmt .gi-t .gi-d button{background:#F2F0EB}#spfmt .gi-d button b{display:inline;flex:none;margin:0;font-size:11px;letter-spacing:.03em;background:#16150F;color:#fff;border-radius:6px;padding:4px 6px}#spfmt .gi-d button:hover{text-decoration:underline}'
      +'#spfmt .gi-sl{position:relative;margin:0 0 14px;border-radius:12px;overflow:hidden;background:#E7E4DC}#spfmt .gi-t .gi-sl{order:-1;margin:-18px -18px 4px;border-radius:16px 16px 0 0}#spfmt .ft-vid .gi-sl,#spfmt .gi-e .gi-sl{margin:10px 0 0}#spfmt .gi-sr{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;aspect-ratio:4/3}#spfmt .gi-sr::-webkit-scrollbar{display:none}#spfmt .gi-sr button{flex:0 0 100%;height:100%;padding:0;border:0;background:none;cursor:zoom-in;scroll-snap-align:start}#spfmt .gi-sr img{display:block;width:100%;height:100%;object-fit:contain}#spfmt .gi-sr button:focus-visible{outline:3px solid #2A60FF;outline-offset:-3px}'
      +'#spfmt .gi-pf{position:absolute;top:50%;width:44px;height:44px;margin-top:-22px;border:0;border-radius:50%;background:#fff;color:#16150F;font:600 24px/1 "Inter Tight",Inter,sans-serif;padding:0 0 3px;cursor:pointer;box-shadow:0 2px 10px rgba(22,21,15,.22)}#spfmt .gi-pf.l{left:8px}#spfmt .gi-pf.r{right:8px}#spfmt .gi-pf:disabled{display:none}#spfmt .gi-pf:focus-visible{outline:2px solid #2A60FF;outline-offset:2px}#spfmt .gi-nr{position:absolute;right:8px;bottom:8px;background:rgba(22,21,15,.78);color:#fff;border-radius:999px;padding:3px 9px;font-size:12px;font-weight:600}'
      +'#spfmt .gi-t p.gi-lt{max-height:232px;overflow-y:auto;padding:12px;margin:0 -6px;border-radius:12px;background:#F2F0EB;scrollbar-width:thin;scrollbar-color:#8A867B transparent}#spfmt .gi-lt:focus-visible{outline:2px solid #2A60FF;outline-offset:2px}@media(max-width:640px){#spfmt .ft-row>.gi-t.wp-cell{grid-column:1/-1!important}}#spfmt .ft-vid .w-id,#spfmt .ft-feed .ft-fid{max-height:200px;overflow-y:auto;scrollbar-width:thin}'
      +'#spdok{position:fixed;inset:0;z-index:9999;background:rgba(10,10,10,.88);overflow:auto;padding:0 16px 32px}#spdok .k{position:sticky;top:0;display:flex;align-items:center;gap:14px;max-width:900px;margin:0 auto;padding:14px 0;color:#fff;background:#0A0A0A}#spdok .k b{flex:1;overflow-wrap:anywhere}#spdok .x{flex:none;width:44px;height:44px;border-radius:50%;border:0;background:#fff;color:#16150F;font:600 28px/1 inherit;cursor:pointer}#spdok img{display:block;width:100%;max-width:900px;margin:0 auto 14px;background:#fff;border-radius:6px;min-height:80px}'
      +'#spfmt .ft-cd{display:flex;align-items:baseline;gap:8px;margin:0;font-size:13px;line-height:1.4;color:#16150F}#spfmt .ft-cd b{flex:none;display:inline-block!important;margin:0!important;background:#16150F;color:#fff;border-radius:6px;padding:2px 7px;font-size:12px!important;line-height:1.4;font-weight:600;letter-spacing:.02em}#spfmt .ft-cd span{font-weight:600}#spfmt .ft-ak .ft-cd span{background:none;padding:0}'
      +'#spfmt .ft-ac{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px}#spfmt .ft-ac .ft-weg{align-self:center}#spfmt .ft-wk{border:0;background:#2A60FF;color:#fff;border-radius:999px;padding:9px 16px;min-height:44px;font:600 14px/1.2 "Inter Tight",Inter,sans-serif;cursor:pointer}#spfmt .ft-wk:hover{background:#1D4FE0}#spfmt .ft-wk:focus-visible{outline:2px solid #2A60FF;outline-offset:2px}'
      +'#spfmt .ft-weg{border:0;background:none;color:#6E6A60;font:600 13px/1.2 "Inter Tight",Inter,sans-serif;padding:0 4px;min-height:44px;cursor:pointer;align-self:flex-start}#spfmt .ft-weg:hover{color:#A3301B;text-decoration:underline}#spfmt .ft-be,#spfmt .ft-be:hover{color:#2A60FF}#spfmt .ft-tx .ft-weg{margin-left:auto;align-self:center}#spfmt .ft-gel{border-top:1px solid #E1DED6;padding:18px 0}#spfmt .ft-gel summary{cursor:pointer;font-weight:600;font-size:15px;min-height:32px}#spfmt .ft-gel div{display:flex;align-items:center;justify-content:space-between;gap:14px;max-width:760px;padding:8px 0;border-top:1px solid #E1DED6}#spfmt .ft-gel b,#spfmt .ft-gel small{display:block;font-size:15px;line-height:1.3}#spfmt .ft-gel small{font-size:13px;color:#6E6A60}#spfmt .ft-gel button{flex:none;border:1px solid #16150F;background:#fff;color:#16150F;border-radius:999px;padding:9px 14px;min-height:44px;font:600 13px "Inter Tight",Inter,sans-serif;cursor:pointer}#spfmt :is(.ft-weg,.ft-gel button,.ft-gel summary):focus-visible{outline:2px solid #2A60FF;outline-offset:2px}'
      +'#spfmt .ft-feed+.wp-cell:not(.ft-feed){grid-column-start:1}#spfmt .ft-feed video,#spfmt .ft-feed img{display:block;width:100%;border-radius:14px;background:#000;box-shadow:0 8px 22px rgba(22,21,15,.16);object-fit:cover}#spfmt .ft-fmeta{display:flex;gap:8px;align-items:center;margin:12px 0 6px}#spfmt .ft-fch{font-size:12px;color:#6E6A60}#spfmt .ft-fhk{display:block;font-size:15px;line-height:1.3}#spfmt .ft-fid{font-size:13.5px;line-height:1.4;color:#45423A;margin:4px 0 0}'
      +'#spfmt .ft-dl{display:inline-flex;white-space:nowrap;align-items:center;gap:6px;margin-top:10px;padding:8px 14px;border-radius:999px;border:1px solid #16150F;color:#16150F;background:#fff;font-size:13px;font-weight:600;text-decoration:none}#spfmt .ft-dl:hover{background:#16150F;color:#fff}#spfmt .ft-dl:focus-visible{outline:2px solid #2A60FF;outline-offset:2px}'
      +'#spfmt .ft-tx{grid-column:1/-1;display:flex;align-items:baseline;gap:12px;flex-wrap:wrap}#spfmt .ft-tx h4{font-size:22px;letter-spacing:-.4px;margin:0}#spfmt .ft-tx p{font-size:15px;line-height:1.4;margin:0;color:#16150F}#spfmt .ft-tx .w-tg{font-size:11px;padding:3px 8px;align-self:center}'
      +'#spfmt .wp-cell .w-hk{font-size:15px}#spfmt .wp-cell .w-id{font-size:13.5px}#spfmt .wp-cell .w-tg{font-size:11px;padding:3px 8px}#spfmt .ft-nr{font-size:12px;font-weight:700;color:#6E6A60;letter-spacing:.06em}'
      +'#spfmt .ft-pl{display:inline-flex;flex-wrap:wrap;gap:6px;align-self:center}#spfmt .ft-pl .w-tg{font-size:12px;padding:4px 10px}#spfmt .ft-pl .ft-sl{background:#F7E65A;color:#16150F}#spfmt .ft-pl .ft-ki{background:#E1DED6;color:#45423A}#spfmt .ft-tx p{flex:0 0 100%;box-sizing:border-box;padding-right:max(0px,calc(100% - 780px));text-wrap:pretty;line-height:1.45}#spfmt .ft-tx p.ft-zi{margin-top:-4px;color:#45423A}#spfmt .ft-tx .ft-zi b{color:#16150F;margin-right:4px}#spfrei .fr-z .ft-wa{margin-top:12px}#spfrei .fr-z .ft-wa p{font-size:14px;line-height:1.45;margin:8px 0 0;color:#45423A}'
      +'@media(max-width:860px){#spfmt .ft-row{grid-template-columns:repeat(2,minmax(0,1fr))}#spfmt .ft-tx{grid-column:1/-1}}').replace(/#spfmt/g,':is(#spfmt,#spfrei,#wkfmt)')
      +'#spfrei .ft-row{grid-template-columns:repeat(auto-fill,minmax(230px,1fr));row-gap:36px}#spfrei .fr-i{font-size:13px;line-height:1.45;color:#5B574D;margin-top:12px;padding-top:12px;border-top:1px solid #E1DED6}#spfrei .fr-i b{display:block;color:#16150F}#spfrei .fr-i .bis{display:block;color:#A3301B;font-weight:600}#spfrei .fr-i p{white-space:pre-line;margin:4px 0 0;color:#16150F}#spfrei .fr-i summary{cursor:pointer;font-weight:600;margin-top:6px}:is(#spfmt,#spfrei) .fr-k{font-size:13px;line-height:1.4;color:#A3301B;margin:8px 0 0;white-space:pre-wrap}#spfrei .fr-ab{margin-top:8px;font-size:13px}#spfrei .fr-ab textarea{display:block;width:100%;box-sizing:border-box;margin:6px 0 8px;border:1px solid #8A8577;border-radius:10px;padding:9px 11px;font:16px/1.4 inherit;font-family:inherit}#spfrei .fr-ae{border:1px solid #A3301B;background:#fff;color:#A3301B;border-radius:999px;font:600 13px/1.2 inherit;font-family:inherit;padding:9px 14px;min-height:38px;cursor:pointer}#spfrei .fr-ae.pri{background:#A3301B;color:#fff}:is(#spfmt,#spfrei) .ft-fg.ae{background:#FDE4DE!important;border-color:#A3301B!important;color:#A3301B!important}#spfrei .fr-t{display:block;font-size:13px;font-weight:700;color:#6E6A60;margin:0 0 8px}#spfrei .ft-fg{font-size:14px!important;padding:9px 18px!important;min-height:40px;background:#2A60FF!important;color:#fff!important}#spfrei .w-tags,#spfrei .ft-fmeta{align-items:center}#spfrei .ft-fg .wp-dot{display:none}#spfrei .ft-fg:hover{background:#1D4FE0}#spfrei .ft-fg.ok{background:#0B7F5C!important;border-color:#0B7F5C}@media(max-width:560px){#spfrei .ft-row{grid-template-columns:minmax(0,1fr)}}:is(#spfmt,#spfrei) :is(.w-tags,.ft-fmeta){flex-wrap:wrap}#spfmt .ft-fg.an{background:#2A60FF;color:#fff}#spfmt .ft-fg.an .wp-dot{background:#fff!important}#spfrei .fr-zu{margin-top:10px;border:1px solid #16150F;background:#fff;color:#16150F;border-radius:999px;padding:9px 14px;min-height:38px;font:600 13px inherit;font-family:inherit;cursor:pointer}';
      document.head.appendChild(s)}
  }
  /* Pastillen je Format: Botschaft (bo) plus Säulen aus der Kanal-DNA (saeule); der Satz dazu steht in was */
  function pillen(t){var b=window.WPMOCK.bo(t.bo);return '<span class="ft-pl"><span class="w-tg" style="--b:'+b.c+'">'+esc(b.n)+'</span>'+(t.saeule||[]).map(function(x){return '<span class="w-tg ft-sl">'+esc(x)+'</span>'}).join('')+(t.ki?'<span class="w-tg ft-ki">KI-Test</span>':'')+'</span>'}
  /* Pitch je Format: was = warum wir es machen, ziel = strategisches Ziel */
  function pitch(t){return (t.was?'<p>'+esc(t.was)+'</p>':'')+(t.ziel?'<p class="ft-zi"><b>Ziel</b> '+esc(t.ziel)+'</p>':'')}
  var KAUS=0; /* 1 = im Tab Freigabe, dort ohne Löschknopf */
  function wAn(id){return window.TEAM&&!KAUS?'<button type="button" class="ft-wk" data-wkan="'+esc(id)+'">Zu Works</button>':''}
  function kachel(t,v){var h=v.gast&&!v.v&&!v.img?gastText(v):kachel0(t,v);return h.replace('<div ','<div data-cid="'+esc(v.id)+'" ').replace(/<\/div>$/,(v.gast?gastZusatz(v.gast):'')+(KAUS?'':'<div class="ft-ac">'+wAn(v.id)+bKnopf(v.id)+wKnopf(v.id,'Löschen')+'</div>')+'</div>')}
  function kachel0(t,v){var M=window.WPMOCK;var p={};for(var k in v)p[k]=v[k];p.f=p.f||'reel';p.bo=p.bo||t.bo;p.st=p.st||'idee';if((p.v||(p.feed&&p.img))&&(p.st==='frei'||p.st==='ok')){p.st=fgSt(p.id,p.st);p._fg=1}p.ch=p.ch||'Instagram Reel';var dl=p.platz?'':(p.dl||p.v||p.img);if(p.feed&&(p.v||p.img)){var b2=M.bo(p.bo);return '<div class="wp-cell ft-vid ft-feed"'+(p._fg?' data-fgid="'+esc(p.id)+'"':'')+'><div class="w-ph">'+(p.v?'<video '+window.LAZYV.attr(p.v)+' style="aspect-ratio:'+esc(p.feed)+'"></video>':'<img src="'+esc(p.img)+'" alt="'+esc(p.hook||'')+'" loading="lazy" style="aspect-ratio:'+esc(p.feed)+'">')+'</div>'+'<div class="ft-fmeta"><span class="w-tg" style="--b:'+b2.c+'">'+esc(b2.n)+'</span><span class="ft-fch">'+esc(p.ch||'')+'</span>'+(p._fg?'<span class="ft-fg"></span>':'')+'</div><b class="ft-fhk">'+esc(p.hook||'')+'</b><p class="ft-fid">'+esc(p.idee||'')+'</p>'+(dl?'<a class="ft-dl" href="'+esc(dl)+'" download="'+esc(dl.split('/').pop())+'">&#8595; '+(p.v?'Video':'Bild')+' herunterladen</a>':'')+'</div>'}return '<div class="wp-cell'+(p.v||p.img?' ft-vid':'')+'"'+(p._fg?' data-fgid="'+esc(p.id)+'"':'')+'>'+M.item(p)+(dl?'<a class="ft-dl" href="'+esc(dl)+'" download="'+esc(dl.split('/').pop())+'">&#8595; '+(/\.(jpe?g|png)$/i.test(dl)?'Bild':'Video')+' herunterladen</a>':'')+'</div>'}
  /* Freigabe (Tab s10, einziger zweiter Tab der Kundenansicht): alle Videos mit Status „frei“ oder „ok“ aus den Format-Ideen */
  function freiListe(){
    var L=[];themen(1).forEach(function(t){(t.videos||[]).forEach(function(v){/* was beim Kunden liegt, bleibt dort */if((v.v||(v.feed&&v.img))&&(v.st==='frei'||v.st==='ok')&&(!(istWeg(v.id)||istWeg(t.id))||/^(an|ok|aend)$/.test(fgSt(v.id,'frei'))))L.push({t:t,v:v,st:fgSt(v.id,v.st)})})});
    return L;
  }
  var FREIDA=false, FRSIG='';
  function rang(x){var p=window.RPLAN&&window.RPLAN.zu(x.v.id);return p?(p.fb&&p.fb<p.d?p.fb:p.d||p.fb||'8'):'9'} /* was zuerst raus muss, steht vorn */
  function freiSig(){return freiListe().filter(function(x){return x.st!=='frei'}).map(function(x){return x.v.id+rang(x)}).join()}
  function freiNeu(){if(!FREIDA||freiSig()===FRSIG||document.querySelector('#spfrei .fr-ab textarea'))return;FREIDA=false;var s=document.getElementById('s10');if(s&&s.offsetParent)freiRender()}
  function freiRender(){
    var el=document.getElementById('spfrei'); if(!el||FREIDA)return;
    var M=window.WPMOCK; if(!M||!FTH){setTimeout(freiRender,300);return}
    if(!window.RPLAN||!window.RPLAN.bereit()){setTimeout(freiRender,300);return}
    FREIDA=true; FRSIG=freiSig(); fmtCss(M);
    var L=freiListe().filter(function(x){return x.st!=='frei'}), offen=L.filter(function(x){return x.st!=='ok'}), ok=L.filter(function(x){return x.st==='ok'});
    function gruppen(l){return '<div class="ft-row">'+l.map(function(x){return '<div class="fr-z"><span class="fr-t" title="'+esc(x.t.was)+'">'+esc(x.t.titel)+'</span>'+(KAUS=1,kachel(x.t,x.v)).replace(/<\/div>$/,'<div class="fr-ab"></div></div>')+'<div class="fr-i" data-fi="'+esc(x.v.id)+'"></div><div class="ft-wa">'+pillen(x.t)+'<p>'+esc(x.t.was)+'</p></div>'+(window.TEAM?'<button type="button" class="fr-zu" data-frueck="'+esc(x.v.id)+'">Zurück in die Ideen</button>':'')+'</div>'}).join('')+'</div>'}
    offen=offen.map(function(x,i){return {x:x,i:i,r:rang(x)}}).sort(function(a,b){return a.r<b.r?-1:a.r>b.r?1:a.i-b.i}).map(function(y){return y.x});
    el.innerHTML='<div class="card span6"><h3>Videos und Motive</h3><p class="hint">Anklicken zum Vergrößern, Videos mit Ton. „Freigeben“ heißt: Wir dürfen es am genannten Tag posten.</p>'+(offen.length?gruppen(offen):'<div class="sp-empty">'+(window.TEAM?'Gerade liegt nichts beim Kunden. In Works bei einem Video auf „Termin und Freigabe“ klicken, dann erscheint es hier.':'Gerade wartet nichts auf eure Freigabe. Neue Videos erscheinen hier automatisch.')+'</div>')+'</div>'
      +(ok.length?'<details class="card span6 rp-fold"><summary><span class="cv" aria-hidden="true">›</span><h3>Schon freigegeben</h3><span class="sm">'+ok.length+(ok.length===1?' Video':' Videos')+'</span></summary>'+gruppen(ok)+'</details>':'');
    KAUS=0; fgButtons(); window.freiInfo();
  }
  /* Code und Tage direkt unter dem Video. Die Tage kommen immer aus dem Redaktionsplan (Karten mit diesem Video), nie von Hand. */
  function codeInfo(){
    document.querySelectorAll('#spfmt [data-cid],#spfrei [data-cid]').forEach(function(c){
      var id=c.getAttribute('data-cid'), kd=!!c.closest('#spfrei'), p=window.RPLAN&&window.RPLAN.bereit()?window.RPLAN.zu(id):null, T=p?p.tage:[];
      var h=(COD[id]?'<b>'+esc(COD[id])+'</b>':'')+'<span>'+(T.length?(kd?T.map(esc).join('<br>'):[p.kurz.length?'Geplant: '+p.kurz.map(esc).join(', '):'',p.vor.length?'Vorschlag: '+p.vor.map(esc).join(', '):''].filter(Boolean).join('<br>')):kd?'Noch ohne Termin im Plan':'')+'</span>';
      var e=c.querySelector('.ft-cd'); if(!e){e=document.createElement('p');e.className='ft-cd';var w=c.querySelector('.w-ph');if(w)w.after(e);else c.prepend(e)}
      if(e._h!==h){e._h=h;e.innerHTML=h}});
  }
  /* Frist und Text zum Post aus der Karte im Redaktionsplan */
  window.freiInfo=function(){
    codeInfo(); freiNeu(); if(window.TEAM){fmtSicht();if(window.WORKS)window.WORKS.render()}
    if(!window.RPLAN)return;
    document.querySelectorAll('#spfrei [data-fi]').forEach(function(el){
      var p=window.RPLAN.zu(el.getAttribute('data-fi')), h=p?(p.bis?'<span class="bis">'+esc(p.bis)+'</span>':'')+(p.cap?'<details open><summary>Text zum Post</summary><p>'+esc(p.cap)+'</p></details>':'<span>Text zum Post folgt.</span>'):'';
      if(el._h!==h){el._h=h;el.innerHTML=h;el.hidden=!h}});
  };
  window.freiRender=freiRender;
  /* Schnittstelle für den Tab Works (static/works.js) */
  function finde(id){var r=null;themen(1).some(function(t){return (t.videos||[]).concat(t.karten||[]).some(function(v){if(v.id===id){r={t:t,v:v};return true}})});return r}
  window.SPX={kachel:function(t,v){fmtCss(window.WPMOCK);KAUS=1;var h=kachel(t,v);KAUS=0;return h},pillen:pillen,pitch:pitch,bereit:function(){return !!(FTH&&window.WPMOCK)},themen:themen,st:function(id){return fgSt(id,'frei')},fg:fgSet,komm:function(id){return (FRG[id]&&FRG[id].k)||''},
    sag:sag,code:function(id){return COD[id]||''},finde:function(id){var r=finde(id);return r&&r.v},thema:function(id){var r=finde(id);return r&&r.t},name:function(id){var r=finde(id);return r?r.v.hook||r.v.titel:'Das Video'},
    neu:function(){zeilen();freiNeu();if(window.rpNeu)window.rpNeu()},endung:endung,gst:function(s){return GST[s]||''},ein:einRender,formatFeld:formatFeld,formatWert:formatWert,
    antwort:function(u){var c=(/\/(?:p|reel|reels)\/([\w-]+)/.exec(u||'')||[])[1];return c?((KOMM&&KOMM.posts)||[]).filter(function(p){return p.url.indexOf('/'+c+'/')>-1})[0]:null}};
  /* Format-Ideen nach Themen (data/social/format_themen.json): Titel, was man sieht, zwei Videos als Reel-Mockup, Trennlinie. */
  /* Ideen ohne Video (Installationen, Events, Kooperationen): Textkarten statt leerer Handys */
  function aktionen(t){var K=t.karten||[];return K.length?'<div class="ft-ak">'+K.map(function(k){return '<article id="'+esc(k.id)+'" data-cid="'+esc(k.id)+'"><span>'+esc(k.art)+'</span><h5>'+esc(k.titel)+'</h5><p>'+esc(k.text)+'</p><div class="ft-ac">'+wAn(k.id)+bKnopf(k.id)+wKnopf(k.id,'Löschen')+'</div></article>'}).join('')+'</div>':''}
  function themenRender(){
    var el=document.getElementById('spfmt'); if(!el)return;
    var M=window.WPMOCK;
    if(!M){el.innerHTML='<p class="sub2">Format-Ideen werden geladen …</p>';setTimeout(themenRender,300);return}
    fmtCss(M);
    if(!themen(1).length){el.innerHTML='<div class="sp-empty">Noch keine Format-Ideen.</div>';return}
    el.innerHTML='<p class="hint" style="margin:0 0 4px">Formate, die gut passen könnten, je Thema mit Videos oder Video-Ideen. Steht etwas fest, geht es mit „Zu Works“ in Arbeit und verschwindet hier.</p><div class="spein" id="spein"></div><div id="spthemen"></div>';
    einRender(document.getElementById('spein'));
    zeilen();
  }
  function zeilen(){
    var el=document.getElementById('spthemen'); if(!el||!window.WPMOCK)return; var n=0;
    el.innerHTML=themen().map(function(t){
        return '<div class="ft-row"'+(t.neu?' data-neu="1"':'')+'><div class="ft-tx"><span class="ft-nr">'+(t.neu?'NEU':String(++n).padStart(2,'0'))+'</span><h4>'+esc(t.titel)+'</h4>'+(t.neu?'':(t.eigen?'':pillen(t))+(window.WORKS?window.WORKS.note(t):'')+wKnopf(t.id,'Format löschen'))+pitch(t)+'</div>'
          +(t.videos||[]).map(function(v){return kachel(t,v)}).join('')+aktionen(t)+'</div>'}).join('')+wegListe();
    fgButtons(); codeInfo();
  }
  var KF={story:'story',karussell:'karussell',reel:'reel',post:'post'};
  function formatRender(f){
    var el=document.getElementById('spfmt'); if(!el)return;
    var M=window.WPMOCK;
    if(!M){el.innerHTML='<p class="sub2">Format-Ideen werden geladen …</p>';setTimeout(function(){formatRender(f)},300);return}
    if(!document.getElementById('spfmt-css')){var s=document.createElement('style');s.id='spfmt-css';s.textContent=M.css+'#spfmt .wp-wk{margin-top:8px}';document.head.appendChild(s)}
    var L=((WPD&&WPD.formate)||[]).map(function(x,i){return {id:'fmt-'+i,f:x[3]||'reel',bo:x[2],hook:x[0],idee:x[1],st:'idee',ch:'Format-Idee aus dem Wochenplan'}});
    ((f&&f.formate)||[]).filter(function(x){return x.regal==='testen'&&x.status!=='pausiert'}).forEach(function(x){
      L.push({id:'fmt-'+x.id,f:KF[x.kanal]||'reel',bo:'marke',hook:x.name,idee:x.beschreibung||x.warum||'',st:'idee',ch:(x.herkunft||'')+(x.quelle?' · Vorbild auf Instagram':'')})});
    if(!L.length){el.innerHTML='<div class="sp-empty">Noch keine Format-Ideen.</div>';return}
    el.innerHTML='<p class="hint" style="margin:0">'+L.length+' Formate, die gut passen könnten. Noch nicht geplant und nicht produziert: als Anregung für neue Ideen.</p>'
      +'<div class="wp-wk">'+L.map(function(p){return '<div class="wp-cell'+(p.v?' ft-vid':'')+'">'+M.item(p)+'</div>'}).join('')+'</div>';
  }
  /* So sieht der Feed mit dem Vorschlag aus: angeheftet, Vorschlag (gestrichelt), schon geplant, schon online */
  function feedGrid(v){
    if(!FEED||!FEED.posts)return '';
    var heute=new Date(); heute.setHours(0,0,0,0); var td=heute.getFullYear()+'-'+String(heute.getMonth()+1).padStart(2,'0')+'-'+String(heute.getDate()).padStart(2,'0');
    var vor=(v.entries||[]).filter(function(e){return IMCH[e.ch]}).map(function(e){return {e:e,vor:true}});
    var gepl=((RP&&RP.entries)||[]).filter(function(e){return e.d&&e.d>=td&&IMCH[e.ch]&&(v.entries||[]).every(function(x){return x.id!==e.id})}).map(function(e){return {e:e,vor:false}});
    var plan=vor.concat(gepl).sort(function(a,b){return (b.e.d+(b.e.t||'')).localeCompare(a.e.d+(a.e.t||''))});
    var pins=FEED.posts.filter(function(p){return p.pin}), rest=FEED.posts.filter(function(p){return !p.pin}).sort(function(a,b){return (b.ts||'').localeCompare(a.ts||'')});
    function real(p){return '<a class="ig-t real" href="'+esc(p.url)+'" target="_blank" rel="noopener">'+(p.img?'<img src="'+esc(p.img)+'" alt="" loading="lazy">':'')+'</a>'}
    function pl(x){var e=x.e,b=BO[e.bo],im=PB[e.id];
      return '<div class="ig-t '+(x.vor?'vor':'plan')+(im?' has':'')+'" style="--b:'+(b?b[1]:'#B8B3A7')+'" title="'+esc(dt(e.d)+' · '+e.ti)+'">'+(im?'<img src="'+esc(im)+'" alt="">':'')
        +'<span class="ig-dt">'+esc(dt(e.d))+'</span><span class="ig-pl"><span>'+esc(e.ti)+'</span><small>'+(x.vor?'Vorschlag':'geplant')+(b?' · '+b[0]:'')+'</small></span></div>'}
    return '<aside class="sp-feed" aria-label="Feed-Vorschau mit Vorschlag"><div class="ig"><div class="ig-top"><span>So sieht der Feed aus</span><small>@'+esc(FEED.handle||'edeka.berlin')+'</small></div>'
      +'<div class="ig-g">'+pins.map(real).join('')+plan.map(pl).join('')+rest.map(real).join('')+'</div>'
      +'<div class="ig-lg"><span><i style="outline:2px dashed #16150F;outline-offset:-2px;background:#fff"></i>Vorschlag</span><span><i style="background:#E9EEFF;box-shadow:inset 0 0 0 2px #2A60FF"></i>schon geplant</span><span><i style="background:#8A8577"></i>schon online</span></div>'
      +'<p class="ig-hint">Reels, Feed-Posts und Aktionen; Stories und TikTok erscheinen nicht im Raster. Bild für eine Kachel: Datei mit der Karten-ID in img/plan/ legen.</p></div></aside>';
  }

  /* Ideen-Werkstatt pro Woche. Standard: nächste Woche. Fixieren/Verwerfen wird im Browser gesammelt und mit
     „Auswahl speichern“ bzw. „Neue Ideen“ als Auftrag (GitHub-Issue „Ideen: …“) übergeben; .github/workflows/ideen.yml führt ihn aus. */
  var ID=null, IDF='alle', IW=null, ISEL={}, IFOK='', REPO='https://github.com/lagosito/edeka-instagram-dashboard';
  try{ISEL=JSON.parse(localStorage.getItem('edeka-ideen-auswahl')||'{}')}catch(e){ISEL={}}
  function isave(){try{localStorage.setItem('edeka-ideen-auswahl',JSON.stringify(ISEL))}catch(e){}}
  function wkey(d){var t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));var dn=(t.getUTCDay()+6)%7;t.setUTCDate(t.getUTCDate()-dn+3);var j=t.getUTCFullYear(),f=new Date(Date.UTC(j,0,4));var w=1+Math.round(((t-f)/864e5-3+((f.getUTCDay()+6)%7))/7);return j+'-W'+String(w).padStart(2,'0')}
  function wmon(key){var p=key.split('-W'),j=+p[0],w=+p[1],f=new Date(j,0,4),m=new Date(f);m.setDate(f.getDate()-((f.getDay()+6)%7)+(w-1)*7);return m}
  function wshift(key,n){var m=wmon(key);m.setDate(m.getDate()+7*n);return wkey(m)}
  function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
  function istat(i){return ISEL[i.id]||(i._arch?'archiv':(i.status||'offen'))}
  function arch(w){return ((w&&w.archiv)||[]).map(function(i){var x={};for(var k in i)x[k]=i[k];x._arch=true;return x})}
  /* Knopf -> edeka-ideen.vercel.app/api/ideen startet .github/workflows/ideen.yml; das Dashboard wartet hier auf ideen.json.
     Klappt der Dienst nicht, bleibt der alte Weg über ein GitHub-Issue als Ersatz. */
  var API='https://edeka-ideen.vercel.app/api/ideen', IBUSY=null, IFEHLER='';
  function auftragBody(neu){
    var w=(ID&&ID.wochen&&ID.wochen[IW])||{ideen:[]}, fx=[],vw=[],of=[];
    w.ideen.concat(arch(w)).forEach(function(i){var s=ISEL[i.id],b=i._arch?'archiv':(i.status||'offen');if(!s||s===b)return;(s==='fixiert'?fx:s==='verworfen'?vw:of).push(i.id)});
    return {woche:IW,fokus:IFOK,fixiert:fx,verworfen:vw,offen:of,neu:!!neu};
  }
  function auftragGithub(body){
    var neu=body.neu, kw=+body.woche.split('-W')[1];
    var txt='Auftrag aus dem Dashboard (Ideen-Werkstatt). Einfach unten auf „Create“ klicken; nach etwa zwei Minuten stehen die Ideen im Dashboard.\n\n'
      +(neu?'Neue Ideen für KW '+kw+(body.fokus?', Fokus: '+body.fokus:'')+'. Fixierte Ideen bleiben.':'Auswahl für KW '+kw+' speichern.')+'\n\n```json\n'+JSON.stringify(body)+'\n```';
    var url=REPO+'/issues/new?title='+encodeURIComponent('Ideen: KW '+kw+(neu?' neu erzeugen':' Auswahl speichern'))+'&body='+encodeURIComponent(txt);
    var a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();a.remove();
  }
  /* Fixieren/Verwerfen speichert automatisch (4 s nach dem letzten Klick) für alle, nicht nur in diesem Browser. */
  var ITIMER=null;
  function autoSave(){clearTimeout(ITIMER);ITIMER=setTimeout(function(){if(IBUSY){autoSave();return}var b=auftragBody(false);if(b.fixiert.length||b.verworfen.length||b.offen.length)auftrag(false,true)},4000)}
  function auftrag(neu,auto){
    if(IBUSY)return;
    var body=auftragBody(neu), wk=body.woche, vorher=JSON.stringify((ID&&ID.wochen&&ID.wochen[wk])||null);
    IBUSY={woche:wk,neu:!!neu,t0:Date.now(),msg:neu?'Neue Ideen werden erzeugt, das dauert etwa 2–3 Minuten. Du kannst die Seite offen lassen.':'Auswahl wird gespeichert …',fehler:''};
    ideenRender();
    window.EDSEND(API,body)
      .then(function(r){if(r.status!==202)throw new Error('status '+r.status);warte(wk,vorher,body)})
      .catch(function(){IBUSY=null;if(auto){IFEHLER='Automatisch speichern hat nicht geklappt. Bitte „Auswahl speichern“ klicken.';ideenRender();return}ideenRender();auftragGithub(body)});
  }
  function warte(wk,vorher,body){
    if(!IBUSY)return;
    if(Date.now()-IBUSY.t0>9*60*1000){IBUSY.fehler='Das dauert länger als üblich. Lade die Seite in ein paar Minuten neu.';IBUSY.msg='';ideenRender();setTimeout(function(){IBUSY=null;ideenRender()},15000);return}
    setTimeout(function(){
      fetch('data/social/ideen.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(j){
        var jetzt=JSON.stringify((j&&j.wochen&&j.wochen[wk])||null);
        if(j&&jetzt!==vorher){
          ID=j;
          var w=j.wochen[wk]||{ideen:[]};w.ideen.forEach(function(i){if(ISEL[i.id]&&ISEL[i.id]===(i.status||'offen'))delete ISEL[i.id]});
          if(body.neu)w.ideen.forEach(function(i){if(ISEL[i.id]&&!i.status)delete ISEL[i.id]});
          (w.archiv||[]).forEach(function(i){if(ISEL[i.id]==='archiv')delete ISEL[i.id]});
          isave();IBUSY=null;IFEHLER='';ideenRender();autoSave();
        }else{var s=Math.round((Date.now()-IBUSY.t0)/1000);IBUSY.msg=(IBUSY.neu?'Neue Ideen werden erzeugt':'Auswahl wird gespeichert')+' … ('+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+' Min.)';ideenRender();warte(wk,vorher,body)}
      }).catch(function(){warte(wk,vorher,body)});
    },15000);
  }
  var ISELID=null, ART=null, DNW=['Mo','Di','Mi','Do','Fr','Sa','So'], CHN={reel:'Instagram Reel',karussell:'Instagram Feed',story:'Instagram Story',tiktok:'TikTok',whatsapp:'WhatsApp',aktion:'Gewinnspiel / Aktion'};
  function rpbo(k){var b=BO[k];return b?'<span class="rp-bo" style="--b:'+b[1]+'"><i></i>'+esc(b[0])+'</span>':''}
  function dmy(d){return d.slice(8)+'.'+d.slice(5,7)+'.'}
  function ideenRender(){
    var el=document.getElementById('spideen'); if(!el)return;
    var kz=(ID&&ID.konzepte&&ID.konzepte.length?ID.konzepte:(KZ&&KZ.konzepte)||[]), kn={}; kz.forEach(function(k){kn[k.id]=k.name});
    if(!IW){var n=new Date();n.setDate(n.getDate()+7);IW=wkey(n)}
    var w=(ID&&ID.wochen&&ID.wochen[IW])||null, list=w?w.ideen:[], mo=wmon(IW), tage=[];
    for(var j=0;j<7;j++){var x=new Date(mo);x.setDate(mo.getDate()+j);tage.push(iso(x))}
    var kw=+IW.split('-W')[1], heute=wkey(new Date()), td=iso(new Date());
    var vor=(ID&&ID.fokus_vorlagen)||[];
    var nf=list.filter(function(i){return istat(i)==='fixiert'}).length, nv=list.filter(function(i){return istat(i)==='verworfen'}).length;
    var ar=arch(w), dirty=list.some(function(i){return ISEL[i.id]&&ISEL[i.id]!==(i.status||'offen')})||ar.some(function(i){return ISEL[i.id]&&ISEL[i.id]!=='archiv'});
    var gepl=((RP&&RP.entries)||[]).filter(function(e){return e.d&&e.d>=tage[0]&&e.d<=tage[6]});
    var aw=ART&&ART.weeks&&ART.weeks[IW];
    var h='<p class="hint" style="margin-top:0">Diese Ideen erzeugt die KI automatisch, jeden Montag für die nächste Woche oder sofort über „Neue Ideen“. Grundlage sind unsere Konzepte, kombiniert mit dem, was bei @edeka.berlin wirkt, was andere zeigen und was in den Kommentaren gefragt wird. Gestrichelt = Idee, ausgegraut = schon im Redaktionsplan. Idee anklicken, fixieren oder verwerfen, dann neue erzeugen: Fixierte bleiben.</p>'
      +'<div class="sp-wbar"><div class="rp-nav"><button type="button" data-iw="-1" aria-label="Vorige Woche">←</button><b aria-live="polite">KW '+kw+' · '+dmy(tage[0])+'–'+dmy(tage[6])+'</b><button type="button" data-iw="1" aria-label="Nächste Woche">→</button>'
      +(IW!==wshift(heute,1)?'<button type="button" data-iw="0">Nächste Woche</button>':'')+'</div>'
      +(IBUSY?'<button type="button" class="sp-pri" disabled aria-busy="true">'+(IBUSY.neu?'Ideen werden erzeugt …':'Wird gespeichert …')+'</button>':'<button type="button" class="sp-pri" data-ia="neu">Neue Ideen für KW '+kw+'</button>'+(dirty?'<button type="button" class="sp-sec" data-ia="save">Auswahl speichern</button>':''))+'</div>'
      +(!IBUSY&&IFEHLER?'<p class="rp-wnote" role="status" style="color:#B42318"><b>'+esc(IFEHLER)+'</b></p>':'')+(IBUSY&&(IBUSY.msg||IBUSY.fehler)?'<p class="rp-wnote" role="status" aria-live="polite" style="color:'+(IBUSY.fehler?'#B42318':'#2A60FF')+'"><b>'+esc(IBUSY.fehler||IBUSY.msg)+'</b>'+(IBUSY.woche!==IW?' (KW '+(+IBUSY.woche.split('-W')[1])+')':'')+'</p>':'')
      +'<p class="rp-wnote"><b>KW '+kw+'</b> · '+dmy(tage[0])+'–'+dmy(tage[6])+tage[6].slice(0,4)+(IW===heute?' · diese Woche':IW===wshift(heute,1)?' · nächste Woche':'')+(list.length?' · '+list.length+' Ideen, '+nf+' fixiert, '+nv+' verworfen':'')+'</p>'
      +(aw?'<p class="rp-ars"><b>Artikel KW '+aw.kw+':</b>'+aw.arts.filter(function(a){return a.k.indexOf('social')>-1}).map(function(a){return a.p+' '+esc(a.n)}).join(' · ')+(aw.hz?' · Handzettel: '+(typeof aw.hz==='string'?[{t:'PDF',u:aw.hz}]:aw.hz).map(function(x){return '<a href="'+esc(x.u)+'" target="_blank" rel="noopener">'+esc(x.t)+'</a>'}).join(' · '):'')+'</p>':'');
    var ohne=list.filter(function(i){return !i.tag||tage.indexOf(i.tag)<0});
    h+='<div class="rp-wk">';
    tage.forEach(function(d,j){
      var ids=list.filter(function(i){return i.tag===d}), pl=gepl.filter(function(e){return e.d===d});
      h+='<div class="rp-wd'+(j>4?' we':'')+(d===td?' today':'')+'"><div class="rp-wh"><small>'+DNW[j]+'</small><b>'+dmy(d)+'</b></div>'
        +ids.map(ichip).join('')
        +pl.map(function(e){return '<div class="rp-ev rp-'+esc(e.ch)+' sp-gepl" title="Schon im Redaktionsplan">'+rpbo(e.bo)+'<em>'+(e.t?esc(e.t)+' · ':'')+esc(CHN[e.ch]||e.ch)+'</em>'+esc(e.ti)+'</div>'}).join('')
        +((ids.length||pl.length)?'':'<span class="rp-wn">nichts geplant</span>')+'</div>';
    });
    h+='</div>';
    if(ohne.length)h+='<p class="rp-wnote" style="margin-top:12px"><b>Ohne Tag</b></p><div class="sp-ohne">'+ohne.map(ichip).join('')+'</div>';
    if(!list.length)h+='<div class="sp-empty" style="margin-top:12px">Für KW '+kw+' gibt es noch keine Ideen. „Neue Ideen“ erzeugt sie jetzt, sonst entstehen sie automatisch am Montag davor.</div>';
    if(ar.length)h+='<details class="sp-arch"'+(ar.some(function(i){return i.id===ISELID})?' open':'')+'><summary><b>Frühere Ideen dieser Woche ('+ar.length+')</b> <span class="sub2">bei „Neue Ideen“ ersetzt, nichts geht verloren. Anklicken, dann fixieren oder zurück in die Woche holen.</span></summary><div class="sp-ohne">'+ar.map(ichip).join('')+'</div></details>';
    var sel=list.concat(ar).filter(function(i){return i.id===ISELID})[0];
    if(sel){var st=istat(sel);
      h+='<div class="sp-idet" style="--b:'+(BO[sel.botschaft]||['','#B8B3A7'])[1]+'"><div class="mt">'+tag(sel.kanal)+bo(sel.botschaft)+'<span class="sp-chip">'+esc(kn[sel.konzept]||sel.konzept||'')+'</span>'+(sel.tag?'<span class="sub2">'+esc(dt(sel.tag))+'</span>':'')+'</div>'
        +'<b class="t">'+esc(sel.titel)+'</b>'+(sel.hook?'<span class="hk">„'+esc(sel.hook)+'“</span>':'')+'<p>'+esc(sel.mechanik)+'</p>'
        +(sel.caption?'<div><i>Caption-Entwurf</i><div class="cap">'+esc(sel.caption)+'</div></div>':'')
        +(sel.warum?'<div><i>Warum</i>'+esc(sel.warum)+'</div>':'')
        +'<div><i>Produktion</i>'+esc(WEG[sel.produktion]||sel.produktion||'–')+(sel.aufwand?' · Aufwand '+esc(sel.aufwand):'')+'</div>'
        +((sel.klaeren&&sel.klaeren.length)?'<span class="sp-st2 z" style="align-self:flex-start">Zu klären: '+sel.klaeren.map(esc).join(' · ')+'</span>':'')
        +'<div class="sp-ib"><button type="button" data-is="'+esc(sel.id)+'" data-to="'+(st==='fixiert'?'offen':'fixiert')+'" class="'+(st==='fixiert'?'on':'')+'" aria-pressed="'+(st==='fixiert')+'">'+(st==='fixiert'?'✓ Fixiert':'Fixieren')+'</button>'
        +(sel._arch?(st!=='offen'?'<button type="button" data-is="'+esc(sel.id)+'" data-to="offen">Zurück in die Woche</button>':'<button type="button" data-is="'+esc(sel.id)+'" data-to="archiv">Im Archiv lassen</button>'):'<button type="button" data-is="'+esc(sel.id)+'" data-to="'+(st==='verworfen'?'offen':'verworfen')+'">'+(st==='verworfen'?'Zurückholen':'Verwerfen')+'</button>')+'</div></div>'}
    h+='<details class="sp-fokus"'+(IFOK?' open':'')+'><summary><b>Fokus für neue Ideen</b> <span class="sub2">(optional)</span></summary><div class="sp-fl">'+vor.map(function(v){return '<button type="button" data-ifv="'+esc(v)+'" class="'+(IFOK===v?'on':'')+'">'+esc(v.split(':')[0])+'</button>'}).join('')+'</div>'
      +'<input id="spfok" type="text" maxlength="300" placeholder="Eigener Fokus, z. B. „Silvester-Party mit Rotkäppchen“" value="'+esc(IFOK)+'" aria-label="Eigener Fokus"></details>'
      +'<p class="sub2" style="margin:10px 0 0">„Neue Ideen“ erzeugt die Ideen direkt hier, nach ca. 2–3 Min. sind sie da. Fixierte Ideen bleiben.'+(w&&w.modell?' Zuletzt erzeugt mit '+esc(w.modell)+(w.fokus?', Fokus: '+esc(w.fokus):'')+'.':'')+'</p>';
    el.innerHTML=h;
  }
  function ichip(i){var st=istat(i);
    return '<button type="button" class="rp-ev rp-'+esc(i.kanal)+' sp-ich '+st+(ISELID===i.id?' sel':'')+'" data-isel="'+esc(i.id)+'" aria-pressed="'+(ISELID===i.id)+'">'+rpbo(i.botschaft)
      +'<em>'+(st==='fixiert'?'✓ fixiert · ':st==='verworfen'?'verworfen · ':st==='archiv'?'früher · ':i._arch?'kommt zurück · ':'Idee · ')+esc(CHN[i.kanal]||i.kanal)+'</em>'+esc(i.titel)+(i.hook?'<small>„'+esc(i.hook)+'“</small>':'')+'</button>'}
  document.addEventListener('click',function(ev){var t=ev.target.closest&&ev.target.closest('[data-idf],[data-iw],[data-ifv],[data-ia],[data-is],[data-isel]');if(!t||!document.getElementById('spideen')||!document.getElementById('spideen').contains(t))return;
    if(t.hasAttribute('data-idf'))IDF=t.getAttribute('data-idf');
    else if(t.hasAttribute('data-iw')){var st=+t.getAttribute('data-iw');IW=st===0?wshift(wkey(new Date()),1):wshift(IW,st);ISELID=null}
    else if(t.hasAttribute('data-isel')){var id=t.getAttribute('data-isel');ISELID=ISELID===id?null:id}
    else if(t.hasAttribute('data-ifv')){var v=t.getAttribute('data-ifv');IFOK=IFOK===v?'':v}
    else if(t.hasAttribute('data-is')){ISEL[t.getAttribute('data-is')]=t.getAttribute('data-to');isave();autoSave()}
    else if(t.hasAttribute('data-ia')){var fi=document.getElementById('spfok');if(fi)IFOK=fi.value.trim();auftrag(t.getAttribute('data-ia')==='neu');return}
    ideenRender()});
  document.addEventListener('input',function(ev){if(ev.target&&ev.target.id==='spfok')IFOK=ev.target.value});

  document.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('[data-spplay]');if(!b)return;var f=vidZu(b.getAttribute('data-spplay'));if(f)vpOpen(f.src||f.img,!f.src)});
  function vidZu(id){var r=null;if(id)themen(1).forEach(function(t){(t.videos||[]).forEach(function(v){if(v.id===id)r={src:v.v||'',img:v.img||''}})});return r}
  function plan(v){
    if(!v)return '<h3>Monatsvorschlag</h3><div class="sp-empty">Der nächste Vorschlag entsteht am 20. für den Folgemonat. Bereits Geplantes von Playpoint und EDEKA bleibt dabei unverändert.</div>';
    var m=v.monat.split('-'), mn=new Date(+m[0],+m[1]-1,1).toLocaleDateString('de-DE',{month:'long',year:'numeric'});
    var e=v.entries||[], byBo={}; e.forEach(function(x){byBo[x.bo]=(byBo[x.bo]||0)+1});
    var h='<h3>Monatsvorschlag '+esc(mn)+'</h3><p class="hint">'+(v.status==='uebernommen'?'Im Redaktionsplan übernommen.':'Vorschlag, noch nicht im Redaktionsplan.')+' '+(v.mischung?'Eine Mischung aus Formaten, die wir schon haben, und neuen Ideen.':e.length+' neue Assets.')+' Zusätzlich zu '+(v.bereits_geplant||[]).length+' Karten, die schon im Plan stehen. Karte anklicken für Video, Caption und Produktion.</p>'
      +(v.mischung?'<div class="sp-mix"><span class="ha"><b>'+v.mischung.vorhanden+'</b> haben wir schon</span><span class="ne"><b>'+v.mischung.neu+'</b> neue Ideen</span></div>':'')
      +(v.ziel?'<p style="font-size:17px;line-height:1.45;margin:0 0 10px">'+esc(v.ziel)+'</p>':'')
      +'<div style="display:flex;flex-wrap:wrap;gap:12px;margin-bottom:6px">'+Object.keys(BO).map(function(k){return bo(k)+' <b style="font-size:13px">'+(byBo[k]||0)+'</b>'}).join('')+'</div>';
    h+='<div class="sp-split"><div>';
    var wk={}; e.forEach(function(x){var d=new Date(x.d+'T12:00:00'), mo=new Date(d); mo.setDate(d.getDate()-((d.getDay()+6)%7)); var k=mo.toISOString().slice(0,10);(wk[k]=wk[k]||[]).push(x)});
    Object.keys(wk).sort().forEach(function(k){
      var sch=(v.wochen||[]).filter(function(w){return w.montag===k})[0];
      h+='<div class="sp-wk"><b>Woche ab '+esc(dt(k))+'</b>'+(sch&&sch.schwerpunkt?' · '+esc(sch.schwerpunkt):'')+'</div>';
      wk[k].sort(function(a,b){return (a.d+(a.t||'')).localeCompare(b.d+(b.t||''))}).forEach(function(x){
        var fv=vidZu(x.vid), da=x.art==='vorhanden';
        h+='<details class="sp-e"><summary><span><b>'+esc(dt(x.d))+'</b>'+(x.t?' '+esc(x.t):'')+'</span><span class="ch">'+tag(x.ch)+'</span><span>'+(x.art?'<span class="sp-art '+(da?'ha':'ne')+'">'+(da?({fertig:'Video fertig',entwurf:'Entwurf da',idee:'Unsere Idee'}[x.stand]||'Haben wir'):'Neu')+'</span> ':'')+'<b>'+(da&&x.format?esc(x.format)+': ':'')+esc(x.ti)+'</b>'+(x.hook&&!da?' <span class="sub2">„'+esc(x.hook)+'“</span>':'')+'</span><span style="display:flex;gap:8px;align-items:center">'+bo(x.bo)+'<span class="sp-st2'+(x.st==='z'?' z':'')+'">'+(x.st==='z'?'Zu klären':'Bereit')+'</span></span></summary><div class="bd">'
          +(fv&&(fv.src||fv.img)?'<div><button type="button" class="sp-play" data-spplay="'+esc(x.vid)+'">'+(fv.src?'▶ Video ansehen':'Vorlage ansehen')+'</button></div>':'')
          +(x.de?'<p>'+esc(x.de)+'</p>':'')
          +(x.caption?'<div><i>Caption</i><div class="cap">'+esc(x.caption)+'</div></div>':'')
          +((x.skript&&x.skript.length)?'<div><i>Skript</i><table>'+x.skript.map(function(r){return '<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td></tr>'}).join('')+'</table></div>':'')
          +((x.slides&&x.slides.length)?'<div><i>Slides</i><table>'+x.slides.map(function(r){return '<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td></tr>'}).join('')+'</table></div>':'')
          +(x.produktion?'<div><i>Produktion</i>'+esc(WEG[x.produktion.weg]||x.produktion.weg)+(x.produktion.notiz?': '+esc(x.produktion.notiz):'')+'</div>':'')
          +(x.ar?'<div><i>Artikel</i>'+esc([].concat(x.ar).join(' · '))+'</div>':'')
          +(x.format?'<div><i>Format</i>'+esc(x.format)+(x.regal==='testen'?' (Test)':'')+'</div>':'')
          +(x.warum?'<div><i>Warum</i>'+esc(x.warum)+'</div>':'')
          +((x.klaeren&&x.klaeren.length)?'<div><i>Zu klären</i>'+x.klaeren.map(esc).join(' · ')+'</div>':'')
          +'</div></details>'});
    });
    h+='</div>'+feedGrid(v)+'</div>';
    if((v.drehtage||[]).length)h+='<h4>Drehtage</h4><ul class="sp-l">'+v.drehtage.map(function(d){return '<li><b>'+esc(dt(d.datum))+'</b> '+esc(d.was)+'</li>'}).join('')+'</ul>';
    if((v.anlaesse||[]).length)h+='<details><summary class="sub2" style="cursor:pointer;margin-top:12px">Geprüfte Anlässe ('+v.anlaesse.length+')</summary><ul class="sp-l">'+v.anlaesse.map(function(a){return '<li>'+esc(a.datum)+' '+esc(a.name)+': '+esc(a.plan)+'</li>'}).join('')+'</ul></details>';
    return h;
  }

  function start(){
    if(!document.getElementById('sp'))return;
    var s=document.createElement('style'); s.textContent=CSS.replace(/#sp(?![a-z-])/g,':is(#sp,#spana,#spwett)'); document.head.appendChild(s);
    Promise.all(['data/social/analyse.json','data/social/woche_aktuell.json','data/social/formate.json','data/social/vorschlag_aktuell.json','data/social/stimme.json','data/feed_edeka_berlin.json','data/redaktionsplan.json','data/social/plan_bilder.json','data/social/ideen.json','data/social/konzepte.json','data/artikelplanung.json','data/social/wochenplan.json','data/social/format_themen.json','data/social/freigaben.json','data/social/mechaniken.json','data/social/gast_ideen.json','data/social/geloescht.json','data/social/codes.json','data/social/works.json','data/comments_berlin.json'].map(get))
      .then(function(r){FEED=r[5];RP=r[6];PB=(r[7]&&r[7].bilder)||{};ID=r[8];KZ=r[9];ART=r[10];WPD=r[11];FTH=r[12];FRG=(r[13]&&r[13].freigaben)||{};FRGROH=JSON.stringify(FRG);MECH=r[14];gastSetz(r[15],r[16]);COD=(r[17]&&r[17].codes)||{};if(window.WORKS)window.WORKS.lade(r[18]);KOMM=r[19];if(window.rpNeu)window.rpNeu();render(r[0],r[1],r[2],r[3],r[4])});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
