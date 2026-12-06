/* "Output terkait" di panel kiri halaman lokasi. Pakai: <div id="hub-terkait" data-lokasi="sako"></div>
   lalu <script src="../hub/hub_terkait.js"></script>. Data dimuat dari data_hub.js di folder yang sama.
   Sumber: PETA SURVEI\hub\aset\ (disalin oleh bangun_hub.py). */
(()=>{
const el=document.getElementById('hub-terkait');if(!el)return;
const dasar=document.currentScript.src;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
document.head.insertAdjacentHTML('beforeend','<style>#hub-terkait{margin-top:18px}#hub-terkait ul{list-style:none;margin:0;padding:0;display:grid;gap:6px}'+
  '#hub-terkait a{display:flex;flex-direction:column;gap:1px;padding:8px 11px;border:1px solid var(--line);border-radius:10px;background:var(--panel);color:var(--ink);text-decoration:none;transition:border-color .15s}'+
  '#hub-terkait a:hover{border-color:var(--acc)}#hub-terkait a:focus-visible{outline:2px solid var(--hi);outline-offset:2px}'+
  '#hub-terkait a b{font-size:12.5px;line-height:1.3}#hub-terkait a span{font-size:11px;color:var(--muted)}#hub-terkait p{margin:0}</style>');
function tampil(){
  const H=window.HUB||{kategori:[],item:[]};const lok=el.dataset.lokasi;
  const nm=Object.fromEntries((H.kategori||[]).map(k=>[k.id,k.nama]));
  const it=(H.item||[]).filter(i=>(i.lokasi||[]).includes(lok));
  el.innerHTML='<h2>Output terkait</h2>'+(it.length
    ?'<ul>'+it.map(i=>`<li><a href="${esc(new URL('../'+i.url,dasar).href)}"><b>${esc(i.judul)}</b><span>${esc(nm[i.kat]||i.kat)} · ${esc(i.tanggal_teks)}</span></a></li>`).join('')+'</ul>'
    :'<p class="note">Belum ada output terkait.</p>');
}
if(window.HUB)tampil();
else{const s=document.createElement('script');s.src=new URL('data_hub.js',dasar).href;s.onload=tampil;s.onerror=()=>{s.remove();tampil();};document.head.appendChild(s);}
})();
