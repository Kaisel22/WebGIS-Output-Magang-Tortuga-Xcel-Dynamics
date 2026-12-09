# WebGIS Output Magang Tortuga Xcel Dynamics

Kumpulan WebGIS hasil survei pemetaan tim magang PT. Tortuga Xcel Dynamics tahun 2026. Halaman pembuka menampilkan peta Indonesia; klik lokasi untuk membuka WebGIS-nya.

Versi online: https://kaisel22.github.io/WebGIS-Output-Magang-Tortuga-Xcel-Dynamics/

Kode sumber: https://github.com/Kaisel22/WebGIS-Output-Magang-Tortuga-Xcel-Dynamics

## Lokasi (urut tanggal survei)

1. Peta Penggunaan Lahan · Barong Tongkok, Kutai Barat, Kalimantan Timur: 4 September 2026, folder `penggunaan-lahan/` (dulu repo terpisah Peta-Rupabumi)
2. PLTA Mamasa, Sulawesi Barat: Oktober 2026 (`mamasa/`; alamat lama `sesena/` dialihkan)
3. Pelabuhan Kayangan & Poto Tano, NTB: 16–17 November 2026 (`lombok/`)
4. Sako, Sumatera Barat: 26–27 November 2026 (`sako/`)

## Membuka di komputer

Klik dua kali `index.html` di folder utama. Tidak perlu server atau instalasi.
Tautan langsung ke satu lokasi: `index.html?lokasi=sako`

## Struktur

- `index.html`: halaman pembuka (peta Indonesia dan daftar lokasi).
- `lib/`, `logo/`, `data/`: berkas bersama.
- `laporan/`, `poster/`, `artikel/`, `berita/`, `modul/`, `ppt/`: halaman Output Magang. Dibuat otomatis oleh skrip `bangun_hub.py` di salinan lokal tim; jangan diedit langsung.
- `hub/`: gaya dan skrip Output Magang, data item (`data_hub.js`) dan `config.json` (ID video pembuka dan penutup).
- Satu folder per lokasi berisi `index.html` dan `data/`: ortofoto, ubin ortofoto resolusi penuh (`data/tiles`), DTM, titik kontrol, jalur terbang drone dan hasil uji akurasi (bila ada).

## Catatan

Foto dokumentasi kegiatan tidak disertakan di versi online ini. Foto tetap ada di salinan lokal tim.

Untuk GitHub Pages: aktifkan Pages dari branch `main`, folder `/ (root)`. Berkas `.nojekyll` wajib ikut.