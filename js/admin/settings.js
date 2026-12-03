/**
 * Admin Company, Logo, QRIS & Payment Settings
 */

import { db, storage, isFirebaseConfigured } from '../firebase-config.js';
import { requireAdmin, initAdminShell } from './admin-auth.js';
import { showToast, fileToCompressedDataUrl } from '../main.js';
import { doc, getDoc, setDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js';
import { ref, uploadBytes, getDownloadURL } from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-storage.js';

async function init() {
  initAdminShell('settings', 'Company & Payment Settings');
  if (!isFirebaseConfigured()) return;
  const user = await requireAdmin();
  if (!user) return;

  try {
    const snap = await getDoc(doc(db, 'settings', 'company'));
    if (snap.exists()) {
      const s = snap.data();
      document.getElementById('set-company-name').value = s.companyName || 'NUSANTARA SASAK TRAVEL AND RENTAL';
      document.getElementById('set-whatsapp').value = s.whatsapp || '087830371966';
      document.getElementById('set-email').value = s.email || '';
      document.getElementById('set-address').value = s.address || 'Mengalung, Kuta Mandalika, Pujut, Lombok Tengah, Nusa Tenggara Barat, Indonesia.';
      document.getElementById('set-map-url').value = s.mapUrl || '';
      document.getElementById('set-instagram').value = s.instagramUrl || 'https://www.instagram.com/nuarsa_travel_rental?evlk=MXEwYm92cm1lejhieA==';
      document.getElementById('set-logo-url').value = s.logoUrl || '';
      document.getElementById('set-bank-name').value = s.bankName || '';
      document.getElementById('set-bank-number').value = s.bankAccountNumber || '';
      document.getElementById('set-bank-holder').value = s.bankAccountHolder || '';
      document.getElementById('set-pay-method').value = s.paymentMethod || 'Transfer Bank';
      document.getElementById('set-qris-url').value = s.qrisImageUrl || '';
      document.getElementById('set-pay-instructions').value = s.paymentInstructions || '';
    }
  } catch (err) {
    showToast(err.message, 'error');
  }

  document.getElementById('settings-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      let logoUrl = document.getElementById('set-logo-url').value.trim();
      const logoFile = document.getElementById('set-logo-file')?.files[0];
      if (!logoFile && logoUrl.startsWith('blob:')) {
        showToast('Link blob: dari WhatsApp Web tidak bisa dipakai. Kosongkan kolom URL lalu pilih file lewat tombol Choose File.', 'error');
        return;
      }
      if (logoFile) {
        try {
          const lRef = ref(storage, `packages/logo_${Date.now()}_${logoFile.name}`);
          await uploadBytes(lRef, logoFile);
          logoUrl = await getDownloadURL(lRef);
        } catch (storageErr) {
          console.warn('Storage upload failed, using compressed data URL:', storageErr.message);
          logoUrl = await fileToCompressedDataUrl(logoFile, 320, 0.85);
        }
        document.getElementById('set-logo-url').value = logoUrl;
      }

      let qrisImageUrl = document.getElementById('set-qris-url').value.trim();
      const qrisFile = document.getElementById('set-qris-file')?.files[0];
      if (!qrisFile && qrisImageUrl.startsWith('blob:')) {
        showToast('Link blob: dari WhatsApp Web tidak bisa dipakai. Kosongkan kolom URL lalu pilih file lewat tombol Choose File.', 'error');
        return;
      }
      if (qrisFile) {
        try {
          const qRef = ref(storage, `packages/qris_${Date.now()}_${qrisFile.name}`);
          await uploadBytes(qRef, qrisFile);
          qrisImageUrl = await getDownloadURL(qRef);
        } catch (storageErr) {
          console.warn('Storage upload failed, using compressed data URL:', storageErr.message);
          qrisImageUrl = await fileToCompressedDataUrl(qrisFile, 600, 0.85);
        }
        document.getElementById('set-qris-url').value = qrisImageUrl;
      }

      await setDoc(doc(db, 'settings', 'company'), {
        companyName: document.getElementById('set-company-name').value.trim(),
        whatsapp: document.getElementById('set-whatsapp').value.trim(),
        email: document.getElementById('set-email').value.trim(),
        address: document.getElementById('set-address').value.trim(),
        mapUrl: document.getElementById('set-map-url').value.trim(),
        instagramUrl: document.getElementById('set-instagram').value.trim(),
        logoUrl,
        bankName: document.getElementById('set-bank-name').value.trim(),
        bankAccountNumber: document.getElementById('set-bank-number').value.trim(),
        bankAccountHolder: document.getElementById('set-bank-holder').value.trim(),
        paymentMethod: document.getElementById('set-pay-method').value.trim(),
        qrisImageUrl,
        paymentInstructions: document.getElementById('set-pay-instructions').value.trim(),
        updatedAt: serverTimestamp()
      }, { merge: true });
      if (logoUrl) {
        const logoImg = document.querySelector('.admin-brand img');
        if (logoImg) logoImg.src = logoUrl;
      }
      showToast('Pengaturan berhasil disimpan dan langsung aktif di website.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}

document.addEventListener('DOMContentLoaded', init);
