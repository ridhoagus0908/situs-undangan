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
 if(i<3){img.loading='eager';if(!i)img.fetchPriority='high'}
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
 img.loading=i<3?'eager':'lazy';img.decoding='async';
 let k=0;
 img.onerror=()=>{
   if(++k<options.length){img.src=options[k];return}
   const label=document.createElement('span');label.className='v-preview-fallback';
   label.textContent='Lihat cover asli';screen.replaceChildren(label);
 };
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
#catalog .vw-profile .v-phone iframe{display:block;position:absolute;top:0;left:0;width:390px;height:800px;max-width:none;pointer-events:none;border:0;transform-origin:0 0}
#catalog .vw-profile .v-phone:focus-visible{outline:3px solid white}
@media(hover:hover) and (prefers-reduced-motion:no-preference){#catalog .vw-profile .v-phone:hover{transform:translateY(-2%)}}
`;
document.head.append(sheet);
const pages=new Map(),jobs=new WeakMap();
const scaleScreen=new ResizeObserver(entries=>{for(const e of entries){
 const f=e.target.querySelector('iframe');
 if(f)f.style.transform='scale('+e.contentRect.width/390+','+e.contentRect.height/800+')';
}});
function capture(t){
 const url=new URL(t.demo,location.href);
 if(!pages.has(url.href))pages.set(url.href,readCover(url,t).catch(err=>{pages.delete(url.href);throw err}));
 return pages.get(url.href);
}
async function readCover(url,t){
 const res=await fetch(url,{cache:'no-cache',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(9500)});
 if(!res.ok)throw Error('Demo tidak tersedia');
 const raw=await res.text(),tmp=document.createElement('template');
 tmp.innerHTML=raw;
 const cover=tmp.content.querySelector('#cover');
 if(!cover)throw Error('Cover tidak ditemukan');
 const css=Array.from(tmp.content.querySelectorAll('style'),x=>x.textContent).join('\n').replace(/url\([^)]*\)/gi,'none');
 const cfg=raw.split(/\b(?:const|let|var)\s+CFG\s*=\s*\{/).pop();
 const field=k=>cfg.match(new RegExp('(?:^|[,{\\s])'+k+'\\s*:\\s*["\']([^"\'\n]*)["\']'))?.[1]?.trim()||'';
 const strs=s=>Array.from((s||'').matchAll(/["']([^"']*)["']/g),m=>m[1]);
 const ed=!!cover.querySelector('.cover-photo');
 const names=ed?strs(cfg.match(/\bnama\s*:\s*\[([^\]]+)\]/)?.[1]):['wanita','pria'].map(k=>cfg.match(new RegExp(k+'\\s*:\\s*\\{[^}]*?panggil\\s*:\\s*["\']([^"\']+)'))?.[1]);
 if(!names[0]||!names[1])throw Error('Nama belum tersedia');
 const set=(q,v)=>{for(const el of cover.querySelectorAll(q))el.textContent=v};
 set('#guest','Tamu Undangan');set('#mono,#coverMono',names.map(x=>x[0]).join(' & '));
 set('[data-names],#cvNames',names.join(' & '));
 const cv=cover.querySelector('#cvNames');
 if(cv)cv.replaceChildren(names[0],document.createElement('br'),'& '+names[1]);
 const date=field('tanggal').slice(0,10);
 if(/^\d{4}-\d\d-\d\d$/.test(date))set('[data-date]',new Date(date+'T12:00:00Z').toLocaleDateString('id-ID',{weekday:'long',year:'numeric',month:'long',day:'numeric',timeZone:'UTC'}));
 const colors=strs(raw.match(/coverPalettes\s*=\s*\[([^\]]+)\]/)?.[1]);
 const palette=field('coverStyle').toLowerCase();
 if(colors.length)cover.dataset.palette=colors.find(c=>c===palette||(raw.includes('requestedPalette')&&palette.split(/[ -]/)[0]===c))||'champagne';
 const gallery=ed?[]:strs(cfg.match(/galeri\s*:\s*\[([^\]]+)\]/)?.[1]);
 let src='';
 for(const file of new Set([field('coverPhoto'),...gallery,field('bg'),new URL(t.cover,location.href).href])){
  if(!file)continue;
  const path=new URL(file,url);
  if(path.origin!==location.origin||!/[.](webp|png|jpe?g|avif)$/i.test(path.pathname))continue;
  const im=new Image();im.decoding='async';im.src=path.href;
  try{await im.decode();src=path.href;break}catch{}
 }
 if(!src)throw Error('Foto tidak ditemukan');
 const pos=field('coverPosition');
 cover.style.setProperty('--cover-pos',/^[\d% .a-z-]+$/i.test(pos)?pos:'center 35%');
 for(const prop of ['--cover-photo','--coverimg','--bgimg','--bg'])cover.style.setProperty(prop,'url("'+src+'")');
 cover.querySelectorAll('script,iframe,object,embed,link,meta,style,audio,video').forEach(el=>el.remove());
 const origin=location.origin;
 return '<!doctype html><html lang="id"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;; style-src &#39;unsafe-inline&#39;; img-src '+origin+' data:; base-uri &#39;none&#39;"><style>'+css+'\nhtml,body{margin:0;overflow:hidden}*,*:before,*:after{animation:none!important;transition:none!important}#cover{overflow:hidden!important}#cover h1,#cover #guest,#cover #coverMono,#cover .mono{font-family:Georgia,serif!important}#cover .mono{white-space:nowrap!important;font-size:16px!important;letter-spacing:0!important}#cover .kicker,#cover .eyebrow,#cover button{font-family:Arial,sans-serif}</style></head><body class="lock">'+cover.outerHTML+'</body></html>';
}
const visibleCover=new IntersectionObserver(entries=>{for(const e of entries){
 const s=e.target,job=jobs.get(s);
 if(!job||!s.isConnected)continue;
 if(!e.isIntersecting){job.active=false;scaleScreen.unobserve(s);s.querySelector('iframe')?.remove();continue}
 if(job.active)continue;
 job.active=true;
 capture(job.t).then(html=>{
  if(!job.active||!s.isConnected||s.querySelector('iframe'))return;
  const frame=document.createElement('iframe');frame.title='Cover '+job.t.name;frame.tabIndex=-1;
  frame.setAttribute('sandbox','');frame.setAttribute('aria-hidden','true');frame.srcdoc=html;
  s.replaceChildren(frame);scaleScreen.observe(s);
 }).catch(()=>{if(s.isConnected)mountPhone(s,job.t,job.i)});
}},{rootMargin:'420px 0px'});
function profile(s,t,i){
 if(!/^(luxury|editorial|royal editorial)( series)?$/i.test(t.cat))return mountPhone(s,t,i);
 s.closest('.v-art').classList.add('vw-profile');
 jobs.set(s,{t,i});visibleCover.observe(s);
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
 visibleCover.disconnect();scaleScreen.disconnect();
 $('catalog').innerHTML=filtered.map(t=>`<article class="theme"><div class="v-art" style="--v-bg:${t.bg};--v-fg:${t.fg}"><div class="v-art-title">${esc(t.name)}</div><span class="v-series">${esc(t.cat)}</span><img class="v-photo" alt="Foto tema ${esc(t.name)}" loading="lazy" decoding="async"><a class="v-phone" href="${esc(t.demo)}" target="_blank" rel="noopener" aria-label="Buka demo ${esc(t.name)}"><div class="v-screen"><span>Pratinjau cover</span></div></a><span class="v-preview-label">VOWELLE · COVER PREVIEW</span></div><div class="theme-info"><div class="eyebrow">${esc(t.design)} · ${esc(t.id)}</div><h3>${esc(t.name)}</h3><div class="v-category">${esc(t.cat)} Series</div>${themePriceMarkup(t)}<div class="actions"><a class="btn outline" href="${esc(t.demo)}" target="_blank" rel="noopener">Lihat Demo</a><button class="btn" type="button" onclick="studio(${themes.indexOf(t)})">Gunakan Tema</button></div></div></article>`).join('');
 $('catalog').querySelectorAll('.v-photo').forEach((img,i)=>mountArt(img,filtered[i],i));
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
  const r=await fetch('themes.json',{cache:'no-store'});
  if(!r.ok)throw Error('HTTP '+r.status);
  const rows=await r.json();if(!Array.isArray(rows))throw Error('Format katalog');
  saved=rows.filter(t=>t&&typeof t.name==='string'&&typeof t.category==='string'&&catalogPath(t.demo)&&/\.html$/i.test(t.demo)&&pic(t.image)).map(t=>({
   id:t.id,name:t.name,design:typeof t.design==='string'?t.design:t.name,
   cat:t.category,cover:t.image,imageFallbacks:Array.isArray(t.imageFallbacks)?t.imageFallbacks.filter(pic):[],
   preview:pic(t.preview)?t.preview:'',demo:t.demo,bg:color(t.bg,'#24221e'),fg:color(t.fg,'#f6e5c4')
  }));
  render();
  saved.forEach(resolveDemo);
 }catch(e){
  $('count').textContent='Katalog belum dapat dimuat. Periksa themes.json.';
  $('totalThemes').textContent='Koleksi Vowelle';
  $('catalog').textContent='Silakan muat ulang halaman.';console.error(e);
 }
}
loadCatalog();
})();
