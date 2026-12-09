/* Layar pembuka: sekali per sesi, paling lama 6 detik. Dimuat paling awal supaya peta tidak sempat berkedip. */
(function(){
'use strict';
const KUNCI='pembuka-peta';let sudah=false;
try{sudah=!!sessionStorage.getItem(KUNCI);sessionStorage.setItem(KUNCI,'1');}catch(e){}
if(sudah)return;
const tenang=matchMedia('(prefers-reduced-motion: reduce)').matches;
window.pembukaAktif=true;
const css=`
#pmb{position:fixed;inset:0;z-index:5000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:24px;text-align:center;color:#fff;cursor:pointer;background:linear-gradient(160deg,#0d4b45,#0e6b63 55%,#17877b);transition:opacity .7s}
:root[data-theme="dark"] #pmb{background:linear-gradient(160deg,#06110f,#08201e 50%,#0e4741)}
#pmb.pergi{opacity:0;pointer-events:none}
#pmb .lg{display:flex;align-items:center;gap:18px;background:#fff;border-radius:18px;padding:14px 22px;box-shadow:0 8px 30px rgba(0,0,0,.25)}
#pmb .lg img{height:64px;width:auto;display:block}#pmb .lg img+img{border-left:1px solid #d9dfdd;padding-left:18px}
#pmb h1{margin:8px 0 0;font-size:clamp(22px,3.4vw,38px);line-height:1.2;font-weight:800;max-width:820px;text-wrap:balance}
#pmb .sj{font-size:clamp(13px,1.4vw,16px);opacity:.9}
#pmb .pbt{font-size:13.5px;line-height:1.6;opacity:.95}#pmb .pbt b{display:block;font-size:11.5px;font-weight:600;opacity:.8}
#pmb .mt{width:min(320px,80vw);margin-top:6px}#pmb .mt i{display:block;height:5px;border-radius:3px;background:rgba(255,255,255,.22);overflow:hidden}
#pmb .mt i::after{content:"";display:block;height:100%;width:var(--p,4%);background:#fff;border-radius:3px;transition:width .35s}
#pmb .mt span{display:block;margin-top:7px;font-size:12px;opacity:.85;min-height:17px}
#pmb button{position:absolute;right:18px;bottom:18px;border:1px solid rgba(255,255,255,.5);background:rgba(255,255,255,.14);color:#fff;border-radius:22px;padding:8px 18px;font:inherit;font-size:13.5px;font-weight:700;cursor:pointer}
#pmb button:focus-visible{outline:2px solid #bff7ec;outline-offset:2px}
@media (max-width:760px){#pmb .lg img{height:46px}#pmb .lg{padding:10px 16px;gap:13px}#pmb .lg img+img{padding-left:13px}}
@media (prefers-reduced-motion:reduce){#pmb{transition:none}#pmb .mt i::after{transition:none}}
@media print{#pmb{display:none!important}}
`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');
document.body.insertAdjacentHTML('afterbegin','<div id="pmb" role="dialog" aria-modal="true" aria-label="Pembuka"><div class="lg"><img src="logo/upi.svg" alt="Logo UPI"><img src="logo/xcel.webp" alt="Logo Tortuga Xcel Dynamics"></div><h1>Peta Penggunaan Lahan</h1><div class="sj">Kecamatan Barong Tongkok · Kabupaten Kutai Barat · Kalimantan Timur · 2026</div><div class="pbt"><b>Dibuat oleh</b>Yunan Aryagama, Farihin Alwi, Muhammad Fiqia Akbar</div><div class="mt"><i></i><span role="status">Memuat…</span></div><button type="button">Lewati</button></div>');
const box=document.getElementById('pmb'),bar=box.querySelector('.mt i'),tx=box.querySelector('.mt span'),t0=performance.now();
let selesai=false,dtmSiap=false,dtmDiikuti=false,jam=0;
box.querySelector('button').focus({preventScroll:true});
/* Variabel peta baru ada setelah skrip utama jalan, jadi diperiksa berkala. */
const punya=f=>{try{return f();}catch(e){return false;}};
const tugas=[
  ['peta',()=>!!map],['toponimi',()=>TOP.length>0],['digitasi',()=>Object.keys(stats).length>0],['batas segmen',()=>aoi.getLayers().length>0],
  ['DTM',()=>{if(!dtmDiikuti&&tifReady){dtmDiikuti=true;tifReady.then(()=>{dtmSiap=true;});}return dtmSiap;}]];
function cek(){
  if(selesai)return;const belum=tugas.filter(t=>!punya(t[1])).map(t=>t[0]),n=tugas.length-belum.length,t=performance.now()-t0;
  bar.style.setProperty('--p',Math.max(4,n/tugas.length*100)+'%');tx.textContent=belum.length?'Memuat '+belum[0]+'…':'Data siap';
  if((!belum.length&&t>3200)||t>6000){akhir(true);return;}
  jam=setTimeout(cek,100);
}
function akhir(terbang){
  if(selesai)return;selesai=true;clearTimeout(jam);removeEventListener('keydown',tombol,true);
  let batas=null;punya(()=>{aoi.eachLayer(l=>{if(l.getBounds)batas=l.getBounds();});});
  const siap=terbang&&!tenang&&batas&&batas.isValid();
  const beres=()=>{window.pembukaAktif=false;dispatchEvent(new Event('pembuka-selesai'));};
  if(siap){
    const mz=map.options.minZoom;map.setMinZoom(5);map.setView([-0.35,115.95],7,{animate:false});
    let sudahBeres=false;const tuntas=()=>{if(sudahBeres)return;sudahBeres=true;map.off('moveend',cekZoom);map.setMinZoom(mz);beres();};
    const cekZoom=()=>{if(map.getZoom()>=mz)tuntas();};
    setTimeout(()=>{map.flyToBounds(batas,{padding:[10,10],duration:2.6});map.on('moveend',cekZoom);setTimeout(()=>{if(!sudahBeres){map.stop();map.fitBounds(batas,{padding:[10,10],animate:false});tuntas();}},4500);},250);
  }
  box.classList.add('pergi');setTimeout(()=>box.remove(),tenang?0:750);
  if(!siap)setTimeout(beres,tenang?0:500);
}
function tombol(e){if(e.key==='Escape'||e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();akhir(false);}}
addEventListener('keydown',tombol,true);
box.addEventListener('click',()=>akhir(false));
jam=setTimeout(cek,100);
})();
