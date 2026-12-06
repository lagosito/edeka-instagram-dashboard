/* Redaktionsplan / Social-Media-Kalender für @edeka.berlin
   Daten: data/redaktionsplan.json. Karten lassen sich verschieben (Maus, Touch mit langem Drücken),
   Texte bearbeiten, neu anlegen und löschen. Änderungen speichert diese statische Seite im Browser
   (localStorage); „Änderungen kopieren“ gibt den Stand als JSON für data/redaktionsplan.json aus.
   Der Kalender erscheint in „Übersicht“ und im Tab „Redaktionsplan“ (ein Exemplar, wird verschoben). */
(function(){
  var CSS = ''
  + '#rpwrap{margin-top:14px}'
  + '.rp-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:4px 0 10px}'
  + '.rp-seg{display:flex;gap:4px;background:#fff;border-radius:999px;padding:4px}'
  + '.rp-seg button,.rp-chip,.rp-btn{font:600 13.5px "Inter Tight",Inter,sans-serif;border:0;background:none;color:#3E3B33;padding:9px 16px;border-radius:999px;cursor:pointer;min-height:38px}'
  + '.rp-seg button.on{background:#2A60FF;color:#fff}'
  + '.rp-chip,.rp-btn{background:#fff;display:inline-flex;align-items:center;gap:7px}'
  + '.rp-chip.off{opacity:.4}.rp-btn:disabled{opacity:.4;cursor:default}'
  + '.rp-btn.pri{background:#2A60FF;color:#fff}.rp-btn.del{color:#A3301B}'
  + '.rp-status{display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:13.5px;color:#6E6A60;margin:0 0 14px}.rp-status b{color:#2A60FF}'
  + '.rp-chip i,.rp-tag i,.rp-lg i{width:10px;height:10px;border-radius:3px;display:inline-block;background:var(--c)}'
  + '.rp-reel{--c:#2A60FF;--t:#fff}.rp-karussell{--c:#FFD43B;--t:#16150F}.rp-story{--c:#C9D6FF;--t:#16150F}'
  + '.rp-tiktok{--c:#16150F;--t:#fff}.rp-whatsapp{--c:#2E7D5B;--t:#fff}.rp-aktion{--c:#E0482B;--t:#fff}'
  + '.rp-grid{display:grid;grid-template-columns:84px repeat(7,minmax(0,1fr));gap:4px}'
  + '.rp-hd{font-size:12px;text-transform:uppercase;letter-spacing:.7px;color:#6E6A60;font-weight:600;padding:4px 6px}'
  + '.rp-kw{font-size:12.5px;color:#6E6A60;padding:8px 6px}.rp-kw b{display:block;color:#16150F;font-size:15px}'
  + '.rp-day{background:#fff;border-radius:10px;min-height:140px;padding:7px;display:flex;flex-direction:column;gap:4px;min-width:0;transition:background .15s}'
  + '.rp-day.out{background:rgba(255,255,255,.5)}.rp-day.out .rp-n{opacity:.45}'
  + '.rp-day.over,.rp-agd.over,.rp-back.over{background:#E9EEFF;box-shadow:inset 0 0 0 2px #2A60FF}'
  + '.rp-n{font-size:13px;font-weight:700;display:flex;justify-content:space-between;gap:4px}.rp-n small{color:#2A60FF;font-weight:600}'
  + '.rp-ev{display:block;width:100%;text-align:left;border:0;border-radius:7px;padding:4px 6px;font:600 12px/1.25 "Inter Tight",Inter,sans-serif;background:var(--c);color:var(--t);cursor:grab;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}'
  + '.rp-grid .rp-ev{touch-action:none}.rp-ag .rp-ev,.rp-back .rp-ev{touch-action:pan-y}'
  + '.rp-ev span{opacity:.75;margin-right:4px}'
  + '.rp-ev.offen{background:repeating-linear-gradient(135deg,color-mix(in srgb,var(--c) 32%,#fff) 0 6px,color-mix(in srgb,var(--c) 14%,#fff) 6px 12px);color:#16150F;box-shadow:inset 3px 0 0 var(--c)}'
  + '.rp-ev.moved{box-shadow:0 0 0 2px #F2F0EB,0 0 0 3.5px #2A60FF}'
  + '.rp-ev.lift{opacity:.3}'
  + '.rp-ghost{position:fixed;z-index:50;pointer-events:none;width:180px;transform:rotate(-2deg);box-shadow:0 12px 30px rgba(0,0,0,.25)}'
  + '.rp-ev:focus-visible,.rp-chip:focus-visible,.rp-seg button:focus-visible,.rp-btn:focus-visible{outline:2px solid #2A60FF;outline-offset:2px}'
  + '.rp-ag{display:grid;gap:4px}.rp-agkw{font-size:13px;color:#6E6A60;padding:12px 2px 4px}.rp-agkw b{color:#16150F}'
  + '.rp-agd{display:grid;grid-template-columns:64px minmax(0,1fr);gap:10px;background:#fff;border-radius:10px;padding:8px;min-height:44px;transition:background .15s}'
  + '.rp-agh{font-size:14px;line-height:1.25}.rp-agh small{display:block;color:#2A60FF;font-size:12px}.rp-agd.we .rp-agh b{color:#6E6A60}'
  + '.rp-agc{display:flex;flex-direction:column;gap:5px}.rp-ag .rp-ev{font-size:14px;padding:8px 10px}'
  + '.rp-back{display:grid;gap:8px;min-height:110px;border:1.5px dashed #D3CFC5;border-radius:12px;padding:10px;transition:background .15s}'
  + '.rp-back .rp-ev{padding:8px 10px;font-size:14px}.rp-back .rp-ev small{display:block;font-weight:500;opacity:.85;font-size:12.5px;margin-top:2px}'
  + '.rp-list td{vertical-align:top}.rp-list td:first-child{white-space:nowrap}'
  + '.rp-tag{display:inline-flex;align-items:center;gap:6px;white-space:nowrap;font-size:13px;font-weight:600}'
  + '.rp-st{font-size:12.5px;font-weight:600;padding:3px 10px;border-radius:999px;background:#E9EEFF;color:#2A60FF;white-space:nowrap}.rp-st.offen{background:#FDE4DE;color:#A3301B}'
  + '.rp-lg{display:grid;gap:9px;font-size:14px;color:#3E3B33}.rp-lg div{display:flex;gap:8px;align-items:center}'
  + '.rp-next{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:0 0 14px}'
  + '.rp-nx{background:#fff;border-radius:12px;padding:12px 14px}.rp-nx small{color:#6E6A60;font-size:12.5px;display:block}.rp-nx b{display:block;font-size:15px;line-height:1.3;margin-top:4px}'
  + '.rp-panel{position:fixed;right:16px;bottom:16px;width:min(400px,calc(100vw - 32px));max-height:calc(100vh - 32px);overflow:auto;background:#fff;border-radius:16px;padding:20px;box-shadow:0 18px 50px rgba(0,0,0,.2);display:none;z-index:40;font-family:"Inter Tight",Inter,sans-serif}'
  + '.rp-panel.on{display:block}.rp-panel h4{font-size:22px;letter-spacing:-.5px;line-height:1.15;margin:8px 30px 6px 0}'
  + '.rp-panel .x{position:absolute;right:8px;top:8px;width:40px;height:40px;border:0;background:none;font-size:20px;cursor:pointer;color:#16150F}'
  + '.rp-panel label{display:block;font-size:12.5px;color:#6E6A60;margin:12px 0 4px;font-weight:600}'
  + '.rp-panel input,.rp-panel select,.rp-panel textarea{width:100%;max-width:100%;min-width:0;box-sizing:border-box;font:16px "Inter Tight",Inter,sans-serif;min-height:40px;border:0;border-radius:10px;padding:0 12px;background:#F2F0EB;color:#16150F}'
  + '.rp-panel textarea{padding:9px 12px;min-height:76px;resize:vertical;line-height:1.4}.rp-panel input[type=date]{width:auto}'
  + '.rp-panel .rp-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:6px}.rp-panel .rp-row>div{flex:1 1 140px}'
  + '.rp-panel .rp-btn{background:#F2F0EB}.rp-panel .rp-btn.pri{background:#2A60FF;color:#fff}'
  + '.rp-nav{display:flex;gap:4px;align-items:center;background:#fff;border-radius:999px;padding:4px}'
  + '.rp-nav button{font:600 13.5px "Inter Tight",Inter,sans-serif;border:0;background:none;color:#3E3B33;min-width:38px;min-height:38px;border-radius:999px;cursor:pointer;padding:0 12px}'
  + '.rp-nav button:hover{background:#F2F0EB}.rp-nav button:disabled{opacity:.35;cursor:default;background:none}.rp-nav b{font-size:14px;padding:0 6px;white-space:nowrap}'
  + '.rp-nav button:focus-visible{outline:2px solid #2A60FF;outline-offset:2px}'
  + '.rp-n button,.rp-agh button,.rp-wh{font:inherit;border:0;background:none;padding:0;color:inherit;cursor:pointer;text-align:left}'
  + '.rp-n button:hover,.rp-agh button:hover b,.rp-wh:hover b{color:#2A60FF;text-decoration:underline}'
  + '.rp-wnote{font-size:13.5px;color:#6E6A60;margin:0 0 10px}.rp-wnote b{color:#16150F}'
  + '.rp-wk{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}'
  + '.rp-wd{background:#fff;border-radius:12px;min-height:320px;padding:8px;display:flex;flex-direction:column;gap:6px;min-width:0;transition:background .15s}'
  + '.rp-wd.we{background:rgba(255,255,255,.65)}.rp-wd.today{box-shadow:inset 0 0 0 2px #2A60FF}'
  + '.rp-wh{display:block;padding:2px 2px 6px;border-bottom:1px solid #EEEBE4;margin-bottom:2px;width:100%}'
  + '.rp-wh small{display:block;font-size:11.5px;text-transform:uppercase;letter-spacing:.7px;color:#6E6A60;font-weight:600}.rp-wh b{font-size:20px;letter-spacing:-.4px}'
  + '.rp-wh em{display:block;font-style:normal;font-size:11.5px;color:#2A60FF;font-weight:600}'
  + '.rp-wk .rp-ev{padding:7px 8px;font-size:13px;line-height:1.3;touch-action:none}'
  + '.rp-ev em{display:block;font-style:normal;font-size:11.5px;font-weight:700;opacity:.8;margin-bottom:1px}'
  + '.rp-wk .rp-ev small{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;font-weight:500;opacity:.85;font-size:12px;margin-top:3px}'
  + '.rp-wn{display:none;font-size:12.5px;color:#6E6A60;padding:2px}'
  + '.rp-strip{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin:0 0 12px}'
  + '.rp-strip button{font:600 13px "Inter Tight",Inter,sans-serif;border:0;background:#fff;border-radius:10px;padding:7px 4px;cursor:pointer;color:#3E3B33;min-height:52px}'
  + '.rp-strip button b{display:block;font-size:16px;color:#16150F}.rp-strip button small{display:block;font-size:11.5px;color:#6E6A60;font-weight:500}'
  + '.rp-strip button.on{background:#2A60FF;color:#fff}.rp-strip button.on b,.rp-strip button.on small{color:#fff}'
  + '.rp-strip button:focus-visible{outline:2px solid #2A60FF;outline-offset:2px}'
  + '.rp-dv{display:grid;gap:8px;background:#fff;border-radius:12px;padding:12px;min-height:160px}'
  + '.rp-dr{display:grid;grid-template-columns:72px minmax(0,1fr);gap:12px;align-items:start;padding:6px 0;border-bottom:1px solid #EEEBE4}.rp-dr:last-child{border-bottom:0}'
  + '.rp-dt{font-size:18px;font-weight:700;letter-spacing:-.3px;padding-top:8px}.rp-dt small{display:block;font-size:12px;color:#6E6A60;font-weight:500}'
  + '.rp-dc{display:block;width:100%;text-align:left;border:0;border-radius:12px;padding:12px 14px;background:#F2F0EB;cursor:pointer;font:inherit;color:#16150F;box-shadow:inset 4px 0 0 var(--c)}'
  + '.rp-dc.offen{background:repeating-linear-gradient(135deg,#F7F5F0 0 6px,#EFECE5 6px 12px)}.rp-dc.moved{box-shadow:inset 4px 0 0 var(--c),0 0 0 2px #2A60FF}'
  + '.rp-dc b{display:block;font-size:17px;line-height:1.25;margin:6px 0 4px}.rp-dc p{margin:0;font-size:14.5px;line-height:1.45;color:#3E3B33}'
  + '.rp-dc .rp-dm{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px;font-size:12.5px;color:#6E6A60}'
  + '.rp-dc:hover{background:#E9EEFF}.rp-dc:focus-visible{outline:2px solid #2A60FF;outline-offset:2px}'
  + '.rp-bo{display:inline-flex;align-items:center;gap:4px;background:#fff;color:#16150F;border-radius:999px;padding:1px 7px 1px 5px;font:700 10.5px/1.5 "Inter Tight",Inter,sans-serif;letter-spacing:.1px;white-space:nowrap;vertical-align:1px;margin:0 0 3px}'
  + '.rp-bo i,.rp-bos i,.rp-lgb i{width:9px;height:9px;border-radius:50%;display:inline-block;background:var(--b);flex:none}'
  + '.rp-bo.none{color:#6E6A60}.rp-ev .rp-bo{display:flex;width:max-content;max-width:100%}'
  + '.rp-dc .rp-bo,.rp-nx .rp-bo,.rp-list .rp-bo,.rp-panel .rp-bo{font-size:12.5px;padding:3px 10px 3px 8px;background:#fff;box-shadow:inset 0 0 0 1.5px var(--b)}'
  + '.rp-bos{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:0 0 12px}'
  + '.rp-bos button{border:0;background:#fff;border-radius:12px;padding:10px 12px;text-align:left;cursor:pointer;font:inherit;color:#16150F;box-shadow:inset 0 3px 0 var(--b);min-height:84px}'
  + '.rp-bos button.off{opacity:.4}.rp-bos button:focus-visible{outline:2px solid #2A60FF;outline-offset:2px}'
  + '.rp-bos small{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:700}'
  + '.rp-bos b{display:block;font-size:28px;letter-spacing:-.6px;line-height:1.1;margin-top:4px}.rp-bos b span{font-size:13px;font-weight:600;color:#6E6A60;letter-spacing:0;margin-left:4px}'
  + '.rp-bos em{display:block;font-style:normal;font-size:12px;color:#6E6A60;margin-top:2px}.rp-bos .zero b{color:#A3301B}'
  + '.rp-bar2{display:flex;height:10px;border-radius:999px;overflow:hidden;background:#E1DED6;margin:0 0 10px}.rp-bar2 span{background:var(--b);height:100%}'
  + '.rp-miss{display:block;margin-top:6px;font-size:11.5px;line-height:1.35;color:#A3301B;font-weight:600}.rp-miss i{width:7px;height:7px;border-radius:50%;display:inline-block;background:var(--b);margin:0 3px 0 4px}'
  + '.rp-wnote .rp-miss{display:inline;margin:0 0 0 6px}'
  + '.rp-ka{background:#fff;border-radius:14px;padding:14px 16px;margin:0 0 14px}'
  + '.rp-kal{display:flex;height:30px;border-radius:8px;overflow:hidden;position:relative;margin:4px 0 6px}'
  + '.rp-kal button{border:0;background:var(--k);color:#fff;font:700 12px "Inter Tight",Inter,sans-serif;cursor:pointer;padding:0 8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;opacity:.45;text-align:left}'
  + '.rp-kal button.on{opacity:1}.rp-kal button:focus-visible{outline:2px solid #2A60FF;outline-offset:-2px}'
  + '.rp-kal i{position:absolute;top:-3px;bottom:-3px;width:2px;background:#2A60FF;pointer-events:none}'
  + '.rp-kax{display:flex;justify-content:space-between;font-size:11.5px;color:#6E6A60;margin-bottom:10px}'
  + '.rp-kac{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:18px;align-items:start}'
  + '.rp-kac small{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.6px;color:#6E6A60}.rp-kac small i{width:10px;height:10px;border-radius:3px;background:var(--k)}'
  + '.rp-kac h3{margin:6px 0 6px;font-size:24px;line-height:1.15;letter-spacing:-.4px}.rp-kac p{margin:0 0 6px;font-size:14px;line-height:1.45;color:#3E3B33}'
  + '.rp-kac .rg{background:#F7F5F0;border-radius:10px;padding:10px 12px;font-size:13.5px;line-height:1.45}.rp-kac .rg b{display:block;font-size:11.5px;text-transform:uppercase;letter-spacing:.6px;color:#6E6A60;margin-bottom:2px}'
  + '.rp-kam{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-top:8px}.rp-kam span{background:#F7F5F0;border-radius:8px;padding:6px 8px;font-size:12px;box-shadow:inset 0 3px 0 var(--b)}.rp-kam b{display:block;font-size:18px}.rp-kam .z b{color:#A3301B}'
  + '.rp-kat{display:inline-block;margin-top:4px;font-size:11px;font-weight:700;color:#fff;background:var(--k);border-radius:4px;padding:1px 5px}'
  + '@media(max-width:760px){.rp-kac{grid-template-columns:1fr}.rp-kac h3{font-size:20px}.rp-kal button{font-size:0;padding:0}}'
  + '.rp-acc{background:#fff;border-radius:14px;margin:0 0 8px}'
  + '.rp-acch{display:flex;align-items:center;gap:10px;width:100%;border:0;background:none;font:inherit;color:#16150F;cursor:pointer;text-align:left;padding:12px 14px;min-height:48px;border-radius:14px}'
  + '.rp-acch:hover{background:#F7F5F0}.rp-acch:focus-visible{outline:2px solid #2A60FF;outline-offset:-2px}'
  + '.rp-acch .cv{flex:none;width:28px;height:28px;border-radius:50%;background:#F2F0EB;display:grid;place-items:center;font-size:20px;font-weight:700;line-height:1;padding-bottom:2px;transition:transform .2s}'
  + '.rp-acc.open .rp-acch .cv{transform:rotate(90deg);background:#2A60FF;color:#fff}'
  + '.rp-acch b{font-size:15px;white-space:nowrap}.rp-acch .sm{font-size:13px;color:#6E6A60;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
  + '.rp-accb{padding:0 14px 14px}.rp-accb .rp-ka{padding:0;margin:0}.rp-accb .rp-bos{margin-bottom:0}'
  + '.rp-acc.open .rp-acch .sm{display:none}'
  + '@media(prefers-reduced-motion:reduce){.rp-acch .cv{transition:none}}'
  + '.rp-arw{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}'
  + '.rp-arw button{font:600 13px "Inter Tight",Inter,sans-serif;border:0;background:#F2F0EB;border-radius:999px;padding:0 14px;min-height:36px;cursor:pointer;color:#3E3B33}.rp-arw button.on{background:#16150F;color:#fff}'
  + '.rp-arw button:focus-visible{outline:2px solid #2A60FF;outline-offset:2px}'
  + '.rp-arl{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 18px}'
  + '.rp-arl li{display:grid;grid-template-columns:28px minmax(0,1fr) auto;gap:8px;align-items:center;padding:7px 0;border-bottom:1px solid #EEEBE4;font-size:14px}'
  + '.rp-arl .pr{width:26px;height:26px;border-radius:50%;background:#16150F;color:#fff;display:grid;place-items:center;font-size:12px;font-weight:700}'
  + '.rp-arl .kn{font-size:11.5px;color:#6E6A60;display:block;margin-top:1px}'
  + '.rp-arl .ok{font-size:12px;font-weight:700;color:#1E7B4A;white-space:nowrap}.rp-arl .no{font-size:12px;font-weight:600;color:#A3301B;white-space:nowrap}'
  + '.rp-ars{font-size:12.5px;color:#3E3B33;margin:-4px 0 10px;line-height:1.5}.rp-ars b{margin-right:4px}'
  + '.rp-ar{display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:600;color:#3E3B33;background:#F2F0EB;border-radius:999px;padding:2px 8px;margin-top:6px}'
  + '@media(max-width:760px){.rp-arl{grid-template-columns:1fr}}'
  + '.rp-bosh{font-size:13.5px;color:#6E6A60;margin:0 0 8px}.rp-bosh b{color:#16150F}'
  + '.rp-lg .rp-lgb{display:grid;gap:9px;align-items:stretch;margin-top:8px;padding-top:14px;border-top:1px solid #E1DED6}'
  + '@media(max-width:860px){.rp-next{grid-template-columns:1fr}.rp-bos{grid-template-columns:repeat(2,minmax(0,1fr))}}'
  + '@media(max-width:760px){.rp-wk{grid-template-columns:1fr}.rp-wd{min-height:0;flex-direction:row;flex-wrap:wrap}.rp-wd .rp-wh{display:flex;gap:8px;align-items:baseline;border:0;padding:2px;margin:0}.rp-wd .rp-wh b{font-size:16px}.rp-wd>.rp-ev{flex:1 1 100%;touch-action:pan-y}.rp-wn{display:block}.rp-strip button{min-height:48px;padding:6px 2px}.rp-dr{grid-template-columns:56px minmax(0,1fr);gap:8px}.rp-dt{font-size:16px}}'
  + '@media(max-width:760px){.rp-list thead{display:none}.rp-list tr{display:grid;padding:8px 0;border-bottom:1px solid #E1DED6}.rp-list td{border:0;padding:3px 0}.rp-chips{display:flex;gap:6px;overflow-x:auto;width:100%;padding-bottom:4px}.rp-chip{flex:none}}'
  + '@media(max-width:600px){.rp-panel{left:0;right:0;bottom:0;width:100%;border-radius:18px 18px 0 0;max-height:86vh}}'
  + '@media(prefers-reduced-motion:reduce){.rp-day,.rp-agd,.rp-back,.rp-wd{transition:none}.rp-ghost{transform:none}}';

  var CH = {reel:'Instagram Reel',karussell:'Instagram Feed',story:'Instagram Story',tiktok:'TikTok',whatsapp:'WhatsApp',aktion:'Gewinnspiel / Aktion'};
  var CHD = {reel:'POV-Serie, Wein-Gewinnspiel, E center',karussell:'App-Angebote / digitaler Handzettel',story:'App-Adventskalender täglich, App-Angebote',tiktok:'im aktuellen Plan nicht belegt',whatsapp:'im aktuellen Plan nicht belegt',aktion:'Weihnachtsgewinnspiel: Start, Schluss, Auslosung'};
  var BO = {frequenz:{n:'Frequenz',d:'Social bringt Menschen in den Markt',c:'#E8590C'},app:{n:'App',d:'Jeder Inhalt führt in die EDEKA App',c:'#7048E8'},frische:{n:'Frische',d:'Frische, die man im Feed sieht',c:'#0CA678'},region:{n:'Regionalität',d:'Herkunft als Beweis für Qualität',c:'#8B5E34'}};
  var BOK = ['frequenz','app','frische','region'];
  function bo(e){var b=BO[e.bo];return b?'<span class="rp-bo" style="--b:'+b.c+'" title="Botschaft: '+esc(b.n)+' · '+esc(b.d)+'"><i></i>'+esc(b.n)+'</span>':'<span class="rp-bo none" style="--b:#D3CFC5" title="Noch keiner Botschaft zugeordnet"><i></i>ohne Botschaft</span>'}
  var ORD = {aktion:0,reel:1,karussell:2,tiktok:3,story:4,whatsapp:5};
  var DN = ['Mo','Di','Mi','Do','Fr','Sa','So'];
  var MONTHS = [{k:'2026-12',n:'Dezember 2026',r:['2026-11-30','2026-12-31']},{k:'2027-01',n:'Januar 2027',r:['2027-01-01','2027-01-31']}];
  var KEY = 'edeka-redaktionsplan-v1';
  var D = null, BASE = null;
  var MIN = '2026-11-30', MAX = '2027-01-31';
  var AKEY='edeka-rp-acc', V = {acc:(function(){try{return JSON.parse(localStorage.getItem('edeka-rp-acc'))||{}}catch(e){return {}}})(), m:'2026-12', v:'monat', wk:null, day:null, off:{}, offB:{}, sel:null, del:null, reset:false, undo:[], msg:''};

  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function dt(d){return new Date(d+'T12:00:00Z')}
  function iso(x){return x.toISOString().slice(0,10)}
  function diff(a,b){return Math.round((dt(b)-dt(a))/864e5)}
  function add(d,n){var x=dt(d);x.setUTCDate(x.getUTCDate()+n);return iso(x)}
  function wd(d){return (dt(d).getUTCDay()+6)%7}
  function kw(d){var x=dt(d);x.setUTCDate(x.getUTCDate()-wd(d)+3);var f=new Date(Date.UTC(x.getUTCFullYear(),0,4));return 1+Math.round(((x-f)/864e5-3+((f.getUTCDay()+6)%7))/7)}
  function fmt(d){return d?DN[wd(d)]+' '+d.slice(8)+'.'+d.slice(5,7)+'.':'ohne Termin'}
  function month(){for(var i=0;i<MONTHS.length;i++)if(MONTHS[i].k===V.m)return MONTHS[i]}
  function inM(e){var r=month().r;return e.d&&e.d>=r[0]&&e.d<=r[1]}
  function byId(id){for(var i=0;i<D.entries.length;i++)if(D.entries[i].id===id)return D.entries[i]}
  function moved(e){return e.o!=null&&e.d!==e.o}
  function vis(){return D.entries.filter(function(e){return !V.off[e.ch]&&!V.offB[BO[e.bo]?e.bo:'none']}).sort(function(a,b){return (a.d||'').localeCompare(b.d||'')||(a.t||'').localeCompare(b.t||'')||ORD[a.ch]-ORD[b.ch]})}
  function $(id){return document.getElementById(id)}
  function clamp(d){return d<MIN?MIN:d>MAX?MAX:d}
  function mon(d){return add(d,-wd(d))}
  function today(){return iso(new Date())}
  function dm(d){return d.slice(8)+'.'+d.slice(5,7)+'.'}
  function evsOn(list,d){return list.filter(function(e){return e.d===d})}
  function narrow(){return window.matchMedia('(max-width:760px)').matches}

  function store(){try{localStorage.setItem(KEY,JSON.stringify({base:BASE,entries:D.entries,updated:D.updated}))}catch(e){}}
  function changed(){D.updated=new Date().toISOString();store();render();}

  function chip(e,big){
    return '<button class="rp-ev rp-'+e.ch+(e.st==='z'?' offen':'')+(moved(e)?' moved':'')+'" data-rpi="'+esc(e.id)+'" title="'+esc(e.ti)+'">'
      +bo(e)+(e.t&&!big?'<span>'+esc(e.t)+'</span>':'')+esc(e.ti)+(big?'<small>'+esc(e.de)+'</small>':'')+'</button>';
  }
  function grid(){
    var first=V.m+'-01', d=add(first,-wd(first)), list=vis(), hol=D.holidays||[];
    var h='<div class="rp-grid"><div class="rp-hd">KW</div>'+DN.map(function(x){return '<div class="rp-hd">'+x+'</div>'}).join('');
    for(var w=0;w<6;w++){
      if(w>0&&d.slice(0,7)!==V.m)break;
      h+='<div class="rp-kw"><b>KW '+kw(d)+'</b>'+esc((D.weekNotes||{})[d]||'')+'<br>'+kaTag(d)+(kaOf(add(d,6))!==kaOf(d)?' '+kaTag(add(d,6)):'')+missing(d)+'</div>';
      for(var j=0;j<7;j++){
        var dd=d, evs=list.filter(function(e){return e.d===dd});
        h+='<div class="rp-day'+(d.slice(0,7)===V.m?'':' out')+'" data-rpdrop="'+d+'"><div class="rp-n"><button data-rpday="'+d+'" title="Tagesansicht">'+(+d.slice(8))+'</button>'+(hol.indexOf(d)>-1?'<small>Feiertag</small>':'')+'</div>'+evs.map(function(e){return chip(e)}).join('')+'</div>';
        d=add(d,1);
      }
    }
    return h+'</div>';
  }
  function agenda(r){
    r=r||month().r; var list=vis(), d=r[0], h='<div class="rp-ag">', hol=D.holidays||[];
    while(d<=r[1]){
      var dd=d, evs=list.filter(function(e){return e.d===dd});
      if(d===r[0]||wd(d)===0){var n=(D.weekNotes||{})[d];h+='<div class="rp-agkw"><b>KW '+kw(d)+'</b>'+(n?' · '+esc(n):'')+missing(mon(d))+'</div>'}
      h+='<div class="rp-agd'+(wd(d)>4?' we':'')+'" data-rpdrop="'+d+'"><div class="rp-agh"><button data-rpday="'+d+'"><b>'+DN[wd(d)]+' '+d.slice(8)+'.'+d.slice(5,7)+'.</b></button>'+(hol.indexOf(d)>-1?'<small>Feiertag</small>':'')+'</div><div class="rp-agc">'+evs.map(function(e){return chip(e)}).join('')+'</div></div>';
      d=add(d,1);
    }
    return h+'</div>';
  }
  function wchip(e){
    return '<button class="rp-ev rp-'+e.ch+(e.st==='z'?' offen':'')+(moved(e)?' moved':'')+'" data-rpi="'+esc(e.id)+'" title="'+esc(e.ti)+'">'
      +bo(e)+'<em>'+(e.t?esc(e.t)+' · ':'')+esc(CH[e.ch])+'</em>'+esc(e.ti)+(e.de?'<small>'+esc(e.de)+'</small>':'')+'</button>';
  }
  function wnote(m){var n=(D.weekNotes||{})[m];return '<p class="rp-wnote"><b>KW '+kw(m)+'</b> · '+dm(m)+'–'+dm(add(m,6))+add(m,6).slice(0,4)+(n?' · '+esc(n):'')+' '+kaTag(m)+(kaOf(add(m,6))!==kaOf(m)?' '+kaTag(add(m,6)):'')+missing(m)+'</p>'}
  function artStrip(m){var w=artWeek(m);return w?'<p class="rp-ars"><b>Artikel KW '+w.kw+':</b>'+w.arts.filter(function(a){return a.k.indexOf('social')>-1}).map(function(a){return a.p+' '+esc(a.n)}).join(' · ')+'</p>':''}
  function week(){
    var m=V.wk, list=vis(), hol=D.holidays||[], td=today(), h=wnote(m)+artStrip(m)+'<div class="rp-wk">';
    for(var j=0;j<7;j++){
      var d=add(m,j), evs=evsOn(list,d), out=d<MIN||d>MAX;
      h+='<div class="rp-wd'+(j>4?' we':'')+(d===td?' today':'')+'"'+(out?'':' data-rpdrop="'+d+'"')+'><button class="rp-wh" data-rpday="'+d+'" title="Tagesansicht"><small>'+DN[j]+'</small><b>'+dm(d)+'</b>'+(hol.indexOf(d)>-1?'<em>Feiertag</em>':'')+'</button>'
        +evs.map(wchip).join('')+(evs.length?'':'<span class="rp-wn">nichts geplant</span>')+'</div>';
    }
    return h+'</div>';
  }
  function dayView(){
    var d=V.day, m=mon(d), list=vis(), hol=D.holidays||[], td=today();
    var h=wnote(m)+artStrip(m)+'<div class="rp-strip">';
    for(var j=0;j<7;j++){var x=add(m,j),n=evsOn(list,x).length,out=x<MIN||x>MAX;
      h+='<button data-rpday="'+x+'"'+(x===d?' class="on"':'')+(out?' disabled style="opacity:.4;cursor:default"':'')+'>'+DN[j]+'<b>'+(+x.slice(8))+'</b><small>'+(n?n+' Karte'+(n>1?'n':''):'–')+'</small></button>'}
    h+='</div>';
    var evs=evsOn(list,d);
    h+='<div class="rp-dv" data-rpdrop="'+d+'">'+(hol.indexOf(d)>-1?'<p class="sub2" style="margin:0;color:#2A60FF;font-weight:600">Feiertag</p>':'')
      +(evs.length?evs.map(function(e){
        return '<div class="rp-dr"><div class="rp-dt">'+(e.t?esc(e.t)+'<small>Uhr</small>':'<small>ohne Uhrzeit</small>')+'</div>'
          +'<button class="rp-dc rp-'+e.ch+(e.st==='z'?' offen':'')+(moved(e)?' moved':'')+'" data-rpi="'+esc(e.id)+'"><span class="rp-tag rp-'+e.ch+'"><i></i>'+esc(CH[e.ch])+'</span> '+bo(e)+'<b>'+esc(e.ti)+'</b>'+(e.de?'<p>'+esc(e.de)+'</p>':'')+(e.ar?'<span class="rp-ar">Artikel: '+esc(e.ar)+'</span>':'')
          +'<span class="rp-dm"><span class="rp-st'+(e.st==='z'?' offen':'')+'">'+(e.st==='z'?'Zu klären':'Geplant')+'</span>'+(e.src?'<span>'+esc(e.src)+'</span>':'')+(moved(e)?'<span>verschoben, ursprünglich '+esc(fmt(e.o))+'</span>':'')+'</span></button></div>'}).join('')
      :'<p class="sub2" style="margin:0">An diesem Tag ist nichts geplant'+(d===td?' (heute)':'')+'. Karten aus „Noch ohne Termin“ hierher ziehen oder über „+ Neue Karte“ anlegen.</p>')
      +'</div>';
    return h;
  }
  function nav(){
    var w=V.v==='woche', lab, prev, nxt;
    if(w){lab='KW '+kw(V.wk)+' · '+dm(V.wk)+'–'+dm(add(V.wk,6));prev=V.wk>MIN;nxt=add(V.wk,7)<=MAX}
    else{lab=DN[wd(V.day)]+' '+dm(V.day)+V.day.slice(0,4);prev=V.day>MIN;nxt=V.day<MAX}
    var td=today(), inR=td>=MIN&&td<=MAX;
    return '<div class="rp-nav"><button data-rpnav="-1" aria-label="'+(w?'Vorige Woche':'Voriger Tag')+'"'+(prev?'':' disabled')+'>←</button><b aria-live="polite">'+lab+'</b><button data-rpnav="1" aria-label="'+(w?'Nächste Woche':'Nächster Tag')+'"'+(nxt?'':' disabled')+'>→</button>'
      +(inR?'<button data-rpnav="0">Heute</button>':'')+'</div>';
  }
  function go(n){
    if(n===0){var t=clamp(today());V.day=t;V.wk=mon(t)}
    else if(V.v==='woche'){var w=add(V.wk,7*n);if(w<=MAX&&add(w,6)>=MIN)V.wk=w;V.day=clamp(V.wk<MIN?MIN:V.wk)}
    else{V.day=clamp(add(V.day,n));V.wk=mon(V.day)}
    V.m=V.day.slice(0,7)==='2026-11'?'2026-12':V.day.slice(0,7);
    render();
  }
  function missing(m){
    var e=add(m,6), list=D.entries.filter(function(x){return x.d&&x.d>=m&&x.d<=e});
    if(!list.length)return '';
    var miss=BOK.filter(function(k){return !list.some(function(x){return x.bo===k})});
    return miss.length?'<span class="rp-miss" title="In dieser Woche ist kein Asset für diese Botschaft geplant">fehlt:'+miss.map(function(k){return '<i style="--b:'+BO[k].c+'"></i>'+esc(BO[k].n)}).join('')+'</span>':'';
  }
  var ART={};
  var ARK={social:'Social',radio:'Radio',web:'Website'};
  function artWeek(m){for(var k in ART)if(ART[k].von===m)return ART[k];return null}
  function artWeeks(){return Object.keys(ART).sort().map(function(k){return ART[k]})}
  function artPick(){
    if(V.arw&&artWeek(V.arw))return V.arw;
    var p=period(), m=mon(p.a), ws=artWeeks(), td=mon(today());
    if(V.v==='woche'||V.v==='tag')return m;
    if(artWeek(td)&&td>=m&&td<=p.b)return td;
    var f=ws.filter(function(w){return w.von>=m&&w.von<=p.b})[0]||ws.filter(function(w){return w.von>=td})[0]||ws[ws.length-1];
    return f?f.von:m;
  }
  function artUse(m,name){var e=add(m,6);return D.entries.filter(function(x){return x.d&&x.d>=m&&x.d<=e&&x.ar===name})}
  function articles(){
    var ws=artWeeks(); if(!ws.length)return '';
    var m=artPick(), w=artWeek(m);
    var h='<div class="rp-arw">'+ws.map(function(x){return '<button data-rparw="'+x.von+'" class="'+(x.von===m?'on':'')+'">KW '+x.kw+' · '+dm(x.von)+'</button>'}).join('')+'</div>';
    if(!w)return h+'<p class="sub2" style="margin:0">Für KW '+kw(m)+' liegt noch keine Artikelplanung vor. Sie wird donnerstags für die übernächste Woche gepflegt.</p>';
    var soc=w.arts.filter(function(a){return a.k.indexOf('social')>-1}), done=soc.filter(function(a){return artUse(m,a.n).length}).length;
    h+='<p class="rp-bosh"><b>KW '+w.kw+' · '+dm(w.von)+'–'+dm(add(w.von,6))+'</b> · '+soc.length+' Artikel für Social Media Berlin, nach Priorität · '+done+' davon schon einer Karte zugeordnet</p><ol class="rp-arl">';
    w.arts.forEach(function(a){var u=artUse(m,a.n), sc=a.k.indexOf('social')>-1;
      h+='<li><span class="pr">'+a.p+'</span><span>'+esc(a.n)+'<span class="kn">'+a.k.map(function(k){return ARK[k]}).join(' · ')+'</span></span>'
        +(sc?(u.length?'<span class="ok" title="'+esc(u.map(function(x){return fmt(x.d)+' '+CH[x.ch]}).join(', '))+'">✓ '+esc(fmt(u[0].d).slice(0,6))+(u.length>1?' +'+(u.length-1):'')+'</span>':'<span class="no">offen</span>'):'')+'</li>'});
    return h+'</ol><p class="sub2" style="margin:10px 0 0">Artikel einer Karte zuordnen: Karte öffnen, „Bearbeiten“, Feld „Artikel der Woche“. Quelle: '+esc(D.artQuelle||'Artikelplanung EDEKA Minden-Hannover')+'.</p>';
  }
  function sumArt(){var m=artPick(), w=artWeek(m);return w?'KW '+w.kw+': '+w.arts.slice(0,3).map(function(a){return esc(a.n)}).join(', ')+(w.arts.length>3?' +'+(w.arts.length-3):''):'noch keine Planung für KW '+kw(m)}
  function kas(){return D.campaigns||[]}
  function kaOf(d){if(!d)return null;var k=kas();for(var i=0;i<k.length;i++)if(d>=k[i].a&&d<=k[i].b)return k[i];return null}
  function kaTag(d){var k=kaOf(d);return k?'<span class="rp-kat" style="--k:'+k.c+'">'+esc(k.n)+'</span>':''}
  function campaigns(){
    var K=kas(); if(!K.length)return '';
    var a0=K[0].a, a1=MAX, span=diff(a0,a1)+1, p=period(), td=today();
    var cur=V.ka?K.filter(function(k){return k.id===V.ka})[0]:null;
    if(!cur)cur=kaOf(p.a<=td&&td<=p.b?td:p.a)||kaOf(p.b)||K[1];
    var h='<div class="rp-ka"><p class="rp-bosh" style="margin:0">Darunter zahlt jedes Asset auf eine der vier Botschaften ein. Klick auf eine Phase zeigt sie.</p><div class="rp-kal">';
    K.forEach(function(k){var w=(diff(k.a<a0?a0:k.a,k.b>a1?a1:k.b)+1)*100/span;h+='<button data-rpk="'+k.id+'" style="--k:'+k.c+';width:'+w+'%" class="'+(k===cur?'on':'')+'" title="'+esc(k.n+' · '+fmt(k.a)+'–'+fmt(k.b))+'">'+esc(k.n)+'</button>'});
    if(td>=a0&&td<=a1)h+='<i style="left:'+((diff(a0,td)+.5)*100/span)+'%" title="Heute"></i>';
    h+='</div><div class="rp-kax"><span>'+fmt(a0)+'</span><span>Heute: blaue Linie</span><span>'+fmt(a1)+'</span></div>';
    var list=D.entries.filter(function(e){return e.d&&e.d>=cur.a&&e.d<=cur.b}), tot=list.length;
    h+='<div class="rp-kac" style="--k:'+cur.c+'"><div><small><i></i>'+esc(cur.n)+' · '+fmt(cur.a)+'–'+fmt(cur.b)+(td>=cur.a&&td<=cur.b?' · läuft':'')+'</small><h3>'+esc(cur.claim)+'</h3><p>'+esc(cur.idee||'')+'</p>'
      +(cur.sign?'<p><b>Absender:</b> „'+esc(cur.sign)+'“</p>':'')+'</div><div>'
      +(cur.regel?'<div class="rg"><b>Leitplanke für jedes Asset</b>'+esc(cur.regel)+'</div>':'')
      +'<div class="rp-kam">'+BOK.map(function(k){var n=list.filter(function(e){return e.bo===k}).length;return '<span style="--b:'+BO[k].c+'"'+(n?'':' class="z"')+'><b>'+n+'</b>'+esc(BO[k].n)+'</span>'}).join('')+'</div>'
      +'<p class="sub2" style="margin:6px 0 0">'+tot+' Asset'+(tot===1?'':'s')+' in dieser Phase geplant'+(D.campaignNext?' · danach ab '+fmt(D.campaignNext.d)+' '+D.campaignNext.d.slice(0,4)+': '+esc(D.campaignNext.n):'')+'</p></div></div></div>';
    return h;
  }
  function period(){
    if(V.v==='woche')return {a:V.wk,b:add(V.wk,6),n:'in KW '+kw(V.wk)};
    if(V.v==='tag')return {a:V.day,b:V.day,n:'am '+fmt(V.day)};
    var m=month();return {a:m.r[0],b:m.r[1],n:'im '+m.n};
  }
  function bos(){
    var p=period(), list=D.entries.filter(function(e){return e.d&&e.d>=p.a&&e.d<=p.b&&!V.off[e.ch]});
    var tot=list.length, none=list.filter(function(e){return !BO[e.bo]}).length;
    var h='<p class="rp-bosh"><b>Botschaften '+esc(p.n)+'</b> · '+tot+' Asset'+(tot===1?'':'s')+' geplant'+(none?' · '+none+' ohne Botschaft':'')+'. Klick blendet eine Botschaft aus oder ein.</p><div class="rp-bos">';
    BOK.forEach(function(k){var b=BO[k], n=list.filter(function(e){return e.bo===k}).length, pc=tot?Math.round(n*100/tot):0;
      h+='<button data-rpb="'+k+'" style="--b:'+b.c+'" class="'+(V.offB[k]?'off ':'')+(n?'':'zero')+'" aria-pressed="'+(!V.offB[k])+'"><small><i></i>'+esc(b.n)+'</small><b>'+n+'<span>'+(tot?pc+' %':'')+'</span></b><em>'+esc(b.d)+'</em></button>'});
    h+='</div>';
    if(tot)h=h.replace('<div class="rp-bos">','<div class="rp-bar2" role="img" aria-label="Anteil je Botschaft">'+BOK.map(function(k){var n=list.filter(function(e){return e.bo===k}).length;return n?'<span style="--b:'+BO[k].c+';width:'+(n*100/tot)+'%" title="'+esc(BO[k].n)+': '+n+'"></span>':''}).join('')+'</div><div class="rp-bos">');
    return h;
  }
  function table(){
    var r=vis().filter(inM);
    return '<div style="overflow-x:auto"><table class="rp-list"><thead><tr><th>Datum</th><th>Kanal</th><th>Botschaft</th><th>Inhalt</th><th>Baustein</th><th>Status</th></tr></thead><tbody>'
      + r.map(function(e){return '<tr><td>'+fmt(e.d)+(e.t?' · '+esc(e.t):'')+'</td><td><span class="rp-tag rp-'+e.ch+'"><i></i>'+esc(CH[e.ch])+'</span></td><td>'+bo(e)+'</td><td><button class="rp-btn" style="padding:0;min-height:0;background:none;font-weight:700;text-align:left" data-rpi="'+esc(e.id)+'">'+esc(e.ti)+'</button><div class="sub2">'+esc(e.de)+'</div></td><td class="sub2">'+esc(e.src)+'</td><td><span class="rp-st'+(e.st==='z'?' offen':'')+'">'+(e.st==='z'?'Zu klären':'Geplant')+'</span></td></tr>'}).join('')
      + '</tbody></table></div>';
  }
  function next(){
    var today=iso(new Date());
    var r=D.entries.filter(function(e){return e.d&&e.d>=today&&(e.ch==='reel'||e.ch==='karussell'||e.ch==='aktion')}).sort(function(a,b){return a.d.localeCompare(b.d)||(a.t||'').localeCompare(b.t||'')||ORD[a.ch]-ORD[b.ch]}).slice(0,3);
    if(!r.length)return '';
    return '<div class="rp-next">'+r.map(function(e){return '<button class="rp-nx" style="border:0;text-align:left;cursor:pointer;font:inherit" data-rpi="'+esc(e.id)+'"><span class="rp-tag rp-'+e.ch+'"><i></i>'+esc(CH[e.ch])+'</span> '+bo(e)+'<small>'+fmt(e.d)+(e.t?' · '+esc(e.t)+' Uhr':'')+'</small><b>'+esc(e.ti)+'</b></button>'}).join('')+'</div>';
  }
  function status(){
    var n=D.entries.filter(moved).length;
    return '<div class="rp-status"><span>'+(V.msg?esc(V.msg):'Änderungen werden in diesem Browser gespeichert.')+'</span>'
      +(n?'<span><b>'+n+'</b> Karte'+(n>1?'n':'')+' verschoben</span>':'')
      +'<button class="rp-btn" data-rpa="new">+ Neue Karte</button>'
      +'<button class="rp-btn" data-rpa="undo"'+(V.undo.length?'':' disabled')+'>Rückgängig</button>'
      +'<button class="rp-btn" data-rpa="copy">Änderungen kopieren</button>'
      +(V.reset?'<button class="rp-btn del" data-rpa="resetok">Ja, auf Stand der Datei zurücksetzen</button><button class="rp-btn" data-rpa="resetno">Abbrechen</button>':'<button class="rp-btn" data-rpa="reset">Zurücksetzen</button>')
      +'</div>';
  }
  function acc(id,title,sum,body){
    if(!body)return '';
    var o=V.acc[id]===undefined?id==='ar':!!V.acc[id];
    return '<section class="rp-acc'+(o?' open':'')+'"><button class="rp-acch" data-rpacc="'+id+'" aria-expanded="'+o+'"><span class="cv" aria-hidden="true">›</span><b>'+title+'</b><span class="sm">'+sum+'</span></button>'+(o?'<div class="rp-accb">'+body+'</div>':'')+'</section>';
  }
  function sumNext(){
    var td=iso(new Date()), e=D.entries.filter(function(e){return e.d&&e.d>=td&&(e.ch==='reel'||e.ch==='karussell'||e.ch==='aktion')}).sort(function(a,b){return a.d.localeCompare(b.d)||(a.t||'').localeCompare(b.t||'')})[0];
    return e?fmt(e.d)+(e.t?' · '+esc(e.t):'')+' · '+esc(e.ti):'';
  }
  function sumKa(){
    var k=kaOf(today()); return k?'läuft: '+esc(k.n)+' · „'+esc(k.claim)+'“':(kas().length?'Black Week bis Jahresstart 2027':'');
  }
  function sumBo(){
    var p=period(), list=D.entries.filter(function(e){return e.d&&e.d>=p.a&&e.d<=p.b&&!V.off[e.ch]});
    return esc(p.n)+': '+BOK.map(function(k){return esc(BO[k].n)+' '+list.filter(function(e){return e.bo===k}).length}).join(' · ');
  }
  function render(){
    var root=$('rp'); if(!root||!D)return;
    var cnt=function(c){return D.entries.filter(function(e){return e.ch===c&&inM(e)}).length};
    root.innerHTML = acc('ar','Artikel der Woche',sumArt(),articles())
      + acc('nx','Als Nächstes',sumNext(),next())
      + acc('ka','Kampagnen',sumKa(),campaigns())
      + acc('bo','Botschaften',sumBo(),bos())
      + status()
      + '<div class="rp-bar"><div class="rp-seg">'+[['monat','Monat'],['woche','Woche'],['tag','Tag'],['liste','Liste']].map(function(x){return '<button data-rpv="'+x[0]+'" class="'+(V.v===x[0]?'on':'')+'">'+x[1]+'</button>'}).join('')+'</div>'
      + (V.v==='woche'||V.v==='tag'?nav():'<div class="rp-seg">'+MONTHS.map(function(m){return '<button data-rpm="'+m.k+'" class="'+(V.m===m.k?'on':'')+'">'+m.n+'</button>'}).join('')+'</div>')
      + '<div class="rp-chips" style="display:flex;gap:6px;flex-wrap:wrap">'+Object.keys(CH).map(function(c){return '<button class="rp-chip rp-'+c+(V.off[c]?' off':'')+'" data-rpc="'+c+'"><i></i>'+esc(CH[c])+' '+cnt(c)+'</button>'}).join('')+'</div></div>'
      + (V.v==='liste'?table():V.v==='woche'?week():V.v==='tag'?dayView():narrow()?agenda():grid());
    var b=$('rpback');
    if(b){var bl=D.entries.filter(function(e){return !e.d});b.innerHTML=bl.length?bl.map(function(e){return chip(e,true)}).join(''):'<p class="sub2" style="margin:0">Alles eingeplant.</p>'}
    if(V.sel)show(V.sel);
  }
  function show(id,msg){
    var e=byId(id); if(!e)return; V.sel=id;
    var opts=Object.keys(CH).map(function(c){return '<option value="'+c+'"'+(c===e.ch?' selected':'')+'>'+CH[c]+'</option>'}).join('');
    $('rppc').innerHTML='<span class="rp-tag rp-'+e.ch+'"><i></i>'+esc(CH[e.ch])+'</span> '+bo(e)+'<h4>'+esc(e.ti)+'</h4>'
      +'<div class="sub2"><b style="color:#16150F">'+fmt(e.d)+(e.d?' '+e.d.slice(0,4):'')+(e.t?' · '+esc(e.t)+' Uhr':'')+'</b>'+(e.d?' · KW '+kw(e.d):'')+(moved(e)?' · ursprünglich '+esc(fmt(e.o)):'')+'</div>'+(e.ar?'<span class="rp-ar">Artikel: '+esc(e.ar)+'</span>':'')+(kaOf(e.d)?'<p class="sub2" style="margin:8px 0 0">Kampagne: '+kaTag(e.d)+' „'+esc(kaOf(e.d).claim)+'“'+(kaOf(e.d).regel?'<br>'+esc(kaOf(e.d).regel):'')+'</p>':'')
      +'<label for="rpfti">Titel</label><input id="rpfti" value="'+esc(e.ti)+'">'
      +'<label for="rpfde">Beschreibung</label><textarea id="rpfde" rows="3">'+esc(e.de)+'</textarea>'
      +'<div class="rp-row"><div><label for="rpfch">Kanal</label><select id="rpfch">'+opts+'</select></div><div><label for="rpft">Uhrzeit</label><input id="rpft" type="time" value="'+esc(e.t)+'"></div></div>'
      +'<label for="rpfbo">Botschaft</label><select id="rpfbo"><option value="">ohne Botschaft</option>'+BOK.map(function(k){return '<option value="'+k+'"'+(e.bo===k?' selected':'')+'>'+BO[k].n+'</option>'}).join('')+'</select>'
      +(function(){var w=e.d?artWeek(mon(e.d)):null;return '<label for="rpfar">Artikel der Woche</label><select id="rpfar"><option value="">kein Artikel</option>'+(w?w.arts.map(function(a){return '<option'+(e.ar===a.n?' selected':'')+'>'+esc(a.n)+'</option>'}).join(''):'')+(e.ar&&!(w&&w.arts.some(function(a){return a.n===e.ar}))?'<option selected>'+esc(e.ar)+'</option>':'')+'</select>'+(w?'':'<p class="sub2" style="margin:2px 0 0">'+(e.d?'Für diese Woche liegt keine Artikelplanung vor.':'Erst ein Datum setzen.')+'</p>')})()
      +'<label for="rpfsrc">Baustein</label><input id="rpfsrc" value="'+esc(e.src)+'">'
      +'<div class="rp-row" style="margin-top:12px"><button class="rp-btn pri" data-rpa="sv">Text speichern</button><span class="sub2" aria-live="polite">'+esc(msg||'')+'</span></div>'
      +'<label for="rpnd">Verschieben auf</label><div class="rp-row"><input type="date" id="rpnd" min="2026-11-30" max="2027-01-31" value="'+(e.d||'')+'"><button class="rp-btn" data-rpa="go">Übernehmen</button><button class="rp-btn" data-rpa="unplan">Ohne Termin</button></div>'
      +(e.d?'<div class="rp-row"><button class="rp-btn" data-rpa="dm">← Vortag</button><button class="rp-btn" data-rpa="dp">Folgetag →</button></div>':'')
      +'<label>Status</label><div class="rp-row"><button class="rp-btn" data-rpa="stt">'+(e.st==='z'?'Als geplant markieren':'Als „zu klären“ markieren')+'</button>'+(moved(e)?'<button class="rp-btn" data-rpa="orig">Zurück auf ursprünglich</button>':'')+'</div>'
      +'<div class="rp-row" style="margin-top:16px">'+(V.del===id?'<button class="rp-btn del" data-rpa="delok">Ja, Karte löschen</button><button class="rp-btn" data-rpa="delno">Abbrechen</button>':'<button class="rp-btn del" data-rpa="del">Karte löschen</button>')+'</div>';
    $('rppanel').classList.add('on');
  }
  function closePanel(){V.sel=null;V.del=null;var p=$('rppanel');if(p)p.classList.remove('on')}
  function change(id,patch,msg){
    var e=byId(id); if(!e)return;
    if(Object.keys(patch).every(function(k){return e[k]===patch[k]})){if(msg)show(id,'Keine Änderung.');return}
    V.undo.push(Object.assign({},e)); Object.assign(e,patch); V.msg=''; changed(); if(msg&&V.sel===id)show(id,msg);
  }
  function saveText(){
    var g=function(x){return $(x).value};
    change(V.sel,{ti:g('rpfti').trim()||'Ohne Titel',de:g('rpfde').trim(),ch:g('rpfch'),t:g('rpft'),bo:g('rpfbo')||null,ar:g('rpfar')||null,src:g('rpfsrc').trim()},'Übernommen.');
  }
  function action(a){
    var e=V.sel&&byId(V.sel);
    if(a==='sv')saveText();
    else if(a==='go'){var v=$('rpnd').value;if(v)change(V.sel,{d:v})}
    else if(a==='unplan')change(V.sel,{d:null});
    else if(a==='dm'||a==='dp'){if(e&&e.d)change(V.sel,{d:add(e.d,a==='dp'?1:-1)})}
    else if(a==='stt'){if(e)change(V.sel,{st:e.st==='z'?'g':'z'})}
    else if(a==='orig'){if(e)change(V.sel,{d:e.o})}
    else if(a==='del'){V.del=V.sel;show(V.sel)}
    else if(a==='delno'){V.del=null;show(V.sel)}
    else if(a==='delok'){var i=D.entries.findIndex(function(x){return x.id===V.sel});if(i>-1){var r=Object.assign({},D.entries[i]);r._del=true;r._i=i;V.undo.push(r);D.entries.splice(i,1);closePanel();changed()}}
    else if(a==='new'){var id='n'+Date.now().toString(36);D.entries.push({id:id,d:null,t:'',ch:'reel',ti:'Neue Karte',de:'',src:'',st:'z',o:null,bo:null});V.undo.push({id:id,_new:true});changed();show(id,'Text eintragen, speichern und die Karte aus „Noch ohne Termin“ auf einen Tag ziehen.');var f=$('rpfti');if(f){f.focus();f.select()}}
    else if(a==='undo'){var p=V.undo.pop();if(p){if(p._new){D.entries=D.entries.filter(function(x){return x.id!==p.id});if(V.sel===p.id)closePanel()}else if(p._del){var i2=p._i;delete p._del;delete p._i;D.entries.splice(Math.min(i2,D.entries.length),0,p)}else{var t=byId(p.id);if(t)Object.assign(t,p)}changed()}}
    else if(a==='copy'){var txt=JSON.stringify({entries:D.entries,weekNotes:D.weekNotes,holidays:D.holidays,updated:D.updated},null,1);
      try{navigator.clipboard.writeText(txt).then(function(){V.msg='Stand kopiert: an make happen schicken, dann wird er für alle übernommen.';render()},function(){V.msg='Kopieren wurde vom Browser blockiert.';render()})}catch(err){V.msg='Kopieren wurde vom Browser blockiert.';render()}}
    else if(a==='reset'){V.reset=true;render()}
    else if(a==='resetno'){V.reset=false;render()}
    else if(a==='resetok'){V.reset=false;try{localStorage.removeItem(KEY)}catch(e2){}closePanel();V.undo=[];load(true)}
  }

  /* Ziehen: Maus und Stift sofort, Touch nach langem Drücken */
  var drag=null, justDragged=false, lp=null;
  function place(x,y){
    drag.g.style.left=(x-20)+'px';drag.g.style.top=(y-14)+'px';
    var t=document.elementFromPoint(x,y), z=t&&t.closest('[data-rpdrop]');
    if(z!==drag.over){if(drag.over)drag.over.classList.remove('over');if(z)z.classList.add('over');drag.over=z}
  }
  function startGhost(c){drag.g=c.cloneNode(true);drag.g.classList.add('rp-ghost');document.body.appendChild(drag.g);c.classList.add('lift')}
  function endDrag(ok){
    if(!drag)return; var d=drag; drag=null;
    if(!d.on)return; justDragged=true; setTimeout(function(){justDragged=false},0);
    if(d.iv)clearInterval(d.iv); d.g.remove(); d.el.classList.remove('lift'); if(d.over)d.over.classList.remove('over');
    if(ok&&d.over){var v=d.over.getAttribute('data-rpdrop');change(d.id,{d:v==='none'?null:v})}
  }
  var SEL='.rp-grid .rp-ev,.rp-back .rp-ev,.rp-ag .rp-ev,.rp-wk .rp-ev';
  document.addEventListener('pointerdown',function(ev){
    if(ev.pointerType==='touch')return;
    var c=ev.target.closest&&ev.target.closest(SEL); if(!c||ev.button>0)return;
    drag={id:c.getAttribute('data-rpi'),el:c,x:ev.clientX,y:ev.clientY,on:false,over:null};
  });
  document.addEventListener('pointermove',function(ev){
    if(!drag||ev.pointerType==='touch')return;
    if(!drag.on){if(Math.hypot(ev.clientX-drag.x,ev.clientY-drag.y)<6)return;drag.on=true;startGhost(drag.el)}
    ev.preventDefault(); place(ev.clientX,ev.clientY);
    if(ev.clientY<60)window.scrollBy(0,-12);else if(ev.clientY>window.innerHeight-60)window.scrollBy(0,12);
  },{passive:false});
  document.addEventListener('pointerup',function(ev){if(ev.pointerType!=='touch')endDrag(true)});
  document.addEventListener('pointercancel',function(ev){if(ev.pointerType!=='touch')endDrag(false)});
  document.addEventListener('touchstart',function(ev){
    var c=ev.target.closest&&ev.target.closest(SEL); if(!c||ev.touches.length>1)return;
    var t=ev.touches[0];
    lp={x:t.clientX,y:t.clientY,tm:setTimeout(function(){if(!lp)return;
      drag={id:c.getAttribute('data-rpi'),el:c,on:true,over:null};startGhost(c);place(lp.x,lp.y);
      try{if(navigator.vibrate)navigator.vibrate(12)}catch(e){}
      drag.iv=setInterval(function(){if(!drag||!lp)return;var m=80;if(lp.y<m)window.scrollBy(0,-14);else if(lp.y>window.innerHeight-m)window.scrollBy(0,14);else return;place(lp.x,lp.y)},30);
    },380)};
  },{passive:true});
  document.addEventListener('touchmove',function(ev){
    if(!lp)return; var t=ev.touches[0];
    if(drag&&drag.on){ev.preventDefault();lp.x=t.clientX;lp.y=t.clientY;place(lp.x,lp.y);return}
    if(Math.hypot(t.clientX-lp.x,t.clientY-lp.y)>8){clearTimeout(lp.tm);lp=null}
  },{passive:false});
  document.addEventListener('touchend',function(ev){if(lp){clearTimeout(lp.tm);lp=null}if(drag&&drag.on){ev.preventDefault();endDrag(true)}},{passive:false});
  document.addEventListener('touchcancel',function(){if(lp){clearTimeout(lp.tm);lp=null}if(drag)endDrag(false)});
  document.addEventListener('contextmenu',function(ev){if(ev.target.closest&&ev.target.closest('.rp-ev'))ev.preventDefault()});

  document.addEventListener('click',function(ev){
    if(justDragged)return;
    var t=ev.target.closest&&ev.target.closest('[data-rpacc],[data-rparw],[data-rpm],[data-rpv],[data-rpc],[data-rpb],[data-rpk],[data-rpi],[data-rpa],[data-rpday],[data-rpnav],#rpx'); if(!t)return;
    if(t.id==='rpx'){closePanel();return}
    if(t.dataset.rpacc){var a=t.dataset.rpacc;V.acc[a]=!(V.acc[a]===undefined?a==='ar':V.acc[a]);try{localStorage.setItem(AKEY,JSON.stringify(V.acc))}catch(e3){}render()}
    else if(t.dataset.rparw){V.arw=t.dataset.rparw;render()}
    else if(t.dataset.rpm){V.m=t.dataset.rpm;render()}
    else if(t.dataset.rpday){if(t.disabled)return;V.day=clamp(t.dataset.rpday);V.wk=mon(V.day);V.v='tag';render()}
    else if(t.dataset.rpnav){go(+t.dataset.rpnav)}
    else if(t.dataset.rpk){V.ka=t.dataset.rpk;render()}
    else if(t.dataset.rpb){var k=t.dataset.rpb;V.offB[k]=!V.offB[k];render()}
    else if(t.dataset.rpv){var nv=t.dataset.rpv;if((nv==='woche'||nv==='tag')&&V.v!=='woche'&&V.v!=='tag'){var td=today(),s=td.slice(0,7)===V.m?td:(V.m+'-01');V.day=clamp(s);V.wk=mon(V.day)}V.v=nv;render()}
    else if(t.dataset.rpc){var c=t.dataset.rpc;V.off[c]=!V.off[c];render()}
    else if(t.dataset.rpi){V.del=null;show(t.dataset.rpi)}
    else if(t.dataset.rpa){action(t.dataset.rpa)}
  });
  document.addEventListener('keydown',function(ev){
    if(ev.key==='Enter'&&ev.target.matches&&ev.target.matches('#rpfti,#rpfsrc,#rpft')){ev.preventDefault();saveText();return}
    if(ev.key==='Escape'){if(drag)endDrag(false);else closePanel()}
    if((ev.key==='ArrowLeft'||ev.key==='ArrowRight')&&(V.v==='woche'||V.v==='tag')&&ev.target.closest&&ev.target.closest('.rp-nav')){ev.preventDefault();go(ev.key==='ArrowLeft'?-1:1)}
  });
  var mq=window.matchMedia('(max-width:760px)'); if(mq.addEventListener)mq.addEventListener('change',render);

  /* Ein Kalender für „Übersicht“ und „Redaktionsplan“: der Block wandert in den sichtbaren Bereich */
  function dock(id){var w=$('rpwrap'),s=document.querySelector('.rp-slot[data-for="'+id+'"]');if(w&&s&&w.parentNode!==s)s.appendChild(w)}
  if(typeof window.sec==='function'){var _sec=window.sec;window.sec=function(id,el){_sec(id,el);dock(id)}}

  function side(){
    var l=$('rplg'); if(l)l.innerHTML=Object.keys(CH).map(function(c){return '<div class="rp-'+c+'"><i></i><span><b>'+esc(CH[c])+'</b> · '+esc(CHD[c])+'</span></div>'}).join('')
      +'<div class="rp-lgb"><b style="color:#16150F">Botschaften 2027</b>'+BOK.map(function(k){return '<div style="--b:'+BO[k].c+'"><i></i><span><b>'+esc(BO[k].n)+'</b> · '+esc(BO[k].d)+'</span></div>'}).join('')+'<span class="sub2">Jedes Asset zahlt auf eine Botschaft ein (Content-Machine-Proposal, Folie 14).</span></div>';
  }
  function load(forceFile){
    fetch('data/redaktionsplan.json',{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){
      D=j; BASE=j.updated||null; D.entries.forEach(function(e){if(e.o===undefined)e.o=e.d});
      if(!forceFile){try{var s=JSON.parse(localStorage.getItem(KEY)||'null');
        if(s&&s.entries){if(s.base===BASE){var fb={};D.entries.forEach(function(x){fb[x.id]=x.bo});s.entries.forEach(function(x){if(x.bo===undefined)x.bo=fb[x.id]||null});D.entries=s.entries;D.updated=s.updated}else{V.msg='Der Plan wurde zentral aktualisiert, lokale Änderungen wurden ersetzt.';localStorage.removeItem(KEY)}}}catch(e){}}
      if(new Date().toISOString().slice(0,7)==='2027-01')V.m='2027-01';
      V.day=clamp(today()); V.wk=mon(V.day);
      side(); render();
      fetch('data/artikelplanung.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(a){if(a&&a.weeks){ART=a.weeks;D.artQuelle=a.quelle;render()}}).catch(function(){});
    }).catch(function(){var r=$('rp');if(r)r.innerHTML='<p class="sub2">Redaktionsplan konnte nicht geladen werden (data/redaktionsplan.json).</p>'});
  }
  function init(){
    var st=document.createElement('style'); st.textContent=CSS; document.head.appendChild(st);
    var p=document.createElement('aside');p.id='rppanel';p.className='rp-panel';p.setAttribute('aria-live','polite');
    p.innerHTML='<button class="x" id="rpx" aria-label="Schließen">×</button><div id="rppc"></div>';document.body.appendChild(p);
    var on=document.querySelector('.tab2.on'); dock(on?on.getAttribute('data-s'):'s0');
    load(false);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
