/* Teamansicht (25.12.2026): sortiert die Karten der alten Tabs Inhalte, Wettbewerb und Trends in Analyse und Wettbewerb.
   Doppeltes bleibt im Code, wird aber nicht gezeigt. Unbekannte Karten landen unter „Weitere Auswertungen“, damit nichts verloren geht. */
(function(){
  if(!window.TEAM)return;
  /* Platz -> Karten, über data-b oder den Anfang der Überschrift */
  var ZIEL={
    'tm-kunden':['Was Kunden sagen'],
    'tm-maerkte':['Welche Themen funktionieren','#formate','#tage','#zeiten','Berlin im Blick'],
    'tm-rank':['Rankings','Überflieger'],
    'tm-ads':['Die stärksten Anzeigen','Alle laufenden Anzeigen','Was die Konkurrenz macht'],
    'tm-trends':['Reels zum Nachmachen','In der Nische viral'],
    'tm-welt':['Was Händler weltweit machen']
  };
  /* Bewusst nicht gezeigt: doppelt, reine Erklärung oder vorbei */
  var WEG=['02 ·','04 ·','So liest du','#kategorien','Themen & Hashtags','Zusammen gelesen','Methodik','Stimmen im Detail','Fazit','Wettbewerbs-Framework','Weihnachts-Push'];
  function passt(c,m){var h=c.querySelector('h3'),t=h?h.textContent.replace(/\s+/g,' ').trim():'';return m.charAt(0)==='#'?c.getAttribute('data-b')===m.slice(1):t.indexOf(m)===0}
  function karten(){return [].slice.call(document.querySelectorAll('#s2 .card,#s4 .card,#s6 .card')).filter(function(c){return !c.parentElement.closest('.card')})}
  function sortieren(){
    var K=karten();
    Object.keys(ZIEL).forEach(function(id){var z=document.getElementById(id);if(!z)return;
      ZIEL[id].forEach(function(m){K.forEach(function(c){if(passt(c,m))z.appendChild(c)})});
      z.classList.toggle('tm-solo',z.children.length===1); if(!z.children.length)z.parentElement.hidden=true});
    var r=document.getElementById('tm-rest');
    karten().forEach(function(c){if(!WEG.some(function(m){return passt(c,m)}))r.appendChild(c)});
    document.getElementById('tm-restf').hidden=!r.children.length;
  }
  function warten(n){if(!document.body.classList.contains('loading'))sortieren();else if(n<200)setTimeout(function(){warten(n+1)},150)}
  document.addEventListener('DOMContentLoaded',function(){warten(0)});

  /* Kommentare auf @edeka.berlin (27.12.2026), Daten: scripts/scrape_comments_berlin.py */
  function esc(t){return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  function tag(d){return d.slice(8,10)+'.'+d.slice(5,7)+'.'}
  function mz(n,e,m){return n+' '+(n===1?e:m)}
  function berlin(d,alleTon){
    var z=document.getElementById('tm-berlin'),f=document.getElementById('tm-berlinf'); if(!z||!f||!d||!d.n_text)return;
    var q=Math.round(d.beantwortet*100/d.n_text), pos=Math.round(d.ton.positiv*100/d.n_text), neg=Math.round(d.ton.negativ*100/d.n_text);
    var note=q>=80?['gut','Gut']:q>=50?['','Ausbaufähig']:['schlecht','Zu wenig'];
    var O=d.offen||[],K=d.kritik||[],P=d.posts||[],T=d.themen||[];
    var ki=T.filter(function(t){return t.thema==='KI im Beitrag'})[0];
    var best=P.filter(function(p){return p.n>=5&&p.beantwortet}).sort(function(a,b){return b.beantwortet/b.n-a.beantwortet/a.n})[0];
    var tun=[];
    if(O.length)tun.push('<b>'+mz(O.length,'offene Frage','offene Fragen')+' beantworten.</b> Sie stehen mit Link unter „Fragen ohne Antwort“.');
    if(q<80)tun.push('<b>Mehr antworten, auch auf Witze.</b>'+(best?' So geht es: Bei „'+esc(best.titel)+'“ haben wir '+best.beantwortet+' von '+best.n+' Kommentaren beantwortet.':''));
    if(ki&&K.some(function(k){return k.thema==='KI im Beitrag'}))tun.push('<b>Mehr echte Menschen aus dem Markt zeigen.</b> '+mz(ki.n,'Kommentar dreht','Kommentare drehen')+' sich um KI im Beitrag, darunter deutliche Kritik.');
    function kpi(k,l,w,s){return '<div class="tskb '+k+'"><div class="l">'+l+'</div><div class="k">'+w+'</div><div class="s">'+s+'</div></div>'}
    function stimme(o){return '<li><q>'+esc(o.text)+'</q><a href="'+esc(o.url)+'" target="_blank" rel="noopener">'+tag(o.datum)+' · '+esc(o.titel)+'</a></li>'}
    function liste(h,s,L){return L.length?'<div><h4>'+h+'</h4><p class="hint">'+s+'</p><ul class="kb-l">'+L.slice(0,6).map(stimme).join('')+'</ul></div>':''}
    z.innerHTML='<style>#tm-berlin h4{margin:0 0 4px;font-size:18px;letter-spacing:-.2px}#tm-berlin .kb-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:28px 36px;margin-top:26px}#tm-berlin ul,#tm-berlin ol{margin:8px 0 0;padding:0;list-style:none}#tm-berlin li{padding:11px 0;border-top:1px solid #E7E4DC;font-size:15px;line-height:1.45;overflow-wrap:anywhere}#tm-berlin li:first-child{border-top:0}#tm-berlin .kb-t{display:flex;justify-content:space-between;gap:14px;font-weight:600}#tm-berlin .kb-t span:last-child{flex:none;white-space:nowrap}#tm-berlin .kb-w{grid-column:1/-1}#tm-berlin small{display:block;font-size:13.5px;color:#6E6A60;margin-top:2px}#tm-berlin q{display:block}#tm-berlin li a{font-size:13.5px;color:#2A60FF;text-decoration:none}@media(max-width:860px){#tm-berlin .kb-2{grid-template-columns:minmax(0,1fr)}#tm-berlin .tsk{grid-template-columns:minmax(0,1fr)}}</style>'
      +'<p class="hint">'+d.n_kommentare+' Kommentare in den letzten '+Math.round(d.tage/7)+' Wochen, auf '+d.n_mit+' von '+d.n_beitraege+' Beiträgen. Ausgewertet: '+d.n_text+' mit Text, ohne reine Emojis. Stand '+tag(d.stand)+'</p>'
      +'<div class="tsk">'+kpi(note[0],'Von uns beantwortet',q+' %',note[1]+': '+d.beantwortet+' von '+d.n_text+' Kommentaren')
      +kpi('','Stimmung',pos+' % positiv',neg+' % negativ.'+(alleTon?' Bei allen EDEKA-Märkten sind '+alleTon.positiv+'\u00a0% positiv.':''))
      +kpi(O.length?'schlecht':'gut','Offene Fragen',O.length,O.length?'Warten auf eine Antwort':'Gut: keine Frage ist offen')+'</div>'
      +'<div class="kb-2">'+(tun.length?'<div><h4>Das jetzt tun</h4><ol>'+tun.map(function(t){return '<li>'+t+'</li>'}).join('')+'</ol></div>':'')
      +liste('Fragen ohne Antwort','Die neuesten zuerst.',O)
      +'<div><h4>Worüber geschrieben wird</h4><p class="hint">Anzahl Kommentare mit einem Beispiel.</p><ul>'+T.filter(function(t){return t.thema!=='Anderes'}).slice(0,6).map(function(t){return '<li><div class="kb-t"><span>'+esc(t.thema)+'</span><span>'+t.n+'</span></div><small>„'+esc(t.zitat)+'“</small></li>'}).join('')+'</ul></div>'
      +liste('Kritik','Negative Kommentare zu Inhalt, Markt oder Aktion.',K)
      +'<div class="kb-w"><h4>Diese Beiträge bringen Gespräch</h4><p class="hint">Kommentare und wie viele davon wir beantwortet haben.</p><ul>'+P.slice(0,5).map(function(p){return '<li><div class="kb-t"><a href="'+esc(p.url)+'" target="_blank" rel="noopener">'+esc(p.titel)+'</a><span>'+p.n+'</span></div><small>'+tag(p.datum)+' · '+p.beantwortet+' beantwortet</small></li>'}).join('')+'</ul></div></div>';
    f.querySelector('.sm').textContent=q+' % beantwortet, '+mz(O.length,'offene Frage','offene Fragen');
    f.hidden=false;
  }
  function hol(u){return fetch(u+'?t='+Date.now()).then(function(r){return r.ok?r.json():null}).catch(function(){return null})}
  document.addEventListener('DOMContentLoaded',function(){Promise.all([hol('data/comments_berlin.json'),hol('data/comments.json')]).then(function(r){berlin(r[0],r[1]&&r[1].ton)})});
})();
