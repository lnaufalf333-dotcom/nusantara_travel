/**
 * Admin Gallery Management
 */

import { db, storage, isFirebaseConfigured } from '../firebase-config.js';
import { requireAdmin, initAdminShell } from './admin-auth.js';
import { sampleGallery } from '../sample-data.js';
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

async function loadGallery() {
  const snap = await getDocs(query(collection(db, 'gallery'), limit(50)));
  items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  const grid = document.getElementById('admin-gallery-grid');
  if (!items.length) {
    grid.innerHTML = `<div class="state-box" style="grid-column:1 / -1;">Belum ada foto di galeri Firestore. Klik <strong>Impor Data Awal</strong> di atas untuk memuat foto awal lalu edit.</div>`;
    return;
  }
  grid.innerHTML = items.map((g) => `
      <article class="card">
        <div class="card-media" style="height:180px;">
          <img src="${g.image}" alt="${g.caption_id || 'Gallery'}">
          <span class="card-badge">${g.category || 'general'}</span>
        </div>
        <div class="card-body" style="padding:14px;">
          <p style="font-size:0.86rem;"><strong>ID:</strong> ${g.caption_id || '-'}</p>
          <p style="font-size:0.86rem;margin-bottom:10px;"><strong>EN:</strong> ${g.caption_en || '-'}</p>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn btn-outline btn-sm edit-gal-btn" data-id="${g.id}">Edit</button>
            <button type="button" class="btn btn-danger btn-sm del-gal-btn" data-id="${g.id}">Hapus</button>
          </div>
        </div>
      </article>
  `).join('');

  grid.querySelectorAll('.edit-gal-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const g = items.find((i) => i.id === btn.dataset.id);
      if (!g) return;
      document.getElementById('gal-id').value = g.id;
      document.getElementById('gal-cat').value = g.category || 'beach';
      document.getElementById('gal-url').value = g.image || '';
      document.getElementById('gal-cap-id').value = g.caption_id || '';
      document.getElementById('gal-cap-en').value = g.caption_en || '';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  grid.querySelectorAll('.del-gal-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!confirm('Hapus foto ini?')) return;
      await deleteDoc(doc(db, 'gallery', btn.dataset.id));
      showToast('Foto dihapus.', 'success');
      await loadGallery();
    });
  });
}

async function init() {
  initAdminShell('gallery', 'Gallery Management');
  if (!isFirebaseConfigured()) return;
  const user = await requireAdmin();
  if (!user) return;

  await loadGallery();

  document.getElementById('seed-gal-btn')?.addEventListener('click', async () => {
    if (items.length && !confirm('Sudah ada foto di Firestore. Tetap tambahkan data awal?')) return;
    for (const g of sampleGallery) {
      const { id, isSample, ...rest } = g;
      await addDoc(collection(db, 'gallery'), { ...rest, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
    }
    showToast('Data awal galeri berhasil diimpor.', 'success');
    await loadGallery();
  });

  document.getElementById('gal-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('gal-id').value;
    let imageUrl = document.getElementById('gal-url').value.trim();
    const file = document.getElementById('gal-file').files[0];

    try {
      if (file) {
        const sRef = ref(storage, `gallery/${Date.now()}_${file.name}`);
        await uploadBytes(sRef, file);
        imageUrl = await getDownloadURL(sRef);
      }
      if (!imageUrl) {
        showToast('Masukkan URL atau unggah gambar.', 'error');
        return;
      }

      const data = {
        category: document.getElementById('gal-cat').value,
        caption_id: document.getElementById('gal-cap-id').value.trim(),
        caption_en: document.getElementById('gal-cap-en').value.trim(),
        image: imageUrl,
        updatedAt: serverTimestamp()
      };

      if (id) {
        await updateDoc(doc(db, 'gallery', id), data);
      } else {
        await addDoc(collection(db, 'gallery'), { ...data, createdAt: serverTimestamp() });
      }

      e.target.reset();
      document.getElementById('gal-id').value = '';
      showToast('Foto berhasil disimpan ke galeri.', 'success');
      await loadGallery();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}

document.addEventListener('DOMContentLoaded', init);
