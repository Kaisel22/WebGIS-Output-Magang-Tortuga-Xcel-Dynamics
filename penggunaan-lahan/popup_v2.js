/* Popup titik toponimi. ?popup=lama memakai popup lama.
   Desktop: kartu popup. HP (lebar 760 px ke bawah): lembar dari bawah yang bisa diseret. */
(function(){
'use strict';
if(new URLSearchParams(location.search).get('popup')==='lama')return;
const ic=d=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const IK={tinggi:ic('<path d="M2 19l6-9 4 5 3-4 7 8z"/>'),utm:ic('<path d="M4 4h16v16H4zM4 12h16M12 4v16"/>'),ll:ic('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'),desa:ic('<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'),kode:ic('<path d="M4 9h16M4 15h16M10 4L8 20M16 4l-2 16"/>'),tgl:ic('<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>'),
  zoom:ic('<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5M11 8.5v5M8.5 11h5"/>'),salin:ic('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h9"/>'),tiga:ic('<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>'),prof:ic('<path d="M3 20h18M4 16l5-6 4 4 3-4 4 5"/>'),kiri:ic('<path d="M15 5l-7 7 7 7"/>'),kanan:ic('<path d="M9 5l7 7-7 7"/>'),ok:ic('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),cek:ic('<path d="M12 4l9 16H3zM12 10v4M12 17v.5"/>')};
const css=`
.leaflet-popup.pv .leaflet-popup-content-wrapper{padding:0;overflow:hidden;border-radius:18px;box-shadow:0 1px 2px rgba(0,0,0,.12),0 8px 20px rgba(0,0,0,.16),0 24px 60px rgba(0,0,0,.22)}
.leaflet-popup.pv .leaflet-popup-content{margin:0;width:320px!important}
.leaflet-popup.pv a.leaflet-popup-close-button{width:30px;height:30px;line-height:28px;right:8px;top:8px;border-radius:50%;background:rgba(0,0,0,.66);color:#fff;font-size:18px;z-index:2}
.leaflet-popup.pv .kp{animation:pvm .32s cubic-bezier(.2,.8,.2,1)}
@keyframes pvm{from{opacity:0;transform:translateY(10px) scale(.98)}to{opacity:1;transform:none}}
.kp{color:var(--ink);font-size:13px;line-height:1.4}
.kp .ft{position:relative;display:block;width:100%;aspect-ratio:4/3;background:var(--line);padding:0;border:0;cursor:zoom-in;overflow:hidden}
.kp .ft img{width:100%;height:100%;object-fit:cover;display:block}
.kp .ft:focus-visible{outline:2px solid var(--hi);outline-offset:-3px}
.kp .bd1{position:absolute;left:10px;bottom:10px;display:flex;align-items:center;gap:6px;border-radius:20px;padding:3px 11px 3px 4px;color:#fff;font-size:12px;font-weight:700;box-shadow:0 2px 8px rgba(0,0,0,.35)}
.kp .bd1{background-image:linear-gradient(rgba(0,0,0,.24),rgba(0,0,0,.24))}.kp .bd1 .badge{width:20px;height:20px;background:rgba(255,255,255,.25)!important}.kp .bd1 .badge svg{width:12px;height:12px}
.kp .nt{position:absolute;left:10px;top:10px;border-radius:20px;padding:2px 10px;background:rgba(0,0,0,.55);color:#fff;font-size:11.5px;font-weight:700;font-variant-numeric:tabular-nums}
.kp .is{padding:10px 15px 10px}
.kp h3{margin:0;font-size:20px;font-weight:800;letter-spacing:-.015em;line-height:1.18;text-wrap:balance}
.kp .gs{color:var(--muted);margin-top:2px}
.kp .sts{display:flex;gap:8px;align-items:flex-start;margin:10px 0 4px;border-radius:11px;padding:7px 10px;font-size:12.5px;line-height:1.4}
.kp .sts .i{width:17px;height:17px;flex:none;margin-top:1px}
.kp .sts b{font-weight:800}.kp .sts em{font-style:normal;font-weight:700}
.kp .sts button{all:unset;cursor:pointer;text-decoration:underline;font-weight:700}.kp .sts button:focus-visible{outline:2px solid var(--hi)}
.kp .s0{background:#e2f4e6;color:#14602c}.kp .s1{background:#fde7e1;color:#9a2a0c}.kp .s2{background:#fff3cf;color:#765200}.kp .s3{background:var(--panel2);color:var(--muted)}
:root[data-theme="dark"] .kp .s0{background:#12351f;color:#8fe0a8}:root[data-theme="dark"] .kp .s1{background:#42190f;color:#ffb39c}:root[data-theme="dark"] .kp .s2{background:#3a2d07;color:#ffd970}
.kp .atr{width:100%;border-collapse:collapse;margin-top:10px;font-size:12.5px}
.kp .atr caption{text-align:left;font-weight:800;padding:0 0 4px}
.kp .atr th{width:106px;text-align:left;font-weight:400;color:var(--muted);vertical-align:top;padding:4px 8px 4px 0;border-top:1px solid var(--line)}
.kp .atr td{font-weight:600;vertical-align:top;padding:4px 0;border-top:1px solid var(--line);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.kp .ak{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:10px}
.kp .ak button,.kp .nv button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;border:1px solid var(--line);background:var(--panel2);color:var(--ink);border-radius:11px;padding:7px 2px;font:inherit;font-size:10.5px;font-weight:700;line-height:1.2;cursor:pointer}
.kp .ak .i{width:18px;height:18px;color:var(--acc)}
.kp .ak button:hover,.kp .nv button:hover{border-color:var(--acc)}
.kp .ak button:focus-visible,.kp .nv button:focus-visible{outline:2px solid var(--hi);outline-offset:1px}
.kp .nv{display:flex;align-items:center;justify-content:space-between;margin-top:9px;color:var(--muted);font-size:12px;font-variant-numeric:tabular-nums}
.kp .nv button{width:38px;height:32px;padding:0;border-radius:16px}.kp .nv .i{width:17px;height:17px}
#lbr{position:fixed;left:0;right:0;bottom:0;z-index:1700;height:86vh;background:var(--panel);color:var(--ink);border-radius:20px 20px 0 0;box-shadow:0 -2px 8px rgba(0,0,0,.14),0 -14px 44px rgba(0,0,0,.28);transform:translateY(105%);visibility:hidden;transition:transform .34s cubic-bezier(.2,.8,.2,1),visibility 0s .34s;display:flex;flex-direction:column}
#lbr.on{visibility:visible;transition:transform .34s cubic-bezier(.2,.8,.2,1)}
#lbr.seret{transition:none}
#lbr .pg{flex:none;height:30px;display:grid;place-items:center;touch-action:none;cursor:grab;position:relative}
#lbr .pg::before{content:"";width:44px;height:5px;border-radius:3px;background:var(--line);filter:brightness(.85)}
#lbr .tt{position:absolute;right:8px;top:2px;width:34px;height:34px;border:0;border-radius:50%;background:none;color:var(--muted);font-size:22px;line-height:1;cursor:pointer}
#lbr .rol{overflow:auto;overscroll-behavior:contain;flex:1;min-height:0;padding-bottom:20px}
#lbr .kp .ft{aspect-ratio:16/10;width:calc(100% - 24px);margin:0 12px;border-radius:14px}
#lbr.stg .rol{overflow:hidden}
#lbr.stg .kp{display:grid;grid-template-columns:132px 1fr;grid-template-rows:auto 1fr}
#lbr.stg .kp .ft{width:120px;height:120px;aspect-ratio:auto;margin:0 0 0 12px}
#lbr.stg .kp .bd1 span+span{display:none}#lbr.stg .kp .bd1{padding:3px;left:6px;bottom:6px}#lbr.stg .kp .nt{left:6px;top:6px;padding:1px 7px;font-size:10.5px}
#lbr.stg .kp .is{display:contents}
#lbr.stg .kp .jd{padding:2px 46px 0 12px}
#lbr.stg .kp h3{font-size:18px}
#lbr.stg .kp .sisa{grid-column:1/-1;padding:4px 15px 0}
#lbr .kp .sisa .ak{order:-1}
@media (prefers-reduced-motion:reduce){#lbr,#lbr.on{transition:none}.leaflet-popup.pv .kp{animation:none}}
@media print{#lbr{display:none!important}}
`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');
document.body.insertAdjacentHTML('beforeend','<section id="lbr" role="dialog" aria-label="Titik toponimi"><div class="pg" role="button" tabindex="0" aria-label="Seret untuk membesarkan atau mengecilkan"><button type="button" class="tt" aria-label="Tutup"><svg viewBox="0 0 24 24" aria-hidden="true" style="display:block;width:.8em;height:.8em;margin:auto;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="rol"></div></section>');
const S=document.getElementById('lbr'),rol=S.querySelector('.rol'),pg=S.querySelector('.pg');
const hp=()=>innerWidth<=760,data=k=>TOP.find(f=>String(f.properties.kode)===String(k));
const daftar=k=>{const l=shown();return l.some(f=>String(f.properties.kode)===String(k))?l:TOP;};
/* Tab Periksa sudah dihapus: tidak ada status pemeriksaan di kartu titik. */
function status(){return '';}
/* Semua kolom titik; kolom tak dikenal tetap tampil, kolom kosong disembunyikan. */
function rinci(p,lat,lon,T){
  const ko=window.konfirmasiNama?konfirmasiNama(p.kode):'',pakai=new Set(['x_utm','y_utm','tanggal','bujur_survei','lintang_survei','tinggi_dtm','nama_survei']),
  r=[['Kode titik','kode'],['Nama rupabumi','nama'],['Unsur','unsur'],['Elemen generik','generik'],['Elemen spesifik','spesifik'],['Kelompok','kelompok'],['Desa/kelurahan','desa'],['Kecamatan','kecamatan'],['Kabupaten','kabupaten'],['Provinsi','provinsi'],['Kode wilayah','id_wilayah']].map(([a,k])=>{pakai.add(k);return [a,esc(p[k]||'')];});
  r.push(['Lintang, bujur',`<span class="koor">${KOOR.ll(lat,lon)}<br><span class="dms">${KOOR.dms(lat,lon)}</span><br><a href="${KOOR.gmaps(lat,lon)}" target="_blank" rel="noopener">Buka di Google Maps</a></span>`],['UTM zona 50S',`<span class="koor">${p.x_utm.toFixed(2)} mE<br>${p.y_utm.toFixed(2)} mN</span>`],['Tinggi DTM',p.tinggi_dtm==null?'di luar cakupan DTM':fmt(p.tinggi_dtm,1)+' m']);
  if(p.lintang_survei!=null)r.push(['Koordinat catatan survei',`${p.lintang_survei.toFixed(6)}, ${p.bujur_survei.toFixed(6)}`]);
  r.push(['Tanggal survei',esc(T)]);
  [['Sumber data','sumber'],['Nama pada data survei','nama_survei'],['Berkas foto asal','foto_asal'],['Keterangan','keterangan']].forEach(([a,k])=>{pakai.add(k);r.push([a,esc(String(p[k]||'').replace(/ sebelum r\d\w*/g,' sebelumnya'))]);});
  Object.keys(p).forEach(k=>{if(!pakai.has(k)&&k!=='foto')r.push([esc(k.replace(/_/g,' ').replace(/^./,c=>c.toUpperCase())),esc(p[k]==null?'':p[k])]);});
  return r.filter(x=>x[1]!=='');
}
function kartu(p,lat,lon){
  const L0=daftar(p.kode),i=L0.findIndex(f=>String(f.properties.kode)===String(p.kode));
  const tgl=String(p.tanggal||'').slice(0,10),T=tgl?new Date(tgl+'T00:00:00').toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}):'';
  return `<div class="kp" data-kode="${esc(p.kode)}"><button type="button" class="ft" data-pv="foto" data-big="foto/${esc(p.foto)}" data-cap="${esc(p.nama)}" aria-label="Perbesar foto ${esc(p.nama)}"><img decoding="async" width="1280" height="960" src="foto/${esc(p.foto)}" alt="Foto ${esc(p.nama)}"><span class="nt">No. ${esc(p.kode)}</span><span class="bd1" style="background-color:${KCOL[p.kelompok]||'#555'}">${badge(p.kelompok)}<span>${esc(p.unsur)}</span></span></button>
  <div class="is"><div class="jd"><h3>${esc(p.nama)}</h3><div class="gs">${esc(p.generik)} · ${esc(p.spesifik)}</div></div><div class="sisa">${status(p)}
  <div class="ak"><button type="button" data-pv="zoom">${IK.zoom}Zoom ke titik</button><button type="button" data-pv="salin">${IK.salin}<span>Salin koordinat</span></button><button type="button" data-pv="tiga">${IK.tiga}Buka 3D di sini</button><button type="button" data-pv="profil">${IK.prof}Profil dari sini</button></div>
  <table class="atr"><caption>Informasi lengkap</caption><tbody>${rinci(p,lat,lon,T).map(([a,v])=>`<tr><th scope="row">${a}</th><td>${v}</td></tr>`).join('')}</tbody></table>
  <div class="nv"><button type="button" data-pv="sblm" aria-label="Titik sebelumnya">${IK.kiri}</button><span>${i+1} dari ${L0.length}</span><button type="button" data-pv="brkt" aria-label="Titik berikutnya">${IK.kanan}</button></div></div></div></div>`;
}
/* popTopo dipanggil popup tiap penanda, jadi cukup diganti di sini. */
window.popTopo=kartu;
(function tunggu(){if(!TOP.length||!Object.keys(markers).length){setTimeout(tunggu,200);return;}
  Object.values(markers).forEach(m=>{const p=m.getPopup();if(p){p.options.maxWidth=320;p.options.minWidth=320;p.options.className='pv';}});})();
const tinggi=()=>S.offsetHeight,POS={stg:()=>tinggi()-Math.round(innerHeight*.46),pnh:()=>0};
let posisi='stg',kini=null;
function pasang(n){posisi=n;S.classList.toggle('stg',n==='stg');S.style.transform=`translateY(${POS[n]()}px)`;}
function geserPeta(ll){
  const r=map.getContainer().getBoundingClientRect(),atasLembar=innerHeight*.54,bw=Math.min(r.bottom,atasLembar),t=map.latLngToContainerPoint(ll);
  const o=[t.x-r.width/2,t.y-(Math.max(60,bw-r.top)/2)];map.panBy(window.layarKePeta?window.layarKePeta(o):o,{animate:true});
}
function bukaLembar(k){
  const f=data(k);if(!f)return;const [lon,lat]=f.geometry.coordinates;kini=String(k);rol.innerHTML=kartu(f.properties,lat,lon);rol.scrollTop=0;
  const baru=!S.classList.contains('on');S.classList.add('on');pasang(baru?'stg':posisi);setTimeout(()=>geserPeta(L.latLng(lat,lon)),baru?80:0);
}
function tutupLembar(){if(!S.classList.contains('on'))return;S.classList.remove('on');S.style.transform='';kini=null;}
S.querySelector('.tt').onclick=tutupLembar;
/* Di HP popup titik diganti lembar. Saat alat ukur aktif, fitur.js yang mengurus popupnya. */
map.on('popupopen',e=>{
  const m=e.popup._source,f=m&&m._nama!==undefined?Object.keys(markers).find(k=>markers[k]===m):null;
  if(map.getContainer().classList.contains('measuring')){tutupLembar();return;}
  if(!f){tutupLembar();return;}
  if(hp()){const k=f;setTimeout(()=>{map.closePopup();bukaLembar(k);},0);}
});
map.on('click',tutupLembar);
new MutationObserver(()=>{if(map.getContainer().classList.contains('measuring'))tutupLembar();}).observe(map.getContainer(),{attributes:true,attributeFilter:['class']});
addEventListener('resize',()=>{if(S.classList.contains('on')){if(hp())pasang(posisi);else tutupLembar();}});
addEventListener('beforeprint',tutupLembar);
/* Fase tangkap, supaya Esc yang menutup foto atau panel lain tidak ikut menutup popup. */
addEventListener('keydown',e=>{if(e.key!=='Escape'||e.cancelBubble||window.pembukaAktif||getComputedStyle(document.getElementById('lb')).display!=='none'||document.querySelector('#pnd.on,#mnu.on,#ctk.on,#t3.on,#arh.on,.measuring,.skl .pnl:not([hidden])'))return;
  if(S.classList.contains('on'))tutupLembar();else if(map._popup&&map._popup.isOpen())map.closePopup();},true);
let y0=0,p0=0,tarik=false,yA=0,tA=0,laju=0;
pg.addEventListener('pointerdown',e=>{if(e.target.closest('.tt'))return;tarik=true;y0=yA=e.clientY;tA=e.timeStamp;laju=0;p0=POS[posisi]();S.classList.add('seret');pg.setPointerCapture(e.pointerId);});
pg.addEventListener('pointermove',e=>{if(!tarik)return;const dt=e.timeStamp-tA;if(dt>0)laju=(e.clientY-yA)/dt;yA=e.clientY;tA=e.timeStamp;S.style.transform=`translateY(${Math.max(0,p0+e.clientY-y0)}px)`;});
const lepas=e=>{if(!tarik)return;tarik=false;S.classList.remove('seret');const d=e.clientY-y0,y=p0+d,stg=POS.stg();
  if(Math.abs(d)<6){pasang(posisi==='stg'?'pnh':'stg');return;}
  if(y>stg+innerHeight*.14||(posisi==='stg'&&laju>.7)){tutupLembar();return;}
  pasang(laju<-.5?'pnh':laju>.5?'stg':y<stg/2?'pnh':'stg');};
pg.addEventListener('pointerup',lepas);pg.addEventListener('pointercancel',lepas);
pg.addEventListener('keydown',e=>{if(e.target===pg&&(e.key==='Enter'||e.key===' ')){e.preventDefault();pasang(posisi==='stg'?'pnh':'stg');}});
/* Titik dan popup di tengah area peta yang terlihat (tidak tertutup panel kanan, judul, atau bilah skala). */
window.pusatkanPopup=m=>{const pop=m&&m.getPopup&&m.getPopup();if(!pop||!pop.isOpen())return;if(map._panAnim&&map._panAnim._inProgress){map.once('moveend',()=>setTimeout(()=>pusatkanPopup(m),0));return;}const s=map.getSize(),el=pop.getElement(),o=L.Popup.prototype.options,tl=o.autoPanPaddingTopLeft||L.point(10,10),br=o.autoPanPaddingBottomRight||L.point(10,10),h=(el?el.offsetHeight:0)+6,kiri=tl.x,kanan=s.x-br.x,atas=tl.y,bawah=s.y-br.y,sisa=Math.max(0,bawah-atas-h),ty=Math.min(bawah-12,atas+h+sisa/2),tx=(kiri+kanan)/2,p=map.latLngToContainerPoint(m.getLatLng());if(Math.abs(p.x-tx)>2||Math.abs(p.y-ty)>2)map.panBy([p.x-tx,p.y-ty],{animate:false});
  /* Foto di popup menambah tinggi setelah dimuat: hitung ulang. */
  if(el)el.querySelectorAll('img').forEach(i=>{if(!i.complete&&!i._pusat){i._pusat=1;i.addEventListener('load',()=>pusatkanPopup(m),{once:true});}});};
const keTitik=k=>{const m=markers[k];if(!m)return;if(!map.hasLayer(topoLayer)){const c=document.getElementById('c-topo');if(!c.checked)c.click();}
  if(hp()){map.closePopup();bukaLembar(k);}else{map.closePopup();map.panTo(m.getLatLng(),{animate:false});m.openPopup();}};
async function salin(t){try{await navigator.clipboard.writeText(t);return true;}catch(e){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();let ok=false;try{ok=document.execCommand('copy');}catch(x){}a.remove();return ok;}}
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-pv]');if(!b)return;const K=b.closest('.kp'),f=K&&data(K.dataset.kode);if(!f)return;e.preventDefault();
  const p=f.properties,[lon,lat]=f.geometry.coordinates,ll=L.latLng(lat,lon),a=b.dataset.pv;
  if(a==='foto')lightbox(Object.assign(b,{alt:'Foto '+p.nama}));
  else if(a==='zoom'){const z=Math.min(map.getMaxZoom(),Math.max(map.getZoom(),20));if(hp()){map.setView(ll,z,{animate:false});geserPeta(ll);}else{const m=markers[p.kode];map.closePopup();map.once('moveend',()=>{m.openPopup();requestAnimationFrame(()=>pusatkanPopup(m));});map.setView(ll,z,{animate:true,duration:.45});}}
  else if(a==='salin'){const ok=await salin(KOOR.ll(lat,lon));const s=b.querySelector('span');s.textContent=ok?'Disalin':'Gagal';setTimeout(()=>{s.textContent='Salin koordinat';},1500);}
  else if(a==='tiga'){map.closePopup();tutupLembar();if(window.buka3D)window.buka3D(ll);}
  else if(a==='profil'){map.closePopup();tutupLembar();const t=document.querySelector('.tools button[data-m=profil]');if(t){if(t.getAttribute('aria-pressed')!=='true')t.click();map.fire('click',{latlng:ll});}}
  else{const l=daftar(p.kode),i=l.findIndex(x=>x===f);keTitik(l[(i+(a==='brkt'?1:-1)+l.length)%l.length].properties.kode);}
});
})();
