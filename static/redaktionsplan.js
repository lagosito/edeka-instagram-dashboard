/* Redaktionsplan / Social-Media-Kalender für @edeka.berlin
   Daten: data/redaktionsplan.json. Karten lassen sich verschieben (Maus, Touch mit langem Drücken),
   Texte bearbeiten, neu anlegen und löschen. Änderungen speichert diese statische Seite im Browser
   (localStorage) und schickt sie automatisch an edeka-ideen.vercel.app/api/plan; .github/workflows/plan.yml
   schreibt data/redaktionsplan.json bzw. img/plan/<Karten-ID>.jpg für alle. Klappt das nicht, bleibt der Stand im
   Browser und wird später erneut geschickt; „Änderungen kopieren“ gibt ihn zusätzlich als JSON aus.
   Der Kalender erscheint in „Übersicht“ und im Tab „Redaktionsplan“ (ein Exemplar, wird verschoben). */
(function(){
  var CSS = ''
  + '#rpwrap{margin-top:14px}'
  + '.rp-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:4px 0 10px}'
  + '.rp-seg{display:flex;gap:4px;background:#fff;border-radius:999px;padding:4px}'
  + '.rp-seg button,.rp-chip,.rp-btn{font:600 13.5px "Inter Tight",Inter,sans-serif;border:0;background:none;color:#3E3B33;padding:9px 16px;border-radius:999px;cursor:pointer;min-height:38px}'
  + '.rp-seg button.on{background:#2A60FF;color:#fff}'
  + '.rp-fg{display:inline-flex;align-items:center;gap:4px;font:700 11px/1 "Inter Tight",Inter,sans-serif;font-style:normal;padding:3px 7px;border-radius:999px;margin:0 4px 2px 0;white-space:nowrap;vertical-align:middle}'
  + '.rp-fg.offen{background:#E9EEFF;color:#2A60FF}.rp-fg.ok{background:#E3F4E8;color:#1A7F37}.rp-fg.aend{background:#FDE4DE;color:#A3301B}'
  + '.rp-fgbox{background:#F7F6F2;border-radius:12px;padding:12px 14px;margin:12px 0 4px}.rp-fgbox h5{margin:0 0 8px;font:700 14px "Inter Tight",Inter,sans-serif;color:#16150F}'
  + '.rp-fgbox .rp-btn{background:#fff}.rp-fgbox .rp-btn.pri{background:#1A7F37;color:#fff}.rp-fgbox .rp-btn.ae{color:#A3301B}'
  + '.rp-fgv{display:inline-flex;align-items:center;gap:6px;font:600 14px "Inter Tight",Inter,sans-serif;color:#2A60FF;text-decoration:none;background:#fff;border-radius:999px;padding:9px 14px;min-height:38px;box-sizing:border-box}'
  + '.rp-fgk{margin:6px 0 0;font-size:13.5px;color:#3E3B33;white-space:pre-wrap}'
  + '.rp-fgl{display:flex;flex-direction:column;gap:6px}.rp-fgr{display:flex;gap:10px;align-items:center;width:100%;border:0;background:#fff;border-radius:10px;padding:10px 12px;text-align:left;cursor:pointer;font:500 13.5px "Inter Tight",Inter,sans-serif;color:#16150F}'
  + '.rp-fgr small{color:#6E6A60;white-space:nowrap}.rp-fgr b{flex:1;font-weight:600}'
  + '.rp-save{margin-left:auto;font:600 12.5px "Inter Tight",Inter,sans-serif;color:#6E6A60;padding:7px 12px;border-radius:999px;background:#fff;display:inline-flex;align-items:center;gap:6px}'
  + '.rp-save:before{content:"";width:7px;height:7px;border-radius:50%;background:#B8B3A7}'
  + '.rp-save.busy{color:#2A60FF}.rp-save.busy:before{background:#2A60FF;animation:rpblink 1s infinite}'
  + '.rp-save.ok{color:#1A7F37}.rp-save.ok:before{background:#1A7F37}.rp-save.err{color:#B42318;white-space:normal}.rp-save.err:before{background:#B42318}'
  + '@keyframes rpblink{50%{opacity:.25}}@media (prefers-reduced-motion:reduce){.rp-save.busy:before{animation:none}}'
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
  + '.rp-day{background:#fff;border-radius:10px;min-height:140px;padding:7px;display:flex;flex-direction:column;gap:4px;min-width:0;overflow:hidden;transition:background .15s}'
  + '.rp-day.out{background:rgba(255,255,255,.5)}.rp-day.out .rp-n{opacity:.45}'
  + '.rp-day.over,.rp-agd.over,.rp-back.over{background:#E9EEFF;box-shadow:inset 0 0 0 2px #2A60FF}'
  + '.rp-n{font-size:13px;font-weight:700;display:flex;justify-content:space-between;gap:4px}.rp-n small{color:#2A60FF;font-weight:600}'
  + '.rp-ev{display:block;width:100%;max-width:100%;overflow:hidden;overflow-wrap:anywhere;hyphens:auto;-webkit-hyphens:auto;text-align:left;border:0;border-radius:7px;padding:4px 6px;font:600 12px/1.25 "Inter Tight",Inter,sans-serif;background:var(--c);color:var(--t);cursor:grab;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}'
  + '.rp-grid .rp-ev{touch-action:none}.rp-ag .rp-ev,.rp-back .rp-ev{touch-action:pan-y}'
  + '.rp-ev span{opacity:.75;margin-right:4px}'
  + '.rp-ev.offen{background:repeating-linear-gradient(135deg,color-mix(in srgb,var(--c) 32%,#fff) 0 6px,color-mix(in srgb,var(--c) 14%,#fff) 6px 12px);color:#16150F;}'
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
  + '.rp-panel{position:fixed;right:16px;bottom:16px;width:min(400px,calc(100vw - 32px));max-height:calc(100vh - 116px);overflow:auto;background:#fff;border-radius:16px;padding:20px;box-shadow:0 18px 50px rgba(0,0,0,.2);display:none;z-index:60;font-family:"Inter Tight",Inter,sans-serif}'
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
  + '.rp-dc{display:block;width:100%;text-align:left;border:0;border-radius:12px;padding:12px 14px;background:#F2F0EB;cursor:pointer;font:inherit;color:#16150F}'
  + '.rp-dc.offen{background:repeating-linear-gradient(135deg,#F7F5F0 0 6px,#EFECE5 6px 12px)}.rp-dc.moved{box-shadow:0 0 0 2px #2A60FF}'
  + '.rp-dc b{display:block;font-size:17px;line-height:1.25;margin:6px 0 4px}.rp-dc p{margin:0;font-size:14.5px;line-height:1.45;color:#3E3B33}'
  + '.rp-dc .rp-dm{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px;font-size:12.5px;color:#6E6A60}'
  + '.rp-dc:hover{background:#E9EEFF}.rp-dc:focus-visible{outline:2px solid #2A60FF;outline-offset:2px}'
  + '.rp-bo{display:inline-flex;align-items:center;gap:4px;background:#fff;color:#16150F;border-radius:999px;padding:1px 7px 1px 5px;font:700 10.5px/1.5 "Inter Tight",Inter,sans-serif;letter-spacing:.1px;white-space:nowrap;vertical-align:1px;margin:0 0 3px}'
  + '.rp-bo i,.rp-bos i,.rp-lgb i{width:9px;height:9px;border-radius:50%;display:inline-block;background:var(--b);flex:none}'
  + '.rp-bo.none{color:#6E6A60}.rp-ev .rp-bo{display:flex;width:max-content;max-width:100%}'
  + '.rp-dc .rp-bo,.rp-nx .rp-bo,.rp-list .rp-bo,.rp-panel .rp-bo{font-size:12.5px;padding:3px 10px 3px 8px;background:#fff;box-shadow:inset 0 0 0 1.5px var(--b)}'
  + '.rp-bos{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:0 0 12px}'
  + '.rp-bos button{border:0;background:#F7F5F0;border-radius:12px;padding:10px 12px;text-align:left;cursor:pointer;font:inherit;color:#16150F;min-height:84px}'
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
  + '.rp-kam{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-top:8px}.rp-kam span{background:#F7F5F0;border-radius:8px;padding:6px 8px;font-size:12px}.rp-kam b{display:block;font-size:18px}.rp-kam .z b{color:#A3301B}'
  + '.rp-kat{display:inline-block;margin-top:4px;font-size:11px;font-weight:700;color:#fff;background:var(--k);border-radius:4px;padding:1px 5px}'
  + '@media(max-width:760px){.rp-kac{grid-template-columns:1fr}.rp-kac h3{font-size:20px}.rp-kal button{font-size:0;padding:0}}'
  + '.rp-evt{display:block;height:5px;background:#1E6B3A;margin:0 -7px;border-radius:0}.rp-evt.t{height:auto;color:#fff;font-size:11px;font-weight:700;line-height:1.3;padding:2px 7px;overflow-wrap:anywhere}.rp-agc .rp-evt,.rp-wd>.rp-evt,.rp-dv>.rp-evt{height:auto;color:#fff;font-size:11px;font-weight:700;line-height:1.3;padding:2px 6px;margin:3px 0;border-radius:4px}.rp-dv>.rp-evt{font-size:13px;padding:5px 10px}'
  + '.rp-evl{list-style:none;margin:10px 0 0;padding:0}.rp-evl li{display:grid;grid-template-columns:120px 1fr;gap:4px 14px;padding:10px 0;border-top:1px solid #EEEBE4;font-size:14px;line-height:1.4}.rp-evl .dt{font-weight:600;font-variant-numeric:tabular-nums}.rp-evl .dt small{display:block;font-weight:500;color:#6E6A60;font-size:12px}.rp-evl em{font-style:normal;font-size:12px;font-weight:700;color:#16150F;margin:0 6px}.rp-evl em:before{content:"★ "}.rp-evk{font-size:11px;font-weight:700;color:#fff;background:#1E6B3A;border-radius:4px;padding:1px 6px;white-space:nowrap}.rp-evk.tg,.rp-evt.tg,.rp-agc .rp-evt.tg{background:#A3195B}.rp-evl li.mo{display:block;font-weight:700;font-size:16px;border-top:0;padding:18px 0 6px}.rp-evl p{margin:2px 0 0;color:#55514A}.rp-evl a{color:#2A60FF}@media(max-width:760px){.rp-evl li{grid-template-columns:1fr}}'
  + '.rp-sw{display:inline-flex;align-items:center;gap:9px;border:0;background:#fff;border-radius:999px;min-height:46px;padding:4px 16px 4px 10px;font:600 13.5px "Inter Tight",Inter,sans-serif;color:#16150F;cursor:pointer}.rp-sw i{width:38px;height:22px;border-radius:11px;background:#8A8577;position:relative;transition:background .15s}.rp-sw i:after{content:"";position:absolute;left:3px;top:3px;width:16px;height:16px;border-radius:50%;background:#fff;transition:transform .15s}.rp-sw[aria-checked=true] i{background:#2A60FF}.rp-sw[aria-checked=true] i:after{transform:translateX(16px)}.rp-sw:focus-visible{outline:2px solid #2A60FF;outline-offset:2px}@media(prefers-reduced-motion:reduce){.rp-sw i,.rp-sw i:after{transition:none}}'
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
  + '.rp-arl .pz{font-size:13px;display:block;margin-top:2px}.rp-arl .pz .ap{color:#2A60FF}'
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
  + '@media(prefers-reduced-motion:reduce){.rp-day,.rp-agd,.rp-back,.rp-wd{transition:none}.rp-ghost{transform:none}}'
  + '.rp-day.today,.rp-agd.today{box-shadow:inset 0 0 0 2px #2A60FF}.rp-day.past,.rp-agd.past{background:rgba(255,255,255,.5)}.rp-day.past .rp-ev,.rp-agd.past .rp-ev{opacity:.6}'
  + '.rp-rel{display:block;width:max-content;max-width:100%;font-size:11px;line-height:1.2;font-weight:700;color:#6E6A60;margin-bottom:4px}.rp-rel.now{color:#fff;background:#2A60FF;border-radius:6px;padding:3px 6px;margin-left:-6px}.rp-agkw .rp-rel{display:inline-block;margin:0 8px 0 0}'
  + '@media(max-width:760px){.rp-bar .rp-seg button{padding:9px 11px}}'
  /* Klick auf eine freie Stelle im Tag legt dort eine neue Idee an */
  + '#rp [data-rpdrop]{cursor:pointer}'
  + '.rp-add{font:600 12px/1 "Inter Tight",Inter,sans-serif;border:0;background:#E9EEFF;color:#2A60FF;border-radius:7px;padding:0 8px;min-height:26px;cursor:pointer;text-align:left;margin-top:auto;opacity:0;transition:opacity .15s;width:100%;flex:none}'
  + '[data-rpdrop]:hover>.rp-add,[data-rpdrop]:hover .rp-agc>.rp-add,.rp-add:focus-visible{opacity:1}.rp-add:focus-visible{outline:2px solid #2A60FF;outline-offset:2px}'
  + '.rp-dv>.rp-add{opacity:1;min-height:40px;font-size:14px;padding:0 14px}'
  + '@media(max-width:760px),(hover:none){.rp-add{opacity:1;min-height:36px;font-size:13px}}'
  /* Feed-Vorschau rechts neben dem Plan */
  + '.rp-fold{align-self:start}.rp-fold>summary{list-style:none;display:flex;align-items:center;gap:12px;cursor:pointer;min-height:44px;border-radius:12px;margin:-6px;padding:6px;transition:background .15s}'
  + '.rp-fold>summary::-webkit-details-marker{display:none}.rp-fold>summary h3{margin:0;padding:0}.rp-fold>summary:hover{background:rgba(255,255,255,.6)}'
  + '.rp-fold>summary:focus-visible{outline:2px solid #2A60FF;outline-offset:2px}'
  + '.rp-fold .cv{flex:none;width:30px;height:30px;border-radius:50%;background:#fff;display:grid;place-items:center;font-size:20px;font-weight:700;line-height:1;padding-bottom:2px;transition:transform .2s}'
  + '.rp-fold[open] .cv{transform:rotate(90deg);background:#2A60FF;color:#fff}'
  + '.rp-fold>summary .sm{margin-left:auto;font-size:13.5px;color:#6E6A60;white-space:nowrap}.rp-fold[open]>summary{margin-bottom:8px}'
  + '.rp-fold>summary.over{background:#E9EEFF;box-shadow:inset 0 0 0 2px #2A60FF}'
  + '@media(prefers-reduced-motion:reduce){.rp-fold .cv,.rp-fold>summary{transition:none}}'
  + '.rp-split{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:18px;align-items:start}'
  + '.rp-split.solo{grid-template-columns:minmax(0,1fr)}.rp-kopf{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:10px}.rp-kopf h3{margin:0}'
  + '#rpfeedb{display:inline-flex;align-items:center;gap:8px;border:0;background:#16150F;color:#fff;border-radius:999px;padding:11px 18px;min-height:44px;font:600 15px/1 "Inter Tight",Inter,sans-serif;cursor:pointer}#rpfeedb.on{background:#2A60FF}'
  + '.rp-pills{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}.rp-pills button{display:inline-flex;align-items:center;gap:8px;border:0;background:#fff;color:#16150F;border-radius:999px;padding:10px 16px;min-height:44px;font:600 15px/1 "Inter Tight",Inter,sans-serif;cursor:pointer}.rp-pills button:hover{background:#F7F5F0}.rp-pills button.on{background:#16150F;color:#fff}'
  + '.rp-pills i{font-style:normal;font-size:12.5px;background:#2A60FF;color:#fff;border-radius:999px;padding:4px 8px}.rp-pills .cv{font-size:18px;line-height:.8;transform:rotate(90deg);transition:transform .2s}.rp-pills .on .cv{transform:rotate(-90deg)}'
  + '.rp-pbox{background:#fff;border-radius:16px;padding:16px;margin:0 0 12px;max-height:min(62vh,640px);overflow:auto}.rp-pbox .rp-ka{padding:0;margin:0}.rp-pbox .rp-bos{margin-bottom:0}'
  + '.rp-cd{display:inline-block;background:#16150F!important;color:#fff!important;border-radius:6px;padding:1px 6px;margin:0 4px 3px 0;font:600 11px/1.5 "Inter Tight",Inter,sans-serif;letter-spacing:.02em}'
  + '.rp-pills button:focus-visible,#rpfeedb:focus-visible{outline:2px solid #2A60FF;outline-offset:2px}'
  + '.rp-lade{position:fixed;top:0;right:0;bottom:0;width:min(400px,100vw);box-sizing:border-box;background:#F2F0EB;padding:16px;overflow:auto;z-index:55;box-shadow:0 0 50px rgba(0,0,0,.22);transform:translateX(105%);visibility:hidden;transition:transform .28s ease,visibility 0s .28s;font-family:"Inter Tight",Inter,sans-serif}.rp-lade.on{transform:none;visibility:visible;transition:transform .28s ease}'
  + '.rp-lade>.x{position:sticky;top:0;float:right;z-index:3;width:44px;height:44px;border:0;border-radius:50%;background:#16150F;color:#fff;font-size:22px;cursor:pointer;margin-bottom:8px}.rp-lade .ig{clear:both}'
  + '@media(prefers-reduced-motion:reduce){.rp-lade,.rp-lade.on,.rp-pills .cv{transition:none}}'
  + '.rp-feedcol{position:sticky;top:84px;align-self:start}'
  + '@media(max-width:1180px){.rp-split{grid-template-columns:minmax(0,1fr)}.rp-feedcol{position:static;max-width:430px;width:100%;margin:6px auto 0}}'
  + '.ig{background:#fff;border-radius:26px;padding:14px 0 0;overflow:hidden;font-family:"Inter Tight",Inter,sans-serif;color:#16150F}'
  + '.ig-top{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:0 16px 12px;font-size:15px;font-weight:700}'
  + '.ig-top small{font-size:11.5px;font-weight:600;color:#6E6A60;background:#F2F0EB;border-radius:999px;padding:3px 9px;white-space:nowrap}'
  + '.ig-hd{display:grid;grid-template-columns:68px minmax(0,1fr);gap:14px;align-items:center;padding:0 16px}'
  + '.ig-av{width:68px;height:68px;border-radius:50%;background:#FFD43B;color:#1D4A9B;display:grid;place-items:center;font:800 30px/1 "Inter Tight",Inter,sans-serif;box-shadow:0 0 0 2px #fff,0 0 0 4px #E1DED6}'
  + '.ig-st{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));text-align:center;gap:4px}.ig-st b{display:block;font-size:16px;letter-spacing:-.2px}.ig-st span{font-size:11.5px;color:#6E6A60}.ig-st .pl b{color:#2A60FF}'
  + '.ig-nm{padding:10px 16px 12px;font-size:13px;line-height:1.4}.ig-nm b{display:block;font-size:13.5px}'
  + '.ig-tabs{display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid #EEEBE4}.ig-tabs span{display:grid;place-items:center;height:40px;color:#B8B3A7}.ig-tabs span.on{color:#16150F;box-shadow:inset 0 -1.5px 0 #16150F}.ig-tabs svg{width:20px;height:20px}'
  + '.ig-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px}'
  + '.ig-t{position:relative;aspect-ratio:3/4;overflow:hidden;background:#EEEBE4;display:block;border:0;padding:0;margin:0;font:inherit;color:inherit;text-align:left;cursor:pointer;min-width:0}'
  + '.ig-t img{width:100%;height:100%;object-fit:cover;display:block;pointer-events:none}'
  + '.ig-t .ic{position:absolute;top:6px;right:6px;width:16px;height:16px;color:#fff;filter:drop-shadow(0 1px 2px rgba(0,0,0,.55))}'
  + '.ig-t.plan{background:color-mix(in srgb,var(--b) 16%,#fff);box-shadow:inset 0 0 0 2px var(--b);cursor:grab;touch-action:pan-y;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}'
  + '.ig-t.plan.offen{background:repeating-linear-gradient(135deg,color-mix(in srgb,var(--b) 22%,#fff) 0 6px,color-mix(in srgb,var(--b) 9%,#fff) 6px 12px)}'
  + '.ig-t.plan .ic{color:#16150F;filter:none;opacity:.55}.ig-t.plan.has .ic{color:#fff;filter:drop-shadow(0 1px 2px rgba(0,0,0,.55));opacity:1}'
  + '.ig-dt{position:absolute;top:6px;left:6px;max-width:calc(100% - 34px);overflow:hidden;text-overflow:ellipsis;font-size:10.5px;font-weight:700;background:#2A60FF;color:#fff;border-radius:999px;padding:1px 7px;white-space:nowrap}'
  + '.ig-pl{position:absolute;left:0;right:0;bottom:0;padding:22px 7px 7px;font-size:11.5px;line-height:1.22;font-weight:700}'
  + '.ig-pl{overflow-wrap:anywhere;hyphens:auto;-webkit-hyphens:auto}.ig-pl span{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.ig-pl small{display:block;font-size:10px;font-weight:600;opacity:.7;margin-top:2px}'
  + '.ig-t.plan.has .ig-pl{background:linear-gradient(transparent,rgba(0,0,0,.65));color:#fff}'
  + '.ig-t.over{box-shadow:inset 0 0 0 3px #2A60FF;filter:brightness(.93)}.ig-t.sel{box-shadow:inset 0 0 0 3px #16150F}.ig-t.lift{opacity:.3}'
  + '.ig-t:focus-visible{outline:3px solid #2A60FF;outline-offset:-3px}'
  + '.ig-t.real:hover img{filter:brightness(.9)}'
  + '.ig-lg{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:12px;color:#6E6A60;padding:12px 16px 4px}.ig-lg i{display:inline-block;width:10px;height:13px;border-radius:2px;vertical-align:-2px;margin-right:5px}'
  + '.ig-hint{font-size:12px;color:#6E6A60;line-height:1.45;padding:4px 16px 16px;margin:0}.ig-hint b{color:#16150F}.ig-msg{color:#A3301B;font-weight:600}'
  + '.rp-ghost.ig-t{width:110px;height:auto}'
  + '.rp-ap{display:grid;gap:2px;max-height:232px;overflow:auto;background:#F2F0EB;border-radius:10px;padding:6px}'
  + '.rp-panel .rp-apo{display:grid;grid-template-columns:22px minmax(0,1fr);gap:8px;align-items:center;margin:0;padding:7px 8px;min-height:36px;box-sizing:border-box;border-radius:8px;font-size:14px;line-height:1.3;font-weight:500;color:#16150F;cursor:pointer}.rp-panel .rp-apo:hover{background:#fff}.rp-panel .rp-apo:has(input:checked){background:#E9EEFF}'
  + '.rp-panel .rp-apo input{width:18px;height:18px;min-height:0;padding:0;margin:0;accent-color:#2A60FF}.rp-apo small{color:#6E6A60;white-space:nowrap}'
  + '#rpclip{display:none}#rpclip.on{display:flex;align-items:center;gap:14px;position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:55;width:max-content;max-width:min(680px,calc(100vw - 32px));box-sizing:border-box;background:#16150F;color:#fff;border-radius:16px;padding:10px 10px 10px 18px;font:500 14px/1.4 "Inter Tight",Inter,sans-serif;box-shadow:0 14px 40px rgba(0,0,0,.28)}#rpclip .rp-btn{flex:none;color:#16150F}'
  + '.rp-st.s-z{background:#EEEBE4;color:#5B574D}.rp-st.s-g{background:#E9EEFF;color:#2A60FF}.rp-st.s-p{background:#FFF3C4;color:#6B5200}.rp-st.s-f{background:#2A60FF;color:#fff}.rp-st.s-ae{background:#FDE4DE;color:#A3301B}.rp-st.s-ok{background:#E3F4E8;color:#1A7F37}.rp-st.s-x{background:#16150F;color:#fff}'
  + '@media(max-width:640px){.rp-fgr{flex-wrap:wrap!important;white-space:normal!important}.rp-fgr>*{min-width:0;white-space:normal!important}}'
  + '.rp-vor{display:inline-block!important;font:700 11px/1 "Inter Tight",Inter,sans-serif!important;background:#fff;color:#16150F;opacity:1!important;border-radius:999px;padding:3px 7px;margin:0 4px 3px 0!important}.rp-ev.vor,.rp-dc.vor{outline:2px dashed #16150F;outline-offset:-2px}.kunde .rp-ev.vor,.kunde .rp-dc.vor{opacity:.6}.kunde .rp-ev.vor:hover,.kunde .rp-ev.vor:focus-visible{opacity:.85}'
  + '.rp-vol{display:grid;gap:12px}.rp-vol>div{display:grid;grid-template-columns:190px minmax(0,1fr);gap:14px;align-items:start}.rp-vol .rp-btn{justify-content:center}.rp-vol span{display:flex;flex-wrap:wrap;gap:6px}.rp-lk{border:0;background:#F2F0EB;border-radius:8px;padding:7px 10px;font:500 13px/1.3 "Inter Tight",Inter,sans-serif;color:#16150F;cursor:pointer;text-align:left}.rp-lk:hover{background:#E9EEFF}@media(max-width:760px){.rp-vol>div{grid-template-columns:1fr}}'
  + '.rp-ev .rp-fg{display:inline-flex!important;width:max-content;max-width:100%;box-sizing:border-box;opacity:1!important;margin:0 0 3px!important}'
  + '.rp-vs .li{display:grid;gap:4px;margin-top:8px;max-height:330px;overflow:auto}.rp-vs .li p{margin:8px 0 2px;font-size:12.5px;font-weight:600;color:#6E6A60}.rp-vs .li button,.rp-vs .an{display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;border:0;background:#F2F0EB;border-radius:12px;padding:8px 10px;text-align:left;font:500 14px/1.3 "Inter Tight",Inter,sans-serif;color:#16150F}.rp-vs .li button{cursor:pointer}.rp-vs .li button:hover{background:#E9EEFF}.rp-vs i{flex:none;width:34px;height:52px;border-radius:6px;background:#E1DED6 center/cover no-repeat}.rp-vs span{flex:1;min-width:0;overflow-wrap:anywhere}.rp-vs small{display:block;font-size:12.5px;color:#6E6A60;margin-top:2px}.rp-vs .an .rp-btn{flex:none;background:#fff}.rp-vs button:focus-visible{outline:2px solid #2A60FF;outline-offset:-2px}'
  + '.rp-feh{font-size:12.5px;font-weight:600;color:#A3301B;text-align:right}'
  + '.rp-erg{background:#E3F4E8;border-radius:12px;padding:12px 14px;margin:12px 0 0;font-size:13.5px;line-height:1.45}.rp-erg b{display:block;font-size:17px}.rp-erg small{display:block;color:#5B574D;margin-top:4px}'
  + '.rp-cap{white-space:pre-line;background:#F7F6F2;border-radius:10px;padding:10px 12px;margin:0;font-size:14px;line-height:1.45}'
  + '.rp-add.ein{opacity:1}.rp-add.ein:hover{background:#2A60FF;color:#fff}';

  var CH = {reel:'Instagram Reel',karussell:'Instagram Feed',story:'Instagram Story',tiktok:'TikTok',whatsapp:'WhatsApp',aktion:'Gewinnspiel / Aktion'};
  var CHD = {reel:'POV-Serie, Wein-Gewinnspiel, E center',karussell:'App-Angebote / digitaler Handzettel',story:'App-Adventskalender täglich, App-Angebote',tiktok:'im aktuellen Plan nicht belegt',whatsapp:'im aktuellen Plan nicht belegt',aktion:'Weihnachtsgewinnspiel: Start, Schluss, Auslosung'};
  var BO = {frequenz:{n:'Frequenz',d:'Social bringt Menschen in den Markt',c:'#E8590C'},app:{n:'App',d:'Jeder Inhalt führt in die EDEKA App',c:'#7048E8'},frische:{n:'Frische',d:'Frische, die man im Feed sieht',c:'#0CA678'},region:{n:'Regionalität',d:'Herkunft als Beweis für Qualität',c:'#8B5E34'}};
  var BOK = ['frequenz','app','frische','region'];
  /* Feed-Vorschau: welche Kanäle im Instagram-Raster landen, echte Beiträge aus data/feed_edeka_berlin.json */
  var FEEDCH = {reel:'Reel',karussell:'Karussell',aktion:'Aktion'};
  var PB = {}; /* gemeinsame Vorschaubilder aus img/plan/ (data/social/plan_bilder.json) */
  var PBV = ''; /* Stand von plan_bilder.json, damit ersetzte Bilder nicht aus dem Cache kommen */
  var FD = null, IMGK = 'edeka-rp-img', PI = (function(){try{return JSON.parse(localStorage.getItem('edeka-rp-img'))||{}}catch(e){return {}}})(), FMSG = '';
  var ICO = {
    reel:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M3 8.5h18M9 3l3 5.5M15 3l3 5.5" /><path d="M10 12v5l4.5-2.5z" fill="currentColor" stroke="none"/></svg>',
    carousel:'<svg class="ic" viewBox="0 0 24 24" fill="currentColor"><path d="M7 3h11a3 3 0 0 1 3 3v11a1 1 0 0 1-2 0V6a1 1 0 0 0-1-1H7a1 1 0 0 1 0-2z"/><rect x="3" y="7" width="14" height="14" rx="3"/></svg>',
    pin:'<svg class="ic" viewBox="0 0 24 24" fill="currentColor"><path d="M15 3l6 6-2 1-3 3 .5 5-1.5 1.5-4.5-4.5L5 20l-1-1 5.5-5.5L5 9l1.5-1.5 5 .5 3-3z"/></svg>'
  };
  function bo(e){var b=BO[e.bo];return b?'<span class="rp-bo" style="--b:'+b.c+'" title="Botschaft: '+esc(b.n)+' · '+esc(b.d)+'"><i></i>'+esc(b.n)+'</span>':'<span class="rp-bo none" style="--b:#D3CFC5" title="Noch keiner Botschaft zugeordnet"><i></i>ohne Botschaft</span>'}
  var ORD = {aktion:0,reel:1,karussell:2,tiktok:3,story:4,whatsapp:5};
  var DN = ['Mo','Di','Mi','Do','Fr','Sa','So'];
  var MONTHS = [{k:'2026-12',n:'Dezember 2026',r:['2026-11-30','2026-12-31']}].concat(['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'].map(function(n,i){
    var k='2027-'+(i<9?'0':'')+(i+1); return {k:k,n:n+' 2027',r:[k+'-01',k+'-'+new Date(Date.UTC(2027,i+1,0)).getUTCDate()]}}));
  var KEY = 'edeka-redaktionsplan-v1';
  var D = null, BASE = null, BD = null; /* BD: letzter gemeinsamer Stand (Karten der Datei), Grundlage fürs Zusammenführen */
  var MIN = '2026-11-30', MAX = '2027-12-31';
  var AKEY='edeka-rp-acc', V = {acc:(function(){try{return JSON.parse(localStorage.getItem('edeka-rp-acc'))||{}}catch(e){return {}}})(), m:'2026-12', v:'ausblick', wk:null, day:null, off:{}, offB:{}, sel:null, del:null, reset:false, undo:[], msg:''};

  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  /* Kundenansicht: lesen, freigeben und Ideen vorschlagen, aber nichts verschieben, ändern oder löschen */
  var KD=!window.TEAM, MEINE={};
  /* Karten, die in dieser Ansicht zählen. Vorschläge (vor) zeigt der Kalender auch dem Kunden, blass und nur mit Titel und Tag
     (Wunsch Gabriel, 28.12.2026); Beschreibung, Text und Video sieht er erst, wenn das Team sie übernimmt. */
  function EN(){return KD?D.entries.filter(function(e){return !e.vor}):D.entries}
  /* Stand einer Karte: von Hand z/g/p/x, sobald ein Video dran hängt aus dessen Freigabe */
  var STN={z:'Idee',g:'Geplant',p:'In Produktion',f:'Zur Freigabe',ae:'Änderung gewünscht',ok:'Freigegeben',x:'Gepostet'};
  function stOf(e){if(e.st==='x'||e.ig)return 'x';var f=fgOf(e);return f?{offen:'f',ok:'ok',aend:'ae'}[f]:STN[e.st]?e.st:'z'}
  function stTag(e){var s=stOf(e);return '<span class="rp-st s-'+s+'">'+STN[s]+'</span>'}
  /* Videos aus den Format-Ideen (static/socialplan.js) */
  function vidOf(e){var v=e.vid&&window.FREI?window.FREI.get(e.vid):null;return v&&KD&&v.st==='frei'?null:v} /* frei = noch intern, der Kunde sieht es nicht */
  /* Ergebnis: über den Instagram-Link der Karte, sonst über Tag und Format, wenn beides eindeutig ist */
  var ERG={}, NORMAL=0, KIND={reel:['reel'],karussell:['carousel','photo']};
  function berlinTag(ts){return new Date(ts).toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'})}
  function berlinMin(ts){var x=new Date(ts).toLocaleTimeString('de-DE',{timeZone:'Europe/Berlin',hour:'2-digit',minute:'2-digit'});return +x.slice(0,2)*60+ +x.slice(3)}
  function ergOf(e){
    var L=Object.keys(ERG);
    if(e.ig){var c=/\/(?:p|reel|reels)\/([\w-]+)/.exec(e.ig);return c&&ERG[c[1]]?ERG[c[1]]:null}
    if(KD||!e.d||!e.t||!KIND[e.ch]||e.d>today())return null; /* automatisch nur als Hinweis fürs Team, mit Uhrzeit ± 2 Stunden */
    var P=L.map(function(k){return ERG[k]}).filter(function(p){return p.ts&&berlinTag(p.ts)===e.d&&Math.abs(berlinMin(p.ts)-(+e.t.slice(0,2)*60+ +e.t.slice(3)))<=120&&KIND[e.ch].indexOf(p.kind)>-1});
    if(P.length!==1||D.entries.filter(function(x){return x.d===e.d&&(KIND[x.ch]||x.ch==='aktion')}).length!==1)return null;
    return Object.assign({auto:1},P[0]);
  }
  function ergBox(e){
    var p=ergOf(e); if(!p)return '';
    var w=(p.likes||0)+(p.kommentare||0), m=NORMAL?w/NORMAL:0, u=!m?'':m>=2?'stark':m>=1.5?'über normal':m>=.9?'normal':m>.5?'unter normal':'schwach';
    return '<div class="rp-erg"><b>'+(m?String(m.toFixed(1)).replace('.',',')+'× normal · '+u:w+' Interaktionen')+'</b><span>'+(p.likes||0)+' Likes · '+(p.kommentare||0)+' Kommentare · <a href="'+esc(p.url)+'" target="_blank" rel="noopener">auf Instagram ansehen ↗</a></span>'+(p.auto&&!KD?'<small>Vermutlich dieser Post (gleicher Tag, Uhrzeit und Format). Stimmt das nicht: richtigen Instagram-Link eintragen.</small>':'')+'</div>';
  }
  function dt(d){return new Date(d+'T12:00:00Z')}
  function iso(x){return x.toISOString().slice(0,10)}
  function diff(a,b){return Math.round((dt(b)-dt(a))/864e5)}
  function add(d,n){var x=dt(d);x.setUTCDate(x.getUTCDate()+n);return iso(x)}
  function wd(d){return (dt(d).getUTCDay()+6)%7}
  function kw(d){var x=dt(d);x.setUTCDate(x.getUTCDate()-wd(d)+3);var f=new Date(Date.UTC(x.getUTCFullYear(),0,4));return 1+Math.round(((x-f)/864e5-3+((f.getUTCDay()+6)%7))/7)}
  function fmt(d){return d?DN[wd(d)]+' '+d.slice(8)+'.'+d.slice(5,7)+'.':'ohne Termin'}
  function month(){for(var i=0;i<MONTHS.length;i++)if(MONTHS[i].k===V.m)return MONTHS[i]}
  /* Ausblick, heißt im Dashboard „Monat“ (Standard): letzte Woche, diese Woche und alle kommenden, ohne Monatsgrenze */
  function ausblick(){var a=KD?mon(today()):add(mon(today()),-7), z=add(mon(MAX),-7);if(a>z)a=z;var e=add(mon(today()),55);if(e<'2027-01-31')e='2027-01-31';return [a<MIN?MIN:a,e>MAX?MAX:e]} /* Vorwoche bis 7 Wochen voraus */
  function wrel(m){var n=diff(mon(today()),m)/7;return n===-1?'Letzte Woche':n===0?'Diese Woche':n===1?'Nächste Woche':''}
  function wtag(m){var t=wrel(m);return t?'<span class="rp-rel'+(t==='Diese Woche'?' now':'')+'">'+t+'</span>':''}
  function range(){return V.v==='ausblick'?ausblick():month().r}
  function inM(e){var r=range();return e.d&&e.d>=r[0]&&e.d<=r[1]}
  function byId(id){for(var i=0;i<D.entries.length;i++)if(D.entries[i].id===id)return D.entries[i]}
  function moved(e){return e.o!=null&&e.d!==e.o}
  function kv(e){return KD&&e.vor}
  function vis(){return D.entries.filter(function(e){return !V.off[e.ch]&&!V.offB[BO[e.bo]?e.bo:'none']}).sort(function(a,b){return (a.d||'').localeCompare(b.d||'')||(a.t||'').localeCompare(b.t||'')||ORD[a.ch]-ORD[b.ch]})}
  function $(id){return document.getElementById(id)}
  function clamp(d){return d<MIN?MIN:d>MAX?MAX:d}
  function mon(d){return add(d,-wd(d))}
  function today(){return iso(new Date())}
  function dm(d){return d.slice(8)+'.'+d.slice(5,7)+'.'}
  function evsOn(list,d){return list.filter(function(e){return e.d===d})}
  function narrow(){return window.matchMedia('(max-width:760px)').matches}

  function store(){try{localStorage.setItem(KEY,JSON.stringify({base:BASE,bd:BD,entries:D.entries,weekNotes:D.weekNotes,holidays:D.holidays,updated:D.updated}))}catch(e){}}
  function changed(){D.updated=new Date().toISOString();store();planSave();render();}

  /* Für alle speichern: 3 s nach der letzten Änderung geht der Stand an api/plan; danach wartet das Dashboard,
     bis data/redaktionsplan.json diesen Stand zeigt. Bis dahin bleibt er im Browser (geht also nicht verloren). */
  var PAPI='https://edeka-ideen.vercel.app/api/plan', SV={t:null,busy:null,err:'',ok:0};
  function post(body){return window.EDSEND(PAPI,body).then(function(r){if(r.status===409)throw new Error('alt');if(r.status!==202)throw new Error('status '+r.status)})}
  /* Zusammenführen: Es zählt nur, was hier gegenüber BD geändert wurde, alles andere kommt aus der Datei.
     Gelöscht bleibt gelöscht, egal ob hier oder von jemand anderem: ein älterer offener Tab holt keine Karte zurück. */
  function snap(j){return JSON.parse(JSON.stringify({entries:j.entries,weekNotes:j.weekNotes||{},holidays:j.holidays||{}}))}
  function idx(l){var m={};l.forEach(function(e){m[e.id]=e});return m}
  function same(a,b){return JSON.stringify(a)===JSON.stringify(b)}
  function normO(l){l.forEach(function(e){if(e.o===undefined)e.o=e.d})}
  function mergeIn(j){
    normO(j.entries);
    var b=idx(BD.entries), l=idx(D.entries), r=idx(j.entries), out=[], dirty=false;
    j.entries.forEach(function(x){
      if(b[x.id]&&!l[x.id]){dirty=true;return}
      var e=Object.assign({},x), mine=l[x.id], old=b[x.id]||{};
      if(mine)Object.keys(Object.assign({},old,mine)).forEach(function(k){if(!same(mine[k],old[k])&&!same(mine[k],e[k])){e[k]=mine[k];dirty=true}});
      out.push(e)});
    D.entries.forEach(function(x){if(!r[x.id]&&!b[x.id]){out.push(x);dirty=true}});
    ['weekNotes','holidays'].forEach(function(k){if(same(D[k]||{},BD[k])||same(D[k]||{},j[k]||{}))D[k]=j[k];else dirty=true});
    D.entries=out; BASE=j.updated||null; BD=snap(j);
    if(dirty)store();else{D.updated=BASE;try{localStorage.removeItem(KEY)}catch(e){}}
    if(V.sel&&!byId(V.sel))closePanel();
    return dirty;
  }
  function getPlan(){return fetch('data/redaktionsplan.json?t='+Date.now(),{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('status '+r.status);return r.json()})}
  /* Offene Seiten holen Änderungen der anderen von selbst: alle 30 s und beim Zurückkehren in den Tab */
  function planPull(){
    if(!D||!BD||document.hidden||drag||SV.t||SV.busy)return;
    getPlan().then(function(j){if(!j||!j.entries||(j.updated||null)===BASE||drag||SV.t||SV.busy)return;if(mergeIn(j))planSave();render()}).catch(function(){});
  }
  function planSave(){clearTimeout(SV.t);SV.t=setTimeout(planSend,3000)}
  function planSend(){
    SV.t=null; if(SV.busy){planSave();return}
    SV.busy={t0:Date.now(),stamp:D.updated}; SV.err=''; render();
    getPlan().then(function(j){
      if((j.updated||null)!==BASE&&!mergeIn(j)){SV.busy=null;SV.ok=Date.now();render();return}
      SV.busy.stamp=D.updated;
      return post({art:'plan',base:BASE,plan:{entries:D.entries,weekNotes:D.weekNotes||{},holidays:D.holidays||{},updated:D.updated}}).then(planWait);
    }).catch(function(x){SV.busy=null;if(x&&x.message==='alt'){SV.err='Es gibt eine neue Version des Dashboards. Bitte die Seite neu laden, deine Änderungen bleiben erhalten.';render();return}SV.err='Speichern für alle hat gerade nicht geklappt. Deine Änderungen bleiben in diesem Browser, neuer Versuch in einer Minute.';render();clearTimeout(SV.t);SV.t=setTimeout(planSend,60000)});
  }
  function planWait(){
    if(!SV.busy)return;
    if(Date.now()-SV.busy.t0>8*60000){SV.busy=null;SV.err='Speichern dauert länger als üblich. Lade die Seite in ein paar Minuten neu.';render();return}
    setTimeout(function(){
      getPlan().then(function(j){
        if(!SV.busy)return;
        if((j.updated||null)===BASE){planWait();return}
        /* Eigener Stand ist da, oder jemand anders hat gleichzeitig gespeichert: zusammenführen, Rest erneut senden */
        var own=j.updated===SV.busy.stamp, mehr=mergeIn(j); SV.busy=null;
        if(mehr){if(!own)D.updated=new Date().toISOString();store();planSave()}
        else{SV.ok=Date.now();setTimeout(render,20500)}
        render();
      }).catch(planWait);
    },10000);
  }
  window.addEventListener('beforeunload',function(ev){if(SV.t||SV.busy||IQ.length||IB){ev.preventDefault();ev.returnValue=''}});

  /* Vorschaubilder für alle: nacheinander an api/plan (Art „bild“ bzw. „bild-weg“), dann auf plan_bilder.json warten. */
  var IQ=[], IB=null;
  function pbSrc(id){return PB[id]?PB[id]+(PBV?'?v='+encodeURIComponent(PBV):''):''}
  function imgSrc(id){return PI[id]||pbSrc(id)}
  function small(u,cb){
    var im=new Image();
    im.onload=function(){var S=[[540,720],[405,540],[300,400]],Q=[.72,.6,.5];
      for(var i=0;i<S.length;i++)for(var j=0;j<Q.length;j++){var c=document.createElement('canvas');c.width=S[i][0];c.height=S[i][1];c.getContext('2d').drawImage(im,0,0,c.width,c.height);var d=c.toDataURL('image/jpeg',Q[j]);if(d.length<=56000){cb(d);return}}
      cb(null)};
    im.onerror=function(){cb(null)}; im.src=u;
  }
  function imgShare(id,has){IQ=IQ.filter(function(x){return x.id!==id});IQ.push({id:id,has:has});imgNext()}
  function imgNext(){
    if(IB||!IQ.length)return;
    var job=IQ.shift(); IB={id:job.id,has:job.has,t0:Date.now(),v:PBV};
    var fail=function(){IB=null;FMSG='Bild konnte gerade nicht für alle gespeichert werden; es bleibt in diesem Browser. Später erneut ziehen.';feed();imgNext()};
    var go=function(b){post(b).then(function(){FMSG='Bild wird für alle gespeichert …';feed();imgWait()}).catch(fail)};
    if(!job.has){go({art:'bild-weg',id:job.id});return}
    if(!PI[job.id]){IB=null;imgNext();return}
    small(PI[job.id],function(d){if(!d){fail();return}go({art:'bild',id:job.id,bild:d})});
  }
  function imgWait(){
    if(!IB)return;
    if(Date.now()-IB.t0>8*60000){IB=null;FMSG='';feed();imgNext();return}
    setTimeout(function(){
      fetch('data/social/plan_bilder.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json()}).then(function(b){
        if(!IB||!b||!b.bilder)return imgWait();
        var da=!!b.bilder[IB.id], fertig=IB.has?(da&&b.erstellt!==IB.v):!da;
        if(!fertig)return imgWait();
        PB=b.bilder; PBV=b.erstellt||'';
        if(IB.has){delete PI[IB.id];try{localStorage.setItem(IMGK,JSON.stringify(PI))}catch(e){}}
        var id=IB.id; IB=null; FMSG=IQ.length?'Bild wird für alle gespeichert …':'Bild für alle gespeichert.'; feed(); if(V.sel===id)show(id); imgNext();
      }).catch(imgWait);
    },10000);
  }

  /* Video-Freigabe: e.fio = Frame.io-Link, e.fg = {s:'ok'|'aend', t:Zeitpunkt, k:Kommentar} */
  var FGN={offen:'Zur Freigabe',ok:'Freigegeben',aend:'Änderung gewünscht'}, FGI={offen:'●',ok:'✓',aend:'✎'};
  function fgOf(e){if(!e)return null;if(e.vid){var v=vidOf(e);return v?{ok:'ok',aend:'aend',an:'offen'}[v.st]||null:null}return e.fio?((e.fg&&e.fg.s)||'offen'):null}
  function fgK(e){if(e.vid){var v=vidOf(e);return v&&v.k||''}return e.fg&&e.fg.k||''}
  function fbTxt(e){if(!e.fb||fgOf(e)==='ok')return '';var t=today();return e.fb<t?'Freigabe überfällig seit '+fmt(e.fb):e.fb===t?'Bitte heute freigeben':'Bitte bis '+fmt(e.fb)+' freigeben'}
  function fgBadge(e,lang){var f=fgOf(e);return f?'<em class="rp-fg '+f+'" title="Video: '+FGN[f]+'">'+FGI[f]+(lang?' '+FGN[f]:'')+'</em>':''}
  function safeUrl(u){return /^https:\/\/[^\s"'<>]+$/.test(u||'')?u:''}
  function fgWann(t){if(!t)return '';var d=new Date(t);return d.toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'})+', '+d.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})+' Uhr'}
  function fgList(nur){
    var l=EN().filter(function(e){return fgOf(e)&&(!nur||(!e.vid&&!(e.d&&e.d<today())))}), ord={offen:0,aend:1,ok:2};
    if(!l.length)return '<p class="sub2" style="margin:0">Gerade liegt kein geplanter Post zur Freigabe beim Kunden. Dafür in der Karte ein Video verknüpfen und an den Kunden schicken oder einen Frame.io-Link eintragen.</p>';
    l.sort(function(a,b){return ord[fgOf(a)]-ord[fgOf(b)]||String(a.fb||a.d||'9').localeCompare(String(b.fb||b.d||'9'))});
    return '<div class="rp-fgl">'+l.map(function(e){return '<button class="rp-fgr" data-rpi="'+esc(e.id)+'">'+fgBadge(e,true)+'<b>'+esc(e.ti)+'</b><small>'+(fbTxt(e)?esc(fbTxt(e))+' · ':'')+(e.d?fmt(e.d):'ohne Termin')+'</small></button>'}).join('')+'</div>';
  }
  function sumFg(){
    var n={offen:0,ok:0,aend:0}; EN().forEach(function(e){var f=fgOf(e);if(f)n[f]++});
    var p=[]; if(n.offen)p.push(n.offen+' warten'); if(n.aend)p.push(n.aend+' mit Änderung'); if(n.ok)p.push(n.ok+' freigegeben');
    return p.length?p.join(' · '):'noch keine Videos';
  }
  function fgBox(e){
    var f=fgOf(e), u=safeUrl(e.fio), h='<div class="rp-fgbox"><h5>Video &amp; Freigabe</h5>', vi=vidOf(e);
    if(vi&&!f)h+='<button class="rp-fgv" data-rpa="vid" style="border:0;cursor:pointer">▶ Video ansehen</button><p class="sub2" style="margin:10px 0 0">Noch intern: Der Kunde sieht dieses Video nicht.</p><div class="rp-row" style="margin-top:8px"><button class="rp-btn pri" data-rpa="fgan">Zur Freigabe an den Kunden</button></div>';
    if(f){
      h+=(vidOf(e)?'<button class="rp-fgv" data-rpa="vid" style="border:0;cursor:pointer">▶ Video ansehen</button>':u?'<a class="rp-fgv" href="'+esc(u)+'" target="_blank" rel="noopener">▶ Video in Frame.io ansehen ↗</a>':'')
        +'<p style="margin:10px 0 0">'+fgBadge(e,true)+(e.fg&&e.fg.t?'<span class="sub2">'+esc(fgWann(e.fg.t))+'</span>':'')+'</p>'
        +(fgK(e)?'<p class="rp-fgk">„'+esc(fgK(e))+'“</p>':'')+(fbTxt(e)?'<p class="sub2" style="margin:6px 0 0;color:#A3301B;font-weight:600">'+esc(fbTxt(e))+'</p>':'');
      if(f==='offen')h+='<label for="rpfgk">Kommentar (bei Änderungswunsch bitte ausfüllen)</label><textarea id="rpfgk" rows="2" placeholder="z. B. Preis-Störer größer, Musik leiser"></textarea>'
        +'<div class="rp-row" style="margin-top:8px"><button class="rp-btn pri" data-rpa="fgok">✓ Freigeben</button><button class="rp-btn ae" data-rpa="fgae">✎ Änderung gewünscht</button></div>';
      else h+='<div class="rp-row" style="margin-top:8px"><button class="rp-btn" data-rpa="fgreset">'+(f==='aend'&&!KD?'Neue Version da: wieder zur Freigabe':'Entscheidung zurücknehmen')+'</button></div>';
    }
    if(!KD&&e.vid&&!vi)h+='<p class="sub2" style="margin:0">'+esc((window.FREI&&window.FREI.code(e.vid))||'Das')+' ist noch eine Idee ohne Video.</p>';
    if(!KD&&!e.vid)h+='<label for="rpffio">Frame.io-Link'+(f?'':' (damit das Video hier freigegeben werden kann)')+'</label><div class="rp-row"><input id="rpffio" type="url" inputmode="url" placeholder="https://f.io/…" value="'+esc(e.fio||'')+'" style="flex:1 1 180px"><button class="rp-btn" data-rpa="fiosv">Link speichern</button></div>'
      +(f?'<p class="sub2" style="margin:4px 0 0">Neuer Link = neue Version: die Freigabe beginnt dann von vorn.</p>':'');
    if(V.fgm){h+='<p class="sub2" role="status" style="margin:8px 0 0;color:#16150F"><b>'+esc(V.fgm)+'</b></p>';V.fgm=''}
    return h+'</div>';
  }
  function fgSet(patch,m){change(V.sel,patch);V.fgm=m;show(V.sel)}
  /* Code des Videos (V-…). Der Kunde sieht ihn erst, wenn das Video bei ihm liegt. */
  function vc(e){var c=e.vid&&window.FREI&&(!KD||vidOf(e))?window.FREI.code(e.vid):'';return c?'<em class="rp-cd">'+esc(c)+'</em>':''}
  /* Video oder Idee zur Karte: Suche mit Bild über Works und Ideen, Works zuerst */
  function vsB(v){var po=v.v?(/^video\/(format|gast)\/.+\.mp4$/.test(v.v)?v.v.replace(/\.mp4$/,'.poster.jpg'):''):v.img;return '<i'+(po?' style="background-image:url(\''+esc(po)+'\')"':'')+'></i>'}
  function vsZ(v){return vsB(v)+'<span><b>'+esc(v.ti)+'</b><small>'+esc((v.c&&v.c!=='~'?v.c+' · ':'')+(v.th||'Eingereicht')+(v.vid?'':' · noch ohne Video'))+'</small></span>'}
  function vsL(q){q=(q||'').toLowerCase().trim();
    var L=(window.FREI?window.FREI.list():[]).filter(function(v){return !v.intern&&(q||!v.ar)&&q.split(/\s+/).every(function(w){return (v.c+' '+v.th+' '+v.ti).toLowerCase().indexOf(w)>-1})});
    L.sort(function(a,b){return b.wk-a.wk||b.vid-a.vid||(a.c<b.c?1:-1)});var n=L.length;L=L.slice(0,q?20:8);var alt=null;
    return L.map(function(v){var k=v.wk?'Works':'Ideen',h=k!==alt?'<p>'+k+'</p>':'';alt=k;return h+'<button type="button" data-rpvs="'+esc(v.id)+'">'+vsZ(v)+'</button>'}).join('')+(n>L.length?'<p>'+(n-L.length)+' weitere: oben suchen</p>':n?'':'<p>Nichts gefunden.</p>')}
  function vidSel(sel){var v=(window.FREI?window.FREI.list():[]).filter(function(x){return x.id===sel})[0];
    return '<div class="rp-vs" id="rpvs"><input type="hidden" id="rpfvid" value="'+esc(sel||'')+'">'+(sel?'<label>Video oder Idee</label><div class="an">'+(v?vsZ(v):'<span><b>'+esc((window.FREI&&window.FREI.code(sel))||'Video')+'</b><small>gelöscht</small></span>')+'<button type="button" class="rp-btn" data-rpvs="">Ändern</button></div>'
      :'<label for="rpvq">Video oder Idee aussuchen</label><input id="rpvq" type="search" placeholder="Suchen: Titel, Format oder Code" autocomplete="off"><div class="li" id="rpvl">'+vsL('')+'</div>')+'</div>'}
  document.addEventListener('input',function(ev){if(ev.target.id==='rpvq')$('rpvl').innerHTML=vsL(ev.target.value)});
  document.addEventListener('click',function(ev){var t=ev.target.closest&&ev.target.closest('[data-rpvs]');if(!t)return;var id=t.getAttribute('data-rpvs');$('rpvs').outerHTML=vidSel(id);V.dirty=true;
    if(!id){$('rpvq').focus();return}
    /* Neue Idee mit Video: Titel, Kanal und Botschaft gleich übernehmen */
    var v=window.FREI.list().filter(function(x){return x.id===id})[0];if(!V.neu||!v)return;if(!$('rpfti').value.trim())$('rpfti').value=v.ti;if(!$('rpfbo').value&&BO[v.bo])$('rpfbo').value=v.bo;if(v.img&&!v.v)$('rpfch').value='karussell'});
  function chip(e,big){
    return '<button class="rp-ev rp-'+e.ch+(stOf(e)==='z'?' offen':'')+(e.vor?' vor':'')+(moved(e)?' moved':'')+'" data-rpi="'+esc(e.id)+'" title="'+esc(e.ti)+'">'
      +(e.vor?'<em class="rp-vor">Vorschlag</em>':'')+vc(e)+(stOf(e)==='x'?'<em class="rp-fg ok" title="Gepostet">✓ online</em>':fgBadge(e,true))+bo(e)+(e.t&&!big?'<span>'+esc(e.t)+'</span>':'')+esc(e.ti)+(big&&!kv(e)?'<small>'+esc(e.de)+'</small>':'')+'</button>';
  }
  function grid(){
    var A=V.v==='ausblick', first=A?range()[0]:V.m+'-01', d=add(first,-wd(first)), list=vis(), hol=D.holidays||[], td=today(), M3=['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'];
    var h='<div class="rp-grid"><div class="rp-hd">KW</div>'+DN.map(function(x){return '<div class="rp-hd">'+x+'</div>'}).join('');
    for(var w=0;w<60;w++){
      if(w>0&&(A?d>range()[1]:d.slice(0,7)!==V.m))break;
      var past=A&&add(d,6)<td, now=d===mon(td);
      h+='<div class="rp-kw'+(now?' now':'')+'">'+(A?wtag(d):'')+'<b>KW '+kw(d)+'</b>'+esc((D.weekNotes||{})[d]||'')+'<br>'+kaTag(d)+(kaOf(add(d,6))!==kaOf(d)?' '+kaTag(add(d,6)):'')+missing(d)+'</div>';
      for(var j=0;j<7;j++){
        var dd=d, evs=list.filter(function(e){return e.d===dd}), out=A?d>range()[1]:d.slice(0,7)!==V.m;
        h+='<div class="rp-day'+(out?' out':'')+(past?' past':'')+(d===td?' today':'')+'" data-rpdrop="'+d+'"><div class="rp-n"><button data-rpday="'+d+'" title="Tagesansicht">'+(+d.slice(8))+(A&&(+d.slice(8)===1||(w===0&&j===0))?'. '+M3[+d.slice(5,7)-1]:'')+'</button>'+(hol.indexOf(d)>-1?'<small>Feiertag</small>':d===td?'<small>Heute</small>':'')+'</div>'+evtTag(d,true)+evs.map(function(e){return chip(e)}).join('')+addBtn(d)+'</div>';
        d=add(d,1);
      }
    }
    return h+'</div>';
  }
  function agenda(r){
    r=r||range(); var td=today(), list=vis(), d=r[0], h='<div class="rp-ag">', hol=D.holidays||[];
    while(d<=r[1]){
      var dd=d, evs=list.filter(function(e){return e.d===dd});
      if(d===r[0]||wd(d)===0){var n=(D.weekNotes||{})[d];h+='<div class="rp-agkw">'+(V.v==='ausblick'?wtag(mon(d)):'')+'<b>KW '+kw(d)+'</b>'+(n?' · '+esc(n):'')+missing(mon(d))+'</div>'}
      h+='<div class="rp-agd'+(wd(d)>4?' we':'')+(d===td?' today':'')+(V.v==='ausblick'&&add(mon(d),6)<td?' past':'')+'" data-rpdrop="'+d+'"><div class="rp-agh"><button data-rpday="'+d+'"><b>'+DN[wd(d)]+' '+d.slice(8)+'.'+d.slice(5,7)+'.</b></button>'+(hol.indexOf(d)>-1?'<small>Feiertag</small>':'')+'</div><div class="rp-agc">'+evtTag(d)+evs.map(function(e){return chip(e)}).join('')+addBtn(d)+'</div></div>';
      d=add(d,1);
    }
    return h+'</div>';
  }
  function wchip(e){
    return '<button class="rp-ev rp-'+e.ch+(stOf(e)==='z'?' offen':'')+(e.vor?' vor':'')+(moved(e)?' moved':'')+'" data-rpi="'+esc(e.id)+'" title="'+esc(e.ti)+'">'
      +(e.vor?'<em class="rp-vor">Vorschlag</em>':'')+vc(e)+(stOf(e)==='x'?'<em class="rp-fg ok">✓ online</em>':fgBadge(e,true))+bo(e)+'<em>'+(e.t?esc(e.t)+' · ':'')+esc(CH[e.ch])+'</em>'+esc(e.ti)+(e.de&&!kv(e)?'<small>'+esc(e.de)+'</small>':'')+'</button>';
  }
  function wnote(m){var n=(D.weekNotes||{})[m];return '<p class="rp-wnote"><b>KW '+kw(m)+'</b> · '+dm(m)+'–'+dm(add(m,6))+add(m,6).slice(0,4)+(n?' · '+esc(n):'')+' '+kaTag(m)+(kaOf(add(m,6))!==kaOf(m)?' '+kaTag(add(m,6)):'')+missing(m)+'</p>'}
  function artStrip(m){var w=artWeek(m);return w?'<p class="rp-ars"><b>Artikel KW '+w.kw+':</b>'+w.arts.filter(function(a){return a.k.indexOf('social')>-1}).map(function(a){return a.p+' '+esc(a.n)}).join(' · ')+'</p>':''}
  function week(){
    var m=V.wk, list=vis(), hol=D.holidays||[], td=today(), h=wnote(m)+artStrip(m)+'<div class="rp-wk">';
    for(var j=0;j<7;j++){
      var d=add(m,j), evs=evsOn(list,d), out=d<MIN||d>MAX;
      h+='<div class="rp-wd'+(j>4?' we':'')+(d===td?' today':'')+'"'+(out?'':' data-rpdrop="'+d+'"')+'><button class="rp-wh" data-rpday="'+d+'" title="Tagesansicht"><small>'+DN[j]+'</small><b>'+dm(d)+'</b>'+(hol.indexOf(d)>-1?'<em>Feiertag</em>':'')+'</button>'+evtTag(d)
        +evs.map(wchip).join('')+(evs.length?'':'<span class="rp-wn">nichts geplant</span>')+(out?'':addBtn(d))+'</div>';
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
    h+='<div class="rp-dv" data-rpdrop="'+d+'">'+(hol.indexOf(d)>-1?'<p class="sub2" style="margin:0;color:#2A60FF;font-weight:600">Feiertag</p>':'')+evtTag(d)
      +(evs.length?evs.map(function(e){
        return '<div class="rp-dr"><div class="rp-dt">'+(e.t?esc(e.t)+'<small>Uhr</small>':'<small>ohne Uhrzeit</small>')+'</div>'
          +'<button class="rp-dc rp-'+e.ch+(stOf(e)==='z'?' offen':'')+(e.vor?' vor':'')+(moved(e)?' moved':'')+'" data-rpi="'+esc(e.id)+'"><span class="rp-tag rp-'+e.ch+'"><i></i>'+esc(CH[e.ch])+'</span> '+vc(e)+bo(e)+'<b>'+esc(e.ti)+'</b>'+(e.vor?' <em class="rp-vor">Vorschlag</em>':'')+(kv(e)?'':(e.de?'<p>'+esc(e.de)+'</p>':'')+arTag(e))
          +'<span class="rp-dm">'+(kv(e)?'':stTag(e))+(e.src&&!KD?'<span>'+esc(e.src)+'</span>':'')+(moved(e)?'<span>verschoben, ursprünglich '+esc(fmt(e.o))+'</span>':'')+'</span></button></div>'}).join('')
      :'<p class="sub2" style="margin:0">An diesem Tag ist nichts geplant'+(d===td?' (heute)':'')+'. Karten aus „Noch ohne Termin“ hierher ziehen oder eine neue Idee anlegen.</p>')
      +addBtn(d)+'</div>';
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
    if(KD)return '';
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
  function artPreis(a){
    var t=[], e=function(x){return esc(x)+'&nbsp;€'};
    if(a.app)t.push('<b class="ap">App-Preis '+e(a.app)+'</b>');
    if(a.preis)t.push(a.app?'ohne App '+e(a.preis):'<b>'+e(a.preis)+'</b>');
    if(a.statt)t.push('statt '+e(a.statt));
    if(a.rabatt)t.push('<b>−'+a.rabatt+'&nbsp;%</b>');
    return (t.length?'<span class="pz">'+t.join(' · ')+'</span>':'')+(a.info?'<span class="kn">'+esc(a.info)+'</span>':'');
  }
  /* Artikel einer Karte: leer, ein Name (Text) oder mehrere Namen (Liste) */
  function ars(e){return [].concat((e&&e.ar)||[])}
  function arVal(l){return l.length>1?l:l[0]||null}
  function arRead(){return arVal([].map.call(document.querySelectorAll('#rpfar input:checked'),function(i){return i.value}))}
  function arTag(e){var l=ars(e);return l.length?'<span class="rp-ar">Artikel: '+l.map(esc).join(' · ')+'</span>':''}
  function arPick(d,sel){
    var w=d?artWeek(mon(d)):null, L=w?w.arts:[], fremd=sel.filter(function(n){return !L.some(function(a){return a.n===n})});
    if(!L.length&&!fremd.length)return '<label>Artikel der Woche</label><p class="sub2" id="rpfar" style="margin:2px 0 0">'+(d?'Für diese Woche liegt keine Artikelplanung vor.':'Erst ein Datum setzen.')+'</p>';
    var z=function(n,p,x){return '<label class="rp-apo"><input type="checkbox" value="'+esc(n)+'"'+(sel.indexOf(n)>-1?' checked':'')+'><span>'+(p?'<b>'+p+'</b> ':'')+esc(n)+(x||'')+'</span></label>'};
    return '<label id="rpfarl">Artikel der Woche <span id="rpfarn">'+arN(sel.length)+'</span></label><div class="rp-ap" id="rpfar" role="group" aria-labelledby="rpfarl">'
      +L.map(function(a){return z(a.n,a.p,a.app||a.preis?' <small>'+esc(a.app||a.preis)+' €</small>':'')}).join('')+fremd.map(function(n){return z(n,'',' <small>nicht in dieser Woche</small>')}).join('')+'</div>';
  }
  function arN(n){return n?'· '+n+' ausgewählt':'· mehrere möglich'}
  function artUse(m,name){var e=add(m,6);return EN().filter(function(x){return x.d&&x.d>=m&&x.d<=e&&ars(x).indexOf(name)>-1})}
  function articles(){
    var ws=artWeeks().slice(-4); if(!ws.length)return ''; /* nur die letzten 4 geplanten Wochen (Wunsch Gabriel, 30.12.2026); ältere bleiben in den Daten */
    var m=artPick(), w=artWeek(m);
    var h='<div class="rp-arw">'+ws.map(function(x){return '<button data-rparw="'+x.von+'" class="'+(x.von===m?'on':'')+'">KW '+x.kw+' · '+dm(x.von)+'</button>'}).join('')+'</div>';
    if(!w)return h+'<p class="sub2" style="margin:0">Für KW '+kw(m)+' liegt noch keine Artikelplanung vor. Sie wird donnerstags für die übernächste Woche gepflegt.</p>';
    var soc=w.arts.filter(function(a){return a.k.indexOf('social')>-1}), done=soc.filter(function(a){return artUse(m,a.n).length}).length;
    h+='<p class="rp-bosh"><b>KW '+w.kw+' · '+dm(w.von)+'–'+dm(add(w.von,6))+'</b> · '+soc.length+' Artikel für Social Media Berlin, nach Priorität · '+done+' davon schon in einem Post eingeplant</p><ol class="rp-arl">';
    w.arts.forEach(function(a){var u=artUse(m,a.n), sc=a.k.indexOf('social')>-1;
      h+='<li><span class="pr">'+a.p+'</span><span>'+esc(a.n)+artPreis(a)+'<span class="kn">'+a.k.map(function(k){return ARK[k]}).join(' · ')+'</span></span>'
        +(sc?(u.length?'<span class="ok" title="'+esc(u.map(function(x){return fmt(x.d)+' '+CH[x.ch]}).join(', '))+'">✓ '+esc(fmt(u[0].d))+(u.length>1?' +'+(u.length-1):'')+'</span>':'<span class="no" title="Noch keine Karte im Plan zeigt diesen Artikel">noch ohne Post</span>'):'')+'</li>'});
    return h+'</ol>'+(w.hz?'<p style="margin:8px 0 0"><b>Handzettel KW '+w.kw+':</b> '+(typeof w.hz==='string'?[{t:'PDF öffnen',u:w.hz}]:w.hz).map(function(x){return '<a href="'+esc(x.u)+'" target="_blank" rel="noopener">'+esc(x.t)+'</a>'}).join(' · ')+'</p>':'')+'<p class="sub2" style="margin:10px 0 0">Artikel einer Karte zuordnen: Karte öffnen, unter „Artikel der Woche“ einen oder mehrere ankreuzen. Quelle: '+esc(D.artQuelle||'Artikelplanung EDEKA Minden-Hannover')+'.</p>';
  }
  function sumArt(){var m=artPick(), w=artWeek(m);return w?'KW '+w.kw+': '+w.arts.slice(0,3).map(function(a){return esc(a.n)}).join(', ')+(w.arts.length>3?' +'+(w.arts.length-3):''):'noch keine Planung für KW '+kw(m)}
  /* Schalter „Wichtige Tage“: blendet Events und Thementage ein/aus, je Browser gemerkt */
  var EVK='edeka-rp-events', evOn=(function(){try{return localStorage.getItem(EVK)!=='0'}catch(e){return true}})();
  function evSwitch(){return '<button class="rp-sw" role="switch" aria-checked="'+evOn+'" data-rpevt="1"><i></i>Wichtige Tage</button>'}
  /* Berlin-Events (ty berlin) und Thementage (ty tag): data/redaktionsplan.json -> events (id, n, a, b, was, idee, bo, top, q); reine Anzeige, keine Karten */
  function evts(d){return evOn?(D.events||[]).filter(function(x){return d>=x.a&&d<=x.b}):[]}
  function evtTag(d,kurz){return evts(d).map(function(x){var t=!kurz||d===x.a||wd(d)===0||+d.slice(8)===1;return '<span class="rp-evt'+(x.ty==='tag'?' tg':'')+(t?' t':'')+'" title="'+esc(x.n+' · '+fmt(x.a)+(x.b!==x.a?'–'+fmt(x.b):''))+'">'+(t?esc(x.n):'')+'</span>'}).join('')}
  function evtNext(){var td=today();return (D.events||[]).filter(function(x){return x.b>=td})}
  function sumEvt(){var l=evtNext();return l.length?l.slice(0,3).map(function(x){return esc(x.n)+' '+dm(x.a)+(x.b!==x.a?'–'+dm(x.b):'')}).join(' · '):'keine weiteren Termine'}
  function events(){
    var l=evtNext(); if(!l.length)return '<p class="sub2" style="margin:0">Keine weiteren Termine eingetragen.</p>';
    return '<p class="rp-bosh" style="margin:0"><span class="rp-evk">Berlin</span> Events und Ferien in der Stadt · <span class="rp-evk tg">Thementag</span> Feste und Anlässe als Aufhänger. Mit dem Schalter „Wichtige Tage“ über dem Kalender lässt sich alles ausblenden.</p><ul class="rp-evl">'+l.map(function(x,i){var u=safeUrl(x.q), mo=x.a.slice(0,7), neu=!i||l[i-1].a.slice(0,7)!==mo, mn=MONTHS.filter(function(m){return m.k===mo})[0];
      return (neu?'<li class="mo">'+esc(mn?mn.n:mo)+'</li>':'')+'<li><div class="dt">'+dm(x.a)+(x.b!==x.a?'–'+dm(x.b):'')+x.a.slice(0,4)+'<small>KW '+kw(x.a)+(kw(x.b)!==kw(x.a)?'–'+kw(x.b):'')+'</small></div><div><b>'+esc(x.n)+'</b> <span class="rp-evk'+(x.ty==='tag'?' tg':'')+'">'+(x.ty==='tag'?'Thementag':'Berlin')+'</span>'+(x.top?'<em>wichtig</em>':'')+(BO[x.bo]?' '+bo(x):'')+'<p>'+esc(x.was)+' <b>Idee:</b> '+esc(x.idee)+(u?' <a href="'+esc(u)+'" target="_blank" rel="noopener">Quelle</a>':'')+'</p></div></li>'}).join('')+'</ul>';
  }
  function kas(){return D.campaigns||[]}
  function kaOf(d){if(!d)return null;var k=kas();for(var i=0;i<k.length;i++)if(d>=k[i].a&&d<=k[i].b)return k[i];return null}
  function kaTag(d){var k=kaOf(d);return k?'<span class="rp-kat" style="--k:'+k.c+'">'+esc(k.n)+'</span>':''}
  function campaigns(){
    var K=kas(); if(!K.length)return '';
    var a0=K[0].a, a1=K[K.length-1].b, span=diff(a0,a1)+1, p=period(), td=today();
    var cur=V.ka?K.filter(function(k){return k.id===V.ka})[0]:null;
    if(!cur)cur=kaOf(p.a<=td&&td<=p.b?td:p.a)||kaOf(p.b)||K[1];
    var h='<div class="rp-ka"><p class="rp-bosh" style="margin:0">Darunter zahlt jedes Asset auf eine der vier Botschaften ein. Klick auf eine Phase zeigt sie.</p><div class="rp-kal">';
    K.forEach(function(k){var w=(diff(k.a<a0?a0:k.a,k.b>a1?a1:k.b)+1)*100/span;h+='<button data-rpk="'+k.id+'" style="--k:'+k.c+';width:'+w+'%" class="'+(k===cur?'on':'')+'" title="'+esc(k.n+' · '+fmt(k.a)+'–'+fmt(k.b))+'">'+esc(k.n)+'</button>'});
    if(td>=a0&&td<=a1)h+='<i style="left:'+((diff(a0,td)+.5)*100/span)+'%" title="Heute"></i>';
    h+='</div><div class="rp-kax"><span>'+fmt(a0)+'</span><span>Heute: blaue Linie</span><span>'+fmt(a1)+'</span></div>';
    var list=EN().filter(function(e){return e.d&&e.d>=cur.a&&e.d<=cur.b}), tot=list.length;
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
    if(V.v==='ausblick'){var q=ausblick();return {a:q[0],b:q[1],n:'ab KW '+kw(q[0])}}
    var m=month();return {a:m.r[0],b:m.r[1],n:'im '+m.n};
  }
  function bos(){
    var p=period(), list=EN().filter(function(e){return e.d&&e.d>=p.a&&e.d<=p.b&&!V.off[e.ch]});
    var tot=list.length, none=list.filter(function(e){return !BO[e.bo]}).length;
    var h='<p class="rp-bosh"><b>Botschaften '+esc(p.n)+'</b> · '+tot+' Asset'+(tot===1?'':'s')+' geplant'+(none?' · '+none+' ohne Botschaft':'')+'. Klick blendet eine Botschaft aus oder ein.</p><div class="rp-bos">';
    BOK.forEach(function(k){var b=BO[k], n=list.filter(function(e){return e.bo===k}).length, pc=tot?Math.round(n*100/tot):0;
      h+='<button data-rpb="'+k+'" style="--b:'+b.c+'" class="'+(V.offB[k]?'off ':'')+(n?'':'zero')+'" aria-pressed="'+(!V.offB[k])+'"><small><i></i>'+esc(b.n)+'</small><b>'+n+'<span>'+(tot?pc+' %':'')+'</span></b><em>'+esc(b.d)+'</em></button>'});
    h+='</div>';
    return h;
  }
  function next(){
    var today=iso(new Date());
    var r=D.entries.filter(function(e){return e.d&&e.d>=today&&(e.ch==='reel'||e.ch==='karussell'||e.ch==='aktion')}).sort(function(a,b){return a.d.localeCompare(b.d)||(a.t||'').localeCompare(b.t||'')||ORD[a.ch]-ORD[b.ch]}).slice(0,3);
    if(!r.length)return '';
    return '<div class="rp-next">'+r.map(function(e){return '<button class="rp-nx" style="border:0;text-align:left;cursor:pointer;font:inherit" data-rpi="'+esc(e.id)+'"><span class="rp-tag rp-'+e.ch+'"><i></i>'+esc(CH[e.ch])+'</span> '+bo(e)+'<small>'+fmt(e.d)+(e.t?' · '+esc(e.t)+' Uhr':'')+'</small><b>'+esc(e.ti)+'</b></button>'}).join('')+'</div>';
  }
  function status(){
    var n=D.entries.filter(moved).length;
    var sm=saveMsg();
    return '<div class="rp-status"><span'+(SV.err&&!SV.busy&&!SV.t?' style="color:#B42318"':'')+'>'+esc(sm)+'</span>'
      +(n?'<span><b>'+n+'</b> Karte'+(n>1?'n':'')+' verschoben</span>':'')
      +'<button class="rp-btn" data-rpa="new">+ Neue Karte</button>'
      +'<button class="rp-btn" data-rpa="undo"'+(V.undo.length?'':' disabled')+'>Rückgängig</button>'
      +'<button class="rp-btn" data-rpa="copy">Änderungen kopieren</button>'
      +(V.reset?'<button class="rp-btn del" data-rpa="resetok">Ja, auf Stand der Datei zurücksetzen</button><button class="rp-btn" data-rpa="resetno">Abbrechen</button>':'<button class="rp-btn" data-rpa="reset">Zurücksetzen</button>')
      +'</div>';
  }
  function saveMsg(){return SV.busy||SV.t?'Wird für alle gespeichert …':SV.err?SV.err:V.msg?V.msg:(Date.now()-SV.ok<20000?'Für alle gespeichert.':'Änderungen werden automatisch für alle gespeichert.')}
  /* Kleine Anzeige in der Leiste (die Bearbeiten-Leiste status() ist ausgeblendet) */
  function saveTag(){var busy=SV.busy||SV.t, err=SV.err&&!busy, ok=!busy&&!err&&Date.now()-SV.ok<20000;
    return '<span class="rp-save'+(busy?' busy':err?' err':ok?' ok':'')+'" role="status" aria-live="polite">'+esc(busy?'Wird für alle gespeichert …':err?SV.err:ok?'Für alle gespeichert':'Wird automatisch für alle gespeichert')+'</span>'}
  function acc(id,title,sum,body){
    if(!body)return '';
    var o=V.acc[id]===undefined?(id==='fg'&&!KD&&D.entries.some(function(e){return fgOf(e)==='aend'})) /* alles zu, damit der Kalender gleich zu sehen ist; nur Änderungswünsche gehen auf */:!!V.acc[id];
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
    var p=period(), list=EN().filter(function(e){return e.d&&e.d>=p.a&&e.d<=p.b&&!V.off[e.ch]});
    return esc(p.n)+': '+BOK.map(function(k){return esc(BO[k].n)+' '+list.filter(function(e){return e.bo===k}).length}).join(' · ');
  }
  function feedPlan(){
    var td=today();
    return vis().filter(function(e){return e.d&&e.d>=td&&FEEDCH[e.ch]}).sort(function(a,b){return b.d.localeCompare(a.d)||(b.t||'').localeCompare(a.t||'')});
  }
  function realTile(p){
    var ic=p.pin?ICO.pin:p.kind==='reel'?ICO.reel:p.kind==='carousel'?ICO.carousel:'';
    var when=p.ts?p.ts.slice(8,10)+'.'+p.ts.slice(5,7)+'.':'';
    return '<a class="ig-t real" href="'+esc(p.url)+'" target="_blank" rel="noopener" title="Online seit '+esc(when)+(p.pin?' · angeheftet':'')+' · auf Instagram öffnen">'
      +(p.img?'<img src="'+esc(p.img)+'" alt="" loading="lazy">':'')+ic+'</a>';
  }
  function planTile(e){
    var b=BO[e.bo], c=b?b.c:'#B8B3A7', im=imgSrc(e.id);
    return '<button class="ig-t plan'+(stOf(e)==='z'?' offen':'')+(e.vor?' vor':'')+(im?' has':'')+(V.sel===e.id?' sel':'')+'" style="--b:'+c+'" data-rpi="'+esc(e.id)+'" data-rpswap="'+esc(e.id)+'" title="Geplant: '+esc(fmt(e.d)+(e.t?' '+e.t:'')+' · '+e.ti)+'">'
      +(im?'<img src="'+esc(im)+'" alt="">':'')+'<span class="ig-dt">'+esc(fmt(e.d))+'</span>'
      +(e.ch==='reel'?ICO.reel:e.ch==='karussell'?ICO.carousel:'')
      +'<span class="ig-pl"><span>'+esc(e.ti)+'</span><small>'+(e.t?esc(e.t)+' · ':'')+esc(FEEDCH[e.ch])+(b?' · '+esc(b.n):'')+'</small></span></button>';
  }
  function feed(){
    var el=$('rpfeed'); if(!el||!D)return;
    if(!FD){el.innerHTML='';return}
    var plan=feedPlan(), posts=FD.posts||[], pins=posts.filter(function(p){return p.pin}), rest=posts.filter(function(p){return !p.pin}).sort(function(a,b){return (b.ts||'').localeCompare(a.ts||'')});
    var st=FD.stand?FD.stand.slice(8)+'.'+FD.stand.slice(5,7)+'.':'';
    var fol=FD.follower?String(FD.follower).replace(/\B(?=(\d{3})+(?!\d))/g,'.'):'–';
    if(!el.classList.contains('on'))return;
    el.innerHTML='<button class="x" id="rpfeedx" aria-label="Feed schließen">×</button>'+'<div class="ig"><div class="ig-top"><span>Feed-Vorschau</span><small>'+(st?'Instagram-Stand '+st:'Instagram')+'</small></div>'
      +'<div class="ig-hd"><div class="ig-av" aria-hidden="true">E</div><div class="ig-st"><div class="pl"><b>'+plan.length+'</b><span>geplant</span></div><div><b>'+posts.length+'</b><span>zuletzt online</span></div><div><b>'+fol+'</b><span>Follower</span></div></div></div>'
      +'<div class="ig-nm"><b>EDEKA Berlin</b>@'+esc(FD.handle||'edeka.berlin')+'</div>'
      +'<div class="ig-tabs" aria-hidden="true"><span class="on"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/></svg></span><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M10 9.5v5l4-2.5z" fill="currentColor"/></svg></span><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="9" r="3.5"/><path d="M5 20c1.5-3.5 4-5 7-5s5.5 1.5 7 5"/></svg></span></div>'
      +'<div class="ig-g">'+pins.map(realTile).join('')+plan.map(planTile).join('')+rest.map(realTile).join('')+'</div>'
      +'<div class="ig-lg"><span><i style="background:#E9EEFF;box-shadow:inset 0 0 0 2px #2A60FF"></i>geplant (farbig = Botschaft)</span><span><i style="background:#8A8577"></i>schon online</span></div>'
      +'<p class="ig-hint">'+(KD?'So sieht das Profil aus, wenn alles wie geplant erscheint. Stories sind nicht im Raster.</p></div>':(FMSG?'<span class="ig-msg">'+esc(FMSG)+'</span><br>':'')+'Kacheln aufeinander ziehen tauscht die Termine. <b>Bild auf eine geplante Kachel ziehen</b> (oder Kachel öffnen → Vorschaubild) zeigt den Look. Bilder werden automatisch für alle gespeichert (das dauert etwa 1–2 Minuten). Zeigt Reels, Karussells und Aktionen ab heute; Stories erscheinen nicht im Raster.</p></div>');
  }
  function shrink(file,cb){
    var r=new FileReader();
    r.onload=function(){var im=new Image();im.onload=function(){var w=540,h=720,c=document.createElement('canvas');c.width=w;c.height=h;var k=Math.max(w/im.width,h/im.height),dw=im.width*k,dh=im.height*k;c.getContext('2d').drawImage(im,(w-dw)/2,(h-dh)/2,dw,dh);cb(c.toDataURL('image/jpeg',.82))};im.onerror=function(){cb(null)};im.src=r.result};
    r.readAsDataURL(file);
  }
  function setImg(id,url){
    var prev=PI[id]; if(url)PI[id]=url;else delete PI[id];
    try{localStorage.setItem(IMGK,JSON.stringify(PI));FMSG=''}catch(e){if(url){if(prev)PI[id]=prev;else delete PI[id]}FMSG='Speicher im Browser ist voll: erst andere Vorschaubilder entfernen.'}
    if(url&&PI[id])imgShare(id,true);else if(!url&&PB[id])imgShare(id,false);
    feed(); if(V.sel===id)show(id);
  }
  function swap(a,b){
    var x=byId(a), y=byId(b); if(!x||!y||a===b)return;
    V.undo.push({_multi:[Object.assign({},x),Object.assign({},y)]});
    var d=x.d,t=x.t; x.d=y.d;x.t=y.t;y.d=d;y.t=t; V.msg=''; changed();
  }
  function render(){
    var root=$('rp'); if(!root||!D)return;
    clipBar();
    var fr=$('rpfrei'), fn=EN().filter(function(e){return e.fio&&!e.vid&&fgOf(e)&&!(e.d&&e.d<today())}); if(fr)fr.innerHTML=fn.length?'<div class="card span6"><h3>Geplante Posts</h3><p class="hint">Post anklicken, Video ansehen, dann freigeben oder eine Änderung wünschen.</p>'+fgList(true)+'</div>':'';
    if(window.freiInfo)window.freiInfo();
    if(window.freiZahl)window.freiZahl('plan',fn.filter(function(e){return fgOf(e)==='offen'}).length);
    /* Team und Kunde gleich (Wunsch Gabriel, 28.12.2026): alles als eine Zeile zum Aufklappen, damit der Kalender Platz hat. */
    root.innerHTML=pillen()+kalender();
    nachRender();
  }
  function pillen(){
    var nv=vorL().length, L=[['vo','Vorschläge',nv||'',vorBox],['ka','Kampagnen','',campaigns],['ev','Wichtige Tage','',events],['bo','Botschaften','',bos],['ar','Artikel der Woche','',articles]].filter(function(x){return x[0]!=='vo'||(nv&&!KD)});
    if(KD)L=['ka','bo','ar','ev'].map(function(k){return L.filter(function(x){return x[0]===k})[0]}); /* Reihenfolge Kunde (Wunsch Gabriel, 23.12.2026) */
    var auf=L.filter(function(x){return x[0]===V.pill})[0];
    return '<div class="rp-pills">'+L.map(function(x){var o=auf===x;return '<button data-rppill="'+x[0]+'" aria-expanded="'+o+'" class="'+(o?'on':'')+'">'+x[1]+(x[2]?'<i>'+x[2]+'</i>':'')+'<span class="cv" aria-hidden="true">›</span></button>'}).join('')+'</div>'
      +(auf?'<section class="rp-pbox" aria-label="'+auf[1]+'">'+auf[3]()+'</section>':'');
  }
  /* Feed-Vorschau: Schublade von rechts, nur auf Klick */
  function feedAuf(an){
    var el=$('rpfeed'), b=$('rpfeedb'); if(!el)return;
    el.classList.toggle('on',an); el.setAttribute('aria-hidden',an?'false':'true'); el.inert=!an;
    if(b){b.setAttribute('aria-expanded',an?'true':'false');b.classList.toggle('on',an)}
    if(an){feed();var x=$('rpfeedx');if(x)x.focus()}
  }
  function kalender(){
    var cnt=function(c){return D.entries.filter(function(e){return e.ch===c&&inM(e)}).length};
    return ''
      /* + status()  Bearbeiten-Leiste vorerst ausgeblendet (06.12.2026) */
      + '<div class="rp-bar"><div class="rp-seg">'+/* „Monat“ ist der frühere Ausblick; alter Monat und Liste entfallen (Wunsch Gabriel, 28.12.2026) */[['ausblick','Monat'],['woche','Woche'],['tag','Tag']].map(function(x){return '<button data-rpv="'+x[0]+'" class="'+(V.v===x[0]?'on':'')+'">'+x[1]+'</button>'}).join('')+'</div>'
      + (V.v==='woche'||V.v==='tag'?nav():'')+evSwitch()
      + '<div class="rp-chips" style="display:none" aria-hidden="true">'+Object.keys(CH).map(function(c){return '<button class="rp-chip rp-'+c+(V.off[c]?' off':'')+'" data-rpc="'+c+'"><i></i>'+esc(CH[c])+' '+cnt(c)+'</button>'}).join('')+'</div>'+saveTag()+'</div>'
      + (V.v==='woche'?week():V.v==='tag'?dayView():narrow()?agenda():grid());
  }
  function nachRender(){
    var b=$('rpback');
    var bn=$('rpbackn'), bl0=D.entries.filter(function(e){return !e.d}).length; if(bn)bn.textContent=bl0?bl0+(bl0===1?' Karte':' Karten'):'alles eingeplant';
    if(b){var bl=D.entries.filter(function(e){return !e.d});b.innerHTML=bl.length?bl.map(function(e){return chip(e,true)}).join(''):'<p class="sub2" style="margin:0">Alles eingeplant.</p>'}
    var ae=document.activeElement, tippt=ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)&&ae.closest('#rppc');
    if(V.sel&&!tippt&&!V.dirty)show(V.sel);
    feed();
  }
  /* Kopierte Karte: bleibt in der Zwischenablage, bis „Fertig“ geklickt wird; jeder Klick auf einen Tag fügt sie dort ein.
     Das Video (Code V-…) kommt mit: gleicher Code, gleiche Freigabe, mehrere Tage. Frame.io-Link und Vorschaubild gehören zum alten Post. */
  function clipBar(){
    var b=$('rpclip'); if(!b){b=document.createElement('div');b.id='rpclip';b.setAttribute('role','status');document.body.appendChild(b)}
    b.className=V.clip?'on':'';
    b.innerHTML=V.clip?'<span><b>„'+esc(V.clip.ti)+'“ kopiert.</b> '+esc(V.clipm||'Jetzt auf den Tag klicken, an dem sie eingefügt werden soll.')+'</span><button class="rp-btn" data-rpa="kopx">Fertig</button>':'';
  }
  function paste(d){
    var c=V.clip, w=artWeek(mon(d)), alt=ars(c), ar=alt.filter(function(n){return w&&w.arts.some(function(a){return a.n===n})});
    var e={id:'n'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),d:d,t:c.t||'',ch:c.ch,ti:c.ti,de:c.de||'',src:c.src||'',st:'z',o:d,bo:c.bo||null};
    if(c.cap)e.cap=c.cap; if(c.vor)e.vor=true; if(c.vid)e.vid=c.vid;
    if(ar.length)e.ar=arVal(ar);
    V.off[e.ch]=false; V.offB[e.bo||'none']=false; V.msg='';
    V.clipm='Eingefügt am '+fmt(d)+(ar.length<alt.length?' Artikel, die in KW '+kw(d)+' nicht im Angebot sind, wurden weggelassen.':'')+' Weiteren Tag anklicken oder „Fertig“.';
    D.entries.push(e); V.undo.push({id:e.id,_new:true}); changed();
  }
  function addBtn(d){if(V.clip)return '<button class="rp-add ein" data-rpnew="'+d+'" aria-label="Kopierte Karte am '+fmt(d)+' einfügen">Hier einfügen</button>';return '<button class="rp-add" data-rpnew="'+d+'" aria-label="Neue Idee am '+fmt(d)+' '+(KD?'vorschlagen':'anlegen')+'">+ '+(KD?'Idee vorschlagen':'Neue Idee')+'</button>'}
  /* Neue Idee für einen Tag: wird erst mit „Idee speichern“ angelegt, Schließen verwirft sie */
  function showNew(d){
    var alt=V.neu?{ti:$('rpfti').value,de:$('rpfde').value,ch:$('rpfch').value,t:$('rpft').value,bo:$('rpfbo').value,ar:[].concat(arRead()||[]),vid:$('rpfvid')?$('rpfvid').value:''}:{vid:'',ti:'',de:'',ch:'reel',t:'',bo:'',ar:[]};
    V.sel=null; V.del=null; V.neu=d;
    V.dirty=false;
    var w=artWeek(mon(d));
    $('rppc').innerHTML='<h4>Neue Idee</h4><div class="sub2"><b style="color:#16150F">'+fmt(d)+' '+d.slice(0,4)+'</b> · KW '+kw(d)+'</div>'
      +(kaOf(d)?'<p class="sub2" style="margin:8px 0 0">Kampagne: '+kaTag(d)+' „'+esc(kaOf(d).claim)+'“</p>':'')
      +(KD?'':vidSel(alt.vid))
      +'<label for="rpfti">Titel</label><input id="rpfti" placeholder="Worum geht es?" value="'+esc(alt.ti)+'">'
      +'<label for="rpfde">Beschreibung</label><textarea id="rpfde" rows="3">'+esc(alt.de)+'</textarea>'
      +'<div class="rp-row"><div><label for="rpfch">Kanal</label><select id="rpfch">'+Object.keys(CH).map(function(c){return '<option value="'+c+'"'+(c===alt.ch?' selected':'')+'>'+CH[c]+'</option>'}).join('')+'</select></div><div><label for="rpft">Uhrzeit</label><input id="rpft" type="time" value="'+esc(alt.t)+'"></div></div>'
      +'<label for="rpfbo">Botschaft</label><select id="rpfbo"><option value="">ohne Botschaft</option>'+BOK.map(function(k){return '<option value="'+k+'"'+(alt.bo===k?' selected':'')+'>'+BO[k].n+'</option>'}).join('')+'</select>'
      +(w?arPick(d,alt.ar.filter(function(n){return w.arts.some(function(a){return a.n===n})})):'')
      +'<div class="rp-row" style="margin-top:16px"><button class="rp-btn pri" data-rpa="neusv">Idee speichern</button><button class="rp-btn" data-rpa="neuweg">Abbrechen</button></div><p class="sub2" id="rpneum" aria-live="polite" style="margin:8px 0 0">Wird für alle gespeichert, die das Dashboard öffnen.</p>';
    var p=$('rppanel');p.classList.add('on');p.scrollTop=0;$('rpfti').focus();
  }
  function saveNew(){
    var g=function(x){return $(x)?$(x).value:''}, ti=g('rpfti').trim(), d=V.neu;
    if(!ti){var m=$('rpneum');m.textContent='Bitte einen Titel eintragen.';m.style.color='#A3301B';$('rpfti').focus();return}
    var e={id:'n'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),d:d,t:g('rpft'),ch:g('rpfch'),ti:ti,de:g('rpfde').trim(),src:'',st:'z',o:d,bo:g('rpfbo')||null};
    var ar=arRead(); if(ar)e.ar=ar; if(g('rpfvid'))e.vid=g('rpfvid');
    V.neu=null; V.off[e.ch]=false; V.offB[e.bo||'none']=false; V.msg='';
    MEINE[e.id]=1; D.entries.push(e); V.undo.push({id:e.id,_new:true}); changed(); feed(); show(e.id,'Gespeichert.');
  }
  function show(id,msg){
    var e=byId(id); if(!e)return; V.sel=id; V.neu=null; V.dirty=false;
    if(KD){showKunde(e,msg);return}
    var opts=Object.keys(CH).map(function(c){return '<option value="'+c+'"'+(c===e.ch?' selected':'')+'>'+CH[c]+'</option>'}).join('');
    $('rppc').innerHTML='<span class="rp-tag rp-'+e.ch+'"><i></i>'+esc(CH[e.ch])+'</span> '+vc(e)+bo(e)+'<h4>'+esc(e.ti)+'</h4>'
      +'<div class="sub2"><b style="color:#16150F">'+fmt(e.d)+(e.d?' '+e.d.slice(0,4):'')+(e.t?' · '+esc(e.t)+' Uhr':'')+'</b>'+(e.d?' · KW '+kw(e.d):'')+(moved(e)?' · ursprünglich '+esc(fmt(e.o)):'')+'</div>'+arTag(e)+(kaOf(e.d)?'<p class="sub2" style="margin:8px 0 0">Kampagne: '+kaTag(e.d)+' „'+esc(kaOf(e.d).claim)+'“'+(kaOf(e.d).regel?'<br>'+esc(kaOf(e.d).regel):'')+'</p>':'')
      +(e.vor?'<div class="rp-fgbox"><b>Vorschlag: der Kunde sieht ihn blass, nur mit Titel und Tag</b><p class="sub2" style="margin:4px 0 0">'+(e.vid?'Aus „Ideen“'+(e.auto?', von selbst eingeplant':'')+'.':'Neue Idee, noch ohne Video in „Ideen“.')+'</p><div class="rp-row" style="margin-top:8px"><button class="rp-btn pri" data-rpa="vorok">In den Plan übernehmen</button></div></div>':'')+ergBox(e)+(stOf(e)==='x'?'':fgBox(e))
      +'<label for="rpfti">Titel</label><input id="rpfti" value="'+esc(e.ti)+'">'
      +'<label for="rpfde">Beschreibung</label><textarea id="rpfde" rows="3">'+esc(e.de)+'</textarea>'
      +'<div class="rp-row"><div><label for="rpfch">Kanal</label><select id="rpfch">'+opts+'</select></div><div><label for="rpft">Uhrzeit</label><input id="rpft" type="time" value="'+esc(e.t)+'"></div></div>'
      +'<label for="rpfbo">Botschaft</label><select id="rpfbo"><option value="">ohne Botschaft</option>'+BOK.map(function(k){return '<option value="'+k+'"'+(e.bo===k?' selected':'')+'>'+BO[k].n+'</option>'}).join('')+'</select>'
      +arPick(e.d,ars(e))
      +vidSel(e.vid)
      +'<label for="rpffb">Freigabe bis</label><input id="rpffb" type="date" value="'+esc(e.fb||'')+'">'
      +'<label for="rpfcap">Text zum Post (Caption)</label><textarea id="rpfcap" rows="4" placeholder="So sieht ihn der Kunde bei der Freigabe">'+esc(e.cap||'')+'</textarea>'
      +'<label for="rpfst">Stand</label><select id="rpfst">'+['z','g','p','x'].map(function(s){return '<option value="'+s+'"'+((STN[e.st]?e.st:'z')===s?' selected':'')+'>'+STN[s]+'</option>'}).join('')+'</select>'+(fgOf(e)&&e.st!=='x'?'<p class="sub2" style="margin:2px 0 0">Mit Video zeigt der Plan automatisch den Stand der Freigabe: '+STN[stOf(e)]+'.</p>':'')
      +'<label for="rpfig">Instagram-Link nach dem Posten (für das Ergebnis)</label><input id="rpfig" type="url" inputmode="url" placeholder="https://www.instagram.com/p/…" value="'+esc(e.ig||'')+'">'
      +'<label for="rpfsrc">Baustein</label><input id="rpfsrc" value="'+esc(e.src)+'">'
      +(FEEDCH[e.ch]?'<label for="rpfimg">Vorschaubild für den Feed</label><div class="rp-row">'+(imgSrc(e.id)?'<img src="'+esc(imgSrc(e.id))+'" alt="" style="width:54px;height:72px;object-fit:cover;border-radius:6px;flex:none">':'')+'<input id="rpfimg" type="file" accept="image/*" style="padding:8px 12px;flex:1 1 160px">'+(imgSrc(e.id)?'<button class="rp-btn" data-rpa="imgdel">Bild entfernen</button>':'')+'</div>':'')
      +'<div class="rp-row" style="margin-top:12px"><button class="rp-btn pri" data-rpa="sv">Speichern</button><span class="sub2" aria-live="polite">'+esc(msg||'')+'</span></div>'
      +'<label for="rpnd">Verschieben auf</label><div class="rp-row"><input type="date" id="rpnd" min="'+MIN+'" max="'+MAX+'" value="'+(e.d||'')+'"><button class="rp-btn" data-rpa="go">Übernehmen</button><button class="rp-btn" data-rpa="unplan">Ohne Termin</button></div>'
      +(e.d?'<div class="rp-row"><button class="rp-btn" data-rpa="dm">← Vortag</button><button class="rp-btn" data-rpa="dp">Folgetag →</button></div>':'')
      +(moved(e)?'<div class="rp-row"><button class="rp-btn" data-rpa="orig">Zurück auf ursprünglich</button></div>':'')
      +'<label>Wiederverwenden</label><div class="rp-row"><button class="rp-btn" data-rpa="kop">Kopieren und an anderem Tag einfügen</button></div>'
      +'<div class="rp-row" style="margin-top:16px">'+(V.del===id?'<button class="rp-btn del" data-rpa="delok">Ja, Karte löschen</button><button class="rp-btn" data-rpa="delno">Abbrechen</button>':'<button class="rp-btn del" data-rpa="del">Karte löschen</button>')+'</div>';
    $('rppanel').classList.add('on');
  }
  /* Kundenansicht: Karte lesen und Video freigeben, ohne Bearbeiten */
  function herzZ(e){return e.vid&&window.HERZ?'<div class="hz-z"><span>Gefällt euch die Idee?</span>'+window.HERZ.knopf(e.vid)+'</div>':''}
  function showKunde(e,msg){
    if(e.vor){
      $('rppc').innerHTML='<span class="rp-tag rp-'+e.ch+'"><i></i>'+esc(CH[e.ch])+'</span> '+bo(e)+'<h4>'+esc(e.ti)+'</h4><div class="sub2"><b style="color:#16150F">'+fmt(e.d)+(e.d?' '+e.d.slice(0,4):'')+'</b>'+(e.d?' · KW '+kw(e.d):'')+'</div>'
        +'<div class="rp-fgbox"><b>Vorschlag</b><p class="sub2" style="margin:4px 0 0">Noch nicht fest eingeplant. Video, Text und Details folgen, sobald der Post feststeht.</p></div>'+herzZ(e);
      $('rppanel').classList.add('on');return;
    }
    $('rppc').innerHTML='<span class="rp-tag rp-'+e.ch+'"><i></i>'+esc(CH[e.ch])+'</span> '+vc(e)+bo(e)+' '+stTag(e)+'<h4>'+esc(e.ti)+'</h4>'
      +'<div class="sub2"><b style="color:#16150F">'+fmt(e.d)+(e.d?' '+e.d.slice(0,4):'')+(e.t?' · '+esc(e.t)+' Uhr':'')+'</b>'+(e.d?' · KW '+kw(e.d):'')+'</div>'+arTag(e)
      +(e.de?'<p style="font-size:15px;line-height:1.45;margin:12px 0 0">'+esc(e.de)+'</p>':'')+ergBox(e)
      +(e.cap?'<label>Text zum Post</label><p class="rp-cap">'+esc(e.cap)+'</p>':'')
      +(e.vid&&vidOf(e)?herzZ(e):'')+(fgOf(e)&&stOf(e)!=='x'?fgBox(e):'')
      +(msg?'<p class="sub2" role="status">'+esc(msg)+'</p>':'')
      +(MEINE[e.id]?'<div class="rp-row" style="margin-top:16px">'+(V.del===e.id?'<button class="rp-btn del" data-rpa="delok">Ja, zurückziehen</button><button class="rp-btn" data-rpa="delno">Abbrechen</button>':'<button class="rp-btn del" data-rpa="del">Idee zurückziehen</button>')+'</div>':'');
    $('rppanel').classList.add('on');
  }
  /* Vorschläge: nur im Team sichtbar, bis jemand sie übernimmt */
  function vorL(){return D.entries.filter(function(e){return e.vor}).sort(function(a,b){return (a.d||'9').localeCompare(b.d||'9')})}
  function sumVor(){var l=vorL(),n=l.length,i=l.filter(function(e){return e.vid}).length;return n+(n===1?' Karte':' Karten')+': '+i+' aus Ideen, '+(n-i)+' neu'}
  function vorBox(){
    var l=vorL(); if(!l.length)return '';
    var W={};l.forEach(function(e){var m=e.d?mon(e.d):'';(W[m]=W[m]||[]).push(e)});
    return '<p class="rp-bosh">Der Kunde sieht diese Karten blass im Kalender, nur mit Titel und Tag. Beschreibung, Text und Video kommen erst dazu, wenn ihr sie übernehmt. Karte anklicken zum Ändern oder Löschen. Mit Code (V-…) kommt sie aus „Ideen“: höchstens zwei je Woche rücken von selbst nach, Serien eine Folge pro Woche.</p><div class="rp-vol">'+Object.keys(W).sort().map(function(m){
      return '<div><button class="rp-btn pri" data-rpvor="'+m+'">KW '+(m?kw(m):'–')+' übernehmen ('+W[m].length+')</button><span>'+W[m].map(function(e){return '<button class="rp-lk" data-rpi="'+esc(e.id)+'">'+fmt(e.d)+' '+vc(e)+esc(e.ti)+'</button>'}).join('')+'</span></div>'}).join('')+'</div>';
  }
  function vorOk(f){var n=0;D.entries.forEach(function(e){if(e.vor&&f(e)){e.vor=null;n++}});if(n)changed()}
  /* Fehlt noch: Feed-Posts der nächsten 14 Tage, denen etwas zum Posten fehlt */
  function fehlt(e){var o=[];if(!fgOf(e)){if(e.ch==='reel')o.push('Video');else if(!imgSrc(e.id))o.push('Motiv')}else if(fgOf(e)==='aend')o.push('Änderung umsetzen');else if(fgOf(e)==='offen')o.push('Freigabe');if(!e.cap)o.push('Text');if(!BO[e.bo])o.push('Botschaft');return o}
  function todoL(){var t=today(),z=add(t,14);return EN().filter(function(e){return !e.vor&&e.d&&e.d>=t&&e.d<=z&&FEEDCH[e.ch]&&stOf(e)!=='x'&&fehlt(e).length}).sort(function(a,b){return a.d.localeCompare(b.d)})}
  function sumTodo(){var n=todoL().length;return n?n+(n===1?' Post':' Posts')+' in den nächsten 14 Tagen nicht fertig':'alles bereit für die nächsten 14 Tage'}
  function todoBox(){var l=todoL();return l.length?'<div class="rp-fgl">'+l.map(function(e){return '<button class="rp-fgr" data-rpi="'+esc(e.id)+'"><b>'+esc(e.ti)+'</b><span class="rp-feh">'+fehlt(e).join(' · ')+'</span><small>'+fmt(e.d)+'</small></button>'}).join('')+'</div>':'<p class="sub2" style="margin:0">Alle Posts der nächsten 14 Tage haben Video, Text, Botschaft und Freigabe.</p>'}
  /* Für den Tab Freigabe: welche Karte gehört zu einem Video */
  window.RPLAN={bereit:function(){return !!D},zu:function(id){
    var t=today(), l=EN().filter(function(e){return e.vid===id}).sort(function(a,b){return (a.d||'9').localeCompare(b.d||'9')}), e=l.filter(function(x){return x.d>=t})[0]||l[0];
    var k=l.filter(function(x){return x.d&&x.d>=t&&stOf(x)!=='x'});
    return e?{tage:k.map(function(x){return fmt(x.d)+(x.t?', '+x.t+' Uhr':'')}),kurz:k.filter(function(x){return !x.vor}).map(function(x){return fmt(x.d)}),vor:k.filter(function(x){return x.vor}).map(function(x){return fmt(x.d)}),d:e.d||'',fb:e.fb||'',cap:e.cap||'',ti:e.ti,wann:e.d?fmt(e.d)+(e.t?', '+e.t+' Uhr':''):'',bis:fbTxt(e)}:null}};
  /* Für den Tab Works: Karten, Termine und Ergebnisse zu einem Video; Termine setzen */
  function mitMal(p){return p?Object.assign({},p,{tag:p.ts?berlinTag(p.ts):'',mal:NORMAL?((p.likes||0)+(p.kommentare||0))/NORMAL:null}):null}
  window.RPLAN.karten=function(id){
    var t=today(), l=D.entries.filter(function(e){return e.vid===id&&e.d}).sort(function(a,b){return a.d<b.d?-1:1}), P=[], x=function(e){return {id:e.id,d:e.d,t:e.t,x:stOf(e)==='x'}};
    l.forEach(function(e){var p=e.vor?null:ergOf(e);if(p&&!P.some(function(q){return q.url===p.url}))P.push(mitMal(p))});
    var f=l.filter(function(e){return !e.vor}), da=function(e){return e.d>=t&&stOf(e)!=='x'};
    return {fest:f.map(x),kommt:f.filter(da).map(x),war:f.filter(function(e){return !da(e)}).map(x),vor:l.filter(function(e){return e.vor&&e.d>=t}).map(x),posts:P}};
  window.RPLAN.post=function(u){var c=/\/(?:p|reel|reels)\/([\w-]+)/.exec(u||'');return c?mitMal(ERG[c[1]]):null};
  window.RPLAN.belegt=function(){var o={};D.entries.forEach(function(e){if(e.d&&e.ch!=='story')(o[e.d]=o[e.d]||[]).push(e)});return o};
  window.RPLAN.stand=function(){return SV.err?'err':SV.t||SV.busy?'busy':'ok'};
  /* Genau diese Tage: Vorschläge am selben Tag werden fest, verschobene Karten behalten Text und Bild, übrige entfallen */
  window.RPLAN.planen=function(id,tage,zeit,info){
    var t=today(), fest=D.entries.filter(function(e){return e.vid===id&&!e.vor&&e.d&&e.d>=t&&stOf(e)!=='x'}), vor=D.entries.filter(function(e){return e.vid===id&&e.vor});
    var muster=fest.concat(vor)[0]||D.entries.filter(function(e){return e.vid===id})[0], neu=tage.filter(function(d){return !fest.some(function(e){return e.d===d})}), frei=fest.filter(function(e){return tage.indexOf(e.d)<0});
    neu.forEach(function(d){
      var e=vor.filter(function(x){return x.d===d})[0]||frei.shift()||vor.filter(function(x){return tage.indexOf(x.d)<0})[0];
      if(e){vor=vor.filter(function(x){return x!==e});e.d=d;e.vor=null;e.t=zeit}
      else{e={id:'n'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),d:d,t:zeit,ch:info.ch,ti:info.ti,de:'',src:info.src,st:'g',o:d,bo:BO[info.bo]?info.bo:null,vid:id};if(muster&&muster.cap)e.cap=muster.cap;D.entries.push(e)}
    });
    fest.forEach(function(e){if(tage.indexOf(e.d)>-1)e.t=zeit});
    D.entries=D.entries.filter(function(e){return frei.indexOf(e)<0});
    V.undo=[]; changed();
  };
  window.rpZu=function(){if(D&&(V.sel||V.neu))closePanel();feedAuf(false)};
  window.rpNeu=function(){if(D)render()};
  function closePanel(){var had=V.sel;V.sel=null;V.neu=null;V.del=null;V.dirty=false;var p=$('rppanel');if(p)p.classList.remove('on');if(had)feed()}
  function change(id,patch,msg){
    var e=byId(id); if(!e)return;
    if(Object.keys(patch).every(function(k){return (e[k]==null&&patch[k]==null)||same(e[k],patch[k])})){if(msg)show(id,'Keine Änderung.');return}
    V.undo.push(Object.assign({},e)); Object.assign(e,patch); V.msg=''; V.dirty=false; changed(); if(msg&&V.sel===id)show(id,msg);
  }
  function saveText(){
    if(V.neu){saveNew();return} if(!V.sel||KD)return;
    var g=function(x){return $(x).value};
    change(V.sel,{ti:g('rpfti').trim()||'Ohne Titel',de:g('rpfde').trim(),ch:g('rpfch'),t:g('rpft'),bo:g('rpfbo')||null,ar:arRead(),src:g('rpfsrc').trim(),vid:g('rpfvid')||null,fb:g('rpffb')||null,cap:g('rpfcap').trim()||null,st:g('rpfst'),ig:safeUrl(g('rpfig').trim())||null},'Übernommen.');
  }
  function action(a){
    var e=V.sel&&byId(V.sel);
    if(KD&&['neusv','neuweg','fgok','fgae','fgreset','vid'].indexOf(a)<0&&!(MEINE[V.sel]&&/^del/.test(a)))return;
    if(a==='vid'){var vv=e&&vidOf(e);if(vv)window.FREI.play(vv.src||vv.img,!vv.src);return}
    if(a==='fgan'){if(e&&e.vid&&!KD){window.FREI.set(e.vid,'an');V.fgm='Liegt jetzt beim Kunden im Tab Freigabe.';V.dirty=false;show(V.sel)}return}
    if(a==='vorok'){if(e)change(V.sel,{vor:null},'Übernommen: der Kunde sieht die Karte jetzt ganz.');return}
    if(a==='sv'||a==='neusv')saveText();
    else if(a==='neuweg')closePanel();
    else if(a==='kop'){if(e){if(V.dirty)saveText();V.clip=JSON.parse(JSON.stringify(e));V.clipm='';closePanel();render()}}
    else if(a==='kopx'){V.clip=null;render()}
    else if(a==='go'){var v=$('rpnd').value;if(v)change(V.sel,{d:v})}
    else if(a==='unplan')change(V.sel,{d:null});
    else if(a==='dm'||a==='dp'){if(e&&e.d)change(V.sel,{d:add(e.d,a==='dp'?1:-1)})}
    else if(a==='orig'){if(e)change(V.sel,{d:e.o})}
    else if(a==='del'){V.del=V.sel;show(V.sel)}
    else if(a==='delno'){V.del=null;show(V.sel)}
    else if(a==='delok'){var i=D.entries.findIndex(function(x){return x.id===V.sel});if(i>-1){var r=Object.assign({},D.entries[i]);r._del=true;r._i=i;V.undo.push(r);D.entries.splice(i,1);closePanel();changed()}}
    else if(a==='new'){var id='n'+Date.now().toString(36);D.entries.push({id:id,d:null,t:'',ch:'reel',ti:'Neue Karte',de:'',src:'',st:'z',o:null,bo:null});V.undo.push({id:id,_new:true});changed();show(id,'Text eintragen, speichern und die Karte aus „Noch ohne Termin“ auf einen Tag ziehen.');var f=$('rpfti');if(f){f.focus();f.select()}}
    else if(a==='imgdel'){if(V.sel)setImg(V.sel,null)}
    else if(a==='fiosv'){if(!e)return;var u=$('rpffio').value.trim();
      if(u&&!safeUrl(u)){V.fgm='Bitte einen vollständigen Link (https://…) eintragen.';show(V.sel);return}
      if(u===(e.fio||'')){V.fgm='Keine Änderung.';show(V.sel);return}
      fgSet({fio:u||null,fg:null},u?'Link gespeichert: das Video wartet jetzt auf Freigabe.':'Link entfernt.')}
    else if(a==='fgok'||a==='fgae'){if(!e)return;var k=($('rpfgk')&&$('rpfgk').value.trim())||'';
      if(a==='fgae'&&!k){V.fgm='Bitte kurz schreiben, was geändert werden soll.';show(V.sel);var f2=$('rpfgk');if(f2)f2.focus();return}
      if(e.vid){window.FREI.set(e.vid,a==='fgok'?'ok':'aend',k);V.fgm=a==='fgok'?'Freigegeben, danke! Wird für alle gespeichert.':'Änderungswunsch gespeichert.';V.dirty=false;show(V.sel);return}
      fgSet({fg:{s:a==='fgok'?'ok':'aend',t:new Date().toISOString(),k:k.slice(0,1000)}},a==='fgok'?'Freigegeben, danke! Wird für alle gespeichert.':'Änderungswunsch gespeichert, make happen sieht ihn sofort.')}
    else if(a==='fgreset'){if(e&&e.vid){window.FREI.set(e.vid,'an');V.fgm='Wartet wieder auf Freigabe.';show(V.sel)}else if(e)fgSet({fg:null},'Entscheidung zurückgenommen.')}
    else if(a==='undo'){var p=V.undo.pop();if(p&&p._multi){p._multi.forEach(function(o){var t0=byId(o.id);if(t0)Object.assign(t0,o)});changed()}else if(p){if(p._new){D.entries=D.entries.filter(function(x){return x.id!==p.id});if(V.sel===p.id)closePanel()}else if(p._del){var i2=p._i;delete p._del;delete p._i;D.entries.splice(Math.min(i2,D.entries.length),0,p)}else{var t=byId(p.id);if(t)Object.assign(t,p)}changed()}}
    else if(a==='copy'){var txt=JSON.stringify({entries:D.entries,weekNotes:D.weekNotes,holidays:D.holidays,updated:D.updated},null,1);
      try{navigator.clipboard.writeText(txt).then(function(){V.msg='Stand kopiert: an make happen schicken, dann wird er für alle übernommen.';render()},function(){V.msg='Kopieren wurde vom Browser blockiert.';render()})}catch(err){V.msg='Kopieren wurde vom Browser blockiert.';render()}}
    else if(a==='reset'){V.reset=true;render()}
    else if(a==='resetno'){V.reset=false;render()}
    else if(a==='resetok'){V.reset=false;clearTimeout(SV.t);SV.t=null;SV.err='';try{localStorage.removeItem(KEY)}catch(e2){}closePanel();V.undo=[];load(true)}
  }

  /* Ziehen: Maus und Stift sofort, Touch nach langem Drücken */
  var drag=null, justDragged=false, lp=null;
  function place(x,y){
    drag.g.style.left=(x-20)+'px';drag.g.style.top=(y-14)+'px';
    var t=document.elementFromPoint(x,y), z=t&&t.closest('[data-rpdrop],[data-rpswap]');
    if(z&&z.getAttribute('data-rpswap')===drag.id)z=null;
    if(z!==drag.over){if(drag.over)drag.over.classList.remove('over');if(z)z.classList.add('over');drag.over=z}
  }
  function startGhost(c){drag.g=c.cloneNode(true);drag.g.classList.add('rp-ghost');document.body.appendChild(drag.g);c.classList.add('lift')}
  function endDrag(ok){
    if(!drag)return; var d=drag; drag=null;
    if(!d.on)return; justDragged=true; setTimeout(function(){justDragged=false},0);
    if(d.iv)clearInterval(d.iv); d.g.remove(); d.el.classList.remove('lift'); if(d.over)d.over.classList.remove('over');
    if(ok&&d.over){var sw=d.over.getAttribute('data-rpswap');if(sw){swap(d.id,sw);return}var v=d.over.getAttribute('data-rpdrop');change(d.id,{d:v==='none'?null:v})}
  }
  var SEL='.rp-grid .rp-ev,.rp-back .rp-ev,.rp-ag .rp-ev,.rp-wk .rp-ev,.ig-t.plan';
  document.addEventListener('pointerdown',function(ev){
    if(KD||ev.pointerType==='touch')return;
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
    if(KD)return;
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
  document.addEventListener('contextmenu',function(ev){if(ev.target.closest&&ev.target.closest('.rp-ev,.ig-t.plan'))ev.preventDefault()});
  /* Bilddatei auf eine geplante Kachel ziehen */
  function fileTile(ev){if(KD)return null;var t=ev.target.closest&&ev.target.closest('.ig-t.plan');return t&&ev.dataTransfer&&Array.prototype.indexOf.call(ev.dataTransfer.types||[],'Files')>-1?t:null}
  document.addEventListener('dragover',function(ev){var t=fileTile(ev);if(!t)return;ev.preventDefault();ev.dataTransfer.dropEffect='copy';document.querySelectorAll('.ig-t.over').forEach(function(x){if(x!==t)x.classList.remove('over')});t.classList.add('over')});
  document.addEventListener('dragleave',function(ev){var t=ev.target.closest&&ev.target.closest('.ig-t.plan');if(t&&!t.contains(ev.relatedTarget))t.classList.remove('over')});
  document.addEventListener('drop',function(ev){var t=fileTile(ev);if(!t)return;ev.preventDefault();t.classList.remove('over');var f=ev.dataTransfer.files[0];if(!f||!/^image\//.test(f.type)){FMSG='Bitte eine Bilddatei (JPG, PNG) ziehen.';feed();return}var id=t.getAttribute('data-rpswap');shrink(f,function(u){if(u)setImg(id,u)})});
  document.addEventListener('change',function(ev){if(ev.target&&ev.target.id==='rpfimg'&&V.sel){var f=ev.target.files[0],id=V.sel;if(f)shrink(f,function(u){if(u)setImg(id,u)})}});

  document.addEventListener('click',function(ev){
    if(justDragged)return;
    var t=ev.target.closest&&ev.target.closest('#rpfeedx,#rpfeedb,[data-rppill],[data-rpacc],[data-rpevt],[data-rparw],[data-rpm],[data-rpv],[data-rpc],[data-rpb],[data-rpk],[data-rpi],[data-rpa],[data-rpday],[data-rpnav],[data-rpnew],[data-rpvor],#rpx');
    if(!t){var z=ev.target.closest&&ev.target.closest('#rp [data-rpdrop]');if(z&&z.dataset.rpdrop!=='none'&&!ev.target.closest('a,button,input,select,summary')){if(V.clip)paste(z.dataset.rpdrop);else showNew(z.dataset.rpdrop)}return}
    if(t.dataset.rpnew){if(V.clip)paste(t.dataset.rpnew);else showNew(t.dataset.rpnew);return}
    if(t.id==='rpx'){closePanel();return}
    if(t.id==='rpfeedx'){feedAuf(false);$('rpfeedb').focus();return}
    if(t.id==='rpfeedb'){feedAuf(!$('rpfeed').classList.contains('on'));return}
    if(t.dataset.rppill){var pk=t.dataset.rppill;V.pill=V.pill===pk?null:pk;render();var pb=document.querySelector('[data-rppill="'+pk+'"]');if(pb)pb.focus({preventScroll:true});return}
    if(t.dataset.rpvor!==undefined){var vm=t.dataset.rpvor;vorOk(function(x){return (x.d?mon(x.d):'')===vm});return}
    if(t.dataset.rpacc){var a=t.dataset.rpacc;V.acc[a]=t.getAttribute('aria-expanded')!=='true';try{localStorage.setItem(AKEY,JSON.stringify(V.acc))}catch(e3){}render()}
    else if(t.dataset.rparw){V.arw=t.dataset.rparw;render()}
    else if(t.dataset.rpevt){evOn=!evOn;try{localStorage.setItem(EVK,evOn?'1':'0')}catch(e4){}render();var sw=document.querySelector('.rp-sw');if(sw)sw.focus()}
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
    if(ev.key==='Escape'){if(drag)endDrag(false);else if(V.clip&&!V.sel&&!V.neu){V.clip=null;render()}else if(!V.sel&&!V.neu&&$('rpfeed')&&$('rpfeed').classList.contains('on'))feedAuf(false);else closePanel()}
    if((ev.key==='ArrowLeft'||ev.key==='ArrowRight')&&(V.v==='woche'||V.v==='tag')&&ev.target.closest&&ev.target.closest('.rp-nav')){ev.preventDefault();go(ev.key==='ArrowLeft'?-1:1)}
  });
  document.addEventListener('input',function(ev){if(ev.target.closest&&ev.target.closest('#rppc')&&ev.target.type!=='file')V.dirty=true});
  document.addEventListener('change',function(ev){if(!ev.target.closest||!ev.target.closest('#rpfar'))return;V.dirty=true;var n=$('rpfarn');if(n)n.textContent=arN(document.querySelectorAll('#rpfar input:checked').length)});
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
      var roh=JSON.stringify({entries:j.entries,weekNotes:j.weekNotes,holidays:j.holidays,updated:j.updated}); D=j; BASE=j.updated||null; normO(D.entries); BD=snap(j);
      if(!forceFile){try{var s=JSON.parse(localStorage.getItem(KEY)||'null');
        if(s&&s.entries&&s.updated===BASE){localStorage.removeItem(KEY)}
        else if(s&&s.entries){if(s.bd&&s.bd.entries){D.entries=s.entries;if(s.weekNotes)D.weekNotes=s.weekNotes;if(s.holidays)D.holidays=s.holidays;D.updated=s.updated;BD=s.bd;if(mergeIn(JSON.parse(roh)))planSave()}else if(s.base===BASE){var fb={};D.entries.forEach(function(x){fb[x.id]=x.bo});s.entries.forEach(function(x){if(x.bo===undefined)x.bo=fb[x.id]||null});D.entries=s.entries;if(s.weekNotes)D.weekNotes=s.weekNotes;if(s.holidays)D.holidays=s.holidays;D.updated=s.updated;planSave()}else{V.msg='Der Plan wurde zentral aktualisiert, lokale Änderungen wurden ersetzt.';localStorage.removeItem(KEY)}}}catch(e){}}
      V.m=clamp(today()).slice(0,7);if(V.m<MONTHS[0].k)V.m=MONTHS[0].k;
      V.day=clamp(today()); V.wk=mon(V.day);
      side(); render();
      fetch('data/social/plan_bilder.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(b){if(b&&b.bilder){PB=b.bilder;PBV=b.erstellt||'';feed()}
        /* Bilder, die bisher nur in diesem Browser lagen, einmal für alle hochladen */
        Object.keys(PI).forEach(function(id){if(byId(id))imgShare(id,true)})}).catch(function(){});
      fetch('data/feed_edeka_berlin.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(f){if(f&&f.posts){FD=f;feed()}}).catch(function(){});
      fetch('data/social/ergebnisse.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(x){if(x&&x.posts){ERG=x.posts;render()}}).catch(function(){});
      fetch('data/social/analyse.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(x){if(x&&x.normal){NORMAL=x.normal;render()}}).catch(function(){});
      fetch('data/artikelplanung.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(a){if(a&&a.weeks){ART=a.weeks;D.artQuelle=a.quelle;render()}}).catch(function(){});
    }).catch(function(){var r=$('rp');if(r)r.innerHTML='<p class="sub2">Redaktionsplan konnte nicht geladen werden (data/redaktionsplan.json).</p>'});
  }
  function init(){
    var st=document.createElement('style'); st.textContent=CSS; document.head.appendChild(st);
    var p=document.createElement('aside');p.id='rppanel';p.className='rp-panel';p.setAttribute('aria-live','polite');
    p.innerHTML='<button class="x" id="rpx" aria-label="Schließen">×</button><div id="rppc"></div>';document.body.appendChild(p);
    ['back','lg'].forEach(function(k){var d=$('rpfold-'+k);if(!d)return;if(V.acc['fold-'+k])d.open=true;
      d.addEventListener('toggle',function(){V.acc['fold-'+k]=d.open;try{localStorage.setItem(AKEY,JSON.stringify(V.acc))}catch(e){}})});
    var on=document.querySelector('.tab2.on'); dock(on?on.getAttribute('data-s'):'s0');
    var fe=$('rpfeed'), sp=fe&&fe.closest('.rp-split'), ti=sp&&sp.parentElement.querySelector('h3');
    if(sp&&ti){sp.classList.add('solo');fe.className='rp-lade';document.body.appendChild(fe);feedAuf(false);
      var kopf=document.createElement('div');kopf.className='rp-kopf';ti.parentElement.insertBefore(kopf,ti);kopf.appendChild(ti);
      var fb=document.createElement('button');fb.id='rpfeedb';fb.type='button';fb.setAttribute('aria-expanded','false');fb.setAttribute('aria-controls','rpfeed');
      fb.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/></svg>Instagram-Feed';kopf.appendChild(fb)}
    load(false);
    setInterval(planPull,30000); document.addEventListener('visibilitychange',planPull); window.addEventListener('focus',planPull);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
