/* Hub Output Magang di halaman depan: 6 tombol kategori, video pembuka (lapisan penuh layar) dan video penutup.
   Data dari hub/data_hub.js (dibuat bangun_hub.py). Sumber: PETA SURVEI\hub\aset\. */
(()=>{
const H=window.HUB||{kategori:[],item:[],config:{}};
const C=H.config||{};
const KUNCI='hub-pembuka-dilihat';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ytId=s=>/^[A-Za-z0-9_-]{6,20}$/.test(String(s||'').trim())?String(s).trim():'';
const idBuka=ytId(C.video_pembuka_youtube_id),idTutup=ytId(C.video_penutup_youtube_id);
const PUTAR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>';

/* ---------- Output Magang ---------- */
const wadah=document.getElementById('hub-output');
if(wadah){
  const jml=k=>H.item.filter(i=>i.kat===k).length;
  wadah.className='hub-sek';
  wadah.innerHTML='<h2 id="hub-j">Output magang</h2><nav class="hub-grid" aria-labelledby="hub-j">'+H.kategori.map(k=>{const n=jml(k.id);
    return `<a class="hub-kat${n?' ada':''}" href="${esc(k.id)}/index.html"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true">${k.ikon}</svg></span><div><b>${esc(k.nama)}</b><span>${n?n+' item':'Belum ada item'}</span></div></a>`;}).join('')+
    '</nav><button type="button" class="hub-ulang" id="hub-ulang">'+PUTAR+'Putar video pembuka</button>';
}

/* ---------- Video penutup (paling bawah panel) ---------- */
const pen=document.getElementById('hub-penutup');
if(pen){
  pen.className='hub-sek';
  pen.innerHTML='<h2>Video penutup</h2><div class="hub-pen" id="hub-pen"></div>';
  const kot=pen.querySelector('#hub-pen');
  if(!idTutup){kot.innerHTML=`<div class="ph"><i>${PUTAR}</i><b>Video penutup menyusul</b></div>`;}
  else{
    kot.innerHTML=`<button type="button" aria-label="Putar video penutup" style="background-image:url('https://i.ytimg.com/vi/${idTutup}/hqdefault.jpg')"><span class="ph"><i>${PUTAR}</i><b>Putar video penutup</b></span></button>`;
    kot.querySelector('button').onclick=()=>{kot.innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${idTutup}?autoplay=1&rel=0&playsinline=1" title="Video penutup" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;};
  }
}

/* ---------- Video pembuka ---------- */
let lap=null,hitung=null,asal=null,bisu=true;
function simpan(){try{localStorage.setItem(KUNCI,'1')}catch(e){}}
function tutup(){
  if(!lap)return;simpan();clearInterval(hitung);removeEventListener('message',pesan);document.removeEventListener('keydown',tombol,true);
  const l=lap;lap=null;l.classList.add('tutup');setTimeout(()=>l.remove(),400);
  if(asal&&asal.focus)asal.focus();
}
function kirim(func){const f=lap&&lap.querySelector('iframe');if(f&&f.contentWindow)f.contentWindow.postMessage(JSON.stringify({event:'command',func,args:[]}),'*');}
function pesan(e){
  if(!/youtube(-nocookie)?\.com$/.test((()=>{try{return new URL(e.origin).hostname}catch(x){return ''}})()))return;
  let d;try{d=typeof e.data==='string'?JSON.parse(e.data):e.data}catch(x){return}
  const st=d&&(d.event==='onStateChange'?d.info:(d.info&&d.info.playerState));
  if(st===0)tutup();
}
function tombol(e){if(e.key==='Escape'){e.preventDefault();tutup();}
  if(e.key==='Tab'&&lap){const b=[...lap.querySelectorAll('button')];const i=b.indexOf(document.activeElement);
    if(e.shiftKey&&i<=0){e.preventDefault();b[b.length-1].focus();}else if(!e.shiftKey&&i===b.length-1){e.preventDefault();b[0].focus();}}}
function setSuara(){const b=lap&&lap.querySelector('.sr');if(!b)return;
  b.setAttribute('aria-pressed',String(!bisu));
  b.innerHTML=(bisu?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M22 9l-6 6M16 9l6 6"/></svg><span>Nyalakan suara</span>'
                   :'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg><span>Matikan suara</span>');
  b.setAttribute('aria-label',bisu?'Nyalakan suara video':'Matikan suara video');}
function buka(dariTombol){
  if(lap)return;asal=dariTombol||null;bisu=true;
  lap=document.createElement('div');lap.id='hub-vp';lap.setAttribute('role','dialog');lap.setAttribute('aria-modal','true');lap.setAttribute('aria-label','Video pembuka');
  const isi=idBuka
    ?`<iframe src="https://www.youtube-nocookie.com/embed/${idBuka}?autoplay=1&mute=1&playsinline=1&rel=0&controls=0&enablejsapi=1" title="Video pembuka" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`
    :'<div class="ph"><em>Output Magang 2026</em><b>Video pembuka (30–60 detik) menyusul</b><span id="hub-hm">Tertutup otomatis dalam 5 detik</span></div>';
  lap.innerHTML=`<div class="kend"><button type="button" class="sr"></button><button type="button" class="lw">Lewati<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l8 7-8 7M14 5l5 7-5 7"/></svg></button></div><div class="kot">${isi}</div>`;
  document.body.appendChild(lap);setSuara();
  lap.querySelector('.lw').onclick=tutup;
  lap.querySelector('.sr').onclick=()=>{bisu=!bisu;kirim(bisu?'mute':'unMute');if(!bisu)kirim('playVideo');setSuara();};
  document.addEventListener('keydown',tombol,true);
  if(idBuka){addEventListener('message',pesan);const f=lap.querySelector('iframe');f.addEventListener('load',()=>{try{f.contentWindow.postMessage(JSON.stringify({event:'listening',id:1,channel:'widget'}),'*')}catch(e){}});}
  else{let s=5;const hm=lap.querySelector('#hub-hm');hitung=setInterval(()=>{s--;if(s<=0){tutup();return;}hm.textContent='Tertutup otomatis dalam '+s+' detik';},1000);}
  lap.querySelector('.lw').focus({preventScroll:true});
}
window.hubVideoPembuka=buka;
const ul=document.getElementById('hub-ulang');if(ul)ul.onclick=()=>buka(ul);
let sudah=false;try{sudah=localStorage.getItem(KUNCI)==='1'}catch(e){}
const tenang=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!sudah&&!tenang)buka(null);
})();
