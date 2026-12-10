# Ade Ramaditya Personal Portfolio

Personal portfolio bertema **Modern Explorer / Cinematic Nature / Creative Developer**.
Dibangun dengan HTML, CSS, dan JavaScript murni tanpa framework dan tanpa build step.

## Menjalankan

Buka langsung `index.html`, atau melalui XAMPP:

```text
http://localhost/New-Portofolio/portfolio/
```

## Struktur

```text
portfolio/
├── index.html
├── README.md
├── css/
│ └── style.css
├── js/
│ └── script.js
└── assets/
 ├── images/
 └── icons/
```

## Panduan edit cepat

| Yang diubah | Lokasi |
| --- | --- |
| Nama, inisial, label | `index.html` cari `Ade Ramaditya` / `AR` |
| Deskripsi About | `index.html` `.about__lead` dan `.about__text` |
| Email | `index.html` `mailto:hello@aderamaditya.com` |
| Instagram / GitHub | `index.html` tautan di section `#contact` |
| WhatsApp | `index.html` `https://wa.me/6281234567890` |
| Foto perjalanan | ganti file di `assets/images/` (nama sama) |
| Judul, lokasi, cerita | `index.html` section `#journey` |
| Data proyek | `index.html` section `#projects` |
| Aksen warna | `css/style.css` variabel di `:root` |

Semua URL demo/source proyek memakai `example.com` sebagai placeholder.
Ganti dengan tautan asli sebelum publikasi.

## Catatan teknis

- Responsif di desktop, tablet, dan ponsel (diuji hingga 320px).
- Mendukung `prefers-reduced-motion`; animasi non-esensial dimatikan.
- Navigasi mobile dapat ditutup dengan `Escape` dan mengembalikan fokus ke tombol menu.
- Tidak ada CSS atau JavaScript inline; semua terpisah di `css/style.css` dan `js/script.js`.
- Gambar dilayani secara lokal dari `assets/images/` agar tidak bergantung pada layanan eksternal.
