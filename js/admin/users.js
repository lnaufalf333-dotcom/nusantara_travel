/**
 * Admin User Management
 */

import { auth, db, isFirebaseConfigured } from '../firebase-config.js';
import { requireAdmin, initAdminShell } from './admin-auth.js';
import { showToast, escapeHtml } from '../main.js';
import { sendPasswordResetEmail } from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js';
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
  const tbody = document.getElementById('users-tbody');
  try {
    const snap = await getDocs(query(collection(db, 'users'), limit(100)));
    allUsers = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .filter((u) => u.email || u.name);
    renderUsers();
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="6">Gagal memuat pengguna: ${escapeHtml(err.message)}</td></tr>`;
  }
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
        <td><strong>${escapeHtml(u.name || 'Tanpa Nama')}</strong></td>
        <td>${escapeHtml(u.email || '-')}</td>
        <td>${escapeHtml(u.phone || '-')}</td>
        <td><span class="badge badge-neutral">${escapeHtml(u.role || 'user')}</span></td>
        <td><span class="badge ${u.status === 'blocked' ? 'badge-danger' : 'badge-success'}">${escapeHtml(u.status || 'active')}</span></td>
        <td style="display:flex;flex-wrap:wrap;gap:6px;">
          <button type="button" class="btn btn-primary btn-sm edit-user-btn" data-id="${u.id}">Edit</button>
          ${u.email ? `<button type="button" class="btn btn-outline btn-sm reset-pw-btn" data-email="${escapeHtml(u.email)}">Reset PW</button>` : ''}
          ${u.role !== 'admin' ? `
            <button type="button" class="btn btn-outline btn-sm toggle-block-btn" data-id="${u.id}" data-status="${escapeHtml(u.status || 'active')}">
              ${u.status === 'blocked' ? 'Aktifkan' : 'Blokir'}
            </button>
          ` : '<small>Admin Utama</small>'}
        </td>
      </tr>
    `).join('')
    : `<tr><td colspan="6">Tidak ada data pengguna.</td></tr>`;

  tbody.querySelectorAll('.edit-user-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const u = allUsers.find((item) => item.id === btn.dataset.id);
      if (!u) return;
      document.getElementById('edit-user-id').value = u.id;
      document.getElementById('edit-user-name').value = u.name || '';
      document.getElementById('edit-user-phone').value = u.phone || '';
      document.getElementById('edit-user-role').value = u.role || 'user';
      document.getElementById('edit-user-status').value = u.status || 'active';
      document.getElementById('user-modal').classList.add('open');
    });
  });

  tbody.querySelectorAll('.reset-pw-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const email = btn.dataset.email;
      if (!confirm(`Kirim link reset password ke ${email}?`)) return;
      try {
        await sendPasswordResetEmail(auth, email);
        showToast(`Link reset password dikirim ke ${email}.`, 'success');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });

  tbody.querySelectorAll('.toggle-block-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        const nextStatus = btn.dataset.status === 'blocked' ? 'active' : 'blocked';
        await updateDoc(doc(db, 'users', btn.dataset.id), {
          status: nextStatus,
          updatedAt: serverTimestamp()
        });
        showToast(`Status pengguna diubah menjadi ${nextStatus}.`, 'success');
        await loadUsers();
      } catch (err) {
        showToast(err.message, 'error');
      }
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
  document.getElementById('close-user-modal')?.addEventListener('click', () => {
    document.getElementById('user-modal').classList.remove('open');
  });

  document.getElementById('edit-user-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('edit-user-id').value;
    try {
      await updateDoc(doc(db, 'users', id), {
        name: document.getElementById('edit-user-name').value.trim(),
        phone: document.getElementById('edit-user-phone').value.trim(),
        role: document.getElementById('edit-user-role').value,
        status: document.getElementById('edit-user-status').value,
        updatedAt: serverTimestamp()
      });
      document.getElementById('user-modal').classList.remove('open');
      showToast('Data pengguna berhasil diperbarui.', 'success');
      await loadUsers();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}

document.addEventListener('DOMContentLoaded', init);
