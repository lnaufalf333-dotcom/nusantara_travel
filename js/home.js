/**
 * Homepage Dynamic Data Loader
 * Loads website_content, destinations, tour_packages, vehicles, gallery, testimonials
 */

import { db, isFirebaseConfigured } from './firebase-config.js';
import { getLang, pickLocalized, formatCurrency, t } from './language.js';
import {
  sampleDestinations,
  samplePackages,
  sampleVehicles,
  sampleGallery,
  FALLBACK_IMAGE
} from './sample-data.js';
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

async function fetchOrFallback(colName, fallbackArr, maxItems = 6, filterPublished = false) {
  if (!isFirebaseConfigured() || !db) return fallbackArr.slice(0, maxItems);
  try {
    const colRef = collection(db, colName);
    const q = filterPublished
      ? query(colRef, where('published', '==', true), limit(maxItems))
      : query(colRef, limit(maxItems));
    const snap = await getDocs(q);
    if (snap.empty) return fallbackArr.slice(0, maxItems);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (err) {
    console.warn(`Failed loading ${colName}:`, err.message);
    return fallbackArr.slice(0, maxItems);
  }
}

async function loadWebsiteContent() {
  if (!isFirebaseConfigured() || !db) return;
  try {
    const snap = await getDoc(doc(db, 'website_content', 'homepage'));
    if (!snap.exists()) return;
    const data = snap.data();
    const heroHeadline = pickLocalized(data, 'heroHeadline');
    const heroDesc = pickLocalized(data, 'heroDesc');
    const aboutHeadline = pickLocalized(data, 'aboutHeadline');
    const aboutDesc = pickLocalized(data, 'aboutDesc');
    if (heroHeadline) document.getElementById('hero-headline').textContent = heroHeadline;
    if (heroDesc) document.getElementById('hero-subtext').textContent = heroDesc;
    if (aboutHeadline) document.getElementById('about-headline').textContent = aboutHeadline;
    if (aboutDesc) document.getElementById('about-subtext').textContent = aboutDesc;
    if (data.heroImage) document.getElementById('hero-image').src = data.heroImage;
  } catch (err) {
    console.warn('Could not load homepage content:', err.message);
  }
}

function renderDestinations(items) {
  const host = document.getElementById('home-destinations');
  if (!host) return;
  host.innerHTML = items.map((item) => `
    <article class="card">
      <div class="card-media">
        <img src="${item.image || FALLBACK_IMAGE}" alt="${pickLocalized(item, 'name')}" onerror="this.src='${FALLBACK_IMAGE}'">
        <span class="card-badge">${item.region || 'Lombok'}</span>
        ${item.isSample ? `<span class="card-badge card-badge-right">${t('sample_tag')}</span>` : ''}
      </div>
      <div class="card-body">
        <h3 class="card-title">${pickLocalized(item, 'name')}</h3>
        <p class="card-desc">${pickLocalized(item, 'description')}</p>
        <div class="card-footer">
          <a href="./pages/destination-detail.html?id=${encodeURIComponent(item.id)}" class="btn btn-outline btn-sm">${t('btn_view_details')}</a>
        </div>
      </div>
    </article>
  `).join('');
}

function renderPackages(items) {
  const host = document.getElementById('home-packages');
  if (!host) return;
  host.innerHTML = items.map((pkg) => `
    <article class="card">
      <div class="card-media">
        <img src="${pkg.image || FALLBACK_IMAGE}" alt="${pickLocalized(pkg, 'name')}" onerror="this.src='${FALLBACK_IMAGE}'">
        <span class="card-badge">${pickLocalized(pkg, 'duration') || (pkg.durationDays ? pkg.durationDays + ' Days' : '')}</span>
        ${pkg.isSample ? `<span class="card-badge card-badge-right">${t('sample_tag')}</span>` : ''}
      </div>
      <div class="card-body">
        <h3 class="card-title">${pickLocalized(pkg, 'name')}</h3>
        <p class="card-desc">${pickLocalized(pkg, 'description')}</p>
        <div class="card-footer">
          <div class="price-tag">
            <span class="price-label">${getLang() === 'en' ? 'Starting from' : 'Mulai dari'}</span>
            <span class="price-value">${formatCurrency(pkg.price)}</span>
          </div>
          <div style="display:flex;gap:8px;">
            <a href="./pages/package-detail.html?id=${encodeURIComponent(pkg.id)}" class="btn btn-outline btn-sm">${t('btn_view_details')}</a>
            <a href="./pages/booking.html?tab=tour&id=${encodeURIComponent(pkg.id)}" class="btn btn-accent btn-sm">${t('nav_book_now')}</a>
          </div>
        </div>
      </div>
    </article>
  `).join('');
}

function renderVehicles(items) {
  const host = document.getElementById('home-vehicles');
  if (!host) return;
  host.innerHTML = items.map((v) => {
    const availBadge = v.available !== false
      ? `<span class="badge badge-success">${t('available')}</span>`
      : `<span class="badge badge-danger">${t('unavailable')}</span>`;
    return `
      <article class="card">
        <div class="card-media" style="height:180px;">
          <img src="${v.image || FALLBACK_IMAGE}" alt="${v.name}" onerror="this.src='${FALLBACK_IMAGE}'">
          <span class="card-badge">${v.category === 'motorcycle' ? 'Motor' : 'Mobil / Car'}</span>
          ${v.isSample ? `<span class="card-badge card-badge-right">${t('sample_tag')}</span>` : ''}
        </div>
        <div class="card-body">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            ${availBadge}
            <span style="font-size:0.8rem;color:var(--color-text-muted);">${v.capacity ? v.capacity + ' Seats' : ''}</span>
          </div>
          <h3 class="card-title" style="font-size:1.1rem;">${v.name}</h3>
          <div class="card-footer" style="margin-top:auto;">
            <div class="price-tag">
              <span class="price-value">${formatCurrency(v.pricePerDay)}</span>
              <span class="price-label">${t('per_day')}</span>
            </div>
            <a href="./pages/vehicle-detail.html?id=${encodeURIComponent(v.id)}" class="btn btn-outline btn-sm">${t('btn_view_details')}</a>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

function renderGallery(items) {
  const host = document.getElementById('home-gallery');
  if (!host) return;
  host.innerHTML = items.map((g) => `
    <div class="card" style="overflow:hidden;">
      <div class="card-media" style="height:200px;">
        <img src="${g.image || FALLBACK_IMAGE}" alt="${pickLocalized(g, 'caption') || 'Lombok Gallery'}" onerror="this.src='${FALLBACK_IMAGE}'">
      </div>
    </div>
  `).join('');
}

async function renderTestimonials() {
  const host = document.getElementById('home-testimonials');
  if (!host) return;
  let items = [];
  if (isFirebaseConfigured() && db) {
    try {
      const q = query(collection(db, 'testimonials'), where('approved', '==', true), limit(3));
      const snap = await getDocs(q);
      items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    } catch (err) {
      console.warn('Testimonials load error:', err.message);
    }
  }
  if (!items.length) {
    host.innerHTML = `
      <div class="state-box" style="grid-column:1 / -1;">
        <p>${getLang() === 'en'
          ? 'Customer testimonials will appear here once submitted and approved by admin.'
          : 'Testimoni pelanggan akan ditampilkan di sini setelah dikirim dan disetujui oleh admin.'}</p>
      </div>
    `;
    return;
  }
  host.innerHTML = items.map((item) => `
    <article class="feature-card">
      <div style="color:var(--color-accent);margin-bottom:10px;">${'★'.repeat(item.rating || 5)}</div>
      <p style="font-style:italic;color:var(--color-text-muted);margin-bottom:14px;">"${item.message || ''}"</p>
      <strong>${item.customerName || 'Traveler'}</strong>
    </article>
  `).join('');
}

async function initHome() {
  await loadWebsiteContent();
  const [destinations, packages, vehicles, gallery] = await Promise.all([
    fetchOrFallback('destinations', sampleDestinations, 3),
    fetchOrFallback('tour_packages', samplePackages, 3, true),
    fetchOrFallback('vehicles', sampleVehicles, 4),
    fetchOrFallback('gallery', sampleGallery, 4)
  ]);

  const draw = () => {
    renderDestinations(destinations);
    renderPackages(packages);
    renderVehicles(vehicles);
    renderGallery(gallery);
    renderTestimonials();
    refreshIcons();
  };

  draw();
  window.addEventListener('languageChanged', draw);
}

document.addEventListener('DOMContentLoaded', initHome);
