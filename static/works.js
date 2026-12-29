/* Tab Works (28.12.2026, nur Teamansicht): alles, was keine Idee mehr ist. Weg eines Videos: Ideen → Works → Freigabe → Archiv.
   Nichts wird doppelt gepflegt: In Works steht, was dorthin geschickt wurde, beim Kunden liegt oder fest im Redaktionsplan steht.
   Eigene Angaben (Format, nur intern, gepostet am, Instagram-Link) stehen in data/social/works.json (api/plan, Art „works“).
   Daten und Freigaben kommen über window.SPX (static/socialplan.js), Termine und Ergebnisse über window.RPLAN (static/redaktionsplan.js). */
(function(){
  var ROH='{}', DAT={}, OFF={}, TAB='akt', EDIT=null, SIG='', API='https://edeka-ideen.vercel.app/api/plan';
  function X(){return window.SPX}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function wk(id){return Object.assign({},DAT[id],OFF[id])}
  function plan(){return window.RPLAN&&window.RPLAN.bereit()?window.RPLAN:null}
  function lage(id){var p=plan();return p?p.karten(id):{fest:[],vor:[],kommt:[],war:[],posts:[]}}
  function heute(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
  function tag(d,j){return ['So','Mo','Di','Mi','Do','Fr','Sa'][new Date(d+'T12:00:00').getDay()]+' '+d.slice(8)+'.'+d.slice(5,7)+'.'+(j?d.slice(0,4):'')}
  function drin(id){var w=wk(id);return !!w.an||!!w.d||!!w.ig||/^(an|ok|aend)$/.test(X().st(id))||lage(id).fest.length>0}
  /* Ergebnisse: alle Instagram-Posts zu einem Video, über seine Karten im Plan oder den Link in Works */
  function posts(id){var L=lage(id).posts.slice(), w=wk(id), p=w.ig&&plan()?plan().post(w.ig):null;if(p&&!L.some(function(x){return x.url===p.url}))L.push(p);return L}
  function median(a){a=a.slice().sort(function(x,y){return x-y});var m=a.length>>1;return a.length%2?a[m]:(a[m-1]+a[m])/2}
  function mal(m){return (m>=10?Math.round(m):Math.round(m*10)/10).toLocaleString('de-DE')+'×'}
  function stufe(m){return m>=1.5?['gut','Funktioniert']:m>=.7?['ok','Läuft normal']:['schwach','Läuft schwach']}
  function note(t){
    var M=[];(t.videos||[]).concat(t.karten||[]).forEach(function(v){posts(v.id).forEach(function(p){if(p.mal!=null)M.push(p.mal)})});
    if(!M.length)return '';var m=median(M),s=stufe(m);
    return '<span class="wk-note '+s[0]+'" title="Likes und Kommentare im Vergleich zu einem normalen Post von @edeka.berlin'+(M.length===1?'. Erst ein Post, also nur ein erster Eindruck.':'')+'">'+s[1]+' · '+mal(m)+' normal · '+M.length+(M.length===1?' Post':' Posts')+'</span>';
  }
  /* Archiv, sobald gepostet oder der letzte freigegebene Termin vorbei ist und nichts Neues geplant ist */
  function archiv(id){var w=wk(id),l=lage(id);if(l.kommt.length)return '';if(w.d)return w.d;if(w.ar)return w.ar;var P=posts(id).map(function(p){return p.tag}).filter(Boolean).sort();if(P.length)return P.pop();
    var g=l.war.filter(function(e){return e.x||X().st(id)==='ok'}).map(function(e){return e.d}).sort();return g.length?g.pop():''}
  function alle(){var L=[];X().themen().forEach(function(t){(t.videos||[]).concat(t.karten||[]).forEach(function(v){if(drin(v.id))L.push({t:t,v:v,id:v.id,ar:archiv(v.id)})})});return L}

  /* Speichern für alle: sofort zeigen, im Hintergrund senden, auf die Datei warten */
  function setze(id,w,fertig){
    OFF[id]=Object.assign({},OFF[id],w); neu();
    window.EDSEND(API,{art:'works',id:id,w:w}).then(function(r){if(r.status!==202)throw 0;warte(id,w,40)}).catch(function(){fehl(id,w)});
    if(fertig)X().sag(fertig);
  }
  function weg(id,w){if(!OFF[id])return;Object.keys(w).forEach(function(k){if(OFF[id][k]===w[k])delete OFF[id][k]});if(!Object.keys(OFF[id]).length)delete OFF[id]}
  function fehl(id,w){weg(id,w);neu();X().sag('„'+X().name(id)+'“: Speichern hat nicht geklappt, der alte Stand bleibt. Bitte noch einmal versuchen.')}
  function da(j,w){j=j||{};return Object.keys(w).every(function(k){return k==='an'?!!j.an===!!w.an:(j[k]||'')===(w[k]||'')||(!w[k]&&!j[k])})}
  function warte(id,w,n){setTimeout(function(){fetch('data/social/works.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){
      if(da((j.works||{})[id],w)){lade(j);weg(id,w);neu()}else if(n>1)warte(id,w,n-1);else fehl(id,w)}).catch(function(){if(n>1)warte(id,w,n-1);else fehl(id,w)})},8000)}
  function lade(j){var s=JSON.stringify((j&&j.works)||{});if(s===ROH)return false;ROH=s;DAT=JSON.parse(s);return true}
  window.addEventListener('beforeunload',function(ev){if(Object.keys(OFF).length){ev.preventDefault();ev.returnValue=''}});
  function neu(){if(X())X().neu();render()}

  function pill(x){var s=X().st(x.id),w=wk(x.id);if(w.in)return ['int','Nur intern'];if(x.ar)return ['x',posts(x.id).length||w.d||w.ig?'Gepostet':w.ar?'Archiviert':'Termin war'];
    return s==='an'?['an','Beim Kunden']:s==='ok'?['ok','✓ Freigegeben']:s==='aend'?['ae','Änderung gewünscht']:['ar','In Arbeit']}
  function bild(v){
    var spiel=v.v||v.img, po=v.v?(/^video\/(format|gast)\/.+\.mp4$/.test(v.v)?v.v.replace(/\.mp4$/,'.poster.jpg'):''):v.img;
    return spiel?'<button type="button" class="wk-b" data-wksp="'+esc(v.id)+'" aria-label="'+(v.v?'Video':'Bild')+' ansehen: '+esc(v.hook||v.titel)+'"'+(po?' style="background-image:url(\''+esc(po)+'\')"':'')+'>'+(v.v?'<i>▶</i>':'')+'</button>'
      :'<span class="wk-b leer">'+(v.gast&&(v.gast.dateien||[]).length?'Dokument':v.gast&&v.gast.link?'Link':'Noch kein Video')+'</span>';
  }
  function zahlen(id){return posts(id).map(function(p){var s=p.mal==null?null:stufe(p.mal), k=X().antwort(p.url);
    return '<p class="wk-z">'+(s?'<b class="'+s[0]+'">'+mal(p.mal)+' normal</b> ':'')+(p.likes||0).toLocaleString('de-DE')+' Likes · '+(p.kommentare||0).toLocaleString('de-DE')+(p.kommentare===1?' Kommentar':' Kommentare')+(k?' · '+k.beantwortet+' von '+k.n+' beantwortet':'')+' · <a href="'+esc(p.url)+'" target="_blank" rel="noopener">Post ansehen ↗</a></p>'}).join('')}
  function karte(x){
    var v=x.v,id=x.id,w=wk(id),s=X().st(id),l=lage(id),p=pill(x),vid=!!(v.v||(v.feed&&v.img)),c=X().code(id),g=v.gast||{},k=X().komm(id);
    var wann=x.ar?tag(x.ar,1):l.kommt.length?l.kommt.map(function(e){return tag(e.d)+(e.t?', '+e.t+' Uhr':'')}).join(' · '):l.vor.length?'Vorschlag: '+l.vor.map(function(e){return tag(e.d)}).join(' · '):w.in?'':'Noch ohne Termin';
    var kn=w.in||x.ar?'':(vid&&s==='frei'?'<button type="button" class="pri" data-wkplan="'+esc(id)+'">Termin und Freigabe</button>':'<button type="button"'+(s==='aend'?'':' class="pri"')+' data-wkplan="'+esc(id)+'">'+(l.kommt.length?'Termin ändern':'Einplanen')+'</button>')
      +(s==='aend'?'<button type="button" class="pri" data-wkfg="'+esc(id)+'">Neue Version zur Freigabe</button>':s==='an'?'<button type="button" data-wkzu="'+esc(id)+'">Zurückholen</button>':'');
    var doks=(g.dateien||[]).length?'<div class="gi-d">'+g.dateien.map(function(d,n){return '<button type="button" data-dok="'+esc(id)+':'+n+'"><b>'+esc(X().endung(d.name))+'</b>'+esc(d.name)+'</button>'}).join('')+'</div>':'';
    return '<article class="wk-k" id="wk-'+esc(id)+'">'+bild(v)+'<div class="wk-t"><div class="wk-p"><span class="wk-s '+p[0]+'">'+p[1]+'</span>'+(c?'<span class="wk-c">'+esc(c)+'</span>':'')+window.HERZ.knopf(id,1)+'</div><h5>'+esc(v.hook||v.titel)+'</h5>'
      +(TAB==='arch'?'<p class="wk-f">'+esc(x.t.titel)+'</p>':'')+(wann?'<p class="wk-w">'+esc(wann)+'</p>':'')+(s==='aend'&&k?'<p class="wk-ae">„'+esc(k)+'“</p>':'')
      +(g.vst&&X().gst(g.vst)&&!v.v?'<p class="wk-f">'+esc(X().gst(g.vst))+'</p>':'')+(!v.v&&/^https:\/\//.test(g.link||'')?'<p class="wk-f"><a href="'+esc(g.link)+'" target="_blank" rel="noopener">Link öffnen ↗</a></p>':'')+zahlen(id)+doks
      +'<div class="wk-a">'+kn+'<button type="button" class="leise" data-wked="'+esc(id)+'" aria-expanded="'+(EDIT===id)+'">Bearbeiten</button></div></div>'+(EDIT===id?form(x):'')+'</article>';
  }
  /* Aktuell: dieselben großen Kacheln wie in den Ideen, darunter Stand, Termin und Knöpfe */
  function gross(x){
    var v=x.v,id=x.id,d=document.createElement('div'),k=document.createElement('div');
    d.innerHTML=v.text&&!v.v&&!v.img&&!v.gast?'<div class="wp-cell gi-t"><span class="gi-v">'+esc(v.art)+'</span><b>'+esc(v.titel)+'</b><p>'+esc(v.text)+'</p></div>':X().kachel(x.t,v);
    var c=d.firstElementChild; c.removeAttribute('data-cid'); c.removeAttribute('data-fgid'); c.id='wk-'+id;
    c.querySelectorAll('.ft-fg,.w-tags .w-tg:nth-of-type(3)').forEach(function(e){e.remove()});
    k.innerHTML=karte(x); var T=k.querySelector('.wk-t'), kopf=document.createElement('div'), ph=c.querySelector('.w-ph,iframe')||(c.classList.contains('gi-t')?c.querySelector('.gi-sl'):null), w=T.querySelector('.wk-w'); kopf.className='wk-kf';
    kopf.appendChild(T.querySelector('.wk-p')); if(w)kopf.appendChild(w); if(ph)ph.after(kopf);else c.prepend(kopf);
    T.querySelectorAll('.wk-ae,.wk-z,.wk-a').forEach(function(e){c.appendChild(e)}); var f=k.querySelector('.wk-e'); if(f)c.appendChild(f);
    return c.outerHTML;
  }
  function form(x){var w=wk(x.id);
    return '<form class="wk-e" data-wkform="'+esc(x.id)+'">'+X().formatFeld(x.t.neu?'':x.t.titel)
      +'<label>Gepostet am<input type="date" name="d" max="'+heute()+'" value="'+esc(w.d||'')+'"><small>Nur für Arbeiten, die nicht über den Plan liefen.</small></label>'
      +'<label>Instagram-Link<input type="url" name="ig" placeholder="https://www.instagram.com/p/…" value="'+esc(w.ig||'')+'"><small>Damit kommen Likes und Kommentare dazu.</small></label>'
      +'<label class="ck"><input type="checkbox" name="in"'+(w.in?' checked':'')+'> Nur intern, wird nicht gepostet</label>'
      +'<div class="wk-a"><button type="submit" class="pri">Speichern</button><button type="button" data-wked="'+esc(x.id)+'">Abbrechen</button>'
      +(X().st(x.id)==='frei'&&!lage(x.id).fest.length&&!x.ar?'<button type="button" class="leise" data-wkraus="'+esc(x.id)+'">Zurück in die Ideen</button>':'')+'<button type="button" data-bearb="'+esc(x.id)+'">'+(x.v.gast?'Titel, Text und Dateien':'Titel und Text')+'</button><button type="button" class="leise rot" data-weg="'+esc(x.id)+'">Löschen</button></div><p class="ms" role="status"></p></form>'}
  function css(){if(document.getElementById('wk-css'))return;var s=document.createElement('style');s.id='wk-css';s.textContent=''
    +':is(.wk-e,.spein) [hidden]{display:none!important}#works{display:block}#works .wk-kopf{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;margin:0 0 22px}'
    +'#works .wk-seg{display:inline-flex;gap:4px;background:#E1DED6;border-radius:999px;padding:4px}#works .wk-seg button{border:0;background:none;border-radius:999px;padding:9px 16px;min-height:44px;font:600 14px/1.2 "Inter Tight",Inter,sans-serif;color:#5B574D;cursor:pointer}#works .wk-seg button[aria-pressed=true]{background:#16150F;color:#fff}'
    +'#works .wk-g{margin:0;min-width:0}#works .wk-g>h4{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:0 0 12px;font-size:22px;letter-spacing:-.4px}'
    +'.wk-note{font:600 12px/1.2 "Inter Tight",Inter,sans-serif;letter-spacing:0;border-radius:999px;padding:5px 10px;background:#EEEBE4;color:#45423A}.wk-note.gut{background:#D9F3E9;color:#0B6B4F}.wk-note.schwach{background:#FDE4DE;color:#A3301B}'
    +'#works #wkl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:26px 14px;align-items:start}#works .wk-g{grid-column:span var(--n)}#works .wk-r{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:14px;align-items:start}#works .wk-leer{grid-column:1/-1}@media(max-width:1150px){#works #wkl{grid-template-columns:repeat(2,minmax(0,1fr))}#works .wk-g{grid-column:span var(--m)}#works .wk-r{grid-template-columns:repeat(var(--m),minmax(0,1fr))}}@media(max-width:760px){#works #wkl,#works .wk-r{grid-template-columns:minmax(0,1fr)}#works .wk-g{grid-column:1/-1}}'
    +'#works .wk-k{background:#fff;border-radius:16px;padding:14px;display:grid;grid-template-columns:96px minmax(0,1fr);gap:14px;align-items:start}'
    +'#works .wk-b{display:flex;align-items:center;justify-content:center;width:96px;aspect-ratio:9/16;border:0;border-radius:10px;background:#16150F center/cover no-repeat;color:#fff;cursor:zoom-in;padding:6px;box-sizing:border-box}#works .wk-b i{font-style:normal;background:rgba(22,21,15,.72);border-radius:50%;width:36px;height:36px;line-height:36px;text-align:center;font-size:13px;text-indent:2px}#works .wk-b.leer{background:#E1DED6;color:#5B574D;font:600 12px/1.3 "Inter Tight",Inter,sans-serif;text-align:center;cursor:default;aspect-ratio:1/1}'
    +'#works .wk-p{display:flex;flex-wrap:wrap;gap:6px}#works .wk-s,#works .wk-c{font:600 12px/1.2 "Inter Tight",Inter,sans-serif;border-radius:999px;padding:5px 9px;background:#F2F0EB;color:#45423A}#works .wk-c{background:#16150F;color:#fff;border-radius:6px}#works .wk-s.an{background:#2A60FF;color:#fff}#works .wk-s.ok{background:#D9F3E9;color:#0B6B4F}#works .wk-s.ae{background:#FDE4DE;color:#A3301B}#works .wk-s.x{background:#16150F;color:#fff}'
    +'#works .wk-k h5{margin:9px 0 2px;font-size:17px;line-height:1.25;letter-spacing:-.2px;overflow-wrap:anywhere}#works .wk-k p{margin:4px 0 0;font-size:14px;line-height:1.4;color:#45423A;overflow-wrap:anywhere}#works .wk-k .wk-w{font-weight:600;color:#16150F}#works .wk-k .wk-ae{color:#A3301B}#works .wk-z b{color:#45423A}#works .wk-z b.gut{color:#0B6B4F}#works .wk-z b.schwach{color:#A3301B}#works .wk-k a{color:#2A60FF}'
    +'#works .wk-a{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;align-items:center}.wk-a button{border:1px solid #16150F;background:#fff;color:#16150F;border-radius:999px;padding:9px 14px;min-height:44px;font:600 13.5px/1.2 "Inter Tight",Inter,sans-serif;cursor:pointer}.wk-a button.pri{background:#2A60FF;border-color:#2A60FF;color:#fff}.wk-a button.leise{border-color:transparent;background:none;color:#5B574D;padding:9px 6px}.wk-a button.leise:hover{text-decoration:underline}.wk-a button.rot{color:#A3301B}.wk-a button:disabled{opacity:.5}'
    +'#works .wk-e{grid-column:1/-1;border-top:1px solid #DCD8CE;padding-top:14px;display:grid;gap:12px}#works .wk-e label{display:block;font-size:13px;font-weight:600;color:#5B574D}#works .wk-e :is(input,select):not([type=checkbox]){display:block;width:100%;box-sizing:border-box;margin-top:5px;font:16px/1.4 "Inter Tight",Inter,sans-serif;min-height:44px;border:0;border-radius:10px;padding:9px 12px;background:#F2F0EB;color:#16150F}#works .wk-e small{display:block;font-weight:500;margin-top:4px;color:#6E6A60}.wk-e .ck,.spein .ck{display:flex!important;align-items:center;gap:10px;min-height:44px}.wk-e .ck input,.spein .ck input{width:20px!important;height:20px;min-height:0!important;margin:0!important;accent-color:#2A60FF}#works .wk-e .ms{margin:0;color:#A3301B;font-weight:600}'
    +'#works .gi-d{display:grid;gap:6px;margin-top:10px}#works .gi-d button{display:flex;align-items:center;gap:9px;text-align:left;border:0;border-radius:12px;background:#F2F0EB;color:#16150F;padding:9px 11px;min-height:44px;font:600 13.5px/1.3 "Inter Tight",Inter,sans-serif;cursor:pointer;overflow-wrap:anywhere;min-width:0}#works .gi-d button b{flex:none;font-size:11px;background:#16150F;color:#fff;border-radius:6px;padding:4px 6px}'
    +'#works .wk-leer{background:#fff;border-radius:16px;padding:22px;font-size:15px;line-height:1.5;color:#45423A;max-width:760px;box-sizing:border-box}'
    +'#wkdlg{position:fixed;inset:0;z-index:9990;background:rgba(10,10,10,.6);display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto}#wkdlg .f{background:#fff;border-radius:20px;padding:22px;width:min(560px,100%);box-sizing:border-box;max-height:calc(100vh - 32px);overflow:auto;font-family:"Inter Tight",Inter,sans-serif;color:#16150F}#wkdlg h4{margin:0 44px 4px 0;font-size:21px;line-height:1.2;letter-spacing:-.4px}#wkdlg p{margin:0;font-size:14px;line-height:1.45;color:#5B574D}#wkdlg .x{float:right;width:44px;height:44px;border-radius:50%;border:0;background:#F2F0EB;font-size:24px;cursor:pointer;margin:-6px -6px 0 0}'
    +'#wkdlg .c{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin:14px 0}#wkdlg .c span{font-size:12px;font-weight:600;color:#6E6A60;text-align:center}#wkdlg .c .m{grid-column:1/-1;text-align:left;font-size:14px;color:#16150F;margin-top:6px}#wkdlg .c button{border:0;background:#F2F0EB;border-radius:10px;min-height:50px;padding:4px 2px;font:600 15px/1.1 "Inter Tight",Inter,sans-serif;color:#16150F;cursor:pointer;min-width:0}#wkdlg .c button small{display:block;font-size:11px;font-weight:500;color:#6E6A60;margin-top:3px}#wkdlg .c button:disabled{opacity:.35;cursor:default}#wkdlg .c button[aria-pressed=true]{background:#2A60FF;color:#fff}#wkdlg .c button[aria-pressed=true] small{color:#fff}'
    +'#wkdlg label{font-size:14px;font-weight:600}#wkdlg input[type=time]{font:16px "Inter Tight",Inter,sans-serif;min-height:44px;border:0;border-radius:10px;padding:6px 12px;background:#F2F0EB;margin-left:8px}#wkdlg .w{margin:12px 0 0;font-weight:600;color:#16150F}#wkdlg .wk-a{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}'
    +'#works #wkfmt{grid-column:1/-1;min-width:0}#works .wk-kf{margin-top:12px}#works .wk-kf :is(.wk-s.ar,.wk-s.int){background:#E1DED6}#works .wk-kf .wk-w{margin:8px 0 0;font-size:14px;line-height:1.4;font-weight:600;color:#16150F}#works #wkfmt .wk-ae,#works #wkfmt .wk-z{margin:8px 0 0;font-size:14px;line-height:1.4;overflow-wrap:anywhere}#works #wkfmt .wk-ae{color:#A3301B}#works #wkfmt .wk-z a{color:#2A60FF}#works #wkfmt .wk-e{background:#fff;border:0;border-radius:16px;padding:16px;margin-top:12px}'
    +':is(#works,#wkdlg) :is(button,a,input,select):focus-visible{outline:3px solid #2A60FF;outline-offset:2px}'
    +'@media(max-width:480px){#works .wk-k{grid-template-columns:76px minmax(0,1fr);gap:12px}#works .wk-b{width:76px}#wkdlg .f{padding:16px}}';document.head.appendChild(s)}
  function render(){
    var el=document.getElementById('works'); if(!el||!window.TEAM||!X()||!X().bereit()||!plan())return; css();
    var L=alle(), A=L.filter(function(x){return !x.ar}), Z=L.filter(function(x){return x.ar}).sort(function(a,b){return a.ar<b.ar?1:-1}), h='';
    if(TAB==='akt'){
      var G={},O=[];A.forEach(function(x){if(!G[x.t.id]){G[x.t.id]={t:x.t,L:[]};O.push(G[x.t.id])}var k=lage(x.id).kommt[0];x.z=wk(x.id).in?'z':k?k.d:'y';G[x.t.id].L.push(x)});
      O.forEach(function(g){g.L.sort(function(a,b){return a.z<b.z?-1:a.z>b.z?1:0});g.z=g.L[0].z}); O.sort(function(a,b){return a.z<b.z?-1:a.z>b.z?1:0});
      h=O.length?'<div id="wkfmt">'+O.map(function(g){return '<div class="ft-row"><div class="ft-tx"><h4>'+esc(g.t.neu?'Noch ohne Format':g.t.titel)+'</h4>'+(g.t.neu||g.t.eigen?'':X().pillen(g.t))+(g.t.neu?'':window.HERZ.knopf(g.t.id,1))+note(g.t)+X().pitch(g.t)+'</div>'+g.L.map(gross).join('')+'</div>'}).join('')+'</div>':'<div class="wk-leer">Hier ist gerade nichts in Arbeit. In „Ideen“ bei einem Video auf „Zu Works“ klicken oder oben eine Arbeit hinzufügen.</div>';
    }else{
      var M={},K=[];Z.forEach(function(x){var m=x.ar.slice(0,7);if(!M[m]){M[m]=[];K.push(m)}M[m].push(x)});
      h=K.map(function(m){return '<section class="wk-g" style="--n:3;--m:2"><h4>'+new Date(+m.slice(0,4),+m.slice(5)-1,1).toLocaleDateString('de-DE',{month:'long',year:'numeric'})+'</h4><div class="wk-r">'+M[m].map(karte).join('')+'</div></section>'}).join('')||'<div class="wk-leer">Noch nichts im Archiv. Was gepostet ist, landet hier von selbst, das Neueste zuerst. Frühere Arbeiten über „Arbeit hinzufügen“ mit Datum eintragen.</div>';
    }
    if(!el.querySelector('.wk-kopf')){el.innerHTML='<div class="card span6"><div class="wk-kopf"><div class="wk-seg" role="group" aria-label="Works"></div></div><div class="spein" data-works="1"></div><div id="wkl"></div></div>';X().ein(el.querySelector('.spein'))}
    el.querySelector('.wk-seg').innerHTML='<button type="button" data-wktab="akt" aria-pressed="'+(TAB==='akt')+'">Aktuell ('+A.length+')</button><button type="button" data-wktab="arch" aria-pressed="'+(TAB==='arch')+'">Archiv ('+Z.length+')</button>';
    var b=document.getElementById('wkl'); if(SIG!==h&&!(EDIT&&b.contains(document.activeElement)&&document.activeElement.matches('input,select'))){SIG=h;b.innerHTML=h;window.HERZ.malen()}
  }

  /* Termin wählen: kleiner Kalender, mehrere Tage möglich. Gespeichert wird im Redaktionsplan, die Freigabe geht im selben Schritt raus. */
  var DLG=null;
  function auf(id){
    if(!plan())return; var l=lage(id), t=l.kommt.concat(l.vor);
    DLG={id:id,alt:l.kommt.map(function(e){return e.d}),tage:l.kommt.map(function(e){return e.d}),t:t[0]?t[0].t||'':'17:00',vor:l.vor.map(function(e){return e.d}),fok:document.activeElement};
    if(!DLG.tage.length&&DLG.vor.length)DLG.tage=[DLG.vor[0]]; css(); malen();var x=document.querySelector('#wkdlg .x');if(x)x.focus();
  }
  function zu(){var d=document.getElementById('wkdlg');if(d)d.remove();document.body.style.overflow='';if(DLG&&DLG.fok&&DLG.fok.isConnected)DLG.fok.focus();DLG=null}
  function malen(){
    var d=document.getElementById('wkdlg'), v=X().finde(DLG.id), sch=d&&d.querySelector('.f')?d.querySelector('.f').scrollTop:0; if(!d){d=document.createElement('div');d.id='wkdlg';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');document.body.appendChild(d);document.body.style.overflow='hidden'}
    var n=heute(), a=new Date(n+'T12:00:00');a.setDate(a.getDate()-(a.getDay()+6)%7); var c='', mo='', B=plan().belegt();
    ['Mo','Di','Mi','Do','Fr','Sa','So'].forEach(function(w){c+='<span>'+w+'</span>'});
    for(var i=0;i<49;i++){var x=new Date(a);x.setDate(a.getDate()+i);var s=x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
      if(i%7===0){var so=new Date(x);so.setDate(x.getDate()+6);var ma=x.toLocaleDateString('de-DE',{month:'long'}),mm=so.toLocaleDateString('de-DE',{month:'long'});if(mm!==mo){c+='<span class="m">'+(ma!==mm&&!mo?ma+' / '+mm:mm)+'</span>';mo=mm}}
      var b=(B[s]||[]).filter(function(e){return e.vid!==DLG.id}), an=DLG.tage.indexOf(s)>-1, bf=b.filter(function(e){return !e.vor}).length;
      c+='<button type="button" data-wktag="'+s+'" aria-pressed="'+an+'"'+(s<n?' disabled':'')+' title="'+esc(b.map(function(e){return e.ti+(e.vor?' (Vorschlag)':'')}).join(', ')||'frei')+'" aria-label="'+tag(s,1)+', '+(bf?bf+' geplant':b.length?'nur Vorschlag':'frei')+'">'+(+s.slice(8))+'<small>'+(bf?bf+(bf===1?' Post':' Posts'):b.length?'Vorschl.':s<n?'':'frei')+'</small></button>'}
    var st=X().st(DLG.id), vid=!!(v&&(v.v||(v.feed&&v.img))), T=DLG.tage.slice().sort();
    d.setAttribute('aria-label','Termin wählen');
    d.innerHTML='<div class="f"><button type="button" class="x" aria-label="Schließen">×</button><h4>'+esc((X().code(DLG.id)?X().code(DLG.id)+' · ':'')+X().name(DLG.id))+'</h4><p>Tag anklicken. Mehrere Tage gehen auch, noch einmal klicken nimmt einen Tag wieder heraus.</p><div class="c">'+c+'</div><label>Uhrzeit<input type="time" id="wkzeit" value="'+esc(DLG.t)+'"></label><p class="w">'+(T.length?'Gewählt: '+T.map(function(x){return tag(x)}).join(', '):'Noch kein Tag gewählt.')+'</p>'
      +'<div class="wk-a">'+(vid&&st==='frei'?'<button type="button" class="pri" data-wkok="fg"'+(T.length?'':' disabled')+'>Einplanen und zur Freigabe</button><button type="button" data-wkok="plan"'+(T.length?'':' disabled')+'>Nur einplanen</button>':'<button type="button" class="pri" data-wkok="plan"'+(T.length||DLG.alt.length?'':' disabled')+'>Termin speichern</button>')+'</div>'
      +(vid&&st==='frei'?'<p style="margin-top:10px">Der Kunde sieht dann Video und Termin zusammen und gibt beides auf einmal frei.</p>':!vid?'<p style="margin-top:10px">Zur Freigabe kann es, sobald ein Video da ist.</p>':'')+'</div>';
    d.querySelector('.f').scrollTop=sch;
  }
  function ok(fg){
    var id=DLG.id, T=DLG.tage.slice().sort(), z=document.getElementById('wkzeit'), v=X().finde(id), t=X().thema(id), nm=X().name(id);
    plan().planen(id,T,(z&&z.value)||'',{ti:(/^Ep\. /.test(v.hook||'')&&t?t.titel+' ':'')+(v.hook||v.titel||nm),bo:v.bo||(t&&t.bo),ch:v.img&&!v.v?'karussell':'reel',src:'Works'+(t&&!t.neu?' · '+t.titel:'')});
    if(fg)X().fg(id,'an'); if(!wk(id).an)setze(id,{an:true});
    zu(); neu(); X().sag('„'+nm+'“ '+(T.length?'ist für '+T.map(function(x){return tag(x)}).join(', ')+' eingeplant'+(fg?' und liegt beim Kunden zur Freigabe.':'.'):'hat keinen Termin mehr.'));
    (function warteP(n){setTimeout(function(){var s=plan()&&plan().stand();if(s==='err'){X().sag('Der Termin ist noch nicht für alle gespeichert. Neuer Versuch läuft von selbst, bitte die Seite offen lassen.');return}if(s==='busy'&&n)warteP(n-1)},6000)})(30);
  }
  document.addEventListener('click',function(ev){
    if(!window.TEAM||!X())return; var c=function(a){var t=ev.target.closest&&ev.target.closest('['+a+']');return t?t.getAttribute(a):null}, id;
    if(ev.target.id==='wkdlg'||(ev.target.closest&&ev.target.closest('#wkdlg .x'))){zu();return}
    if(id=c('data-wktag')){if(!DLG)return;DLG.t=(document.getElementById('wkzeit')||{}).value||DLG.t;var i=DLG.tage.indexOf(id);if(i>-1)DLG.tage.splice(i,1);else DLG.tage.push(id);malen();var b=document.querySelector('[data-wktag="'+id+'"]');if(b)b.focus({preventScroll:true});return}
    if(id=c('data-wkok')){ok(id==='fg');return}
    if(id=c('data-wktab')){TAB=id;EDIT=null;render();return}
    if(id=c('data-wkplan')){auf(id);return}
    if(id=c('data-wkan')){setze(id,{an:true});X().sag('„'+X().name(id)+'“ liegt jetzt in Works.',id,0,1);return}
    if(id=c('data-wkraus')){EDIT=null;setze(id,{an:false},'„'+X().name(id)+'“ ist zurück in den Ideen.');return}
    if(id=c('data-wkzu')){if(window.confirm('Video beim Kunden zurückholen? Es verschwindet aus seiner Freigabe und bleibt in Works. Der Termin im Plan bleibt.')){if(!wk(id).an)setze(id,{an:true});X().fg(id,'frei');neu()}return}
    if(id=c('data-wkfg')){if(window.confirm('Ist die neue Version online? Dann geht das Video wieder zur Freigabe an den Kunden.')){X().fg(id,'an');neu()}return}
    if(id=c('data-wked')){EDIT=EDIT===id?null:id;SIG='';render();var f=document.querySelector('[data-wkform] select');if(f)f.focus();return}
    if(id=c('data-wksp')){var v=X().finde(id);if(v)window.FREI.play(v.v||v.img,!v.v);return}
  });
  document.addEventListener('submit',function(ev){
    var f=ev.target.closest&&ev.target.closest('[data-wkform]'); if(!f)return; ev.preventDefault();
    var id=f.getAttribute('data-wkform'), w=wk(id), t=X().thema(id), fo=X().formatWert(f), ig=f.elements.ig.value.trim(), n={}, ms=f.querySelector('.ms');
    if(fo===null){ms.textContent='Bitte einen Namen für das neue Format eintragen.';return}
    if(ig&&!/^https:\/\/(www\.)?instagram\.com\/[^\s"'<>]{3,200}$/.test(ig)){ms.textContent='Bitte den vollständigen Instagram-Link eintragen (https://www.instagram.com/…).';return}
    if(fo!==(t&&!t.neu?t.titel:''))n.fo=fo; if(f.elements.d.value!==(w.d||''))n.d=f.elements.d.value; if(ig!==(w.ig||''))n.ig=ig; if(f.elements['in'].checked!==!!w.in)n['in']=f.elements['in'].checked;
    EDIT=null; SIG=''; if(document.activeElement)document.activeElement.blur();
    if(Object.keys(n).length){if(!w.an)n.an=true;setze(id,n,'Gespeichert.')}else render();
  });
  document.addEventListener('keydown',function(ev){
    if(!DLG)return; if(ev.key==='Escape'){zu();return}
    if(ev.key==='Tab'){var F=document.querySelectorAll('#wkdlg button:not(:disabled),#wkdlg input');if(!F.length)return;var a=F[0],z=F[F.length-1];if(ev.shiftKey&&document.activeElement===a){ev.preventDefault();z.focus()}else if(!ev.shiftKey&&document.activeElement===z){ev.preventDefault();a.focus()}}
  });
  window.WORKS={lade:lade,wk:wk,drin:drin,note:note,archiv:archiv,render:render};
})();
