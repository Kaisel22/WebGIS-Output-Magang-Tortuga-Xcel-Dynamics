/* Kartu tim: klik logo UPI/XCEL (kartu "Dibuat oleh" di panel kiri) membuka kartu anggota tim magang.
   Foto: taruh tim/<f>.webp (folder tim/ di sebelah folder logo/, mis. tim/yunan_aryagama.webp) lalu tulis namanya di tim/daftar.js.
   Yang belum terdaftar tampil sebagai inisial (tidak ada permintaan berkas yang gagal). Dipasang di halaman lokasi (../lib/kartu_tim.js) dan halaman di akar. */
(function(){
'use strict';
/* Pembimbing (k: dosen, mentor): nama dan foto diisi lewat tim/daftar.js (window.PEMBIMBING_TIM), bukan di sini. */
const TIM=[
  {k:'dosen',n:'Nama belum diisi',p:'Dosen Pembimbing',kosong:1},
  {k:'mentor',n:'Nama belum diisi',p:'Mentor Magang',kosong:1},
  {n:'Yunan Aryagama',i:'YA',f:'yunan_aryagama'},
  {n:'Farihin Alwi',i:'FA',f:'farihin_alwi'},
  {n:'Muhammad Fiqia Akbar',i:'MFA',f:'muhammad_fiqia_akbar'}
];
const PERAN='Tim Magang Berdampak';
const isiPembimbing=P=>{if(!P||typeof P!=='object')return;TIM.forEach(a=>{const b=a.k&&P[a.k];if(b&&b.nama){a.n=b.nama;a.i=b.inisial||inisial(b.nama);if(b.foto)a.f=b.foto;delete a.kosong;}});};
const WARNA=['#0f766e','#1971c2','#c2255c','#e8590c','#5f3dc4','#2b8a3e'];
const inisial=n=>n.split(/\s+/).filter(w=>/^[A-Za-z]/.test(w)).map(w=>w[0]).join('').slice(0,2).toUpperCase();
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const css=`
#ktim{position:fixed;inset:0;z-index:2700;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(8,14,14,.55);backdrop-filter:blur(2px)}
#ktim.on{display:flex}
#ktim .kt-isi{position:relative;width:100%;max-width:560px;max-height:calc(100vh - 32px);overflow:auto;background:var(--panel);color:var(--ink);border-radius:18px;box-shadow:var(--shadow);padding:20px 20px 18px}
#ktim .kt-kepala{display:flex;align-items:center;gap:12px;margin-bottom:4px}
#ktim .kt-kepala img{height:34px;width:auto;border-radius:8px;background:#fff;padding:3px 6px}
#ktim h2{margin:0;font-size:18px;font-weight:800;letter-spacing:-.01em;text-transform:none;color:var(--ink)}
#ktim .kt-sub{margin:2px 0 12px;font-size:12.5px;color:var(--muted)}
#ktim ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;justify-content:center;gap:10px}
#ktim li{flex:0 0 calc((100% - 20px)/3);box-sizing:border-box;display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;padding:14px 8px 12px;border:1px solid var(--line);border-radius:14px;background:var(--panel2)}
#ktim .kt-foto{position:relative;overflow:hidden;width:72px;height:72px;border-radius:50%;display:grid;place-items:center;color:#fff;font-size:24px;font-weight:800;letter-spacing:.02em;box-shadow:inset 0 0 0 3px rgba(255,255,255,.35)}
#ktim .kt-foto img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
#ktim li b{font-size:13px;line-height:1.25}
#ktim li b .kt-gelar{display:block;margin-top:2px;font-size:11px;font-weight:600;color:var(--muted)}
#ktim li span{font-size:11.5px;line-height:1.3;color:var(--muted)}
#ktim .kt-x{position:absolute;right:10px;top:10px;width:34px;height:34px;border:1px solid var(--line);border-radius:50%;background:var(--panel2);color:var(--ink);font-size:18px;line-height:1;cursor:pointer}
#ktim .kt-x:focus-visible{outline:2px solid var(--hi);outline-offset:2px}
.credit .lk{cursor:pointer}
/* Logo tidak ikut terseleksi (kotak biru) saat diklik cepat; garis fokus hanya untuk papan ketik. */
.credit .lk,.credit .lk *{-webkit-user-select:none;user-select:none;-webkit-user-drag:none}
.credit .lk:focus{outline:none}.credit .lk:focus-visible{outline:2px solid var(--hi);outline-offset:3px;border-radius:14px}
#ktim li.kt-pb span:last-child{font-weight:700;color:var(--ink)}
#ktim li.kt-kosong b{color:var(--muted);font-weight:600;font-style:italic}
#ktim li.kt-pisah{flex:0 0 100%;height:0;margin-top:-10px;padding:0;border:0;background:none}
@media(max-width:520px){#ktim li{flex-basis:calc((100% - 10px)/2)}#ktim li.kt-pisah{display:none}#ktim .kt-foto{width:60px;height:60px;font-size:20px}}
@media print{#ktim{display:none!important}}`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');
/* Jalur logo diambil dari logo di halaman, jadi berkas ini sama untuk halaman lokasi (../logo/) dan halaman di akar (logo/). */
const LK=document.querySelector('header .credit .lk')||document.querySelector('.credit .lk');
const LI=LK?[...LK.querySelectorAll('img')].map(i=>i.getAttribute('src')):[];
const LOGO=[LI.find(s=>/upi/i.test(s))||'../logo/upi.svg',LI.find(s=>/xcel/i.test(s))||'../logo/xcel.webp'];
const TIMDIR=LOGO[0].replace(/logo\/[^\/]*$/,'tim/');
let FOTO=[];
document.body.insertAdjacentHTML('beforeend',`<div id="ktim" role="dialog" aria-modal="true" aria-labelledby="kt-j"><div class="kt-isi">
<button type="button" class="kt-x" aria-label="Tutup"><svg viewBox="0 0 24 24" aria-hidden="true" style="display:block;width:.8em;height:.8em;margin:auto;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
<div class="kt-kepala"><img src="${LOGO[0]}" alt="Logo UPI"><img src="${LOGO[1]}" alt="Logo Tortuga Xcel Dynamics"></div>
<h2 id="kt-j">Tim Magang Berdampak</h2>
<p class="kt-sub">Universitas Pendidikan Indonesia × PT Tortuga Xcel Dynamics · 2026</p>
<ul id="kt-l"></ul>
</div></div>`);
/* Gelar akademik di baris sendiri yang lebih kecil, supaya nama tidak patah di tengah. */
const namaGelar=n=>{const m=String(n||'').match(/^(.*?),\s*(.+)$/);return m?`${esc(m[1])}<small class="kt-gelar">${esc(m[2])}</small>`:esc(n);};
const daftarTim=()=>{document.getElementById('kt-l').innerHTML=TIM.map((a,i)=>`${i&&a.k===undefined&&TIM[i-1].k?'<li class="kt-pisah" aria-hidden="true"></li>':''}<li class="${a.k?'kt-pb':''}${a.kosong?' kt-kosong':''}"><span class="kt-foto" style="background:${a.kosong?'#868e96':WARNA[i%WARNA.length]}">${a.kosong?'?':esc(a.i||inisial(a.n))}${a.f&&FOTO.includes(a.f)?`<img src="${TIMDIR}${a.f}.webp" alt="Foto ${esc(a.n)}" onerror="this.remove()">`:''}</span><b>${namaGelar(a.n)}</b><span>${esc(a.p||PERAN)}</span></li>`).join('');};
daftarTim();
/* Daftar foto yang tersedia: tim/daftar.js (window.FOTO_TIM=['yunan_aryagama',...]). */
{const s=document.createElement('script');s.src=TIMDIR+'daftar.js';s.onload=()=>{FOTO=Array.isArray(window.FOTO_TIM)?window.FOTO_TIM:[];isiPembimbing(window.PEMBIMBING_TIM);daftarTim();};s.onerror=()=>s.remove();document.head.appendChild(s);}
const K=document.getElementById('ktim'),X=K.querySelector('.kt-x');let asal=null;
const buka=()=>{asal=document.activeElement;K.classList.add('on');X.focus();};
const tutup=()=>{K.classList.remove('on');if(asal&&asal.focus)asal.focus({preventScroll:true});};
X.onclick=tutup;K.onclick=e=>{if(e.target===K)tutup();};
addEventListener('keydown',e=>{if(!K.classList.contains('on'))return;if(e.key==='Escape'){e.stopPropagation();tutup();}
  else if(e.key==='Tab'){e.preventDefault();X.focus();}},true);
const logo=LK;
if(logo){logo.title='Lihat tim pembuat';logo.tabIndex=0;logo.setAttribute('role','button');logo.setAttribute('aria-label','Lihat tim pembuat');logo.addEventListener('click',()=>setTimeout(buka,180));
  logo.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')setTimeout(buka,180);});}
window.bukaKartuTim=buka;
})();
