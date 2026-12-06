/* Panduan singkat untuk kunjungan pertama. Dibuka lagi lewat tombol Panduan di tab Tentang. */
(function(){
'use strict';
const KUNCI='panduan-survei';
const LANGKAH=[
  ['Lapisan peta','Di tab Lapisan, nyalakan atau matikan citra ortofoto, DTM, titik kontrol, dan batas area. Peta dasar (OSM atau Satelit) diganti lewat tombol kecil di kanan atas peta.'],
  ['Titik kontrol dan tinggi','Klik titik kontrol untuk melihat koordinat dan tinggi. Klik tempat lain di area data untuk membaca tinggi DTM. Daftar dan pencarian ada di tab Titik kontrol.'],
  ['Alat ukur, profil, dan 3D','Tombol di kiri peta: ukur jarak, ukur luas, profil ketinggian DTM, dan tampilan 3D. Klik kanan atau ketuk-tahan peta membuka menu.'],
  ['Cetak','Tombol cetak membuat peta A4 lanskap. Pilih “Simpan sebagai PDF” di jendela cetak.'],
  ['Arah, skala, dan tema','Seret kompas untuk memutar peta. Klik bilah skala untuk memilih skala. Tombol di kepala panel mengganti tema cerah atau gelap.']
];
const css=`
#pnd{position:fixed;inset:0;z-index:2400;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.45)}
#pnd.on{display:flex}
#pnd .krt{background:var(--panel);color:var(--ink);border-radius:16px;box-shadow:var(--shadow);padding:18px 20px 16px;width:100%;max-width:400px}
#pnd .ke{font-size:11.5px;color:var(--muted);font-weight:600}
#pnd h2{margin:4px 0 6px;font-size:17px;font-weight:800;text-transform:none;letter-spacing:0;color:var(--ink)}
#pnd p{margin:0 0 14px;font-size:13.5px;line-height:1.5;min-height:62px}
#pnd .ttk{display:flex;gap:5px;margin-bottom:14px}
#pnd .ttk i{flex:1;height:4px;border-radius:2px;background:var(--line)}
#pnd .ttk i.on{background:var(--acc)}
#pnd .tbl{display:flex;gap:8px;align-items:center}
#pnd button,#btn-pnd{border:1px solid var(--line);background:var(--panel2);color:var(--ink);border-radius:9px;padding:7px 13px;font:inherit;font-size:13px;font-weight:700;cursor:pointer}
#pnd button.pri{background:var(--acc);color:var(--acc-ink);border-color:var(--acc)}
#pnd button.lwt{margin-right:auto;border-color:transparent;background:none;color:var(--muted);padding-left:0}
#pnd button:focus-visible,#btn-pnd:focus-visible{outline:2px solid var(--hi);outline-offset:2px}
#btn-pnd{margin:0 0 12px;width:100%}
@media print{#pnd{display:none!important}}
`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');
document.body.insertAdjacentHTML('beforeend','<div id="pnd" role="dialog" aria-modal="true" aria-labelledby="pnd-j"><div class="krt"><div class="ke"></div><h2 id="pnd-j"></h2><p></p><div class="ttk" aria-hidden="true">'+LANGKAH.map(()=>'<i></i>').join('')+'</div><div class="tbl"><button type="button" class="lwt">Lewati</button><button type="button" class="kmb">Kembali</button><button type="button" class="pri"></button></div></div></div>');
const box=document.getElementById('pnd'),q=s=>box.querySelector(s);let n=0,asal=null;
function gambar(){
  q('.ke').textContent=`Panduan ${n+1} dari ${LANGKAH.length}`;q('h2').textContent=LANGKAH[n][0];q('p').textContent=LANGKAH[n][1];
  box.querySelectorAll('.ttk i').forEach((e,i)=>e.classList.toggle('on',i<=n));
  q('.kmb').style.display=n?'':'none';q('.lwt').style.visibility=n===LANGKAH.length-1?'hidden':'';q('.pri').textContent=n===LANGKAH.length-1?'Mulai':'Lanjut';
}
function buka(){asal=document.activeElement;n=0;gambar();box.classList.add('on');q('.pri').focus();}
function tutup(){box.classList.remove('on');try{localStorage.setItem(KUNCI,'1')}catch(e){}if(asal&&asal.focus)asal.focus();}
q('.lwt').onclick=tutup;q('.kmb').onclick=()=>{n--;gambar();};q('.pri').onclick=()=>{if(n===LANGKAH.length-1)tutup();else{n++;gambar();}};
addEventListener('keydown',e=>{if(!box.classList.contains('on'))return;
  if(e.key==='Escape'){e.stopPropagation();tutup();}
  else if(e.key==='Tab'){const b=[...box.querySelectorAll('button')].filter(x=>x.offsetParent&&x.style.visibility!=='hidden');const i=b.indexOf(document.activeElement);e.preventDefault();b[(i+(e.shiftKey?-1:1)+b.length)%b.length].focus();}
},true);
const tt=document.getElementById('t-tentang');
if(tt){tt.insertAdjacentHTML('afterbegin','<button type="button" id="btn-pnd">Panduan</button>');document.getElementById('btn-pnd').onclick=buka;}
/* Bila penyimpanan tidak tersedia, panduan tidak dimunculkan sendiri supaya tidak berulang di tiap kunjungan. */
let baru=false;try{baru=!localStorage.getItem(KUNCI);}catch(e){}
/* Tunggu layar pembuka selesai supaya tidak bertumpuk. */
if(baru){if(window.pembukaAktif)addEventListener('pembuka-selesai',buka,{once:true});else buka();}
})();
