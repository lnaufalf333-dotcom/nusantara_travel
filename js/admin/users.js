/**
 * Admin User Management
 */

import { db, isFirebaseConfigured } from '../firebase-config.js';
import { requireAdmin, initAdminShell } from './admin-auth.js';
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

let allUsers = [];

async function loadUsers() {
  const snap = await getDocs(query(collection(db, 'users'), limit(100)));
  allUsers = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  renderUsers();
}

function renderUsers() {
  const search = (document.getElementById('user-search')?.value || '').toLowerCase();
  const filtered = allUsers.filter((u) =>
    !search ||
    (u.name || '').toLowerCase().includes(search) ||
    (u.email || '').toLowerCase().includes(search)
  );

  const tbody = document.getElementById('users-tbody');
  tbody.innerHTML = filtered.length
    ? filtered.map((u) => `
      <tr>
        <td><strong>${u.name || '-'}</strong></td>
        <td>${u.email || '-'}</td>
        <td>${u.phone || '-'}</td>
        <td><span class="badge badge-neutral">${u.role || 'user'}</span></td>
        <td><span class="badge ${u.status === 'blocked' ? 'badge-danger' : 'badge-success'}">${u.status || 'active'}</span></td>
        <td style="display:flex;gap:6px;">
          ${u.role !== 'admin' ? `
            <button type="button" class="btn btn-outline btn-sm toggle-block-btn" data-id="${u.id}" data-status="${u.status || 'active'}">
              ${u.status === 'blocked' ? 'Aktifkan' : 'Blokir'}
            </button>
          ` : '<small>Admin Utama</small>'}
        </td>
      </tr>
    `).join('')
    : `<tr><td colspan="6">Tidak ada data pengguna.</td></tr>`;

  tbody.querySelectorAll('.toggle-block-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const nextStatus = btn.dataset.status === 'blocked' ? 'active' : 'blocked';
      await updateDoc(doc(db, 'users', btn.dataset.id), {
        status: nextStatus,
        updatedAt: serverTimestamp()
      });
      showToast(`Status pengguna diubah menjadi ${nextStatus}.`, 'success');
      await loadUsers();
    });
  });
}

async function init() {
  initAdminShell('users', 'Customer / User Management');
  if (!isFirebaseConfigured()) return;
  const user = await requireAdmin();
  if (!user) return;

  await loadUsers();
  document.getElementById('user-search')?.addEventListener('input', renderUsers);
}

document.addEventListener('DOMContentLoaded', init);
