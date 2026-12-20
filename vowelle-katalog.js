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
 $('catalog').innerHTML=filtered.map(t=>`<article class="theme"><div class="v-art" style="--v-bg:${t.bg};--v-fg:${t.fg}"><div class="v-art-title">${esc(t.name)}</div><span class="v-series">${esc(t.cat)}</span><img class="v-photo" alt="Foto tema ${esc(t.name)}" loading="lazy" decoding="async"><a class="v-phone" href="${esc(t.demo)}" target="_blank" rel="noopener" aria-label="Buka demo ${esc(t.name)}"><div class="v-screen"><span>Pratinjau cover</span></div></a><span class="v-preview-label">VOWELLE · COVER PREVIEW</span></div><div class="theme-info"><div class="eyebrow">${esc(t.design)} · ${esc(t.id)}</div><h3>${esc(t.name)}</h3><div class="v-category">${esc(t.cat)} Series</div>${themePriceMarkup(t)}<div class="actions"><a class="btn outline" href="${esc(t.demo)}" target="_blank" rel="noopener">Lihat Demo</a><button class="btn" type="button" onclick="studio(${themes.indexOf(t)})">Gunakan Tema</button></div></div></article>`).join('');
 $('catalog').querySelectorAll('.v-photo').forEach((img,i)=>mountArt(img,filtered[i],i));
 $('catalog').querySelectorAll('.v-screen').forEach((s,i)=>mountPhone(s,filtered[i],i));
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
