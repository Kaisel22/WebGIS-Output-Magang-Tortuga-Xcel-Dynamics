/* DTM 3D: jaring dari data/dtm_tinggi_2m.tif, tekstur dari ubin tiles/citra.
   Memakai variabel global index.html: tifReady, proj4, UTM, TOP, KCOL, fmt, map.
   Pustaka: lib/three.module.min.js (three.js 0.160.0, lisensi MIT). Kendali kamera ditulis sendiri:
   seret kiri = geser, seret kanan atau Ctrl+seret = putar dan miring, roda = zoom ke kursor. */
(function(){
'use strict';
const css=`
#t3{position:fixed;inset:0;z-index:2500;background:#cfdde0;display:none;touch-action:none}
:root[data-theme="dark"] #t3{background:#10181a}
#t3.on{display:block}
#t3 canvas{display:block;width:100%;height:100%}
#t3 .bar{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);width:max-content;max-width:calc(100% - 150px);display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap-reverse;pointer-events:none}
#t3 .bar>*{pointer-events:auto}
#t3 .kotak{background:var(--panel);color:var(--ink);border-radius:10px;box-shadow:var(--shadow);padding:6px 10px;font-size:12.5px}
#t3 .grup{display:flex;align-items:center;gap:4px}
#t3 button{border:1px solid var(--line);background:var(--panel2);color:var(--ink);border-radius:8px;padding:5px 10px;font-size:12.5px;font-weight:700;cursor:pointer}
#t3 button[aria-pressed=true]{background:var(--acc);color:var(--acc-ink);border-color:var(--acc)}
#t3 button:focus-visible{outline:2px solid var(--hi);outline-offset:2px}
#t3 .tutup{position:absolute;right:10px;top:10px;z-index:4;box-shadow:var(--shadow)}
@media (max-width:760px){#t3 .bar{left:52px;right:58px;bottom:10px;transform:none;width:auto;max-width:none}#t3 .tutup{height:42px}}
#t3 .ket{position:absolute;left:10px;bottom:10px;max-width:min(520px,calc(100% - 72px));font-size:11px;line-height:1.45}
#t3 .pesan{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);max-width:calc(100% - 40px);text-align:center;font-size:14px;font-weight:700}
#t3 .pesan:empty{display:none}
#t3 .navi{position:absolute;right:10px;bottom:10px;z-index:3;display:flex;flex-direction:column;gap:6px;align-items:center}
#t3 .navi button{width:40px;height:40px;padding:0;display:grid;place-items:center;font-size:17px;border-radius:50%;box-shadow:var(--shadow)}
#t3 .navi svg{width:24px;height:24px}
#t3 .navi .mir{font-size:13px;font-weight:800}
#t3 .lbls{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:1}
#t3 .lbls button{position:absolute;left:0;top:0;display:none;align-items:center;gap:4px;border:0;border-radius:12px;padding:2px 8px 2px 3px;background:rgba(15,24,24,.78);color:#fff;font-size:11.5px;font-weight:700;white-space:nowrap;pointer-events:auto;will-change:transform}
#t3 .lbls button::after{content:"";position:absolute;left:50%;top:100%;width:1.5px;height:14px;background:rgba(255,255,255,.85)}
#t3 .lbls .badge{width:18px;height:18px;flex:none}#t3 .lbls .badge svg{width:10px;height:10px}
#t3 .atr{position:absolute;left:52px;bottom:12px;z-index:2;font-size:10.5px;color:#fff;background:rgba(0,0,0,.5);border-radius:5px;padding:1px 6px;pointer-events:none}
#t3 .baca{position:absolute;left:0;top:0;z-index:4;pointer-events:none;white-space:nowrap;font-size:11.5px;padding:4px 8px;font-variant-numeric:tabular-nums}
#t3 .baca[hidden],#t3 .leg3[hidden]{display:none}
#t3 .bar{z-index:2}#t3 .ket,#t3 .kartu,#t3 .info3{z-index:3}
#t3 .leg3{font-size:11px;line-height:1.4}
#t3 .leg3 i{display:block;width:170px;height:10px;border-radius:3px;margin:3px 0 1px}
#t3 .leg3 div{display:flex;justify-content:space-between;width:170px}
#t3 .navi .kom svg{width:30px;height:30px}
#t3 canvas{cursor:grab}
#t3 canvas.seret{cursor:grabbing!important}
#t3 .info3{position:absolute;left:10px;bottom:10px;width:34px;height:34px;padding:0;border-radius:50%;font-style:italic;font-size:15px;box-shadow:var(--shadow)}
#t3 .info3[aria-expanded=true]~.ket{bottom:66px}
#t3 .kartu{position:absolute;right:62px;bottom:66px;width:min(270px,calc(100% - 120px));padding:10px 12px;line-height:1.45}
#t3 .kartu[hidden]{display:none}
#t3 .kartu b{display:block;font-size:14px;padding-right:24px}
#t3 .kartu .x{position:absolute;right:6px;top:6px;padding:0 7px;border:0;background:none;font-size:16px}
#t3 .kartu .lihat{margin-top:8px;width:100%}
.tools button.t3{font-size:11.5px;font-weight:800}
@media print{#t3{display:none!important}}
`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');
document.body.insertAdjacentHTML('beforeend',`<div id="t3" role="dialog" aria-modal="true" aria-label="DTM 3D"><div class="bar"><div class="kotak"><b>DTM 3D</b></div><div class="kotak grup" role="group" aria-label="Pembesaran tinggi"><span>Tinggi</span>${[1,2,3].map(n=>`<button type="button" data-x="${n}" aria-pressed="${n===2}">${n}x</button>`).join('')}</div><div class="kotak grup" role="group" aria-label="Permukaan">${[["citra","Citra"],["warna","Warna tinggi"],["relief","Bayangan relief"]].map(([k,t])=>`<button type="button" data-p="${k}" aria-pressed="${k==="citra"}">${t}</button>`).join("")}</div><div class="kotak leg3" hidden></div><button type="button" class="tutup">Tutup</button></div><div class="lbls"></div><div class="atr">Citra sekitar © Esri World Imagery</div><div class="kotak baca" hidden></div><div class="navi" hidden><button type="button" class="kom" title="Hadap utara" aria-label="Hadap utara"><svg viewBox="0 0 30 30" aria-hidden="true"><path d="M15 3l5 12H10z" fill="#14a08f"/><path d="M15 27l5-12H10z" fill="currentColor" opacity=".55"/><text x="15" y="13" font-size="6" text-anchor="middle" fill="#fff" font-weight="700">U</text></svg></button><button type="button" class="mir"></button><button type="button" class="awl" title="Tampilan awal" aria-label="Tampilan awal"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/></svg></button><button type="button" class="zin" aria-label="Perbesar">+</button><button type="button" class="zout" aria-label="Perkecil">−</button></div><button type="button" class="info3" aria-label="Keterangan 3D" aria-expanded="false" hidden>i</button><div class="kotak ket" hidden></div><div class="kotak kartu" hidden></div><div class="kotak pesan" role="status"></div></div>`);
const box=document.getElementById('t3'),ket=box.querySelector('.ket'),inf=box.querySelector('.info3'),kartu=box.querySelector('.kartu'),navi=box.querySelector('.navi'),lbls=box.querySelector('.lbls'),baca=box.querySelector('.baca'),leg3=box.querySelector('.leg3'),pesan=box.querySelector('.pesan');
/* Baris tombol 3D di bawah layar; tombol Tutup tetap di kanan atas. */
box.appendChild(box.querySelector('.bar .tutup'));
const tools=document.querySelector('.tools');
const btn=document.createElement('button');btn.type='button';btn.className='t3';btn.textContent='3D';btn.title='Lihat DTM 3D';btn.setAttribute('aria-label','Lihat DTM 3D');
if(tools)tools.appendChild(btn);
btn.onclick=()=>{const a=document.querySelector('.tools button[aria-pressed=true]');if(a)a.click();buka();};

/* Dibuka dari berkas (file://): ubin ortofoto lokal tidak boleh dipakai WebGL (kanvas tercemar), jadi permukaan awal warna tinggi. */
const DARI_BERKAS=location.protocol==='file:';
let sesi=0,S=null,exag=2,muka=DARI_BERKAS?'warna':'citra';
if(DARI_BERKAS)box.querySelectorAll('[data-p]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.p===muka);if(b.dataset.p==='citra'){b.disabled=true;b.title='Citra ortofoto 3D hanya tersedia saat dibuka online';}});
const HIPSO=['#0000ff','#00a2ff','#00ffa0','#3cdc00','#ffff00','#ff9a00','#ff0000'];
const jeda=()=>new Promise(r=>setTimeout(r,0));
const hp=()=>innerWidth<=760||(matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<=760);

/* three.js tidak dipakai bila WebGL tidak ada; peta 2D tetap jalan. */
function adaWebGL(){try{const c=document.createElement('canvas');const g=c.getContext('webgl2');if(!g)return false;const e=g.getExtension('WEBGL_lose_context');if(e)e.loseContext();return true;}catch(e){return false;}}

async function buka(){
  const id=++sesi;box.classList.add('on');ket.hidden=inf.hidden=kartu.hidden=navi.hidden=true;pesan.textContent='Memuat DTM 3D…';box.querySelector('.tutup').focus();
  if(!adaWebGL()){pesan.textContent='Peramban ini tidak mendukung WebGL, jadi tampilan 3D tidak tersedia. Peta 2D tetap bisa dipakai.';return;}
  try{await bangun(id);}catch(e){if(id!==sesi)return;console.error(e);bersih();pesan.textContent='DTM 3D gagal dimuat. Peta 2D tetap bisa dipakai.';}
}
let tujuan=null;
/* Dipakai menu klik kanan: buka 3D dan arahkan kamera ke satu tempat. */
window.buka3D=ll=>{const [x,y]=toUTM(ll.lat,ll.lng);tujuan={x,y};btn.click();};
/* Dipakai keadaan.js: baca dan pulihkan tampilan 3D. */
window.keadaan3D=()=>{const k=box.keadaan&&box.keadaan();return {buka:box.classList.contains('on'),exag,muka,kam:k?{x:k.x,z:k.z,d:k.d,m:k.m,a:k.a}:null};};
window.pulihkan3D=s=>{const b=box.querySelector(`[data-x="${+s.exag}"]`);if(b)b.click();const p=[...box.querySelectorAll('[data-p]')].find(x=>x.dataset.p===s.muka);if(p)p.click();const k=s.kam;if(k&&['x','z','d','m','a'].every(n=>isFinite(k[n])))tujuan={kam:k};btn.click();};
function tutup(){sesi++;tujuan=null;bersih();kartu.hidden=inf.hidden=ket.hidden=navi.hidden=true;box.classList.remove('on');pesan.textContent='';btn.focus();}
box.querySelector('.tutup').onclick=tutup;
addEventListener('keydown',e=>{if(e.key==='Escape'&&box.classList.contains('on')){e.stopPropagation();tutup();}},true);
box.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{exag=+b.dataset.x;box.querySelectorAll('[data-x]').forEach(x=>x.setAttribute('aria-pressed',x===b));if(S){S.grup.scale.y=exag;S.dasar.scale.y=exag;S.ctl.tinggiBerubah();keterangan();}});
box.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{muka=b.dataset.p;box.querySelectorAll('[data-p]').forEach(x=>x.setAttribute('aria-pressed',x===b));terapMuka();});
/* Permukaan: citra, warna tinggi (hipsometrik), atau bayangan relief. Legenda memakai tinggi asli. */
function terapMuka(){
  if(!S)return;S.jalur.material=S.bahan[muka];const dt=muka!=='citra';S.hemi.intensity=dt?.95:2.2;S.sun.intensity=dt?2.9:1.6;S.dasarMat.forEach(m=>m.color.set(dt?'#8c8c8c':'#ffffff'));
  leg3.hidden=!dt;leg3.innerHTML=muka==='warna'?`<b>Tinggi asli (m)</b><i style="background:linear-gradient(90deg,${HIPSO.join(',')})"></i><div><span>${fmt(S.zmin,0)}</span><span>${fmt((S.zmin+S.zmax)/2,0)}</span><span>${fmt(S.zmax,0)}</span></div>rentang nyata area data`:`<b>Bayangan relief</b><br>matahari dari barat laut<br>tinggi asli ${fmt(S.zmin,0)}–${fmt(S.zmax,0)} m`;
}
function bersih(){
  lbls.innerHTML='';baca.hidden=leg3.hidden=true;
  if(!S)return;const s=S;S=null;box.kamera=null;
  cancelAnimationFrame(s.raf);s.ro.disconnect();s.ctl.dispose();
  s.buang.forEach(x=>x.dispose());s.ren.dispose();s.ren.forceContextLoss();s.ren.domElement.remove();
}
function keterangan(){
  ket.innerHTML=`<b>Sumber:</b> DTM GeoTIFF 2 m (102–208 m) · tekstur ortofoto zoom ${S.z} (${S.tex} px)<br><b>Jaring:</b> ${fmt(S.titik)} titik, resolusi ${S.res} m · <b>pembesaran tinggi ${exag}x</b><br>Tinggi di data: ${fmt(S.zmin,1)}–${fmt(S.zmax,1)} m · di luar area data tinggi hanya <b>perkiraan</b> (interpolasi), bukan data`;
}
function bukaKet(b){ket.hidden=!b;inf.setAttribute('aria-expanded',b);}
inf.onclick=()=>{const b=ket.hidden;bukaKet(b);if(b&&hp())kartu.hidden=true;};
/* Kartu titik yang dipilih di 3D. */
function pilih(p){
  kartu.innerHTML=`<button type="button" class="x" aria-label="Tutup kartu"><svg viewBox="0 0 24 24" aria-hidden="true" style="display:block;width:.8em;height:.8em;margin:auto;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><b>${esc(p.nama)}</b>${esc(p.unsur)}<br>Tinggi DTM ${fmt(p.tinggi_dtm,1)} m<button type="button" class="lihat">Lihat di peta</button>`;
  if(hp())bukaKet(false);
  kartu.hidden=false;kartu.querySelector('.x').onclick=()=>{kartu.hidden=true;};
  kartu.querySelector('.lihat').onclick=()=>{tutup();const m=markers[p.kode];if(!m)return;if(!map.hasLayer(topoLayer)){document.getElementById('c-topo').checked=true;topoLayer.addTo(map);}if(innerWidth<=760&&typeof setMin==='function')setMin(true);map.setView(m.getLatLng(),Math.max(map.getZoom(),18),{animate:false});setTimeout(()=>m.openPopup(),150);};
}

async function bangun(id){
  const t0=performance.now();
  let [T,img]=await Promise.all([(window.imporThree?imporThree():import('./lib/three.module.min.js')),tifReady]);
  if(id!==sesi)return;
  if(!img)img=await fetch('data/dtm_tinggi_2m.tif').then(r=>r.arrayBuffer()).then(b=>GeoTIFF.fromArrayBuffer(b)).then(t=>t.getImage());
  if(id!==sesi)return;
  const kecil=hp();
  const ren=new T.WebGLRenderer({antialias:!kecil});
  const texN=Math.min(kecil?2048:4096,ren.capabilities.maxTextureSize),batas=kecil?150000:1000000;
  const W=img.getWidth(),H=img.getHeight(),[ox,oy]=img.getOrigin(),[rx,ry]=img.getResolution();
  const R=await img.readRasters({interleave:true});
  if(id!==sesi){ren.dispose();ren.forceContextLoss();return;}
  /* Langkah terkecil yang jumlah sel berisinya masih di bawah batas. */
  let st=0,n=0;do{st++;n=0;for(let r=0;r<H;r+=st)for(let c=0;c<W;c+=st)if(R[r*W+c]>0)n++;}while(n>batas);
  const gw=Math.floor((W-1)/st)+1,gh=Math.floor((H-1)/st)+1;
  const tinggi=(c,r)=>R[r*st*W+c*st];
  /* Mercator ternormalisasi: dihitung di titik kontrol lalu diinterpolasi. */
  const K=32,kw=Math.ceil(gw/K)+1,kh=Math.ceil(gh/K)+1,mx=new Float64Array(kw*kh),my=new Float64Array(kw*kh);
  for(let j=0;j<kh;j++)for(let i=0;i<kw;i++){
    const [lon,lat]=proj4(UTM,'WGS84',[ox+(i*K*st+.5)*rx,oy+(j*K*st+.5)*ry]),s=Math.sin(lat*Math.PI/180);
    mx[j*kw+i]=(lon+180)/360;my[j*kw+i]=.5-Math.log((1+s)/(1-s))/(4*Math.PI);}
  const lerp=(A,c,r)=>{const fx=c/K,fy=r/K,i=Math.floor(fx),j=Math.floor(fy),u=fx-i,v=fy-j,p=j*kw+i;
    return A[p]*(1-u)*(1-v)+A[p+1]*u*(1-v)+A[p+kw]*(1-u)*v+A[p+kw+1]*u*v;};
  /* Pilih zoom ubin tertinggi yang muat di atlas; tiap petak diberi tepi 4 px dari ubin tetangga. */
  const PT=264,kol=Math.floor(texN/PT),muat=kol*kol-1;
  let z=kecil?17:18,perlu;
  for(;;z--){perlu=new Map();const N=2**z;
    for(let r=0;r<gh-1;r++)for(let c=0;c<gw-1;c++)if(tinggi(c,r)>0){const k=Math.floor(lerp(mx,c+.5,r+.5)*N)+'/'+Math.floor(lerp(my,c+.5,r+.5)*N);if(!perlu.has(k))perlu.set(k,perlu.size+1);}
    if(perlu.size<=muat||z<=13)break;}
  await jeda();if(id!==sesi){ren.dispose();ren.forceContextLoss();return;}
  const N=2**z,ubin=new Map();
  await Promise.all([...perlu.keys()].map(k=>new Promise(ok=>{const im=new Image();im.onload=()=>{ubin.set(k,im);ok();};im.onerror=()=>ok();if(DARI_BERKAS)ok();else im.src=`tiles/citra/${z}/${k}.webp`;})));
  if(id!==sesi){ren.dispose();ren.forceContextLoss();return;}
  const cv=document.createElement('canvas');cv.width=cv.height=texN;const g=cv.getContext('2d');g.fillStyle='#8f9488';g.fillRect(0,0,texN,texN);
  perlu.forEach((no,k)=>{const [x,y]=k.split('/').map(Number),sx=(no%kol)*PT,sy=Math.floor(no/kol)*PT;
    g.save();g.beginPath();g.rect(sx,sy,PT,PT);g.clip();
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const im=ubin.get((x+dx)+'/'+(y+dy));if(im)g.drawImage(im,sx+4+dx*256,sy+4+dy*256,256,256);}
    g.restore();});
  /* Jaring: sel dengan minimal tiga sudut berisi. Titik di batas ubin digandakan supaya teksturnya benar. */
  const pos=[],uv=[],idx=[];let zmin=1e9,zmax=-1e9;
  const cx=ox+W*rx/2,cy=oy+H*ry/2,peta=new Map();
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  const titik=(c,r,no,tx,ty)=>{const key=(r*gw+c)*512+no;let i=peta.get(key);if(i!==undefined)return i;
    i=pos.length/3;peta.set(key,i);const h=tinggi(c,r)/100;if(h<zmin)zmin=h;if(h>zmax)zmax=h;
    const X=ox+(c*st+.5)*rx-cx,Z=-(oy+(r*st+.5)*ry-cy);if(X<x0)x0=X;if(X>x1)x1=X;if(Z<y0)y0=Z;if(Z>y1)y1=Z;
    pos.push(X,h,Z);
    const px=(no%kol)*PT+4+(lerp(mx,c,r)*N-tx)*256,py=Math.floor(no/kol)*PT+4+(lerp(my,c,r)*N-ty)*256;
    uv.push(px/texN,1-py/texN);return i;};
  let titikSel=0;
  for(let r=0;r<gh-1;r++)for(let c=0;c<gw-1;c++){
    const a=tinggi(c,r)>0,b=tinggi(c+1,r)>0,d=tinggi(c,r+1)>0,e=tinggi(c+1,r+1)>0;
    if(a+b+d+e<3)continue;
    const tx=Math.floor(lerp(mx,c+.5,r+.5)*N),ty=Math.floor(lerp(my,c+.5,r+.5)*N);const no=perlu.get(tx+'/'+ty)||0;
    const A=a&&titik(c,r,no,tx,ty),B=b&&titik(c+1,r,no,tx,ty),D=d&&titik(c,r+1,no,tx,ty),E=e&&titik(c+1,r+1,no,tx,ty);
    if(a&&b&&d&&e)idx.push(A,D,B,B,D,E);else if(!e)idx.push(A,D,B);else if(!a)idx.push(B,D,E);else if(!b)idx.push(A,D,E);else idx.push(A,E,B);
    titikSel++;}
  const jml=new Set();let unik=0;peta.forEach((_,k)=>{const q=Math.floor(k/512);if(!jml.has(q)){jml.add(q);unik++;}});peta.clear();jml.clear();
  await jeda();if(id!==sesi){ren.dispose();ren.forceContextLoss();return;}
  const geo=new T.BufferGeometry();
  for(let i=1;i<pos.length;i+=3)pos[i]-=zmin;
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(new T.Uint32BufferAttribute(idx,1));geo.computeVertexNormals();
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(8,ren.capabilities.getMaxAnisotropy());
  const mat=new T.MeshLambertMaterial({map:tex,side:T.DoubleSide});
  const hip=HIPSO.map(h=>new T.Color(h)),vc=new Uint8Array(pos.length),wc=new T.Color();
  for(let i=0;i<pos.length;i+=3){const f=Math.min(.9999,Math.max(0,pos[i+1]/(zmax-zmin)))*4,a=Math.floor(f);wc.copy(hip[a]).lerp(hip[a+1],f-a);vc[i]=wc.r*255;vc[i+1]=wc.g*255;vc[i+2]=wc.b*255;}
  geo.setAttribute('color',new T.BufferAttribute(vc,3,true));
  const matW=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),matR=new T.MeshLambertMaterial({color:'#d8d3c6',side:T.DoubleSide});
  const grup=new T.Group();grup.scale.y=exag;const jalur=new T.Mesh(geo,mat);jalur.frustumCulled=false;grup.add(jalur);
  /* Titik toponimi. */
  const tp=[],tc=[],tpp=[],w=new T.Color();
  TOP.forEach(f=>{const p=f.properties;if(p.tinggi_dtm==null)return;tpp.push(p);tp.push(p.x_utm-cx,p.tinggi_dtm-zmin+3,-(p.y_utm-cy));w.set(KCOL[p.kelompok]||'#333333');tc.push(w.r,w.g,w.b);});
  const tg=new T.BufferGeometry();tg.setAttribute('position',new T.Float32BufferAttribute(tp,3));tg.setAttribute('color',new T.Float32BufferAttribute(tc,3));
  const dk=document.createElement('canvas');dk.width=dk.height=32;const dg=dk.getContext('2d');dg.fillStyle='#fff';dg.beginPath();dg.arc(16,16,14,0,7);dg.fill();
  const dt=new T.CanvasTexture(dk);const pr=Math.min(devicePixelRatio||1,2);
  const tm=new T.PointsMaterial({size:7,depthTest:false,sizeAttenuation:false,vertexColors:true,map:dt,alphaTest:.5});
  const titik3=new T.Points(tg,tm);titik3.frustumCulled=false;titik3.renderOrder=5;grup.add(titik3);
  const vv=new T.Vector3();
  /* Pilih titik: proyeksikan penanda ke layar, ambil yang terdekat ke kursor. */
  const ambil=e=>{const r=ren.domElement.getBoundingClientRect(),px=e.pointerType==='touch'?20:11;let b=null;
    for(let i=0;i<tpp.length;i++){vv.fromBufferAttribute(tg.attributes.position,i);titik3.localToWorld(vv).project(cam);if(vv.z<-1||vv.z>1)continue;
      const d=Math.hypot((vv.x+1)/2*r.width+r.left-e.clientX,(1-vv.y)/2*r.height+r.top-e.clientY);if(d<=px&&(!b||d<b.d))b={d,i};}return b;};
  let tekan=null;
  ren.domElement.addEventListener('pointerdown',e=>{tekan=e.isPrimary?[e.clientX,e.clientY]:null;});
  ren.domElement.addEventListener('pointerup',e=>{if(!tekan||Math.hypot(e.clientX-tekan[0],e.clientY-tekan[1])>6)return;const h=ambil(e);tekan=null;if(h)pilih(tpp[h.i]);else kartu.hidden=true;});
  ren.domElement.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!e.buttons)ren.domElement.style.cursor=ambil(e)?'pointer':'';});
  const sc=new T.Scene();sc.add(grup);const hemi=new T.HemisphereLight(0xffffff,0x9aa095,2.2);sc.add(hemi);const sun=new T.DirectionalLight(0xffffff,1.6);sun.position.set(-1,1.1,-1);sc.add(sun);
  ren.setPixelRatio(pr);
  const cam=new T.PerspectiveCamera(45,1,1,90000);
  const tX=(x0+x1)/2,tZ=(y0+y1)/2,rad=Math.hypot(x1-x0,y1-y0)/2;
  box.insertBefore(ren.domElement,box.firstChild);
  const dsr=bidangDasar();
  const tanahDTM=(x,z)=>{const c=Math.floor((x+cx-ox)/rx),r=Math.floor((-z+cy-oy)/ry);if(c<0||r<0||c>=W||r>=H)return null;const v=R[r*W+c];return v>0?v/100-zmin:null;};
  const tanah=(x,z)=>{const h=tanahDTM(x,z);return (h==null?dsr.tinggi(x,z):h)*exag;};
  /* Langit, kabut, dan tanah jauh supaya cakrawala tidak kosong. */
  const gelap=document.documentElement.dataset.theme==='dark',cLangit=new T.Color(gelap?'#0b1a2e':'#3f86cf'),cUfuk=new T.Color(gelap?'#3a4a56':'#d3e3ec');
  const lg=new T.SphereGeometry(1,32,24),lp=lg.attributes.position,lc=[];for(let i=0;i<lp.count;i++){const t=Math.min(1,Math.max(0,lp.getY(i)/.45));const q=cUfuk.clone().lerp(cLangit,t);lc.push(q.r,q.g,q.b);}
  lg.setAttribute('color',new T.Float32BufferAttribute(lc,3));const lm=new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,depthWrite:false,depthTest:false,fog:false});
  const langit=new T.Mesh(lg,lm);langit.renderOrder=-10;langit.frustumCulled=false;langit.scale.setScalar(1000);sc.add(langit);
  sc.fog=new T.Fog(cUfuk,20000,60000);sc.add(dsr.grup);
  /* Titik putar awal: titik jaring terdekat ke tengah koridor. */
  let bi=0,bd=1e18;for(let i=0;i<pos.length;i+=3){const d=(pos[i]-tX)**2+(pos[i+2]-tZ)**2;if(d<bd){bd=d;bi=i;}}
  const pX=pos[bi],pZ=pos[bi+2];
  const ukur=()=>{const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();};
  ukur();
  const tg2=Math.tan(22.5*Math.PI/180),jauh=Math.max((y1-y0)/2/tg2,(x1-x0)/2/(tg2*cam.aspect))*1.22;
  const ctl=kendali(cam,ren.domElement,{x:tX,z:tZ,d:jauh,miring:0},{min:20,maks:jauh*1.35,tanah,batas:{x0:dsr.x0,x1:dsr.x1,z0:dsr.z0,z1:dsr.z1}});
  const ro=new ResizeObserver(ukur);ro.observe(box);
  S={jalur,bahan:{citra:mat,warna:matW,relief:matR},hemi,sun,dasarMat:dsr.mat,ren,ctl,cam,grup,ro,dasar:dsr.grup,raf:0,buang:[geo,tex,mat,matW,matR,tg,tm,dt,lg,lm,...dsr.buang],titik:unik,tex:texN,z,res:st*rx,zmin,zmax};
  box.kamera=cam;
  /* Label nama: elemen HTML yang diproyeksikan; yang bertumpuk atau terlalu jauh disembunyikan. */
  const L3=tpp.map((p,i)=>{const b=document.createElement('button');b.type='button';b.tabIndex=-1;b.innerHTML=badge(p.kelompok)+'<span>'+esc(p.nama)+'</span>';b.onclick=()=>pilih(p);lbls.appendChild(b);return {b,i,w:0,on:false,x:0,y:0};});
  lbls.onwheel=e=>{e.preventDefault();ren.domElement.dispatchEvent(new WheelEvent('wheel',e));};
  let bing=0;
  const label=()=>{const w=box.clientWidth,h=box.clientHeight,st=box.keadaan&&box.keadaan();if(!st)return;const hit=bing++%8===0;
    L3.forEach(l=>{vv.fromBufferAttribute(tg.attributes.position,l.i);titik3.localToWorld(vv);l.j=vv.distanceTo(cam.position);vv.project(cam);l.x=(vv.x+1)/2*w;l.y=(1-vv.y)/2*h;l.ok=vv.z>-1&&vv.z<1&&l.x>0&&l.x<w&&l.y>70&&l.y<h;});
    if(hit){const pakai=[],maks=kecil?12:34,batasJ=Math.max(700,st.d*1.9);
      [...L3].sort((a,b)=>a.j-b.j).forEach(l=>{let on=l.ok&&st.d<(kecil?4200:6500)&&l.j<batasJ&&pakai.length<maks;
        if(on){if(!l.w){l.b.style.display='flex';l.w=l.b.offsetWidth;}const q=[l.x-l.w/2-3,l.y-44,l.x+l.w/2+3,l.y-12];on=!pakai.some(p=>p[0]<q[2]&&p[2]>q[0]&&p[1]<q[3]&&p[3]>q[1]);if(on)pakai.push(q);}
        l.on=on;l.b.style.display=on?'flex':'none';});}
    L3.forEach(l=>{if(l.on)l.b.style.transform=`translate(${(l.x-l.w/2).toFixed(1)}px,${(l.y-41).toFixed(1)}px)`;});};
  /* Baca tinggi di kursor (paling banyak 20 kali per detik); di layar sentuh lewat ketuk-tahan. */
  let tAkhir=0,tahan=0;
  const bacaDi=(X,Y,sentuh)=>{const p=ctl.kena(X,Y);if(!p){baca.hidden=true;return;}const h=tanahDTM(p.x,p.z);
    baca.textContent=`Tinggi: ${h==null?'di luar DTM':fmt(h+zmin,1)+' m'} · ${(p.x+cx).toFixed(1)} mE · ${(cy-p.z).toFixed(1)} mN`;baca.hidden=false;
    const bw=baca.offsetWidth,bh=baca.offsetHeight,w=box.clientWidth,h2=box.clientHeight;
    baca.style.transform=`translate(${Math.max(6,Math.min(w-bw-6,sentuh?X-bw/2:X+16))}px,${Math.max(6,Math.min(h2-bh-6,sentuh?Y-70:Y+16))}px)`;};
  const batalTahan=()=>{clearTimeout(tahan);tahan=0;};
  ren.domElement.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){if(e.buttons){baca.hidden=true;return;}const t=performance.now();if(t-tAkhir<50)return;tAkhir=t;bacaDi(e.clientX,e.clientY,false);}
    else if(tekan&&Math.hypot(e.clientX-tekan[0],e.clientY-tekan[1])>8){batalTahan();baca.hidden=true;}});
  ren.domElement.addEventListener('pointerdown',e=>{batalTahan();if(e.pointerType==='mouse')return;baca.hidden=true;if(!e.isPrimary)return;const X=e.clientX,Y=e.clientY;tahan=setTimeout(()=>{tekan=null;bacaDi(X,Y,true);},450);});
  ren.domElement.addEventListener('pointerup',e=>{batalTahan();if(e.pointerType!=='mouse')setTimeout(()=>{baca.hidden=true;},2500);});
  ren.domElement.addEventListener('pointercancel',batalTahan);ren.domElement.addEventListener('pointerleave',()=>{baca.hidden=true;});
  const putar=()=>{if(!S)return;S.raf=requestAnimationFrame(putar);ctl.update();langit.position.copy(cam.position);sc.fog.near=9000+cam.position.y*1.5;sc.fog.far=26000+cam.position.y*2.5;ren.render(sc,cam);label();};putar();terapMuka();
  pesan.textContent='';keterangan();if(tujuan){if(tujuan.kam){const k=tujuan.kam;ctl.ke(k.x,k.z,k.d,k.m,k.a);}else ctl.ke(tujuan.x-cx,-(tujuan.y-cy),600,57*Math.PI/180);tujuan=null;}
  inf.hidden=navi.hidden=false;bukaKet(false);dsr.muat();
  box.dataset.info=JSON.stringify({titik:unik,titikGPU:pos.length/3,segitiga:idx.length/3,langkah:st,zoom:z,ubinPerlu:perlu.size,ubinAda:ubin.size,tekstur:texN,penanda:tp.length/3,ms:Math.round(performance.now()-t0)});

  /* Bidang sekitar segmen. Tingginya interpolasi halus dari tepi koridor (perkiraan), diturunkan sedikit di bawah DTM. */
  function bidangDasar(){
    const E0=351500,E1=359500,N0=9969000,N1=9977000,n=128,m=n+1,dE=(E1-E0)/n,dN=(N1-N0)/n;
    const lo=new Float32Array(m*m).fill(NaN);
    for(let r=0;r<H;r+=2)for(let c=0;c<W;c+=2){const v=R[r*W+c];if(!(v>0))continue;const h=v/100-zmin,i=Math.round((ox+c*rx-E0)/dE),j=Math.round((N1-(oy+r*ry))/dN);
      for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const q=j+a,p=i+b;if(p<0||q<0||p>n||q>n)continue;const k=q*m+p;if(!(lo[k]<=h))lo[k]=h;}}
    const tetap=new Uint8Array(m*m);let jml=0,rata=0;for(let k=0;k<lo.length;k++)if(lo[k]===lo[k]){tetap[k]=1;jml++;rata+=lo[k];}rata/=jml||1;
    /* Isi bertingkat: sebar ke luar dari koridor, lalu haluskan. */
    const isi=lo.slice();let antre=[];for(let k=0;k<isi.length;k++)if(tetap[k])antre.push(k);
    while(antre.length){const lanjut=[];for(const k of antre){const x=k%m,y=(k/m)|0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const p=x+a,q=y+b;if(p<0||q<0||p>n||q>n)continue;const t=q*m+p;if(isi[t]!==isi[t]){isi[t]=isi[k];lanjut.push(t);}}}antre=lanjut;}
    for(let it=0;it<400;it++)for(let y=0;y<m;y++)for(let x=0;x<m;x++){const k=y*m+x;if(tetap[k])continue;const a=isi[y*m+Math.max(0,x-1)],b=isi[y*m+Math.min(n,x+1)],d=isi[Math.max(0,y-1)*m+x],e=isi[Math.min(n,y+1)*m+x];isi[k]=(a+b+d+e)/4;}
    const tw=kecil?15:16,Nt=2**tw,px=[],uvd=[];
    const merc=(E,Nn)=>{const [lon,lat]=proj4(UTM,'WGS84',[E,Nn]),q=Math.sin(lat*Math.PI/180);return [(lon+180)/360*Nt,(.5-Math.log((1+q)/(1-q))/(4*Math.PI))*Nt];};
    let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;[[E0,N0],[E0,N1],[E1,N0],[E1,N1]].forEach(([e,q])=>{const [x,y]=merc(e,q);a0=Math.min(a0,x);a1=Math.max(a1,x);b0=Math.min(b0,y);b1=Math.max(b1,y);});
    const u0=Math.floor(a0),u1=Math.floor(a1),v0=Math.floor(b0),v1=Math.floor(b1),sisi=Math.max(u1-u0,v1-v0)+1,cn=Math.min(texN,sisi*256),q=cn/sisi;
    for(let j=0;j<m;j++)for(let i=0;i<m;i++){const E=E0+i*dE,Nn=N1-j*dN;px.push(E-cx,isi[j*m+i]-2.5,-(Nn-cy));const [x,y]=merc(E,Nn);uvd.push((x-u0)/sisi,1-(y-v0)/sisi);}
    const ix=[];for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*m+i;ix.push(k,k+m,k+1,k+1,k+m,k+m+1);}
    const gd=new T.BufferGeometry();gd.setAttribute('position',new T.Float32BufferAttribute(px,3));gd.setAttribute('uv',new T.Float32BufferAttribute(uvd,2));gd.setIndex(ix);gd.computeVertexNormals();
    const kv=document.createElement('canvas');kv.width=kv.height=cn;const kg=kv.getContext('2d');kg.fillStyle='#75806a';kg.fillRect(0,0,cn,cn);
    const td=new T.CanvasTexture(kv);td.colorSpace=T.SRGBColorSpace;td.anisotropy=Math.min(8,ren.capabilities.getMaxAnisotropy());
    const md=new T.MeshLambertMaterial({map:td,polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:4});
    const bd=new T.Mesh(gd,md);bd.frustumCulled=false;
    /* Sekitar yang jauh: citra Esri zoom rendah, datar. */
    const zj=12,nj=7,kj=document.createElement('canvas');kj.width=kj.height=nj*256;const gk=kj.getContext('2d');gk.fillStyle='#3c5140';gk.fillRect(0,0,nj*256,nj*256);
    const tj=new T.CanvasTexture(kj);tj.colorSpace=T.SRGBColorSpace;
    const pusat=merc((E0+E1)/2,(N0+N1)/2).map(v=>v/Nt*2**zj),jx=Math.floor(pusat[0])-3,jy=Math.floor(pusat[1])-3,SJ=26000,sg=12;
    const gj=new T.PlaneGeometry(2*SJ,2*SJ,sg,sg);gj.rotateX(-Math.PI/2);{const a=gj.attributes.position,b=gj.attributes.uv;for(let i=0;i<a.count;i++){const [x,y]=merc((E0+E1)/2+a.getX(i),(N0+N1)/2-a.getZ(i));b.setXY(i,(x/Nt*2**zj-jx)/nj,1-(y/Nt*2**zj-jy)/nj);}}
    let tepi=1e9;for(let i=0;i<m;i++)tepi=Math.min(tepi,isi[i],isi[n*m+i],isi[i*m],isi[i*m+n]);
    const mj=new T.MeshLambertMaterial({map:tj});const jh=new T.Mesh(gj,mj);jh.position.set((E0+E1)/2-cx,Math.min(tepi,...isi)-12,-((N0+N1)/2-cy));jh.frustumCulled=false;
    const gr=new T.Group();gr.scale.y=exag;gr.add(jh,bd);
    const tinggi=(x,z)=>{const fx=(x+cx-E0)/dE,fy=(N1-(cy-z))/dN;if(fx<0||fy<0||fx>n||fy>n)return rata-60;const i=Math.min(n-1,Math.floor(fx)),j=Math.min(n-1,Math.floor(fy)),u=fx-i,v=fy-j,k=j*m+i;
      return isi[k]*(1-u)*(1-v)+isi[k+1]*u*(1-v)+isi[k+m]*(1-u)*v+isi[k+m+1]*u*v-2.5;};
    /* Citra Esri dimuat peramban saat itu juga; bila gagal, warna netral tetap dipakai. */
    const muat=()=>{let ganti=0;for(let y=0;y<nj;y++)for(let x=0;x<nj;x++){const im=new Image();im.crossOrigin='anonymous';im.onload=()=>{if(id!==sesi||!S)return;gk.drawImage(im,x*256,y*256);tj.needsUpdate=true;};im.src=`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${zj}/${jy+y}/${jx+x}`;}
      const st={ada:0,gagal:0,total:(u1-u0+1)*(v1-v0+1)};box.dataset.dasar=JSON.stringify(st);
      const segar=()=>{if(ganti)return;ganti=setTimeout(()=>{ganti=0;if(id===sesi&&S)td.needsUpdate=true;},250);};
      for(let y=v0;y<=v1;y++)for(let x=u0;x<=u1;x++){const im=new Image();im.crossOrigin='anonymous';
        im.onload=()=>{if(id!==sesi)return;kg.drawImage(im,(x-u0)*q,(y-v0)*q,q+.5,q+.5);st.ada++;box.dataset.dasar=JSON.stringify(st);segar();};
        im.onerror=()=>{st.gagal++;if(id===sesi)box.dataset.dasar=JSON.stringify(st);};
        im.src=`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${tw}/${y}/${x}`;}};
    return {grup:gr,mat:[md,mj],tinggi,muat,buang:[gd,td,md,gj,mj,tj],x0:E0-cx,x1:E1-cx,z0:-(N1-cy),z1:-(N0-cy)};
  }

  /* Kendali kamera: titik pandang selalu di permukaan, kamera selalu di atas permukaan. */
  function kendali(cam,el,awal,o){
    const MAKS=85*Math.PI/180,jepit=(v,a,b)=>Math.min(b,Math.max(a,v));
    const g={x:awal.x,z:awal.z,d:awal.d,m:awal.miring,a:0},c={...g,y:o.tanah(g.x,g.z)};
    const ray=new T.Raycaster(),kur=new T.Vector2(),arah=new T.Vector3(),sinyal=new AbortController(),op={signal:sinyal.signal};
    const rapi=()=>{g.x=jepit(g.x,o.batas.x0,o.batas.x1);g.z=jepit(g.z,o.batas.z0,o.batas.z1);g.d=jepit(g.d,o.min,o.maks);g.m=jepit(g.m,0,MAKS);};
    const pasang=()=>{const s=Math.sin(c.m)*c.d;cam.position.set(c.x+s*Math.sin(c.a),c.y+Math.cos(c.m)*c.d,c.z+s*Math.cos(c.a));
      /* Jangan menembus tanah di bawah kamera maupun di antara kamera dan titik pandang. */
      const bebas=Math.max(4,c.d*.03);let min=o.tanah(cam.position.x,cam.position.z)+bebas;
      for(let i=1;i<8;i++){const t=i/8,h=o.tanah(cam.position.x+(c.x-cam.position.x)*t,cam.position.z+(c.z-cam.position.z)*t)+bebas*(1-t);const perlu=(h-c.y*t)/(1-t);if(t<.9&&perlu>min)min=Math.min(perlu,c.y+c.d*1.5);}
      if(cam.position.y<min)cam.position.y=min;
      if(c.m<.01){cam.up.set(-Math.sin(c.a),0,-Math.cos(c.a));}else cam.up.set(0,1,0);
      cam.lookAt(c.x,c.y,c.z);const tg=cam.position.y-o.tanah(cam.position.x,cam.position.z);cam.near=jepit(tg*.15,.5,400);cam.far=90000;cam.updateProjectionMatrix();cam.updateMatrixWorld();};
    const sinar=(X,Y)=>{const r=el.getBoundingClientRect();kur.set((X-r.left)/r.width*2-1,1-(Y-r.top)/r.height*2);ray.setFromCamera(kur,cam);return ray.ray;};
    /* Titik tanah di bawah kursor; null bila mengarah ke langit. */
    const kena=(X,Y)=>{const r=sinar(X,Y),p=r.origin.clone(),L=c.d*8+2000;let t=0;for(let i=0;i<220;i++){const h=p.y-o.tanah(p.x,p.z);if(h<.5)return p;t+=Math.max(1,h*.6);if(t>L)return null;p.copy(r.direction).multiplyScalar(t).add(r.origin);}return p;};
    const bidang=(X,Y,y)=>{const r=sinar(X,Y);if(r.direction.y>-.02)return null;const t=(y-r.origin.y)/r.direction.y;return t>0&&t<c.d*8+2000?r.direction.clone().multiplyScalar(t).add(r.origin):null;};
    const zoom=(f,X,Y,langsung)=>{const d0=g.d;let d=jepit(g.d*f,o.min,o.maks);const k=d/d0;const p=X==null?null:kena(X,Y);
      if(p){g.x=p.x+(g.x-p.x)*k;g.z=p.z+(g.z-p.z)*k;}g.d=d;
      /* Saat menjauh melewati tampilan awal, kembali ke tengah koridor supaya jalur tidak keluar layar. */
      if(k>1&&d>awal.d*.8){const w=jepit((d-awal.d*.8)/(o.maks-awal.d*.8),0,1);g.x+=(awal.x-g.x)*w;g.z+=(awal.z-g.z)*w;}else if(f>1&&d>=o.maks*.999){g.x=awal.x;g.z=awal.z;}
      rapi();if(langsung){Object.assign(c,g);}};
    const geser=(p0,X,Y)=>{const p1=bidang(X,Y,p0.y);if(!p1)return;g.x+=p0.x-p1.x;g.z+=p0.z-p1.z;rapi();c.x=g.x;c.z=g.z;c.y=o.tanah(c.x,c.z)*.15+c.y*.85;pasang();};
    const jari=new Map();let mode=null,p0=null,lx=0,ly=0,dua=null;
    const ukurDua=()=>{const [a,b]=[...jari.values()];return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)||1,r:Math.atan2(b.y-a.y,b.x-a.x)};};
    const mulaiGeser=(X,Y)=>{p0=kena(X,Y);mode=p0?'geser':null;if(p0){Object.assign(g,{x:c.x,z:c.z,d:c.d,m:c.m,a:c.a});}};
    el.addEventListener('contextmenu',e=>e.preventDefault(),op);
    el.addEventListener('pointerdown',e=>{try{el.setPointerCapture(e.pointerId)}catch(x){}jari.set(e.pointerId,{x:e.clientX,y:e.clientY});lx=e.clientX;ly=e.clientY;
      if(jari.size===2){mode='dua';Object.assign(g,{x:c.x,z:c.z,d:c.d,m:c.m,a:c.a});dua=ukurDua();}
      else if(jari.size===1){if(e.button===2||e.button===1||(e.button===0&&(e.ctrlKey||e.metaKey||e.shiftKey)))mode='putar';else mulaiGeser(e.clientX,e.clientY);el.classList.add('seret');}},op);
    el.addEventListener('pointermove',e=>{if(!jari.has(e.pointerId))return;jari.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(mode==='geser')geser(p0,e.clientX,e.clientY);
      else if(mode==='putar'){g.a-=(e.clientX-lx)*.005;g.m-=(e.clientY-ly)*.005;rapi();c.a=g.a;c.m=g.m;}
      else if(mode==='dua'&&jari.size===2){const n=ukurDua();zoom(dua.d/n.d,n.x,n.y,true);let r=n.r-dua.r;if(r>Math.PI)r-=2*Math.PI;if(r<-Math.PI)r+=2*Math.PI;g.a+=r;g.m-=(n.y-dua.y)*.004;rapi();c.a=g.a;c.m=g.m;dua=n;pasang();}
      lx=e.clientX;ly=e.clientY;},op);
    const lepas=e=>{jari.delete(e.pointerId);if(jari.size===1){const a=[...jari.values()][0];lx=a.x;ly=a.y;mulaiGeser(a.x,a.y);}else if(!jari.size){mode=null;el.classList.remove('seret');}};
    el.addEventListener('pointerup',lepas,op);el.addEventListener('pointercancel',lepas,op);
    el.addEventListener('wheel',e=>{e.preventDefault();const dy=e.deltaY*(e.deltaMode===1?33:e.deltaMode===2?400:1);zoom(Math.exp(jepit(dy,-240,240)*.0016),e.clientX,e.clientY);},{passive:false,signal:sinyal.signal});
    const kom=navi.querySelector('.kom'),mir=navi.querySelector('.mir');
    const norm=a=>Math.atan2(Math.sin(a),Math.cos(a));
    kom.onclick=()=>{c.a=norm(c.a);g.a=0;};
    mir.onclick=()=>{g.m=g.m>.25?0:57*Math.PI/180;};
    navi.querySelector('.awl').onclick=()=>{c.a=norm(c.a);Object.assign(g,{x:awal.x,z:awal.z,d:awal.d,m:awal.miring,a:0});rapi();};
    navi.querySelector('.zin').onclick=()=>zoom(.6);navi.querySelector('.zout').onclick=()=>zoom(1/.6);
    rapi();Object.assign(c,g);c.y=o.tanah(c.x,c.z);pasang();
    box.keadaan=()=>({...c,gd:g.d,y:c.y,cam:cam.position.toArray(),tanahKamera:o.tanah(cam.position.x,cam.position.z),near:cam.near});
    return {kena,ke(x,z,d,m,a){Object.assign(g,{x,z,d,m});if(a!==undefined)g.a=a;rapi();},update(){const k=.16;c.x+=(g.x-c.x)*k;c.z+=(g.z-c.z)*k;c.d+=(g.d-c.d)*k;c.m+=(g.m-c.m)*k;c.a+=(g.a-c.a)*k;c.y+=(o.tanah(c.x,c.z)-c.y)*k;pasang();
        kom.firstElementChild.style.transform=`rotate(${c.a}rad)`;const t=g.m>.25?'2D':'3D';if(mir.textContent!==t){mir.textContent=t;mir.title=t==='2D'?'Lihat tegak dari atas':'Lihat miring';mir.setAttribute('aria-label',mir.title);}},
      tinggiBerubah(){c.y=o.tanah(c.x,c.z);},dispose(){sinyal.abort();box.keadaan=null;}};
  }
}
})();
