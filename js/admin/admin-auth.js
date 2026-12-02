/**
 * Admin Authentication & Shared Admin Shell
 */

import { auth, db, isFirebaseConfigured } from '../firebase-config.js';
import { setLang, applyTranslations } from '../language.js';
import { showToast, refreshIcons } from '../main.js';
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js';
import { doc, getDoc } from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js';

export async function isUserAdmin(user) {
  if (!user) return false;
  try {
    const token = await user.getIdTokenResult();
    if (token.claims && token.claims.admin === true) return true;
  } catch (e) {
    console.warn('Token claim check failed:', e.message);
  }
  try {
    const snap = await getDoc(doc(db, 'users', user.uid));
    return snap.exists() && snap.data().role === 'admin';
  } catch (e) {
    return false;
  }
}

export function requireAdmin() {
  return new Promise((resolve) => {
    if (!isFirebaseConfigured() || !auth) {
      showToast('Firebase belum dikonfigurasi. Buka js/firebase-config.js.', 'warning');
      resolve(null);
      return;
    }
    const unsub = onAuthStateChanged(auth, async (user) => {
      unsub();
      if (!user) {
        window.location.href = './index.html';
        resolve(null);
        return;
      }
      const ok = await isUserAdmin(user);
      if (!ok) {
        await signOut(auth);
        alert('Akses ditolak. Akun ini bukan administrator.');
        window.location.href = './index.html';
        resolve(null);
        return;
      }
      resolve(user);
    });
  });
}

export function initAdminShell(activeKey, pageTitle) {
  const sidebarHost = document.getElementById('admin-sidebar-host');
  const topbarHost = document.getElementById('admin-topbar-host');

  const navItems = [
    { key: 'dashboard', href: './dashboard.html', icon: 'layout-dashboard', label: 'Overview' },
    { key: 'bookings', href: './bookings.html', icon: 'calendar-check', label: 'Bookings' },
    { key: 'packages', href: './packages.html', icon: 'map', label: 'Tour Packages' },
    { key: 'vehicles', href: './vehicles.html', icon: 'car', label: 'Vehicles' },
    { key: 'destinations', href: './destinations.html', icon: 'compass', label: 'Destinations' },
    { key: 'custom-trips', href: './custom-trips.html', icon: 'sliders', label: 'Custom Trips' },
    { key: 'users', href: './users.html', icon: 'users', label: 'Customers / Users' },
    { key: 'payments', href: './payments.html', icon: 'credit-card', label: 'Payments' },
    { key: 'gallery', href: './gallery.html', icon: 'image', label: 'Gallery' },
    { key: 'testimonials', href: './testimonials.html', icon: 'message-square', label: 'Testimonials' },
    { key: 'content', href: './content.html', icon: 'file-text', label: 'Website Content' },
    { key: 'notifications', href: './notifications.html', icon: 'bell', label: 'Notifications' },
    { key: 'settings', href: './settings.html', icon: 'settings', label: 'Settings' }
  ];

  if (sidebarHost) {
    sidebarHost.innerHTML = `
      <aside id="admin-sidebar" class="admin-sidebar">
        <div class="admin-brand">
          <img src="../assets/logo/logo.svg" alt="Logo" style="width:36px;height:36px;">
          <span>Admin Panel</span>
        </div>
        <nav class="admin-nav">
          ${navItems.map((item) => `
            <a href="${item.href}" class="${item.key === activeKey ? 'active' : ''}">
              <i data-lucide="${item.icon}"></i>
              <span>${item.label}</span>
            </a>
          `).join('')}
          <button type="button" id="admin-logout-btn" style="margin-top:auto;color:#FCA5A5;">
            <i data-lucide="log-out"></i>
            <span>Logout</span>
          </button>
        </nav>
      </aside>
    `;
  }

  if (topbarHost) {
    topbarHost.innerHTML = `
      <header class="admin-topbar">
        <div style="display:flex;align-items:center;gap:12px;">
          <button type="button" id="admin-menu-toggle" class="admin-menu-toggle"><i data-lucide="menu"></i></button>
          <h2 style="font-size:1.2rem;">${pageTitle}</h2>
        </div>
        <div style="display:flex;align-items:center;gap:12px;">
          <div class="lang-switcher">
            <button type="button" class="lang-btn" data-lang="id">ID</button>
            <button type="button" class="lang-btn" data-lang="en">EN</button>
          </div>
          <a href="../index.html" target="_blank" class="btn btn-outline btn-sm">Lihat Website</a>
        </div>
      </header>
    `;
  }

  document.getElementById('admin-menu-toggle')?.addEventListener('click', () => {
    document.getElementById('admin-sidebar')?.classList.toggle('open');
  });

  document.getElementById('admin-logout-btn')?.addEventListener('click', async () => {
    try {
      if (auth) await signOut(auth);
    } catch (err) {
      console.error('Admin logout error:', err);
    } finally {
      window.location.href = './index.html';
    }
  });

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => setLang(btn.dataset.lang));
  });

  applyTranslations();
  refreshIcons();

  if (isFirebaseConfigured() && db) {
    getDoc(doc(db, 'settings', 'company')).then((snap) => {
      if (snap.exists() && snap.data().logoUrl) {
        const logoImg = document.querySelector('.admin-brand img');
        if (logoImg) logoImg.src = snap.data().logoUrl;
      }
    }).catch(() => {});
  }
}

function initAdminLogin() {
  const form = document.getElementById('admin-login-form');
  if (!form) return;

  if (isFirebaseConfigured() && auth) {
    onAuthStateChanged(auth, async (user) => {
      if (user && (await isUserAdmin(user))) {
        window.location.href = './dashboard.html';
      }
    });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const alertEl = document.getElementById('admin-auth-alert');
    if (!isFirebaseConfigured() || !auth) {
      alertEl.textContent = 'Firebase belum dikonfigurasi di js/firebase-config.js.';
      alertEl.className = 'auth-alert show error';
      return;
    }
    const email = document.getElementById('admin-email').value.trim();
    const password = document.getElementById('admin-password').value;

    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const ok = await isUserAdmin(cred.user);
      if (!ok) {
        await signOut(auth);
        alertEl.textContent = 'Akun ini tidak memiliki hak akses Admin.';
        alertEl.className = 'auth-alert show error';
        return;
      }
      window.location.href = './dashboard.html';
    } catch (err) {
      alertEl.textContent = err.message;
      alertEl.className = 'auth-alert show error';
    }
  });
}

document.addEventListener('DOMContentLoaded', initAdminLogin);
