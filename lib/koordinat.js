/* Format koordinat yang bisa langsung ditempel ke GIS, GPS, Excel, dan Google Maps:
   tanpa pemisah ribuan, desimal titik, minus ASCII. Dipakai popup, klik peta, menu klik kanan, dan tombol Salin. */
window.KOOR=(function(){
'use strict';
const ll=(lat,lon)=>`${lat.toFixed(6)}, ${lon.toFixed(6)}`;
const dms1=(v,pos,neg)=>{const a=Math.abs(v);let d=Math.floor(a),m=Math.floor((a-d)*60),s=+((a-d-m/60)*3600).toFixed(2);
  if(s>=60){s=0;m++;}if(m>=60){m=0;d++;}return `${d}°${String(m).padStart(2,'0')}'${s.toFixed(2).padStart(5,'0')}" ${v<0?neg:pos}`;};
const dms=(lat,lon)=>`${dms1(lat,'N','S')}, ${dms1(lon,'E','W')}`;
const gmaps=(lat,lon)=>`https://www.google.com/maps?q=${lat.toFixed(6)},${lon.toFixed(6)}`;
const utm=(x,y,d=3)=>`${x.toFixed(d)} mE  ${y.toFixed(d)} mN`;
/* Baris tabel popup: UTM, lintang-bujur desimal, DMS, tautan Google Maps. */
const baris=(x,y,zona,lat,lon,d=3)=>`<tr><td>UTM ${zona}</td><td class="koor">${x.toFixed(d)} mE<br>${y.toFixed(d)} mN</td></tr>`+
  `<tr><td>Lintang, bujur</td><td class="koor">${ll(lat,lon)}<br><span class="dms">${dms(lat,lon)}</span><br><a href="${gmaps(lat,lon)}" target="_blank" rel="noopener">Buka di Google Maps</a></td></tr>`;
document.head.insertAdjacentHTML('beforeend','<style>.koor{font-variant-numeric:tabular-nums;white-space:nowrap}.koor .dms{font-weight:500;opacity:.8}.koor a{font-weight:700}</style>');
return {ll,dms,gmaps,utm,baris};
})();
