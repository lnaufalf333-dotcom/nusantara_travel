/**
 * Tour Packages Catalog & Detail Logic
 */

import { db, isFirebaseConfigured } from './firebase-config.js';
import { getLang, pickLocalized, formatCurrency, t } from './language.js';
import { samplePackages, FALLBACK_IMAGE } from './sample-data.js';
import { refreshIcons } from './main.js';
import {
  collection,
  getDocs,
  getDoc,
  doc,
  query,
  where,
  limit
} from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js';

let allPackages = [];

export async function fetchPackages() {
  if (!isFirebaseConfigured() || !db) {
    return samplePackages;
  }
  try {
    const q = query(collection(db, 'tour_packages'), where('published', '==', true), limit(50));
    const snap = await getDocs(q);
    if (snap.empty) return samplePackages;
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (err) {
    console.warn('Packages load fallback:', err.message);
    return samplePackages;
  }
}

function renderCatalog() {
  const host = document.getElementById('packages-grid');
  if (!host) return;

  const search = (document.getElementById('pkg-search')?.value || '').toLowerCase();
  const category = document.getElementById('pkg-category')?.value || 'all';
  const duration = document.getElementById('pkg-duration')?.value || 'all';
  const sort = document.getElementById('pkg-sort')?.value || 'default';

  let filtered = allPackages.filter((pkg) => {
    const title = pickLocalized(pkg, 'name').toLowerCase();
    const desc = pickLocalized(pkg, 'description').toLowerCase();
    const matchSearch = !search || title.includes(search) || desc.includes(search);
    const matchCat = category === 'all' || pkg.category === category;
    const days = Number(pkg.durationDays || 1);
    const matchDur =
      duration === 'all' ||
      (duration === '1' && days === 1) ||
      (duration === '2-3' && days >= 2 && days <= 3) ||
      (duration === '4+' && days >= 4);
    return matchSearch && matchCat && matchDur;
  });

  if (sort === 'price_asc') {
    filtered.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
  } else if (sort === 'price_desc') {
    filtered.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
  }

  if (!filtered.length) {
    host.innerHTML = `<div class="state-box" style="grid-column:1 / -1;">${t('empty_data')}</div>`;
    return;
  }

  host.innerHTML = filtered.map((pkg) => `
    <article class="card">
      <div class="card-media">
        <img src="${pkg.image || FALLBACK_IMAGE}" alt="${pickLocalized(pkg, 'name')}" onerror="this.src='${FALLBACK_IMAGE}'">
        <span class="card-badge">${pickLocalized(pkg, 'duration') || (pkg.durationDays ? pkg.durationDays + ' Days' : '')}</span>
        ${pkg.isSample ? `<span class="card-badge card-badge-right">${t('sample_tag')}</span>` : ''}
      </div>
      <div class="card-body">
        <div class="card-meta">
          <span><i data-lucide="tag" style="width:14px;height:14px;"></i> ${pkg.category || 'Tour'}</span>
          ${pkg.minPax ? `<span><i data-lucide="users" style="width:14px;height:14px;"></i> Min ${pkg.minPax} pax</span>` : ''}
        </div>
        <h3 class="card-title">${pickLocalized(pkg, 'name')}</h3>
        <p class="card-desc">${pickLocalized(pkg, 'description')}</p>
        <div class="card-footer">
          <div class="price-tag">
            <span class="price-label">${getLang() === 'en' ? 'Price' : 'Harga'}</span>
            <span class="price-value">${formatCurrency(pkg.price)}</span>
          </div>
          <div style="display:flex;gap:8px;">
            <a href="./package-detail.html?id=${encodeURIComponent(pkg.id)}" class="btn btn-outline btn-sm">${t('btn_view_details')}</a>
            <a href="./booking.html?tab=tour&id=${encodeURIComponent(pkg.id)}" class="btn btn-accent btn-sm">${t('nav_book_now')}</a>
          </div>
        </div>
      </div>
    </article>
  `).join('');

  refreshIcons();
}

async function initCatalogPage() {
  if (!document.getElementById('packages-grid')) return;
  allPackages = await fetchPackages();
  renderCatalog();

  ['pkg-search', 'pkg-category', 'pkg-duration', 'pkg-sort'].forEach((id) => {
    document.getElementById(id)?.addEventListener('input', renderCatalog);
    document.getElementById(id)?.addEventListener('change', renderCatalog);
  });
  window.addEventListener('languageChanged', renderCatalog);
}

async function initDetailPage() {
  const host = document.getElementById('package-detail-container');
  if (!host) return;
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');

  let pkg = null;
  if (isFirebaseConfigured() && db && id) {
    try {
      const snap = await getDoc(doc(db, 'tour_packages', id));
      if (snap.exists()) pkg = { id: snap.id, ...snap.data() };
    } catch (err) {
      console.warn(err.message);
    }
  }
  if (!pkg) {
    pkg = samplePackages.find((p) => p.id === id) || samplePackages[0];
  }

  const draw = () => {
    const lang = getLang();
    const itinerary = lang === 'en' ? (pkg.itinerary_en || pkg.itinerary_id || []) : (pkg.itinerary_id || []);
    const included = lang === 'en' ? (pkg.included_en || pkg.included_id || []) : (pkg.included_id || []);
    const excluded = lang === 'en' ? (pkg.excluded_en || pkg.excluded_id || []) : (pkg.excluded_id || []);

    host.innerHTML = `
      <div style="margin-bottom:20px;">
        <a href="./tour-packages.html" class="btn btn-outline btn-sm">&larr; ${t('nav_packages')}</a>
      </div>
      <div class="booking-layout">
        <div>
          <div class="about-image" style="margin-bottom:24px;">
            <img src="${pkg.image || FALLBACK_IMAGE}" alt="${pickLocalized(pkg, 'name')}" onerror="this.src='${FALLBACK_IMAGE}'">
          </div>
          ${pkg.isSample ? `<span class="badge badge-warning" style="margin-bottom:10px;">${t('sample_tag')}</span>` : ''}
          <h1>${pickLocalized(pkg, 'name')}</h1>
          <p style="margin:14px 0 24px;color:var(--color-text-muted);">${pickLocalized(pkg, 'description')}</p>

          <div class="feature-card" style="margin-bottom:20px;">
            <h3>${lang === 'en' ? 'Itinerary' : 'Rencana Perjalanan (Itinerary)'}</h3>
            <ol style="margin-top:14px;display:grid;gap:10px;padding-left:18px;list-style:decimal;">
              ${itinerary.map((step) => `<li>${step}</li>`).join('')}
            </ol>
          </div>

          <div class="grid grid-2">
            <div class="feature-card">
              <h4 style="color:var(--color-success);">${lang === 'en' ? 'Included' : 'Termasuk'}</h4>
              <ul class="check-list" style="margin:12px 0 0;">
                ${included.map((i) => `<li><i data-lucide="check"></i><span>${i}</span></li>`).join('')}
              </ul>
            </div>
            <div class="feature-card">
              <h4 style="color:var(--color-danger);">${lang === 'en' ? 'Excluded' : 'Tidak Termasuk'}</h4>
              <ul class="check-list" style="margin:12px 0 0;">
                ${excluded.map((i) => `<li><i data-lucide="x" style="color:var(--color-danger);"></i><span>${i}</span></li>`).join('')}
              </ul>
            </div>
          </div>
        </div>

        <aside class="summary-card">
          <h3>${lang === 'en' ? 'Package Summary' : 'Ringkasan Paket'}</h3>
          <div class="summary-row">
            <span>${lang === 'en' ? 'Duration' : 'Durasi'}</span>
            <strong>${pickLocalized(pkg, 'duration') || (pkg.durationDays + ' Days')}</strong>
          </div>
          <div class="summary-row">
            <span>${lang === 'en' ? 'Category' : 'Kategori'}</span>
            <strong style="text-transform:capitalize;">${pkg.category || 'Tour'}</strong>
          </div>
          ${pkg.minPax ? `
            <div class="summary-row">
              <span>${lang === 'en' ? 'Min. Participants' : 'Min. Peserta'}</span>
              <strong>${pkg.minPax} Pax</strong>
            </div>` : ''}
          <div class="summary-total">
            <span>${lang === 'en' ? 'Estimated Price' : 'Harga Paket'}</span>
            <span>${formatCurrency(pkg.price)}</span>
          </div>
          <a href="./booking.html?tab=tour&id=${encodeURIComponent(pkg.id)}" class="btn btn-accent" style="width:100%;margin-top:20px;">
            ${t('nav_book_now')}
          </a>
        </aside>
      </div>
    `;
    refreshIcons();
  };

  draw();
  window.addEventListener('languageChanged', draw);
}

document.addEventListener('DOMContentLoaded', () => {
  initCatalogPage();
  initDetailPage();
});
