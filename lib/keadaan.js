/* Simpan dan pulihkan pekerjaan. Tidak aktif bila alamat memuat ?pembuka=lama.
   Pembuka v2 tampil di setiap pemuatan; keadaan kerja dipulihkan diam-diam di baliknya. */
(function(){
'use strict';
if(new URLSearchParams(location.search).get('pembuka')==='lama')return;
const KUNCI='keadaan-survei-v1-'+LOKASI,VERSI=1,LAPIS=['c-citra','c-dtm','c-titik','c-aoi','c-sungai','c-jalan','c-bang','c-jalur'],GESER=['o-citra','o-dtm'];
/* Tautan langsung (?area, ?dtm, ?popup) didahulukan dari keadaan tersimpan. */
const langsung=['area','dtm','popup'].some(k=>Q.get(k));
const $=s=>document.querySelector(s),id=s=>document.getElementById(s),angka=v=>typeof v==='number'&&isFinite(v);
const baca=()=>{try{const o=JSON.parse(localStorage.getItem(KUNCI));return o&&o.v===VERSI&&o.peta&&angka(o.peta.lat)&&angka(o.peta.lng)&&angka(o.peta.z)&&Math.abs(o.peta.lat)<=85?o:null;}catch(e){return null;}};
const lama=langsung?null:baca();let siap=false,awal=null,jam=0;
/* Tab yang tersembunyi selalu melaporkan gulir 0, jadi posisi terakhirnya dicatat dan dipasang lagi saat tab tampil. */
const gulir={},tampilTab=new WeakSet();
const pasangGulir=e=>{if(e.clientHeight)e.scrollTop=gulir[e.id]||0;};
document.querySelectorAll('.tab').forEach(e=>{e.addEventListener('scroll',()=>{if(e.clientHeight&&tampilTab.has(e))gulir[e.id]=e.scrollTop;},{passive:true});
  if(window.ResizeObserver)new ResizeObserver(()=>{if(!e.clientHeight){tampilTab.delete(e);return;}if(tampilTab.has(e))return;if(!e.scrollTop)pasangGulir(e);tampilTab.add(e);}).observe(e);});
function ambil(){
  const c=map.getCenter(),s={v:VERSI,waktu:Date.now(),peta:{lat:c.lat,lng:c.lng,z:map.getZoom()}};
  const bm=$('input[name=bm]:checked');s.dasar=bm&&bm.value;
  s.lapis=Object.fromEntries(LAPIS.filter(k=>id(k)).map(k=>[k,id(k).checked]));s.geser=Object.fromEntries(GESER.filter(k=>id(k)).map(k=>[k,+id(k).value]));
  s.area=typeof PILIH!=='undefined'&&PILIH?META.area.indexOf(PILIH):null;
  const t=$('nav button[aria-selected=true]');s.tab=t&&t.dataset.t;s.gulir={...gulir};
  s.kecil=side.classList.contains('min');const lg=id('mleg');s.legenda=lg?lg.classList.contains('min'):null;
  s.cari=id('q').value;s.mati=[...document.querySelectorAll('#chips .chip[aria-pressed=false]')].map(b=>b.dataset.k);
  const lb=$('#lbr.on .kp');s.popup=lb?lb.dataset.kode:Object.keys(markers).find(k=>markers[k].isPopupOpen())||null;
  if(window.keadaanUkur)s.ukur=window.keadaanUkur();if(window.keadaan3D)s.tiga=window.keadaan3D();
  if(window.keadaanArah)s.arah=window.keadaanArah();if(window.keadaanCetak)s.cetak=window.keadaanCetak();if(window.keadaanGrid)s.grid=window.keadaanGrid();
  return s;
}
function tulis(){if(!siap)return;clearTimeout(jam);jam=0;try{localStorage.setItem(KUNCI,JSON.stringify(ambil()));}catch(e){}}
const nanti=()=>{if(!siap)return;clearTimeout(jam);jam=setTimeout(tulis,500);};
const setel=(el,nyala)=>{if(el&&!el.disabled&&el.checked!==nyala)el.click();};
/* Pengaturan tanpa tampilan peta; tiap bagian berdiri sendiri supaya satu yang rusak tidak menghentikan lainnya. */
const coba=f=>{try{f();}catch(e){}};
function terap(s){
  coba(()=>{const r=id('bm-'+s.dasar);if(r&&!r.checked)r.click();});
  coba(()=>GESER.forEach(k=>{if(id(k)&&s.geser&&angka(s.geser[k])){id(k).value=s.geser[k];id(k).dispatchEvent(new Event('input'));}}));
  coba(()=>LAPIS.forEach(k=>{if(s.lapis&&typeof s.lapis[k]==='boolean')setel(id(k),s.lapis[k]);}));
  coba(()=>{if(META.area&&META.area[s.area]&&typeof pilihArea==='function')pilihArea(s.area,{animate:false});});
  coba(()=>document.querySelectorAll('#chips .chip').forEach(b=>{const mati=(s.mati||[]).includes(b.dataset.k);if((b.getAttribute('aria-pressed')==='false')!==mati)b.click();}));
  coba(()=>{if(id('q').value!==(s.cari||'')){id('q').value=String(s.cari||'');render();}});
  coba(()=>{const b=s.tab&&[...document.querySelectorAll('nav button')].find(x=>x.dataset.t===s.tab);if(b)b.click();});
  coba(()=>{if(typeof s.kecil==='boolean'&&innerWidth<=760)setMin(s.kecil);});
  coba(()=>{const lg=id('mleg');if(lg&&typeof s.legenda==='boolean'&&lg.classList.contains('min')!==s.legenda)lg.querySelector('.hd').click();});
  coba(()=>{if(window.pulihkanArah)window.pulihkanArah(s.arah||null);});
  coba(()=>{if(window.keadaanCetak&&s.cetak)window.keadaanCetak(s.cetak);if(window.keadaanGrid&&s.grid)window.keadaanGrid(s.grid);});
  document.querySelectorAll('.tab').forEach(e=>{gulir[e.id]=(s.gulir&&+s.gulir[e.id])||0;});
  setTimeout(()=>coba(()=>document.querySelectorAll('.tab').forEach(pasangGulir)),60);
}
function tampilan(s,terbang,selesai){
  /* Animasi zoom yang masih berjalan akan menimpa posisi ini saat selesai, jadi ditunggu. */
  if(map._animatingZoom){map.once('zoomend',()=>setTimeout(()=>tampilan(s,terbang,selesai),0));return;}
  const ll=[s.peta.lat,s.peta.lng],z=Math.min(map.getMaxZoom(),Math.max(map.getMinZoom(),s.peta.z)),snap=map.options.zoomSnap;map.options.zoomSnap=0;
  let sudah=false;const beres=()=>{if(sudah)return;sudah=true;map.options.zoomSnap=snap;if(selesai)selesai();};
  if(!terbang){map.setView(ll,z,{animate:false});beres();return;}
  map.setView(ll,Math.max(map.getMinZoom(),z-1.5),{animate:false});map.flyTo(ll,z,{duration:1.4});map.once('moveend',()=>{map.setView(ll,z,{animate:false});beres();});
  setTimeout(()=>{if(!sudah){map.stop();map.setView(ll,z,{animate:false});beres();}},2600);
}
/* Dipakai pembuka: posisi tersimpan dipasang di balik layar pembuka. */
window.keadaanPeta=lama?{pulihkan(terbang,selesai){tampilan(lama,terbang,selesai);}}:null;
const siapData=()=>true;
let sudahTerap=false;const t0=performance.now();
(function tunggu(){if(!siapData()&&performance.now()-t0<7000){setTimeout(tunggu,80);return;}
  coba(()=>{awal=ambil();});if(lama)terap(lama);sudahTerap=true;window.keadaanSiap=true;dispatchEvent(new Event('keadaan-terap'));})();
function bukaKembali(){
  const s=lama;
  if(s){coba(()=>tampilan(s,false));coba(()=>{if(window.pulihkanUkur&&s.ukur&&s.ukur.pts&&s.ukur.pts.length)window.pulihkanUkur(s.ukur);
      /* Profil di HP menutup panel; panel dikembalikan seperti saat ditinggal. */
      if(innerWidth<=760&&typeof s.kecil==='boolean')setMin(s.kecil);});
    coba(()=>{const m=s.popup&&markers[s.popup];if(m&&map.hasLayer(topoLayer)&&!(s.ukur&&s.ukur.mode)){m.openPopup();
      if(innerWidth>760)setTimeout(()=>tampilan(s,false),400);}});
    coba(()=>{if(s.tiga&&s.tiga.buka&&window.pulihkan3D)window.pulihkan3D(s.tiga);});roti();}
  setTimeout(()=>{siap=true;pasang();},900);
}
const mulai=()=>{if(sudahTerap)bukaKembali();else addEventListener('keadaan-terap',bukaKembali,{once:true});};
if(window.pembukaAktif)addEventListener('pembuka-selesai',mulai,{once:true});else setTimeout(mulai,0);
function pasang(){
  map.on('moveend zoomend popupopen popupclose overlayadd layeradd layerremove',nanti);
  ['click','input','change','pointerup','keyup','wheel','touchend'].forEach(n=>document.addEventListener(n,nanti,{capture:true,passive:true}));
  document.querySelectorAll('.tab').forEach(e=>e.addEventListener('scroll',nanti,{passive:true}));
}
addEventListener('beforeunload',tulis);addEventListener('pagehide',tulis);document.addEventListener('visibilitychange',()=>{if(document.hidden)tulis();});
function baru(){
  try{localStorage.removeItem(KUNCI);}catch(e){}
  const s=siap;siap=false;clearTimeout(jam);
  coba(()=>{const t=$('#t3.on .tutup');if(t)t.click();});coba(()=>{if(window.pulihkanUkur)window.pulihkanUkur(null);});coba(()=>map.closePopup());coba(()=>{const t=$('#lbr.on .tt');if(t)t.click();});
  coba(()=>{['[data-s="0"]','[data-b="0"]'].forEach(q=>{const b=$('.skl '+q);if(b)b.click();});});coba(()=>{['[data-x="2"]','[data-p="citra"]'].forEach(q=>{const b=$('#t3 '+q);if(b)b.click();});});
  if(awal)terap({...awal,popup:null,gulir:{},mati:[],cari:'',periksa:null,arah:null,cetak:'ikut',grid:'tepi'});
  coba(()=>keData());
  if(s)setTimeout(()=>{siap=true;},1200);
}
const css=`
/* Pemberitahuan kecil di atas peta (tidak menutup daftar lapisan), hilang sendiri setelah 4 detik. */
#pulih{position:fixed;left:50%;top:12px;z-index:2600;transform:translate(-50%,-30px);opacity:0;visibility:hidden;display:flex;align-items:center;gap:12px;background:var(--ink);color:var(--panel);border-radius:24px;padding:8px 10px 8px 18px;font-size:12.5px;font-weight:600;box-shadow:var(--shadow);transition:transform .35s cubic-bezier(.22,1,.36,1),opacity .3s,visibility 0s .35s;max-width:calc(100vw - 24px);width:max-content}
@media(min-width:761px){#pulih{left:calc(50% + 190px)}}
@media(min-width:761px) and (max-width:1100px){#pulih{top:58px;max-width:calc(100vw - 500px)}}
@media(max-width:760px){#pulih{top:58px;max-width:calc(100vw - 128px);font-size:12px;padding:6px 8px 6px 14px;gap:8px}#pulih button{padding:4px 10px}}
#pulih.on{transform:translate(-50%,0);opacity:1;visibility:visible;transition:transform .35s cubic-bezier(.22,1,.36,1),opacity .3s}
#pulih button{border:1px solid currentColor;background:none;color:inherit;border-radius:18px;padding:5px 13px;font:inherit;cursor:pointer;white-space:nowrap}
#pulih button:focus-visible{outline:2px solid var(--hi);outline-offset:2px}
#btn-ulang{border:1px solid var(--line);background:var(--panel2);color:var(--ink);border-radius:9px;padding:7px 13px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;margin:0 0 12px;width:100%}
@media (prefers-reduced-motion:reduce){#pulih,#pulih.on{transition:none}}
@media print{#pulih{display:none!important}}`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');
document.body.insertAdjacentHTML('beforeend','<div id="pulih" role="status"><span>Pekerjaan sebelumnya dipulihkan</span><button type="button">Mulai baru</button></div>');
const R=id('pulih');let tR=0;
function roti(){R.classList.add('on');clearTimeout(tR);tR=setTimeout(()=>R.classList.remove('on'),4000);}
/* Tetap tampil selama disentuh kursor atau fokus papan ketik. */
R.addEventListener('mouseenter',()=>clearTimeout(tR));R.addEventListener('focusin',()=>clearTimeout(tR));
R.addEventListener('mouseleave',()=>{if(R.classList.contains('on'))tR=setTimeout(()=>R.classList.remove('on'),2000);});
R.querySelector('button').onclick=()=>{R.classList.remove('on');baru();};
const tt=id('t-tentang');if(tt){const a=id('btn-pnd'),h='<button type="button" id="btn-ulang">Atur ulang tampilan</button>';if(a)a.insertAdjacentHTML('afterend',h);else tt.insertAdjacentHTML('afterbegin',h);id('btn-ulang').onclick=baru;}
})();
