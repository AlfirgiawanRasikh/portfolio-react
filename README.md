# Alfirgiawan Rasikh Portfolio

Portofolio React dan Vite dengan React Router, GSAP, Lenis, dan Three.js.
Gunakan folder lokal ini sebagai sumber utama kode, konten, dan aset.

## Pengembangan lokal

Gunakan Node.js 22.12 atau lebih baru dan npm. Untuk instalasi bersih, jalankan
`npm.cmd ci` dari root proyek. Lewati instalasi jika dependensi sudah tersedia.

```powershell
npm.cmd run dev
```

Buka alamat lokal yang dicetak Vite. Untuk menguji hasil produksi, jalankan
perintah berikut secara berurutan.

```powershell
npm.cmd run build
npm.cmd run preview
```

Jika ESLint tersedia di instalasi lokal, jalankan
`.\node_modules\.bin\eslint.cmd src tools vite.config.js eslint.config.js`.
Belum ada skrip npm khusus untuk lint atau tes otomatis.

## Struktur proyek

- `src/App.jsx` dan `src/main.jsx` mengatur aplikasi dan rute.
- `src/sections/` berisi bagian halaman utama. `src/pages/` memuat studi kasus Home Server.
- `src/data/portfolio.js` menyimpan data portofolio, termasuk proyek utama dan arsip.
- `src/components/` berisi komponen antarmuka dan ilustrasi.
- `src/motion/` mengatur animasi, ScrollTrigger, dan integrasi Lenis.
- `src/scene/` berisi renderer Three.js dan model 3D.
- `src/styles/` berisi stylesheet. `src/assets/` menyimpan aset yang diproses saat build.
- `tools/winterRange.js` mengemas model FBX dari `src/assets/models/winter-mountains/` menjadi satu berkas biner untuk browser.
- `public/` berisi file yang disajikan langsung, termasuk tekstur dan lisensi model. Lihat [catatan aset](docs/ASSET-NOTES.txt).
- `dist/` adalah hasil build dan dapat dibuat ulang.

## Data lokal

Simpan token, kunci privat, dan cadangan di luar proyek. Semua isi `public/`
dan variabel `VITE_*` yang digunakan aplikasi dapat diakses pengunjung.
Periksa kembali isi perubahan Git dan `dist/` sebelum publikasi.
