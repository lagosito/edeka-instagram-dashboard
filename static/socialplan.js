/* Social-Plan @edeka.berlin: was wirkt, diese Woche, bei anderen abschauen, Formate, Monatsvorschlag.
   Daten: data/social/*.json (scripts/social_plan.py, täglich bzw. montags und am 20. per GitHub Action).
   Maßstab überall: der normale Beitrag des eigenen Kontos (Median). Ab 2x stark, bis 0,5x schwach. */
(function(){
  var CSS = ''
  + '#sp .sp-big{font-size:34px;line-height:1.12;font-weight:700;letter-spacing:-1px;margin:4px 0 18px;max-width:900px}'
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
  + '#sp details.sp-e>summary{list-style:none;cursor:pointer;display:grid;grid-template-columns:86px 120px minmax(0,1fr) auto;gap:10px;align-items:center;padding:10px 12px;font-size:13.5px}'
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
  + '@media(max-width:1100px){#sp .sp-split{grid-template-columns:1fr}#sp .sp-feed{position:static;max-height:none}}'
  + '#sp .sp-fl{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}#sp .sp-fl button{font:inherit;font-size:13px;font-weight:600;border:0;border-radius:999px;padding:7px 13px;background:#fff;color:#3E3B33;cursor:pointer;min-height:36px}'
  + '#sp .sp-fl button.on{background:#16150F;color:#fff}#sp .sp-fl button:focus-visible{outline:3px solid #2A60FF;outline-offset:2px}'
  + '#sp .sp-ideen{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:10px}'
  + '#sp .sp-idee{background:#fff;border-radius:12px;padding:13px 14px;display:flex;flex-direction:column;gap:7px;font-size:13.5px;line-height:1.45;color:#3E3B33;border-top:4px solid var(--b)}'
  + '#sp .sp-idee b.t{font-size:15.5px;color:#16150F;line-height:1.3}#sp .sp-idee .hk{color:#16150F;font-weight:600}'
  + '#sp .sp-idee .mt{display:flex;flex-wrap:wrap;gap:6px;align-items:center}'
  + '#sp .sp-kz{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 14px}#sp .sp-kz span{background:#fff;border-radius:999px;padding:5px 11px;font-size:12.5px}#sp .sp-kz b{color:#16150F}'
  + '#sp ul.sp-l{margin:0;padding-left:18px;font-size:14px;line-height:1.55;color:#3E3B33}'
  + '@media(max-width:900px){#sp .sp-stats{grid-template-columns:1fr 1fr}#sp .sp-cols{grid-template-columns:1fr}#sp .sp-bar{grid-template-columns:110px minmax(0,1fr) 80px}'
  + '#sp details.sp-e>summary{grid-template-columns:70px minmax(0,1fr) auto}#sp details.sp-e>summary .ch{display:none}#sp .sp-big{font-size:26px}}';
  var CH = {reel:['Instagram Reel','rp-reel'],karussell:['Instagram Feed','rp-karussell'],story:['Instagram Story','rp-story'],tiktok:['TikTok','rp-tiktok'],whatsapp:['WhatsApp','rp-whatsapp'],aktion:['Gewinnspiel / Aktion','rp-aktion']};
  var BO = {frequenz:['Frequenz','#E8590C'],app:['App','#7048E8'],frische:['Frische','#0CA678'],region:['Regionalität','#8B5E34']};
  var WEG = {dreh:'Echter Dreh / Foto','ki-video':'KI-Video (Seedance 2.5)',design:'Design'};
  var WT = ['So','Mo','Di','Mi','Do','Fr','Sa'];
  var KZ=null, FEED=null, RP=null, PB={}, IMCH={reel:1,karussell:1,aktion:1};

  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function xs(v){return v==null?'–':(Math.round(v*10)/10).toLocaleString('de-DE')+'x'}
  function num(v){return v==null?'–':Number(v).toLocaleString('de-DE')}
  function dt(iso){if(!iso)return'';var d=new Date(iso.length<=10?iso+'T12:00:00':iso);return WT[d.getDay()]+' '+d.getDate()+'.'+(d.getMonth()+1)+'.'}
  function get(p){return fetch(p,{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).catch(function(){return null})}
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
    if(!a){el.innerHTML='<div class="card span6"><div class="sp-empty">Noch keine Auswertung. Sie entsteht beim nächsten automatischen Lauf.</div></div>';return}
    var posts=a.woche.posts||[], n=function(u){return posts.filter(function(p){return p.urteil===u}).length};
    var h='';
    // 1. Kernsatz
    h+='<div class="card blue span6"><h3>Was bei @edeka.berlin wirkt</h3><p class="hint">Jeder Beitrag wird mit einem normalen Beitrag von @edeka.berlin verglichen, nicht mit anderen Konten. Stand: '+esc(dt(a.stand))+'</p>'
      +'<div class="sp-big">'+esc((w&&w.kernsatz)||a.kernsatz)+'</div><div class="sp-stats">'
      +'<div class="sp-st"><b>'+num(a.normal)+'</b><span>Interaktionen hat ein normaler Beitrag (Median, Likes + Kommentare). Das ist der Maßstab „1x“.</span></div>'
      +'<div class="sp-st"><b>'+num(a.beitraege)+'</b><span>Beiträge der letzten 90 Tage ausgewertet'+(a.fruehes_signal?' (frühes Signal)':'')+'.</span></div>'
      +'<div class="sp-st"><b>'+n('stark')+' / '+posts.length+'</b><span>Beiträge dieser Woche mit mindestens 2x normal.</span></div>'
      +'<div class="sp-st"><b>'+n('schwach')+' / '+posts.length+'</b><span>Beiträge dieser Woche mit höchstens halb so viel wie normal.</span></div>'
      +'</div></div>';
    // 2. Diese Woche
    var why={}; ((w&&w.eigen)||[]).forEach(function(e){why[e.url]=e.warum});
    h+='<div class="card span6"><h3>Diese Woche</h3><p class="hint">'+esc(dt(a.woche.von))+' bis '+esc(dt(a.woche.bis))+' · Die Zahl zeigt das Vielfache eines normalen Beitrags. Gelb = auffällig hoch, prüfen, ob beworben.</p>'
      +(posts.length?'<div class="sp-tiles">'+posts.map(function(p){
        return '<a class="sp-tile" href="'+esc(p.url)+'" target="_blank" rel="noopener"><div class="im" style="'+(p.img?'background-image:url('+esc(p.img)+')':'')+'"><span class="sp-u '+(p.urteil==='prüfen'?'pruefen':esc(p.urteil))+'">'+xs(p.multiple)+' · '+esc(ulabel(p.urteil))+'</span></div>'
          +'<div class="tx"><b>'+esc(dt(p.datum))+' · '+esc(p.format)+'</b>'+esc(why[p.url]||p.caption_anfang)+'</div></a>'}).join('')+'</div>':'<div class="sp-empty">Diese Woche noch keine Beiträge erfasst.</div>')
      +((w&&w.erkenntnisse&&w.erkenntnisse.length)?'<h4>Was wir daraus mitnehmen</h4><ul class="sp-l">'+w.erkenntnisse.map(function(e){return '<li>'+esc(e.text)+' '+bo(e.botschaft)+'</li>'}).join('')+'</ul>':'')
      +((w&&w.post_ideen_aus_kommentaren&&w.post_ideen_aus_kommentaren.length)?'<h4>Post-Ideen aus den Kommentaren</h4><ul class="sp-l">'+w.post_ideen_aus_kommentaren.map(function(t){return '<li>'+esc(t)+'</li>'}).join('')+'</ul>':'')
      +'</div>';
    // 3. Was wirkt + Botschaften
    var wi=a.wirkt||{};
    h+='<div class="card span3"><h3>Was wirkt</h3><p class="hint">Balken = Vielfaches eines normalen Beitrags, Strich = normal. Blau = mindestens 1,5x. Grau = zu wenige Beiträge für eine Aussage.</p>'
      +'<h4>Format</h4>'+bars(wi.format||[])+'<h4>Tageszeit</h4>'+bars(wi.tageszeit||[])+'<h4>Thema</h4>'+bars(wi.thema||[],5)
      +((wi.caption&&wi.caption.length)?'<h4>Caption</h4>'+bars(wi.caption,4):'')+'</div>';
    var bb=(a.botschaften||[]).map(function(b){return {gruppe:(BO[b.botschaft]||[b.botschaft])[0],multiple:b.multiple,beitraege:b.beitraege,belastbar:b.beitraege>=2}});
    h+='<div class="card span3"><h3>Botschaften 2027</h3><p class="hint">Wie oft jede Botschaft in den letzten 90 Tagen vorkam und wie sie lief. Automatisch zugeordnet; '+num(a.ohne_botschaft)+' Beiträge ohne klare Botschaft.</p>'+bars(bb)
      +'<h4>Formate</h4><div class="sp-cols"><div><small class="sub2">Bewährt bei uns</small>'+((f&&f.formate)||[]).filter(function(x){return x.regal==='bewaehrt'}).map(function(x){return '<div class="sp-f"><b>'+esc(x.name)+'</b><small>'+(x.multiple?xs(x.multiple)+' normal · '+x.beitraege+' Beiträge':esc(x.herkunft||''))+'</small></div>'}).join('')
      +'</div><div><small class="sub2">Zum Testen</small>'+((f&&f.formate)||[]).filter(function(x){return x.regal==='testen'&&x.status!=='pausiert'}).map(function(x){return '<div class="sp-f"><b>'+esc(x.name)+'</b><small>'+esc({kandidat:'Kandidat aus dem Wochencheck',startformat:'Startformat',im_test:'im Test'}[x.status]||x.status)+(x.quelle?' · <a href="'+esc(x.quelle)+'" target="_blank" rel="noopener">Vorbild</a>':'')+'</small></div>'}).join('')+'</div></div></div>';
    // 4. Bei anderen abschauen
    var mech={}; ((w&&w.mechaniken)||[]).forEach(function(m){mech[m.url]=m.mechanik});
    var refs=a.referenz||[];
    h+='<div class="card span6"><h3>Bei anderen abschauen</h3><p class="hint">Beiträge anderer Konten, die für ihre Verhältnisse stark waren. Übernommen wird nur die Machart, nie Inhalt oder Bilder.</p><div class="sp-refs">'
      +refs.slice(0,12).map(function(r){return '<div class="sp-ref"><div class="hd"><b>@'+esc(r.handle)+'</b><span class="sp-chip'+(r.multiple?' blue':'')+'">'+(r.multiple?xs(r.multiple)+' ihr Normal':esc(r.gruppe))+'</span></div>'
        +'<span>'+esc(r.caption_anfang||'')+'</span>'+(mech[r.url]?'<span class="sp-mech">'+esc(mech[r.url])+'</span>':'')
        +'<span class="sub2">'+esc(r.format||'')+' · <a href="'+esc(r.url)+'" target="_blank" rel="noopener">ansehen</a></span></div>'}).join('')+'</div></div>';
    // Ideen-Werkstatt
    h+='<div class="card span6" id="spideen"></div>';
    // 5. Monatsvorschlag
    h+='<div class="card span6" id="spplan">'+plan(v)+'</div>';
    // 6. Stimme
    if(st){h+='<details class="card span6 rp-fold"><summary><span class="cv" aria-hidden="true">›</span><h3>Markenstimme</h3><span class="sm">'+esc(st.status==='entwurf'?'Entwurf, aus '+st.quelle:st.quelle)+'</span></summary>'
      +'<p>'+esc(st.zusammenfassung)+'</p><div class="sp-cols"><div><h4>Klingt so</h4><ul class="sp-l">'+(st.klingt_so||[]).map(function(t){return '<li>'+esc(t)+'</li>'}).join('')+'</ul></div><div><h4>Klingt nie so</h4><ul class="sp-l">'+(st.klingt_nie||[]).map(function(t){return '<li>'+esc(t)+'</li>'}).join('')+'</ul></div></div>'
      +'<h4>Muster mit echten Beispielen</h4>'+(st.muster||[]).map(function(m){return '<div class="sp-f"><b>'+esc(m.stueck)+'</b>'+esc(m.struktur)+'<small>'+(m.beispiele||[]).map(function(b){return '<br>„'+esc(b)+'“'}).join('')+'</small></div>'}).join('')+'</details>'}
    el.innerHTML=h;
    ideenRender();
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

  var ID=null, IDF='alle';
  function ideenRender(){
    var el=document.getElementById('spideen'); if(!el)return;
    var kz=(ID&&ID.konzepte)||(KZ&&KZ.konzepte)||[], list=(ID&&ID.ideen)||[], kn={}; kz.forEach(function(k){kn[k.id]=k.name});
    var h='<h3>Ideen-Werkstatt</h3><p class="hint">Ideen aus unseren Konzepten, kombiniert mit dem, was bei @edeka.berlin wirkt, was andere zeigen und was in den Kommentaren gefragt wird. Neue Ideen jeden Montag; die besten fließen in den Monatsvorschlag.</p>'
      +'<div class="sp-kz">'+kz.map(function(k){return '<span><b>'+esc(k.name)+'</b> · '+esc(k.quelle||'')+'</span>'}).join('')+'</div>';
    if(!list.length){el.innerHTML=h+'<div class="sp-empty">Die ersten Ideen entstehen beim nächsten Montagslauf.</div>';return}
    var f=['alle'].concat(Object.keys(BO));
    h+='<div class="sp-fl" role="group" aria-label="Nach Botschaft filtern">'+f.map(function(k){var n=k==='alle'?list.length:list.filter(function(i){return i.botschaft===k}).length;return '<button type="button" data-idf="'+k+'" class="'+(IDF===k?'on':'')+'" aria-pressed="'+(IDF===k)+'">'+(k==='alle'?'Alle':BO[k][0])+' '+n+'</button>'}).join('')+'</div>';
    h+='<div class="sp-ideen">'+list.filter(function(i){return IDF==='alle'||i.botschaft===IDF}).map(function(i){var b=BO[i.botschaft]||['','#B8B3A7'];
      return '<div class="sp-idee" style="--b:'+b[1]+'"><div class="mt">'+tag(i.kanal)+bo(i.botschaft)+'<span class="sp-chip">'+esc(kn[i.konzept]||i.konzept||'')+'</span></div>'
        +'<b class="t">'+esc(i.titel)+'</b>'+(i.hook?'<span class="hk">„'+esc(i.hook)+'“</span>':'')+'<span>'+esc(i.mechanik)+'</span>'
        +(i.warum?'<span class="sub2">Warum: '+esc(i.warum)+'</span>':'')
        +'<span class="sub2">'+esc(i.wann||'')+(i.produktion?' · '+esc(WEG[i.produktion]||i.produktion):'')+(i.aufwand?' · Aufwand '+esc(i.aufwand):'')+'</span>'
        +((i.klaeren&&i.klaeren.length)?'<span class="sp-st2 z" style="align-self:flex-start">Zu klären: '+i.klaeren.map(esc).join(' · ')+'</span>':'')+'</div>'}).join('')+'</div>';
    el.innerHTML=h;
  }
  document.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('[data-idf]');if(!b)return;IDF=b.getAttribute('data-idf');ideenRender()});

  function plan(v){
    if(!v)return '<h3>Monatsvorschlag</h3><div class="sp-empty">Der nächste Vorschlag entsteht am 20. für den Folgemonat. Bereits Geplantes von Playpoint und EDEKA bleibt dabei unverändert.</div>';
    var m=v.monat.split('-'), mn=new Date(+m[0],+m[1]-1,1).toLocaleDateString('de-DE',{month:'long',year:'numeric'});
    var e=v.entries||[], byBo={}; e.forEach(function(x){byBo[x.bo]=(byBo[x.bo]||0)+1});
    var h='<h3>Monatsvorschlag '+esc(mn)+'</h3><p class="hint">'+(v.status==='uebernommen'?'Im Redaktionsplan übernommen.':'Vorschlag, noch nicht im Redaktionsplan.')+' '+e.length+' neue Assets zusätzlich zu '+(v.bereits_geplant||[]).length+' bereits geplanten. Karte anklicken für Caption, Skript und Produktion.</p>'
      +(v.ziel?'<p style="font-size:17px;line-height:1.45;margin:0 0 10px">'+esc(v.ziel)+'</p>':'')
      +'<div style="display:flex;flex-wrap:wrap;gap:12px;margin-bottom:6px">'+Object.keys(BO).map(function(k){return bo(k)+' <b style="font-size:13px">'+(byBo[k]||0)+'</b>'}).join('')+'</div>';
    h+='<div class="sp-split"><div>';
    var wk={}; e.forEach(function(x){var d=new Date(x.d+'T12:00:00'), mo=new Date(d); mo.setDate(d.getDate()-((d.getDay()+6)%7)); var k=mo.toISOString().slice(0,10);(wk[k]=wk[k]||[]).push(x)});
    Object.keys(wk).sort().forEach(function(k){
      var sch=(v.wochen||[]).filter(function(w){return w.montag===k})[0];
      h+='<div class="sp-wk"><b>Woche ab '+esc(dt(k))+'</b>'+(sch&&sch.schwerpunkt?' · '+esc(sch.schwerpunkt):'')+'</div>';
      wk[k].sort(function(a,b){return (a.d+(a.t||'')).localeCompare(b.d+(b.t||''))}).forEach(function(x){
        h+='<details class="sp-e"><summary><span><b>'+esc(dt(x.d))+'</b>'+(x.t?' '+esc(x.t):'')+'</span><span class="ch">'+tag(x.ch)+'</span><span><b>'+esc(x.ti)+'</b>'+(x.hook?' <span class="sub2">„'+esc(x.hook)+'“</span>':'')+'</span><span style="display:flex;gap:8px;align-items:center">'+bo(x.bo)+'<span class="sp-st2'+(x.st==='z'?' z':'')+'">'+(x.st==='z'?'Zu klären':'Bereit')+'</span></span></summary><div class="bd">'
          +(x.de?'<p>'+esc(x.de)+'</p>':'')
          +(x.caption?'<div><i>Caption</i><div class="cap">'+esc(x.caption)+'</div></div>':'')
          +((x.skript&&x.skript.length)?'<div><i>Skript</i><table>'+x.skript.map(function(r){return '<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td></tr>'}).join('')+'</table></div>':'')
          +((x.slides&&x.slides.length)?'<div><i>Slides</i><table>'+x.slides.map(function(r){return '<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td></tr>'}).join('')+'</table></div>':'')
          +(x.produktion?'<div><i>Produktion</i>'+esc(WEG[x.produktion.weg]||x.produktion.weg)+(x.produktion.notiz?': '+esc(x.produktion.notiz):'')+'</div>':'')
          +(x.ar?'<div><i>Artikel</i>'+esc(x.ar)+'</div>':'')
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
    var s=document.createElement('style'); s.textContent=CSS; document.head.appendChild(s);
    Promise.all(['data/social/analyse.json','data/social/woche_aktuell.json','data/social/formate.json','data/social/vorschlag_aktuell.json','data/social/stimme.json','data/feed_edeka_berlin.json','data/redaktionsplan.json','data/social/plan_bilder.json','data/social/ideen.json','data/social/konzepte.json'].map(get))
      .then(function(r){FEED=r[5];RP=r[6];PB=(r[7]&&r[7].bilder)||{};ID=r[8];KZ=r[9];render(r[0],r[1],r[2],r[3],r[4])});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
