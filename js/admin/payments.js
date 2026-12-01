/**
 * Admin Payment Verification Management
 */

import { db, isFirebaseConfigured } from '../firebase-config.js';
import { requireAdmin, initAdminShell } from './admin-auth.js';
import { formatCurrency } from '../language.js';
import { showToast } from '../main.js';
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  query,
  limit,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js';

async function loadPayments() {
  const snap = await getDocs(query(collection(db, 'payments'), limit(100)));
  const tbody = document.getElementById('payments-tbody');

  if (snap.empty) {
    tbody.innerHTML = `<tr><td colspan="6">Belum ada bukti pembayaran masuk.</td></tr>`;
    return;
  }

  tbody.innerHTML = snap.docs.map((d) => {
    const p = d.data();
    return `
      <tr>
        <td><strong>${p.bookingCode || '-'}</strong></td>
        <td>${p.senderName || '-'}</td>
        <td>${formatCurrency(p.amount)}</td>
        <td><a href="${p.proofUrl}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">Lihat Bukti</a></td>
        <td><span class="badge badge-info">${p.status}</span></td>
        <td style="display:flex;flex-wrap:wrap;gap:6px;">
          <button type="button" class="btn btn-primary btn-sm verify-btn" data-id="${d.id}" data-bid="${p.bookingId}" data-col="${p.bookingCollection || 'bookings'}" data-status="Paid">Lunas (Paid)</button>
          <button type="button" class="btn btn-outline btn-sm verify-btn" data-id="${d.id}" data-bid="${p.bookingId}" data-col="${p.bookingCollection || 'bookings'}" data-status="Partially Paid">DP</button>
          <button type="button" class="btn btn-danger btn-sm verify-btn" data-id="${d.id}" data-bid="${p.bookingId}" data-col="${p.bookingCollection || 'bookings'}" data-status="Rejected">Tolak</button>
        </td>
      </tr>
    `;
  }).join('');

  tbody.querySelectorAll('.verify-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const nextStatus = btn.dataset.status;
      try {
        await updateDoc(doc(db, 'payments', btn.dataset.id), {
          status: nextStatus,
          updatedAt: serverTimestamp()
        });
        if (btn.dataset.bid) {
          await updateDoc(doc(db, btn.dataset.col, btn.dataset.bid), {
            paymentStatus: nextStatus,
            updatedAt: serverTimestamp()
          });
        }
        showToast(`Status pembayaran diubah menjadi ${nextStatus}.`, 'success');
        await loadPayments();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });
}

async function init() {
  initAdminShell('payments', 'Payment Verification');
  if (!isFirebaseConfigured()) return;
  const user = await requireAdmin();
  if (!user) return;
  await loadPayments();
}

document.addEventListener('DOMContentLoaded', init);
