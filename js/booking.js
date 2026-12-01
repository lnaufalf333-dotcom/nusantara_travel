/**
 * Booking System Module (Tour, Vehicle Rental, Custom Trip)
 * Includes double-booking check for vehicle rentals and WhatsApp notification link.
 */

import { auth, db, isFirebaseConfigured } from './firebase-config.js';
import { fetchPackages } from './packages.js';
import { fetchVehicles } from './rental.js';
import { pickLocalized, formatCurrency, t } from './language.js';
import { showToast, buildWhatsAppUrl } from './main.js';
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js';

let packagesList = [];
let vehiclesList = [];
let activeTab = 'tour';

function generateBookingCode(prefix = 'NST') {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${ymd}-${rand}`;
}

function calcRentalDays(start, end) {
  if (!start || !end) return 1;
  const s = new Date(start);
  const e = new Date(end);
  const diff = Math.ceil((e - s) / (1000 * 60 * 60 * 24));
  return diff >= 1 ? diff : 1;
}

async function hasVehicleConflict(vehicleId, startDate, endDate) {
  if (!isFirebaseConfigured() || !db) return false;
  try {
    const q = query(
      collection(db, 'vehicle_schedules'),
      where('vehicleId', '==', vehicleId)
    );
    const snap = await getDocs(q);
    const newStart = new Date(startDate).getTime();
    const newEnd = new Date(endDate).getTime();

    for (const docSnap of snap.docs) {
      const b = docSnap.data();
      if (['Cancelled', 'Rejected', 'Completed'].includes(b.status)) continue;
      const bStart = new Date(b.startDate).getTime();
      const bEnd = new Date(b.endDate).getTime();
      if (newStart <= bEnd && newEnd >= bStart) {
        return true;
      }
    }
  } catch (err) {
    console.warn('Schedule check skipped:', err.message);
  }
  return false;
}

function updateSummary() {
  const sumHost = document.getElementById('booking-summary');
  if (!sumHost) return;

  if (activeTab === 'tour') {
    const pkgId = document.getElementById('tour-package')?.value;
    const pax = Number(document.getElementById('tour-pax')?.value || 1);
    const pkg = packagesList.find((p) => p.id === pkgId);
    const total = pkg ? Number(pkg.price || 0) * pax : 0;
    sumHost.innerHTML = `
      <div class="summary-row"><span>Layanan</span><strong>Tour Package</strong></div>
      <div class="summary-row"><span>Paket</span><strong>${pkg ? pickLocalized(pkg, 'name') : '-'}</strong></div>
      <div class="summary-row"><span>Peserta</span><strong>${pax} Pax</strong></div>
      <div class="summary-total"><span>Estimasi Total</span><span>${formatCurrency(total)}</span></div>
      <p style="font-size:0.8rem;color:var(--color-text-muted);margin-top:10px;">Harga final &amp; opsi DP/Full akan dikonfirmasi oleh admin.</p>
    `;
  } else if (activeTab === 'rental') {
    const vId = document.getElementById('rental-vehicle')?.value;
    const start = document.getElementById('rental-start')?.value;
    const end = document.getElementById('rental-end')?.value;
    const v = vehiclesList.find((item) => item.id === vId);
    const days = calcRentalDays(start, end);
    const total = v ? Number(v.pricePerDay || 0) * days : 0;
    sumHost.innerHTML = `
      <div class="summary-row"><span>Layanan</span><strong>Vehicle Rental</strong></div>
      <div class="summary-row"><span>Kendaraan</span><strong>${v ? v.name : '-'}</strong></div>
      <div class="summary-row"><span>Durasi</span><strong>${days} Hari</strong></div>
      <div class="summary-total"><span>Estimasi Total</span><span>${formatCurrency(total)}</span></div>
      <p style="font-size:0.8rem;color:var(--color-text-muted);margin-top:10px;">Ketersediaan unit diverifikasi terhadap jadwal sewa aktif.</p>
    `;
  } else {
    sumHost.innerHTML = `
      <div class="summary-row"><span>Layanan</span><strong>Custom Trip</strong></div>
      <div class="summary-total"><span>Harga</span><span>${formatCurrency(0)}</span></div>
      <p style="font-size:0.8rem;color:var(--color-text-muted);margin-top:10px;">Admin akan meninjau rute impian Anda dan memberikan penawaran harga resmi.</p>
    `;
  }
}

function switchTab(tab) {
  activeTab = tab;
  document.querySelectorAll('#booking-tabs .tab-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });
  ['tour', 'rental', 'custom'].forEach((name) => {
    const form = document.getElementById(`form-${name}`);
    if (form) form.style.display = name === tab ? 'block' : 'none';
  });
  updateSummary();
}

async function submitBooking(payload, waMessage) {
  if (!isFirebaseConfigured() || !db || !auth) {
    showToast('Firebase belum dikonfigurasi. Tidak dapat menyimpan pesanan.', 'warning');
    return;
  }
  if (!auth.currentUser) {
    showToast('Silakan login terlebih dahulu untuk melakukan pemesanan.', 'warning');
    window.location.href = `./login.html?redirect=${encodeURIComponent(window.location.href)}`;
    return;
  }

  const bookingCode = generateBookingCode(payload.serviceType === 'custom' ? 'CST' : 'NST');
  const colName = payload.serviceType === 'custom' ? 'custom_trips' : 'bookings';

  const docData = {
    ...payload,
    bookingCode,
    uid: auth.currentUser.uid,
    customerEmail: auth.currentUser.email,
    customerName: payload.customerName || auth.currentUser.displayName || auth.currentUser.email,
    status: 'Pending',
    paymentStatus: 'Unpaid',
    paymentType: 'Full',
    dpPercentage: 100,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };

  await addDoc(collection(db, colName), docData);

  if (payload.serviceType === 'rental' && payload.itemId) {
    try {
      await addDoc(collection(db, 'vehicle_schedules'), {
        vehicleId: payload.itemId,
        startDate: payload.startDate,
        endDate: payload.endDate,
        status: 'Pending',
        createdAt: serverTimestamp()
      });
    } catch (err) {
      console.warn('Schedule record skipped:', err.message);
    }
  }

  try {
    await addDoc(collection(db, 'notifications'), {
      type: payload.serviceType === 'custom' ? 'new_custom_trip' : 'new_booking',
      title: payload.serviceType === 'custom' ? 'Permintaan Custom Trip Baru' : 'Pesanan Baru',
      message: `Kode ${bookingCode} dari ${docData.customerName}`,
      read: false,
      createdAt: serverTimestamp()
    });
  } catch (err) {
    console.warn('Notification skipped:', err.message);
  }

  showToast(`Pesanan ${bookingCode} berhasil dikirim!`, 'success');

  const resultBox = document.getElementById('booking-success-box');
  if (resultBox) {
    resultBox.style.display = 'block';
    document.getElementById('success-code').textContent = bookingCode;
    document.getElementById('success-wa-link').href = buildWhatsAppUrl(`${waMessage}\nKode Booking: ${bookingCode}`);
  }
}

async function initBookingPage() {
  const params = new URLSearchParams(window.location.search);
  const initialTab = params.get('tab') || 'tour';
  const preselectedId = params.get('id');

  packagesList = await fetchPackages();
  vehiclesList = await fetchVehicles();

  const pkgSelect = document.getElementById('tour-package');
  if (pkgSelect) {
    pkgSelect.innerHTML = packagesList
      .map((p) => `<option value="${p.id}">${pickLocalized(p, 'name')} (${formatCurrency(p.price)})</option>`)
      .join('');
    if (initialTab === 'tour' && preselectedId) pkgSelect.value = preselectedId;
  }

  const vSelect = document.getElementById('rental-vehicle');
  if (vSelect) {
    vSelect.innerHTML = vehiclesList
      .filter((v) => v.available !== false)
      .map((v) => `<option value="${v.id}">${v.name} (${formatCurrency(v.pricePerDay)}/hari)</option>`)
      .join('');
    if (initialTab === 'rental' && preselectedId) vSelect.value = preselectedId;
  }

  document.querySelectorAll('#booking-tabs .tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  ['tour-package', 'tour-pax', 'rental-vehicle', 'rental-start', 'rental-end'].forEach((id) => {
    document.getElementById(id)?.addEventListener('change', updateSummary);
    document.getElementById(id)?.addEventListener('input', updateSummary);
  });

  switchTab(['tour', 'rental', 'custom'].includes(initialTab) ? initialTab : 'tour');

  // Tour Submit
  document.getElementById('form-tour')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const pkgId = document.getElementById('tour-package').value;
    const pkg = packagesList.find((p) => p.id === pkgId);
    const travelDate = document.getElementById('tour-date').value;
    const pax = Number(document.getElementById('tour-pax').value);
    const pickupType = document.getElementById('tour-pickup-type').value;
    const pickupDetail = document.getElementById('tour-pickup-detail').value.trim();
    const phone = document.getElementById('tour-phone').value.trim();
    const notes = document.getElementById('tour-notes').value.trim();
    const totalPrice = pkg ? Number(pkg.price || 0) * pax : 0;

    try {
      await submitBooking(
        {
          serviceType: 'tour',
          itemId: pkgId,
          itemName: pkg ? pickLocalized(pkg, 'name') : pkgId,
          travelDate,
          participants: pax,
          pickupType,
          pickupLocation: pickupDetail || pickupType,
          phone,
          notes,
          totalPrice
        },
        `Halo Nusantara Sasak, saya memesan Paket Wisata: ${pkg ? pickLocalized(pkg, 'name') : pkgId}\nTanggal: ${travelDate}\nPeserta: ${pax}\nPenjemputan: ${pickupType} (${pickupDetail})`
      );
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  // Rental Submit
  document.getElementById('form-rental')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const vId = document.getElementById('rental-vehicle').value;
    const v = vehiclesList.find((item) => item.id === vId);
    const rentalMethod = document.getElementById('rental-method').value;
    const startDate = document.getElementById('rental-start').value;
    const endDate = document.getElementById('rental-end').value;
    const pickupLocation = document.getElementById('rental-pickup').value.trim();
    const returnLocation = document.getElementById('rental-return').value.trim();
    const phone = document.getElementById('rental-phone').value.trim();
    const notes = document.getElementById('rental-notes').value.trim();

    if (new Date(endDate) < new Date(startDate)) {
      showToast('Tanggal selesai tidak boleh sebelum tanggal mulai.', 'error');
      return;
    }

    try {
      const conflict = await hasVehicleConflict(vId, startDate, endDate);
      if (conflict) {
        showToast('Kendaraan sudah dipesan pada tanggal tersebut. Silakan pilih tanggal atau unit lain.', 'error');
        return;
      }

      const days = calcRentalDays(startDate, endDate);
      const totalPrice = v ? Number(v.pricePerDay || 0) * days : 0;

      await submitBooking(
        {
          serviceType: 'rental',
          itemId: vId,
          itemName: v ? v.name : vId,
          rentalMethod,
          startDate,
          endDate,
          days,
          pickupLocation,
          returnLocation,
          phone,
          notes,
          totalPrice
        },
        `Halo Nusantara Sasak, saya memesan Rental Kendaraan: ${v ? v.name : vId}\nMetode: ${rentalMethod}\nTanggal: ${startDate} s/d ${endDate} (${days} hari)\nAmbil: ${pickupLocation}`
      );
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  // Custom Trip Submit
  document.getElementById('form-custom')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const customerName = document.getElementById('custom-name').value.trim();
    const travelDate = document.getElementById('custom-date').value;
    const participants = Number(document.getElementById('custom-pax').value);
    const destinations = document.getElementById('custom-destinations').value.trim();
    const duration = document.getElementById('custom-duration').value.trim();
    const pickupLocation = document.getElementById('custom-pickup').value.trim();
    const phone = document.getElementById('custom-phone').value.trim();
    const notes = document.getElementById('custom-notes').value.trim();

    try {
      await submitBooking(
        {
          serviceType: 'custom',
          customerName,
          travelDate,
          participants,
          destinations,
          duration,
          pickupLocation,
          phone,
          notes,
          totalPrice: 0 // Determined by Admin
        },
        `Halo Nusantara Sasak, saya mengajukan Custom Trip:\nNama: ${customerName}\nTanggal: ${travelDate}\nPeserta: ${participants}\nDestinasi: ${destinations}\nDurasi: ${duration}`
      );
      e.target.reset();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}

document.addEventListener('DOMContentLoaded', initBookingPage);
