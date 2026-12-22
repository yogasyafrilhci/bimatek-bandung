# Local SEO Context — BIMATEK (PT Bintang Utama Teknologi)

File ini adalah *Single Source of Truth* untuk data NAP, Google Business Profile (GBP), area layanan, dan strategi Local SEO **BIMATEK**.

---

## 1. Standar NAP (Harus 100% Identik di GBP, Website & Semua Direktori)

- **Nama Brand / Toko:** `BIMATEK` *(Nama legal: PT Bintang Utama Teknologi; nama GBP saat ini: `Bimatek F09`)*
- **Alamat Lengkap:** `Istana BEC, Jl. Purnawarman No. 13-15, Lantai 1 Blok F09 & T21-T22, Babakan Ciamis, Kec. Sumur Bandung, Kota Bandung, Jawa Barat 40117`
- **Telepon / WhatsApp:** `0898-2582-532` (`+62 898-2582-532`)
- **Email:** `bimatek189@gmail.com`
- **Jam Operasional Standar:** `Senin – Minggu, 10.00 – 20.00 WIB`
- **Koordinat (Istana BEC Bandung):** `-6.9085, 107.6095`
- **Website:** *(Isi domain resmi saat live; gunakan `?utm_source=gmb&utm_medium=organic` pada tautan GBP)*
- **Instagram:** `https://www.instagram.com/bimatek_bandung/` (`@bimatek_bandung`)

---

## 2. Layanan & Produk Utama

### Retail & Korporat
- **Laptop:** Retail, bisnis, dan gaming (ASUS, Lenovo, Acer, HP, Apple, MSI, Axioo, Advan)
- **PC Rakitan:** Desktop kantor, desain, editing, dan workstation kustom
- **CCTV & Keamanan:** Kamera CCTV, NVR/DVR (Hikvision, Dahua)
- **Projector & Display:** Projector Epson, Monitor, Printer, Interactive Display (ruang rapat & kelas)

### Pengadaan Institusional (B2B & B2G)
- Pengadaan perangkat IT untuk perusahaan swasta, sekolah, universitas, dan instansi pemerintah
- Mendukung **INAPROC**, **e-Katalog**, **SIPLah**, dan penerbitan **Faktur Pajak (PKP)**

---

## 3. Area Layanan (Service Areas)

- **Utama:** Kota Bandung (Sumur Bandung, Bandung Wetan, Coblong, Cicendo, Andir, Lengkong, Batununggal, Cibeunying, Buahbatu, Antapani, Arcamanik, Sukasari)
- **Bandung Raya:** Kota Cimahi, Kabupaten Bandung, Kabupaten Bandung Barat, Sumedang
- **Pengadaan B2B/B2G:** Seluruh Jawa Barat & nasional

---

## 4. Status Audit Google Business Profile (Terakhir Dicek: 2026-12-22)

- **Nama GBP Live:** `Bimatek F09`
- **Kategori Utama Saat Ini:** `Electronics wholesaler` → **ACTION: Ubah ke `Toko Komputer` (*Computer store*)**, pindahkan `Electronics wholesaler` ke kategori sekunder + tambah `Toko Elektronik`, `Pemasok Sistem Keamanan`, `Pemasok Peralatan Audio Visual`.
- **Rating & Ulasan:** `0 ulasan` → **ACTION:** Target 15–30 ulasan pertama dalam 30 hari (QR Code kasir + follow-up WA), balas 100% dalam < 48 jam. *(Jangan masukkan `aggregateRating` di schema sebelum ulasan live di GBP).*
- **Jam Operasional GBP:** Tabel menunjukkan `10.30–20.00`, sedangkan deskripsi GBP & website `10.00–20.00` → **ACTION:** Ubah tabel jam GBP ke `10.00–20.00` agar konsisten.
- **Alamat GBP:** `istana bandung electronic center, Jl. Purnawarman No.13-15 Lantai 1 Blok F09, Babakan Ciamis, Kec. Sumur Bandung, Kota Bandung, Jawa Barat 40125` → **ACTION:** Rapikan huruf kapital, tambahkan `& T21-T22`, dan cek kode pos (`40117` vs `40125`).
- **Website URL di GBP:** Kosong → **ACTION:** Tambahkan URL website dengan UTM setelah domain live.
- **Foto:** Baru 1 foto (logo) → **ACTION:** Upload 10–15 foto asli toko, etalase, produk, dan tim.
- **Products / Services / Posts / Q&A:** Kosong → **ACTION:** Isi 8–10 Products, 1 Post/minggu, dan 5 Q&A awal.

---

## 5. Implementasi Teknis di Website

- JSON-LD `["LocalBusiness", "ComputerStore"]` dipasang di `public/index.html` dan `public/kontak.html`.
- JSON-LD `Service` (Pengadaan IT B2B/B2G) dipasang di `public/pengadaan.html`.
- NAP lengkap + tautan click-to-call (`tel:+628982582532`) disinkronkan di footer seluruh halaman publik dan `server/db.js`.
- **Checklist setelah domain & GBP final:**
  1. Ganti `"url"` dan path absolut `"image"`/`"logo"` pada JSON-LD jika domain produksi sudah ditetapkan.
  2. Tempel URL embed Google Maps resmi profil **Bimatek F09** di Admin Dashboard (`Pengaturan Toko` → `maps_embed_url` & `maps_url`).
  3. Tambahkan `aggregateRating` di JSON-LD hanya setelah ulasan Google Maps aktif dan cocok dengan angka live GBP.
