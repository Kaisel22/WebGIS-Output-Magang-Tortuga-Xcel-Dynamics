/* Kelancaran peta. Dimuat tepat setelah leaflet.js, sebelum skrip halaman.
   1. Ortofoto besar (sampai 8000 x 12000 px, ratusan MB setelah di-decode) dipecah jadi potongan 2048 px
      (daftar di data/potongan.js). Peramban cukup men-decode potongan yang terlihat, jadi zoom/geser/buka titik tidak patah-patah.
   2. Gambar overlay di-decode di luar utas utama (decoding=async).
   3. Ubin tidak dimuat ulang di tiap langkah animasi zoom, hanya di akhir zoom. */
(function(){
'use strict';
const asli=L.imageOverlay;
L.ImageOverlay.include({_initImageAsli:L.ImageOverlay.prototype._initImage,_initImage(){this._initImageAsli();const i=this._image;if(i&&i.tagName==='IMG')i.decoding='async';}});
L.imageOverlay=function(url,bounds,opt){
  const P=window.POTONGAN&&window.POTONGAN[url];if(!P)return asli(url,bounds,opt);
  const b=L.latLngBounds(bounds),crs=L.CRS.EPSG3857,nw=crs.project(b.getNorthWest()),se=crs.project(b.getSouthEast());
  const X=px=>nw.x+(se.x-nw.x)*px/P.w,Y=py=>nw.y+(se.y-nw.y)*py/P.h,g=L.featureGroup();
  for(let r=0;r<P.b;r++)for(let c=0;c<P.k;c++){
    const x0=c*P.s,y0=r*P.s,x1=Math.min(P.w,(c+1)*P.s+1),y1=Math.min(P.h,(r+1)*P.s+1);
    g.addLayer(asli(`${P.d}_${r}_${c}.webp`,[crs.unproject(L.point(X(x0),Y(y1))),crs.unproject(L.point(X(x1),Y(y0)))],opt));}
  g._potongan=true;g._url=url;g._bounds=b;
  g.setOpacity=v=>{g.eachLayer(l=>l.setOpacity(v));return g;};
  g.getElement=()=>null;g.getBounds=()=>b;
  return g;
};
L.GridLayer.mergeOptions({updateWhenZooming:false});

/* 4. Ortofoto ubin XYZ (data/tiles, dipotong dari ortofoto asli; daftar ubin di data/tiles/ada.js).
      Mulai zoom 15 ubin menggantikan gambar lama supaya tidak pecah saat diperbesar.
      Gambar lama tetap dipakai di zoom jauh, cetak, dan 3D. */
const opas=(l,v)=>{if(l.setOpacity)l.setOpacity(v);else if(l.eachLayer)l.eachLayer(x=>opas(x,v));};
const tiap=(l,f)=>{if(l.eachLayer)l.eachLayer(x=>tiap(x,f));else f(l);};
window.citraUbin=lama=>{
  const A=window.UBIN_ADA;if(!A)return lama;
  const S=new Set();Object.entries(A).forEach(([z,X])=>Object.entries(X).forEach(([x,ys])=>ys.split(',').forEach(r=>{const [a,b]=r.split('-').map(Number);for(let y=a;y<=(b??a);y++)S.add(z+'/'+x+'/'+y);})));
  const zs=Object.keys(A).map(Number),Ubin=L.TileLayer.extend({createTile(c,done){if(S.has(c.z+'/'+c.x+'/'+c.y))return L.TileLayer.prototype.createTile.call(this,c,done);const d=document.createElement('div');setTimeout(()=>done(null,d),0);return d;}});
  const ubin=new Ubin('data/tiles/{z}/{x}/{y}.webp',{pane:'citra',minZoom:Math.min(...zs),maxNativeZoom:Math.max(...zs),maxZoom:22,keepBuffer:1,attribution:'',className:'ubin-orto'});
  const g=L.layerGroup([lama,ubin]);g.setOpacity=v=>{opas(lama,v);ubin.setOpacity(v);return g;};g.ubin=ubin;g.lama=lama;
  const atur=()=>{const m=g._map;if(!m)return;const v=m.getZoom()>=15?'hidden':'';tiap(lama,l=>{const e=l.getElement&&l.getElement();if(e)e.style.visibility=v;});};
  lama.on&&lama.on('add',()=>setTimeout(atur,0));
  g.onAdd=function(m){L.LayerGroup.prototype.onAdd.call(this,m);m.on('zoomend',atur);setTimeout(atur,0);};
  g.onRemove=function(m){m.off('zoomend',atur);L.LayerGroup.prototype.onRemove.call(this,m);};
  return g;
};
})();
