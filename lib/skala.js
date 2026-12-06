/* Bilah skala yang bisa diatur. Skala dihitung pada lintang tengah peta dengan anggapan 96 dpi (perkiraan di layar).
   Bingkai peta cetak memakai piksel CSS (96 per inci), jadi rumus yang sama berlaku di kertas pada ukuran 100%. */
(function(){
'use strict';
const KUNCI='skala-peta',SKALA_PILIHAN=[1000,2500,5000,10000,25000,50000],BILAH=[50,100,250,500,1000,2000];
let pil={bilah:0,skala:0};
try{const p=JSON.parse(localStorage.getItem(KUNCI)||'{}');if(BILAH.includes(p.bilah))pil.bilah=p.bilah;if(p.skala>=100&&p.skala<=1e7)pil.skala=Math.round(p.skala);}catch(e){}
const simpan=()=>{try{localStorage.setItem(KUNCI,JSON.stringify(pil))}catch(e){}};
const css=`
.skl{position:relative;margin:0 0 6px 10px!important;font-size:11.5px;color:var(--ink)}
.skl .buka{display:flex;align-items:flex-end;gap:8px;border:0;background:var(--panel);color:inherit;border-radius:8px;box-shadow:var(--shadow);padding:4px 8px;font:inherit;cursor:pointer;text-align:left}
.skl .buka:focus-visible{outline:2px solid var(--hi);outline-offset:2px}
.skl .bl{display:block;border:2px solid currentColor;border-top:0;height:8px;box-sizing:border-box}
.skl .lb{display:block;font-weight:700;line-height:1.2;white-space:nowrap}
.skl .rs{font-variant-numeric:tabular-nums;color:var(--muted);white-space:nowrap;line-height:1.2}
.skl .ctk{display:none}
.skl .pnl{position:absolute;left:0;bottom:calc(100% + 6px);width:250px;background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:12px;box-shadow:var(--shadow);padding:10px 12px;z-index:5}
.skl .pnl[hidden]{display:none}
.leaflet-bottom.leaflet-left:has(.pnl:not([hidden])){z-index:1200}
.skl h5{margin:0 0 5px;font-size:11px;font-weight:800;color:var(--muted)}
.skl .gr{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px}
.skl .gr button,.skl .bb button{border:1px solid var(--line);background:var(--panel2);color:var(--ink);border-radius:8px;padding:4px 8px;font:inherit;font-weight:600;cursor:pointer}
.skl .gr button[aria-pressed=true]{background:var(--acc);color:var(--acc-ink);border-color:var(--acc)}
.skl .bb{display:flex;align-items:center;gap:6px;margin-bottom:8px}
.skl .bb input{width:92px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);padding:4px 7px;font:inherit}
.skl .pr{font-size:11px;color:var(--muted);line-height:1.4}
.skl .pr b{color:var(--acc)}
:root[data-theme="dark"] .skl .pr b{color:#6fe3d2}
@media screen and (max-width:760px){.skl .buka{padding:3px 6px;gap:6px}.skl .pnl{width:min(250px,calc(100vw - 24px))}}
@media print{.skl .pnl,.skl .rs{display:none!important}.skl .ctk{display:block;font-weight:700;white-space:nowrap}.skl .buka{box-shadow:none}}
`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');
const mpp=z=>40075016.686*Math.cos(map.getCenter().lat*Math.PI/180)/(256*2**z);
const PX=0.0254/96,angka=n=>fmt(Math.round(n)),teksJarak=m=>m>=1000?fmt(m/1000,m%1000?1:0)+' km':fmt(m)+' m';
const skalaKini=()=>mpp(map.getZoom())/PX,zoomUntuk=s=>Math.log2(40075016.686*Math.cos(map.getCenter().lat*Math.PI/180)/(256*s*PX));
/* Zoom pecahan tanpa mengubah langkah zoom yang biasa. */
const keZoom=z=>{const s=map.options.zoomSnap;map.options.zoomSnap=0;map.setZoom(z,{animate:false});map.options.zoomSnap=s;};
if(typeof SKALA!=='undefined')map.removeControl(SKALA);
let el,pesan='';
const C=L.control({position:'bottomleft'});
C.onAdd=()=>{el=L.DomUtil.create('div','leaflet-control-scale skl');
  el.innerHTML=`<div class="pnl" role="dialog" aria-label="Pengaturan skala" hidden><h5>Skala peta</h5><div class="gr s"><button type="button" data-s="0">Bebas</button>${SKALA_PILIHAN.map(s=>`<button type="button" data-s="${s}">1:${angka(s)}</button>`).join('')}</div><form class="bb"><label>1 : <input type="text" inputmode="numeric" aria-label="Skala bebas" placeholder="4.000"></label><button type="submit">Pakai</button></form><h5>Panjang bilah</h5><div class="gr b"><button type="button" data-b="0">Otomatis</button>${BILAH.map(b=>`<button type="button" data-b="${b}">${teksJarak(b)}</button>`).join('')}</div><div class="pr"></div></div><button type="button" class="buka" aria-expanded="false" title="Atur skala"><span><span class="lb"></span><span class="bl"></span></span><span class="rs"></span><span class="ctk"></span></button>`;
  L.DomEvent.disableClickPropagation(el);L.DomEvent.disableScrollPropagation(el);
  const pnl=el.querySelector('.pnl'),buka=el.querySelector('.buka');
  const tampil=b=>{pnl.hidden=!b;buka.setAttribute('aria-expanded',b);};
  buka.onclick=()=>{pesan='';gambar();tampil(pnl.hidden);};
  el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>pakaiSkala(+b.dataset.s));
  el.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{pil.bilah=+b.dataset.b;pesan='';simpan();gambar(true);});
  el.querySelector('form').onsubmit=e=>{e.preventDefault();const n=+el.querySelector('input').value.replace(/[^0-9]/g,'');if(n>=100&&n<=1e7)pakaiSkala(n);else{pesan='Isi angka 100 sampai 10.000.000.';gambar();}};
  document.addEventListener('pointerdown',e=>{if(!el.contains(e.target))tampil(false);});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!pnl.hidden){tampil(false);buka.focus();}});
  return el;};
C.addTo(map);
function pakaiSkala(s){
  pil.skala=s;pesan='';
  if(s){const z=zoomUntuk(s),a=map.getMinZoom(),b=map.getMaxZoom();
    if(z<a||z>b)pesan=`Skala 1:${angka(s)} di luar batas zoom peta, dipakai yang terdekat.`;keZoom(Math.min(b,Math.max(a,z)));}
  simpan();gambar();
}
function gambar(pilihBilah){
  if(!el)return;const m=mpp(map.getZoom()),batas=Math.max(60,map.getSize().x-(innerWidth<=760?170:220));let p=pil.bilah;
  if(p&&(p/m>batas||p/m<14)){if(pilihBilah){pesan=`Bilah ${teksJarak(p)} ${p/m>batas?'tidak muat':'terlalu pendek'} di zoom ini, dipakai Otomatis.`;}p=0;}
  if(!p){const mk=Math.min(140,batas)*m,d=10**Math.floor(Math.log10(mk));p=[5,2,1].map(k=>k*d).find(v=>v<=mk);}
  el.querySelector('.bl').style.width=(p/m).toFixed(1)+'px';el.querySelector('.lb').textContent=teksJarak(p);
  const s=skalaKini();el.querySelector('.rs').textContent='≈ 1:'+angka(s);el.querySelector('.ctk').textContent='Skala 1:'+angka(s);
  el.querySelectorAll('[data-s]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.s===pil.skala));
  el.querySelectorAll('[data-b]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.b===pil.bilah));
  const inp=el.querySelector('input');if(document.activeElement!==inp)inp.value=pil.skala?angka(pil.skala):'';
  el.querySelector('.pr').innerHTML=(pesan?`<b>${pesan}</b><br>`:'')+'Perkiraan di layar (96 dpi), pada lintang tengah peta. Skala pilihan juga dipakai saat mencetak bila semua titik muat.';
}
map.on('zoom zoomend moveend resize',()=>{if(!map._animatingZoom)gambar();});gambar();
/* HP: bilah skala tidak boleh menumpuk legenda, panah utara atau atribusi di sudut kanan bawah.
   Bila bertabrakan, bilah diangkat tepat di atas kontrol tersebut; bila tidak, kembali ke tempat semula. */
{const kiri=el.parentNode,kanan=map.getContainer().querySelector('.leaflet-bottom.leaflet-right');let jalan=0;
  const atur=()=>{cancelAnimationFrame(jalan);jalan=requestAnimationFrame(()=>{
    kiri.style.transform='';if(innerWidth>760||document.body.classList.contains('printing'))return;
    const s=el.getBoundingClientRect(),m=map.getContainer().getBoundingClientRect();
    const lain=[...(kanan?kanan.children:[]),...kiri.querySelectorAll('.leaflet-control-attribution')].filter(e=>e!==el&&e.offsetParent!==null).map(e=>e.getBoundingClientRect()).filter(r=>r.width&&r.height);
    const tabrak=lain.filter(r=>r.left<s.right+4&&r.right>s.left-4&&r.top<s.bottom&&r.bottom>s.top);
    if(!tabrak.length)return;const naik=s.bottom-Math.min(...tabrak.map(r=>r.top))+6;
    if(s.top-naik>m.top+8)kiri.style.transform=`translateY(${-naik}px)`;});};
  map.on('resize zoomend moveend',atur);addEventListener('resize',atur);
  if(window.ResizeObserver){const ro=new ResizeObserver(atur);if(kanan)ro.observe(kanan);ro.observe(el);}
  if(kanan)new MutationObserver(atur).observe(kanan,{subtree:true,attributes:true,attributeFilter:['class','style'],childList:true});
  setTimeout(atur,300);}
/* Dipanggil fitur.js sebelum mencetak, setelah peta diatur seukuran kertas. Mengembalikan peringatan bila skala pilihan tidak muat. */
window.bilahPilihan=()=>pil.bilah;
window.skalaCetak=bb=>{
  if(!pil.skala)return '';
  const z=zoomUntuk(pil.skala),a=map.project(bb.getNorthWest(),z),b=map.project(bb.getSouthEast(),z),u=map.getSize(),lw=u.x-40,lh=u.y-40;
  const [pw,ph]=window.ukuranPutar?window.ukuranPutar(b.x-a.x,b.y-a.y):[b.x-a.x,b.y-a.y];
  if(pw>lw||ph>lh||z<map.getMinZoom()){return `Skala 1:${angka(pil.skala)} tidak memuat semua titik di A4, jadi dipakai 1:${angka(skalaKini())}.`;}
  const tengah=a.add(b).divideBy(2),s=map.options.zoomSnap;map.options.zoomSnap=0;map.setView(map.unproject(tengah,z),z,{animate:false});map.options.zoomSnap=s;return '';
};
})();
