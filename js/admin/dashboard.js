/**
 * Admin Overview Dashboard
 */

import { db, isFirebaseConfigured } from '../firebase-config.js';
import { requireAdmin, initAdminShell } from './admin-auth.js';
import { formatCurrency, formatRupiah } from '../language.js';
import { escapeHtml } from '../main.js';
import {
  collection,
  getDocs,
  query,
  orderBy,
  limit
} from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js';

async function init() {
  initAdminShell('dashboard', 'Overview');
  if (!isFirebaseConfigured()) return;
  const user = await requireAdmin();
  if (!user) return;

  try {
    const [bSnap, uSnap, pSnap, nSnap] = await Promise.all([
      getDocs(query(collection(db, 'bookings'), limit(100))),
      getDocs(query(collection(db, 'users'), limit(100))),
      getDocs(query(collection(db, 'payments'), limit(100))),
      getDocs(query(collection(db, 'notifications'), orderBy('createdAt', 'desc'), limit(6)))
    ]);

    const bookings = bSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    const pendingCount = bookings.filter((b) => b.status === 'Pending').length;
    const confirmedCount = bookings.filter((b) => b.status === 'Confirmed').length;
    const paidTotal = pSnap.docs
      .map((d) => d.data())
      .filter((p) => p.status === 'Paid' || p.status === 'Partially Paid')
      .reduce((acc, p) => acc + Number(p.amount || 0), 0);

    document.getElementById('stat-total-bookings').textContent = bookings.length;
    document.getElementById('stat-pending-bookings').textContent = pendingCount;
    document.getElementById('stat-confirmed-bookings').textContent = confirmedCount;
    document.getElementById('stat-total-users').textContent = uSnap.size;
    document.getElementById('stat-total-payments').textContent = formatRupiah(paidTotal);

    const recentHost = document.getElementById('recent-bookings-body');
    const recent = bookings.slice(0, 6);
    recentHost.innerHTML = recent.length
      ? recent.map((b) => `
        <tr>
          <td><strong>${escapeHtml(b.bookingCode || b.id.slice(0, 8))}</strong></td>
          <td>${escapeHtml(b.customerName || b.customerEmail || '-')}</td>
          <td>${escapeHtml(b.itemName || b.serviceType)}</td>
          <td>${formatCurrency(b.totalPrice)}</td>
          <td><span class="badge badge-info">${escapeHtml(b.status)}</span></td>
        </tr>
      `).join('')
      : `<tr><td colspan="5">Belum ada booking.</td></tr>`;

    const notifHost = document.getElementById('recent-notifications');
    notifHost.innerHTML = nSnap.empty
      ? `<p style="color:var(--color-text-muted);">Belum ada notifikasi.</p>`
      : nSnap.docs.map((d) => {
          const n = d.data();
          return `
            <div style="padding:10px 0;border-bottom:1px solid var(--color-surface-alt);">
              <strong>${escapeHtml(n.title || 'Notifikasi')}</strong>
              <p style="font-size:0.86rem;color:var(--color-text-muted);">${escapeHtml(n.message || '')}</p>
            </div>
          `;
        }).join('');
  } catch (err) {
    console.error('Overview load error:', err);
  }
}

document.addEventListener('DOMContentLoaded', init);
