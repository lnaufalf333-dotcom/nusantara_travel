# NUSANTARA SASAK TRAVEL AND RENTAL

Website Company Profile dan Sistem Pemesanan Online untuk **NUSANTARA SASAK TRAVEL AND RENTAL** (Kuta Mandalika, Lombok Tengah, Nusa Tenggara Barat, Indonesia).

Dibangun menggunakan **HTML5, CSS3, JavaScript Vanilla (ES6+ Modules)**, dan **Firebase** (Authentication, Cloud Firestore, Storage, Security Rules), siap di-host di **GitHub Pages**.

---

## Fitur Utama

- **Bilingual (Bahasa Indonesia & English)**: Penggantian bahasa di seluruh halaman publik, form, dan dashboard.
- **Katalog Paket Wisata & Rental Kendaraan**: Pencarian, filter kategori/durasi/metode rental, serta halaman detail.
- **Sistem Pemesanan Online**: Tour Booking, Vehicle Rental (dengan validasi bentrok tanggal), dan Custom Trip Request.
- **Pembayaran Manual**: Konfigurasi rekening bank oleh admin, dukungan Full Payment / DP (%), dan unggah bukti transfer ke Firebase Storage.
- **Customer Dashboard**: Riwayat pesanan, status pembayaran, permintaan pembatalan, dan profil.
- **Admin Dashboard**: Overview statistik, manajemen booking, paket wisata, kendaraan, destinasi, custom trip, pelanggan, verifikasi pembayaran, galeri, testimoni, konten website, notifikasi, dan pengaturan perusahaan.
- **Integrasi WhatsApp**: Tombol chat langsung ke `087830371966` dengan format pesan otomatis.

---

## Panduan Setup & Deployment

### 1. Cara Mengatur Firebase
1. Buka [Firebase Console](https://console.firebase.google.com/) dan buat project baru.
2. Tambahkan aplikasi Web (`</>`) untuk mendapatkan `firebaseConfig`.
3. Buka `js/firebase-config.js` dan ganti seluruh nilai `YOUR_...` dengan konfigurasi project Anda.

### 2. Cara Mengaktifkan Authentication
1. Di Firebase Console, pilih **Build -> Authentication -> Get Started**.
2. Pada tab **Sign-in method**, aktifkan **Email/Password**.

### 3. Cara Membuat Cloud Firestore
1. Pilih **Build -> Firestore Database -> Create database**.
2. Pilih mode **Production mode** dan lokasi server terdekat (misal `asia-southeast2` Jakarta).

### 4. Cara Mengaktifkan Firebase Storage
1. Pilih **Build -> Storage -> Get Started**.

### 5. Cara Mengatur Security Rules
1. Buka **Firestore Database -> Rules**, salin isi dari `firebase/firestore.rules`, lalu klik **Publish**.
2. Buka **Storage -> Rules**, salin isi dari `firebase/storage.rules`, lalu klik **Publish**.

### 6. Cara Membuat Akun Admin Pertama
1. Daftarkan akun Anda melalui halaman `pages/register.html`.
2. Buka **Firestore Database -> Data -> users -> {UID Anda}**, ubah field `role` dari `"user"` menjadi `"admin"`.
3. Untuk mengaktifkan upload media admin di Storage Rules (`token.admin == true`), jalankan script Firebase Admin SDK dari komputer Anda:
   ```js
   const admin = require('firebase-admin');
   admin.initializeApp();
   admin.auth().setCustomUserClaims('UID_ADMIN_ANDA', { admin: true });
   ```
4. Login melalui `admin/index.html`.
5. Buka **Admin -> Settings** untuk mengisi **Email Perusahaan** dan **Informasi Rekening Bank** sebelum menerima pembayaran.

### 7. Cara Menjalankan Website Secara Lokal
Karena website menggunakan ES6 Modules (`type="module"`), jalankan melalui local HTTP server (bukan `file://`), misalnya:
- Ekstensi **Live Server** di VS Code, atau
- `npx serve .` di dalam folder `nusantara-sasak-travel`.

### 8. Cara Upload ke GitHub
```bash
git init
git add .
git commit -m "Initial commit: Nusantara Sasak Travel and Rental"
git branch -M main
git remote add origin https://github.com/USERNAME/REPO_NAME.git
git push -u origin main
```

### 9. Cara Mengaktifkan GitHub Pages
1. Buka repository di GitHub -> **Settings -> Pages**.
2. Pada **Build and deployment**, pilih **Source: Deploy from a branch**.
3. Pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.
4. Pastikan di **Firebase Console -> Authentication -> Settings -> Authorized domains**, domain `USERNAME.github.io` sudah ditambahkan.

### 10. Cara Memasang Custom Domain
1. Di **GitHub Settings -> Pages -> Custom domain**, masukkan domain Anda (misal `nusantarasasak.com`).
2. Tambahkan DNS record (`A` record ke IP GitHub Pages atau `CNAME` ke `USERNAME.github.io`) di registrar domain Anda.
3. Centang **Enforce HTTPS** di GitHub Pages setelah sertifikat SSL aktif, lalu tambahkan domain tersebut ke **Authorized domains** di Firebase Authentication.
