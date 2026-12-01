/**
 * Admin Tour Packages CRUD
 */

import { db, storage, isFirebaseConfigured } from '../firebase-config.js';
import { requireAdmin, initAdminShell } from './admin-auth.js';
import { formatCurrency } from '../language.js';
import { samplePackages } from '../sample-data.js';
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

async function loadPackages() {
  const snap = await getDocs(query(collection(db, 'tour_packages'), limit(100)));
  items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  const tbody = document.getElementById('packages-tbody');
  tbody.innerHTML = items.length
    ? items.map((p) => `
      <tr>
        <td><strong>${p.name_id}</strong><br><small>${p.name_en || ''}</small></td>
        <td>${p.category || '-'}</td>
        <td>${p.durationDays || 1} Hari</td>
        <td>${formatCurrency(p.price)}</td>
        <td><span class="badge ${p.published !== false ? 'badge-success' : 'badge-neutral'}">${p.published !== false ? 'Published' : 'Draft'}</span></td>
        <td style="display:flex;gap:6px;">
          <button type="button" class="btn btn-outline btn-sm edit-btn" data-id="${p.id}">Edit</button>
          <button type="button" class="btn btn-danger btn-sm del-btn" data-id="${p.id}">Hapus</button>
        </td>
      </tr>
    `).join('')
    : `<tr><td colspan="6">Belum ada paket wisata di Firestore.</td></tr>`;

  tbody.querySelectorAll('.edit-btn').forEach((b) => b.addEventListener('click', () => openForm(b.dataset.id)));
  tbody.querySelectorAll('.del-btn').forEach((b) => b.addEventListener('click', () => removePackage(b.dataset.id)));
}

function openForm(id = '') {
  const form = document.getElementById('pkg-form');
  form.reset();
  document.getElementById('pkg-id').value = id;
  if (id) {
    const p = items.find((i) => i.id === id);
    if (p) {
      document.getElementById('pkg-name-id').value = p.name_id || '';
      document.getElementById('pkg-name-en').value = p.name_en || '';
      document.getElementById('pkg-desc-id').value = p.description_id || '';
      document.getElementById('pkg-desc-en').value = p.description_en || '';
      document.getElementById('pkg-cat').value = p.category || 'cultural';
      document.getElementById('pkg-days').value = p.durationDays || 1;
      document.getElementById('pkg-price').value = p.price || 0;
      document.getElementById('pkg-image-url').value = p.image || '';
      document.getElementById('pkg-itinerary-id').value = (p.itinerary_id || []).join('\n');
      document.getElementById('pkg-included-id').value = (p.included_id || []).join('\n');
      document.getElementById('pkg-published').checked = p.published !== false;
    }
  } else {
    document.getElementById('pkg-published').checked = true;
  }
  document.getElementById('pkg-modal').classList.add('open');
}

async function removePackage(id) {
  if (!confirm('Hapus paket wisata ini?')) return;
  await deleteDoc(doc(db, 'tour_packages', id));
  showToast('Paket wisata dihapus.', 'success');
  await loadPackages();
}

async function init() {
  initAdminShell('packages', 'Tour Packages Management');
  if (!isFirebaseConfigured()) return;
  const user = await requireAdmin();
  if (!user) return;

  await loadPackages();

  document.getElementById('seed-pkg-btn')?.addEventListener('click', async () => {
    if (items.length && !confirm('Sudah ada paket di Firestore. Tetap tambahkan data awal?')) return;
    for (const p of samplePackages) {
      const { id, isSample, ...rest } = p;
      await addDoc(collection(db, 'tour_packages'), { ...rest, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
    }
    showToast('Data awal paket wisata berhasil diimpor. Silakan edit sesuai kebutuhan.', 'success');
    await loadPackages();
  });

  document.getElementById('add-pkg-btn').addEventListener('click', () => openForm());
  document.getElementById('close-pkg-modal').addEventListener('click', () => {
    document.getElementById('pkg-modal').classList.remove('open');
  });

  document.getElementById('pkg-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('pkg-id').value;
    let imageUrl = document.getElementById('pkg-image-url').value.trim();
    const file = document.getElementById('pkg-image-file').files[0];

    try {
      if (file) {
        const sRef = ref(storage, `packages/${Date.now()}_${file.name}`);
        await uploadBytes(sRef, file);
        imageUrl = await getDownloadURL(sRef);
      }

      const splitLines = (val) => val.split('\n').map((s) => s.trim()).filter(Boolean);
      const days = Number(document.getElementById('pkg-days').value || 1);

      const data = {
        name_id: document.getElementById('pkg-name-id').value.trim(),
        name_en: document.getElementById('pkg-name-en').value.trim(),
        description_id: document.getElementById('pkg-desc-id').value.trim(),
        description_en: document.getElementById('pkg-desc-en').value.trim(),
        category: document.getElementById('pkg-cat').value,
        durationDays: days,
        duration_id: `${days} Hari`,
        duration_en: `${days} Day(s)`,
        price: Number(document.getElementById('pkg-price').value || 0),
        image: imageUrl,
        itinerary_id: splitLines(document.getElementById('pkg-itinerary-id').value),
        included_id: splitLines(document.getElementById('pkg-included-id').value),
        published: document.getElementById('pkg-published').checked,
        updatedAt: serverTimestamp()
      };

      if (id) {
        await updateDoc(doc(db, 'tour_packages', id), data);
      } else {
        await addDoc(collection(db, 'tour_packages'), { ...data, createdAt: serverTimestamp() });
      }

      document.getElementById('pkg-modal').classList.remove('open');
      showToast('Paket wisata berhasil disimpan.', 'success');
      await loadPackages();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}

document.addEventListener('DOMContentLoaded', init);
