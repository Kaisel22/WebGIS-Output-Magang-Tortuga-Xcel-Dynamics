/* Dibuka langsung dari berkas (file://): browser menolak fetch ke berkas lokal, jadi data dibaca dari salinan lokal/<path>.js
   (dibuat _kerja/r15_lokal.py) lewat tag script. Dibuka online (https), skrip ini tidak melakukan apa-apa. */
(function(){
if(location.protocol!=='file:'||!window.fetch)return;
const asli=window.fetch.bind(window),B=window.__BERKAS=window.__BERKAS||{},tunggu={};
const muat=u=>tunggu[u]||(tunggu[u]=new Promise((ok,no)=>{if(u in B)return ok();const s=document.createElement('script');s.src='lokal/'+u+'.js';
  s.onload=()=>ok();s.onerror=()=>{delete tunggu[u];no(new TypeError('Salinan lokal tidak ada: '+u));};document.head.appendChild(s);}));
/* three.js untuk DTM 3D: versi skrip biasa (lokal/lib/three.js). */
window.imporThree=()=>window.__THREE?Promise.resolve(window.__THREE):new Promise((ok,no)=>{const s=document.createElement('script');s.src='lokal/lib/three.js';s.onload=()=>ok(window.__THREE);s.onerror=()=>no(new TypeError('Salinan lokal three.js tidak ada'));document.head.appendChild(s);});
window.fetch=function(i,o){
  const u=String(i&&i.url||i).replace(/^\.\//,'').split(/[?#]/)[0];
  if(/^[a-z][a-z0-9+.-]*:/i.test(u)||u.startsWith('/'))return asli(i,o);
  return muat(u).then(()=>{const d=B[u];
    if(typeof d==='string'){const b=atob(d),a=new Uint8Array(b.length);for(let k=0;k<b.length;k++)a[k]=b.charCodeAt(k);return new Response(a,{headers:{'Content-Type':'application/octet-stream'}});}
    return new Response(JSON.stringify(d),{headers:{'Content-Type':'application/json'}});});
};
})();