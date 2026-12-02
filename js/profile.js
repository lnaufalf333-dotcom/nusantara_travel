/**
 * Customer Profile & My Bookings Module
 */

import { auth, db, isFirebaseConfigured } from './firebase-config.js';
import { requireAuth, logoutUser } from './auth.js';
import { formatCurrency, t } from './language.js';
import { showToast, buildWhatsAppUrl, refreshIcons, escapeHtml } from './main.js';
import {
  doc,
  getDoc,
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  addDoc,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js';
import { updatePassword, updateProfile } from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js';

function statusBadge(status) {
  const s = (status || 'Pending').toLowerCase();
  if (['confirmed', 'paid', 'completed', 'approved'].includes(s)) return `<span class="badge badge-success">${status}</span>`;
  if (['rejected', 'cancelled'].includes(s)) return `<span class="badge badge-danger">${status}</span>`;
  if (['awaiting verification', 'partially paid', 'quoted'].includes(s)) return `<span class="badge badge-info">${status}</span>`;
  return `<span class="badge badge-warning">${status || 'Pending'}</span>`;
}

async function initMyBookings() {
  const host = document.getElementById('my-bookings-list');
  if (!host) return;

  document.getElementById('cust-logout-btn')?.addEventListener('click', logoutUser);

  if (!isFirebaseConfigured()) {
    host.innerHTML = `<div class="state-box">Firebase belum dikonfigurasi.</div>`;
    return;
  }

  const user = await requireAuth();
  if (!user) return;

  try {
    const [bRes, cRes] = await Promise.allSettled([
      getDocs(query(collection(db, 'bookings'), where('uid', '==', user.uid))),
      getDocs(query(collection(db, 'custom_trips'), where('uid', '==', user.uid)))
    ]);

    const bDocs = bRes.status === 'fulfilled' ? bRes.value.docs : [];
    const cDocs = cRes.status === 'fulfilled' ? cRes.value.docs : [];

    if (bRes.status === 'rejected' && cRes.status === 'rejected') {
      throw bRes.reason;
    }

    const items = [
      ...bDocs.map((d) => ({ id: d.id, col: 'bookings', ...d.data() })),
      ...cDocs.map((d) => ({ id: d.id, col: 'custom_trips', ...d.data() }))
    ].sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));

    if (!items.length) {
      host.innerHTML = `<div class="state-box"><p>${t('empty_data')}</p><a href="./booking.html" class="btn btn-primary btn-sm" style="margin-top:12px;">${t('nav_book_now')}</a></div>`;
      return;
    }

    host.innerHTML = `
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Kode</th>
              <th>Layanan</th>
              <th>Tanggal</th>
              <th>Total</th>
              <th>Status</th>
              <th>Pembayaran</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${items.map((item) => `
              <tr>
                <td><strong>${item.bookingCode || item.id.slice(0, 8)}</strong></td>
                <td>${item.itemName || item.destinations || item.serviceType}</td>
                <td>${item.travelDate || item.startDate || '-'}</td>
                <td>${formatCurrency(item.totalPrice)}</td>
                <td>${statusBadge(item.status)}</td>
                <td>${statusBadge(item.paymentStatus || 'Unpaid')}</td>
                <td style="display:flex;flex-wrap:wrap;gap:6px;">
                  <a href="./payment.html?id=${encodeURIComponent(item.id)}&col=${item.col}" class="btn btn-primary btn-sm">Bayar / Bukti</a>
                  <a href="${buildWhatsAppUrl(`Halo Admin, saya ingin menanyakan pesanan ${item.bookingCode || item.id}`)}" target="_blank" rel="noopener" class="btn btn-whatsapp btn-sm">WA</a>
                  ${['Pending', 'Confirmed'].includes(item.status) ? `<button type="button" class="btn btn-outline btn-sm cancel-req-btn" data-id="${item.id}" data-col="${item.col}" data-code="${escapeHtml(item.bookingCode || item.id)}">Batal</button>` : ''}
                  ${item.status === 'Completed' ? `<button type="button" class="btn btn-accent btn-sm review-btn" data-id="${item.id}" data-name="${escapeHtml(item.customerName || user.displayName || '')}">Beri Ulasan</button>` : ''}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;

    host.querySelectorAll('.cancel-req-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('Ajukan pembatalan untuk pesanan ini?')) return;
        try {
          await updateDoc(doc(db, btn.dataset.col, btn.dataset.id), {
            cancellationRequested: true,
            updatedAt: serverTimestamp()
          });
          await addDoc(collection(db, 'notifications'), {
            type: 'cancellation_request',
            title: 'Permintaan Pembatalan',
            message: `Pelanggan mengajukan pembatalan untuk ${btn.dataset.code}`,
            read: false,
            createdAt: serverTimestamp()
          });
          showToast('Permintaan pembatalan telah dikirim ke admin.', 'success');
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    host.querySelectorAll('.review-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById('rev-booking-id').value = btn.dataset.id;
        document.getElementById('rev-cust-name').value = btn.dataset.name || user.displayName || '';
        document.getElementById('review-modal').classList.add('open');
      });
    });

    document.getElementById('close-review-modal')?.addEventListener('click', () => {
      document.getElementById('review-modal').classList.remove('open');
    });

    document.getElementById('booking-review-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const customerName = document.getElementById('rev-cust-name').value.trim();
        const rating = Number(document.getElementById('rev-cust-rating').value || 5);
        const message = document.getElementById('rev-cust-msg').value.trim();
        const bookingId = document.getElementById('rev-booking-id').value;

        await addDoc(collection(db, 'testimonials'), {
          uid: user.uid,
          bookingId,
          customerName,
          rating,
          message,
          approved: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
        try {
          await addDoc(collection(db, 'notifications'), {
            type: 'new_review',
            title: 'Ulasan Baru',
            message: `Ulasan baru dari ${customerName} (${rating}★) menunggu persetujuan.`,
            read: false,
            createdAt: serverTimestamp()
          });
        } catch (_) {}

        document.getElementById('review-modal').classList.remove('open');
        e.target.reset();
        showToast('Terima kasih! Ulasan Anda sedang menunggu moderasi admin.', 'success');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    refreshIcons();
  } catch (err) {
    host.innerHTML = `<div class="state-box">${t('error_generic')}: ${err.message}</div>`;
  }
}

async function initProfilePage() {
  const form = document.getElementById('profile-form');
  if (!form) return;

  document.getElementById('cust-logout-btn')?.addEventListener('click', logoutUser);

  if (!isFirebaseConfigured()) return;
  const user = await requireAuth();
  if (!user) return;

  const snap = await getDoc(doc(db, 'users', user.uid));
  const data = snap.exists() ? snap.data() : {};
  document.getElementById('prof-name').value = data.name || user.displayName || '';
  document.getElementById('prof-email').value = user.email || '';
  document.getElementById('prof-phone').value = data.phone || '';

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('prof-name').value.trim();
    const phone = document.getElementById('prof-phone').value.trim();
    try {
      await updateProfile(user, { displayName: name });
      await updateDoc(doc(db, 'users', user.uid), {
        name,
        phone,
        updatedAt: serverTimestamp()
      });
      showToast('Profil berhasil diperbarui.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('password-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const newPass = document.getElementById('new-password').value;
    if (newPass.length < 6) {
      showToast('Kata sandi minimal 6 karakter.', 'error');
      return;
    }
    try {
      await updatePassword(user, newPass);
      e.target.reset();
      showToast('Kata sandi berhasil diubah.', 'success');
    } catch (err) {
      showToast('Silakan login ulang sebelum mengganti kata sandi: ' + err.message, 'error');
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initMyBookings();
  initProfilePage();
});
