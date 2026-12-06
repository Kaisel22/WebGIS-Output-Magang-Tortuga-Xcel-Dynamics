/* Jalur terbang drone (data/jalur.js) dan hasil uji akurasi CE90/LE90 (data/akurasi.js).
   Dimuat setelah dasar.js dan sebelum keadaan.js. Halaman tanpa kedua berkas itu tidak berubah. */
(function(){
'use strict';
const J=window.JALUR,A=window.AKURASI,$=s=>document.querySelector(s);
const PANE=typeof map!=='undefined'&&map.getPane('atas')?'atas':'overlayPane';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cm=v=>v==null?'–':(v*100).toLocaleString('id-ID',{minimumFractionDigits:1,maximumFractionDigits:1});
const kunci=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/^([A-Z]+)0*(\d)/,'$1$2');
document.head.insertAdjacentHTML('beforeend',`<style>
.akr-b{margin:0 0 12px}.akr-b>b{display:block;font-size:13px;margin:0 0 6px}
.akr-k{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:0 0 8px}
.akr-k div{border:1px solid var(--line);border-radius:10px;padding:6px 7px;background:var(--panel2)}
.akr-k b{display:block;font-size:14px;font-variant-numeric:tabular-nums}.akr-k span{font-size:10.5px;color:var(--muted)}
table.akr{width:100%;border-collapse:collapse;font-size:12px;font-variant-numeric:tabular-nums}
table.akr th{font-size:10.5px;color:var(--muted);font-weight:700;text-align:right;padding:3px 4px;border-bottom:1px solid var(--line)}
table.akr td{text-align:right;padding:3px 4px;border-bottom:1px solid var(--line)}
table.akr th:first-child,table.akr td:first-child{text-align:left}
table.akr tr[data-k]{cursor:pointer}table.akr tr[data-k]:hover td{background:var(--acc-soft)}
.akr-pop{margin:2px 14px 12px;padding-top:8px;border-top:1px solid var(--line);font-size:12px;line-height:1.45}
.akr-pop b{display:block;font-size:11px;letter-spacing:.04em;text-transform:uppercase;color:var(--muted);margin-bottom:2px}
</style>`);

/* ---- Jalur terbang versi 2 (r13): hanya penerbangan penyusun ortofoto, dipotong ke batas area, diwarnai menurut tinggi ---- */
if(J&&J.versi===2&&J.terbang&&J.terbang.length&&document.getElementById('c-aoi')){
  const m1=(v,d=1)=>v==null?'–':v.toLocaleString('id-ID',{minimumFractionDigits:d,maximumFractionDigits:d});
  const RAMP=['#2c7bb6','#00a6ca','#00ccbc','#90eb9d','#ffff8c','#f9d057','#f29e2e','#e76818','#d7191c'];
  const hs=J.terbang.flatMap(t=>t.s.flat().map(p=>p[2]).filter(v=>v!=null)).sort((a,b)=>a-b);
  const q=f=>hs[Math.min(hs.length-1,Math.max(0,Math.round(f*(hs.length-1))))];let H0=Math.floor(q(.02)/10)*10,H1=Math.ceil(q(.98)/10)*10;
  if(H1-H0<40){const c=Math.round((H0+H1)/20)*10;H0=c-20;H1=c+20;}  /* rentang sempit (tinggi hampir tetap): jangan dipaksa jadi pelangi */
  const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
  const warna=v=>{if(v==null)return '#f08c00';let u=(v-H0)/((H1-H0)||1);u=Math.max(0,Math.min(1,u))*(RAMP.length-1);const i=Math.min(RAMP.length-2,Math.floor(u)),f=u-i,a=hex(RAMP[i]),b=hex(RAMP[i+1]);
    return '#'+a.map((x,k)=>Math.round(x+(b[k]-x)*f).toString(16).padStart(2,'0')).join('');};
  const rnd=L.canvas({padding:.3,tolerance:6});
  const foto=J.terbang.reduce((s,t)=>s+(t.foto||0),0);
  const isi=t=>`<div class="jl-pop"><h3>Penerbangan ${esc(t.nama)}</h3><div class="kat">${esc(t.tgl)}</div><table>
    <tr><td>Jumlah foto</td><td>${t.foto.toLocaleString('id-ID')}${t.foto_area!==t.foto?` (${t.foto_area.toLocaleString('id-ID')} di area ortofoto)`:''}</td></tr>
    <tr><td>Tinggi relatif<br><small>dari titik lepas landas</small></td><td>${t.rel?`rata-rata <b>${m1(t.rel[0])} m</b><br>${m1(t.rel[1])} s.d. ${m1(t.rel[2])} m`:'tidak ada data'}</td></tr>
    <tr><td>Tinggi absolut<br><small>AbsoluteAltitude DJI</small></td><td>${t.abs?`rata-rata <b>${m1(t.abs[0])} m</b><br>${m1(t.abs[1])} s.d. ${m1(t.abs[2])} m`:'tidak ada data'}</td></tr></table>
    <p class="jl-cat">Tinggi dari XMP ${t.n_xmp||0} foto contoh, diteruskan ke semua posisi foto lewat tinggi elipsoid log kamera. Tinggi relatif negatif berarti drone terbang lebih rendah dari tempat lepas landasnya (lepas landas dari punggung bukit).</p></div>`;
  const lap=L.layerGroup();
  J.terbang.forEach(t=>{const g=L.featureGroup();
    t.s.forEach(s=>{for(let i=0;i<s.length-1;i++){const a=s[i],b=s[i+1],h=a[2]!=null&&b[2]!=null?(a[2]+b[2])/2:null;
      L.polyline([[a[1],a[0]],[b[1],b[0]]],{renderer:rnd,pane:PANE,color:warna(h),weight:2.6,opacity:.95,lineCap:'round'})
        .bindTooltip(`<b>${esc(t.nama)}</b> · ${esc(t.tgl)}<br>Tinggi relatif ${m1(h)} m${t.rel?` · rata-rata ${m1(t.rel[0])} m`:''}`,{sticky:true}).addTo(g);}});
    g.bindPopup(isi(t),{maxWidth:320});g.addTo(lap);});
  document.head.insertAdjacentHTML('beforeend',`<style>.jl-pop h3{margin:0 0 2px;font-size:15px}.jl-pop .kat{font-size:12px;color:var(--muted);margin-bottom:6px}
    .jl-pop table{border-collapse:collapse;font-size:12.5px;width:100%}.jl-pop td{padding:4px 4px;border-top:1px solid var(--line);vertical-align:top}.jl-pop td:first-child{color:var(--muted);width:42%}
    .jl-pop small{font-size:10.5px}.jl-cat{font-size:10.5px;line-height:1.35;color:var(--muted);margin:6px 0 0}
    .jl-ramp{height:9px;border-radius:5px;margin:4px 0 2px;background:linear-gradient(90deg,${RAMP.join(',')})}</style>`);
  document.getElementById('c-aoi').closest('.card').insertAdjacentHTML('afterend',`<div class="card"><div class="lyr"><span class="ic"><svg class="i" viewBox="0 0 24 24"><path d="M3 18c3-1 4-6 7-6s3 4 6 4 3-6 5-8"/><path d="M17 5l4 3-4 3"/></svg></span>
    <label for="c-jalur">Jalur terbang drone<small>${J.terbang.length} penerbangan penyusun ortofoto (dari ${J.sebelum}) · ${foto.toLocaleString('id-ID')} posisi foto · warna = tinggi terbang</small></label>
    <span class="sw-t"><input type="checkbox" id="c-jalur"><i></i></span></div></div>`);
  document.getElementById('c-jalur').onchange=e=>{e.target.checked?lap.addTo(map):map.removeLayer(lap);window.updLegend();};
  window.jalurTerbang=lap;
  const asli=window.updLegend;
  window.updLegend=function(){asli.apply(this,arguments);const c=document.getElementById('c-jalur'),bd=document.getElementById('mleg-bd');if(!c||!c.checked||!bd)return;
    if(bd.querySelector('p.note:only-child'))bd.innerHTML='';
    bd.insertAdjacentHTML('beforeend',`<h4>Tinggi terbang drone</h4><div class="jl-ramp"></div><div class="rampl" style="margin:0"><span>${m1(H0,0)} m</span><span>${m1((H0+H1)/2,0)}</span><span>${m1(H1,0)} m</span></div><p class="note" style="margin:2px 0 0">Relatif terhadap titik lepas landas. Klik jalur untuk rincian.</p>`);};
}
/* ---- Ringkasan penerbangan tanpa garis (log posisi kamera tidak tersedia, mis. Sako) ---- */
else if(J&&J.jenis==='ringkasan'&&J.terbang&&J.terbang.length&&document.getElementById('c-aoi')){
  const n=v=>v==null?'–':Number(v).toLocaleString('id-ID');
  const T=J.terbang,sama=k=>T.every(t=>t[k]===T[0][k]);
  const umum=[sama('tinggi')&&`tinggi ${n(T[0].tinggi)} m`,sama('overlap')&&`overlap ${n(T[0].overlap)}%`,sama('sidelap')&&`sidelap ${n(T[0].sidelap)}%`,
    sama('metode')&&`lepas landas ${esc(T[0].metode).toLowerCase()}`,sama('aman')&&`tinggi aman ${n(T[0].aman)} m`,sama('base')&&`base GNSS ${esc(T[0].base)}`].filter(Boolean).join(' · ');
  document.head.insertAdjacentHTML('beforeend',`<style>.jl-rk table.akr td,.jl-rk table.akr th{text-align:left}.jl-rk p{font-size:11.5px;line-height:1.4;color:var(--muted);margin:6px 0 0}
    .jl-rk summary{cursor:pointer;font-size:12px;font-weight:700;margin-top:8px}.jl-rk dl{display:grid;grid-template-columns:auto 1fr;gap:2px 8px;font-size:11.5px;margin:6px 0 0}.jl-rk dt{color:var(--muted)}</style>`);
  document.getElementById('c-aoi').closest('.card').insertAdjacentHTML('afterend',`<div class="card jl-rk"><div class="lyr"><span class="ic"><svg class="i" viewBox="0 0 24 24"><path d="M3 18c3-1 4-6 7-6s3 4 6 4 3-6 5-8"/><path d="M17 5l4 3-4 3"/></svg></span>
    <label>Penerbangan drone<small>${T.length} penerbangan · ${esc(T[0].tgl)}${umum?' · '+umum:''}</small></label></div>
    <table class="akr"><thead><tr><th>Blok</th><th>Waktu</th><th>Durasi</th><th>Tinggi</th></tr></thead><tbody>${T.map(t=>`<tr><td>${esc(t.blok)}</td><td>${esc(t.mulai)}–${esc(t.selesai)}</td><td>${esc(t.durasi)}</td><td>${n(t.tinggi)} m</td></tr>`).join('')}</tbody></table>
    <details><summary>Rincian per penerbangan</summary>${T.map(t=>`<dl><dt>No. ${t.no} · blok ${esc(t.blok)}</dt><dd>lepas landas ${esc(t.takeoff)}; overlap ${n(t.overlap)}%, sidelap ${n(t.sidelap)}%; tinggi aman ${n(t.aman)} m; ${esc(t.metode).toLowerCase()}</dd></dl>`).join('')}</details>
    <p>${esc(J.ket)} Sumber: ${esc(J.sumber)}.</p></div>`);
}
/* ---- Jalur terbang (format lama) ---- */
else if(J&&J.terbang&&J.terbang.length&&document.getElementById('c-aoi')){
  const W='#f08c00',foto=J.terbang.reduce((s,t)=>s+(t.foto||0),0);
  const lap=L.layerGroup(J.terbang.map(t=>L.polyline(t.c.map(([x,y])=>[y,x]),{pane:PANE,color:W,weight:1.8,opacity:.9,dashArray:J.jenis==='rencana'?'6 5':null,smoothFactor:1.5})
    .bindTooltip(`<b>Penerbangan ${esc(t.nama)}</b>${t.tgl?'<br>'+esc(t.tgl):''}${t.foto?'<br>'+t.foto.toLocaleString('id-ID')+' foto':''}`,{sticky:true})));
  document.getElementById('c-aoi').closest('.card').insertAdjacentHTML('afterend',`<div class="card"><div class="lyr"><span class="ic"><svg class="i" viewBox="0 0 24 24"><path d="M3 18c3-1 4-6 7-6s3 4 6 4 3-6 5-8"/><path d="M17 5l4 3-4 3"/></svg></span>
    <label for="c-jalur">Jalur terbang drone<small>${J.terbang.length} penerbangan${foto?' · '+foto.toLocaleString('id-ID')+' posisi pemotretan (log kamera DJI)':' · rencana jalur'}</small></label>
    <span class="sw-t"><input type="checkbox" id="c-jalur"><i></i></span></div></div>`);
  document.getElementById('c-jalur').onchange=e=>{e.target.checked?lap.addTo(map):map.removeLayer(lap);window.updLegend();};
  window.jalurTerbang=lap;
  const asli=window.updLegend;
  window.updLegend=function(){asli.apply(this,arguments);const c=document.getElementById('c-jalur'),bd=document.getElementById('mleg-bd');if(!c||!c.checked||!bd)return;
    if(bd.querySelector('p.note:only-child'))bd.innerHTML='';
    bd.insertAdjacentHTML('beforeend',`<h4>Penerbangan</h4><div class="g1"><div class="r"><span class="ln" style="border-top:2px ${J.jenis==='rencana'?'dashed':'solid'} ${W}"></span>${J.jenis==='rencana'?'Rencana jalur terbang':'Jalur terbang drone'}</div></div>`);};
}

/* ---- Uji akurasi ---- */
if(A&&A.blok&&A.blok.length){
  const T={};A.blok.forEach(b=>b.titik.forEach(t=>{const v={...t,blok:b.nama};T[kunci(t.nama)]=T[kunci(t.nama)]||v;if(b.nama)T[kunci(t.nama+' '+b.nama)]=v;}));
  const ada=typeof M!=='undefined'?M:{},cari=n=>T[kunci(n)]||null;
  const nm=(t,b)=>Object.keys(ada).find(n=>kunci(n)===kunci(t.nama+' '+b.nama))||Object.keys(ada).find(n=>kunci(n)===kunci(t.nama));
  const blok=b=>`<div class="akr-b">${b.nama?`<b>${esc(b.nama)}</b>`:''}<div class="akr-k">
    <div><b>${cm(b.ce90)}</b><span>CE90 cm</span></div><div><b>${cm(b.rmse_h)}</b><span>RMSE XY cm</span></div>
    <div><b>${cm(b.le90)}</b><span>LE90 cm</span></div><div><b>${cm(b.rmse_v)}</b><span>RMSE Z cm</span></div></div>
    <table class="akr"><thead><tr><th>Titik uji</th><th>ΔX</th><th>ΔY</th><th>ΔXY</th><th>ΔZ</th></tr></thead><tbody>${b.titik.map(t=>{const n=nm(t,b);return `<tr${n?` data-k="${esc(n)}" tabindex="0"`:''}><td>${esc(t.nama)}</td><td>${cm(t.dx)}</td><td>${cm(t.dy)}</td><td>${cm(t.dxy)}</td><td>${cm(t.dz)}</td></tr>`;}).join('')}</tbody></table></div>`;
  const tt=document.getElementById('t-tentang'),dl=tt&&tt.querySelector('.prose');
  if(dl){dl.insertAdjacentHTML('afterend',`<h2>Uji akurasi</h2><div class="prose" id="akurasi">${A.blok.map(blok).join('')}
    <p class="note" style="margin:0">Selisih dalam cm: koordinat di ortofoto atau tinggi di DTM dikurangi hasil ukur GNSS di titik uji. CE90 = 1,5175 × RMSE XY; LE90 = 1,6499 × RMSE Z. Sumber: ${A.sumber.map(esc).join(', ')}.</p></div>`);
    tt.querySelectorAll('#akurasi tr[data-k]').forEach(r=>{const go=()=>{const m=ada[r.dataset.k];if(!m)return;const c=document.getElementById('c-titik');if(c&&!c.checked)c.click();if(window.keTitikPeta)keTitikPeta(m,Math.min(map.getMaxZoom(),Math.max(map.getZoom(),20)));else{map.setView(m.getLatLng(),18);m.openPopup();}};r.onclick=go;r.onkeydown=e=>{if(e.key==='Enter')go();};});}
  /* Baris uji akurasi di kartu titik (popup di desktop, lembar di HP). Isi kartu dibuat ulang tiap dibuka, jadi ditambahkan saat muncul. */
  const isi=el=>{const t=cari(el.dataset.kode);if(!t||el.querySelector('.akr-pop'))return;
    el.insertAdjacentHTML('beforeend',`<div class="akr-pop"><b>Uji akurasi${t.blok?' · '+esc(t.blok):''}</b>${t.dxy!=null?`Selisih XY ${cm(t.dxy)} cm (ΔX ${cm(t.dx)}, ΔY ${cm(t.dy)})`:''}${t.dz!=null?`${t.dxy!=null?'<br>':''}Selisih Z ${cm(t.dz)} cm`:''}</div>`);};
  const scan=()=>document.querySelectorAll('.kp[data-kode]').forEach(isi);
  const amati=()=>{const o=new MutationObserver(scan);o.observe(map.getPane('popupPane'),{childList:true,subtree:true});const l=document.getElementById('lbr');if(l)o.observe(l,{childList:true,subtree:true});};
  if(document.getElementById('lbr'))amati();else addEventListener('load',amati);
  map.on('popupopen',e=>{scan();const p=e.popup;if(p._updatePosition)p._updatePosition();});
  window.isiAkurasiTitik=scan;
}
})();
