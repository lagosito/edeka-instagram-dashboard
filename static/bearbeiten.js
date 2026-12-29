/* Idee bearbeiten (29.12.2026): ein Fenster für die Ideen, Works und idee.html.
   EDBEARB.auf({titel, text, name, formatHtml, format(form), link, dateien, voll, sende(felder) → Promise, fertig(felder)})
   voll = eingereichte Idee (Format, Video, Bilder und Dokumente); sonst nur Titel und Text. Gesendet wird nur, was sich geändert hat. */
window.EDBEARB=(function(){
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  var O=null, DAT=[], VID='', FOK=null, BUSY=false;
  function hoch(l){return /^https:\/\/res\.cloudinary\.com\/dpznuk5uj\//.test(l||'')}
  function css(){if(document.getElementById('edbe-css'))return;var s=document.createElement('style');s.id='edbe-css';s.textContent=
    '#edbe{position:fixed;inset:0;z-index:9990;background:rgba(10,10,10,.6);display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box}#edbe [hidden]{display:none!important}'
    +'#edbe form{background:#fff;color:#16150F;border-radius:20px;padding:24px;width:min(680px,100%);max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);overflow:auto;box-sizing:border-box;font-family:"Inter Tight",Inter,sans-serif;display:grid;gap:16px;margin:0}'
    +'#edbe h4{margin:0 52px 0 0;font-size:22px;line-height:1.2;letter-spacing:-.4px;font-weight:700}#edbe .x{position:absolute;right:0;top:0;width:44px;height:44px;padding:0;border-radius:50%;border:0;background:#F2F0EB;color:#16150F;font-size:24px;line-height:1;cursor:pointer}#edbe .kopf{position:relative;min-height:44px;display:flex;align-items:center}'
    +'#edbe label{display:block;margin:0;font-size:13px;font-weight:600;color:#5B574D}#edbe :is(input,textarea,select){display:block;width:100%;box-sizing:border-box;margin:5px 0 0;font:16px/1.45 "Inter Tight",Inter,sans-serif;min-height:44px;border:0;border-radius:10px;padding:10px 12px;background:#F2F0EB;color:#16150F}#edbe textarea{min-height:220px;resize:vertical}#edbe small{display:block;font-size:13px;font-weight:500;line-height:1.4;margin-top:5px;color:#6E6A60}'
    +'#edbe .dl{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px;margin-top:8px}#edbe .d{background:#F2F0EB;border-radius:12px;overflow:hidden;display:flex;flex-direction:column;min-width:0}#edbe .d img,#edbe .d i{display:flex;align-items:center;justify-content:center;width:100%;height:110px;object-fit:cover;background:#E1DED6;font:700 14px "Inter Tight",Inter,sans-serif;color:#45423A}#edbe .d span{font-size:13px;line-height:1.3;padding:8px 10px 0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#edbe .d button{border:0;background:none;color:#A3301B;font:600 13px "Inter Tight",Inter,sans-serif;min-height:44px;cursor:pointer;text-align:left;padding:0 10px}'
    +'#edbe .kn{display:flex;flex-wrap:wrap;gap:8px}#edbe .kn button{font:600 15px/1.2 "Inter Tight",Inter,sans-serif;border:0;border-radius:999px;padding:13px 20px;min-height:46px;cursor:pointer;background:#F2F0EB;color:#16150F}#edbe .kn button[type=submit]{background:#2A60FF;color:#fff}#edbe button:disabled{opacity:.5}#edbe .ms{margin:0;font-size:14px;font-weight:600;color:#2A60FF}#edbe .ms:empty{display:none}#edbe .ms.err{color:#A3301B}#edbe :is(button,input,textarea,select):focus-visible{outline:3px solid #2A60FF;outline-offset:2px}@media(max-width:480px){#edbe{padding:8px}#edbe form{padding:16px;max-height:calc(100dvh - 16px)}}';document.head.appendChild(s)}
  function liste(){
    var b=document.querySelector('#edbe .dl'); if(!b)return;
    b.innerHTML=(VID?'<div class="d"><i>Video</i><span>Hochgeladenes Video</span><button type="button" data-beweg="v">Entfernen</button></div>':'')
      +DAT.map(function(d,n){var i=/\/image\/upload\//.test(d.url);return '<div class="d">'+(i?'<img alt="" src="'+esc(d.url.replace('/upload/','/upload/'+(d.seiten?'pg_1,f_jpg':'f_auto')+',q_auto,w_360,c_limit/'))+'">':'<i>'+esc((/\.(\w{2,5})$/.exec(d.name)||['','Datei'])[1].toUpperCase())+'</i>')+'<span title="'+esc(d.name)+'">'+esc(d.name)+'</span><button type="button" data-beweg="'+n+'" aria-label="Entfernen: '+esc(d.name)+'">Entfernen</button></div>'}).join('');
    b.hidden=!b.innerHTML;
  }
  function auf(o){
    zu(); css(); O=o; DAT=(o.dateien||[]).slice(); VID=o.voll&&hoch(o.link)?o.link:''; FOK=document.activeElement;
    var d=document.createElement('div');d.id='edbe';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','Bearbeiten');
    d.innerHTML='<form autocomplete="off" novalidate><div class="kopf"><h4>'+esc(o.name||'Idee')+' bearbeiten</h4><button type="button" class="x" data-bezu="1" aria-label="Schließen">×</button></div>'
      +'<label>Titel<input name="titel" maxlength="120" value="'+esc(o.titel)+'"></label>'+(o.formatHtml||'')
      +'<label>Text<textarea name="text" maxlength="10000"></textarea></label>'
      +(o.voll?'<div><label for="edbe-f">Video, Bilder und Dokumente</label><div class="dl"></div><input id="edbe-f" name="neu" type="file" multiple accept="'+window.EDHOCH.accept+'"><small>Neue Dateien kommen dazu, ein neues Video ersetzt das alte. Höchstens zehn Bilder oder Dokumente.</small></div>'
        +'<label>Video-Link<input name="link" type="url" maxlength="500" placeholder="https://…" value="'+esc(VID?'':o.link)+'"></label>':'')
      +'<p class="ms" role="status"></p><div class="kn"><button type="submit">Speichern</button><button type="button" data-bezu="1">Abbrechen</button></div></form>';
    document.body.appendChild(d); document.body.style.overflow='hidden'; d.querySelector('[name=text]').value=o.text||''; liste(); d.querySelector('[name=titel]').focus();
  }
  function zu(){var d=document.getElementById('edbe');if(!d)return;d.remove();document.body.style.overflow='';O=null;BUSY=false;if(FOK&&FOK.isConnected)FOK.focus()}
  function offen(){var f=document.querySelector('#edbe form');return !!f&&(f.elements.titel.value!==O.titel||f.elements.text.value!==(O.text||'')||(O.voll&&(JSON.stringify(DAT)!==JSON.stringify(O.dateien||[])||f.elements.neu.files.length>0||f.elements.link.value!==(hoch(O.link)?'':O.link||'')||(hoch(O.link)&&!VID))))}
  function schluss(){if(BUSY)return;if(offen()&&!window.confirm('Änderungen verwerfen?'))return;zu()}
  document.addEventListener('click',function(ev){
    if(!O)return; if(ev.target.closest&&ev.target.closest('[data-bezu]')){schluss();return}
    var t=ev.target.closest&&ev.target.closest('[data-beweg]'); if(!t||BUSY)return; var n=t.getAttribute('data-beweg'); if(n==='v')VID='';else DAT.splice(+n,1); liste();
  });
  document.addEventListener('keydown',function(ev){
    if(!O)return; if(ev.key==='Escape'){schluss();return}
    if(ev.key==='Tab'){var F=[].filter.call(document.querySelectorAll('#edbe :is(button,input,textarea,select)'),function(e){return !e.disabled&&!e.hidden});var a=F[0],z=F[F.length-1];if(ev.shiftKey&&document.activeElement===a){ev.preventDefault();z.focus()}else if(!ev.shiftKey&&document.activeElement===z){ev.preventDefault();a.focus()}}
  });
  document.addEventListener('submit',function(ev){
    var f=ev.target; if(!O||!f.closest||!f.closest('#edbe'))return; ev.preventDefault(); if(BUSY)return;
    var o=O, ms=f.querySelector('.ms'), n={}, ti=f.elements.titel.value.replace(/\s+/g,' ').trim(), tx=f.elements.text.value.trim(), DL=[], link='', fo;
    function nein(t,e){ms.className='ms err';ms.textContent=t;if(e)e.focus()}
    if(!ti)return nein('Bitte einen Titel eintragen.',f.elements.titel);
    if(ti!==o.titel)n.titel=ti; if(tx!==(o.text||'').trim())n.text=tx;
    if(o.format){fo=o.format(f);if(fo===null)return nein('Bitte einen Namen für das neue Format eintragen.');if(fo!==(o.formatAlt||''))n.kategorie=fo}
    if(o.voll){
      DL=[].slice.call(f.elements.neu.files||[]); link=f.elements.link.value.trim();
      var df=window.EDHOCH.pruefe(DL), nv=DL.filter(window.EDHOCH.istVideo).length; if(df)return nein(df);
      if(DAT.length+DL.length-nv>10)return nein('Höchstens zehn Bilder oder Dokumente pro Idee. Bitte erst etwas entfernen.');
      if(link&&!/^https:\/\/[^\s"'<>]+$/.test(link))return nein('Der Link muss mit https:// beginnen.',f.elements.link);
      if(!tx&&!link&&!VID&&!DAT.length&&!DL.length)return nein('Bitte einen Text, ein Video oder eine Datei angeben.',f.elements.text);
    }else if(!tx)return nein('Bitte einen Text eintragen.',f.elements.text);
    var kn=f.querySelector('[type=submit]'), dats=DAT.slice(), vid=VID; BUSY=true; kn.disabled=true; ms.className='ms'; ms.textContent='Wird gespeichert …';
    (DL.length?window.EDHOCH.sende(DL,function(t){ms.textContent=t}):Promise.resolve({video:'',dateien:[]})).then(function(u){
      if(o.voll){var l=u.video||link||vid, D=dats.concat(u.dateien.map(function(d){return {name:d.name.slice(0,120),url:d.url,seiten:d.seiten}}));if(l!==(o.link||''))n.link=l;if(JSON.stringify(D)!==JSON.stringify(o.dateien||[]))n.dateien=D}
      if(!Object.keys(n).length){BUSY=false;zu();return}
      ms.textContent='Wird gespeichert …';
      return o.sende(n).then(function(){BUSY=false;zu();o.fertig(n)});
    }).catch(function(e){BUSY=false;kn.disabled=false;nein('Das hat nicht geklappt: '+e.message+'. Deine Änderungen sind noch da, bitte noch einmal versuchen.')});
  });
  /* Ist die Änderung in der gespeicherten Idee angekommen? */
  function da(i,n){return !!i&&Object.keys(n).every(function(k){return JSON.stringify(i[k]||(k==='dateien'?[]:''))===JSON.stringify(n[k])})}
  return {auf:auf,da:da};
})();
