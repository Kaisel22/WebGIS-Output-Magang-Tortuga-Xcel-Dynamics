/* Kelancaran peta. Dimuat tepat setelah leaflet.js, sebelum skrip halaman.
   1. Ortofoto besar (sampai 8000 x 12000 px, ratusan MB setelah di-decode) dipecah jadi potongan 2048 px
      (daftar di data/potongan.js). Peramban cukup men-decode potongan yang terlihat, jadi zoom/geser/buka titik tidak patah-patah.
   2. Gambar overlay di-decode di luar utas utama (decoding=async).
   3. Ubin tidak dimuat ulang di tiap langkah animasi zoom, hanya di akhir zoom. */
(function(){
'use strict';
const asli=L.imageOverlay,semuaPotongan=[];
/* Dipanggil sebelum cetak: muat sekarang potongan yang terlihat (tanpa menunggu jeda). */
window.muatPotonganTerlihat=()=>semuaPotongan.forEach(g=>{if(g._map)g.muatTerlihat();});
L.ImageOverlay.include({_initImageAsli:L.ImageOverlay.prototype._initImage,_initImage(){this._initImageAsli();const i=this._image;if(i&&i.tagName==='IMG')i.decoding='async';}});
L.imageOverlay=function(url,bounds,opt){
  const P=window.POTONGAN&&window.POTONGAN[url];if(!P)return asli(url,bounds,opt);
  const b=L.latLngBounds(bounds),crs=L.CRS.EPSG3857,nw=crs.project(b.getNorthWest()),se=crs.project(b.getSouthEast());
  const X=px=>nw.x+(se.x-nw.x)*px/P.w,Y=py=>nw.y+(se.y-nw.y)*py/P.h,g=L.featureGroup(),o=Object.assign({},opt),tunda=[];
  for(let r=0;r<P.b;r++)for(let c=0;c<P.k;c++){
    const x0=c*P.s,y0=r*P.s,x1=Math.min(P.w,(c+1)*P.s+1),y1=Math.min(P.h,(r+1)*P.s+1);
    tunda.push([`${P.d}_${r}_${c}.webp`,L.latLngBounds(crs.unproject(L.point(X(x0),Y(y1))),crs.unproject(L.point(X(x1),Y(y0))))]);}
  /* Potongan baru dimuat saat terlihat (zoom di bawah zoom ubin), bukan semuanya sekaligus di awal. */
  const muat=()=>{const m=g._map;if(!m||!tunda.length)return;if(window.UBIN_ADA&&m.getZoom()>=zoomUbin())return;
    const v=m.getBounds().pad(.25);for(let i=tunda.length-1;i>=0;i--)if(v.intersects(tunda[i][1])){const [u,bb]=tunda.splice(i,1)[0];g.addLayer(asli(u,bb,o));}};
  /* Ditunda sampai peta diam: lapisan dipasang sebelum tampilan awal diatur (zoom 9), jangan muat potongan untuk zoom itu. */
  let jeda=0;const jadwal=()=>{clearTimeout(jeda);jeda=setTimeout(muat,400);};
  g.on('add',()=>{g._map.on('moveend zoomend',jadwal);jadwal();});g.on('remove',e=>{clearTimeout(jeda);e.target._map&&e.target._map.off('moveend zoomend',jadwal);});
  g.muatSemua=()=>{const m=g._map;if(m)tunda.splice(0).forEach(([u,bb])=>g.addLayer(asli(u,bb,o)));};g.muatTerlihat=muat;
  g._potongan=true;g._url=url;g._bounds=b;semuaPotongan.push(g);
  g.setOpacity=v=>{o.opacity=v;g.eachLayer(l=>l.setOpacity(v));return g;};
  g.getElement=()=>null;g.getBounds=()=>b;
  return g;
};
L.GridLayer.mergeOptions({updateWhenZooming:false});
/* Zoom terkecil yang memakai ubin XYZ: semua zoom bila data/tiles/ada.js ada (di bawah ubin terkecil ubin itu
   diperkecil, minNativeZoom). Tanpa ubin, potongan gambar lama dipakai. */
const zoomUbin=()=>window.UBIN_ADA?0:99;

/* 4. Ortofoto ubin XYZ (data/tiles, dipotong dari ortofoto asli; daftar ubin di data/tiles/ada.js).
      Ubin menggantikan gambar lama di semua zoom, jadi hanya bagian yang terlihat yang diunduh.
      Gambar lama (ortho*.webp dan potongannya) tetap ada di folder data, tetapi tidak dimuat. */
const opas=(l,v)=>{if(l.setOpacity)l.setOpacity(v);else if(l.eachLayer)l.eachLayer(x=>opas(x,v));};
const tiap=(l,f)=>{if(l.eachLayer)l.eachLayer(x=>tiap(x,f));else f(l);};
window.citraUbin=lama=>{
  const A=window.UBIN_ADA;if(!A)return lama;
  const S=new Set();Object.entries(A).forEach(([z,X])=>Object.entries(X).forEach(([x,ys])=>ys.split(',').forEach(r=>{const [a,b]=r.split('-').map(Number);for(let y=a;y<=(b??a);y++)S.add(z+'/'+x+'/'+y);})));
  const zs=Object.keys(A).map(Number),Ubin=L.TileLayer.extend({createTile(c,done){if(S.has((c.z+(this.options.zoomOffset||0))+'/'+c.x+'/'+c.y))return L.TileLayer.prototype.createTile.call(this,c,done);const d=document.createElement('div');setTimeout(()=>done(null,d),0);return d;}});
  /* Batas ubin (dari ubin di zoom terkecil) supaya Leaflet tidak menelusuri petak kosong saat peta diperkecil jauh. */
  const z0=Math.min(...zs),n0=2**z0,lng=x=>x/n0*360-180,lat=y=>Math.atan(Math.sinh(Math.PI*(1-2*y/n0)))*180/Math.PI,bb=L.latLngBounds([]);
  Object.entries(A[z0]).forEach(([x,ys])=>ys.split(',').forEach(r=>{const [a,b]=r.split('-').map(Number);bb.extend([lat(a),lng(+x)]);bb.extend([lat((b??a)+1),lng(+x+1)]);}));
  const ubin=new Ubin('data/tiles/{z}/{x}/{y}.webp',{pane:'citra',minZoom:0,minNativeZoom:z0,bounds:bb,maxNativeZoom:Math.max(...zs),maxZoom:22,keepBuffer:1,attribution:'',className:'ubin-orto'});
  const g=L.layerGroup([lama,ubin]);g.setOpacity=v=>{opas(lama,v);ubin.setOpacity(v);return g;};g.ubin=ubin;g.lama=lama;
  const atur=()=>{const m=g._map;if(!m)return;const v=m.getZoom()>=zoomUbin()?'hidden':'';tiap(lama,l=>{const e=l.getElement&&l.getElement();if(e)e.style.visibility=v;});};
  lama.on&&lama.on('add',()=>setTimeout(atur,0));
  g.onAdd=function(m){L.LayerGroup.prototype.onAdd.call(this,m);m.on('zoomend',atur);setTimeout(atur,0);};
  g.onRemove=function(m){m.off('zoomend',atur);L.LayerGroup.prototype.onRemove.call(this,m);};
  return g;
};
})();
