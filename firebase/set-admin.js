/**
 * Script Lokal untuk Menetapkan Admin Utama (Firebase Admin SDK)
 * JANGAN PERNAH mengunggah serviceAccountKey.json ke GitHub atau frontend!
 *
 * Cara pakai:
 *   1. Simpan file JSON dari Firebase Console -> Project Settings -> Service accounts
 *      sebagai: firebase/serviceAccountKey.json
 *   2. Install firebase-admin (sekali saja):
 *      npm install firebase-admin
 *   3. Jalankan dengan email akun yang sudah terdaftar:
 *      node firebase/set-admin.js email-admin@domain.com
 */

const admin = require('firebase-admin');
const path = require('path');
const fs = require('fs');

const keyPath = path.join(__dirname, 'serviceAccountKey.json');
if (!fs.existsSync(keyPath)) {
  console.error('File firebase/serviceAccountKey.json tidak ditemukan!');
  console.error('Unduh dari Firebase Console -> Project Settings -> Service accounts -> Generate new private key.');
  process.exit(1);
}

const targetEmail = process.argv[2];
if (!targetEmail) {
  console.error('Gunakan: node firebase/set-admin.js <email-admin>');
  process.exit(1);
}

const serviceAccount = require(keyPath);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

async function grantAdmin() {
  try {
    const user = await admin.auth().getUserByEmail(targetEmail);
    await admin.auth().setCustomUserClaims(user.uid, { admin: true });
    await admin.firestore().collection('users').doc(user.uid).set(
      {
        role: 'admin',
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      },
      { merge: true }
    );
    console.log(`Berhasil! Akun ${targetEmail} (UID: ${user.uid}) sekarang menjadi Admin Utama.`);
    console.log('Silakan logout dan login kembali di admin/index.html agar token admin aktif.');
    process.exit(0);
  } catch (err) {
    console.error('Gagal menetapkan admin:', err.message);
    process.exit(1);
  }
}

grantAdmin();
