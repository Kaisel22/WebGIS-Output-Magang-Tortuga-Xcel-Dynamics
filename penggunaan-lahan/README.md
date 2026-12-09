# Peta Penggunaan Lahan

Kecamatan Barong Tongkok · Kabupaten Kutai Barat · 2026. Data berada di sekitar Sendawar.

Pembuat: Yunan Aryagama, Farihin Alwi, Muhammad Fiqia Akbar. Logo Universitas Pendidikan Indonesia (UPI) dan Tortuga Xcel Dynamics ada di `logo/`.

## Fitur
- **Lapisan**: titik toponimi, nama jalan (label mulai zoom 15), digitasi penggunaan lahan, garis digitasi, DTM, DEMNAS, citra ortofoto, batas area data, batas kecamatan, batas desa/kelurahan, dan pilihan peta dasar.
- **Toponimi**: pencarian, filter kelompok, popup berfoto.
- **Periksa**: tanda otomatis untuk nama yang perlu dicek ulang, termasuk nama yang masih memuat singkatan.
- **Ukur** jarak dan luas, dihitung di UTM zona 50S.
- **Profil ketinggian** dari DTM.
- **3D** (tombol 3D): dibuka tegak lurus, tombol 2D/3D untuk memiringkan. Seret kiri menggeser, seret kanan atau Ctrl/Shift+seret memutar dan memiringkan, roda memperbesar ke kursor; di HP satu jari menggeser, dua jari memperbesar, memutar, dan memiringkan. Ada label nama, tinggi di kursor, pilihan Citra/Warna tinggi/Bayangan relief, dan pembesaran tinggi 1x/2x/3x. Tinggi di luar area data hanya perkiraan.
- **Cetak** A4 lanskap atau simpan sebagai PDF: peta di kiri, kolom keterangan di kanan, legenda hanya jenis yang tampil. Tema cetak: ikuti tampilan, cerah, atau gelap. Koordinat geografis (WGS 84) ditulis di pita tepi luar peta; bisa ditambah grid tipis atau dimatikan.
- **Skala**: klik bilah skala untuk memilih skala peta atau panjang bilah (perkiraan di layar, 96 dpi); skala pilihan dipakai saat mencetak bila semua titik muat.
- **Menu klik kanan** (ketuk-tahan di HP): zoom ke lapisan, salin koordinat, tinggi DTM, ukur dari sini, buka 3D di sini.
- **Layar pembuka** di setiap pemuatan, animasi dimulai setelah data selesai diolah (peta Kalimantan, batas kecamatan, jalur, titik), bisa dilewati dengan klik atau Esc.
- **Pulihkan pekerjaan**: posisi, lapisan, filter, popup, ukuran, 3D, dan arah disimpan di peramban dan dipulihkan setelah halaman dimuat ulang. "Mulai baru" atau "Atur ulang tampilan" (tab Tentang) mengembalikan tampilan awal.
- **Arah peta**: seret kompas, klik untuk pilihan arah atau derajat, klik ganda untuk kembali ke utara, Shift+Alt+seret di peta, atau putar dua jari.
- **Popup**: kartu berfoto dengan status pemeriksaan dan tombol aksi; di HP berupa lembar bawah yang bisa diseret.
- Versi lama: `?pembuka=lama`, `?popup=lama`, `?arah=lama`.
- **Tema** cerah dan gelap, dan **Panduan** singkat (tombol di tab Tentang).

## Lapisan
| Lapisan | Berkas | Keterangan |
|---|---|---|
| Toponimi | `data/toponimi.geojson`, `foto/` | 76 titik survei 4 September 2026, foto 1280 px dan miniatur 320 px |
| Digitasi | `data/tutupan_lahan.geojson`, `data/garis_digitasi.geojson`, `data/nama_jalan.geojson` | poligon penggunaan lahan (dirangkai dari garis + titik label) dan garis digitasi asli |
| DTM | `tiles/dtm/` (ubin PNG zoom 12–17), `data/dtm_tinggi_2m.tif` | gradasi hijau 102–208 m dengan bayangan relief; GeoTIFF tinggi (cm, UInt16) untuk klik tinggi, profil, dan 3D |
| Citra | `tiles/citra/` (ubin WEBP zoom 13–20) + `tiles/citra/info.json` | ortofoto dipotong sebatas area data |
| Batas | `data/area_segmen.geojson`, `data/kotak_segmen.geojson`, `data/koridor.geojson` | area data; `koridor.geojson` sudah dipotong ke kecamatan dan tidak ditampilkan |
| DEMNAS | `tiles/demnas/` (zoom 10–15) + `data/demnas_tinggi.tif` (8 m) | DEMNAS – Badan Informasi Geospasial, resolusi ±8 m (bukan hasil survei ini) |
| Batas wilayah | `data/batas_kecamatan.geojson`, `data/batas_desa.geojson`, `data/indeks_kabupaten.geojson` | BIG, Batas Kelurahan/Desa 1:10.000 |
| Kalimantan | `data/kalimantan.geojson` | Batas Kalimantan di layar pembuka: Natural Earth 1:10m Admin-1 (domain publik, naturalearthdata.com), disederhanakan 0,005 derajat. Pada versi ini Kalimantan Utara masih tergabung dalam Kalimantan Timur. |

## Menjalankan
Di komputer Windows, klik dua kali `jalankan_server.bat`, lalu buka http://localhost:8800/. Berkas itu memakai Python, atau Python bawaan QGIS bila Python biasa tidak ada. Tutup jendelanya untuk menghentikan server.

Di tempat lain, pakai server web apa pun, misalnya GitHub Pages. Membuka `index.html` langsung dari disk tidak memuat data karena aturan keamanan browser.

## Kebutuhan peramban
- Peta 2D: Chrome, Edge, Firefox, atau Safari versi terbaru (sekitar 2023 ke atas).
- 3D: WebGL 2 dan dukungan import map. Bila tidak ada, peta 2D tetap jalan.
- Internet dipakai untuk peta dasar (OpenStreetMap, Esri), citra sekitar di 3D (Esri World Imagery), dan font Plus Jakarta Sans dari Google Fonts. Tanpa internet, halaman memakai font sistem dan data sendiri tetap tampil.

## Batasan
- Nama jalan di ubin peta dasar ikut miring saat peta diputar; label sendiri tetap tegak. Zoom kotak mati selama peta diputar.
- `arah.js` menimpa fungsi internal Leaflet 1.9.4; uji ulang bila versi Leaflet diganti.
- Pemulihan pekerjaan hanya berlaku di peramban yang sama.
- Tinggi 3D di luar area data hanya perkiraan.

## Berkas program
`index.html` (peta utama), `fitur.js` (Periksa, ukur, profil, cetak), `tiga_d.js` (3D), `skala.js` (skala), `menu.js` (menu klik kanan), `pembuka_v2.js` (layar pembuka), `keadaan.js` (pulihkan pekerjaan), `popup_v2.js` (popup), `arah.js` (arah peta), `panduan.js` (panduan), `pembuka.js` (pembuka lama, hanya untuk `?pembuka=lama`).

## Pustaka
Semua disimpan di `lib/`, tanpa CDN. `lib/ubin.js` bukan pustaka: daftar ubin yang ada, supaya ubin kosong tidak diminta (404). Buat ulang bila isi `tiles/` berubah.

| Pustaka | Versi | Lisensi |
|---|---|---|
| Leaflet | 1.9.4 | BSD 2-Clause |
| proj4js | 2.9.0 | MIT |
| geotiff.js | 2.1.3 | MIT |
| three.js | 0.160.0 | MIT |

## Catatan revisi 2 (2 Des 2026)
- Penggunaan lahan dibagi menjadi 14 jenis dengan nama kelas RBI (Juknis Digitasi RBI 5K, BIG 2020); tiap jenis punya kotak centang, luas, dan jumlah poligon. Simbologi: Perka BIG No. 3 Tahun 2016, Lampiran C.
- Popup titik memuat foto dan semua kolom data survei. Penanda toponimi memakai ikon.
- Unsur peta ditambahkan di peta: judul, legenda, skala, arah utara, proyeksi WGS 84 / UTM 50S, sumber data, dan tahun.
- Titik 4026 GBI Jemaat Ngenyan Asa (X 359505.7, Y 9976179.9) berada sekitar 6 m di luar batas timur segmen, jadi tidak ditampilkan. Datanya disimpan di `_kerja\titik_luar_segmen_4026.geojson`.

## Catatan revisi 3 (3 Des 2026)
- Ditambahkan: tema cerah/gelap, logo dan nama pembuat, Periksa, ukur, profil, cetak, 3D, dan panduan.
- Tata letak HP dirapikan.
- 3D diganti bergaya Google Earth; ditambahkan skala, menu klik kanan, layar pembuka, dan kartu logo.
- Pembuka, popup, arah peta, dan pemulihan pekerjaan versi baru menjadi bawaan; tata letak cetak memakai kolom keterangan di luar peta.

## Catatan revisi 4 (3 Des 2026)
- Judul menjadi Peta Penggunaan Lahan; tombol unduh dihapus; antarmuka dan DTM memakai rona hijau.
- Nama toponimi dipanjangkan hanya bila kepanjangannya pasti. Nama lama ada di `_kerja`.
- Garis di layar pembuka berhenti di batas citra.
- Sampul pembuka dirapikan; logo berkilat emas saat diklik. Audit: ubin kosong tidak diminta lagi, Esc menutup popup, tombol HP minimal 40 px, posisi panel dan gulir dipulihkan utuh, popup tidak tertutup kotak info.
