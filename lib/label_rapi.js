/* Label titik yang bertumpuk disembunyikan sementara; muncul lagi saat diperbesar. */
(function(){
  if(typeof map==='undefined'||!map.on)return;
  function rapi(){
    const els=[...document.querySelectorAll('#map .leaflet-tooltip.nm,#map .leaflet-tooltip.nmlok')];
    els.forEach(e=>{e.style.visibility='';});
    const ada=[];
    for(const e of els){
      const r=e.getBoundingClientRect();if(!r.width)continue;
      const tabrak=ada.some(k=>!(r.right<k.left-2||r.left>k.right+2||r.bottom<k.top-1||r.top>k.bottom+1));
      if(tabrak)e.style.visibility='hidden';else ada.push(r);
    }
  }
  let t;const tunda=()=>{clearTimeout(t);t=setTimeout(rapi,150);};
  map.on('zoomend moveend layeradd layerremove resize',tunda);
  window.addEventListener('load',()=>setTimeout(rapi,600));
  setTimeout(rapi,1200);
})();
