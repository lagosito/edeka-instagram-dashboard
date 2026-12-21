/* Wochenplan @edeka.berlin: pro Woche jeder Beitrag als Instagram-Mockup (Reel, Story, Post, Karussell),
   dazu Botschaften & Hooks. Daten: data/social/wochenplan.json (Quelle: Figma „EDEKA Content-Wochenplan 2027“).
   Vorschaubilder: wie im Redaktionsplan über edeka-ideen.vercel.app/api/plan → img/plan/<ID>.jpg (für alle).
   Karussell-Slides haben die ID <Karte>-s2, -s3 … Videos: Feld „v“ (MP4 im Repo) oder lokal reinziehen (nur dieser Browser). */
(function(){
  var BO={frequenz:{n:'Frequenz',c:'#E8590C'},app:{n:'App',c:'#7048E8'},frische:{n:'Frische',c:'#0CA678'},region:{n:'Regionalität',c:'#8B5E34'},
    payback:{n:'PAYBACK',c:'#0046AA'},aktion:{n:'Weihnachtsaktion',c:'#9E1B1B'},bestehend:{n:'Bereits geplant',c:'#8A857A'},marke:{n:'Marke',c:'#16150F'}};
  var ST={ok:['Freigegeben','#0CA678'],frei:['Zur Freigabe','#2A60FF'],prod:['In Produktion','#E8A10C'],idee:['Idee','#B8B3A7'],best:['Playpoint','#8A857A']};
  var FM={reel:'Reel',story:'Story',post:'Post',karussell:'Karussell'};
  var WT=['So','Mo','Di','Mi','Do','Fr','Sa'];
  var PAPI='https://edeka-ideen.vercel.app/api/plan';
  var DS={}, D=null, PB={}, PBV='', LOC={}, CUR=null, MSG='', OPEN={};
  try{LOC=JSON.parse(localStorage.getItem('edeka-wp-img'))||{}}catch(e){LOC={}}
  try{OPEN=JSON.parse(localStorage.getItem('edeka-wp-open'))||{}}catch(e){OPEN={}}
  var VID={}; /* lokal reingezogene Videos (nur diese Sitzung) */

  var CSS=''
  +'#wp{--ink:#16150F;--mut:#6E6A60;--ln:#E1DED6}'
  +'#wp .wp-top{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:14px}'
  +'#wp .wp-top h3{margin:0}#wp .wp-pills{display:flex;gap:6px;flex-wrap:wrap}'
  +'#wp .wp-pill{border:1px solid var(--ln);background:#fff;border-radius:999px;padding:8px 14px;font:600 14px/1 inherit;cursor:pointer;color:var(--ink)}'
  +'#wp .wp-pill small{font-weight:500;color:var(--mut);margin-left:6px}#wp .wp-pill.on{background:#2A60FF;border-color:#2A60FF;color:#fff}#wp .wp-pill.on small{color:#DCE5FF}'
  +'#wp .wp-head{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:16px}'
  +'#wp .wp-hb{background:#F5F3EE;border-radius:12px;padding:12px 14px;font-size:14px;line-height:1.4}#wp .wp-hb b{display:block;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--mut);margin-bottom:4px}'
  +'#wp .wp-akt{margin-top:10px;background:#9E1B1B;color:#fff;border-radius:12px;padding:12px 14px;font-size:14px;line-height:1.4}#wp .wp-akt b{font-size:16px;display:block;margin-bottom:2px}'
  +'#wp .wp-mix{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:12px;font-size:12.5px;color:var(--mut)}#wp .wp-mix i,#wp .wp-dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:5px;vertical-align:0}'
  +'#wp .wp-wk{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));column-gap:14px;row-gap:28px;margin-top:20px;align-items:start}'
  +'#wp .wp-cell{display:flex;flex-direction:column;gap:14px;min-width:0}'
  +'#wp .wp-sw{display:flex;align-items:center;gap:4px;flex-wrap:wrap;justify-content:center;margin-top:-2px}#wp .wp-sw button{border:0;background:none;cursor:pointer;padding:0;font:600 18px/1 inherit;color:#16150F;width:26px;height:26px;border-radius:50%}#wp .wp-sw button:disabled{opacity:.25;cursor:default}#wp .wp-sw button:not(.pt):not(:disabled):hover{background:#E7E4DC}'
  +'#wp .wp-sw .pt{width:9px;height:9px;background:#C9C5BB}#wp .wp-sw .pt.on{background:#2A60FF}#wp .wp-sw span{font-size:12px;color:#6E6A60;margin-left:4px;white-space:nowrap}'
  +'#wp .wp-cell{gap:10px}#wp .wp-cell .wp-dh b{font-size:17px}#wp .wp-cell .wp-dh span{font-size:12px}#wp .wp-cell .wp-item{gap:6px}#wp .wp-cell .w-tg{font-size:10px;padding:2px 7px}#wp .wp-cell .hk,#wp .wp-cell .w-hk{font-size:13px}#wp .wp-cell .w-id{font-size:12px;line-height:1.35}#wp .wp-cell .w-mt{font-size:11px}#wp .wp-sw span{font-size:11px}'
  +'#wp .wp-dh{display:flex;align-items:baseline;gap:8px;border-bottom:2px solid var(--ink);padding-bottom:6px}#wp .wp-dh b{font-size:20px;letter-spacing:-.4px}#wp .wp-dh span{color:var(--mut);font-size:13px}'
  +'#wp .wp-dh.heute{border-color:#2A60FF}#wp .wp-dh.heute b{color:#2A60FF}'
  +'#wp .wp-item{display:flex;flex-direction:column;gap:8px}'
  /* Handy mit kompletter Instagram-Oberfläche; alle Maße in cqw, damit es in jeder Spaltenbreite gleich aussieht */
  +'#wp .w-ph{container-type:inline-size;position:relative}#wp .w-fr{background:#1B1B1D;border-radius:13cqw;padding:2.6cqw;box-shadow:0 0 0 .6cqw #3A3A3D inset,0 10px 26px rgba(22,21,15,.18)}'
  +'#wp .w-ph.drop .w-fr{outline:3px dashed #2A60FF;outline-offset:3px}'
  +'#wp .w-sc{position:relative;aspect-ratio:9/19.5;border-radius:10.5cqw;overflow:hidden;background:#fff;color:#000;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",Arial,sans-serif;font-size:3.9cqw;line-height:1.3;letter-spacing:-.01em}'
  +'#wp .w-sc.dk{background:#000;color:#fff}#wp .w-sc svg{display:block}'
  +'#wp .w-sb{position:absolute;top:0;left:0;right:0;height:11cqw;display:flex;align-items:center;justify-content:space-between;padding:1.2cqw 7cqw 0 9cqw;font-weight:600;font-size:4.2cqw;z-index:3}'
  +'#wp .w-sb .ic{display:flex;gap:1.4cqw;align-items:center}#wp .w-sb svg{height:3.2cqw;width:auto;fill:currentColor}'
  +'#wp .w-isl{position:absolute;top:2.6cqw;left:50%;transform:translateX(-50%);width:30cqw;height:8.4cqw;border-radius:5cqw;background:#000;z-index:4}'
  +'#wp .w-med{position:absolute;inset:0;background:var(--b) center/cover no-repeat}#wp .w-med img,#wp .w-med video{width:100%;height:100%;object-fit:cover;display:block}'
  +'#wp .w-cov{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding:8cqw;background:linear-gradient(160deg,var(--b),color-mix(in srgb,var(--b) 55%,#000));color:#fff}'
  +'#wp .w-cov b{font-size:8.4cqw;line-height:1.08;letter-spacing:-.03em;font-weight:800;overflow-wrap:anywhere;hyphens:auto;font-family:"Inter Tight",Inter,sans-serif}'
  +'#wp .w-full{position:absolute;inset:0}#wp .w-full .w-cov{padding:22cqw 20cqw 50cqw 7cqw}'
  +'#wp .w-sh{position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,.38),transparent 17%,transparent 55%,rgba(0,0,0,.7));pointer-events:none}'
  +'#wp .w-av{width:8.6cqw;height:8.6cqw;border-radius:50%;background:#FFD43B;color:#1D4A9B;display:grid;place-items:center;font:800 4.4cqw/1 "Inter Tight",sans-serif;flex:none}'
  +'#wp .w-av.ring{box-shadow:0 0 0 .7cqw #fff,0 0 0 1.4cqw #D62976}'
  +'#wp .w-u{font-weight:600}#wp .w-g{color:#737373}#wp .dk .w-g{color:rgba(255,255,255,.75)}'
  /* Reel */
  +'#wp .w-rt{position:absolute;top:12cqw;left:5cqw;right:5cqw;display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:6.4cqw;z-index:2}'
  +'#wp .w-rt svg{width:7cqw;height:7cqw;fill:none;stroke:#fff;stroke-width:2}'
  +'#wp .w-rr{position:absolute;right:3cqw;bottom:22cqw;display:flex;flex-direction:column;gap:4.4cqw;align-items:center;z-index:2;font-size:3.3cqw;font-weight:600}'
  +'#wp .w-rr div{display:flex;flex-direction:column;align-items:center;gap:1cqw}#wp .w-rr svg{width:7.4cqw;height:7.4cqw;fill:none;stroke:#fff;stroke-width:1.9}'
  +'#wp .w-aud{width:7.4cqw;height:7.4cqw;border-radius:1.8cqw;border:.6cqw solid #fff;background:#FFD43B}'
  +'#wp .w-rb{position:absolute;left:4cqw;right:17cqw;bottom:16cqw;z-index:2;display:flex;flex-direction:column;gap:2cqw}'
  +'#wp .w-rb .row{display:flex;align-items:center;gap:2.4cqw}#wp .w-fol{border:.3cqw solid rgba(255,255,255,.85);border-radius:2cqw;padding:.8cqw 2.6cqw;font-weight:600;font-size:3.5cqw}'
  +'#wp .w-cp{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}#wp .w-mu{display:flex;align-items:center;gap:1.6cqw;font-size:3.4cqw}#wp .w-mu svg{width:3.4cqw;height:3.4cqw;fill:#fff}'
  /* Navigation unten */
  +'#wp .w-nb{position:absolute;left:0;right:0;bottom:0;height:14cqw;display:flex;justify-content:space-around;align-items:flex-start;padding-top:2.6cqw;background:#fff;border-top:.25cqw solid #DBDBDB;z-index:3}'
  +'#wp .dk .w-nb{background:#000;border-top-color:#262626}#wp .w-nb svg{width:6.6cqw;height:6.6cqw;fill:none;stroke:currentColor;stroke-width:1.9}#wp .w-nb .on svg{stroke-width:2.6}'
  +'#wp .w-nb .me{width:6.6cqw;height:6.6cqw;border-radius:50%;background:#FFD43B;box-shadow:0 0 0 .5cqw currentColor}'
  +'#wp .w-hb{position:absolute;bottom:1.4cqw;left:50%;transform:translateX(-50%);width:34cqw;height:1.3cqw;border-radius:1cqw;background:currentColor;z-index:4}'
  /* Story */
  +'#wp .w-sty{position:absolute;top:11cqw;left:0;right:0;bottom:19cqw;border-radius:3cqw;overflow:hidden}'
  +'#wp .w-sty .w-cov{padding:20cqw 12cqw}'
  +'#wp .w-pb{position:absolute;top:2.4cqw;left:2.4cqw;right:2.4cqw;display:flex;gap:1cqw;z-index:2}#wp .w-pb i{flex:1;height:.7cqw;border-radius:1cqw;background:rgba(255,255,255,.4)}#wp .w-pb i.on{background:#fff}'
  +'#wp .w-shd{position:absolute;top:5.6cqw;left:3.4cqw;right:3cqw;display:flex;align-items:center;gap:2.4cqw;z-index:2;font-size:3.7cqw}#wp .w-shd .x{margin-left:auto;display:flex;gap:4cqw;align-items:center}#wp .w-shd svg{width:5.6cqw;height:5.6cqw;fill:none;stroke:#fff;stroke-width:2}'
  +'#wp .w-sin{position:absolute;left:3.4cqw;right:3.4cqw;bottom:6.4cqw;display:flex;align-items:center;gap:4cqw}#wp .w-sin span{flex:1;border:.3cqw solid rgba(255,255,255,.55);border-radius:6cqw;padding:2.8cqw 4cqw;font-size:3.7cqw}#wp .w-sin svg{width:7cqw;height:7cqw;fill:none;stroke:#fff;stroke-width:1.9}'
  /* Feed-Post */
  +'#wp .w-ft{position:absolute;top:11cqw;left:0;right:0;height:11cqw;display:flex;align-items:center;justify-content:center;flex-direction:column;line-height:1.15}#wp .w-ft small{font-size:3.2cqw;color:#737373;font-weight:600;text-transform:lowercase}#wp .w-ft b{font-size:4.4cqw}'
  +'#wp .w-ft svg{position:absolute;left:4cqw;top:50%;transform:translateY(-50%);width:6.4cqw;height:6.4cqw;fill:none;stroke:#000;stroke-width:2}'
  +'#wp .w-fp{position:absolute;top:22.5cqw;left:0;right:0;bottom:14cqw;overflow:hidden}'
  +'#wp .w-fh{display:flex;align-items:center;gap:2.6cqw;padding:2.6cqw 3.4cqw}#wp .w-fh div{display:flex;flex-direction:column;line-height:1.2;font-size:3.6cqw}#wp .w-fh small{font-size:3.2cqw}#wp .w-fh .d{margin-left:auto;font-weight:700;letter-spacing:.3cqw}'
  +'#wp .w-fm{position:relative;aspect-ratio:4/5;overflow:hidden}#wp .w-fm .w-cov{padding:8cqw 12cqw}'
  +'#wp .w-cnt{position:absolute;top:3cqw;right:3cqw;background:rgba(18,18,18,.7);color:#fff;border-radius:4cqw;font-size:3.3cqw;padding:.9cqw 2.6cqw;font-weight:600}'
  +'#wp .w-fa{display:flex;gap:3.8cqw;padding:2.6cqw 3.4cqw 1.4cqw;align-items:center;position:relative}#wp .w-fa svg{width:6.6cqw;height:6.6cqw;fill:none;stroke:#000;stroke-width:1.9}#wp .w-fa .sv{margin-left:auto}'
  +'#wp .w-dots{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;gap:1.1cqw}#wp .w-dots i{width:1.6cqw;height:1.6cqw;border-radius:50%;background:#C7C7C7}#wp .w-dots i.on{background:#0095F6}'
  +'#wp .w-fc{padding:0 3.4cqw;display:flex;flex-direction:column;gap:1cqw;font-size:3.7cqw}#wp .w-fc .w-cp{-webkit-line-clamp:2}#wp .w-fc small{font-size:3.1cqw;color:#737373}'
  +'#wp .w-nv{position:absolute;top:50%;transform:translateY(-50%);width:7cqw;height:7cqw;border-radius:50%;border:0;background:rgba(255,255,255,.88);color:#111;font:700 4.6cqw/7cqw sans-serif;cursor:pointer;padding:0;z-index:5;box-shadow:0 1px 4px rgba(0,0,0,.2)}#wp .w-nv.l{left:2.4cqw}#wp .w-nv.r{right:2.4cqw}'
  /* Info unter dem Handy */
  +'#wp .w-tags{display:flex;flex-wrap:wrap;gap:5px}#wp .w-tg{font-size:11px;font-weight:700;border-radius:999px;padding:3px 9px;background:var(--b);color:#fff}#wp .w-tg.o{background:#fff;color:var(--ink);box-shadow:inset 0 0 0 1px var(--ln)}'
  +'#wp .w-hk{font-size:14.5px;font-weight:700;line-height:1.3;letter-spacing:-.2px}#wp .w-id{font-size:13px;line-height:1.4;color:#3E3B33;margin:0}'
  +'#wp .w-mt{font-size:12px;color:var(--mut);line-height:1.5}#wp .w-mt b{color:var(--ink);font-weight:600}'
  +'#wp .wp-note{font-size:12.5px;color:var(--mut);margin-top:6px;line-height:1.45}#wp .wp-note b{color:var(--ink)}#wp .wp-msg{color:#2A60FF;font-weight:600}'
  /* Botschaften & Hooks */
  +'#wp .wp-bo{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-top:14px}'
  +'#wp .wp-bc{border-radius:14px;padding:14px;background:#F5F3EE;border-top:5px solid var(--b);display:flex;flex-direction:column;gap:8px;min-width:0}'
  +'#wp .wp-bc h4{margin:0;font-size:18px;letter-spacing:-.3px;color:var(--b)}#wp .wp-bc p{margin:0;font-size:13px;color:var(--mut)}'
  +'#wp .wp-hl{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}#wp .wp-hl li{font-size:13px;line-height:1.35}'
  +'#wp .wp-hl em{font-style:normal;font-size:10px;font-weight:700;letter-spacing:.05em;color:var(--b);display:block}#wp .wp-hl .w-st{color:#A3301B;font-weight:700}'
  +'#wp .wp-more{border:0;background:none;color:#2A60FF;font:600 13px/1.2 inherit;padding:4px 0;cursor:pointer;text-align:left}'
  +'#wp details.wp-fold{margin-top:14px;border-top:1px solid var(--ln);padding-top:10px}#wp details.wp-fold>summary{cursor:pointer;font-weight:700;font-size:15px;list-style:none}#wp details.wp-fold>summary:before{content:"+ ";color:#2A60FF}#wp details.wp-fold[open]>summary:before{content:"– "}'
  +'#wp .wp-seg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:10px}#wp .wp-sg{background:#F5F3EE;border-radius:12px;padding:12px;font-size:13px;line-height:1.4}'
  +'#wp .wp-sg b{display:block;font-size:14.5px}#wp .wp-sg q{display:block;color:var(--mut);font-style:italic;margin:2px 0 6px}'
  +'#wp .wp-fmt{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:10px}#wp .wp-fmt div{border-left:3px solid var(--b);padding:4px 0 4px 9px;font-size:12.5px;line-height:1.35}#wp .wp-fmt b{display:block;font-size:13px}'
  +'#wp .wp-rh{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;margin-top:10px}#wp .wp-rh div{background:#F5F3EE;border-radius:10px;padding:8px;font-size:12px;line-height:1.35}#wp .wp-rh b{display:block;font-size:13px}'
  +'@media(max-width:980px){#wp .wp-bo{grid-template-columns:repeat(2,minmax(0,1fr))}#wp .wp-seg{grid-template-columns:repeat(2,minmax(0,1fr))}#wp .wp-fmt{grid-template-columns:repeat(2,minmax(0,1fr))}#wp .wp-rh{grid-template-columns:repeat(4,minmax(0,1fr))}}'
  +'@media(max-width:1180px){#wp .wp-wk{grid-template-columns:repeat(5,minmax(0,1fr))}}@media(max-width:860px){#wp .wp-wk{grid-template-columns:repeat(3,minmax(0,1fr))}}@media(max-width:640px){#wp .wp-wk{grid-template-columns:repeat(2,minmax(0,1fr))}}'
  +'@media(max-width:640px){#wp .wp-wk{grid-template-columns:1fr}#wp .wp-head{grid-template-columns:1fr}#wp .wp-bo,#wp .wp-seg{grid-template-columns:1fr}#wp .wp-rh{grid-template-columns:repeat(2,minmax(0,1fr))}}';

  /* Für die Ideen-Werkstatt (socialplan.js): dieselben Instagram-Mockups im Container #spfmt */
  window.WPMOCK={css:CSS.replace(/#wp\b/g,'#spfmt'),item:function(p){return item(p)},bo:function(k){return bo(k)}};
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function $(id){return document.getElementById(id)}
  function dt(s){var d=new Date(s+'T12:00:00');return d}
  function fmt(s){var d=dt(s);return ('0'+d.getDate()).slice(-2)+'.'+('0'+(d.getMonth()+1)).slice(-2)+'.'}
  function iso(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
  function pb(id){return LOC[id]||(PB[id]?PB[id]+(PBV?'?v='+encodeURIComponent(PBV):''):'')}
  function bo(k){return BO[k]||BO.marke}

  var I={
    heart:'<svg viewBox="0 0 24 24"><path d="M16.8 3.9c-2 0-3.6 1-4.8 2.8C10.8 4.9 9.2 3.9 7.2 3.9 4.3 3.9 2 6.3 2 9.3c0 5.6 8.3 10.4 10 10.8 1.7-.4 10-5.2 10-10.8 0-3-2.3-5.4-5.2-5.4z" stroke-linejoin="round"/></svg>',
    com:'<svg viewBox="0 0 24 24"><path d="M20.7 16.8A9.5 9.5 0 1 1 17 3.8a9.5 9.5 0 0 1 3.7 13L22 21z" stroke-linejoin="round"/></svg>',
    send:'<svg viewBox="0 0 24 24"><path d="M22 3 9.2 10.1M22 3l-7 18-3.9-8.8L2 9.7z" stroke-linejoin="round"/></svg>',
    save:'<svg viewBox="0 0 24 24"><path d="M19.5 21 12 14.1 4.5 21V3h15z" stroke-linejoin="round"/></svg>',
    more:'<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.4" fill="currentColor" stroke="none"/></svg>',
    cam:'<svg viewBox="0 0 24 24"><path d="M3 8h3.5l1.8-2.5h7.4L17.5 8H21v11.5H3z" stroke-linejoin="round"/><circle cx="12" cy="13.5" r="3.6"/></svg>',
    down:'<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>',
    back:'<svg viewBox="0 0 24 24"><path d="M15 4 7 12l8 8"/></svg>',
    x:'<svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19"/></svg>',
    note:'<svg viewBox="0 0 24 24"><path d="M9 18.5V5l11-2v12.5" fill="none" stroke="#fff" stroke-width="2"/><circle cx="6.5" cy="18.5" r="2.5"/><circle cx="17.5" cy="15.5" r="2.5"/></svg>',
    home:'<svg viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z" stroke-linejoin="round"/></svg>',
    search:'<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5.5 5.5"/></svg>',
    plus:'<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 7.5v9M7.5 12h9"/></svg>',
    reels:'<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M3 8.5h18M9 3l2.8 5.5M15 3l2.8 5.5"/><path d="m10 12 5 2.8-5 2.8z" stroke-linejoin="round"/></svg>'};
  var SB='<div class="w-isl"></div><div class="w-sb"><span>9:41</span><span class="ic">'
    +'<svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>'
    +'<svg viewBox="0 0 16 12"><path d="M8 2.5c2.3 0 4.4.9 6 2.4l1.3-1.4A10.6 10.6 0 0 0 8 .5C5.2.5 2.6 1.6.7 3.5L2 4.9a8.6 8.6 0 0 1 6-2.4zm0 4c1.2 0 2.3.5 3.2 1.2l1.4-1.4A6.6 6.6 0 0 0 8 4.5c-1.8 0-3.4.7-4.6 1.8l1.4 1.4C5.7 7 6.8 6.5 8 6.5zM8 12l2-2.1a2.8 2.8 0 0 0-4 0z"/></svg>'
    +'<svg viewBox="0 0 27 12"><rect x=".5" y=".5" width="22" height="11" rx="3.2" fill="none" stroke="currentColor" opacity=".45"/><rect x="2" y="2" width="16" height="8" rx="2"/><rect x="24" y="4" width="1.6" height="4" rx=".8" opacity=".45"/></svg></span></div>';
  function nav(on){
    return '<div class="w-nb">'+[['home',I.home],['search',I.search],['plus',I.plus],['reels',I.reels]].map(function(x){return '<span'+(x[0]===on?' class="on"':'')+'>'+x[1]+'</span>'}).join('')+'<span><i class="w-nb me" style="position:static;display:block;height:6.6cqw;padding:0;border:0"></i></span></div>';
  }
  function num(p,k){var h=0,s=p.id+k;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%9973;return h}
  function de(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.')}
  function media(p,i){
    var id=i>1?p.id+'-s'+i:p.id, v=(i===1)&&(VID[p.id]||p.v), im=pb(id)||(i===1&&p.img), b=bo(p.bo).c;
    if(v)return '<div class="w-med" style="--b:'+b+'"><video src="'+esc(v)+'" muted loop playsinline autoplay'+(im?' poster="'+esc(im)+'"':'')+'></video></div>';
    if(im)return '<div class="w-med" style="--b:'+b+'"><img src="'+esc(im)+'" alt="" loading="lazy"></div>';
    var t=i===1?p.hook:(p.n?'Slide '+i+' von '+p.n:'');
    return '<div class="w-cov" style="--b:'+b+'"><b>'+esc(t)+'</b></div>';
  }
  function phone(p){
    var n=p.n||1, i=Math.min(p._i||1,n), cap=esc(p.hook)+(p.cta?' '+esc(p.cta)+' 👉':''), h='';
    if(p.f==='reel'){
      h='<div class="w-sc dk"><div class="w-full">'+media(p,1)+'</div><div class="w-sh"></div>'+SB
        +'<div class="w-rt"><span style="display:flex;align-items:center;gap:1cqw">Reels <span style="width:5cqw">'+I.down.replace('<svg','<svg style="width:5cqw;height:5cqw;stroke-width:2.6"')+'</span></span>'+I.cam+'</div>'
        +'<div class="w-rr"><div>'+I.heart+de(800+num(p,'l')*3)+'</div><div>'+I.com+(20+num(p,'c')%140)+'</div><div>'+I.send+(40+num(p,'s')%400)+'</div><div>'+I.more+'</div><i class="w-aud"></i></div>'
        +'<div class="w-rb"><div class="row"><span class="w-av">E</span><span class="w-u">edeka.berlin</span><span class="w-fol">Folgen</span></div>'
        +'<div class="w-cp">'+cap+'</div><div class="w-mu">'+I.note+'<span>edeka.berlin · Originalton</span></div></div>'
        +nav('reels')+'<i class="w-hb"></i></div>';
    }else if(p.f==='story'){
      h='<div class="w-sc dk">'+SB+'<div class="w-sty">'+media(p,i)+'<div class="w-sh" style="background:linear-gradient(rgba(0,0,0,.35),transparent 22%)"></div>'
        +'<div class="w-pb">'+Array.apply(null,{length:n}).map(function(_,k){return '<i'+(k<i?' class="on"':'')+'></i>'}).join('')+'</div>'
        +'<div class="w-shd"><span class="w-av">E</span><span class="w-u">edeka.berlin</span><span class="w-g">2 Std.</span><span class="x">'+I.more+I.x+'</span></div>'
        +(n>1?'<button class="w-nv l" data-nv="-1" aria-label="Zurück">‹</button><button class="w-nv r" data-nv="1" aria-label="Weiter">›</button>':'')+'</div>'
        +'<div class="w-sin"><span>Nachricht senden …</span>'+I.heart+I.send+'</div><i class="w-hb"></i></div>';
    }else{
      var dots=n>1?'<span class="w-dots">'+Array.apply(null,{length:n}).map(function(_,k){return '<i'+(k===i-1?' class="on"':'')+'></i>'}).join('')+'</span>':'';
      h='<div class="w-sc">'+SB+'<div class="w-ft">'+I.back+'<small>edeka.berlin</small><b>Beiträge</b></div>'
        +'<div class="w-fp"><div class="w-fh"><span class="w-av ring">E</span><div><span class="w-u">edeka.berlin</span><small>Berlin</small></div><span class="d">'+I.more.replace('<svg','<svg style="width:5.4cqw;height:5.4cqw"')+'</span></div>'
        +'<div class="w-fm">'+media(p,i)+(n>1?'<span class="w-cnt">'+i+'/'+n+'</span>':'')
        +(n>1&&i>1?'<button class="w-nv l" data-nv="-1" aria-label="Zurück">‹</button>':'')+(n>1&&i<n?'<button class="w-nv r" data-nv="1" aria-label="Weiter">›</button>':'')+'</div>'
        +'<div class="w-fa">'+I.heart+I.com+I.send+dots+'<span class="sv">'+I.save+'</span></div>'
        +'<div class="w-fc"><span class="w-u">Gefällt '+de(600+num(p,'l')*2)+' Mal</span><span class="w-cp"><span class="w-u">edeka.berlin</span> '+cap+'</span>'
        +'<span class="w-g">Alle '+(12+num(p,'c')%80)+' Kommentare ansehen</span><small>'+esc(p._dt||'')+'</small></div></div>'
        +nav('')+'<i class="w-hb" style="background:#000"></i></div>';
    }
    return '<div class="w-ph" data-wp="'+esc(p.id)+'"><div class="w-fr">'+h+'</div></div>';
  }
  function item(p,sw){
    var b=bo(p.bo), s=ST[p.st]||ST.idee;
    return '<div class="wp-item">'+phone(p)+(sw||'')
      +'<div class="w-tags"><span class="w-tg" style="--b:'+b.c+'">'+esc(b.n)+'</span><span class="w-tg o">'+esc(FM[p.f]||p.f)+(p.n&&p.n>1?' · '+p.n:'')+'</span>'
      +'<span class="w-tg o"><span class="wp-dot" style="background:'+s[1]+'"></span>'+esc(s[0])+'</span></div>'
      +'<div class="w-hk">'+(p.tag?'<span class="w-mt">'+esc(p.tag)+' · </span>':'')+esc(p.hook)+'</div>'
      +'<p class="w-id">'+esc(p.idee)+'</p>'
      +((p.cta||p.preis||p.look)?'<div class="w-mt">'+[p.cta?'<b>CTA</b> '+esc(p.cta):'',p.preis&&p.preis!=='–'?'<b>Preis</b> '+esc(p.preis):'',p.look?'<b>Look</b> '+esc(p.look):''].filter(Boolean).join(' · ')+'</div>':'')
      +'<div class="w-mt">'+esc(p.ch)+'</div></div>';
  }
  function curWeek(){
    var t=iso(new Date()), w=D.wochen, i;
    for(i=0;i<w.length;i++)if(t>=w[i].von&&t<=w[i].bis)return w[i].id;
    for(i=0;i<w.length;i++)if(w[i].von>t)return w[i].id;
    return w[w.length-1].id;
  }
  function week(w){
    var t=iso(new Date()), h='<div class="wp-head">'
      +'<div class="wp-hb"><b>Kampagnenphase</b>'+esc(w.phase)+'</div>'
      +'<div class="wp-hb"><b>Wochenbotschaft</b>'+esc(w.botschaft)+'</div>'
      +'<div class="wp-hb"><b>Angebote der Woche</b>'+esc(w.angebote)+'</div></div>';
    if(w.aktion)h+='<div class="wp-akt"><b>'+esc(w.aktion.t)+'</b>'+esc(w.aktion.d)+'</div>';
    var all=[];w.tage.forEach(function(d){all=all.concat(d.p)});
    var cnt={};all.forEach(function(p){cnt[p.bo]=(cnt[p.bo]||0)+1});
    h+='<div class="wp-mix"><span><b style="color:#16150F">'+all.length+' Beiträge</b></span>'+Object.keys(cnt).map(function(k){return '<span><i style="background:'+bo(k).c+'"></i>'+esc(bo(k).n)+' '+cnt[k]+'</span>'}).join('')+'</div>';
    /* Woche ohne seitliches Scrollen: zwei Blöcke (Mo–Do, Fr–So), je Block ein Raster.
       Zeile 1 = Tage, ab Zeile 2 je Beitrag eine Zeile, damit Handys und Texte nebeneinander auf einer Linie stehen. */
    var M=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
    /* Ganze Woche auf einen Blick: 7 Tage in einer Reihe (schmaler: Mo–Fr, darunter Sa/So). Pro Tag genau ein Handy;
       gibt es an einem Tag mehrere Ideen, blättert man sie mit Punkten und Pfeilen unter dem Handy durch. */
    [w.tage].forEach(function(bl){ if(!bl.length)return;
      h+='<div class="wp-wk">';
      bl.forEach(function(d){d.p.sort(function(a,b){return (a.st==='best')-(b.st==='best')}); var x=dt(d.d), n=d.p.length, k=Math.min(DS[d.d]||0,n-1), p=d.p[k], sw='';
        p._dt=x.getDate()+'. '+M[x.getMonth()];
        if(n>1)sw='<div class="wp-sw"><button data-ds="'+d.d+'" data-dd="-1" aria-label="Vorherige Idee"'+(k?'':' disabled')+'>‹</button>'
          +d.p.map(function(_,q){return '<button class="pt'+(q===k?' on':'')+'" data-ds="'+d.d+'" data-di="'+q+'" aria-label="Idee '+(q+1)+'"></button>'}).join('')
          +'<button data-ds="'+d.d+'" data-dd="1" aria-label="Nächste Idee"'+(k<n-1?'':' disabled')+'>›</button><span>Idee '+(k+1)+' von '+n+'</span></div>';
        h+='<div class="wp-cell"><div class="wp-dh'+(d.d===t?' heute':'')+'"><b>'+WT[x.getDay()]+'</b><span>'+fmt(d.d)+(d.d===t?' · heute':'')+'</span></div>'+item(p,sw)+'</div>';
      });
      h+='</div>';
    });
    if(w.laufend)h+='<p class="wp-note"><b>Außerdem:</b> '+esc(w.laufend)+'</p>';
    h+='<p class="wp-note">'+(MSG?'<span class="wp-msg">'+esc(MSG)+'</span><br>':'')+'<b>Bild auf ein Handy ziehen</b> zeigt den Look (wird für alle gespeichert, dauert 1–2 Minuten). Bei Karussell und Story erst mit ‹ › zur Slide blättern, dann ziehen. Videos zum Ausprobieren ebenfalls reinziehen; die bleiben nur in diesem Browser.</p>';
    return h;
  }
  function hookCol(k){
    var b=bo(k), L=D.hooks[k]||[], all=OPEN['h-'+k], show=all?L:L.slice(0,5);
    return '<div class="wp-bc" style="--b:'+b.c+'"><h4>'+esc(b.n)+'</h4><p>'+L.length+' Hooks in der Bank</p><ul class="wp-hl">'
      +show.map(function(x){return '<li><em>'+esc(x.t)+'</em>„'+esc(x.h)+'“'+(x.b?' <span class="w-st" title="nur mit echtem Beleg">*</span>':'')+'</li>'}).join('')+'</ul>'
      +(L.length>5?'<button class="wp-more" data-more="h-'+k+'">'+(all?'Weniger zeigen':'Alle '+L.length+' zeigen')+'</button>':'')+'</div>';
  }
  function render(){
    var root=$('wp'); if(!root||!D)return;
    var w=D.wochen.filter(function(x){return x.id===CUR})[0]||D.wochen[0], bl=D.blueprint;
    var h='<div class="card span6"><div class="wp-top"><div><span class="eyb">Wochenplan · @edeka.berlin</span><h3>'+esc(w.kw)+' · '+fmt(w.von)+'–'+fmt(w.bis)+w.jahr+'</h3></div>'
      +'<div class="wp-pills">'+D.wochen.map(function(x){return '<button class="wp-pill'+(x.id===w.id?' on':'')+'" data-wk="'+esc(x.id)+'">'+esc(x.kw)+'<small>'+fmt(x.von)+'–'+fmt(x.bis)+'</small></button>'}).join('')+'</div></div>'
      +week(w)+'</div>';
    h+='<div class="card span6"><span class="eyb">Botschaften &amp; Hooks 2027</span><h3>Beweis statt Behauptung, über vier Botschaften.</h3>'
      +'<p class="wp-note">Jeder Beitrag zahlt auf genau eine Botschaft ein. Der Hook sitzt in den ersten 2 Sekunden: Bild, Text (3–5 Wörter) und gesprochener Satz sagen dasselbe. <span class="w-st" style="color:#A3301B;font-weight:700">*</span> nur mit echtem Beleg.</p>'
      +'<div class="wp-bo">'+['frequenz','app','frische','region'].map(hookCol).join('')+'</div>'
      +'<details class="wp-fold" data-fold="seg"'+(OPEN.seg?' open':'')+'><summary>Für wen? Die sechs Kundengruppen</summary><div class="wp-seg">'
      +D.segmente.map(function(s){return '<div class="wp-sg"><b>'+esc(s.n)+'</b><q>'+esc(s.z)+'</q>'+esc(s.k)+'<div class="w-tags" style="margin-top:6px">'+s.bo.map(function(k){return '<span class="w-tg" style="--b:'+bo(k).c+'">'+esc(bo(k).n)+'</span>'}).join('')+'</div><div class="w-mt" style="margin-top:6px"><b>Merke:</b> '+esc(s.tip)+'</div></div>'}).join('')
      +'</div></details>'
      +'<details class="wp-fold" data-fold="rh"'+(OPEN.rh?' open':'')+'><summary>So sieht jede Woche aus</summary>'
      +'<div class="wp-mix" style="margin-top:8px">'+bl.saeulen.map(function(s){return '<span><i style="background:'+bo(s.bo).c+'"></i><b style="color:#16150F">'+esc(s.n)+':</b> '+esc(s.r)+'</span>'}).join('')+'</div>'
      +'<div class="wp-rh">'+bl.rhythmus.map(function(r){return '<div><b>'+esc(r[0])+' · '+esc(r[1])+'</b>'+esc(r[2])+'</div>'}).join('')+'</div>'
      +'<p class="wp-note">'+esc(bl.mix)+'. '+bl.regeln.map(esc).join(' · ')+'.</p></details>'
      +'<details class="wp-fold" data-fold="fmt"'+(OPEN.fmt?' open':'')+'><summary>Format-Ideen</summary><div class="wp-fmt">'
      +D.formate.map(function(f){return '<div style="--b:'+bo(f[2]).c+'"><b>'+esc(f[0])+'</b>'+esc(f[1])+'</div>'}).join('')+'</div></details></div>';
    root.innerHTML=h;
  }
  function find(id){var r=null;D.wochen.forEach(function(w){w.tage.forEach(function(d){d.p.forEach(function(p){if(p.id===id)r=p})})});return r}

  /* Bild für alle speichern: zuschneiden aufs Format, JPEG < 56 kB, an api/plan */
  function crop(src,vert,cb){
    var im=new Image();im.onload=function(){
      var S=vert?[[405,720],[338,600],[270,480]]:[[576,720],[480,600],[384,480]],Q=[.72,.6,.5];
      for(var i=0;i<S.length;i++){var W=S[i][0],H=S[i][1],r=Math.max(W/im.width,H/im.height),w=im.width*r,h=im.height*r;
        for(var j=0;j<Q.length;j++){var c=document.createElement('canvas');c.width=W;c.height=H;c.getContext('2d').drawImage(im,(W-w)/2,(H-h)/2,w,h);var d=c.toDataURL('image/jpeg',Q[j]);if(d.length<=56000){cb(d);return}}}
      cb(null)};im.onerror=function(){cb(null)};im.src=src;
  }
  function share(id,data){
    fetch(PAPI,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({art:'bild',id:id,bild:data})})
      .then(function(r){if(r.status!==202)throw 0;MSG='Bild wird für alle gespeichert …';render();wait(id,Date.now())})
      .catch(function(){MSG='Bild bleibt erstmal nur in diesem Browser (Speichern für alle klappt nur auf edeka-dashboard.makehappen.de).';render()});
  }
  function wait(id,t0){
    if(Date.now()-t0>8*60000)return;
    setTimeout(function(){fetch('data/social/plan_bilder.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json()}).then(function(b){
      if(b&&b.bilder&&b.bilder[id]&&b.erstellt!==PBV){PB=b.bilder;PBV=b.erstellt||'';delete LOC[id];saveLoc();MSG='Bild für alle gespeichert.';render()}else wait(id,t0)}).catch(function(){wait(id,t0)})},15000);
  }
  function saveLoc(){try{localStorage.setItem('edeka-wp-img',JSON.stringify(LOC))}catch(e){}}
  function drop(ph,file){
    var p=find(ph.getAttribute('data-wp'));if(!p||!file)return;
    var i=p._i||1, id=i>1?p.id+'-s'+i:p.id, vert=p.f==='reel'||p.f==='story';
    if(/^video\//.test(file.type)){if(i!==1)return;VID[p.id]=URL.createObjectURL(file);MSG='Video läuft jetzt in diesem Browser (nicht für alle gespeichert).';render();return}
    if(!/^image\//.test(file.type))return;
    var fr=new FileReader();fr.onload=function(){crop(fr.result,vert,function(d){if(!d){MSG='Bild ließ sich nicht verkleinern.';render();return}
      LOC[id]=d;saveLoc();render();share(id,d)})};fr.readAsDataURL(file);
  }

  function bind(){
    var root=$('wp');
    root.addEventListener('click',function(ev){
      var t=ev.target.closest('[data-wk],[data-more],[data-nv],[data-ds]');if(!t)return;
      if(t.hasAttribute&&t.hasAttribute('data-ds')){var dd=t.getAttribute('data-ds'),wk=D.wochen.filter(function(x){return x.id===CUR})[0],day=wk&&wk.tage.filter(function(x){return x.d===dd})[0];if(!day)return;
        var k=t.hasAttribute('data-di')?+t.getAttribute('data-di'):(DS[dd]||0)+(+t.getAttribute('data-dd'));DS[dd]=Math.max(0,Math.min(day.p.length-1,k));render();return}
      if(t.hasAttribute('data-wk')){CUR=t.getAttribute('data-wk');MSG='';render();return}
      if(t.hasAttribute('data-more')){var k=t.getAttribute('data-more');OPEN[k]=!OPEN[k];try{localStorage.setItem('edeka-wp-open',JSON.stringify(OPEN))}catch(e){}render();return}
      var ph=t.closest('[data-wp]'),p=ph&&find(ph.getAttribute('data-wp'));if(!p)return;
      p._i=Math.max(1,Math.min(p.n||1,(p._i||1)+(+t.getAttribute('data-nv'))));render();
    });
    root.addEventListener('toggle',function(ev){var d=ev.target;if(d.dataset&&d.dataset.fold){OPEN[d.dataset.fold]=d.open;try{localStorage.setItem('edeka-wp-open',JSON.stringify(OPEN))}catch(e){}}},true);
    root.addEventListener('dragover',function(ev){var ph=ev.target.closest&&ev.target.closest('.w-ph');if(!ph)return;ev.preventDefault();root.querySelectorAll('.w-ph.drop').forEach(function(x){if(x!==ph)x.classList.remove('drop')});ph.classList.add('drop')});
    root.addEventListener('dragleave',function(ev){var ph=ev.target.closest&&ev.target.closest('.w-ph');if(ph&&!ph.contains(ev.relatedTarget))ph.classList.remove('drop')});
    root.addEventListener('drop',function(ev){var ph=ev.target.closest&&ev.target.closest('.w-ph');if(!ph)return;ev.preventDefault();ph.classList.remove('drop');drop(ph,ev.dataTransfer.files&&ev.dataTransfer.files[0])});
  }
  function init(){
    if(!$('wp'))return;
    var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);bind();
    Promise.all([fetch('data/social/wochenplan.json',{cache:'no-store'}).then(function(r){return r.json()}),
      fetch('data/social/plan_bilder.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).catch(function(){return null})])
    .then(function(a){D=a[0];if(a[1]&&a[1].bilder){PB=a[1].bilder;PBV=a[1].erstellt||''}CUR=curWeek();render()})
    .catch(function(){$('wp').innerHTML='<div class="card span6"><p class="sub2">Wochenplan konnte nicht geladen werden.</p></div>'});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
