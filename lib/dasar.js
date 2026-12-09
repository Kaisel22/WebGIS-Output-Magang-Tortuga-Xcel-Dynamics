/* Penghubung halaman lokasi dengan skrip fitur Peta Penggunaan Lahan: tinggi DTM, klik peta, cari titik, foto besar, kilat logo, tata letak HP.
   Memakai variabel global halaman: map, META, D, M, titik, mk, awal, toUTM, UTM, fmt, esc, side, tg, N, MLEG. */
(function(){
'use strict';
const id=s=>document.getElementById(s),AREA3=META.area||[META],hp=()=>innerWidth<=760;
window.LOKASI=location.pathname.split('/').slice(-2)[0]||'lokasi';
const kode=a=>a.kode||LOKASI;
window.kodeArea=kode;window.daftarArea=AREA3;
window.projUTM=lon=>typeof UTM==='function'?UTM(lon):UTM;
window.zonaUTM=ll=>{const s=projUTM(ll.lng),z=/zone=(\d+)/.exec(s)[1];return z+(s.includes('+south')?'S':'N');};
const batas=a=>L.latLngBounds(a.ortho);
/* Area tempat satu titik; di luar semua area: yang tengahnya terdekat. */
window.areaDi=(ll,tepat)=>{const d=AREA3.find(a=>batas(a).contains(ll));if(d||tepat)return d||null;return AREA3.reduce((b,a)=>{const j=map.distance(ll,batas(a).getCenter());return !b||j<b.j?{a,j}:b;},null).a;};

/* ---- Berkas data dimuat sebagai skrip, karena fetch tidak jalan lewat file:// ---- */
const janji={};
window.muatSkrip=u=>janji[u]||(janji[u]=new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=()=>ok();s.onerror=()=>{delete janji[u];s.remove();no(new Error('Gagal memuat '+u));};document.head.appendChild(s);}));
const akhir=a=>a.kode?'_'+a.kode:'';
const tinggiJ={};
window.tinggiArea=a=>{const k=kode(a);return tinggiJ[k]||(tinggiJ[k]=(async()=>{
  await muatSkrip('data/tinggi'+akhir(a)+'.js');const t=window.TINGGI[a.kode||Object.keys(TINGGI)[0]],b=atob(t.tif),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
  t.tif=null;const im=await (await GeoTIFF.fromArrayBuffer(u.buffer)).getImage(),R=await im.readRasters({interleave:true}),[ox,oy]=im.getOrigin(),[rx,ry]=im.getResolution();
  return {R,W:im.getWidth(),H:im.getHeight(),ox,oy,rx,ry,off:t.off,res:t.res,proj:`+proj=utm +zone=${t.epsg%100} ${t.epsg>32700?'+south ':''}+datum=WGS84 +units=m +no_defs`};
})().catch(e=>{delete tinggiJ[k];throw e;}));};
window.teksturArea=async a=>{await muatSkrip('data/tekstur'+akhir(a)+'.js');const im=new Image();im.src=window.TEKSTUR[a.kode||Object.keys(TEKSTUR)[0]];await im.decode();return im;};
window.dtmAt=async ll=>{const a=areaDi(ll,true);if(!a)return null;let t;try{t=await tinggiArea(a);}catch(e){return null;}
  const [x,y]=proj4('WGS84',t.proj,[ll.lng,ll.lat]),c=Math.floor((x-t.ox)/t.rx),r=Math.floor((y-t.oy)/t.ry);
  if(c<0||r<0||c>=t.W||r>=t.H)return null;const v=t.R[r*t.W+c];return v>0?v/100+t.off:null;};
window.coordRows=(ll,z)=>{const [x,y]=toUTM(ll.lat,ll.lng);
  return `${KOOR.baris(x,y,zonaUTM(ll),ll.lat,ll.lng,1)}<tr><td>Tinggi DTM</td><td>${z===undefined?'membaca…':z==null?'di luar cakupan DTM':fmt(z,1)+' m'}</td></tr>`;};
map.on('click',e=>{const ll=e.latlng,isi=z=>`<div class="pop"><h3>Titik di peta</h3><table>${coordRows(ll,z)}</table></div>`,p=L.popup().setLatLng(ll).setContent(isi()).openOn(map);
  dtmAt(ll).then(z=>{if(p.isOpen())p.setContent(isi(z));});});

/* ---- Titik kontrol dalam bentuk yang dipakai skrip Rupabumi ---- */
window.TOP=D.titik.features;window.markers=M;window.topoLayer=titik;window.KCOL={BM:'#c92a2a',GCP:'#1971c2',CP:'#e8590c'};window.badge=k=>mk(k);
/* Jenis untuk simbol: BM, GCP (nama diawali GCP), atau CP. Data asli tetap memakai jenis BM/CP. */
const NAMA_TIPE={BM:'Benchmark',GCP:'Ground control point',CP:'Control point'};
window.tipeTitik=p=>p.jenis==='BM'?'BM':/^GCP/i.test(p.nama||'')?'GCP':'CP';
TOP.forEach(f=>{const p=f.properties;p.kode=p.nama;p.kelompok=tipeTitik(p);p.unsur=NAMA_TIPE[p.kelompok]+' ('+p.kelompok+')';p.x_utm=p.x;p.y_utm=p.y;p.tinggi_dtm=p.z;M[p.nama]._nama=esc(p.nama);});
/* Saring per kelompok simbol (BM, GCP, CP), sama dengan legenda. */
const aktif=new Set(['BM','GCP','CP']);
window.shown=()=>{const q=id('q')?id('q').value.trim().toLowerCase():'';return TOP.filter(f=>aktif.has(f.properties.kelompok)&&(!q||(f.properties.nama+' '+f.properties.unsur).toLowerCase().includes(q)));};
const daftar=id('list'),jml=j=>TOP.filter(f=>f.properties.kelompok===j).length;
daftar.insertAdjacentHTML('beforebegin',`<div class="search"><svg class="i"><use href="#i-search"/></svg><input type="search" id="q" placeholder="Cari nama titik" aria-label="Cari titik kontrol"></div><div class="chips" id="chips">${['BM','GCP','CP'].filter(jml).map(j=>`<button type="button" class="chip" aria-pressed="true" data-k="${j}">${mk(j)}${NAMA_TIPE[j]} <span class="note">${jml(j)}</span></button>`).join('')}</div><div class="note" id="count"></div>`);
window.render=()=>{const s=new Set(shown().map(f=>f.properties.nama));TOP.forEach(f=>{const n=f.properties.nama;if(s.has(n)){if(!titik.hasLayer(M[n]))titik.addLayer(M[n]);}else titik.removeLayer(M[n]);});
  daftar.querySelectorAll('li').forEach(li=>{li.style.display=s.has(li.dataset.k)?'':'none';});id('count').textContent=`Menampilkan ${s.size} dari ${TOP.length} titik`;};
document.querySelectorAll('#chips .chip').forEach(b=>b.onclick=()=>{const n=b.getAttribute('aria-pressed')==='true';b.setAttribute('aria-pressed',!n);n?aktif.delete(b.dataset.k):aktif.add(b.dataset.k);render();});
id('q').oninput=render;render();
/* Halaman tanpa titik kontrol: sembunyikan tab, kartu lapisan, angka, dan legenda titik. */
if(!TOP.length){const sem=e=>{if(e)e.style.display='none';},c=id('c-titik');if(c){c.checked=false;c.disabled=true;sem(c.closest('.card'));}map.removeLayer(titik);
  document.querySelectorAll('nav button[data-t=titik]').forEach(sem);sem(id('t-titik'));
  const kp=id('kpi');if(kp){const s=[...kp.children].filter(d=>/titik/i.test(d.textContent));s.forEach(sem);kp.style.gridTemplateColumns=`repeat(${kp.children.length-s.length},1fr)`;}
  if(typeof updLegend==='function')updLegend();}
/* Pindah ke titik: animasi hanya untuk jarak dekat (beda zoom ≤ 2 dan titik dekat layar); lompatan jauh langsung tanpa animasi
   supaya ortofoto tidak diskalakan berkali-kali. Popup dibuka setelah peta berhenti. */
window.keTitikPeta=(m,z)=>{const ll=m.getLatLng(),anim=Math.abs(map.getZoom()-z)<=2&&map.getBounds().pad(.5).contains(ll);
  const buka=()=>{m.openPopup();if(window.pusatkanPopup&&innerWidth>760)requestAnimationFrame(()=>pusatkanPopup(m));};if(anim){map.once('moveend',buka);map.setView(ll,z,{animate:true});}else{map.setView(ll,z,{animate:false});buka();}};
daftar.querySelectorAll('li').forEach(li=>{const go=()=>{const c=id('c-titik');if(!c.checked)c.click();const m=M[li.dataset.k];if(hp())setMin(true);keTitikPeta(m,Math.min(map.getMaxZoom(),Math.max(map.getZoom(),20)));};li.onclick=go;li.onkeydown=e=>{if(e.key==='Enter')go();};});

/* ---- Panel dan tata letak HP ---- */
window.setMin=m=>{side.classList.toggle('min',m);tg.firstElementChild.textContent=m?'Tampilkan panel':'Sembunyikan';tg.setAttribute('aria-expanded',!m);setTimeout(()=>map.invalidateSize(),60);};
tg.onclick=()=>setMin(!side.classList.contains('min'));
const sudut=q=>{N.setPosition(q);MLEG.setPosition(q);};
const kecilLeg=()=>{const l=id('mleg');l.classList.add('min');l.querySelector('.hd').setAttribute('aria-expanded','false');};
if(hp()){sudut('bottomright');kecilLeg();}
matchMedia('screen and (max-width:760px)').addEventListener('change',e=>sudut(e.matches?'bottomright':'topright'));
L.DomEvent.disableScrollPropagation(id('mleg'));L.DomEvent.disableClickPropagation(id('cart'));
/* HP dan peta sempit (tablet): sisakan tempat untuk kolom alat di kiri, panah utara dan Legenda di kanan. */
const PAD_HP={paddingTopLeft:[56,16],paddingBottomRight:[56,48]};
const sempit=()=>hp()||map.getSize().x<800;
window.keData=o=>map.fitBounds(awal,sempit()?{...PAD_HP,...o}:{paddingTopLeft:META.area?[70,130]:[60,70],paddingBottomRight:[META.area?350:250,30],...o});
/* Tampilan awal digeser supaya area tidak tertutup judul dan tombol alat; tautan ?area/?dtm/?popup tetap didahulukan. */
if(META.area&&META.area.length>1&&!/[?&](area|popup)=/.test(location.search)){const b=L.latLngBounds(META.area[0].ortho);map.fitBounds(b,sempit()?{...PAD_HP,animate:false}:{paddingTopLeft:[70,130],paddingBottomRight:[350,30],animate:false});}
else if(META.area&&!/[?&](area|popup)=/.test(location.search))keData({animate:false});
/* Luas cetak: area yang dipilih, atau area yang terlihat; semua area bila semuanya terlihat. */
window.batasCetak=()=>{const lihat=AREA3.filter(a=>map.getBounds().contains(batas(a).getCenter())),pk=AREA3.length===1||!lihat.length?[areaDi(map.getCenter())]:lihat;return pk.reduce((b,a)=>b.extend(a.ortho),L.latLngBounds(pk[0].ortho));};
/* ---- Popup muat di peta dan tidak tertutup kontrol ---- */
function aturPopup(){const s=map.getSize(),o=L.Popup.prototype.options,h=hp(),lebar=!h&&s.x>800,tinggi=h&&s.y>560,atas=lebar?95:10,bawah=tinggi?150:h?10:64;
  map.getContainer().classList.toggle('pendek',h&&!tinggi);map.getContainer().classList.toggle('sempit',!h&&!lebar);
  o.autoPanPaddingTopLeft=L.point(h||lebar?52:10,atas);o.autoPanPaddingBottomRight=L.point(lebar?352:10,bawah);o.maxHeight=Math.max(150,s.y-atas-bawah-50);}
aturPopup();map.on('resize',()=>{aturPopup();const p=map._popup;if(p&&p.isOpen())p.update();});

/* ---- Foto besar ---- */
document.body.insertAdjacentHTML('beforeend','<div id="lb" role="dialog" aria-modal="true" aria-label="Foto dokumentasi"><button type="button" aria-label="Tutup"><svg viewBox="0 0 24 24" aria-hidden="true" style="display:block;width:.8em;height:.8em;margin:auto;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><img alt=""><p></p></div>');
const lb=id('lb');let asal=null;
const tutupLb=()=>{if(lb.style.display!=='flex')return;lb.style.display='none';if(asal&&asal.focus)asal.focus({preventScroll:true});};
window.lightbox=el=>{asal=el;const g=lb.querySelector('img');g.src=el.dataset.big;g.alt=el.alt||'';lb.querySelector('p').textContent=el.dataset.cap||'';lb.style.display='flex';lb.querySelector('button').focus();};
lb.onclick=e=>{if(e.target!==lb.querySelector('img'))tutupLb();};
addEventListener('keydown',e=>{if(e.key==='Escape')tutupLb();});
document.querySelectorAll('.fotos figure').forEach(f=>{const g=f.querySelector('img'),c=f.querySelector('figcaption');if(!g)return;g.dataset.big=g.getAttribute('src');g.dataset.cap=c?c.textContent:'';g.alt=g.alt||g.dataset.cap;g.tabIndex=0;g.setAttribute('role','button');g.style.cursor='zoom-in';g.onclick=()=>lightbox(g);g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();lightbox(g);}};});
/* ---- Kilat emas pada logo ---- */
const kilat=e=>{e.classList.remove('kilat');void e.offsetWidth;e.classList.add('kilat');clearTimeout(e._kl);e._kl=setTimeout(()=>e.classList.remove('kilat'),1000);},dari=e=>e.target.closest&&e.target.closest('.lk .ub');
document.querySelectorAll('.lk .ub:not([tabindex])').forEach(e=>{e.tabIndex=0;e.setAttribute('role','button');});
document.addEventListener('click',e=>{const u=dari(e);if(u)kilat(u);},true);
document.addEventListener('keydown',e=>{const u=dari(e);if(!u||(e.key!=='Enter'&&e.key!==' '))return;e.preventDefault();kilat(u);},true);
const tip=document.querySelector('#t-lapisan .tip span');if(tip)tip.textContent='Klik di mana saja dalam area data untuk melihat koordinat dan tinggi tanah dari DTM.'+(TOP.length?' Klik titik kontrol untuk rinciannya.':'')+' Klik kanan atau ketuk-tahan untuk menu.';
document.head.insertAdjacentHTML('beforeend','<style>@media(max-width:760px){.leaflet-control-attribution{font-size:9px!important}.leaflet-bottom.leaflet-left{bottom:16px}}.chip .mk{width:20px;height:20px}@media print{#lb{display:none!important}}</style>');

/* ---- Muka peta ringkas ----
   Judul, peta indeks, dan kotak sumber/logo tidak tampil di layar; isinya tetap dibaca kolom cetak (fitur.js).
   Atribusi peta dasar pindah ke tab Tentang dan ke hasil cetak. */
document.head.insertAdjacentHTML('beforeend',`<style>
body:not(.printing) #cart,body:not(.printing) #loc,body:not(.printing) #info,body:not(.printing) .leaflet-control-attribution{display:none!important}
#xyk{padding:2px 8px!important;border-radius:7px!important;font-size:10.5px;line-height:1.6;font-variant-numeric:tabular-nums;white-space:nowrap;pointer-events:none;color:var(--muted)}
#bmk{display:flex;gap:2px;padding:3px!important;border-radius:10px!important}
#bmk input{position:absolute;opacity:0;width:1px;height:1px;pointer-events:none}
#bmk label{padding:5px 11px;border-radius:7px;font-size:12px;font-weight:700;line-height:1.2;cursor:pointer;color:var(--muted);user-select:none}
#bmk label:hover{color:var(--ink)}
#bmk input:checked+label{background:var(--acc);color:var(--acc-ink)}
#bmk input:focus-visible+label{outline:2px solid var(--hi);outline-offset:1px}
body.printing #xyk,body.printing #bmk{display:none!important}
header #back{display:inline-flex;margin-top:8px;padding:6px 12px 6px 8px;border:1px solid rgba(255,255,255,.45);border-radius:9px;background:rgba(255,255,255,.12);color:#fff;opacity:1;font-size:12.5px;font-weight:700;text-decoration:none}
header #back:hover{background:rgba(255,255,255,.22);border-color:#fff}
header #back:focus-visible{outline:2px solid var(--hi);outline-offset:2px}
/* Koordinat kursor hanya untuk layar lebar bertetikus; di tablet dan HP tidak ada kursor dan kotaknya menutup skala. */
@media(max-width:1024px),(hover:none){#xyk{display:none}}
</style>`);
/* Peta dasar: hanya OpenStreetMap dan Satelit, tombol kecil di kanan atas peta. */
const BMK=L.control({position:'topright'});BMK.onAdd=()=>{const d=L.DomUtil.create('div','box');d.id='bmk';d.setAttribute('role','radiogroup');d.setAttribute('aria-label','Peta dasar');
  d.innerHTML='<input type="radio" name="bm" id="bm-osm" value="osm" checked><label for="bm-osm" title="Peta dasar OpenStreetMap">OSM</label><input type="radio" name="bm" id="bm-esri" value="esri"><label for="bm-esri" title="Citra satelit Esri">Satelit</label>';
  L.DomEvent.disableClickPropagation(d);return d;};
BMK.addTo(map);{const k=BMK.getContainer(),c=k.parentNode;c.insertBefore(k,c.firstChild);}
document.querySelectorAll('#bmk input[name=bm]').forEach(r=>r.onchange=()=>gantiBase(r.value));
if(!map.hasLayer(base.osm))gantiBase('osm');
/* Koordinat kursor: kecil di sudut kanan bawah peta. */
const XYK=L.control({position:'bottomright'});XYK.onAdd=()=>{const d=L.DomUtil.create('div','box');d.id='xyk';const x=id('xy');if(x)d.appendChild(x);return d;};XYK.addTo(map);
/* Atribusi wajib peta dasar di tab Tentang. */
const dl=document.querySelector('#t-tentang dl.meta');
if(dl&&!dl.querySelector('.atr'))dl.insertAdjacentHTML('beforeend','<dt class="atr">Peta dasar</dt><dd>© kontributor <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>; citra satelit © Esri, Maxar, Earthstar Geographics; peta jalan saat dibuka dari berkas lokal © Esri, HERE, Garmin. Dibuat dengan <a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>.</dd>');
})();
