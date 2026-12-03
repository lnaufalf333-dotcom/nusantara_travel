/**
 * Manual Payment & Payment Proof Upload Module
 */

import { db, storage, isFirebaseConfigured } from './firebase-config.js';
import { requireAuth, logoutUser } from './auth.js';
import { formatCurrency, formatRupiah, t } from './language.js';
import { showToast, escapeHtml, fileToCompressedDataUrl } from './main.js';
import {
  doc,
  getDoc,
  updateDoc,
  collection,
  addDoc,
  query,
  where,
  getDocs,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js';
import {
  ref,
  uploadBytes,
  getDownloadURL
} from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-storage.js';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

async function initPaymentPage() {
  const detailsHost = document.getElementById('payment-booking-details');
  const bankHost = document.getElementById('payment-bank-info');
  const historyHost = document.getElementById('payment-history-list');
  const form = document.getElementById('payment-proof-form');

  if (!detailsHost) return;
  document.getElementById('cust-logout-btn')?.addEventListener('click', logoutUser);

  if (!isFirebaseConfigured()) {
    detailsHost.innerHTML = `<div class="state-box">Firebase belum dikonfigurasi.</div>`;
    return;
  }

  const user = await requireAuth();
  if (!user) return;

  const params = new URLSearchParams(window.location.search);
  const bookingId = params.get('id');
  const colName = params.get('col') === 'custom_trips' ? 'custom_trips' : 'bookings';

  // Load Bank & QRIS Settings configured by Admin
  let bankReady = false;
  let qrisUrl = '';
  try {
    const sSnap = await getDoc(doc(db, 'settings', 'company'));
    const s = sSnap.exists() ? sSnap.data() : {};
    qrisUrl = s.qrisImageUrl || '';
    if (s.bankName && s.bankAccountNumber && s.bankAccountHolder) {
      bankReady = true;
      bankHost.innerHTML = `
        <div class="bank-box">
          <h4>Instruksi Pembayaran / Payment Instructions</h4>
          <p style="margin-top:8px;"><strong>Bank / Metode:</strong> ${escapeHtml(s.bankName)} (${escapeHtml(s.paymentMethod || 'Transfer Bank')})</p>
          <p><strong>No. Rekening:</strong> ${escapeHtml(s.bankAccountNumber)}</p>
          <p><strong>Atas Nama:</strong> ${escapeHtml(s.bankAccountHolder)}</p>
          ${s.paymentInstructions ? `<p style="margin-top:8px;font-size:0.9rem;color:var(--color-text-muted);">${escapeHtml(s.paymentInstructions)}</p>` : ''}
        </div>
      `;
    } else {
      bankHost.innerHTML = `
        <div class="notice-box" style="margin-bottom:20px;">
          <strong>Informasi Rekening Belum Tersedia:</strong> Admin belum mengatur nomor rekening perusahaan di Admin Settings. Anda tetap dapat memilih metode <strong>Bayar Langsung</strong> jika disetujui admin.
        </div>
      `;
    }
  } catch (err) {
    bankHost.innerHTML = `<div class="notice-box">Gagal memuat instruksi pembayaran.</div>`;
  }

  if (!bookingId) {
    await renderSelectableBookings(user.uid, detailsHost);
    if (form) form.style.display = 'none';
    await loadHistory(user.uid, historyHost);
    return;
  }

  let bSnap;
  try {
    bSnap = await getDoc(doc(db, colName, bookingId));
  } catch (err) {
    detailsHost.innerHTML = `<div class="state-box">${t('error_generic')}: ${err.message}</div>`;
    if (form) form.style.display = 'none';
    await loadHistory(user.uid, historyHost);
    return;
  }

  if (!bSnap.exists() || bSnap.data().uid !== user.uid) {
    detailsHost.innerHTML = `<div class="state-box">Pesanan tidak ditemukan atau bukan milik akun ini.</div>`;
    if (form) form.style.display = 'none';
    await loadHistory(user.uid, historyHost);
    return;
  }

  const b = bSnap.data();
  const total = Number(b.totalPrice || 0);
  const dpPct = b.paymentType === 'DP' ? Number(b.dpPercentage || 50) : 100;
  const dueNow = Math.round((total * dpPct) / 100);
  const remaining = Math.max(0, total - dueNow);

  detailsHost.innerHTML = `
    <div class="booking-card" style="margin-bottom:20px;">
      <h3>Detail Tagihan (${b.bookingCode})</h3>
      <div class="summary-row"><span>Layanan</span><strong>${b.itemName || b.destinations || b.serviceType}</strong></div>
      <div class="summary-row"><span>Jenis Pembayaran</span><strong>${b.paymentType === 'DP' ? `Down Payment (${dpPct}%)` : 'Full Payment (100%)'}</strong></div>
      <div class="summary-row"><span>Total Harga</span><strong>${formatCurrency(total)}</strong></div>
      <div class="summary-row"><span>Nominal Tagihan Saat Ini</span><strong style="color:var(--color-primary);">${formatCurrency(dueNow)}</strong></div>
      ${remaining > 0 ? `<div class="summary-row"><span>Sisa Pembayaran</span><strong>${formatCurrency(remaining)}</strong></div>` : ''}
      <div class="summary-row"><span>Status Pembayaran</span><span class="badge badge-info">${b.paymentStatus || 'Unpaid'}</span></div>
    </div>
  `;

  if (total <= 0) {
    if (form) form.style.display = 'none';
    detailsHost.innerHTML += `
      <div class="notice-box" style="margin-bottom:20px;">
        <strong>Menunggu Penawaran Harga Admin:</strong> Total tagihan untuk pesanan ini belum ditetapkan oleh admin. Setelah admin menetapkan harga, form konfirmasi pembayaran akan aktif di sini.
      </div>
    `;
  } else {
    const amountInput = document.getElementById('proof-amount');
    if (amountInput && !amountInput.value) {
      amountInput.value = dueNow;
    }
  }

  const methodSelect = document.getElementById('pay-method-select');
  const qrisBox = document.getElementById('qris-preview-box');
  const qrisImg = document.getElementById('qris-preview-img');
  const cashBox = document.getElementById('cash-note-box');
  const fileGroup = document.getElementById('proof-file-group');
  const fileInputEl = document.getElementById('proof-file');

  const syncMethodUI = () => {
    const m = methodSelect?.value || 'Transfer Bank';
    if (qrisBox) {
      qrisBox.style.display = m === 'QRIS' && qrisUrl ? 'block' : 'none';
      if (qrisImg && qrisUrl) qrisImg.src = qrisUrl;
    }
    if (cashBox) cashBox.style.display = m === 'Bayar Langsung' ? 'block' : 'none';
    if (fileGroup) fileGroup.style.display = m === 'Bayar Langsung' ? 'none' : 'flex';
    if (fileInputEl) fileInputEl.required = m !== 'Bayar Langsung';
  };
  methodSelect?.addEventListener('change', syncMethodUI);
  syncMethodUI();

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const paymentMethod = methodSelect?.value || 'Transfer Bank';
    if (paymentMethod === 'Transfer Bank' && !bankReady) {
      showToast('Informasi rekening belum diatur admin. Pilih QRIS atau Bayar Langsung.', 'error');
      return;
    }
    if (paymentMethod === 'QRIS' && !qrisUrl) {
      showToast('Gambar QRIS belum diatur admin.', 'error');
      return;
    }

    const file = fileInputEl?.files[0];
    const amountPaid = Number(document.getElementById('proof-amount').value);
    const senderName = document.getElementById('proof-sender').value.trim();

    if (paymentMethod !== 'Bayar Langsung') {
      if (!file) {
        showToast('Pilih file bukti transfer.', 'error');
        return;
      }
      if (!ALLOWED_TYPES.includes(file.type)) {
        showToast('Format file harus JPG, PNG, WEBP, atau PDF.', 'error');
        return;
      }
      if (file.size > MAX_FILE_SIZE) {
        showToast('Ukuran file maksimal 5MB.', 'error');
        return;
      }
    }

    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;

    try {
      let proofUrl = '';
      let storagePath = '';
      if (file && paymentMethod !== 'Bayar Langsung') {
        try {
          storagePath = `payment_proofs/${user.uid}/${bookingId}/${Date.now()}_${file.name}`;
          const storageRef = ref(storage, storagePath);
          await uploadBytes(storageRef, file);
          proofUrl = await getDownloadURL(storageRef);
        } catch (storageErr) {
          console.warn('Storage upload failed, using compressed image fallback:', storageErr.message);
          if (file.type.startsWith('image/')) {
            proofUrl = await fileToCompressedDataUrl(file, 720, 0.75);
          } else {
            throw storageErr;
          }
        }
      }

      await addDoc(collection(db, 'payments'), {
        uid: user.uid,
        bookingId,
        bookingCollection: colName,
        bookingCode: b.bookingCode,
        paymentMethod,
        amount: amountPaid,
        senderName,
        proofUrl,
        storagePath,
        status: 'Awaiting Verification',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      await updateDoc(doc(db, colName, bookingId), {
        paymentStatus: 'Awaiting Verification',
        updatedAt: serverTimestamp()
      });

      try {
        await addDoc(collection(db, 'notifications'), {
          type: 'new_payment',
          title: 'Bukti Pembayaran Baru',
          message: `Bukti transfer untuk ${b.bookingCode} (${formatCurrency(amountPaid)}) menunggu verifikasi.`,
          read: false,
          createdAt: serverTimestamp()
        });
      } catch (notifErr) {
        console.warn('Notification skipped:', notifErr.message);
      }

      showToast('Bukti pembayaran berhasil diunggah!', 'success');
      window.location.href = './my-bookings.html';
    } catch (err) {
      showToast(err.message, 'error');
      btn.disabled = false;
    }
  });

  await loadHistory(user.uid, historyHost);
}

async function renderSelectableBookings(uid, host) {
  try {
    const [bRes, cRes] = await Promise.allSettled([
      getDocs(query(collection(db, 'bookings'), where('uid', '==', uid))),
      getDocs(query(collection(db, 'custom_trips'), where('uid', '==', uid)))
    ]);
    const bDocs = bRes.status === 'fulfilled' ? bRes.value.docs : [];
    const cDocs = cRes.status === 'fulfilled' ? cRes.value.docs : [];
    const items = [
      ...bDocs.map((d) => ({ id: d.id, col: 'bookings', ...d.data() })),
      ...cDocs.map((d) => ({ id: d.id, col: 'custom_trips', ...d.data() }))
    ].filter((i) => i.paymentStatus !== 'Paid' && !['Cancelled', 'Rejected'].includes(i.status));

    if (!items.length) {
      host.innerHTML = `<div class="state-box">Tidak ada tagihan yang menunggu pembayaran. Cek <a href="./my-bookings.html" style="text-decoration:underline;">Pesanan Saya</a>.</div>`;
      return;
    }

    host.innerHTML = `
      <div class="booking-card" style="margin-bottom:20px;">
        <h3 style="margin-bottom:12px;">Pilih Pesanan yang Akan Dibayar</h3>
        <div style="display:grid;gap:10px;">
          ${items.map((item) => `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px;border:1px solid var(--color-border);border-radius:8px;">
              <div>
                <strong>${item.bookingCode || item.id.slice(0, 8)}</strong> - ${item.itemName || item.destinations || item.serviceType}
                <div style="font-size:0.85rem;color:var(--color-text-muted);">Total: ${formatCurrency(item.totalPrice)} · ${item.paymentStatus || 'Unpaid'}</div>
              </div>
              <a href="./payment.html?id=${encodeURIComponent(item.id)}&col=${item.col}" class="btn btn-primary btn-sm">Pilih &amp; Bayar</a>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } catch (err) {
    host.innerHTML = `<div class="state-box">Pilih pesanan dari halaman <a href="./my-bookings.html" style="text-decoration:underline;">Pesanan Saya</a> untuk melakukan pembayaran.</div>`;
  }
}

async function loadHistory(uid, host) {
  if (!host) return;
  try {
    const snap = await getDocs(query(collection(db, 'payments'), where('uid', '==', uid)));
    if (snap.empty) {
      host.innerHTML = `<div class="state-box">${t('empty_data')}</div>`;
      return;
    }
    host.innerHTML = `
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr><th>Kode Booking</th><th>Pengirim</th><th>Nominal</th><th>Status</th><th>Bukti</th></tr>
          </thead>
          <tbody>
            ${snap.docs.map((d) => {
              const p = d.data();
              return `
                <tr>
                  <td>${p.bookingCode}</td>
                  <td>${p.senderName}</td>
                  <td>${formatCurrency(p.amount)}</td>
                  <td><span class="badge badge-info">${p.status}</span></td>
                  <td><a href="${p.proofUrl}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">Lihat</a></td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  } catch (err) {
    host.innerHTML = `<div class="state-box">${t('error_generic')}</div>`;
  }
}

document.addEventListener('DOMContentLoaded', initPaymentPage);
