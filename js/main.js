/**
 * Main Shared Module:
 * - GitHub Pages relative path resolver
 * - Navbar & Footer rendering + active state
 * - Mobile Hamburger Menu
 * - Bilingual switcher wiring
 * - Firebase setup banner when unconfigured
 * - Toast notifications & Modals
 * - Live Settings & Website Content hydration from Firestore
 */

import { auth, db, isFirebaseConfigured } from './firebase-config.js';
import { getLang, setLang, applyTranslations, t } from './language.js';
import {
  DEFAULT_WHATSAPP_URL,
  DEFAULT_INSTAGRAM_URL,
  DEFAULT_ADDRESS,
  DEFAULT_WHATSAPP_DISPLAY,
  FALLBACK_IMAGE
} from './sample-data.js';
import { onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js';
import { doc, getDoc } from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js';

export function getBasePath() {
  const path = window.location.pathname;
  if (path.includes('/pages/') || path.includes('/admin/')) {
    return '../';
  }
  return './';
}

export function attachImgFallback(img) {
  img.addEventListener('error', () => {
    if (img.dataset.fallbackApplied) return;
    img.dataset.fallbackApplied = 'true';
    img.src = FALLBACK_IMAGE;
  });
}

export function showToast(message, type = 'success') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 4000);
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function fileToCompressedDataUrl(file, maxWidth = 600, quality = 0.8) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('File bukan gambar.'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('Gagal memproses gambar.'));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error('Gagal membaca file.'));
    reader.readAsDataURL(file);
  });
}

export function normalizePhone62(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return '62' + digits.slice(1);
  if (digits.startsWith('62')) return digits;
  return '62' + digits;
}

export function toGoogleMapsEmbedUrl(input) {
  const raw = String(input || '').trim();
  if (!raw) {
    return `https://maps.google.com/maps?q=${encodeURIComponent(DEFAULT_ADDRESS)}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
  }
  if (raw.includes('/maps/embed') || raw.includes('output=embed')) {
    return raw;
  }
  return `https://maps.google.com/maps?q=${encodeURIComponent(raw)}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
}

export function buildWhatsAppUrl(customMessage, targetPhone = '') {
  const normalized = normalizePhone62(targetPhone) || '6287830371966';
  const base = `https://wa.me/${normalized}`;
  if (!customMessage) return targetPhone ? base : DEFAULT_WHATSAPP_URL;
  return `${base}?text=${encodeURIComponent(customMessage)}`;
}

export function renderSetupBanner() {
  if (isFirebaseConfigured()) return;
  if (document.getElementById('firebase-setup-banner')) return;

  const base = getBasePath();
  const banner = document.createElement('div');
  banner.id = 'firebase-setup-banner';
  banner.className = 'setup-banner';
  banner.innerHTML = `
    <span data-i18n="setup_banner">${t('setup_banner')}</span>
    <a href="${base}README.md" target="_blank" rel="noopener" data-i18n="setup_guide_link">${t('setup_guide_link')}</a>
  `;
  document.body.prepend(banner);
}

export function initNavbarAndFooter() {
  const base = getBasePath();
  const currentFile = window.location.pathname.split('/').pop() || 'index.html';

  const navHost = document.getElementById('site-navbar');
  if (navHost) {
    const isActive = (file) => (currentFile === file ? 'active' : '');
    navHost.innerHTML = `
      <nav class="navbar">
        <div class="container navbar-inner">
          <a href="${base}index.html" class="brand-logo">
            <img src="${base}assets/logo/logo.svg" alt="Nusantara Sasak Travel and Rental Logo">
            <div class="brand-text">
              <span class="brand-name">NUSANTARA SASAK</span>
              <span class="brand-sub">Travel &amp; Rental</span>
            </div>
          </a>

          <div class="nav-links">
            <a href="${base}index.html" class="${isActive('index.html')}" data-i18n="nav_home">Beranda</a>
            <a href="${base}pages/about.html" class="${isActive('about.html')}" data-i18n="nav_about">Tentang Kami</a>
            <a href="${base}pages/services.html" class="${isActive('services.html')}" data-i18n="nav_services">Layanan</a>
            <a href="${base}pages/tour-packages.html" class="${isActive('tour-packages.html')}" data-i18n="nav_packages">Paket Wisata</a>
            <a href="${base}pages/rental.html" class="${isActive('rental.html')}" data-i18n="nav_rental">Rental</a>
            <a href="${base}pages/destinations.html" class="${isActive('destinations.html')}" data-i18n="nav_destinations">Destinasi</a>
            <a href="${base}pages/gallery.html" class="${isActive('gallery.html')}" data-i18n="nav_gallery">Galeri</a>
            <a href="${base}pages/contact.html" class="${isActive('contact.html')}" data-i18n="nav_contact">Kontak</a>
          </div>

          <div class="nav-actions">
            <div class="lang-switcher" role="group" aria-label="Language Switcher">
              <button type="button" class="lang-btn" data-lang="id">ID</button>
              <button type="button" class="lang-btn" data-lang="en">EN</button>
            </div>
            <a href="${base}pages/login.html" id="nav-auth-link" class="btn btn-outline btn-sm nav-auth-btn" data-i18n="nav_login">Masuk</a>
            <a href="${base}pages/booking.html" class="btn btn-accent btn-sm nav-book-btn" data-i18n="nav_book_now">Pesan Sekarang</a>
            <button type="button" id="hamburger-btn" class="hamburger-btn" aria-label="Toggle Menu">
              <i data-lucide="menu"></i>
            </button>
          </div>
        </div>
      </nav>
      <div id="mobile-menu" class="mobile-menu">
        <a href="${base}index.html" class="${isActive('index.html')}" data-i18n="nav_home">Beranda</a>
        <a href="${base}pages/about.html" class="${isActive('about.html')}" data-i18n="nav_about">Tentang Kami</a>
        <a href="${base}pages/services.html" class="${isActive('services.html')}" data-i18n="nav_services">Layanan</a>
        <a href="${base}pages/tour-packages.html" class="${isActive('tour-packages.html')}" data-i18n="nav_packages">Paket Wisata</a>
        <a href="${base}pages/rental.html" class="${isActive('rental.html')}" data-i18n="nav_rental">Rental</a>
        <a href="${base}pages/destinations.html" class="${isActive('destinations.html')}" data-i18n="nav_destinations">Destinasi</a>
        <a href="${base}pages/gallery.html" class="${isActive('gallery.html')}" data-i18n="nav_gallery">Galeri</a>
        <a href="${base}pages/testimonials.html" class="${isActive('testimonials.html')}" data-i18n="nav_testimonials">Testimoni</a>
        <a href="${base}pages/contact.html" class="${isActive('contact.html')}" data-i18n="nav_contact">Kontak</a>
        <div class="mobile-menu-actions">
          <a href="${base}pages/login.html" id="mobile-auth-link" class="btn btn-outline" data-i18n="nav_login">Masuk</a>
          <a href="${base}pages/booking.html" class="btn btn-accent" data-i18n="nav_book_now">Pesan Sekarang</a>
        </div>
      </div>
    `;

    const hamburger = document.getElementById('hamburger-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    hamburger?.addEventListener('click', () => {
      mobileMenu.classList.toggle('open');
    });
  }

  const footerHost = document.getElementById('site-footer');
  if (footerHost) {
    const hasInlineMap = Boolean(document.getElementById('company-map-iframe'));
    const globalMapSection = hasInlineMap
      ? ''
      : `
        <section class="section section-alt" style="padding:48px 0;">
          <div class="container">
            <div class="feature-card" style="padding:20px;">
              <h3 style="margin-bottom:12px;">Lokasi Kami / Our Location</h3>
              <div style="border-radius:12px;overflow:hidden;border:1px solid var(--color-border);">
                <iframe
                  id="company-map-iframe"
                  title="Lokasi Nusantara Sasak Travel and Rental"
                  src="${toGoogleMapsEmbedUrl('')}"
                  width="100%"
                  height="320"
                  style="border:0;display:block;"
                  loading="lazy"
                  referrerpolicy="no-referrer-when-downgrade"
                  allowfullscreen>
                </iframe>
              </div>
            </div>
          </div>
        </section>
      `;
    footerHost.innerHTML = `
      ${globalMapSection}
      <footer class="footer">
        <div class="container">
          <div class="footer-grid">
            <div>
              <div class="brand-logo" style="margin-bottom: 14px;">
                <img src="${base}assets/logo/logo.svg" alt="Nusantara Sasak Logo">
                <div class="brand-text">
                  <span class="brand-name" style="color:#FFFFFF;">NUSANTARA SASAK</span>
                  <span class="brand-sub">Travel &amp; Rental</span>
                </div>
              </div>
              <p id="footer-about-text" data-i18n="footer_about" style="font-size:0.9rem;max-width:340px;">${t('footer_about')}</p>
            </div>

            <div>
              <h4 data-i18n="footer_quick_links">${t('footer_quick_links')}</h4>
              <div class="footer-links">
                <a href="${base}pages/about.html" data-i18n="nav_about">${t('nav_about')}</a>
                <a href="${base}pages/destinations.html" data-i18n="nav_destinations">${t('nav_destinations')}</a>
                <a href="${base}pages/gallery.html" data-i18n="nav_gallery">${t('nav_gallery')}</a>
                <a href="${base}pages/testimonials.html" data-i18n="nav_testimonials">${t('nav_testimonials')}</a>
                <a href="${base}pages/contact.html" data-i18n="nav_contact">${t('nav_contact')}</a>
              </div>
            </div>

            <div>
              <h4 data-i18n="footer_services">${t('footer_services')}</h4>
              <div class="footer-links">
                <a href="${base}pages/tour-packages.html" data-i18n="nav_packages">${t('nav_packages')}</a>
                <a href="${base}pages/rental.html" data-i18n="nav_rental">${t('nav_rental')}</a>
                <a href="${base}pages/booking.html?tab=custom" data-i18n="srv_custom_title">${t('srv_custom_title')}</a>
                <a href="${base}pages/my-bookings.html" data-i18n="nav_my_bookings">${t('nav_my_bookings')}</a>
              </div>
            </div>

            <div>
              <h4 data-i18n="footer_contact">${t('footer_contact')}</h4>
              <div class="footer-links" style="font-size:0.9rem;">
                <span id="footer-address">${DEFAULT_ADDRESS}</span>
                <a id="footer-whatsapp" href="${DEFAULT_WHATSAPP_URL}" target="_blank" rel="noopener">WhatsApp: ${DEFAULT_WHATSAPP_DISPLAY}</a>
                <a id="footer-instagram" href="${DEFAULT_INSTAGRAM_URL}" target="_blank" rel="noopener">Instagram: @nuarsa_travel_rental</a>
                <span id="footer-email">Email: [Belum dikonfigurasi / Admin Settings]</span>
              </div>
            </div>
          </div>

          <div class="footer-bottom">
            <span>&copy; ${new Date().getFullYear()} NUSANTARA SASAK TRAVEL AND RENTAL. <span data-i18n="footer_rights">${t('footer_rights')}</span></span>
            <a href="${base}admin/index.html" style="opacity:0.75;" data-i18n="nav_admin">${t('nav_admin')}</a>
          </div>
        </div>
      </footer>

      <a href="${DEFAULT_WHATSAPP_URL}" target="_blank" rel="noopener" class="whatsapp-float" aria-label="Chat WhatsApp">
        <i data-lucide="message-circle"></i>
      </a>
    `;
  }

  // Bind language buttons
  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => setLang(btn.dataset.lang));
  });

  applyTranslations();
  refreshIcons();
  syncAuthNav(base);
  loadPublicSettings();
}

export function refreshIcons() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

function syncAuthNav(base) {
  if (!isFirebaseConfigured() || !auth) return;
  onAuthStateChanged(auth, async (user) => {
    const desktopLink = document.getElementById('nav-auth-link');
    const mobileLink = document.getElementById('mobile-auth-link');
    if (user) {
      let isAdmin = false;
      try {
        const token = await user.getIdTokenResult();
        if (token.claims?.admin === true) isAdmin = true;
        if (!isAdmin && db) {
          const uSnap = await getDoc(doc(db, 'users', user.uid));
          if (uSnap.exists() && uSnap.data().role === 'admin') isAdmin = true;
        }
      } catch (_) {}

      const targetHref = isAdmin ? `${base}admin/dashboard.html` : `${base}pages/my-bookings.html`;
      const targetKey = isAdmin ? 'nav_admin' : 'nav_account';

      if (desktopLink) {
        desktopLink.href = targetHref;
        desktopLink.setAttribute('data-i18n', targetKey);
        desktopLink.textContent = t(targetKey);
      }
      if (mobileLink) {
        mobileLink.href = targetHref;
        mobileLink.setAttribute('data-i18n', targetKey);
        mobileLink.textContent = t(targetKey);
      }
    } else {
      if (desktopLink) {
        desktopLink.href = `${base}pages/login.html`;
        desktopLink.setAttribute('data-i18n', 'nav_login');
        desktopLink.textContent = t('nav_login');
      }
      if (mobileLink) {
        mobileLink.href = `${base}pages/login.html`;
        mobileLink.setAttribute('data-i18n', 'nav_login');
        mobileLink.textContent = t('nav_login');
      }
    }
  });
}

export async function loadPublicSettings() {
  if (!isFirebaseConfigured() || !db) return null;
  try {
    const snap = await getDoc(doc(db, 'settings', 'company'));
    if (!snap.exists()) return null;
    const s = snap.data();
    const emailEl = document.getElementById('footer-email');
    const addrEl = document.getElementById('footer-address');
    const waEl = document.getElementById('footer-whatsapp');
    const igEl = document.getElementById('footer-instagram');

    if (emailEl && s.email) emailEl.textContent = `Email: ${s.email}`;
    if (addrEl && s.address) addrEl.textContent = s.address;
    if (waEl && s.whatsapp) {
      waEl.textContent = `WhatsApp: ${s.whatsapp}`;
      if (s.whatsappUrl) waEl.href = s.whatsappUrl;
    }
    if (igEl && s.instagramUrl) igEl.href = s.instagramUrl;
    if (s.logoUrl) {
      document.querySelectorAll('.brand-logo img').forEach((img) => {
        img.src = s.logoUrl;
      });
    }
    const mapFrame = document.getElementById('company-map-iframe');
    if (mapFrame) {
      mapFrame.src = toGoogleMapsEmbedUrl(s.mapUrl || s.address);
    }
    return s;
  } catch (err) {
    console.warn('Could not load public settings:', err.message);
    return null;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.documentElement.lang = getLang();
  renderSetupBanner();
  initNavbarAndFooter();
});
