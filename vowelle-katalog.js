/* VOWELLE — catalogue upgrade. Classic script, after existing site script. */
(()=>{
'use strict';
// VOWELLE · terima berkas lokal dengan satu atau dua folder themes.
function catalogPath(p){
 if(typeof p!=='string'||/[?#\\]/.test(p)||/%(?:2f|5c)/i.test(p))return false;
 try{
  const parts=decodeURIComponent(p).split('/');
  if(parts.length===4 && parts[0]==='themes' && parts[1]==='themes')parts.shift();
  return parts.length===3 && parts[0]==='themes' &&
    parts.slice(1).every(s=>s.trim()===s && s!=='.' && s!=='..' && /^[\p{L}\p{M}\p{N}_. -]+$/u.test(s)) &&
    /\.(html|webp|png|jpe?g)$/i.test(parts[2]);
 }catch{return false;}
}
const pic=p=>catalogPath(p)&&/\.(webp|png|jpe?g)$/i.test(p);
const flip=p=>p.startsWith('themes/themes/')?p.slice(7):'themes/'+p;
function choices(list){
 return [...new Set(list.filter(pic).flatMap(p=>[p,flip(p)]))];
}
function mountArt(img,t,i){
 const options=choices([t.cover,...t.imageFallbacks,t.preview]);
 img.loading='eager';if(!i)img.fetchPriority='high'
 let k=0;
 img.onerror=()=>{if(++k<options.length)img.src=options[k];else img.hidden=true};
 img.src=options[0];
}
const css=`
#catalog .theme{border-radius:18px;overflow:hidden;background:#fffdf8;box-shadow:0 12px 35px #3c2d1710}
#catalog .v-art{position:relative;aspect-ratio:4/5;isolation:isolate;overflow:hidden;background:radial-gradient(ellipse at 10% 0%,#ffffff35,transparent 70%),var(--v-bg);color:var(--v-fg)}
#catalog .v-art:after{content:'';position:absolute;inset:14px;border:1px solid currentColor;opacity:.25;z-index:-1;pointer-events:none}
#catalog .v-photo{position:absolute;left:6%;top:13%;width:66%;height:75%;object-fit:cover;border-radius:46% 46% 3px 3px;box-shadow:0 15px 25px #0002;background:#ffffff15}
#catalog .v-art-title{position:absolute;left:6%;top:5%;max-width:62%;font-size:clamp(9px,1vw,12px);letter-spacing:.14em;text-transform:uppercase;font-weight:600;line-height:1.2}
#catalog .v-series{position:absolute;right:5%;top:5%;font-size:9px;letter-spacing:.12em;text-transform:uppercase;border:1px solid currentColor;border-radius:20px;padding:5px 9px;background:var(--v-bg)}
#catalog .v-phone{position:absolute;right:7%;top:29%;width:46%;aspect-ratio:390/780;transform:rotate(9deg);display:block;border:5px solid #242424;border-radius:clamp(13px,2vw,23px);background:#242424;box-shadow:8px 15px 25px #0005;overflow:hidden;z-index:2}
#catalog .v-screen{position:absolute;inset:0;border-radius:inherit;overflow:hidden;background:#f8f2e6}
#catalog .v-screen>img{width:100%;height:100%;display:block;object-fit:cover;object-position:top}
#catalog .v-screen>span.v-preview-fallback{position:absolute;inset:auto 5% 12%;height:auto;min-height:0;padding:8px 3px;border-radius:5px;background:#211d18d9;color:#fff;font-size:clamp(8px,1vw,11px);z-index:2;box-shadow:0 3px 12px #0003}
#catalog .v-phone:after{content:'';position:absolute;width:35%;height:3%;background:#242424;top:1.5%;left:32.5%;border-radius:20px;pointer-events:none;z-index:3}
#catalog .v-preview-label{position:absolute;right:5%;bottom:4%;font-size:9px;letter-spacing:.1em;text-transform:uppercase;max-width:70%;text-align:right}
#catalog .theme-info{padding:19px 20px 21px}#catalog .theme-info .eyebrow{font-size:10px;letter-spacing:.16em;line-height:1.5}#catalog .theme-info h3{font-size:clamp(25px,2.6vw,34px);line-height:1.06;margin:5px 0 8px}#catalog .v-category{font-size:12px;color:#756e63}#catalog .theme-info .actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:18px;padding-top:15px;border-top:1px solid var(--line)}#catalog .theme-info .btn{padding:12px 8px;border-radius:7px;font-size:11px;text-align:center;letter-spacing:0}#catalog .v-screen>span{display:grid;place-items:center;height:100%;color:#59432b;text-align:center;font-size:12px;padding:10px}
@media(max-width:800px){#catalog .theme-info{padding:15px}#catalog .v-series{font-size:8px;padding:4px 6px}#catalog .theme-info .btn{font-size:10px}}
@media(max-width:420px){#catalog .v-art-title{font-size:11px}#catalog .v-series{font-size:9px}#catalog .theme-info .btn{font-size:12px}}
`;
const style=document.createElement('style');style.textContent=css;document.head.append(style);
// Foto statis saja: tidak pernah memuat halaman undangan di dalam kartu.
function mountPhone(screen,t,i){
 const options=choices([t.preview,t.cover,...t.imageFallbacks]);
 const img=document.createElement('img');
 img.alt='Tampilan cover '+t.name;
 img.loading='eager';img.decoding='async';
 let k=0;
 img.onerror=()=>{
   if(++k<options.length){img.src=options[k];return}
   const label=document.createElement('span');label.className='v-preview-fallback';
   label.textContent='Lihat cover asli';screen.replaceChildren(label);
 };
 img.onload=()=>{if(t.cat==='Cinematic'&&options[k]===flip(t.preview)&&t.preview.split('/').at(-2)===t.demo.split('/').at(-2))resolveDemo(t)};
 screen.replaceChildren(img);img.src=options[0];
}
// Profil Royal Editorial dan Luxury. Hanya baca konfigurasi, gaya dan potongan cover.
const sheet=document.createElement('style');
sheet.textContent=`
#catalog .vw-profile .v-photo{inset:0;width:100%;height:100%;border-radius:0;box-shadow:none;z-index:-2}
#catalog .vw-profile:before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,#100d09b8,transparent 27%,#120d0710 65%,#100d0959),linear-gradient(90deg,transparent,#120e0b30);z-index:-1}
#catalog .vw-profile:after{border-color:#fff0ca;opacity:.58;inset:3.6%}
#catalog .vw-profile .v-art-title{top:6.4%;left:7%;color:#fff7df;max-width:61%;text-shadow:0 1px 6px #000;letter-spacing:.1em}
#catalog .vw-profile .v-series{right:6%;top:5.2%;background:#14100cb3;color:#fff4d6;border-color:#eed8a888}
#catalog .vw-profile .v-preview-label{display:none}
#catalog .vw-profile .v-phone{top:14%;right:9%;width:49%;aspect-ratio:390/800;transform:none;border:4px solid #171614;border-radius:12%/6%;outline:1px solid #e5cca2;box-shadow:0 14px 30px #100b0899,0 2px 4px #0006;transition:transform .35s}
#catalog .vw-profile .v-screen{border-radius:10%/5%;background:var(--v-bg)}
#catalog .vw-profile .v-phone:after{width:26%;left:37%;height:2.6%;top:1%;background:#141311}

#catalog .vw-profile .v-phone:focus-visible{outline:3px solid white}
@media(hover:hover) and (prefers-reduced-motion:no-preference){#catalog .vw-profile .v-phone:hover{transform:translateY(-2%)}}
`;
document.head.append(sheet);
const defaults={"Joglo Pawiwahan": ["q6.webp", "", "center 35%"], "Royal Palace": ["s1.webp", "palace", ""], "Botanical Élysée": ["s3.webp", "garden", ""], "Sakura Moonlight": ["s5.webp", "sakura", ""], "Royal Champagne": ["s1.webp", "royal", ""], "Midnight Elegance": ["s1.webp", "midnight", ""], "Eternal Romance": ["s4.webp", "eternal", ""], "Emerald Majesty": ["s2.webp", "emerald", ""], "Sapphire Royale": ["s6.webp", "sapphire", ""], "Pearl Blossom": ["s2.webp", "pearl", ""], "Ruby Opulence": ["s4.webp", "ruby", ""], "Champagne Éternelle": ["q6.webp", "", "center 35%"], "Crimson Amour": ["q6.webp", "", "center 35%"], "Midnight Serenade": ["q6.webp", "", "center 35%"], "Rosé Lumière": ["q6.webp", "", "center 35%"], "Batak Toba — Ulos Ragi": ["q6.webp", "", "center 35%"], "Emerald Marble": ["q6.webp", "", "center 35%"], "Japanese Zen": ["q6.webp", "", "center 35%"], "Moroccan Mosaic": ["q6.webp", "", "center 35%"], "Velvet Obsidian": ["q6.webp", "", "center 35%"]};
const jobs=new WeakMap(), pending=new Set(),checked=new Set();
let refreshTimer;
const scaleScreen=new ResizeObserver(entries=>{for(const e of entries){
 const inner=e.target.shadowRoot.querySelector('#cover');
 inner.style.transform='scale('+e.contentRect.width/390+','+e.contentRect.height/800+')';
}});
const editorial=`<div class="cover-photo" aria-hidden="true"></div>
  <div class="cover-copy">
    <svg class="cv-corner cv-tl" viewBox="0 0 72 72" fill="none" stroke="currentColor" stroke-width=".85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 68V3H68M9 57V9H57M15 15c12 1 22 9 26 20-12-2-20-8-26-20Zm0 0c1 12 9 22 20 26-2-12-8-20-20-26ZM14 30c-2 15 8 22 19 24-2-10-8-19-19-24Zm16-16c15-2 22 8 24 19-10-2-19-8-24-19Z"/><path d="M7 7l26 26M20 20l21 21"/><path d="m5 5 6 1-5 5Z" fill="currentColor"/></svg>
    <svg class="cv-corner cv-tr" viewBox="0 0 72 72" fill="none" stroke="currentColor" stroke-width=".85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 68V3H68M9 57V9H57M15 15c12 1 22 9 26 20-12-2-20-8-26-20Zm0 0c1 12 9 22 20 26-2-12-8-20-20-26ZM14 30c-2 15 8 22 19 24-2-10-8-19-19-24Zm16-16c15-2 22 8 24 19-10-2-19-8-24-19Z"/><path d="M7 7l26 26M20 20l21 21"/><path d="m5 5 6 1-5 5Z" fill="currentColor"/></svg>
    <svg class="cv-corner cv-bl" viewBox="0 0 72 72" fill="none" stroke="currentColor" stroke-width=".85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 68V3H68M9 57V9H57M15 15c12 1 22 9 26 20-12-2-20-8-26-20Zm0 0c1 12 9 22 20 26-2-12-8-20-20-26ZM14 30c-2 15 8 22 19 24-2-10-8-19-19-24Zm16-16c15-2 22 8 24 19-10-2-19-8-24-19Z"/><path d="M7 7l26 26M20 20l21 21"/><path d="m5 5 6 1-5 5Z" fill="currentColor"/></svg>
    <svg class="cv-corner cv-br" viewBox="0 0 72 72" fill="none" stroke="currentColor" stroke-width=".85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 68V3H68M9 57V9H57M15 15c12 1 22 9 26 20-12-2-20-8-26-20Zm0 0c1 12 9 22 20 26-2-12-8-20-20-26ZM14 30c-2 15 8 22 19 24-2-10-8-19-19-24Zm16-16c15-2 22 8 24 19-10-2-19-8-24-19Z"/><path d="M7 7l26 26M20 20l21 21"/><path d="m5 5 6 1-5 5Z" fill="currentColor"/></svg>
    <div class="cv-crest" aria-hidden="true"><span id="coverMono"></span></div>
    <p class="kicker">The Wedding of</p>
    <h1 data-names></h1>
    <div class="cv-rule" aria-hidden="true">✦</div>
    <p data-date></p>
    <p class="cv-guest">Kepada Yth. Bapak/Ibu/Saudara/i<strong id="guest"></strong></p>
    <span id="open" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>Buka Undangan</span><p class="cv-note">Ketuk untuk membuka undangan &amp; memutar musik.</p></div>`;
const luxury='<div class="card"><div class="eyebrow">THE WEDDING OF</div><div class="mono"></div><h1></h1><div class="guest">Kepada Yth. Bapak/Ibu/Saudara/i<b>Tamu Undangan</b></div><div class="cta">✦ BUKA UNDANGAN</div><div class="note">Ketuk tombol untuk membuka dan memutar musik</div></div>';
const common=`:host{pointer-events:none}*{box-sizing:border-box;margin:0;padding:0}#cover{width:390px;height:800px;position:absolute;left:0;top:0;transform-origin:top left;text-align:center;font:14px Arial,sans-serif;letter-spacing:normal;overflow:hidden!important}h1,b,#guest,#coverMono,.mono{font-family:Georgia,serif!important}#cover .cover-photo{position:relative;overflow:hidden}#cover .cover-photo:before,#cover .cover-photo:after{content:'';position:absolute;inset:0}#cover .cover-copy{display:flex;flex-direction:column;justify-content:center;align-items:center;position:relative}#cover #open{font:600 14px Arial,sans-serif}`;
const edCSS=common+`#cover{display:grid}#cover{
 --cv-base:#e9d4aa;--cv-light:#fff4dc;--cv-mid:#ead2a5;--cv-deep:#bb8a50;
 --cv-ink:#4b3020;--cv-muted:#745132;--cv-gold:#a47432;--cv-line:#b4894d;
 --cv-btn-dark:#65401e;--cv-btn-light:#b17c37;--cv-btn-text:#fff9e8;
 --cv-back:#d5b78a;
 grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:minmax(min-content,1fr);
 background:radial-gradient(ellipse at 95% 0,var(--cv-light),transparent 50%),linear-gradient(145deg,var(--cv-deep),var(--cv-back) 45%,var(--cv-base));
 overflow:auto;overscroll-behavior:contain;isolation:isolate;
}
#cover[data-palette="emerald"]{--cv-base:#1a4839;--cv-light:#315d4c;--cv-mid:#163f34;--cv-deep:#10271f;--cv-back:#1c4135;--cv-ink:#fff0ce;--cv-muted:#e4d7b8;--cv-gold:#e1c17a;--cv-line:#b99a60;--cv-btn-dark:#b58b42;--cv-btn-light:#f4d78f;--cv-btn-text:#302414}
#cover[data-palette="sapphire"]{--cv-base:#233b60;--cv-light:#435c83;--cv-mid:#1b3051;--cv-deep:#101d34;--cv-back:#213856;--cv-ink:#fff0ce;--cv-muted:#e1e6ee;--cv-gold:#e3c58a;--cv-line:#bea36c;--cv-btn-dark:#b58b42;--cv-btn-light:#f4d78f;--cv-btn-text:#302414}
#cover[data-palette="ruby"]{--cv-base:#6b2e3b;--cv-light:#8b4851;--cv-mid:#592332;--cv-deep:#35121e;--cv-back:#542435;--cv-ink:#ffedd1;--cv-muted:#f3d8d6;--cv-gold:#e6c18a;--cv-line:#c99a67;--cv-btn-dark:#b58b42;--cv-btn-light:#f4d78f;--cv-btn-text:#302414}
#cover[data-palette="midnight"]{--cv-base:#302522;--cv-light:#50403a;--cv-mid:#2e2523;--cv-deep:#161313;--cv-back:#302623;--cv-ink:#fff0cf;--cv-muted:#e7d8c1;--cv-gold:#e0bc75;--cv-line:#b7985f;--cv-btn-dark:#b58b42;--cv-btn-light:#f4d78f;--cv-btn-text:#302414}
#cover[data-palette="rose"]{--cv-base:#e7bac0;--cv-light:#fff1e9;--cv-mid:#ebc9cc;--cv-deep:#b97e89;--cv-back:#d6a6ac;--cv-ink:#583039;--cv-muted:#784b54;--cv-gold:#9e614c;--cv-line:#b58377;--cv-btn-dark:#78424b;--cv-btn-light:#a9656d;--cv-btn-text:#fff9ee}
#cover[data-palette="pearl"]{--cv-base:#e4d9d7;--cv-light:#fff9ee;--cv-mid:#ead9d4;--cv-deep:#c09a90;--cv-back:#d4b8af;--cv-ink:#573c37;--cv-muted:#77544e;--cv-gold:#9b6e53;--cv-line:#b88d79;--cv-btn-dark:#795144;--cv-btn-light:#a7745b;--cv-btn-text:#fff9ee}
#cover[data-palette="botanical"]{--cv-base:#d2d9bd;--cv-light:#fbf4d9;--cv-mid:#d8debd;--cv-deep:#8b9a6d;--cv-back:#bac5a4;--cv-ink:#35452e;--cv-muted:#526144;--cv-gold:#80703b;--cv-line:#91966b;--cv-btn-dark:#3e5135;--cv-btn-light:#687c4e;--cv-btn-text:#fff9e8}
#cover[data-palette="sakura"]{--cv-base:#dac5e5;--cv-light:#fff1f3;--cv-mid:#e4c9dc;--cv-deep:#a384b2;--cv-back:#c8abc9;--cv-ink:#48314f;--cv-muted:#6e4d75;--cv-gold:#94647f;--cv-line:#b58aab;--cv-btn-dark:#5a3a67;--cv-btn-light:#91638f;--cv-btn-text:#fff8f5}
#cover .cover-photo{min-height:0;background-image:var(--cover-photo,var(--bg));background-color:var(--cv-deep);background-position:center;background-size:cover;position:relative}
#cover .cover-photo:before{inset:18px;border:1px solid #fff5c880;background:none;z-index:1;pointer-events:none}
#cover .cover-photo:after{background:linear-gradient(90deg,transparent 50%,#1a100b36);pointer-events:none}
#cover .cover-copy{
 min-width:0;min-height:0;align-self:center;margin:clamp(16px,13.65px,56px);padding:clamp(28px,15.6px,64px) clamp(18px,11.7px,52px);
 color:var(--cv-ink);gap:clamp(9px,13.6px,19px);border-radius:26px;
 background:radial-gradient(ellipse at 0 0,var(--cv-deep),transparent 52%),radial-gradient(ellipse at 100% 100%,var(--cv-deep),transparent 55%),linear-gradient(155deg,var(--cv-light),var(--cv-mid) 64%,var(--cv-base));
 border:1px solid var(--cv-line);box-shadow:0 26px 70px #22170f35,inset 0 0 0 4px #ffffff20;backdrop-filter:none;-webkit-backdrop-filter:none;
 isolation:isolate;
}
#cover .cover-copy:before{inset:11px;border:1px solid var(--cv-line);border-radius:19px;opacity:.85;z-index:-1}
#cover .cover-copy:after{content:'';position:absolute;inset:17px;border:1px solid var(--cv-line);border-radius:14px;opacity:.32;z-index:-1;pointer-events:none}
#cover .cv-corner{position:absolute;width:clamp(34px,15.6px,68px);height:auto;color:var(--cv-gold);pointer-events:none;opacity:.9}
#cover .cv-tl{top:13px;left:13px}#cover .cv-tr{top:13px;right:13px;transform:scaleX(-1)}#cover .cv-bl{bottom:13px;left:13px;transform:scaleY(-1)}#cover .cv-br{bottom:13px;right:13px;transform:scale(-1)}
#cover .cv-crest{width:clamp(65px,30.419999999999998px,100px);aspect-ratio:1;display:grid;place-items:center;position:relative;color:var(--cv-gold);border:1px solid currentColor;border-radius:50%;box-shadow:0 0 0 4px #ffffff17,0 5px 20px #24150c15;flex-shrink:0}
#cover .cv-crest:before{content:'';position:absolute;inset:5px;border:1px solid currentColor;border-radius:50%;opacity:.65}
#cover .cv-crest:after{content:'';position:absolute;top:-5px;width:9px;height:9px;transform:rotate(45deg);background:var(--cv-light);border:1px solid currentColor}
#cover #coverMono{font:500 clamp(21px,8.969999999999999px,30px)/1 'Cormorant Garamond',Georgia,serif;color:var(--cv-ink);white-space:nowrap}
#cover .kicker{font-size:10px;letter-spacing:.34em;color:var(--cv-muted);font-weight:500;text-transform:uppercase}
#cover h1{font-size:clamp(46px,21.060000000000002px,96px);color:var(--cv-ink);letter-spacing:-.035em;line-height:.98;max-width:100%;overflow-wrap:anywhere;font-weight:600;text-wrap:balance}
#cover .cv-rule{display:flex;align-items:center;justify-content:center;gap:9px;color:var(--cv-gold);width:min(150px,60%);font-size:13px;line-height:1}
#cover .cv-rule:before,#cover .cv-rule:after{content:'';height:1px;flex:1;background:currentColor;opacity:.8}
#cover [data-date]{font-size:clamp(14px,5.85px,19px);color:var(--cv-muted);line-height:1.4}
#cover .cv-guest{font-size:13px;color:var(--cv-muted);line-height:1.35;max-width:100%;overflow-wrap:anywhere}
#cover #guest{display:block;color:var(--cv-ink);font-family:'Cormorant Garamond',Georgia,serif;font-size:clamp(23px,9.36px,34px);font-weight:600;line-height:1.1;margin-top:5px}
#cover #open{display:inline-flex;align-items:center;justify-content:center;gap:10px;color:var(--cv-btn-text);background:linear-gradient(120deg,var(--cv-btn-dark),var(--cv-btn-light) 52%,var(--cv-btn-dark));border:1px solid var(--cv-gold);border-radius:999px;box-shadow:0 10px 23px #21170d33,inset 0 1px 1px #ffffff50;min-height:46px;padding:12px 25px;font-size:14px;font-weight:500;flex-shrink:0}
#cover #open svg{width:18px;height:18px;flex:none}
#cover .cv-note{font-size:10px;color:var(--cv-muted);line-height:1.35;letter-spacing:.02em}

 #cover{grid-template-columns:minmax(0,1fr);grid-template-rows:clamp(175px,296.0px,390px) minmax(min-content,1fr);grid-template-rows:clamp(175px,296.0px,390px) minmax(min-content,1fr)}
 #cover .cover-photo{min-height:0}#cover .cover-photo:before{inset:10px 10px 25px}
 #cover .cover-copy{align-self:stretch;margin:-24px 12px 12px;padding:26px 18px;gap:clamp(8px,11.2px,14px);border-radius:21px;z-index:2}
 #cover .cover-copy:before{inset:9px;border-radius:15px}#cover .cover-copy:after{inset:14px;border-radius:12px}
 #cover .cv-corner{width:37px}#cover .cv-tl{top:10px;left:10px}#cover .cv-tr{top:10px;right:10px}#cover .cv-bl{bottom:10px;left:10px}#cover .cv-br{bottom:10px;right:10px}
 #cover .cv-crest{width:65px}#cover #coverMono{font-size:21px}#cover h1{font-size:clamp(41px,36.660000000000004px,64px)}#cover #guest{font-size:24px}#cover [data-date]{font-size:15px}

#cover .cover-copy{grid-column:1;grid-row:2}#cover .cover-photo{grid-column:1;grid-row:1}#cover .cv-corner{position:absolute}#cover #open{min-height:47px;padding:12px 24px}`;
const luxCSS=common+`#cover{display:flex;align-items:flex-end;justify-content:center;padding:18px 14px;color:#f6e4b4;background:linear-gradient(#130e0a0d,#130e0a20 29%,#130e0a80 66%,#130e0adc),var(--pic) var(--pos,center 35%)/cover no-repeat}
.card{width:100%;background:linear-gradient(160deg,#1d150dbd,#130e0ae6);border:1px solid #c9a24a60;border-radius:38px 38px 14px 14px;padding:22px 20px 19px;box-shadow:0 14px 45px #0006}
.eyebrow,.note{font-size:10px;letter-spacing:.22em;color:#e6cf94;margin-bottom:10px}.mono{display:grid;place-items:center;font-size:16px;width:54px;height:54px;margin:0 auto 10px;border:1px solid #c9a24a;outline:1px dashed #c9a24a99;outline-offset:4px;border-radius:50%}h1{font-size:34px;font-weight:400;line-height:1.02;white-space:pre-line;margin:4px 0 12px}.guest{font-size:12px;color:#e2d7c5;margin:4px 0 15px}b{display:block;margin-top:7px;font-size:20px;color:#fff4dd}.cta{margin:auto;background:#c9a24a;color:#21170e;line-height:44px;width:265px;letter-spacing:.14em;border-radius:5px;font-size:12px}.note{margin:9px 0 0;letter-spacing:normal;font-size:11px}`;
function localFile(t,f){
 if(!f)return '';
 try{const u=new URL(f,new URL(t.demo,location.href));return u.origin===location.origin&&/\.(webp|jpe?g|png|avif)$/i.test(u.pathname)?u.href:''}catch{return ''}
}
function draw(j,data){
 const {s,t,ed}=j,root=s.shadowRoot,c=root.querySelector('#cover');
 const [photo,palette,pos,names=['Bulan','Lee'],date='2027-06-20',gallery=[]]=data;
 c.dataset.palette=palette||'champagne';
 root.querySelector('h1').textContent=names.join(ed?' & ':'\n& ');
 root.querySelector(ed?'#coverMono':'.mono').textContent=names.map(n=>n[0]).join(' & ');
 if(ed){
  root.querySelector('#guest').textContent='Tamu Undangan';
  if(/^\d{4}-\d\d-\d\d$/.test(date)&&Number.isFinite(Date.parse(date)))root.querySelector('[data-date]').textContent=new Date(date+'T12:00:00Z').toLocaleDateString('id-ID',{weekday:'long',year:'numeric',month:'long',day:'numeric',timeZone:'UTC'});
 }
 if(pos&&/^[\d% .a-z-]+$/i.test(pos))c.style.setProperty('--pos',pos);
 const prop=ed?'--cover-photo':'--pic';
 if(j.photo===photo&&j.ok)return;
 const token=j.token={};j.photo=photo;
 const urls=[...new Set([photo,...gallery].map(x=>localFile(t,x)).filter(Boolean))];
 const show=url=>c.style.setProperty(prop,'url('+JSON.stringify(url)+')');
 const art=s.closest('.v-art').querySelector('.v-photo');
 if(!j.ok&&art.src)show(art.src);
 const next=()=>{
  if(!s.isConnected||token!==j.token)return;
  if(!urls.length){if(art.src)show(art.src);if(!j.check&&!j.ok&&!cached(t))sync(j);return}
  const im=new Image();im.decoding='async';
  im.onload=()=>{if(j.token===token&&s.isConnected){j.ok=true;show(im.src)}};
  im.onerror=next;im.src=urls.shift();
 };
 next();
}
function key(t){return 'vw:profile:2:'+new URL(t.demo,location.href).pathname}
function cached(t){try{return JSON.parse(localStorage.getItem(key(t)))}catch{return null}}
async function sync(j){
 const {t,s,ed}=j,k=key(t);
 if(!s.isConnected||checked.has(k))return;
 checked.add(k);
 try{
  const res=await fetch(t.demo,{priority:'low',redirect:'error',signal:AbortSignal.timeout(9000)});
  if(!res.ok)throw Error();
  const cfg=(await res.text()).split(/\b(?:const|let|var)\s+CFG\s*=\s*\{/)[1];
  if(!cfg)throw Error();
  const read=k=>cfg.match(new RegExp('(?:^|[,{\\s])'+k+'\\s*:\\s*["\']([^"\'\n]*)["\']'))?.[1]?.trim()||'';
  const list=k=>Array.from((cfg.match(new RegExp(k+'\\s*:\\s*\\[([^\\]]*)\\]'))?.[1]||'').matchAll(/["']([^"']*)["']/g),m=>m[1]);
  const names=ed?list('nama'):['wanita','pria'].map(k=>cfg.match(new RegExp(k+'\\s*:\\s*\\{[^}]*?panggil\\s*:\\s*["\']([^"\']+)'))?.[1]);
  if(!names[0]||!names[1])throw Error();
  const data=[read('coverPhoto')||(ed?read('bg'):list('galeri')[0])||read('bg'),read('coverStyle'),read('coverPosition'),names,read('tanggal').slice(0,10),ed?[]:list('galeri')];
  try{localStorage.setItem(k,JSON.stringify({data,at:Date.now()}))}catch{}
  if(s.isConnected)draw(j,data);
 }catch{checked.delete(k)}
}
async function refresh(){
 const batch=Array.from(pending).filter(j=>j.s.isConnected&&j.s.getBoundingClientRect().bottom>-240&&j.s.getBoundingClientRect().top<innerHeight+240);
 for(const j of batch){if(pending.has(j))await sync(j)}
}
const watch=new IntersectionObserver(entries=>{for(const entry of entries){
 const s=entry.target,j=jobs.get(s);
 if(!j||!s.isConnected)continue;
 if(!entry.isIntersecting){pending.delete(j);continue}
 if(!j.started){
  j.started=true;const {i,t,ed}=j;
  mountArt(s.closest('.v-art').querySelector('.v-photo'),t,i);
  if(!j.custom){mountPhone(s,t,i);watch.unobserve(s);continue}
  const root=s.attachShadow({mode:'open'});
  root.innerHTML='<style>'+(ed?edCSS:luxCSS)+'</style><div aria-hidden="true" id="cover">'+(ed?editorial:luxury)+'</div>';
  scaleScreen.observe(s);
  const recent=cached(t);
  draw(j,recent?.data||defaults[t.name]||['','','']);
  if(!defaults[t.name]&&!recent)sync(j);
  j.check=!recent||Date.now()-recent.at>3600000;
 }
 if(j.check)pending.add(j);
}clearTimeout(refreshTimer);refreshTimer=setTimeout(refresh,2200)},{rootMargin:'240px 0px'});
function profile(s,t,i){
 const custom=/^(luxury|editorial|royal editorial)( series)?$/i.test(t.cat);
 if(custom)s.closest('.v-art').classList.add('vw-profile');
 jobs.set(s,{s,t,i,custom,ed:/editorial/i.test(t.cat)});watch.observe(s);
}
let saved=null,activeCategory='Semua';
render=function(cat){
 if(!saved)return;
 themes=saved;
 if(cat)activeCategory=cat;
 cat=activeCategory;
 const filtered=themes.filter(t=>cat==='Semua'||t.cat===cat);
 $('count').textContent=filtered.length+' tema · '+cat;
 $('totalThemes').textContent=themes.length+' Tema Tersedia';
 $('filters').replaceChildren();
 for(const c of ['Semua',...new Set(themes.map(t=>t.cat))]){const b=document.createElement('button');b.textContent=c;b.className=c===cat?'active':'';b.setAttribute('aria-pressed',String(c===cat));b.onclick=()=>render(c);$('filters').append(b);}
 watch.disconnect();scaleScreen.disconnect();clearTimeout(refreshTimer);pending.clear();
 $('catalog').innerHTML=filtered.map(t=>`<article class="theme"><div class="v-art" style="--v-bg:${t.bg};--v-fg:${t.fg}"><div class="v-art-title">${esc(t.name)}</div><span class="v-series">${esc(t.cat)}</span><img class="v-photo" alt="Foto tema ${esc(t.name)}" loading="lazy" decoding="async"><a class="v-phone" href="${esc(t.demo)}" target="_blank" rel="noopener" aria-label="Buka demo ${esc(t.name)}"><div class="v-screen"><span>Pratinjau cover</span></div></a><span class="v-preview-label">VOWELLE · COVER PREVIEW</span></div><div class="theme-info"><div class="eyebrow">${esc(t.design)} · ${esc(t.id)}</div><h3>${esc(t.name)}</h3><div class="v-category">${esc(t.cat)} Series</div>${themePriceMarkup(t)}<div class="actions"><a class="btn outline" href="${esc(t.demo)}" target="_blank" rel="noopener" onclick="trackDemo(${themes.indexOf(t)})">Lihat Demo</a><button class="btn" type="button" onclick="studio(${themes.indexOf(t)})">Gunakan Tema</button></div></div></article>`).join('');

 $('catalog').querySelectorAll('.v-screen').forEach((s,i)=>profile(s,filtered[i],i));
 if(!filtered.length)$('catalog').textContent='Belum ada tema tersedia.';
};

// Periksa jalur demo sekali untuk setiap tema baru. Tidak mengunduh halaman undangan.
async function resolveDemo(t) {
 if(t.cat!=='Cinematic'||t.cover.split('/').at(-2)!==t.demo.split('/').at(-2))return;
 const start=t.demo,other=flip(start);
 try{
  const ok=async p=>{
   const res=await fetch(p,{method:'HEAD',cache:'no-cache'});
   return res.ok && !res.redirected;
  };
  if(await ok(start)||!(await ok(other)))return;
  t.demo=other;
  for(const key of ['cover','preview'])if(t[key]&&t[key].slice(0,t[key].lastIndexOf('/'))===start.slice(0,start.lastIndexOf('/')))t[key]=flip(t[key]);
  for(const link of $('catalog').querySelectorAll('a[href]'))if(link.getAttribute('href')===start)link.setAttribute('href',other);
 }catch{}
}
async function loadCatalog(){
 try{
  const r=await fetch('themes.json',{cache:'no-cache'});
  if(!r.ok)throw Error('HTTP '+r.status);
  const rows=await r.json();if(!Array.isArray(rows))throw Error('Format katalog');
  saved=rows.filter(t=>t&&typeof t.name==='string'&&typeof t.category==='string'&&catalogPath(t.demo)&&/\.html$/i.test(t.demo)&&pic(t.image)).map(t=>({
   id:t.id,name:t.name,design:typeof t.design==='string'?t.design:t.name,
   cat:t.category,cover:t.image,imageFallbacks:Array.isArray(t.imageFallbacks)?t.imageFallbacks.filter(pic):[],
   preview:pic(t.preview)?t.preview:'',demo:t.demo,bg:color(t.bg,'#24221e'),fg:color(t.fg,'#f6e5c4')
  }));
  render();

 }catch(e){
  $('count').textContent='Katalog belum dapat dimuat. Periksa themes.json.';
  $('totalThemes').textContent='Koleksi Vowelle';
  $('catalog').textContent='Silakan muat ulang halaman.';console.error(e);
 }
}
loadCatalog();
})();
