/**
 * Vehicle Rental Catalog & Detail Logic
 */

import { db, isFirebaseConfigured } from './firebase-config.js';
import { getLang, pickLocalized, formatCurrency, t } from './language.js';
import { sampleVehicles, FALLBACK_IMAGE } from './sample-data.js';
import { refreshIcons } from './main.js';
import {
  collection,
  getDocs,
  getDoc,
  doc,
  query,
  limit
} from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js';

let allVehicles = [];

export async function fetchVehicles() {
  if (!isFirebaseConfigured() || !db) return sampleVehicles;
  try {
    const snap = await getDocs(query(collection(db, 'vehicles'), limit(50)));
    if (snap.empty) return sampleVehicles;
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (err) {
    console.warn('Vehicles load fallback:', err.message);
    return sampleVehicles;
  }
}

function formatMethods(methods = []) {
  const labels = [];
  if (methods.includes('with_driver')) labels.push(t('with_driver'));
  if (methods.includes('self_drive')) labels.push(t('self_drive'));
  return labels.join(' · ') || t('with_driver');
}

function renderCatalog() {
  const host = document.getElementById('rental-grid');
  if (!host) return;

  const category = document.getElementById('rental-category')?.value || 'all';
  const method = document.getElementById('rental-method')?.value || 'all';
  const avail = document.getElementById('rental-avail')?.value || 'all';
  const search = (document.getElementById('rental-search')?.value || '').toLowerCase();

  const filtered = allVehicles.filter((v) => {
    const matchSearch = !search || (v.name || '').toLowerCase().includes(search);
    const matchCat = category === 'all' || v.category === category;
    const matchMethod = method === 'all' || (v.rentalMethods || []).includes(method);
    const isAvail = v.available !== false;
    const matchAvail = avail === 'all' || (avail === 'available' ? isAvail : !isAvail);
    return matchSearch && matchCat && matchMethod && matchAvail;
  });

  if (!filtered.length) {
    host.innerHTML = `<div class="state-box" style="grid-column:1 / -1;">${t('empty_data')}</div>`;
    return;
  }

  host.innerHTML = filtered.map((v) => {
    const isAvail = v.available !== false;
    return `
      <article class="card">
        <div class="card-media">
          <img src="${v.image || FALLBACK_IMAGE}" alt="${v.name}" onerror="this.src='${FALLBACK_IMAGE}'">
          <span class="card-badge">${v.category === 'motorcycle' ? 'Motor' : 'Mobil / Car'}</span>
          ${v.isSample ? `<span class="card-badge card-badge-right">${t('sample_tag')}</span>` : ''}
        </div>
        <div class="card-body">
          <div class="card-meta">
            <span class="badge ${isAvail ? 'badge-success' : 'badge-danger'}">${isAvail ? t('available') : t('unavailable')}</span>
            ${v.capacity ? `<span><i data-lucide="users" style="width:14px;height:14px;"></i> ${v.capacity}</span>` : ''}
            ${v.transmission ? `<span>${v.transmission}</span>` : ''}
          </div>
          <h3 class="card-title">${v.name}</h3>
          <p class="card-desc">${pickLocalized(v, 'description')}</p>
          <p style="font-size:0.8rem;color:var(--color-text-muted);margin-bottom:12px;">${formatMethods(v.rentalMethods)}</p>
          <div class="card-footer">
            <div class="price-tag">
              <span class="price-value">${formatCurrency(v.pricePerDay)}</span>
              <span class="price-label">${t('per_day')}</span>
            </div>
            <div style="display:flex;gap:8px;">
              <a href="./vehicle-detail.html?id=${encodeURIComponent(v.id)}" class="btn btn-outline btn-sm">${t('btn_view_details')}</a>
              ${isAvail ? `<a href="./booking.html?tab=rental&id=${encodeURIComponent(v.id)}" class="btn btn-accent btn-sm">${t('nav_book_now')}</a>` : ''}
            </div>
          </div>
        </div>
      </article>
    `;
  }).join('');

  refreshIcons();
}

async function initCatalogPage() {
  if (!document.getElementById('rental-grid')) return;
  const params = new URLSearchParams(window.location.search);
  const initialCat = params.get('category');
  if (initialCat && document.getElementById('rental-category')) {
    document.getElementById('rental-category').value = initialCat;
  }

  allVehicles = await fetchVehicles();
  renderCatalog();

  ['rental-search', 'rental-category', 'rental-method', 'rental-avail'].forEach((id) => {
    document.getElementById(id)?.addEventListener('input', renderCatalog);
    document.getElementById(id)?.addEventListener('change', renderCatalog);
  });
  window.addEventListener('languageChanged', renderCatalog);
}

async function initDetailPage() {
  const host = document.getElementById('vehicle-detail-container');
  if (!host) return;
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');

  let v = null;
  if (isFirebaseConfigured() && db && id) {
    try {
      const snap = await getDoc(doc(db, 'vehicles', id));
      if (snap.exists()) v = { id: snap.id, ...snap.data() };
    } catch (err) {
      console.warn(err.message);
    }
  }
  if (!v) v = sampleVehicles.find((item) => item.id === id) || sampleVehicles[0];

  const draw = () => {
    const lang = getLang();
    const isAvail = v.available !== false;
    host.innerHTML = `
      <div style="margin-bottom:20px;">
        <a href="./rental.html" class="btn btn-outline btn-sm">&larr; ${t('nav_rental')}</a>
      </div>
      <div class="booking-layout">
        <div>
          <div class="about-image" style="margin-bottom:24px;">
            <img src="${v.image || FALLBACK_IMAGE}" alt="${v.name}" onerror="this.src='${FALLBACK_IMAGE}'">
          </div>
          ${v.isSample ? `<span class="badge badge-warning" style="margin-bottom:10px;">${t('sample_tag')}</span>` : ''}
          <h1>${v.name}</h1>
          <p style="margin:14px 0 24px;color:var(--color-text-muted);">${pickLocalized(v, 'description')}</p>
        </div>

        <aside class="summary-card">
          <h3>${lang === 'en' ? 'Vehicle Specifications' : 'Spesifikasi Kendaraan'}</h3>
          <div class="summary-row">
            <span>${lang === 'en' ? 'Status' : 'Status'}</span>
            <span class="badge ${isAvail ? 'badge-success' : 'badge-danger'}">${isAvail ? t('available') : t('unavailable')}</span>
          </div>
          <div class="summary-row">
            <span>${lang === 'en' ? 'Category' : 'Kategori'}</span>
            <strong>${v.category === 'motorcycle' ? 'Motorcycle' : 'Car'}</strong>
          </div>
          <div class="summary-row">
            <span>${lang === 'en' ? 'Capacity' : 'Kapasitas'}</span>
            <strong>${v.capacity || '-'} ${lang === 'en' ? 'Persons' : 'Orang'}</strong>
          </div>
          <div class="summary-row">
            <span>${lang === 'en' ? 'Transmission' : 'Transmisi'}</span>
            <strong>${v.transmission || '-'}</strong>
          </div>
          <div class="summary-row">
            <span>${lang === 'en' ? 'Rental Options' : 'Metode Rental'}</span>
            <strong>${formatMethods(v.rentalMethods)}</strong>
          </div>
          <div class="summary-total">
            <span>${lang === 'en' ? 'Daily Rate' : 'Harga Sewa'}</span>
            <span>${formatCurrency(v.pricePerDay)} ${t('per_day')}</span>
          </div>
          ${isAvail
            ? `<a href="./booking.html?tab=rental&id=${encodeURIComponent(v.id)}" class="btn btn-accent" style="width:100%;margin-top:20px;">${t('nav_book_now')}</a>`
            : `<button class="btn btn-outline" disabled style="width:100%;margin-top:20px;">${t('unavailable')}</button>`}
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
