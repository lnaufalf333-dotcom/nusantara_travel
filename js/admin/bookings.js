/**
 * Admin Bookings Management
 */

import { db, isFirebaseConfigured } from '../firebase-config.js';
import { requireAdmin, initAdminShell } from './admin-auth.js';
import { formatCurrency } from '../language.js';
import { showToast, buildWhatsAppUrl } from '../main.js';
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  query,
  limit,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js';

let allBookings = [];

async function loadBookings() {
  const snap = await getDocs(query(collection(db, 'bookings'), limit(100)));
  allBookings = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  renderTable();
}

function renderTable() {
  const search = (document.getElementById('filter-search')?.value || '').toLowerCase();
  const status = document.getElementById('filter-status')?.value || 'all';
  const service = document.getElementById('filter-service')?.value || 'all';
  const date = document.getElementById('filter-date')?.value || '';

  const filtered = allBookings.filter((b) => {
    const matchSearch = !search ||
      (b.bookingCode || '').toLowerCase().includes(search) ||
      (b.customerName || '').toLowerCase().includes(search) ||
      (b.itemName || '').toLowerCase().includes(search);
    const matchStatus = status === 'all' || b.status === status;
    const matchService = service === 'all' || b.serviceType === service;
    const matchDate = !date || b.travelDate === date || b.startDate === date;
    return matchSearch && matchStatus && matchService && matchDate;
  });

  const tbody = document.getElementById('bookings-tbody');
  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="7">Tidak ada data booking.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map((b) => `
    <tr>
      <td><strong>${b.bookingCode || b.id.slice(0, 8)}</strong></td>
      <td>${b.customerName || '-'}<br><small style="color:var(--color-text-muted);">${b.phone || b.customerEmail || ''}</small></td>
      <td>${b.serviceType} - ${b.itemName || '-'}</td>
      <td>${b.travelDate || `${b.startDate || ''} s/d ${b.endDate || ''}`}</td>
      <td>${formatCurrency(b.totalPrice)}<br><small>${b.paymentType || 'Full'} (${b.dpPercentage || 100}%)</small></td>
      <td><span class="badge badge-info">${b.status}</span><br><small>${b.paymentStatus || 'Unpaid'}</small></td>
      <td>
        <button type="button" class="btn btn-primary btn-sm edit-booking-btn" data-id="${b.id}">Kelola</button>
        <a href="${buildWhatsAppUrl(`Halo ${b.customerName || ''}, terkait pesanan ${b.bookingCode} di Nusantara Sasak Travel & Rental`)}" target="_blank" rel="noopener" class="btn btn-whatsapp btn-sm">WA</a>
      </td>
    </tr>
  `).join('');

  tbody.querySelectorAll('.edit-booking-btn').forEach((btn) => {
    btn.addEventListener('click', () => openManageModal(btn.dataset.id));
  });
}

function openManageModal(id) {
  const b = allBookings.find((item) => item.id === id);
  if (!b) return;
  document.getElementById('edit-booking-id').value = id;
  document.getElementById('edit-booking-code').textContent = b.bookingCode || id;
  document.getElementById('edit-status').value = b.status || 'Pending';
  document.getElementById('edit-price').value = b.totalPrice || 0;
  document.getElementById('edit-payment-type').value = b.paymentType || 'Full';
  document.getElementById('edit-dp-pct').value = b.dpPercentage || 50;
  document.getElementById('booking-modal').classList.add('open');
}

async function init() {
  initAdminShell('bookings', 'Booking Management');
  if (!isFirebaseConfigured()) return;
  const user = await requireAdmin();
  if (!user) return;

  await loadBookings();

  ['filter-search', 'filter-status', 'filter-service', 'filter-date'].forEach((id) => {
    document.getElementById(id)?.addEventListener('input', renderTable);
    document.getElementById(id)?.addEventListener('change', renderTable);
  });

  document.getElementById('close-booking-modal')?.addEventListener('click', () => {
    document.getElementById('booking-modal').classList.remove('open');
  });

  document.getElementById('edit-booking-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('edit-booking-id').value;
    const status = document.getElementById('edit-status').value;
    const totalPrice = Number(document.getElementById('edit-price').value);
    const paymentType = document.getElementById('edit-payment-type').value;
    const dpPercentage = paymentType === 'Full' ? 100 : Number(document.getElementById('edit-dp-pct').value || 50);

    try {
      await updateDoc(doc(db, 'bookings', id), {
        status,
        totalPrice,
        paymentType,
        dpPercentage,
        updatedAt: serverTimestamp()
      });
      document.getElementById('booking-modal').classList.remove('open');
      showToast('Booking berhasil diperbarui.', 'success');
      await loadBookings();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}

document.addEventListener('DOMContentLoaded', init);
