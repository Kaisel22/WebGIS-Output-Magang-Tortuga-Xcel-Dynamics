/* Arah peta 2D, tanpa pustaka tambahan. Dimatikan dengan ?arah=lama. Menimpa fungsi internal Leaflet 1.9.4:
   uji ulang bila Leaflet diganti.
   Panel peta Leaflet diputar dengan CSS; titik layar, seretan, ubin, kanvas, popup, dan label disesuaikan di sini.
   h = arah yang berada di atas layar (0 = utara, 90 = timur). Peta diputar -h derajat. */
(function(){
'use strict';
if(new URLSearchParams(location.search).get('arah')==='lama')return;
const RAD=Math.PI/180,norm=d=>((d%360)+360)%360;
let h=0,co=1,si=0,cetakUtara=false,simpanan=null;
try{cetakUtara=localStorage.getItem('cetak-utara')==='1';}catch(e){}
const el=map.getContainer(),mp=map.getPanes().mapPane,bk=document.createElement('div');
/* Pembungkus berukuran nol: Leaflet melewatinya saat menghitung skala induk. */
bk.style.cssText='position:absolute;left:0;top:0;width:0;height:0;z-index:400';el.insertBefore(bk,mp);bk.appendChild(mp);
const tengah=()=>map.getSize().divideBy(2);
const putar=(p,c,s)=>L.point(p.x*c-p.y*s,p.x*s+p.y*c);
const keLayar=v=>putar(v,co,si),kePeta=v=>putar(v,co,-si);
window.layarKePeta=v=>h?kePeta(L.point(v)):L.point(v);
window.arahPeta=()=>-h;
/* ---- Titik layar <-> titik lapisan ---- */
const P=L.Map.prototype;
map.containerPointToLayerPoint=function(p){p=L.point(p);if(h){const t=tengah();p=kePeta(p.subtract(t)).add(t);}return p.subtract(this._getMapPanePos());};
map.layerPointToContainerPoint=function(p){p=L.point(p).add(this._getMapPanePos());if(h){const t=tengah();p=keLayar(p.subtract(t)).add(t);}return p;};
map.getBounds=function(){if(!h)return P.getBounds.call(this);const s=this.getSize();return L.latLngBounds([[0,0],[s.x,0],[0,s.y],[s.x,s.y]].map(q=>this.containerPointToLatLng(q)));};
window.ukuranPutar=(w,t)=>h?[Math.abs(w*co)+Math.abs(t*si),Math.abs(w*si)+Math.abs(t*co)]:[w,t];
map.getBoundsZoom=function(b,dalam,pad){
  if(!h||dalam)return P.getBoundsZoom.call(this,b,dalam,pad);b=L.latLngBounds(b);
  const z=this.getZoom(),a=this.project(b.getNorthWest(),z),c=this.project(b.getSouthEast(),z),[w,t]=window.ukuranPutar(c.x-a.x,c.y-a.y),u=this.getSize().subtract(L.point(pad||[0,0])),sn=this.options.zoomSnap;
  let n=this.getScaleZoom(Math.min(u.x/w,u.y/t),z);if(sn){n=Math.round(n/(sn/100))*(sn/100);n=Math.floor(n/sn)*sn;}
  return Math.max(this.getMinZoom(),Math.min(this.getMaxZoom(),n));};
/* ---- Seret peta ---- */
const up0=L.Draggable.prototype._updatePosition;
L.Draggable.include({_updatePosition(){if(h&&this._element===mp)this._newPos=this._startPos.add(kePeta(this._newPos.subtract(this._startPos)));return up0.call(this);}});
/* ---- Ubin dan kanvas menutup lingkaran diagonal, jadi memutar tidak memunculkan celah ---- */
const tb0=L.GridLayer.prototype._getTiledPixelBounds;
L.GridLayer.include({_getTiledPixelBounds(c){if(!h)return tb0.call(this,c);const m=this._map,z=m._animatingZoom?Math.max(m._animateToZoom,m.getZoom()):m.getZoom(),sk=m.getZoomScale(z,this._tileZoom),pc=m.project(c,this._tileZoom).floor(),s=m.getSize(),d=Math.hypot(s.x,s.y)/(sk*2),hf=L.point(d,d);return L.bounds(pc.subtract(hf),pc.add(hf));}});
const bantal=()=>{if(!h)return null;const s=map.getSize();return (Math.hypot(s.x,s.y)/Math.min(s.x,s.y)-1)/2+.06;};
L.Renderer.prototype._update=function(){
  const b=bantal();if(this._bt0===undefined)this._bt0=this.options.padding;this.options.padding=b==null?this._bt0:Math.max(this._bt0,b);
  const p=this.options.padding,s=this._map.getSize(),a=s.multiplyBy(-p).subtract(this._map._getMapPanePos()).round();
  this._bounds=L.bounds(a,a.add(s.multiplyBy(1+p*2)).round());this._center=this._map.getCenter();this._zoom=this._map.getZoom();};
/* ---- Ikon, popup, dan label tetap tegak ---- */
const tegak=(e,ox,oy)=>{if(!e)return;if(!h){e.style.transformOrigin='';return;}e.style.transformOrigin=`${ox} ${oy}`;e.style.transform+=` rotate(${h}deg)`;};
const sp0=L.Marker.prototype._setPos;
L.Marker.include({_setPos(p){sp0.call(this,p);const i=this._icon;if(i)tegak(i,-(parseFloat(i.style.marginLeft)||0)+'px',-(parseFloat(i.style.marginTop)||0)+'px');}});
const jangkar=c=>tegak(c,-(parseFloat(c.style.left)||0)+'px',`calc(100% + ${(parseFloat(c.style.bottom)||0)+(parseFloat(getComputedStyle(c).marginBottom)||0)}px)`);
const pu0=L.Popup.prototype._updatePosition||L.DivOverlay.prototype._updatePosition,pa0=L.Popup.prototype._animateZoom;
/* Jarak popup dari ikon diukur di layar, jadi diputar balik ke kerangka peta. */
const ga0=L.Popup.prototype._getAnchor,aj0=L.Popup.prototype._adjustPan;
L.Popup.include({_getAnchor(){const q=L.point(ga0.call(this));return h?kePeta(q):q;},_updatePosition(){pu0.call(this);if(this._map)jangkar(this._container);},_animateZoom(e){pa0.call(this,e);jangkar(this._container);},
  _adjustPan(){if(!h)return aj0.call(this);if(!this.options.autoPan)return;if(this._map._panAnim)this._map._panAnim.stop();if(this._autopanning){this._autopanning=false;return;}
    const c=this._container.getBoundingClientRect(),m=el.getBoundingClientRect(),o=this.options,a=L.point(o.autoPanPaddingTopLeft||o.autoPanPadding),z=L.point(o.autoPanPaddingBottomRight||o.autoPanPadding);let x=0,y=0;
    if(c.right>m.right-z.x)x=c.right-m.right+z.x;if(c.left-x<m.left+a.x)x=c.left-m.left-a.x;if(c.bottom>m.bottom-z.y)y=c.bottom-m.bottom+z.y;if(c.top-y<m.top+a.y)y=c.top-m.top-a.y;
    if(x||y){if(o.keepInView)this._autopanning=true;this._map.fire('autopanstart').panBy(kePeta(L.point(x,y)));}}});
const ts0=L.Tooltip.prototype._setPosition;
L.Tooltip.include({_setPosition(p){ts0.call(this,p);const c=this._container;if(!c)return;if(!h){c.style.transformOrigin='';return;}const q=c._leaflet_pos||p,cs=getComputedStyle(c);tegak(c,(p.x-q.x-(parseFloat(cs.marginLeft)||0))+'px',(p.y-q.y-(parseFloat(cs.marginTop)||0))+'px');}});
/* ---- Pasang arah ---- */
let nAkhir=0;
function pasangBungkus(){const t=tengah();bk.style.transformOrigin=`${t.x}px ${t.y}px`;bk.style.transform=h?`rotate(${-h}deg)`:'';}
function setArah(n,selesai){
  const dulu=h;h=norm(n);if(h>359.5)h=0;co=Math.cos(-h*RAD);si=Math.sin(-h*RAD);pasangBungkus();
  map.eachLayer(l=>{if(l instanceof L.Marker){if(l._icon)l.update();}else if(l instanceof L.Popup||l instanceof L.Tooltip){if(l._container&&l._map)l._updatePosition();}});
  if(h)map.boxZoom.disable();else map.boxZoom.enable();
  gambarKompas();
  /* Ubin dan kanvas hanya perlu dihitung ulang saat mulai, berhenti, atau kembali ke utara. */
  if(!!dulu!==!!h||selesai){clearTimeout(nAkhir);nAkhir=setTimeout(()=>{map.fire('viewreset');map.fire('moveend');},selesai?0:30);}
}
map.on('resize',()=>{pasangBungkus();});
let anim=0;
function animasi(n){cancelAnimationFrame(anim);n=norm(n);const a=h;let d=norm(n-a);if(d>180)d-=360;if(matchMedia('(prefers-reduced-motion: reduce)').matches||!d){setArah(n,true);return;}
  const t0=performance.now();const f=t=>{const u=Math.min(1,(t-t0)/420),e=1-Math.pow(1-u,3);setArah(a+d*e,u===1);if(u<1)anim=requestAnimationFrame(f);};anim=requestAnimationFrame(f);}
/* ---- Kompas ---- */
const NAMA=['U','TL','T','TG','S','BD','B','BL'],sebut=d=>NAMA[Math.round(norm(d)/45)%8];
const css=`
.north{cursor:grab;touch-action:none;user-select:none;position:relative}
.north.seret{cursor:grabbing}
.north>svg{transform:rotate(var(--u,0deg))}
.north .dj{display:block;font-size:10.5px;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap;margin-top:1px}
.north.put{width:auto;min-width:52px;padding-left:6px;padding-right:6px}
.north.put>b{display:none}
.north:focus-visible{outline:2px solid var(--hi);outline-offset:2px}
#arh{position:fixed;z-index:1300;display:none;width:216px;background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:14px;box-shadow:var(--shadow);padding:11px 12px;font-size:12.5px}
#arh.on{display:block}
#arh .g{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-bottom:8px}
#arh button{border:1px solid var(--line);background:var(--panel2);color:var(--ink);border-radius:8px;padding:6px 0;font:inherit;font-weight:700;cursor:pointer}
#arh button[aria-pressed=true]{background:var(--acc);color:var(--acc-ink);border-color:var(--acc)}
#arh form{display:flex;gap:6px;align-items:center;margin-bottom:8px}#arh form button,#arh .ku{padding:6px 10px}
#arh input[type=text]{width:64px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);padding:5px 7px;font:inherit}
#arh label.c{display:flex;gap:7px;align-items:center;font-size:12px;margin-top:8px;cursor:pointer}
#arh .ku{width:100%}
@media print{#arh{display:none!important}}`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');
document.body.insertAdjacentHTML('beforeend',`<div id="arh" role="dialog" aria-label="Arah peta"><div class="g">${NAMA.map((n,i)=>`<button type="button" data-d="${i*45}">${n}</button>`).join('')}</div><form><label>Derajat <input type="text" inputmode="numeric" aria-label="Derajat arah atas peta"></label><button type="submit">Pakai</button></form><button type="button" class="ku">Kembali ke utara</button><label class="c"><input type="checkbox"${cetakUtara?' checked':''}> Cetak menghadap utara</label></div>`);
const A=document.getElementById('arh'),K=document.querySelector('.north'),Kb=K.querySelector('b');
K.insertAdjacentHTML('beforeend','<span class="dj"></span>');K.tabIndex=0;K.setAttribute('role','button');K.title='Seret untuk memutar peta, klik untuk pilihan arah, klik ganda untuk kembali ke utara';
L.DomEvent.disableClickPropagation(K);
function gambarKompas(){
  const d=Math.round(h)%360;K.style.setProperty('--u',-h+'deg');K.classList.toggle('put',!!d);K.querySelector('.dj').textContent=d?`${d}° ${sebut(h)}`:'';K.setAttribute('aria-label',d?`Arah peta ${d} derajat ${sebut(h)}`:'Arah peta utara');
  A.querySelectorAll('[data-d]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.d===d));const i=A.querySelector('input[type=text]');if(document.activeElement!==i)i.value=d;
}
function buka(b){A.classList.toggle('on',b);if(b){const r=K.getBoundingClientRect(),w=A.offsetWidth,t=A.offsetHeight;A.style.left=Math.max(8,Math.min(r.right-w,innerWidth-w-8))+'px';A.style.top=(r.bottom+8+t<innerHeight?r.bottom+8:Math.max(8,r.top-t-8))+'px';}}
let sudut0=0,h0=0,geser=false,turun=false;
const sudut=(e,r)=>Math.atan2(e.clientY-(r.top+r.height/2),e.clientX-(r.left+r.width/2))/RAD;
K.addEventListener('pointerdown',e=>{if(e.button)return;e.stopPropagation();turun=true;geser=false;const r=K.querySelector('svg').getBoundingClientRect();sudut0=sudut(e,r);h0=h;K._r=r;K._x=e.clientX;K._y=e.clientY;try{K.setPointerCapture(e.pointerId)}catch(x){}});
K.addEventListener('pointermove',e=>{if(!turun)return;if(!geser&&Math.hypot(e.clientX-K._x,e.clientY-K._y)<5)return;geser=true;cancelAnimationFrame(anim);K.classList.add('seret');buka(false);let n=norm(h0-(sudut(e,K._r)-sudut0));if(Math.abs(n-Math.round(n/45)*45)<2)n=Math.round(n/45)*45;setArah(n);});
const lepasK=()=>{if(!turun)return;turun=false;K.classList.remove('seret');if(geser)setArah(h,true);};
K.addEventListener('pointerup',lepasK);K.addEventListener('pointercancel',lepasK);
K.addEventListener('click',()=>{if(geser){geser=false;return;}buka(!A.classList.contains('on'));});
K.addEventListener('dblclick',e=>{e.preventDefault();buka(false);animasi(0);});
K.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();buka(!A.classList.contains('on'));}else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();setArah(h+(e.key==='ArrowRight'?5:-5),true);}});
A.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>animasi(+b.dataset.d));
A.querySelector('form').onsubmit=e=>{e.preventDefault();const n=parseFloat(A.querySelector('input[type=text]').value.replace(',','.'));if(isFinite(n))animasi(n);};
A.querySelector('.ku').onclick=()=>{animasi(0);buka(false);};
A.querySelector('input[type=checkbox]').onchange=e=>{cetakUtara=e.target.checked;try{localStorage.setItem('cetak-utara',cetakUtara?'1':'0');}catch(x){}};
document.addEventListener('pointerdown',e=>{if(!A.contains(e.target)&&!K.contains(e.target))buka(false);});
addEventListener('keydown',e=>{if(e.key==='Escape'&&A.classList.contains('on')){buka(false);K.focus();}});
/* ---- Shift+Alt+seret di peta ---- */
el.addEventListener('mousedown',e=>{if(!(e.shiftKey&&e.altKey)||e.button||e.target.closest('.leaflet-control'))return;e.preventDefault();e.stopPropagation();const r=el.getBoundingClientRect(),s0=sudut(e,r),a=h;cancelAnimationFrame(anim);
  const g=v=>setArah(a-(sudut(v,r)-s0)),u=()=>{document.removeEventListener('mousemove',g,true);document.removeEventListener('mouseup',u,true);setArah(h,true);const telan=v=>{v.stopPropagation();v.preventDefault();};el.addEventListener('click',telan,{capture:true,once:true});setTimeout(()=>el.removeEventListener('click',telan,true),60);};
  document.addEventListener('mousemove',g,true);document.addEventListener('mouseup',u,true);},true);
/* ---- Putar dua jari; mulai setelah 10 derajat supaya cubit biasa tidak ikut memutar ---- */
let dj=null;const sd=t=>Math.atan2(t[1].clientY-t[0].clientY,t[1].clientX-t[0].clientX)/RAD;
el.addEventListener('touchstart',e=>{dj=e.touches.length===2&&!e.target.closest('.leaflet-control')?{a:sd(e.touches),h,on:false}:null;},{passive:true});
el.addEventListener('touchmove',e=>{if(!dj||e.touches.length!==2)return;let d=sd(e.touches)-dj.a;d=((d+540)%360)-180;if(!dj.on){if(Math.abs(d)<10)return;dj.on=true;dj.a+=d;d=0;}cancelAnimationFrame(anim);setArah(dj.h-d);},{passive:true});
['touchend','touchcancel'].forEach(n=>el.addEventListener(n,()=>{if(dj&&dj.on)setArah(h,true);dj=null;},{passive:true}));
/* ---- Cetak ---- */
window.sebelumCetak=()=>{simpanan=h;if(cetakUtara&&h)setArah(0,true);};
window.sesudahCetak=()=>{if(simpanan!=null&&simpanan!==h)setArah(simpanan,true);simpanan=null;};
/* ---- Simpan ---- */
window.keadaanArah=()=>h;window.pulihkanArah=n=>setArah(typeof n==='number'&&isFinite(n)?n:0,true);
gambarKompas();
})();
