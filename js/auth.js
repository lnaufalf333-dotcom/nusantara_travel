/**
 * Authentication Module (Firebase Auth + Firestore User Profile)
 */

import { auth, db, isFirebaseConfigured } from './firebase-config.js';
import { getBasePath, showToast } from './main.js';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  updateProfile
} from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js';
import {
  doc,
  setDoc,
  getDoc,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js';

export function requireAuth(redirectUrl = null) {
  return new Promise((resolve) => {
    if (!isFirebaseConfigured() || !auth) {
      resolve(null);
      return;
    }
    const unsub = onAuthStateChanged(auth, async (user) => {
      unsub();
      if (!user) {
        const base = getBasePath();
        const target = redirectUrl || window.location.href;
        window.location.href = `${base}pages/login.html?redirect=${encodeURIComponent(target)}`;
        resolve(null);
        return;
      }
      // Check if user is blocked
      try {
        const userSnap = await getDoc(doc(db, 'users', user.uid));
        if (userSnap.exists() && userSnap.data().status === 'blocked') {
          await signOut(auth);
          showToast('Akun Anda diblokir oleh admin.', 'error');
          window.location.href = `${getBasePath()}pages/login.html`;
          resolve(null);
          return;
        }
      } catch (e) {
        console.warn('Profile check skipped:', e.message);
      }
      resolve(user);
    });
  });
}

export async function logoutUser() {
  try {
    if (auth) await signOut(auth);
  } catch (err) {
    console.error('Logout error:', err);
  } finally {
    window.location.href = `${getBasePath()}index.html`;
  }
}

function showAlert(id, msg, type = 'error') {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = msg;
  el.className = `auth-alert show ${type}`;
}

function friendlyAuthError(code) {
  const map = {
    'auth/email-already-in-use': 'Email sudah terdaftar. Silakan masuk.',
    'auth/invalid-email': 'Format email tidak valid.',
    'auth/weak-password': 'Kata sandi minimal 6 karakter.',
    'auth/user-not-found': 'Akun tidak ditemukan.',
    'auth/wrong-password': 'Kata sandi salah.',
    'auth/invalid-credential': 'Email atau kata sandi salah.',
    'auth/too-many-requests': 'Terlalu banyak percobaan. Coba lagi nanti.'
  };
  return map[code] || 'Autentikasi gagal. Periksa kembali data Anda.';
}

function initLoginPage() {
  const form = document.getElementById('login-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!isFirebaseConfigured() || !auth) {
      showAlert('auth-alert', 'Firebase belum dikonfigurasi di js/firebase-config.js.');
      return;
    }

    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;

    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const params = new URLSearchParams(window.location.search);
      const redirect = params.get('redirect');
      if (redirect) {
        window.location.href = redirect;
        return;
      }
      // If logged-in account is admin, route directly to Admin Dashboard
      let isAdmin = false;
      try {
        const token = await cred.user.getIdTokenResult();
        if (token.claims?.admin === true) isAdmin = true;
        if (!isAdmin && db) {
          const uSnap = await getDoc(doc(db, 'users', cred.user.uid));
          if (uSnap.exists() && uSnap.data().role === 'admin') isAdmin = true;
        }
      } catch (_) {}
      window.location.href = isAdmin ? '../admin/dashboard.html' : './my-bookings.html';
    } catch (err) {
      showAlert('auth-alert', friendlyAuthError(err.code));
      btn.disabled = false;
    }
  });

  document.getElementById('forgot-btn')?.addEventListener('click', async () => {
    if (!isFirebaseConfigured() || !auth) {
      showAlert('auth-alert', 'Firebase belum dikonfigurasi.');
      return;
    }
    const email = document.getElementById('login-email').value.trim();
    if (!email) {
      showAlert('auth-alert', 'Masukkan alamat email Anda terlebih dahulu untuk reset kata sandi.');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email);
      showAlert('auth-alert', 'Email reset kata sandi telah dikirim. Periksa kotak masuk Anda.', 'success');
    } catch (err) {
      showAlert('auth-alert', friendlyAuthError(err.code));
    }
  });
}

function initRegisterPage() {
  const form = document.getElementById('register-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!isFirebaseConfigured() || !auth || !db) {
      showAlert('auth-alert', 'Firebase belum dikonfigurasi di js/firebase-config.js.');
      return;
    }

    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const phone = document.getElementById('reg-phone').value.trim();
    const password = document.getElementById('reg-password').value;
    const confirm = document.getElementById('reg-confirm').value;

    if (password !== confirm) {
      showAlert('auth-alert', 'Konfirmasi kata sandi tidak cocok.');
      return;
    }
    if (password.length < 6) {
      showAlert('auth-alert', 'Kata sandi minimal 6 karakter.');
      return;
    }

    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;

    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: name });

      // Never allow role to be chosen from frontend; always force 'user'
      await setDoc(doc(db, 'users', cred.user.uid), {
        uid: cred.user.uid,
        name,
        email,
        phone,
        photoURL: '',
        role: 'user',
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      showToast('Pendaftaran berhasil!', 'success');
      window.location.href = './my-bookings.html';
    } catch (err) {
      showAlert('auth-alert', friendlyAuthError(err.code));
      btn.disabled = false;
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initLoginPage();
  initRegisterPage();
});
