/**
 * Admin Vehicles CRUD
 */

import { db, storage, isFirebaseConfigured } from '../firebase-config.js';
import { requireAdmin, initAdminShell } from './admin-auth.js';
import { formatCurrency } from '../language.js';
import { sampleVehicles } from '../sample-data.js';
import { showToast } from '../main.js';
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  limit,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js';
import { ref, uploadBytes, getDownloadURL } from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-storage.js';

let items = [];

async function loadVehicles() {
  const snap = await getDocs(query(collection(db, 'vehicles'), limit(100)));
  items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  const tbody = document.getElementById('vehicles-tbody');
  tbody.innerHTML = items.length
    ? items.map((v) => `
      <tr>
        <td><strong>${v.name}</strong></td>
        <td>${v.category === 'motorcycle' ? 'Motor' : 'Mobil'}</td>
        <td>${v.capacity || '-'} Orang</td>
        <td>${formatCurrency(v.pricePerDay)}</td>
        <td><span class="badge ${v.available !== false ? 'badge-success' : 'badge-danger'}">${v.available !== false ? 'Tersedia' : 'Tidak Tersedia'}</span></td>
        <td style="display:flex;gap:6px;">
          <button type="button" class="btn btn-outline btn-sm edit-btn" data-id="${v.id}">Edit</button>
          <button type="button" class="btn btn-danger btn-sm del-btn" data-id="${v.id}">Hapus</button>
        </td>
      </tr>
    `).join('')
    : `<tr><td colspan="6">Belum ada kendaraan di Firestore.</td></tr>`;

  tbody.querySelectorAll('.edit-btn').forEach((b) => b.addEventListener('click', () => openForm(b.dataset.id)));
  tbody.querySelectorAll('.del-btn').forEach((b) => b.addEventListener('click', () => removeVehicle(b.dataset.id)));
}

function openForm(id = '') {
  const form = document.getElementById('veh-form');
  form.reset();
  document.getElementById('veh-id').value = id;
  if (id) {
    const v = items.find((i) => i.id === id);
    if (v) {
      document.getElementById('veh-name').value = v.name || '';
      document.getElementById('veh-cat').value = v.category || 'car';
      document.getElementById('veh-cap').value = v.capacity || 4;
      document.getElementById('veh-trans').value = v.transmission || 'Automatic';
      document.getElementById('veh-price').value = v.pricePerDay || 0;
      document.getElementById('veh-image-url').value = v.image || '';
      document.getElementById('veh-desc-id').value = v.description_id || '';
      document.getElementById('veh-desc-en').value = v.description_en || '';
      document.getElementById('veh-driver').checked = (v.rentalMethods || []).includes('with_driver');
      document.getElementById('veh-self').checked = (v.rentalMethods || []).includes('self_drive');
      document.getElementById('veh-avail').checked = v.available !== false;
    }
  } else {
    document.getElementById('veh-driver').checked = true;
    document.getElementById('veh-avail').checked = true;
  }
  document.getElementById('veh-modal').classList.add('open');
}

async function removeVehicle(id) {
  if (!confirm('Hapus kendaraan ini?')) return;
  await deleteDoc(doc(db, 'vehicles', id));
  showToast('Kendaraan dihapus.', 'success');
  await loadVehicles();
}

async function init() {
  initAdminShell('vehicles', 'Vehicle Management');
  if (!isFirebaseConfigured()) return;
  const user = await requireAdmin();
  if (!user) return;

  await loadVehicles();

  document.getElementById('seed-veh-btn')?.addEventListener('click', async () => {
    if (items.length && !confirm('Sudah ada kendaraan di Firestore. Tetap tambahkan data awal?')) return;
    for (const v of sampleVehicles) {
      const { id, isSample, ...rest } = v;
      await addDoc(collection(db, 'vehicles'), { ...rest, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
    }
    showToast('Data awal kendaraan berhasil diimpor. Silakan edit sesuai kebutuhan.', 'success');
    await loadVehicles();
  });

  document.getElementById('add-veh-btn').addEventListener('click', () => openForm());
  document.getElementById('close-veh-modal').addEventListener('click', () => {
    document.getElementById('veh-modal').classList.remove('open');
  });

  document.getElementById('veh-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('veh-id').value;
    let imageUrl = document.getElementById('veh-image-url').value.trim();
    const file = document.getElementById('veh-image-file').files[0];

    try {
      if (file) {
        const sRef = ref(storage, `vehicles/${Date.now()}_${file.name}`);
        await uploadBytes(sRef, file);
        imageUrl = await getDownloadURL(sRef);
      }

      const methods = [];
      if (document.getElementById('veh-driver').checked) methods.push('with_driver');
      if (document.getElementById('veh-self').checked) methods.push('self_drive');

      const data = {
        name: document.getElementById('veh-name').value.trim(),
        category: document.getElementById('veh-cat').value,
        capacity: Number(document.getElementById('veh-cap').value || 2),
        transmission: document.getElementById('veh-trans').value.trim(),
        pricePerDay: Number(document.getElementById('veh-price').value || 0),
        image: imageUrl,
        description_id: document.getElementById('veh-desc-id').value.trim(),
        description_en: document.getElementById('veh-desc-en').value.trim(),
        rentalMethods: methods.length ? methods : ['with_driver'],
        available: document.getElementById('veh-avail').checked,
        updatedAt: serverTimestamp()
      };

      if (id) {
        await updateDoc(doc(db, 'vehicles', id), data);
      } else {
        await addDoc(collection(db, 'vehicles'), { ...data, createdAt: serverTimestamp() });
      }

      document.getElementById('veh-modal').classList.remove('open');
      showToast('Data kendaraan berhasil disimpan.', 'success');
      await loadVehicles();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}

document.addEventListener('DOMContentLoaded', init);
