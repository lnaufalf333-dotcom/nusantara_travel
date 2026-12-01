/**
 * Admin Company & Payment Settings
 */

import { db, isFirebaseConfigured } from '../firebase-config.js';
import { requireAdmin, initAdminShell } from './admin-auth.js';
import { showToast } from '../main.js';
import { doc, getDoc, setDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js';

async function init() {
  initAdminShell('settings', 'Company & Payment Settings');
  if (!isFirebaseConfigured()) return;
  const user = await requireAdmin();
  if (!user) return;

  const snap = await getDoc(doc(db, 'settings', 'company'));
  if (snap.exists()) {
    const s = snap.data();
    document.getElementById('set-company-name').value = s.companyName || 'NUSANTARA SASAK TRAVEL AND RENTAL';
    document.getElementById('set-whatsapp').value = s.whatsapp || '087830371966';
    document.getElementById('set-email').value = s.email || '';
    document.getElementById('set-address').value = s.address || 'Mengalung, Kuta Mandalika, Pujut, Lombok Tengah, Nusa Tenggara Barat, Indonesia.';
    document.getElementById('set-instagram').value = s.instagramUrl || 'https://www.instagram.com/nuarsa_travel_rental?evlk=MXEwYm92cm1lejhieA==';
    document.getElementById('set-bank-name').value = s.bankName || '';
    document.getElementById('set-bank-number').value = s.bankAccountNumber || '';
    document.getElementById('set-bank-holder').value = s.bankAccountHolder || '';
    document.getElementById('set-pay-method').value = s.paymentMethod || 'Transfer Bank';
    document.getElementById('set-pay-instructions').value = s.paymentInstructions || '';
  }

  document.getElementById('settings-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, 'settings', 'company'), {
        companyName: document.getElementById('set-company-name').value.trim(),
        whatsapp: document.getElementById('set-whatsapp').value.trim(),
        email: document.getElementById('set-email').value.trim(),
        address: document.getElementById('set-address').value.trim(),
        instagramUrl: document.getElementById('set-instagram').value.trim(),
        bankName: document.getElementById('set-bank-name').value.trim(),
        bankAccountNumber: document.getElementById('set-bank-number').value.trim(),
        bankAccountHolder: document.getElementById('set-bank-holder').value.trim(),
        paymentMethod: document.getElementById('set-pay-method').value.trim(),
        paymentInstructions: document.getElementById('set-pay-instructions').value.trim(),
        updatedAt: serverTimestamp()
      }, { merge: true });
      showToast('Pengaturan berhasil disimpan dan langsung aktif di website.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}

document.addEventListener('DOMContentLoaded', init);
