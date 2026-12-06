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
- Dashboard WHO Global Health Observatory dengan lima indikator HIV, tren, rentang estimasi, dan pilihan wilayah.
- Tanya HIVOLVE memakai jawaban edukasi kurasi dan pencocokan intent; bukan model generatif.

## Sumber informasi

Artikel, FAQ, dan kuis merujuk ke sumber seperti [WHO — HIV and AIDS](https://www.who.int/news-room/fact-sheets/detail/hiv-aids) dan [CDC — HIV prevention](https://www.cdc.gov/hiv/prevention/). Angka pada dashboard diambil langsung dari [WHO Global Health Observatory](https://www.who.int/data/gho); aplikasi menampilkan tahun, definisi, dan rentang estimasi bila tersedia.

Jika terjadi kemungkinan paparan HIV, hubungi layanan kesehatan sesegera mungkin untuk membahas PEP. PEP perlu dimulai dalam 72 jam.

## Build dan deploy

```bash
npm run lint
npm run build
```

Konfigurasi Netlify menggunakan build `npm run build` dan Node.js 22. Integrasi Next.js Netlify menangani routing aplikasi. Setel `NEXT_PUBLIC_SITE_URL` ke origin domain produksi untuk sitemap; bila tidak ada, Netlify `URL` digunakan.

Wall of Support menyimpan kiriman dan pesan yang disetujui di Netlify Blobs (penyimpanan key-value persisten, bukan database relasional). Pesan baru tidak tampil sampai disetujui moderator. Tambahkan `SUPPORT_MODERATION_TOKEN` sebagai environment variable rahasia di pengaturan Netlify untuk membuka `/moderate-support`; jangan gunakan awalan `NEXT_PUBLIC_` atau memasukkan token ke source control. Gunakan token acak yang panjang dan bagikan hanya kepada moderator. Untuk pengujian lokal, jalankan aplikasi melalui Netlify Dev agar Netlify Blobs tersedia; `next dev` biasa tidak menyediakan storage Netlify.

Kirimkan hanya dukungan anonim. Jangan memasukkan informasi kontak, status HIV, hasil tes, atau rincian kesehatan pribadi.

## Struktur konten

Copy dan data editable berada dalam `content/`. `src/lib/content.ts` memvalidasi JSON menggunakan Zod ketika konten dimuat.
