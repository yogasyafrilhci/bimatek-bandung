# Panduan Menjalankan Website BIMATEK Secara Lokal

**PT Bintang Utama Teknologi — BIMATEK**

## 1. Cara Menjalankan Website (Paling Mudah)
1. Buka folder proyek: `c:\Users\ADVAN\Documents\project web`
2. Klik ganda file **`start-bimatek.bat`**
3. Browser akan otomatis terbuka ke **`http://localhost:3000`**
4. Untuk menghentikan server, cukup tutup jendela Command Prompt atau tekan `Ctrl + C`.

*(Alternatif lewat terminal: jalankan `npm start` di dalam folder proyek).*

---

## 2. Mengakses Admin Dashboard
- **URL Login:** `http://localhost:3000/admin/login`
- **Email Default:** `bimatek189@gmail.com`
- **Password Default:** `BimatekAdmin2026!`

> **Saran Keamanan:** Setelah berhasil login pertama kali, segera buka menu **Pengaturan & Akun** untuk mengganti password default sesuai pilihan Anda.

---

## 3. Cara Mengisi 100+ Produk dari Excel
1. Masuk ke Admin Dashboard → tab **Produk Katalog**.
2. Klik **Download Template Excel** untuk melihat format kolom yang didukung (`Nama Produk`, `Brand`, `Kategori`, `Highlight 1–3`, `Spesifikasi`, `Deskripsi`, `Best Seller`, `Published`).
3. Sesuaikan file Excel Anda lalu klik **Import Excel / CSV** → pilih file → **Mulai Import**.
4. Setelah produk masuk, klik **Edit** pada masing-masing produk untuk mengunggah **1 foto produk asli** (JPG/PNG/WebP/HEIC — otomatis dioptimasi ke WebP).
5. Klik tombol status **Best Seller** pada produk unggulan agar otomatis tampil di halaman Beranda.

---

## 4. Cara Memperbarui Alamat Lengkap & Google Maps
1. Di Admin Dashboard, buka menu **Pengaturan & Akun**.
2. Isi **Alamat Lengkap Toko**, **Link Google Maps**, atau **URL Embed Google Maps** (dari Google Maps → *Bagikan* → *Sematkan Peta* → salin URL `src="..."`).
3. Klik **Simpan Pengaturan Toko** — perubahan langsung tampil di halaman Beranda dan Kontak.

---

## 5. Lokasi Data Permanen
- **Database SQLite:** `data/bimatek.db`
- **Foto Produk & Logo Brand:** `public/assets/uploads/`
- **Aset Resmi BIMATEK:** `public/assets/brand/`

Cukup backup folder `data/` dan `public/assets/uploads/` secara berkala untuk mengamankan seluruh katalog Anda.
