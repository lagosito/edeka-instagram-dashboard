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
})();
