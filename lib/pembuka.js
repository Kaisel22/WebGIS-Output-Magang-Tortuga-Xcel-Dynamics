/* Layar pembuka per lokasi, tampil di setiap pemuatan seperti Peta Penggunaan Lahan (disalin dari pembuka_v2.js). ?pembuka=lama melewatinya.
   Semua gambar dibuat di kanvas dari data sendiri (batas provinsi, kabupaten, area survei, titik kontrol). */
(function(){
'use strict';
if(new URLSearchParams(location.search).get('pembuka')==='lama')return;
/* Isi per lokasi. N: bingkai awal (bujur/lintang barat, selatan, timur, utara); kab: kabupaten pada zoom kedua; p: provinsi yang ditonjolkan. */
const ISI={
 mamasa:{j:['Peta','Ortofoto','PLTA Mamasa'],s:['PLTA Mamasa · Tabang, Mamasa','Sulawesi Barat'],p:'Sulawesi Barat',N:[118.3,-5.8,121.6,-.7],kab:['Mamasa'],res:[3.43]},
 lombok:{j:['Peta','Ortofoto','Pelabuhan Kayangan & Poto Tano'],s:['Pelabuhan Kayangan & Poto Tano','Nusa Tenggara Barat'],p:'Nusa Tenggara Barat',N:[115.7,-9.2,119.4,-8.0],kab:['Lombok Timur','Sumbawa Barat'],res:[3.1,3.3],l:[['Pulau Lombok',116.28,-8.62],['Pulau Sumbawa',117.75,-8.72]],tanpaProv:true},
 sako:{j:['Peta','Ortofoto','Sako'],s:['Sako · Ranah Ampek Hulu Tapan, Pesisir Selatan','Sumatera Barat'],p:'Sumatera Barat',N:[98.4,-3.5,102.1,1.0],kab:['Pesisir Selatan'],res:[4.53]}};
const LK=location.pathname.split('/').slice(-2)[0],C0=ISI[LK];if(!C0)return;
const tenang=matchMedia('(prefers-reduced-motion: reduce)').matches;
window.pembukaAktif=true;
const css=`
#pv2{--bg1:#04100e;--bg2:#0b2f2b;--ink:#f2f7f5;--aksen:#6fe3d2;position:fixed;inset:0;z-index:5000;overflow:hidden;cursor:pointer;color:var(--ink);background:radial-gradient(120% 90% at 68% 42%,var(--bg2),var(--bg1) 70%)}
:root[data-theme="light"] #pv2{--bg1:#072a27;--bg2:#12635b;--aksen:#8ff0e0}
#pv2 canvas{position:absolute;inset:0;width:100%;height:100%}
#pv2 .gl{position:absolute;inset:0;background:linear-gradient(90deg,rgba(3,14,12,.92),rgba(3,14,12,.82) 30%,rgba(3,14,12,.45) 48%,rgba(3,14,12,0) 64%);opacity:0}
#pv2 .src{position:absolute;right:22px;top:16px;max-width:min(420px,60vw);text-align:right;font-size:10px;line-height:1.4;opacity:.55}
#pv2 .isi{position:absolute;left:clamp(28px,6vw,96px);top:50%;transform:translateY(-50%);width:min(620px,47vw);display:flex;flex-direction:column;align-items:flex-start}
#pv2 .m{opacity:0}
#pv2 .lgb{--h:84px;--p:12px;width:356px;max-width:100%}#pv2 .lgb .pt{font-size:12.5px;color:#e9f3f0}#pv2 .lgb{--sep:rgba(255,255,255,.4)}#pv2 .lgb .ub{opacity:0}
#pv2 h1{margin:30px 0 0 -.03em;font-weight:700;font-size:clamp(32px,4.2vw,60px);letter-spacing:-.02em;line-height:1.05}
#pv2 h1 span{display:inline-block}
#pv2 .ga{width:56px;height:4px;border-radius:2px;background:var(--aksen);margin:19px 0;transform-origin:0 50%}
#pv2 .sj{font-size:clamp(16px,1.7vw,22px);line-height:1.4;color:rgba(242,247,245,.85)}
#pv2 .sj i{font-style:normal;color:var(--aksen);margin:0 .5em}#pv2 .sj span{white-space:nowrap}
@media (min-width:761px){#pv2 .sj{white-space:nowrap}#pv2 .sj wbr{display:none}}
#pv2 .pb{margin-top:34px;font-size:16.5px;line-height:1.5}
#pv2 .pb small{display:block;font-size:12.5px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:#8fc9bd;margin-bottom:5px}
#pv2 .pb i{font-style:normal;color:var(--aksen);margin:0 .5em}#pv2 .pb span{white-space:nowrap}
#pv2 .ak{display:flex;gap:10px;margin-top:30px;flex-wrap:wrap}
#pv2 .ak div{min-width:88px;border:1px solid rgba(255,255,255,.16);background:rgba(3,18,16,.55);border-radius:12px;padding:9px 13px}
#pv2 .ak b{display:block;font-size:23px;font-weight:800;letter-spacing:-.02em;font-variant-numeric:tabular-nums;line-height:1.15;white-space:nowrap}
#pv2 .ak span{font-size:11.5px;opacity:.75}
#pv2 .mt{position:absolute;left:0;right:0;bottom:0;height:4px;background:rgba(255,255,255,.1)}
#pv2 .mt i{display:block;height:100%;width:100%;transform-origin:0 50%;transform:scaleX(var(--p,.03));background:var(--aksen);transition:transform .35s}
#pv2 .st{position:absolute;left:clamp(28px,6vw,96px);bottom:24px;font-size:12.5px;opacity:.75}
#pv2 .lw{position:absolute;right:22px;bottom:20px;border:1px solid rgba(255,255,255,.4);background:rgba(0,0,0,.3);color:inherit;border-radius:22px;padding:8px 18px;font:inherit;font-size:13.5px;font-weight:700;cursor:pointer}
#pv2 .lw:focus-visible{outline:2px solid #bff7ec;outline-offset:3px}
#pv2.tembus .lw{pointer-events:none}

@media (max-width:760px){
 #pv2 .isi{left:20px;right:20px;width:auto;top:auto;bottom:66px;transform:none}
 #pv2 .gl{background:linear-gradient(0deg,rgba(3,14,12,.94) 56%,rgba(3,14,12,.45) 68%,rgba(3,14,12,0) 78%)}#pv2 .src{right:14px;left:14px;max-width:none;top:auto;bottom:8px;text-align:left;font-size:8.5px;padding-right:110px}#pv2 .st{bottom:40px}
 #pv2 .lgb{--h:66px;--p:9px;width:290px}#pv2 .lgb .pt{font-size:12px}
 #pv2 h1{margin-top:20px}#pv2 .ga{margin:18px 0}
 #pv2 .sj span:first-child{display:block}#pv2 .sj span:first-child+i{display:none}
 #pv2 .pb{font-size:16px;margin-top:32px}#pv2 .pb i,#pv2 .pb wbr{display:none}#pv2 .pb span{display:block}
 #pv2 .ak{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-top:20px;width:100%}#pv2 .ak div{min-width:0;padding:7px 9px}#pv2 .ak b{font-size:18px}#pv2 .ak span{font-size:10.5px}
 #pv2 .st{left:20px}
}
@media (max-height:620px){#pv2 .lgb{--h:58px;--p:8px;width:290px}#pv2 h1{margin-top:14px;font-size:clamp(32px,4.2vw,50px)}#pv2 .ga{margin:12px 0}#pv2 .pb{margin-top:16px}#pv2 .ak{margin-top:14px}}
@media (prefers-reduced-motion:reduce){#pv2 .m,#pv2 .lgb .ub,#pv2 .gl{opacity:1!important}}
@media print{#pv2{display:none!important}}
`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');
document.body.insertAdjacentHTML('afterbegin','<div id="pv2" role="dialog" aria-modal="true" aria-label="Pembuka"><canvas aria-hidden="true"></canvas><div class="gl"></div><div class="src">Batas provinsi: Natural Earth 1:10m (domain publik). Batas kabupaten: © OpenStreetMap'+(LK==='sako'?' / Overture Maps':'')+'.</div><div class="isi"><div class="lk lgb m"><span class="ub u1"><img src="../logo/upi.svg" alt="Logo UPI" onerror="this.parentNode.remove()"></span><i class="hb" aria-hidden="true"></i><span class="ub u2"><img src="../logo/xcel.webp" alt="Logo Tortuga Xcel Dynamics" onerror="this.parentNode.remove()"></span><em class="pt">Universitas <br>Pendidikan Indonesia</em><em class="pt">Tortuga <br>Xcel Dynamics</em></div><h1 class="m">'+C0.j.map(x=>'<span>'+x+'</span>').join(' ')+'</h1><div class="ga m" aria-hidden="true"></div><div class="sj m">'+[...C0.s,'2026'].map(x=>'<span>'+x.replace('&','&amp;')+'</span>').join('<i>·</i><wbr>')+'</div><div class="pb m"><small>Dibuat oleh</small><span>Tim Magang Berdampak,</span> <wbr><span>PT Tortuga Xcel Dynamics</span></div><div class="ak"></div></div><div class="st" role="status">Memuat…</div><button type="button" class="lw">Lewati</button><div class="mt"><i></i></div></div>');
const box=document.getElementById('pv2'),cv=box.querySelector('canvas'),g=cv.getContext('2d'),q=s=>box.querySelector(s);
q('.lw').focus({preventScroll:true});
const punya=f=>{try{return f();}catch(e){return false;}};
const jepit=(v,a,b)=>Math.min(b,Math.max(a,v)),mulus=t=>{t=jepit(t,0,1);return t*t*t*(t*(t*6-15)+10);},keluar=t=>1-Math.pow(1-jepit(t,0,1),3);
/* Proyeksi sederhana: derajat ke satuan km kira-kira, cukup untuk gambar. */
const L0=(C0.N[0]+C0.N[2])/2,B0=(C0.N[1]+C0.N[3])/2,KX=111.32*Math.cos(B0*Math.PI/180),PX=lon=>(lon-L0)*KX,PY=lat=>(B0-lat)*110.57;
let pulau=null,label=[],bPulau=null,jalur=null,kecP=null,bKec=null,kotak=null,titik=null,pusat=[],tampilLabel=[],W=0,H=0,dpr=1,ponsel=false;
const luasRing=r=>{let A=0,X=0,Y=0;r.forEach((p,i)=>{const n=r[(i+1)%r.length],k=p[0]*n[1]-n[0]*p[1];A+=k;X+=(p[0]+n[0])*k;Y+=(p[1]+n[1])*k;});return [Math.abs(A),A?X/(3*A):r[0][0],A?Y/(3*A):r[0][1]];};
const poli=y=>y.type==='Polygon'?[y.coordinates]:y.coordinates,km=r=>r.map(c=>[PX(c[0]),PY(c[1])]);
const NAMA={'Jakarta Raya':'DKI Jakarta','Yogyakarta':'DI Yogyakarta','Bangka-Belitung':'Bangka Belitung'};
/* Batas provinsi dari ../data/indonesia.js, dimuat sebagai skrip supaya jalan tanpa server. */
function ambilPulau(){
  if(pulau||!window.INDO)return;
  pulau=INDO.features.map(f=>{const Q=new Path2D();let mx=0,c=null;poli(f.geometry).forEach(pl=>pl.forEach((r0,ir)=>{const r=km(r0);r.forEach((p,i)=>i?Q.lineTo(p[0],p[1]):Q.moveTo(p[0],p[1]));Q.closePath();if(!ir){const l=luasRing(r);if(l[0]>mx){mx=l[0];c=[l[1],l[2]];}}}));
    return {P:Q,n:f.properties.name,br:false,id:f.properties.admin==='Indonesia',c};});
  bPulau=[PX(C0.N[0]),PY(C0.N[3]),PX(C0.N[2]),PY(C0.N[1])];
  label=[...(C0.l||[]).map(a=>[a[0],[PX(a[1]),PY(a[2])]]),...pulau.filter(p=>p.n===C0.p&&!C0.tanpaProv),...pulau.filter(p=>p.id&&p.n!==C0.p)].map(p=>Array.isArray(p)?p:[NAMA[p.n]||p.n,p.c]);
}
{const k=document.createElement('script');k.src='../data/indonesia.js';k.onload=ambilPulau;k.onerror=()=>{pulau=[];bPulau=[PX(C0.N[0]),PY(C0.N[3]),PX(C0.N[2]),PY(C0.N[1])];};document.head.appendChild(k);}
/* Garis pembuka mengikuti batas area data survei; garis putus-putus adalah kabupatennya. */
function ambilArea(){
  if(jalur||!punya(()=>D.aoi.features.length&&META))return;
  const b=[1e9,1e9,-1e9,-1e9],R=D.kabupaten.features.filter(f=>C0.kab.includes(String(f.properties.name).replace(/^(Kabupaten|Kab\.) /,'')));
  if(R.length){kecP=new Path2D();R.forEach(f=>poli(f.geometry).forEach(p=>{km(p[0]).forEach(([x,y],i)=>{i?kecP.lineTo(x,y):kecP.moveTo(x,y);b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],y);b[2]=Math.max(b[2],x);b[3]=Math.max(b[3],y);});kecP.closePath();}));bKec=b;}
  const ring=D.aoi.features.map(f=>poli(f.geometry).map(p=>km(p[0])).sort((m,n)=>luasRing(n)[0]-luasRing(m)[0])[0]);
  pusat=ring.map((r,i)=>{const l=luasRing(r);return {x:l[1],y:l[2],kanan:Math.max(...r.map(p=>p[0])),kirix:Math.min(...r.map(p=>p[0])),n:META.area?META.area[i].nama:''};});
  jalur=ring.map(r=>{const n=Math.max(1,Math.floor(r.length/240));return r.filter((p,i)=>i%n===0||i===r.length-1);});
}
const ambilTitik=()=>{if(titik||!punya(()=>TOP.length))return;titik=TOP.map(f=>({x:PX(f.geometry.coordinates[0]),y:PY(f.geometry.coordinates[1]),w:KCOL[f.properties.kelompok]||'#fff'})).sort((a,b)=>a.x-b.x);};
function ukur(){ponsel=innerWidth<=760;dpr=Math.min(devicePixelRatio||1,ponsel?1.5:2);W=box.clientWidth;H=box.clientHeight;cv.width=W*dpr;cv.height=H*dpr;ponsel=W<=760;}
addEventListener('resize',()=>{ukur();kam=null;praGambar();});ukur();
const butir=Array.from({length:ponsel?18:60},(_,i)=>({x:(i*.61803)%1,y:(i*.38197*1.7)%1,r:.6+(i%5)*.28,v:.004+(i%7)*.0016,f:i*1.3}));
/* Kamera: [x,y,skala] diinterpolasi di ruang log supaya dorongan terasa rata. */
const muat=(b,x0,y0,x1,y1)=>{const s=Math.min((x1-x0)/(b[2]-b[0]),(y1-y0)/(b[3]-b[1]));return {s,ox:(x0+x1)/2-(b[0]+b[2])/2*s,oy:(y0+y1)/2-(b[1]+b[3])/2*s};};
function campur(a,b,t){const s=a.s*Math.pow(b.s/a.s,t),k=b.s===a.s?t:(s-a.s)/(b.s-a.s);return {s,ox:a.ox+(b.ox-a.ox)*k,oy:a.oy+(b.oy-a.oy)*k};}
const tMuat=performance.now();let tTembus=-1,selesai=false,raf=0,jam=0,akhirKini=0,jalan=false,lapis=null;
const DUR_TEMBUS=1300,LAMA=6.4;
/* Pulau digambar sekali ke dua kanvas: seluruh pulau, dan perbesaran sekitar kecamatan. Setelah itu hanya digeser dan diperbesar. */
function praGambar(){
  lapis=null;if(!pulau||!jalur||!W)return;
  const kam=kamera(),buat=(K,lb)=>{const c=document.createElement('canvas'),m=lb,s=K.s,dp=Math.min(dpr,1.25);c.width=Math.ceil(W*m*dp);c.height=Math.ceil(H*m*dp);const k=c.getContext('2d'),ox=K.ox+W*(m-1)/2,oy=K.oy+H*(m-1)/2;k.setTransform(dp*s,0,0,dp*s,dp*ox,dp*oy);k.lineJoin='round';
    for(const p of pulau){k.fillStyle=p.n===C0.p?'rgba(58,150,134,.50)':'rgba(40,96,88,.46)';k.fill(p.P);}
    k.lineWidth=.9/s;k.strokeStyle='rgba(175,240,228,.32)';for(const p of pulau)if(!p.br)k.stroke(p.P);
    return {c,s,w:c.width/dp,h:c.height/dp,x:-ox/s,y:-oy/s};};
  lapis=[0,1/3,2/3,1].map(u=>buat(campur(kam.N,kam.A,u),u?1.45:1.1));
}
const kamera=()=>{const xs=jalur.flat(),b=[Math.min(...xs.map(p=>p[0])),Math.min(...xs.map(p=>p[1])),Math.max(...xs.map(p=>p[0])),Math.max(...xs.map(p=>p[1]))],F=kotak||b;
  const A=muat(bKec||b,W*(ponsel?.1:.3),H*(ponsel?.1:.2),W*(ponsel?.9:.92),H*(ponsel?.42:.8)),N=bPulau?muat(bPulau,W*(ponsel?.02:.2),H*(ponsel?.1:.05),W*(ponsel?.98:.8),H*(ponsel?.62:.95)):A;
  const D=ponsel?muat(F,W*.18,H*.03,W*.82,H*.29):muat(F,W*.56,H*.16,W*.94,H*.84),C=muat(F,-W*2.2,-H*2.2,W*3.2,H*3.2);if(titik){const n=titik[titik.length>>1];C.ox=W/2-n.x*C.s;C.oy=H/2-n.y*C.s;}
  return {A,N,B:D,C};};
let kam=null;
/* Nama yang tampil dipilih sekali pada bingkai awal supaya tidak berkedip; nama provinsi lokasi didahulukan. */
function pilihLabel(K){const ada=[];tampilLabel=label.filter(([n,c])=>{const x=c[0]*K.s+K.ox,y=c[1]*K.s+K.oy,w=n.split(' '),u=ponsel?5.4:7,r=Math.max(...w.map(k=>k.length))*u/2+6,h=w.length*(ponsel?5.5:7.5)+5;
  if(x-r<0||x+r>W||y-h<(ponsel?0:30)||y+h>H||ada.some(o=>Math.abs(o[0]-x)<o[2]+r&&Math.abs(o[1]-y)<o[3]+h))return false;ada.push([x,y,r,h]);return true;});}
function gambar(kini){
  if(!box.isConnected)return;
  /* Jam sendiri: tab tersembunyi atau jeda panjang tidak membuat animasi melompat. */
  jam+=akhirKini?Math.min(50,kini-akhirKini)/1000:0;akhirKini=kini;
  const t=tenang?99:jam,tb=tTembus>=0?jepit((jam-tTembus)*1000/DUR_TEMBUS,0,1):0;
  g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
  let K=null;
  if(jalur){
    if(!kam){kam=kamera();pilihLabel(kam.N);}const {A,N,B,C}=kam,N0={s:N.s*.95,ox:W/2+(N.ox-W/2)*.95,oy:H/2+(N.oy-H/2)*.95};
    K=t<1?campur(N0,N,mulus(t)):t<2.8?campur(N,A,mulus((t-1)/1.8)):campur(A,B,mulus((t-2.6)/1.7));
    if(t>=2.6&&t<2.8)K=campur(campur(N,A,mulus((t-1)/1.8)),campur(A,B,mulus((t-2.6)/1.7)),(t-2.6)/.2);
    if(tb)K=campur(K,C,mulus(tb*.62)*1.35>1?1:mulus(tb*.62)*1.35);
  }
  /* Grid koordinat: ikut kamera bila ada, jarak menyesuaikan skala. */
  const s=K?K.s:W/90,ox=K?K.ox:W/2,oy=K?K.oy:H/2;let jr=10;while(jr*s<46)jr*=2;while(jr*s>150)jr/=2;const gs=tenang?0:t*3;
  g.lineWidth=1;g.strokeStyle='rgba(150,235,220,.075)';g.beginPath();
  for(let x=((ox+gs)%(jr*s)+jr*s)%(jr*s);x<W;x+=jr*s){g.moveTo(x,0);g.lineTo(x,H);}for(let y=((oy+gs*.6)%(jr*s)+jr*s)%(jr*s);y<H;y+=jr*s){g.moveTo(0,y);g.lineTo(W,y);}g.stroke();
  for(const p of butir){const y=((p.y-t*p.v)%1+1)%1,a=.16+.16*Math.sin(t*1.6+p.f);g.globalAlpha=Math.max(0,a);g.fillStyle='#bff7ec';g.beginPath();g.arc(p.x*W,y*H,p.r,0,7);g.fill();}
  g.globalAlpha=1;
  if(K&&pulau){
    /* Batas kabupaten lebih rinci, jadi pulau kasar diredupkan saat kamera mendekat. */
    const a=keluar(t/1)*(kecP?1-.72*mulus((t-1.4)/1.4):1);
    if(lapis){const tp=(z,al)=>{const q=K.s/z.s;g.globalAlpha=a*al;g.drawImage(z.c,z.x*K.s+K.ox,z.y*K.s+K.oy,z.w*q,z.h*q);};
      let n=0;while(n<3&&K.s>=lapis[n+1].s)n++;const b=lapis[n+1],u=b?jepit(Math.log(K.s*1.38/b.s)/Math.log(1.38),0,1):0;
      if(u<1)tp(lapis[n],1-u);if(u>0)tp(b,u);g.globalAlpha=1;}
    const al=a*jepit(1-(t-1.3)/.6,0,1);if(al>0){g.globalAlpha=al*.8;g.fillStyle='#d8efe9';g.font=`600 ${ponsel?9.5:12.5}px "Plus Jakarta Sans",system-ui,sans-serif`;g.textAlign='center';for(const [n,c] of tampilLabel){const w=n.split(' ');w.forEach((k,i)=>g.fillText(k,c[0]*K.s+K.ox,c[1]*K.s+K.oy+(i-(w.length-1)/2)*(ponsel?11:15)+4));}g.globalAlpha=1;}
  }
  if(K){
    const X=x=>x*K.s+K.ox,Y=y=>y*K.s+K.oy,pj=jalur.map(S=>{let l=0;for(let i=1;i<S.length;i++)l+=Math.hypot(S[i][0]-S[i-1][0],S[i][1]-S[i-1][1]);return l;}),tot=pj.reduce((a,b)=>a+b,0);
    let sisa=tot*mulus((t-1.3)/1.8),uj=null;
    const jejak=()=>{let z=sisa;uj=null;g.beginPath();for(let n=0;n<jalur.length;n++){const S=jalur[n];if(z<=0)break;g.moveTo(X(S[0][0]),Y(S[0][1]));for(let i=1;i<S.length;i++){const d=Math.hypot(S[i][0]-S[i-1][0],S[i][1]-S[i-1][1]);if(z<d){const u=z/(d||1);uj=[X(S[i-1][0]+(S[i][0]-S[i-1][0])*u),Y(S[i-1][1]+(S[i][1]-S[i-1][1])*u)];g.lineTo(uj[0],uj[1]);z=0;break;}z-=d;uj=[X(S[i][0]),Y(S[i][1])];g.lineTo(uj[0],uj[1]);}}};
    g.lineJoin=g.lineCap='round';
    /* Penanda letak area selama masih tampak dari jauh. */
    const ap=jepit((t-.5)/.5,0,1)*jepit(1-(t-3.2)/.6,0,1);if(ap>0)for(const p of pusat){const x=X(p.x),y=Y(p.y),d=tenang?.4:((t*.9+p.x*.01)%1+1)%1;g.globalAlpha=ap*(1-d)*.8;g.strokeStyle='#8ff0e0';g.lineWidth=2;g.beginPath();g.arc(x,y,5+22*d,0,7);g.stroke();g.globalAlpha=ap;g.fillStyle='#fff';g.beginPath();g.arc(x,y,4,0,7);g.fill();g.fillStyle='#0e8f80';g.beginPath();g.arc(x,y,2.6,0,7);g.fill();g.globalAlpha=1;}
    for(const [lb,w] of [[14,'rgba(80,225,205,.10)'],[7,'rgba(110,235,215,.22)'],[2.6,'rgba(214,255,247,.95)']]){jejak();g.lineWidth=lb*(1+tb*2);g.strokeStyle=w;g.stroke();}
    if(uj&&t>1.3&&t<3.3){const r=g.createRadialGradient(uj[0],uj[1],0,uj[0],uj[1],26);r.addColorStop(0,'rgba(255,255,255,.95)');r.addColorStop(.25,'rgba(150,255,238,.5)');r.addColorStop(1,'rgba(150,255,238,0)');g.fillStyle=r;g.beginPath();g.arc(uj[0],uj[1],26,0,7);g.fill();}
    if(titik){const mulai=3.5,lama=1.5;titik.forEach((p,i)=>{const u=(t-mulai-i/titik.length*lama)/.5;if(u<=0)return;const x=X(p.x),y=Y(p.y),e=keluar(u),r=(ponsel?3:4.2)*e*(1+tb*2.5);
      if(u<1.6){g.globalAlpha=jepit(1-u/1.6,0,1)*.7;g.strokeStyle=p.w;g.lineWidth=2;g.beginPath();g.arc(x,y,r+16*keluar(u/1.6),0,7);g.stroke();}
      g.globalAlpha=e;g.fillStyle='#fff';g.beginPath();g.arc(x,y,r+1.4,0,7);g.fill();g.fillStyle=p.w;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.globalAlpha=1;});}
    if(kecP&&t>1.2){const a=jepit((t-1.2)/.7,0,1),d=tenang?0:(Math.sin(t*3.4)+1)/2;g.save();g.setTransform(dpr*K.s,0,0,dpr*K.s,dpr*K.ox,dpr*K.oy);g.globalAlpha=a*(.5+.3*d);g.strokeStyle='#6fe3d2';g.lineWidth=1.8/K.s;g.setLineDash([9/K.s,6/K.s]);g.stroke(kecP);g.globalAlpha=jepit((t-1.4)/1.4,0,1);g.fillStyle='rgba(58,150,134,.34)';g.fill(kecP);g.restore();g.globalAlpha=1;}
  }
  /* Nama area bila lebih dari satu; digeser ke bawah bila bertumpuk. */
  if(K&&pusat.length>1){const a=jepit((t-4)/.6,0,1)*(1-tb);if(a>0){g.globalAlpha=a;g.font=`700 ${ponsel?10.5:13}px "Plus Jakarta Sans",system-ui,sans-serif`;g.textAlign='left';const ada=[];
    for(const p of [...pusat].sort((m,n)=>m.y-n.y)){const w=g.measureText(p.n).width,yy=p.y*K.s+K.oy,kiri=pusat.some(o=>o!==p&&Math.abs(o.y*K.s+K.oy-yy)<16&&o.x>p.x&&o.x*K.s+K.ox-p.kanan*K.s-K.ox<w+30),x=kiri?p.kirix*K.s+K.ox-9-w:p.kanan*K.s+K.ox+9;let y=p.y*K.s+K.oy+4;while(ada.some(o=>Math.abs(o[1]-y)<16&&x<o[0]+o[2]+6&&o[0]<x+w+6))y+=4;ada.push([x,y,w]);const xx=Math.min(x,W-w-8);g.lineWidth=3;g.strokeStyle='rgba(3,18,16,.85)';g.strokeText(p.n,xx,y);g.fillStyle='#f2f7f5';g.fillText(p.n,xx,y);}g.globalAlpha=1;}}
  adegan(t);
  if(!tenang)raf=requestAnimationFrame(gambar);
}
/* Teks dan angka. Luas dan jumlah kelas dihitung dari data yang sama dengan panel peta. */
const rt=(a,b,d)=>a===b?angka(a,d):angka(a,d)+'–'+angka(b,d),bulat=v=>Math.round(v)+0;
const ANGKA=[['titik kontrol',()=>punya(()=>TOP.length)||0,v=>angka(v,0)],['area survei',()=>punya(()=>META.area.length)||0,v=>angka(v,0)],['cm/piksel ortofoto',()=>1,v=>rt(C0.res[0]*v,C0.res[C0.res.length-1]*v,C0.res.length>1?1:2)],['tinggi DTM',()=>punya(()=>META.zmax)?1:0,v=>rt(bulat(META.zmin*v),bulat(META.zmax*v),0)+' m'],['tahun',()=>2026,v=>String(Math.round(v))]];
const angka=(v,d)=>v.toLocaleString('id-ID',{minimumFractionDigits:d,maximumFractionDigits:d});
/* Angka langsung diisi dari data; kotak yang datanya belum ada disembunyikan sampai datanya tersedia (tidak menampilkan tanda –). */
const nilai=a=>{const n=punya(a[1]);return n?a[2](n):'';};
q('.ak').innerHTML=ANGKA.map(a=>{const v=nilai(a);return `<div class="m"${v?'':' hidden'}><b>${v}</b><span>${a[0].replace('&','&amp;')}</span></div>`;}).join('');
const kartu=[...box.querySelectorAll('.ak div')];
function adegan(t){
  kartu.forEach((e,i)=>{if(e._usai)return;const v=nilai(ANGKA[i]);if(!v)return;e.firstChild.textContent=v;e.hidden=false;e._usai=true;});
}
/* Satu garis waktu: semua elemen memakai Web Animations (transform dan opacity saja). */
const HALUS='cubic-bezier(.22,1,.36,1)';
function masuk(){
  const M=(e,mulai,lama,dari)=>{if(!e)return;e.animate([{opacity:0,transform:dari},{opacity:1,transform:'none'}],{delay:mulai*1000,duration:lama*1000,easing:HALUS,fill:'both'});};
  M(q('.gl'),2.3,1.3,'none');
  M(q('.lgb'),2.5,.5,'none');
  const u=box.querySelectorAll('.lgb .ub');M(u[0],2.5,1,'translateY(26px) scale(.82)');M(u[1],2.66,1,'translateY(26px) scale(.82)');M(q('.lgb .hb'),2.95,.8,'scaleY(.2)');box.querySelectorAll('.lgb .pt').forEach(e=>M(e,3.05,.8,'translateY(10px)'));
  u.forEach((e,i)=>{const k=document.createElement('b');k.style.cssText='position:absolute;top:-20%;bottom:-20%;left:-60%;width:45%;background:linear-gradient(100deg,transparent,rgba(255,214,120,.6),transparent);opacity:0';e.appendChild(k);k.animate([{opacity:1,transform:'translateX(0) skewX(-14deg)'},{opacity:1,transform:'translateX(520%) skewX(-14deg)'}],{delay:3300+i*260,duration:1300,easing:'cubic-bezier(.4,0,.2,1)'});});
M(q('h1'),3,.95,'translateY(26px)');M(q('.ga'),3.3,.8,'translateY(10px) scaleX(0)');
  M(q('.sj'),3.5,.9,'translateY(16px)');M(q('.pb'),3.8,.9,'translateY(16px)');kartu.forEach((e,i)=>M(e,4.1+i*.14,.9,'translateY(18px)'));
}
let dtmIkut=false,dtmSiap=false,hurufSiap=false,logoSiap=false;
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{hurufSiap=true;});else hurufSiap=true;
Promise.all([...box.querySelectorAll('.lgb img')].map(i=>i.decode?i.decode().catch(()=>{}):0)).then(()=>{logoSiap=true;});
/* Citra siap: potongan gambar yang dipasang selesai dimuat dan ubin ortofoto (lib/lancar.js) tidak sedang memuat. */
const gambarSiap=()=>{let b=0;map.eachLayer(l=>{if(l instanceof L.ImageOverlay&&l._image&&!l._image.complete)b++;if(l instanceof L.TileLayer&&/ubin-orto/.test(l.options.className||'')&&l.isLoading())b++;});return !b||!document.getElementById('c-citra').checked;};
const tugas=[['peta',()=>!!map.getCenter()],['titik kontrol',()=>Array.isArray(TOP)],['area survei',()=>{ambilArea();return !!jalur;}],['batas provinsi',()=>!!pulau],['pengaturan',()=>!!window.keadaanSiap],['citra',gambarSiap],['huruf',()=>hurufSiap],['logo',()=>logoSiap]];
/* Tunggu data selesai diolah dan utas utama tenang, baru animasi dimulai. Batas tunggu 6 detik. */
let tenangBerturut=0,akhirCek=performance.now(),dipasang=false;
const penunggu=setInterval(()=>{
  const kini=performance.now(),telat=kini-akhirCek-60;akhirCek=kini;
  if(jalan){if(jam>=(tenang?99:LAMA))akhir(true);return;}
  const belum=tugas.filter(x=>!punya(x[1])).map(x=>x[0]);
  q('.mt i').style.setProperty('--p',Math.max(.03,(tugas.length-belum.length)/tugas.length));const tx=belum.length?'Memuat '+belum[0]+'…':'Data siap';if(q('.st').textContent!==tx)q('.st').textContent=tx;
  const habis=kini-tMuat>6000;
  if(!belum.length&&!dipasang){dipasang=true;if(!tenang)box.style.opacity='.99';/* sedikit tembus supaya peta di bawah sudah digambar sebelum transisi */ambilTitik();const KP=window.keadaanPeta;if(KP)KP.pulihkan(false);praGambar();kam=null;tenangBerturut=0;return;}
  tenangBerturut=telat<18?tenangBerturut+1:0;
  if((dipasang&&tenangBerturut>=4)||habis){
    if(!dipasang){ambilTitik();praGambar();const KP=window.keadaanPeta;if(KP)punya(()=>KP.pulihkan(false));}
    jalan=true;performance.mark('pembuka-mulai');
    if(tenang){adegan(99);setTimeout(()=>akhir(true),3500);}else masuk();
    raf=requestAnimationFrame(gambar);
  }
},60);
function akhir(penuh){
  if(selesai)return;selesai=true;clearInterval(penunggu);removeEventListener('keydown',tombol,true);
  const KP=window.keadaanPeta;if(KP&&!dipasang)punya(()=>KP.pulihkan(false));
  const usai=ms=>setTimeout(()=>{cancelAnimationFrame(raf);box.remove();performance.mark('pembuka-selesai');window.pembukaAktif=false;dispatchEvent(new Event('pembuka-selesai'));},ms);
  if(tenang){usai(0);return;}
  if(!penuh){box.animate([{opacity:1,transform:'none'},{opacity:0,transform:'scale(1.03)'}],{duration:300,easing:'ease-out',fill:'forwards'});box.style.pointerEvents='none';usai(310);return;}
  /* Peta utama sudah berada di posisi akhirnya di bawah; hanya lapisan pembuka yang memudar. */
  tTembus=jam;box.style.pointerEvents='none';
  ['.isi','.st','.lw','.src','.mt','.gl'].forEach(s=>{const e=q(s);if(e)e.animate([{opacity:getComputedStyle(e).opacity},{opacity:0}],{duration:450,easing:'ease-in-out',fill:'forwards'});});
  box.animate([{opacity:.99},{opacity:0}],{delay:420,duration:850,easing:'cubic-bezier(.45,0,.25,1)',fill:'both'});
  usai(1430);
}
function tombol(e){if(e.target.closest&&e.target.closest('.ub')&&e.key!=='Escape')return;if(e.key==='Escape'||e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();akhir(false);}}
addEventListener('keydown',tombol,true);box.addEventListener('click',()=>akhir(false));
})();
