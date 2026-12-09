/* Fitur tambahan: Pemeriksaan nama, penggaris jarak/luas, profil ketinggian DTM, cetak PDF.
   Memakai variabel global dari index.html: map, TOP, markers, KCOL, dtmAt, toUTM, fmt, esc. */
(function(){
'use strict';
const $=s=>document.querySelector(s);
const css=`
.qc-sum{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:4px 0 10px}
.qc-sum div{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:7px 8px}
.qc-sum b{display:block;font-size:17px;font-weight:800}
.qc-sum span{font-size:11px;color:var(--muted)}
.qc-f{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}
.qc-f button{border:1px solid var(--line);background:var(--panel);color:var(--ink);border-radius:20px;padding:3px 10px;font-size:12px;font-weight:600;cursor:pointer}
.qc-f button[aria-pressed=true]{background:var(--acc);color:var(--acc-ink);border-color:var(--acc)}
ul.qc{list-style:none;margin:0;padding:0;display:grid;gap:6px}
ul.qc li{background:var(--panel);border:1px solid var(--line);border-left:4px solid var(--acc);border-radius:10px;padding:8px 10px;cursor:pointer}
ul.qc li.lv2{border-left-color:#5fb39f}ul.qc li.lv3{border-left-color:#8a9391}
ul.qc li:hover,ul.qc li:focus{border-color:var(--acc);outline:none}
ul.qc b{font-size:13px}ul.qc .k{font-size:11px;color:var(--muted)}
ul.qc .m{font-size:12px;margin-top:3px}
ul.qc .m em{font-style:normal;font-weight:700;color:var(--acc)}
.qc-ok{background:var(--acc-soft);border-radius:10px;padding:10px;font-size:12.5px}
/* alat */
.tools{display:flex;flex-direction:column;background:var(--panel);border-radius:10px;box-shadow:var(--shadow);overflow:hidden}
.tools button{all:unset;box-sizing:border-box;width:34px;height:34px;display:grid;place-items:center;color:var(--ink);cursor:pointer;border-bottom:1px solid var(--line)}
.tools button:last-child{border-bottom:0}
.tools button:hover{background:var(--panel2)}
.tools button[aria-pressed=true]{background:var(--acc);color:var(--acc-ink)}
.tools button:focus-visible{outline:2px solid var(--hi);outline-offset:-2px}
.tools svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#mbox{position:absolute;left:50%;transform:translateX(-50%);bottom:14px;z-index:1100;background:var(--panel);color:var(--ink);border-radius:12px;box-shadow:var(--shadow);padding:8px 10px 8px 12px;display:none;align-items:center;gap:10px;font-size:12.5px;max-width:calc(100% - 24px)}
#mbox.on{display:flex}
#mbox .v{font-weight:800;font-size:14px;font-variant-numeric:tabular-nums}
#mbox .h{color:var(--muted);font-size:11.5px}
#mbox button{border:1px solid var(--line);background:var(--panel2);color:var(--ink);border-radius:8px;padding:4px 9px;font-size:12px;font-weight:600;cursor:pointer}
#mbox button.pri{background:var(--acc);color:var(--acc-ink);border-color:var(--acc)}
#prof{position:absolute;left:12px;right:12px;bottom:12px;z-index:1100;background:var(--panel);color:var(--ink);border-radius:14px;box-shadow:var(--shadow);padding:10px 12px;display:none;max-width:760px;margin:0 auto}
#prof.on{display:block}
#prof .hd{display:flex;align-items:center;gap:10px;font-size:12px;margin-bottom:4px;flex-wrap:wrap}
#prof .hd b{font-size:13px}
#prof .hd .st{color:var(--muted)}
#prof .hd button{margin-left:auto;border:1px solid var(--line);background:var(--panel2);color:var(--ink);border-radius:8px;padding:3px 9px;font-size:12px;font-weight:600;cursor:pointer}
#prof svg{display:block;width:100%;height:150px}
#prof .tt{font-size:11.5px;color:var(--muted);min-height:16px;font-variant-numeric:tabular-nums}
.leaflet-container.measuring{cursor:crosshair}
.mlbl{background:var(--panel);color:var(--ink);border:0;border-radius:4px;padding:1px 5px;font-size:11px;font-weight:700;box-shadow:0 1px 3px rgba(0,0,0,.3);white-space:nowrap}
.mlbl::before{display:none}
nav[role=tablist]{gap:2px;padding:8px 6px}nav[role=tablist] button{gap:4px;padding:8px 3px;font-size:12.5px;min-width:0;white-space:nowrap}nav[role=tablist] button svg{width:15px;height:15px;flex:none}
#prof{bottom:34px}#prof svg{overflow:hidden}
@media screen and (min-width:761px){#mbox{left:350px;right:66px;width:fit-content;bottom:auto;top:14px;transform:none;max-width:none}#map:has(#prof.on) #loc,#map:has(#prof.on) #info{display:none!important}}
@media screen and (max-width:760px){
#mbox{left:8px;right:8px;bottom:34px;transform:none;max-width:none;font-size:12px;padding:6px 8px}#mbox>div{flex:1;min-width:0}#mbox .h{font-size:10.5px;line-height:1.25}
.measuring #info,.measuring #loc,.measuring #mleg,#map:has(#prof.on) #info,#map:has(#prof.on) #mleg,#map:has(#prof.on) #loc,#map:has(#prof.on) .north{display:none!important}
.measuring .north{margin-bottom:92px!important}
#prof{left:6px;right:6px;bottom:34px;height:min(40vh,62%);display:none;flex-direction:column;border-radius:14px}#prof.on{display:flex}#prof svg{flex:1;min-height:0;height:auto}#prof .hd{gap:4px 8px}#prof .hd .st{flex-basis:100%;order:3}
}
/* cetak: bingkai peta di kiri, kolom keterangan di kanan (di luar peta). Ukuran dalam px CSS: 283 x 196 mm = 1069 x 740. */
#kol{display:none}
@page{size:A4 landscape;margin:0}
body.printing{--k0:#fff;--k1:#17201f;--k2:#36413f;--k3:#4b5755;--kg:#b9c3c0;background:var(--k0)!important}
:root[data-theme="dark"] body.printing{--k0:#0f1514;--k1:#eef4f2;--k2:#cfdad7;--k3:#a9b8b5;--kg:#3b4846}
body.printing::before{content:"";position:fixed;inset:0;background:var(--k0);-webkit-print-color-adjust:exact;print-color-adjust:exact}
body.printing #app{position:relative;padding:26px 0 0 27px}
body.printing #kol{display:flex;flex-direction:column;gap:7px;position:fixed;left:789px;top:26px;width:306px;height:738px;box-sizing:border-box;background:var(--k0);color:var(--k1);z-index:1500;font-size:var(--fs,9.4px);line-height:1.28;-webkit-print-color-adjust:exact;print-color-adjust:exact}
#kol h1{margin:0;font-size:17px;line-height:1.15;font-weight:800;letter-spacing:-.01em}
#kol .sb{font-size:9.6px;white-space:nowrap;color:var(--k3);margin-top:2px}
#kol .blk{border-top:1px solid var(--kg);padding-top:6px}
#kol .as{display:flex;align-items:center;gap:14px}
#kol .as .ut{flex:none;text-align:center;font-weight:800;font-size:10px;line-height:1.1}#kol .as .ut svg{display:block;width:22px;height:29px;margin:0 auto;transform:rotate(var(--ut,0deg))}
#kol .as b.s{display:block;font-size:14px;font-weight:800}
#kol .bl{border:1.6px solid var(--k1);border-top:0;height:6px;box-sizing:border-box;margin-top:3px}
#kol .lbb{display:flex;justify-content:space-between;font-size:8.5px}
#kol h2{margin:0 0 3px;font-size:11px;font-weight:800;text-transform:none;letter-spacing:0;color:var(--k1)}
#kol .leg{columns:var(--kl,2);column-gap:10px}
#kol .simb{font-size:.82em;line-height:1.25;margin-top:2px;opacity:.8}
#kol .gp{break-inside:avoid-column}
#kol .gp.pj{break-inside:auto}
#kol h4{margin:3px 0 1px;font-size:calc(var(--fs,9.4px)*.94);font-weight:800;color:var(--k3);break-after:avoid-column;text-transform:none;letter-spacing:0}
#kol .gp:first-child h4{margin-top:0}
#kol .r{display:flex;align-items:center;gap:5px;padding:.6px 0;break-inside:avoid-column}
#kol .r span:last-child{min-width:0;overflow-wrap:anywhere}
#kol .sw{width:11px;height:8px;flex:none;border:.6px solid var(--k3);border-radius:1.5px;margin:0}
#kol .badge{width:11px;height:11px;flex:none}#kol .badge svg{width:7px;height:7px}
#kol .ln{width:18px;flex:none;border-top-width:2px}
#kol .rmp{height:8px;border-radius:2px;background:linear-gradient(90deg,#0000ff,#00a2ff,#00ffa0,#3cdc00,#ffff00,#ff9a00,#ff0000)}
#kol .rl{display:flex;justify-content:space-between}
#kol .kt{font-size:8.8px;color:var(--k2)}#kol .kt b{color:var(--k1)}
#kol .ix svg{display:block;width:146px;height:auto;color:var(--k1)}
#kol .bwh{display:flex;gap:12px;align-items:flex-start}#kol .bwh>div{min-width:0}#kol .bwh .ix{flex:none}
#kol .pbt{display:flex;flex-direction:column;align-items:center;text-align:center;gap:3px}#kol .pbt .lk{--h:34px;--p:4px;width:100%;column-gap:6px}#kol .pbt .ub{border-radius:8px}#kol .pbt .pt{font-size:6.5px;margin-top:3px;color:var(--k1)}#kol .pbt .ub{box-shadow:0 1px 3px rgba(0,0,0,.25)!important}
#kol .pbt span{font-size:8.8px;line-height:1.3}#kol .pbt small{display:block;font-size:8px;color:var(--k3)}
body.printing #map{position:relative!important;width:708px!important;height:698px!important;margin:20px!important;flex:none!important}
#grt{display:none}
body.printing #grt{display:block;position:fixed;left:27px;top:26px;width:748px;height:738px;z-index:1400;pointer-events:none;color:var(--k1);overflow:visible;-webkit-print-color-adjust:exact;print-color-adjust:exact}
#grt text,#kol .ix text.kr{font-family:"Plus Jakarta Sans",system-ui,sans-serif;font-weight:600;fill:currentColor}
body.printing #side{display:none!important}
body.printing #mleg,body.printing #info,body.printing #loc,body.printing #cart,body.printing .north,body.printing .skl,body.printing .leaflet-popup{display:none!important}
@media print{
  html{background:#fff}html:has(body.printing){background:#fff}:root[data-theme="dark"]:has(body.printing){background:#0f1514}
  html,body{overflow:visible!important;height:auto!important}
  *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
  #side,#toggle,#theme,.tools,.leaflet-control-zoom,#mbox,#prof,#lb{display:none!important}
  #app{display:block!important;height:auto!important;overflow:visible!important}
  #ctk{display:none!important}
  .leaflet-control-attribution{font-size:7.5px!important}
}
#qc-list li.qc-nol{display:flex;flex-direction:column;align-items:center;gap:6px;padding:26px 16px;text-align:center;cursor:default;border:1px solid var(--line);background:var(--panel);border-radius:var(--r)}.qc-nol svg{width:40px;height:40px;fill:none;stroke:var(--acc);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.qc-nol b{font-size:14.5px}.qc-nol span{color:var(--muted);font-size:12.5px}
`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');

/* ================= 1. Tab panel ================= */
const nav=$('nav[role=tablist]');
nav.querySelectorAll('button').forEach(b=>b.onclick=()=>{nav.querySelectorAll('button').forEach(x=>x.setAttribute('aria-selected',x===b));document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('on',t.id==='t-'+b.dataset.t));});

/* ================= 2–4. Alat di peta ================= */
const ICO={jarak:'<path d="M3 17L17 3l4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>',luas:'<path d="M4 7l7-4 9 5-2 10-9 3-5-6z"/>',profil:'<path d="M2 19l6-9 4 5 3-4 7 8z"/><path d="M2 21h20"/>',cetak:'<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>'};
const TIP={jarak:'Ukur jarak',luas:'Ukur luas',profil:'Profil ketinggian (DTM)',cetak:'Cetak / simpan PDF'};
const TC=L.control({position:'topleft'});TC.onAdd=()=>{const d=L.DomUtil.create('div','tools');
  d.innerHTML=Object.keys(ICO).map(k=>`<button type="button" data-m="${k}" aria-pressed="false" title="${TIP[k]}" aria-label="${TIP[k]}"><svg viewBox="0 0 24 24">${ICO[k]}</svg></button>`).join('');
  L.DomEvent.disableClickPropagation(d);return d;};TC.addTo(map);
$('#map').insertAdjacentHTML('beforeend','<div id="mbox" role="status"></div><div id="prof" role="region" aria-label="Profil ketinggian"></div>');
const mbox=$('#mbox'),prof=$('#prof');
let mode=null,pts=[],grp=L.layerGroup().addTo(map),hoverM=null,profRO=null;
const utm=ll=>toUTM(ll.lat,ll.lng);
const segLen=(a,b)=>{const p=utm(a),q=utm(b);return Math.hypot(q[0]-p[0],q[1]-p[1]);};
const lenOf=P=>P.reduce((s,p,i)=>i?s+segLen(P[i-1],p):0,0);
const areaOf=P=>{if(P.length<3)return 0;const U=P.map(utm);let s=0;U.forEach((p,i)=>{const q=U[(i+1)%U.length];s+=p[0]*q[1]-q[0]*p[1];});return Math.abs(s)/2;};
const fLen=m=>m>=1000?fmt(m/1000,2)+' km':fmt(m,1)+' m';
const fArea=a=>a>=10000?fmt(a/10000,2)+' ha ('+fmt(a,0)+' m²)':fmt(a,0)+' m²';
function setMode(m){
  mode=(mode===m)?null:m;pts=[];grp.clearLayers();prof.classList.remove('on');
  document.querySelectorAll('.tools button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===mode));
  map.getContainer().classList.toggle('measuring',!!mode);
  L.Popup.prototype.options.autoPan=!mode; // peta tidak bergeser saat mengukur
  if(mode)map.doubleClickZoom.disable();else map.doubleClickZoom.enable();
  map.closePopup();drawM();
}
function drawM(){
  grp.clearLayers();
  if(!mode){mbox.classList.remove('on');return;}
  const col='#e8590c';
  if(pts.length>1){if(mode==='luas'&&pts.length>2)L.polygon(pts,{color:col,weight:2.5,fillColor:col,fillOpacity:.18,interactive:false}).addTo(grp);
    else L.polyline(pts,{color:col,weight:3,dashArray:mode==='profil'?null:'6 5',interactive:false}).addTo(grp);}
  pts.forEach((p,i)=>L.circleMarker(p,{radius:4.5,color:'#fff',weight:2,fillColor:col,fillOpacity:1,interactive:false}).addTo(grp));
  if(mode==='jarak'&&pts.length>1){let acc=0;pts.forEach((p,i)=>{if(!i)return;acc+=segLen(pts[i-1],p);L.tooltip({permanent:true,direction:'right',offset:[6,0],className:'mlbl'}).setLatLng(p).setContent(fLen(acc)).addTo(grp);});}
  const H={jarak:'Ketuk/klik titik-titik di peta.',luas:'Ketuk/klik minimal 3 titik sudut.',profil:'Ketuk/klik titik awal dan akhir (boleh berbelok).'}[mode];
  let v='';if(mode==='jarak'||mode==='profil')v=pts.length>1?fLen(lenOf(pts)):'–';
  if(mode==='luas')v=pts.length>2?fArea(areaOf(pts))+' · keliling '+fLen(lenOf(pts.concat([pts[0]]))):'–';
  mbox.innerHTML=`<div><div class="v">${v}</div><div class="h">${H}</div></div>${pts.length?'<button type="button" data-a="undo">Urungkan</button>':''}${mode==='profil'&&pts.length>1?'<button type="button" class="pri" data-a="prof">Buat profil</button>':''}<button type="button" data-a="hapus">${pts.length?'Hapus':'Tutup'}</button>`;
  mbox.classList.add('on');
  L.DomEvent.disableClickPropagation(mbox);
  mbox.querySelectorAll('button').forEach(b=>b.onclick=e=>{const a=b.dataset.a;if(a==='undo'){pts.pop();drawM();}else if(a==='hapus'){if(pts.length){pts=[];prof.classList.remove('on');drawM();}else setMode(mode);}else if(a==='prof')makeProfile();});
}
document.querySelectorAll('.tools button').forEach(b=>b.onclick=()=>{if(b.dataset.m==='cetak'){if(mode)setMode(mode);printMap();return;}setMode(b.dataset.m);});
/* Setiap klik di peta (peta kosong, poligon digitasi, atau titik) membuka popup; saat alat aktif,
   letak popup itu dipakai sebagai titik ukur lalu popup ditutup. */
map.on('popupopen',e=>{if(!mode)return;pts.push(e.popup.getLatLng());setTimeout(()=>{map.closePopup();drawM();},0);});
addEventListener('keydown',e=>{if(e.key==='Escape'&&mode)setMode(mode);});

/* Dipakai keadaan.js: baca dan pulihkan ukuran yang sedang dibuat. */
window.keadaanUkur=()=>({mode,pts:pts.map(p=>[p.lat,p.lng]),profil:prof.classList.contains('on')});
window.pulihkanUkur=s=>{if(!s){if(mode)setMode(mode);return;}if(!['jarak','luas','profil'].includes(s.mode))return;if(mode!==s.mode)setMode(s.mode);pts=s.pts.filter(p=>isFinite(p[0])&&isFinite(p[1])).map(p=>L.latLng(p[0],p[1]));drawM();if(s.profil&&s.mode==='profil'&&pts.length>1)makeProfile();};

/* ---- Profil ---- */
async function makeProfile(){
  const cek=k=>document.getElementById(k).checked,pakaiDemnas=cek('c-demnas')&&!cek('c-dtm'),SB=pakaiDemnas?'DEMNAS':'DTM';
  const P=pts.slice();const total=lenOf(P);if(total<=0)return;
  const N=Math.min(400,Math.max(40,Math.round(total/2)));const step=total/N;
  prof.innerHTML='<div class="hd"><b>Profil ketinggian</b><span class="st">Membaca '+SB+'…</span></div>';if(innerWidth<=760&&typeof setMin==='function')setMin(true);prof.classList.add('on');mbox.classList.remove('on');
  L.DomEvent.disableClickPropagation(prof);L.DomEvent.disableScrollPropagation(prof);
  const U=P.map(utm);const seg=[];let acc=0;for(let i=1;i<U.length;i++){const l=Math.hypot(U[i][0]-U[i-1][0],U[i][1]-U[i-1][1]);seg.push([acc,l,i]);acc+=l;}
  const S=[];for(let k=0;k<=N;k++){const d=k*step;let s=seg.find(x=>d<=x[0]+x[1])||seg[seg.length-1];const t=s[1]?(d-s[0])/s[1]:0;const a=P[s[2]-1],b=P[s[2]];
    const ll=L.latLng(a.lat+(b.lat-a.lat)*t,a.lng+(b.lng-a.lng)*t);S.push({d,ll,z:await (pakaiDemnas?demnasAt:dtmAt)(ll)});}
  const V=S.filter(s=>s.z!=null);
  if(!V.length){prof.innerHTML='<div class="hd"><b>Profil ketinggian</b><span class="st">Garis berada di luar cakupan '+SB+'.</span><button type="button">Tutup</button></div>';prof.querySelector('button').onclick=()=>{prof.classList.remove('on');drawM();};return;}
  const zmin=Math.min(...V.map(s=>s.z)),zmax=Math.max(...V.map(s=>s.z));let up=0,dn=0;for(let i=1;i<V.length;i++){const dz=V[i].z-V[i-1].z;dz>0?up+=dz:dn-=dz;}
  let W=700,H=150;const ml=40,mr=22,mt=10,mb=22;const lo=Math.floor(zmin-2),hi=Math.ceil(zmax+2);
  const X=d=>ml+(W-ml-mr)*d/total,Y=z=>mt+(H-mt-mb)*(1-(z-lo)/(hi-lo||1));
  const isi=()=>{
  let path='',area='';let pen=false;S.forEach(s=>{if(s.z==null){pen=false;return;}path+=(pen?'L':'M')+X(s.d).toFixed(1)+','+Y(s.z).toFixed(1);pen=true;});
  area='M'+X(V[0].d).toFixed(1)+','+(H-mb)+V.map(s=>'L'+X(s.d).toFixed(1)+','+Y(s.z).toFixed(1)).join('')+'L'+X(V[V.length-1].d).toFixed(1)+','+(H-mb)+'Z';
  const yt=[lo,(lo+hi)/2,hi].map(z=>`<line x1="${ml}" x2="${W-mr}" y1="${Y(z)}" y2="${Y(z)}" stroke="currentColor" opacity=".12"/><text x="${ml-5}" y="${Y(z)+3.5}" font-size="10" text-anchor="end" fill="currentColor" opacity=".7">${fmt(z,0)}</text>`).join('');
  const xt=(W<480?[0,.5,1]:[0,.25,.5,.75,1]).map(f=>`<text x="${X(total*f)+(f===1?mr-4:0)}" y="${H-6}" font-size="10" text-anchor="${f===0?'start':f===1?'end':'middle'}" fill="currentColor" opacity=".7">${fLen(total*f)}</text>`).join('');
  return `${yt}<path d="${area}" fill="#0e6b63" opacity=".18"/><path d="${path}" fill="none" stroke="#0e6b63" stroke-width="2" vector-effect="non-scaling-stroke"/><text x="4" y="${mt+8}" font-size="10" fill="currentColor" opacity=".7">m</text>${xt}<line id="pcur" y1="${mt}" y2="${H-mb}" stroke="#e8590c" stroke-width="1.5" vector-effect="non-scaling-stroke" style="display:none"/>`;};
  prof.innerHTML=`<div class="hd"><b>Profil ketinggian ${SB}</b><span class="st">${pakaiDemnas?'DEMNAS BIG ±8 m, bukan hasil survei ini · ':''}Panjang ${fLen(total)} · tinggi ${fmt(zmin,1)}–${fmt(zmax,1)} m · naik ${fmt(up,1)} m · turun ${fmt(dn,1)} m</span><button type="button" data-a="tutup" style="margin-left:6px">Tutup</button></div>
  <svg role="img" aria-label="Grafik profil ketinggian"></svg><div class="tt" id="ptt">Arahkan atau sentuh grafik untuk melihat titiknya di peta. Bagian tanpa garis berada di luar cakupan ${SB}.</div>`;
  const svg=prof.querySelector('svg'),tt=prof.querySelector('#ptt');let cur,best0=null;
  const gambar=()=>{const r=svg.getBoundingClientRect();if(!r.width||!r.height)return;W=r.width;H=r.height;svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML=isi();cur=svg.querySelector('#pcur');if(best0){cur.setAttribute('x1',X(best0.d));cur.setAttribute('x2',X(best0.d));cur.style.display='';}};
  gambar();if(profRO)profRO.disconnect();profRO=new ResizeObserver(gambar);profRO.observe(svg);
  const mv=e=>{const r=svg.getBoundingClientRect();const cx=(e.touches?e.touches[0].clientX:e.clientX)-r.left;const vx=cx/r.width*W;const d=Math.max(0,Math.min(total,(vx-ml)/(W-ml-mr)*total));
    let best=S[0];S.forEach(s=>{if(Math.abs(s.d-d)<Math.abs(best.d-d))best=s;});best0=best;cur.setAttribute('x1',X(best.d));cur.setAttribute('x2',X(best.d));cur.style.display='';
    tt.textContent=`Jarak ${fLen(best.d)} · tinggi ${best.z==null?'–':fmt(best.z,1)+' m'}`;
    if(!hoverM)hoverM=L.circleMarker(best.ll,{radius:6,color:'#fff',weight:2,fillColor:'#e8590c',fillOpacity:1,interactive:false}).addTo(grp);else hoverM.setLatLng(best.ll);};
  svg.addEventListener('mousemove',mv);svg.addEventListener('touchmove',e=>{mv(e);e.preventDefault();},{passive:false});svg.addEventListener('touchstart',mv,{passive:true});
  prof.querySelector('[data-a=tutup]').onclick=()=>{prof.classList.remove('on');hoverM=null;drawM();};
  hoverM=null;
}

/* ---- Cetak / PDF ---- */
const BINGKAI_MM=748/96*25.4;
/* ---- Koordinat geografis di pita tepi ---- */
const PL=708,PT2=698,PB=20,LANGKAH_DTK=[1,2,5,10,15,30,60,120,300,600,900,1800,3600];
/* Derajat-menit-detik dari jumlah detik busur; belahan bumi dari tandanya. */
const dms=(dtk,bujur)=>{const a=Math.abs(Math.round(dtk)),d=Math.floor(a/3600),m=Math.floor(a%3600/60),s=a%60;return `${d}°${String(m).padStart(2,'0')}'${String(s).padStart(2,'0')}"${a===0?'':bujur?(dtk<0?'W':'E'):(dtk<0?'S':'N')}`;};
let gridCetak='tepi';try{const g=localStorage.getItem('cetak-grid');if(g==='grid'||g==='mati')gridCetak=g;}catch(e){}
window.keadaanGrid=g=>{if(g===undefined)return gridCetak;gridCetak=g==='grid'||g==='mati'?g:'tepi';try{localStorage.setItem('cetak-grid',gridCetak)}catch(e){}return gridCetak;};
/* Titik potong meridian/paralel dengan satu sisi bingkai, dari proyeksi peta (ikut arah peta). */
function potong(sisi,bujur,lk){
  const n=236,o=[],pt=u=>sisi==='atas'?[u*PL,0]:sisi==='bawah'?[u*PL,PT2]:sisi==='kiri'?[0,u*PT2]:[PL,u*PT2];
  const nilai=u=>{const l=map.containerPointToLatLng(L.point(pt(u)));return (bujur?l.lng:l.lat)*3600;};
  let a=nilai(0);for(let i=1;i<=n;i++){const b=nilai(i/n),lo=Math.min(a,b),hi=Math.max(a,b);for(let k=Math.ceil(lo/lk);k*lk<=hi;k++){if(a===b||(k*lk===a&&i>1))continue;const u=(i-1+(k*lk-a)/(b-a))/n;o.push({v:k*lk,p:u*(sisi==='atas'||sisi==='bawah'?PL:PT2)});}a=b;}
  return o;
}
function gambarKoordinat(){
  let E=$('#grt');if(!E){document.body.insertAdjacentHTML('beforeend','<svg id="grt" viewBox="0 0 748 738" aria-hidden="true"></svg>');E=$('#grt');}
  const bingkai=`<rect x=".4" y=".4" width="747.2" height="737.2" fill="none" stroke="currentColor" stroke-width=".7"/><rect x="${PB-.6}" y="${PB-.6}" width="${PL+1.2}" height="${PT2+1.2}" fill="none" stroke="currentColor" stroke-width="1.2"/>`;
  E.removeAttribute('data-lk');if(gridCetak==='mati'){E.innerHTML=bingkai;return;}
  const h=(window.arahPeta?window.arahPeta():0)*Math.PI/180,tegak=Math.abs(Math.cos(h))>=Math.SQRT1_2;
  /* Atas-bawah memuat meridian, kiri-kanan paralel; ditukar bila peta diputar lebih dari 45 derajat. */
  const S=['atas','bawah','kiri','kanan'].map(s=>[s,(s==='atas'||s==='bawah')===tegak]);
  const lk=LANGKAH_DTK.find(k=>S.every(([s,b])=>potong(s,b,k).length<=6))||3600;E.dataset.lk=lk;
  let t='',g='';const data=[];
  for(const [s,b] of S)for(const {v,p} of potong(s,b,lk)){
    const x=s==='kiri'?PB:s==='kanan'?PB+PL:PB+p,y=s==='atas'?PB:s==='bawah'?PB+PT2:PB+p,dx=s==='kiri'?-1:s==='kanan'?1:0,dy=s==='atas'?-1:s==='bawah'?1:0;
    data.push([s,b?1:0,v,+p.toFixed(2)]);
    t+=`<line x1="${(x+dx*6).toFixed(2)}" y1="${(y+dy*6).toFixed(2)}" x2="${(x-dx*3).toFixed(2)}" y2="${(y-dy*3).toFixed(2)}" stroke="currentColor" stroke-width=".8"/>`;
    if(p<28||p>(dx?PT2:PL)-28)continue;
    const tx=x+dx*12.5,ty=y+dy*12.5;
    t+=`<text x="${tx.toFixed(2)}" y="${ty.toFixed(2)}" font-size="7.6" text-anchor="middle" dominant-baseline="central"${dx?` transform="rotate(${dx<0?-90:90} ${tx.toFixed(2)} ${ty.toFixed(2)})"`:''}>${dms(v,b)}</text>`;
  }
  if(gridCetak==='grid'){
    const B=map.getBounds(),q=(la,lo)=>{const c=map.latLngToContainerPoint([la/3600,lo/3600]);return `${(c.x+PB).toFixed(1)} ${(c.y+PB).toFixed(1)}`;},w=B.getWest()*3600,e=B.getEast()*3600,u=B.getNorth()*3600,d=B.getSouth()*3600;
    for(let k=Math.ceil(w/lk);k*lk<=e;k++)g+=`<path d="M${q(u,k*lk)}L${q(d,k*lk)}"/>`;for(let k=Math.ceil(d/lk);k*lk<=u;k++)g+=`<path d="M${q(k*lk,w)}L${q(k*lk,e)}"/>`;
    g=`<clipPath id="grk"><rect x="${PB}" y="${PB}" width="${PL}" height="${PT2}"/></clipPath><g clip-path="url(#grk)" fill="none" stroke="currentColor" stroke-width=".5" opacity=".4">${g}</g>`;
  }
  E.innerHTML=g+bingkai+t;E.dataset.titik=JSON.stringify(data);
}
/* Peta indeks: bingkai, centang, dan label kecil di tepinya. Skala sama dengan peta indeks di layar (180 x 116). */
function indeksKoordinat(lo){
  const I=window.INDEKS,x0=I.x0,y0=I.y0,sk=I.s,deret=(a,b)=>{const o=[];for(let v=Math.ceil(a+.1);v<=b-.1;v++)o.push(v);return o;},X=o=>6+(o-x0)*sk,Y=a=>110-(a-y0)*sk,isi=lo.innerHTML.replace(/<text[^>]*>Peta indeks[^<]*<\/text>/,'');
  let t='<rect x="0" y="16" width="180" height="100" fill="none" stroke="currentColor" stroke-width=".9"/>';
  if(gridCetak!=='mati'){for(const o of deret(I.x0,I.x1))t+=`<line x1="${X(o)}" x2="${X(o)}" y1="113" y2="119" stroke="currentColor" stroke-width=".8"/><text class="kr" x="${X(o)}" y="127" font-size="8" text-anchor="middle">${dms(o*3600,true)}</text>`;
    for(const a of deret(I.y0,I.y1)){const y=Y(a);t+=`<line x1="3" x2="-3" y1="${y}" y2="${y}" stroke="currentColor" stroke-width=".8"/><text class="kr" x="-9" y="${y}" font-size="8" text-anchor="middle" dominant-baseline="central" transform="rotate(-90 -9 ${y})">${dms(a*3600,false)}</text>`;}}
  return `<svg viewBox="-16 13 200 117" role="img" aria-label="Peta indeks Kabupaten Kutai Barat">${isi}${t}</svg>`;
}
/* Skala batang gaya RBI: dua baris ruas hitam-putih berselang, ruas di kiri nol dibagi empat, angka di tiap ruas,
   satuan di ujung kanan. Lebar dalam px CSS = ukuran di kertas (96 px per inci) pada cetak 100%. */
function bilahRBI(mpx){
  const maks=220;let d=0;
  for(let k=Math.floor(Math.log10(maks*mpx))+1;k>-3&&!d;k--)for(const m of [5,2.5,2,1]){const v=m*10**k;if(5*v/mpx<=maks){d=v;break;}}
  const km=4*d>=1000,sat=km?'km':'m',nilai=v=>{const x=km?v/1000:v;return fmt(x,Math.abs(x%1)>1e-9?(Math.abs(x*10%1)>1e-9?2:1):0);};
  const r=d/mpx,kiri=10,x0=kiri+r,lebar=kiri+5*r+40,y=10,h=3.2;let s='';
  const kotak=(x,w,baris,hitam)=>`<rect x="${x.toFixed(2)}" y="${(y+baris*h).toFixed(2)}" width="${w.toFixed(2)}" height="${h}" style="fill:var(${hitam?'--k1':'--k0'})"/>`;
  for(let i=0;i<4;i++){const x=kiri+i*r/4;s+=kotak(x,r/4,0,i%2===0)+kotak(x,r/4,1,i%2===1);}
  for(let i=0;i<4;i++){const x=x0+i*r;s+=kotak(x,r,0,i%2===1)+kotak(x,r,1,i%2===0);}
  s+=`<rect x="${kiri}" y="${y}" width="${(5*r).toFixed(2)}" height="${2*h}" fill="none" style="stroke:var(--k1)" stroke-width=".6"/>`;
  const t=(x,v)=>`<line x1="${x.toFixed(2)}" x2="${x.toFixed(2)}" y1="${y-1.6}" y2="${y}" style="stroke:var(--k1)" stroke-width=".6"/><text x="${x.toFixed(2)}" y="${y-2.6}" font-size="7.6" text-anchor="middle" style="fill:var(--k1)">${v}</text>`;
  s+=t(kiri,nilai(d))+t(x0,'0');for(let i=1;i<=4;i++)s+=t(x0+i*r,nilai(i*d));
  s+=`<text x="${(x0+4*r+9).toFixed(2)}" y="${y+2*h-.4}" font-size="7.6" style="fill:var(--k1)">${sat==='km'?'Kilometer':'Meter'}</text>`;
  return `<svg class="rbi" data-w="${lebar.toFixed(2)}" width="${lebar.toFixed(2)}" height="${y+2*h+1}" viewBox="0 0 ${lebar.toFixed(2)} ${y+2*h+1}" style="display:block;overflow:visible;margin:4px 0 0 -${kiri}px;font-family:'Plus Jakarta Sans',system-ui,sans-serif;font-weight:600">${s}</svg>`;
}
/* Garis batas area data dibuat tipis dan agak transparan selama cetak; dipulihkan sesudahnya. */
function tipiskanAoi(){
  if(typeof aoi==='undefined'||!aoi)return()=>{};const ub=[];
  const jalan=l=>{if(l.eachLayer)l.eachLayer(jalan);else if(l.setStyle&&l.options){ub.push([l,{weight:l.options.weight,dashArray:l.options.dashArray,opacity:l.options.opacity}]);l.setStyle({weight:.7,dashArray:'4 2.5',opacity:.75});}};
  jalan(aoi);return()=>ub.forEach(([l,o])=>l.setStyle(o));
}
/* Isi kolom kanan. Legenda hanya memuat jenis yang tampil di luas cetak dan lapisan yang aktif. */
function isiKolom(){
  let k=$('#kol');if(!k){k=document.createElement('section');k.id='kol';document.body.appendChild(k);}
  const B=map.getBounds(),on=id=>{const c=document.getElementById(id);return c&&c.checked;},gp=[];
  if(on('c-topo')){const ada=new Set(shown().filter(f=>B.contains([f.geometry.coordinates[1],f.geometry.coordinates[0]])).map(f=>f.properties.kelompok));
    const r=Object.keys(KCOL).filter(x=>ada.has(x)).map(x=>`<div class="r">${badge(x)}<span>${esc(x.replace(' (jalan, jembatan)',''))}</span></div>`);if(r.length)gp.push(['Titik toponimi',r]);}
  const gr=[];if(on('c-aoi'))gr.push('<div class="r"><span class="ln" style="border-top:2px dashed #0e6b63"></span><span>Batas area data</span></div>');
  if(on('c-kec'))gr.push('<div class="r"><span class="ln kc"></span><span>Batas kecamatan</span></div>');if(on('c-desa'))gr.push('<div class="r"><span class="ln ds"></span><span>Batas desa/kelurahan</span></div>');
  if(on('c-jalan'))gr.push('<div class="r"><span class="ln" style="border-top:2px dashed #b35c00"></span><span>Nama jalan</span></div>');
  if(on('c-garis'))gr.push('<div class="r"><span class="ln" style="border-top:2px solid #5a1f1c"></span><span>Garis digitasi asli</span></div>');
  if(gr.length)gp.push(['Garis',gr]);
  if(on('c-dig')&&dig){const ada=new Set();dig.eachLayer(l=>{const k=jenisOf(l.feature.properties);if(!ada.has(k)&&jenisOn(k)&&B.intersects(l.getBounds()))ada.add(k);});
    const r=jenisAda().filter(k=>ada.has(k)).map(k=>`<div class="r">${swJenis(k)}<span>${esc(JN[k].n)} (${fmt(JN[k].m2/1e4,2)} ha)</span></div>`);if(r.length){r.push(`<div class="simb">${SIMB}</div>`);gp.push(['Penggunaan lahan (luas total)',r]);}}
  if(citra&&on('c-citra'))gp.push(['Citra',['<div class="r"><span class="sw" style="background:linear-gradient(135deg,#6b7f4e,#a99f84,#3f5a3a)"></span><span>Ortofoto foto udara</span></div>']]);
  const dtmOn=on('c-dtm'),bm=$('input[name=bm]:checked'),dasar=bm&&bm.value==='esri'?' · Peta dasar © Esri':bm&&bm.value==='osm'?' · Peta dasar © OpenStreetMap':'';
  /* Skala dari lebar bingkai peta di kertas. */
  const c=map.getCenter(),lebar=748*40075016.686*Math.cos(c.lat*Math.PI/180)/(256*2**map.getZoom()),skala=lebar/(BINGKAI_MM/1000),mpx=lebar/748;
  let pj=window.bilahPilihan?window.bilahPilihan():0;if(!pj||pj/mpx>200||pj/mpx<20){const mk=150*mpx,d=10**Math.floor(Math.log10(mk));pj=[5,2,1].map(x=>x*d).find(v=>v<=mk);}
  const tj=pj>=1000?fmt(pj/1000,pj%1000?1:0)+' km':fmt(pj)+' m',ut=$('.north svg'),lo=$('#loc svg');
  k.innerHTML=`<div><h1>${esc(JUDUL)}</h1><div class="sb">Kecamatan Barong Tongkok · Kabupaten Kutai Barat · ${TAHUN}</div></div>
  <div class="blk as"><div class="ut">${ut?ut.outerHTML:''}U</div><div><b class="s">Skala 1 : ${fmt(Math.round(skala))}</b>${bilahRBI(mpx)}</div></div>
  <div class="blk lgd"><h2>Legenda</h2><div class="leg">${gp.map(([t,r])=>`<div class="gp${r.length>9?' pj':''}"><h4>${esc(t)}</h4>${r.join('')}</div>`).join('')}</div>${dtmOn?'<div style="margin-top:4px"><h4>Tinggi DTM (rentang area data)</h4><div class="rmp"></div><div class="rl"><span>102 m</span><span>155</span><span>208 m</span></div></div>':''}${on('c-demnas')?`<div style="margin-top:4px"><h4>DEMNAS (BIG, ±8 m)</h4><div class="rmp"></div><div class="rl"><span>0 m</span><span>230</span><span>460 m</span></div></div>`:''}</div>
  <div class="blk kt"><b>Proyeksi:</b> WGS 84 / UTM zona 50S (EPSG:32750)<br><b>Sistem grid:</b> Grid geografis WGS 84<br><b>Sumber:</b> Survei toponimi 4 Sep 2026 · Digitasi ortofoto 1 Des 2026 · DTM foto udara · Batas wilayah: BIG, Batas Kelurahan/Desa 1:10.000${on('c-demnas')?' · '+DEMNAS_KET:''}${dasar}<br><b>Tahun:</b> ${TAHUN}</div>
  <div class="blk bwh">${lo?`<div class="ix"><h2>Peta indeks Kab. Kutai Barat</h2>${indeksKoordinat(lo)}</div>`:''}
  <div class="pbt">${($('#info .by .lk')||{outerHTML:''}).outerHTML}<span><b>Dibuat oleh</b><span class="nmp"><i>Tim Magang Berdampak,</i> <i>PT Tortuga Xcel Dynamics</i></span></span></div></div>`;
  /* Perkecil bertahap sampai semuanya muat; langkah terakhir memakai tiga kolom lalu menyusutkan seluruh kolom. */
  const muat=()=>k.scrollHeight<=k.clientHeight+.5&&k.scrollWidth<=k.clientWidth+.5&&k.lastElementChild.getBoundingClientRect().bottom<=k.getBoundingClientRect().bottom+.5;
  k.style.zoom='';k.style.setProperty('--kl',2);k.style.setProperty('--ut',(window.arahPeta?window.arahPeta():0)+'deg');let f=9.4;k.style.setProperty('--fs',f+'px');
  while(!muat()&&f>7.2){f-=.3;k.style.setProperty('--fs',f.toFixed(1)+'px');}
  if(!muat()){const x=k.querySelector('.ix svg');if(x)x.style.width='112px';}
  if(!muat()){k.style.setProperty('--kl',3);}
  if(!muat()){let z=1;while(!muat()&&z>.6){z-=.04;k.style.height=(738/z)+'px';k.style.width=(306/z)+'px';k.style.left=(789/z)+'px';k.style.top=(26/z)+'px';k.style.zoom=z;}}
  /* Zoom kolom memperkecil isi: bilah skala diperlebar sebanding agar ukurannya di kertas tetap benar. */
  {const z=+k.style.zoom||1,b=k.querySelector('svg.rbi');if(b&&z!==1){b.setAttribute('width',(b.dataset.w/z).toFixed(2));b.setAttribute('height',(b.height.baseVal.value/z).toFixed(2));b.style.marginLeft=(-10/z)+'px';}}
  /* Contoh garis batas area data di legenda cetak ikut tipis. */
  k.querySelectorAll('.r').forEach(r=>{if(/Batas area data/.test(r.textContent)){const l=r.querySelector('.ln');if(l){l.style.borderTopWidth='1px';l.style.opacity='.75';}}});
  k.dataset.huruf=f.toFixed(1);k.dataset.muat=muat();
}
let cetak=null,temaCetak='ikut';
try{const t=localStorage.getItem('cetak-tema');if(t==='light'||t==='dark')temaCetak=t;}catch(e){}
/* Dipakai keadaan.js. */
window.keadaanCetak=t=>{if(t===undefined)return temaCetak;temaCetak=t==='light'||t==='dark'?t:'ikut';try{localStorage.setItem('cetak-tema',temaCetak)}catch(e){}return temaCetak;};
/* Panel pilihan tema sebelum mencetak. */
document.head.insertAdjacentHTML('beforeend',`<style>#ctk{position:fixed;inset:0;z-index:2600;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.4)}#ctk.on{display:flex}#ctk>div{background:var(--panel);color:var(--ink);border-radius:16px;box-shadow:var(--shadow);padding:16px 18px;width:100%;max-width:320px;font-size:13.5px}#ctk h2{margin:0 0 8px;font-size:16px;font-weight:800;text-transform:none;letter-spacing:0;color:var(--ink)}#ctk label{display:flex;gap:9px;align-items:center;padding:6px 0;cursor:pointer}#ctk .tb{display:flex;gap:8px;justify-content:flex-end;margin-top:10px}#ctk button{border:1px solid var(--line);background:var(--panel2);color:var(--ink);border-radius:9px;padding:7px 14px;font:inherit;font-weight:700;cursor:pointer}#ctk button.pri{background:var(--acc);color:var(--acc-ink);border-color:var(--acc)}#ctk button:focus-visible{outline:2px solid var(--hi);outline-offset:2px}</style>`);
document.body.insertAdjacentHTML('beforeend','<div id="ctk" role="dialog" aria-modal="true" aria-labelledby="ctk-j"><div><h2 id="ctk-j">Tema cetak</h2><label><input type="radio" name="ctk" value="ikut">Ikuti tampilan</label><label><input type="radio" name="ctk" value="light">Cerah</label><label><input type="radio" name="ctk" value="dark">Gelap</label><h2 style="margin-top:8px">Garis koordinat</h2><label><input type="radio" name="ctg" value="tepi">Tepi saja</label><label><input type="radio" name="ctg" value="grid">Grid tipis</label><label><input type="radio" name="ctg" value="mati">Mati</label><div class="tb"><button type="button" data-b>Batal</button><button type="button" class="pri" data-c>Cetak</button></div></div></div>');
const CK=$('#ctk'),tutupCtk=()=>{CK.classList.remove('on');const b=$('.tools button[data-m=cetak]');if(b)b.focus();};
CK.querySelector('[data-b]').onclick=tutupCtk;CK.onclick=e=>{if(e.target===CK)tutupCtk();};
CK.querySelector('[data-c]').onclick=()=>{const r=CK.querySelector('input[name=ctk]:checked'),g=CK.querySelector('input[name=ctg]:checked');window.keadaanCetak(r&&r.value);window.keadaanGrid(g&&g.value);tutupCtk();jalankanCetak();};
addEventListener('keydown',e=>{if(e.key==='Escape'&&CK.classList.contains('on')){e.stopPropagation();tutupCtk();}},true);
function printMap(){CK.querySelectorAll('input').forEach(r=>{r.checked=r.value===(r.name==='ctk'?temaCetak:gridCetak);});CK.classList.add('on');CK.querySelector('[data-c]').focus();}
/* Cetak lewat menu peramban tidak memberi waktu memuat ubin. map.setView membuang semua ubin (viewprereset),
   jadi di sini peta dipindah tanpa peristiwa itu dan ubin lama ditahan, diskalakan sampai cetak selesai. */
const lapisUbin=()=>{const o=[];map.eachLayer(l=>{if(l instanceof L.GridLayer)o.push(l);});return o;};
function tahanUbin(){
  const ls=lapisUbin(),reset=map._resetView;ls.forEach(l=>{l._pruneTiles=()=>{};});
  map._resetView=function(c,z){this._stop();this._moveStart(true,false);this._move(c,z);return this._moveEnd(true);};
  return ()=>{ls.forEach(l=>{delete l._pruneTiles;});if(map._resetView!==reset)delete map._resetView;};
}
/* Kanvas yang berubah ukuran di dalam beforeprint tercetak sebagai kotak putih dan menutup peta dasar,
   jadi selama cetak isinya diganti SVG yang sama. */
function kanvasJadiSvg(){
  const buat=[];
  map.eachLayer(r=>{if(!(r instanceof L.Canvas)||!r._container||!r._bounds)return;
    const b=r._bounds,uk=b.getSize(),o=[];
    for(let q=r._drawFirst;q;q=q.next){const l=q.layer,p=l.options;if(!l._parts||!l._parts.length)continue;
      const tutup=l instanceof L.Polygon,d=l._parts.filter(x=>x.length).map(x=>'M'+x.map(t=>t.x+' '+t.y).join('L')+(tutup?'Z':'')).join('');if(!d)continue;
      o.push(`<path d="${d}" fill="${p.fill?p.fillColor||p.color:'none'}" fill-opacity="${p.fillOpacity}" fill-rule="${p.fillRule||'evenodd'}" stroke="${p.stroke?p.color:'none'}" stroke-opacity="${p.opacity}" stroke-width="${p.weight}" stroke-linecap="${p.lineCap}" stroke-linejoin="${p.lineJoin}"${p.dashArray?` stroke-dasharray="${p.dashArray}"`:''}/>`);}
    const w=document.createElement('div');w.innerHTML=`<svg class="svg-cetak" viewBox="${b.min.x} ${b.min.y} ${uk.x} ${uk.y}" width="${uk.x}" height="${uk.y}" style="position:absolute;left:${b.min.x}px;top:${b.min.y}px;max-width:none">${o.join('')}</svg>`;
    const e=w.firstChild;r._container.parentNode.insertBefore(e,r._container);r._container.style.display='none';buat.push([r,e]);});
  return ()=>buat.forEach(([r,e])=>{e.remove();r._container.style.display='';});
}
/* Titik contoh di bingkai cetak yang tidak tertutup ubin peta dasar yang sudah termuat. */
function ubinKini(){
  const bm=$('input[name=bm]:checked'),l=bm&&base[bm.value];if(!l||!map.hasLayer(l))return null;
  const ada=new Set(),z=l._tileZoom,uk=l.getTileSize();
  Object.values(l._tiles).forEach(t=>{if(t.loaded&&t.coords.z===z)ada.add(t.coords.x+':'+t.coords.y);});
  return ll=>{const p=map.project(ll,z);return ada.has(Math.floor(p.x/uk.x)+':'+Math.floor(p.y/uk.y));};
}
function bolong(tutup){const s=map.getSize();let n=0;for(let i=0;i<=8;i++)for(let j=0;j<=8;j++)if(!tutup(map.containerPointToLatLng([s.x*i/8,s.y*j/8])))n++;return n;}
function siapkanCetak(ev){
  if(cetak)return cetak.ingat;
  const langsung=!!ev,tutup=langsung?ubinKini():null,lepas=langsung?tahanUbin():null;
  const c=map.getCenter(),z=map.getZoom(),tema=document.documentElement.dataset.theme;
  map.closePopup();if(temaCetak!=='ikut')document.documentElement.dataset.theme=temaCetak;document.body.classList.add('printing');if(langsung){map._sizeChanged=true;map.fire('resize');}else map.invalidateSize({animate:false});if(window.sebelumCetak)window.sebelumCetak();
  const bb=L.latLngBounds(Object.values(markers).map(m=>m.getLatLng()));aoi.eachLayer(l=>{if(l.getBounds)bb.extend(l.getBounds());});
  map.fitBounds(bb,{padding:[22,22],animate:false});
  const ingat=window.skalaCetak?window.skalaCetak(bb):'';
  /* Ubin belum ada untuk seluruh luas cetak: pakai luas yang sedang tampil, diperbesar sampai bingkai penuh. */
  if(tutup&&bolong(tutup)){const c1=map.getCenter(),z1=map.getZoom(),sn=map.options.zoomSnap;map.options.zoomSnap=0;
    const coba=(p,a,b)=>{for(let t=a;t<=b;t+=.1){map.setView(p,t,{animate:false});if(!bolong(tutup))return true;}return false;};
    const dapat=coba(c1,z1,z+.1)||coba(c,Math.max(z-1,map.getMinZoom()),Math.min(map.getMaxZoom(),z+2.5));
    if(!dapat)map.setView(c1,z1,{animate:false});map.options.zoomSnap=sn;}
  const aoiPulih=tipiskanAoi(),buang=langsung?kanvasJadiSvg():null;cetak={c,z,tema,ingat,lepas:()=>{aoiPulih();if(lepas)lepas();if(buang)buang();}};isiKolom();gambarKoordinat();return ingat;
}
function pulihkanCetak(){
  if(!cetak)return;const {c,z,tema,lepas}=cetak;cetak=null;if(lepas)lepas();document.body.classList.remove('printing');document.documentElement.dataset.theme=tema;mbox.classList.remove('on');
  const k=$('#kol');if(k)k.removeAttribute('style');
  map.invalidateSize({animate:false});if(window.sesudahCetak)window.sesudahCetak();const sn=map.options.zoomSnap;map.options.zoomSnap=0;map.setView(c,z,{animate:false});map.options.zoomSnap=sn;
}
addEventListener('beforeprint',siapkanCetak);addEventListener('afterprint',pulihkanCetak);
/* Ctrl+P / Cmd+P membuka panel cetak yang sama dengan tombol Cetak. */
addEventListener('keydown',e=>{
  if(!(e.ctrlKey||e.metaKey)||e.shiftKey||e.altKey||String(e.key).toLowerCase()!=='p'||window.pembukaAktif)return;
  e.preventDefault();if(e.repeat||cetak||CK.classList.contains('on'))return;if(mode)setMode(mode);printMap();
},true);
/* Tunggu semua ubin selesai dimuat, paling lama 8 detik. */
function tungguUbin(){
  return new Promise(ok=>{const t0=performance.now();let tenang=0;
    const cek=()=>{tenang=lapisUbin().some(l=>l.isLoading())?0:tenang+1;const t=performance.now()-t0;
      if(t>8000)ok(false);else if(tenang>=3&&t>700)setTimeout(()=>ok(true),300);else setTimeout(cek,150);};cek();});
}
function jalankanCetak(){
  const ingat=siapkanCetak(),ini=cetak;
  mbox.innerHTML='<div role="status"><div class="v">Menyiapkan peta…</div><div class="h">Pilih “Simpan sebagai PDF” di jendela cetak. Kertas A4 lanskap.</div>'+(ingat?'<div class="h"><b>'+ingat+'</b></div>':'')+'</div>';mbox.classList.add('on');
  tungguUbin().then(()=>{if(cetak!==ini)return;window.print();setTimeout(pulihkanCetak,1500);});
}
})();
