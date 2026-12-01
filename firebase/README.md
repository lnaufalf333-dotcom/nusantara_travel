# Panduan Konfigurasi Firebase

1. **Firestore Rules**: Salin isi `firestore.rules` ke Firebase Console -> Firestore Database -> Rules -> Publish.
2. **Storage Rules**: Salin isi `storage.rules` ke Firebase Console -> Storage -> Rules -> Publish.
3. **Admin Pertama**:
   - Daftarkan akun melalui halaman `pages/register.html`.
   - Buka Firebase Console -> Firestore Database -> `users/{uid}` -> ubah `role` dari `"user"` menjadi `"admin"`.
   - Untuk akses Storage admin (`request.auth.token.admin == true`), jalankan script Node.js dengan Firebase Admin SDK:
     ```js
     admin.auth().setCustomUserClaims(UID_ADMIN, { admin: true });
     ```
4. **Cloud Functions (Opsional)**:
   - Diperlukan jika ingin menghapus akun Firebase Auth langsung dari dashboard admin atau mengirim notifikasi WhatsApp Business API otomatis.
