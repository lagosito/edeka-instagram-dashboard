/* Speichern für alle: bricht die Verbindung kurz ab, wird bis zu viermal gesendet, bevor eine Fehlermeldung kommt.
   Doppelt ankommen schadet nicht: Jeder Auftrag trägt seine ID bzw. den ganzen Stand. */
window.EDSEND=function(url,body){
  var n=0, o={method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)};
  function warte(){return new Promise(function(ok){setTimeout(ok,[1000,3000,6000][n++])}).then(los)}
  function los(){return fetch(url,o).then(function(r){return r.status>=500&&n<3?warte():r},function(e){if(n<3)return warte();throw e})}
  return los();
};
/* Dateien zu einer Idee hochladen (Ideen-Werkstatt und idee.html). Ziel: Cloudinary von make happen, Ordner edeka/ideen-dokumente,
   gleicher Zugang wie die Upload-Seite der EDEKA Galerie. Videos holt danach scripts/gast_video.py ins Dashboard. */
window.EDHOCH=(function(){
  var ZIEL='https://api.cloudinary.com/v1_1/dpznuk5uj/', PRE='wi1cu907', ORD='edeka/ideen-dokumente';
  var VID=/\.(mp4|mov|m4v|webm)$/i, BILD=/\.(png|jpe?g|webp)$/i, DOK=/\.(pdf|docx?|pptx?|xlsx?|csv|txt)$/i;
  function pruefe(L){
    var v=L.filter(function(f){return VID.test(f.name)});
    if(v.length>1)return 'Bitte nur ein Video pro Idee.';
    if(L.length-v.length>10)return 'Bitte höchstens zehn Bilder oder Dokumente pro Idee.';
    for(var i=0;i<L.length;i++){var f=L[i],m=VID.test(f.name)?100:10;
      if(!VID.test(f.name)&&!BILD.test(f.name)&&!DOK.test(f.name))return '„'+f.name+'“ geht nicht. Möglich sind Video, PDF, Word, PowerPoint, Excel und Bilder.';
      if(f.size>m*1048576)return '„'+f.name+'“ ist zu groß (höchstens '+m+' MB). '+(m===100?'Größere Videos bitte als Google-Drive-Link eintragen.':'Bitte verkleinern oder als Link eintragen.')}
    return '';
  }
  function eine(f,fort){return new Promise(function(ok,nein){
    var x=new XMLHttpRequest(), d=new FormData(), art=VID.test(f.name)?'video':(BILD.test(f.name)||/\.pdf$/i.test(f.name))?'image':'raw';
    d.append('file',f);d.append('upload_preset',PRE);d.append('folder',ORD);
    x.open('POST',ZIEL+art+'/upload');
    x.upload.onprogress=function(e){if(e.lengthComputable)fort(e.loaded/e.total)};
    x.onerror=function(){nein(new Error('Hochladen von „'+f.name+'“ hat nicht geklappt'))};
    x.onload=function(){var j={};try{j=JSON.parse(x.responseText)}catch(e){}
      if(x.status!==200||!j.secure_url){nein(new Error('„'+f.name+'“: '+((j.error&&j.error.message)||'Fehler '+x.status)));return}
      ok({name:f.name,url:j.secure_url,seiten:/\.pdf$/i.test(f.name)?(j.pages||1):0,video:art==='video'})};
    x.send(d)})}
  /* nacheinander hochladen; melde(Text) zeigt den Fortschritt */
  function sende(L,melde){var out=[];return L.reduce(function(p,f,i){return p.then(function(){
      return eine(f,function(a){melde('Lädt hoch: „'+f.name+'“ '+Math.round(a*100)+' %'+(L.length>1?' ('+(i+1)+' von '+L.length+')':''))}).then(function(r){out.push(r)})})},Promise.resolve()).then(function(){
      return {video:(out.filter(function(r){return r.video})[0]||{}).url||'',dateien:out.filter(function(r){return !r.video}).map(function(r){return {name:r.name,url:r.url,seiten:r.seiten}})}})}
  return {istVideo:function(f){return VID.test(f.name)},pruefe:pruefe,sende:sende,accept:'video/mp4,video/quicktime,video/webm,.mp4,.mov,.m4v,.webm,.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.csv,.txt,.png,.jpg,.jpeg,.webp'};
})();
