/* Galeri foto pengukuran di popup titik BM/CP/GCP (data/foto_titik.js, maks 4 foto per titik).
   Gambar kecil 480 px dimuat saat popup dibuka (loading lazy); klik membuka foto 1600 px di layar penuh.
   Dimuat setelah skrip halaman (butuh map dan M). Halaman tanpa data/foto_titik.js tidak berubah. */
(function(){
'use strict';
const F=window.FOTO_TITIK;if(!F||typeof map==='undefined'||typeof M==='undefined')return;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KET={pengukuran:'Pengukuran GNSS',pemasangan:'Pemasangan titik'};
document.head.insertAdjacentHTML('beforeend',`<style>
.ftg{margin:8px 0 0;border-top:1px solid var(--line);padding-top:7px}
.ftg b{display:block;font-size:10.5px;letter-spacing:.05em;text-transform:uppercase;color:var(--muted);margin-bottom:5px}
.ftg ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,1fr);gap:5px}
.ftg button{display:block;width:100%;aspect-ratio:4/3;padding:0;border:0;border-radius:8px;overflow:hidden;background:var(--line);cursor:zoom-in}
.ftg img{width:100%;height:100%;object-fit:cover;display:block}
.ftg button:focus-visible{outline:2px solid var(--hi,#1971c2);outline-offset:1px}
#ftl{position:fixed;inset:0;z-index:2800;display:none;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:48px 56px 16px;background:rgba(6,10,10,.92);color:#fff}
#ftl.on{display:flex}
#ftl img{max-width:100%;max-height:calc(100vh - 110px);object-fit:contain;border-radius:6px;background:#111}
#ftl p{margin:0;font-size:13px;text-align:center;color:#dfe6e4}
#ftl button{position:absolute;width:42px;height:42px;border:0;border-radius:50%;background:rgba(255,255,255,.14);color:#fff;font-size:22px;line-height:1;cursor:pointer}
#ftl button:hover{background:rgba(255,255,255,.26)}#ftl button:focus-visible{outline:2px solid #fff}
#ftl .x{right:12px;top:10px}#ftl .k{left:10px;top:50%}#ftl .n{right:10px;top:50%}
@media print{#ftl{display:none!important}}
</style>`);
document.body.insertAdjacentHTML('beforeend','<div id="ftl" role="dialog" aria-modal="true" aria-label="Foto titik"><button type="button" class="x" aria-label="Tutup"><svg viewBox="0 0 24 24" aria-hidden="true" style="display:block;width:.8em;height:.8em;margin:auto;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><button type="button" class="k" aria-label="Foto sebelumnya">‹</button><img alt=""><p></p><button type="button" class="n" aria-label="Foto berikutnya">›</button></div>');
const LB=document.getElementById('ftl'),IM=LB.querySelector('img'),KT=LB.querySelector('p');let daftar=[],nama='',idx=0,asal=null;
const ket=(f,i)=>`${esc(nama)} · foto ${i+1} dari ${daftar.length} · ${KET[f.t]||esc(f.t)}${f.w?' · '+esc(f.w):''}`;
const tampil=i=>{idx=(i+daftar.length)%daftar.length;const f=daftar[idx];IM.src=`data/foto_titik/${f.f}_1600.webp`;IM.alt=`Foto ${nama} ${idx+1}`;KT.innerHTML=ket(f,idx);
  LB.querySelector('.k').hidden=LB.querySelector('.n').hidden=daftar.length<2;};
const buka=(n,i)=>{nama=n;daftar=F[n];asal=document.activeElement;tampil(i);LB.classList.add('on');LB.querySelector('.x').focus();};
const tutup=()=>{LB.classList.remove('on');IM.removeAttribute('src');if(asal&&asal.focus)asal.focus({preventScroll:true});};
LB.querySelector('.x').onclick=tutup;LB.querySelector('.k').onclick=()=>tampil(idx-1);LB.querySelector('.n').onclick=()=>tampil(idx+1);
LB.onclick=e=>{if(e.target===LB)tutup();};
addEventListener('keydown',e=>{if(!LB.classList.contains('on'))return;
  if(e.key==='Escape'){e.stopPropagation();e.preventDefault();tutup();}else if(e.key==='ArrowLeft')tampil(idx-1);else if(e.key==='ArrowRight')tampil(idx+1);},true);
const html=n=>`<div class="ftg"><b>Foto pengukuran (${F[n].length})</b><ul>${F[n].map((f,i)=>`<li><button type="button" data-ft="${esc(n)}" data-i="${i}" aria-label="Perbesar foto ${i+1} ${esc(n)}"><img src="data/foto_titik/${f.f}_480.webp" loading="lazy" decoding="async" width="480" height="360" alt="${KET[f.t]||''} ${esc(n)}${f.w?', '+esc(f.w):''}"></button></li>`).join('')}</ul></div>`;
/* Kartu titik (lib/popup_v2.js, .kp[data-kode]) dibuat ulang tiap dibuka, di popup (desktop) atau lembar #lbr (HP). Popup lama (.pop) juga dilayani. */
const namaDari=k=>{if(F[k])return k;const f=(window.TOP||[]).find(x=>String(x.properties.kode)===String(k));return f&&F[f.properties.nama]?f.properties.nama:null;};
const isi=()=>{document.querySelectorAll('.kp[data-kode]').forEach(el=>{if(el.querySelector('.ftg'))return;const n=namaDari(el.dataset.kode);if(!n)return;
    const kp=el.querySelector('.kep');(kp||el).insertAdjacentHTML(kp?'afterend':'afterbegin',html(n).replace('class="ftg"','class="ftg ftg-kp"'));});};
document.head.insertAdjacentHTML('beforeend','<style>.ftg-kp{margin:8px 15px 0;border-top:0;padding-top:0}#lbr .ftg-kp{margin:8px 12px 0}</style>');
map.on('popupopen',e=>{const p=e.popup;isi();
  const el=p.getElement(),c=el&&el.querySelector('.pop'),n=Object.keys(M).find(k=>M[k]===p._source);
  if(c&&n&&F[n]&&!c.querySelector('.ftg'))c.insertAdjacentHTML('beforeend',html(n));p.update();
  /* Popup jadi lebih tinggi setelah galeri masuk: geser peta bila bagian atasnya keluar layar. */
  requestAnimationFrame(()=>{const e2=p.getElement();if(!e2)return;const a=e2.getBoundingClientRect(),m=map.getContainer().getBoundingClientRect(),d=a.top-m.top-12;if(d<0)map.panBy([0,d],{animate:false});});});
const amati=()=>{const o=new MutationObserver(isi);o.observe(map.getPane('popupPane'),{childList:true,subtree:true});const l=document.getElementById('lbr');if(l)o.observe(l,{childList:true,subtree:true});};
if(document.readyState==='complete')amati();else addEventListener('load',amati);
document.addEventListener('click',e=>{const b=e.target.closest('[data-ft]');if(!b)return;e.preventDefault();e.stopPropagation();buka(b.dataset.ft,+b.dataset.i);});
window.FOTO_TITIK_LB=buka;
})();
