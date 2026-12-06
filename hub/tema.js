/* Tombol tema cerah/gelap di halaman Output Magang (kunci localStorage sama dengan WebGIS: tema-peta). */
(()=>{
const b=document.getElementById('theme');if(!b)return;
function set(t){document.documentElement.dataset.theme=t;try{localStorage.setItem('tema-peta',t)}catch(e){}
  const d=t==='dark';
  b.innerHTML=(d?'<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>':'<svg class="i" viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>')+'<span>'+(d?'Tema cerah':'Tema gelap')+'</span>';
  b.setAttribute('aria-label',d?'Ganti ke tema cerah':'Ganti ke tema gelap');b.title=b.getAttribute('aria-label');}
set(document.documentElement.dataset.theme==='dark'?'dark':'light');
b.onclick=()=>set(document.documentElement.dataset.theme==='dark'?'light':'dark');
})();
