# HIVOLVE

HIVOLVE adalah prototipe platform edukasi HIV berbahasa Indonesia yang menyajikan informasi dengan empati, sumber yang jelas, dan tanpa meminta informasi kesehatan pribadi.

## Menjalankan secara lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`.

## Fitur prototipe

- Halaman edukasi HIV, artikel, FAQ, Akses Muda, kampanye, Wall of Support, dan privasi.
- Tema terang/gelap/sistem yang mengikuti pilihan tersimpan di browser.
- Kuis mitos atau fakta; skor hanya berada di memori browser.
- Penjelajah data World Bank untuk indikator `SH.DYN.AIDS.ZS`, dengan sumber, waktu pengambilan, penanganan data kosong/error, dan tabel aksesibel.
- Tanya HIVOLVE menggunakan jawaban edukasi yang dikurasi. Ini bukan model AI generatif; jangan menganggap jawaban sebagai diagnosis atau saran perawatan personal.

## Sumber dan tinjauan kesehatan

Materi edukasi dan kuis merujuk ke [WHO — HIV and AIDS](https://www.who.int/news-room/fact-sheets/detail/hiv-aids). Angka pada halaman data diambil dari [World Bank Indicators API](https://data.worldbank.org/indicator/SH.DYN.AIDS.ZS) dan tidak dibuat atau diinterpolasi oleh aplikasi.

Konten dan data dalam prototipe ini tetap perlu ditinjau tenaga kesehatan sebelum dipublikasikan. Untuk kemungkinan paparan HIV, cari pertolongan medis sesegera mungkin untuk membahas PEP; PEP perlu dimulai tidak lebih dari 72 jam setelah kemungkinan paparan.

## Build dan deploy

```bash
npm run lint
npm run build
```

Konfigurasi Netlify menggunakan build `npm run build` dan Node.js 22. Integrasi Next.js Netlify menangani routing aplikasi. Setel `NEXT_PUBLIC_SITE_URL` ke origin domain produksi untuk sitemap; bila tidak ada, Netlify `URL` digunakan. Tidak ada database atau secret provider yang dibutuhkan oleh prototipe ini.

## Struktur konten

Copy dan data editable berada dalam `content/`. `src/lib/content.ts` memvalidasi JSON menggunakan Zod ketika konten dimuat.
