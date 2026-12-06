/* Menu klik kanan (desktop) atau ketuk-tahan (HP), dan zoom ke lapisan. */
(function(){
'use strict';
const gabung=g=>{const b=L.latLngBounds([]);g.eachLayer(l=>{if(l.getBounds)b.extend(l.getBounds());else if(l.getLatLng)b.extend(l.getLatLng());});return b;};
const LAP=[
  ['c-citra','Citra ortofoto',()=>gabung(L.layerGroup(daftarArea.map(a=>L.imageOverlay('',a.ortho))))],
  ['c-dtm','DTM',()=>gabung(L.layerGroup(daftarArea.map(a=>L.imageOverlay('',a.dtm))))],
  ['c-titik','Titik kontrol',()=>L.latLngBounds(Object.values(markers).map(m=>m.getLatLng()))],
  ['c-aoi','Batas area data',()=>aoi.getBounds()],
  ['c-sungai','Sungai',()=>sungai.getBounds()],
  ['c-jalan','Jalan',()=>jalan.getBounds()],
  ['c-bang','Bangunan',()=>bang.getBounds()]
].filter(l=>{try{return document.getElementById(l[0])&&l[2]().isValid();}catch(e){return false;}});
const css=`
#mnu{position:fixed;z-index:1600;display:none;width:250px;max-height:calc(100vh - 16px);overflow:auto;background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:12px;box-shadow:var(--shadow);padding:6px}
#mnu.on{display:block}
#mnu button{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:8px;width:100%;padding:7px 10px;border-radius:8px;font-size:13px;font-weight:600;cursor:pointer}
#mnu button:hover,#mnu button:focus-visible{background:var(--acc-soft);color:var(--acc)}
#mnu button:focus-visible{outline:2px solid var(--hi);outline-offset:-2px}
#mnu .pnh{margin-left:auto;transition:transform .15s}#mnu [aria-expanded=true] .pnh{transform:rotate(90deg)}
#mnu .sub{padding-left:12px}#mnu .sub[hidden]{display:none}#mnu .sub button{font-weight:500;padding:6px 10px}
#mnu hr{border:0;border-top:1px solid var(--line);margin:5px 4px}
#mnu .kt{padding:5px 10px 3px;font-size:11px;color:var(--muted);font-variant-numeric:tabular-nums}
#mnu small{margin-left:auto;font-weight:500;color:var(--muted)}
#mnu-l{position:fixed;inset:0;z-index:1590;display:none}
#mnu-l.on{display:block}
.zlap{display:inline-block;border:1px solid var(--line);background:var(--panel2);color:var(--muted);border-radius:8px;margin:6px 0 0 44px;padding:3px 8px;min-height:26px;font:inherit;font-size:11.5px;font-weight:600;cursor:pointer}
.zlap:hover{border-color:var(--acc);color:var(--acc)}
@media screen and (max-width:760px){#mnu{left:0!important;right:0;top:auto!important;bottom:0;width:auto;max-height:72vh;border-radius:16px 16px 0 0;padding:10px 10px 14px}#mnu button{padding:11px 12px;font-size:14px}#mnu .sub button{padding:9px 12px}#mnu-l.on{background:rgba(0,0,0,.35)}}
@media print{#mnu,#mnu-l,.zlap{display:none!important}}
`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');
document.body.insertAdjacentHTML('beforeend','<div id="mnu-l"></div><div id="mnu" role="menu" aria-label="Menu peta"></div>');
const M=document.getElementById('mnu'),LP=document.getElementById('mnu-l');let waktu=0,asal=null;
function tutup(){M.classList.remove('on');LP.classList.remove('on');clearTimeout(waktu);if(asal&&asal.focus&&document.activeElement&&M.contains(document.activeElement))asal.focus();}
LP.onclick=tutup;LP.oncontextmenu=e=>{e.preventDefault();tutup();};M.oncontextmenu=e=>e.preventDefault();
addEventListener('keydown',e=>{if(!M.classList.contains('on'))return;if(e.key==='Escape'){e.stopPropagation();tutup();}
  else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const b=[...M.querySelectorAll('button')].filter(x=>x.offsetParent);const i=b.indexOf(document.activeElement);b[(i+(e.key==='ArrowDown'?1:-1)+b.length)%b.length].focus();}},true);
map.on('movestart',()=>{if(!LP.classList.contains('on'))tutup();});
addEventListener('resize',tutup);
function tampil(X,Y){asal=document.activeElement;M.classList.add('on');LP.classList.add('on');
  if(innerWidth>760){const w=M.offsetWidth,h=M.offsetHeight;M.style.left=Math.max(8,Math.min(X,innerWidth-w-8))+'px';M.style.top=Math.max(8,Math.min(Y,innerHeight-h-8))+'px';}
  const b=M.querySelector('button');if(b)b.focus({preventScroll:true});}
function tata(X,Y){if(innerWidth>760){const h=M.offsetHeight;M.style.top=Math.max(8,Math.min(Y,innerHeight-h-8))+'px';}}
/* Zoom ke lapisan; lapisan yang tersembunyi dinyalakan. */
function zoomLapisan(id){const l=LAP.find(x=>x[0]===id),c=document.getElementById(id);let b=null;try{b=l[2]();}catch(e){}
  if(c&&!c.checked&&!c.disabled)c.click();
  if(b&&b.isValid()){if(innerWidth<=760&&typeof setMin==='function'){setMin(true);setTimeout(()=>map.fitBounds(b,{padding:[20,20]}),120);}else map.fitBounds(b,{padding:[20,20]});}}
async function salin(t){try{await navigator.clipboard.writeText(t);return true;}catch(e){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();let ok=false;try{ok=document.execCommand('copy');}catch(x){}a.remove();return ok;}}
function menuPeta(ll,X,Y){
  const [x,y]=toUTM(ll.lat,ll.lng),utm=KOOR.utm(x,y,1);
  M.innerHTML=`<div class="kt">UTM ${zonaUTM(ll)} ${utm}</div><button type="button" data-a="lap" aria-expanded="false">Zoom ke lapisan<span class="pnh">›</span></button><div class="sub" hidden>${LAP.map(l=>`<button type="button" data-l="${l[0]}">${l[1]}</button>`).join('')}</div><button type="button" data-a="seg">Zoom ke ${daftarArea.length>1?'semua area':'area data'}</button>${daftarArea.length>1?'<button type="button" data-a="ini">Zoom ke area terdekat</button>':''}<button type="button" data-a="pus">Pusatkan di sini</button><hr><button type="button" data-a="sal">Salin koordinat<small></small></button><button type="button" data-a="dtm">Tinggi DTM di sini<small>…</small></button><hr><button type="button" data-a="ukr">Ukur jarak dari sini</button><button type="button" data-a="t3">Buka 3D di sini</button>`;
  const q=a=>M.querySelector(`[data-a=${a}]`);
  q('lap').onclick=()=>{const s=M.querySelector('.sub');s.hidden=!s.hidden;q('lap').setAttribute('aria-expanded',!s.hidden);tata(X,Y);};
  M.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{tutup();zoomLapisan(b.dataset.l);});
  q('seg').onclick=()=>{tutup();keData();};
  if(q('ini'))q('ini').onclick=()=>{tutup();pilihArea(daftarArea.indexOf(areaDi(ll)),{padding:[20,20]});};
  q('pus').onclick=()=>{tutup();map.panTo(ll);};
  q('sal').onclick=async()=>{const ok=await salin(KOOR.ll(ll.lat,ll.lng));q('sal').querySelector('small').textContent=ok?'Disalin':'Gagal menyalin';waktu=setTimeout(tutup,1200);};
  let z=null;dtmAt(ll).then(v=>{z=v;const s=q('dtm')&&q('dtm').querySelector('small');if(s)s.textContent=v==null?'di luar DTM':fmt(v,1)+' m';}).catch(()=>{});
  q('dtm').onclick=()=>{if(z==null)return;tutup();L.popup().setLatLng(ll).setContent(`<div class="pop"><h3>Tinggi DTM ${fmt(z,1)} m</h3><table>${coordRows(ll,z)}</table></div>`).openOn(map);};
  q('ukr').onclick=()=>{tutup();const b=document.querySelector('.tools button[data-m=jarak]');if(!b)return;if(b.getAttribute('aria-pressed')!=='true')b.click();map.fire('click',{latlng:ll});};
  q('t3').onclick=()=>{tutup();if(window.buka3D)window.buka3D(ll);};
  tampil(X,Y);
}
map.on('contextmenu',e=>{if(e.originalEvent){e.originalEvent.preventDefault();e.originalEvent.stopPropagation();}const o=e.originalEvent||{},r=map.getContainer().getBoundingClientRect();menuPeta(e.latlng,o.clientX??r.left+e.containerPoint.x,o.clientY??r.top+e.containerPoint.y);});
/* Ketuk-tahan di layar sentuh (iOS tidak mengirim contextmenu). Klik setelah tahan diabaikan. */
(function(){const el=map.getContainer();let jam=0,x=0,y=0,tahan=0,jari=0;
  const batal=()=>{clearTimeout(jam);jam=0;};
  el.addEventListener('touchstart',e=>{jari=e.touches.length;batal();if(jari!==1||e.target.closest('.leaflet-control,.leaflet-popup,#mbox,#prof'))return;x=e.touches[0].clientX;y=e.touches[0].clientY;
    jam=setTimeout(()=>{jam=0;tahan=Date.now();if(M.classList.contains('on'))return;const r=el.getBoundingClientRect();menuPeta(map.containerPointToLatLng([x-r.left,y-r.top]),x,y);},550);},{passive:true});
  el.addEventListener('touchmove',e=>{const t=e.touches[0];if(jam&&(e.touches.length>1||Math.hypot(t.clientX-x,t.clientY-y)>10))batal();},{passive:true});
  ['touchend','touchcancel'].forEach(n=>el.addEventListener(n,e=>{batal();if(tahan&&Date.now()-tahan<3000&&e.cancelable)e.preventDefault();},{passive:false}));
  const telan=e=>{if(tahan&&Date.now()-tahan<1200){e.preventDefault();e.stopPropagation();}};
  el.addEventListener('click',telan,true);
  LP.addEventListener('click',e=>{if(tahan&&Date.now()-tahan<400)e.stopImmediatePropagation();},true);
  addEventListener('touchstart',()=>{if(tahan&&Date.now()-tahan>600)tahan=0;},{capture:true,passive:true});
})();
/* Kartu di tab Lapisan. */
LAP.forEach(([id,nama])=>{const c=document.getElementById(id),k=c&&c.closest('.lyr');if(!k)return;
  const b=document.createElement('button');b.type='button';b.className='zlap';b.textContent='⤢ Zoom ke lapisan';b.setAttribute('aria-label','Zoom ke lapisan '+nama);b.onclick=()=>zoomLapisan(id);k.insertAdjacentElement('afterend',b);
  (k.closest('.card')||k).addEventListener('contextmenu',e=>{const ky=e.target.closest('.lyr');if(ky&&ky!==k)return;e.preventDefault();e.stopPropagation();
    M.innerHTML=`<div class="kt">${nama}</div><button type="button" data-z>⤢ Zoom ke lapisan</button><button type="button" data-n>${c.checked?'Sembunyikan lapisan':'Tampilkan lapisan'}</button>`;
    M.querySelector('[data-z]').onclick=()=>{tutup();zoomLapisan(id);};M.querySelector('[data-n]').onclick=()=>{tutup();if(!c.disabled)c.click();};tampil(e.clientX,e.clientY);});});
})();
