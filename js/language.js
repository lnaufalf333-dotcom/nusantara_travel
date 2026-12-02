/**
 * Bilingual System (Bahasa Indonesia & English)
 * Persisted in localStorage under 'nst_lang'
 */

const LANG_KEY = 'nst_lang';

export const translations = {
  id: {
    // Navigation
    nav_home: 'Beranda',
    nav_about: 'Tentang Kami',
    nav_services: 'Layanan',
    nav_packages: 'Paket Wisata',
    nav_rental: 'Rental',
    nav_destinations: 'Destinasi',
    nav_gallery: 'Galeri',
    nav_testimonials: 'Testimoni',
    nav_contact: 'Kontak',
    nav_login: 'Masuk',
    nav_account: 'Akun Saya',
    nav_book_now: 'Pesan Sekarang',
    nav_my_bookings: 'Pesanan Saya',
    nav_admin: 'Panel Admin',
    nav_logout: 'Keluar',

    // Setup Banner
    setup_banner: 'Mode Pratinjau: Firebase belum dikonfigurasi. Fitur login, booking, dan admin memerlukan konfigurasi di js/firebase-config.js.',
    setup_guide_link: 'Lihat Panduan Setup',

    // Hero
    hero_badge: 'Lombok, Nusa Tenggara Barat',
    hero_title: 'Jelajahi Keindahan Lombok Bersama Nusantara Sasak',
    hero_desc: 'Layanan perjalanan wisata terpercaya dan rental kendaraan pilihan di Kuta Mandalika, Lombok. Nikmati pengalaman liburan yang nyaman, aman, dan berkesan.',
    hero_cta_explore: 'Jelajahi Lombok',
    hero_cta_book: 'Pesan Perjalanan Anda',

    // About
    about_badge: 'Tentang Kami',
    about_title: 'Partner Perjalanan Lokal Anda di Pulau Lombok',
    about_desc: 'Nusantara Sasak Travel and Rental hadir di Kuta Mandalika untuk memberikan layanan wisata, paket tur, dan penyewaan mobil serta motor dengan pelayanan ramah dan transparan.',
    about_point_1: 'Berbasis lokal di Kuta Mandalika, Lombok Tengah',
    about_point_2: 'Pilihan paket tur & rental kendaraan fleksibel',
    about_point_3: 'Penjemputan bandara, hotel, atau lokasi pilihan Anda',
    about_cta: 'Pelajari Lebih Lanjut',

    // Services
    services_badge: 'Layanan Kami',
    services_title: 'Solusi Lengkap Perjalanan Anda',
    services_desc: 'Pilih layanan yang sesuai dengan rencana liburan Anda di Lombok.',
    srv_car_title: 'Rental Mobil',
    srv_car_desc: 'Pilihan mobil nyaman dengan opsi lepas kunci atau dengan sopir berpengalaman.',
    srv_motor_title: 'Rental Motor',
    srv_motor_desc: 'Motor terawat untuk menjelajahi pantai dan perbukitan Lombok dengan bebas.',
    srv_tour_title: 'Paket Wisata',
    srv_tour_desc: 'Paket tur terencana ke destinasi populer seperti Mandalika, Rinjani, Gili, dan Pink Beach.',
    srv_custom_title: 'Custom Trip',
    srv_custom_desc: 'Rancang sendiri rute, durasi, dan destinasi impian Anda bersama tim kami.',

    // Destinations
    dest_badge: 'Destinasi Populer',
    dest_title: 'Pesona Alam & Budaya Lombok',
    dest_desc: 'Temukan keajaiban pantai eksotis, pegunungan megah, dan tradisi Sasak yang autentik.',
    btn_view_details: 'Lihat Detail',
    btn_view_all: 'Lihat Semua',

    // Packages & Rental
    pkg_badge: 'Paket Wisata Unggulan',
    pkg_title: 'Pilihan Paket Perjalanan',
    pkg_desc: 'Harga dan ketersediaan dikonfirmasi oleh tim kami. Data contoh ditandai sebelum dikonfigurasi admin.',
    rental_badge: 'Rental Kendaraan',
    rental_title: 'Armada Mobil & Motor',
    rental_desc: 'Tersedia layanan dengan sopir maupun lepas kunci sesuai ketentuan.',
    per_day: '/ hari',
    available: 'Tersedia',
    unavailable: 'Tidak Tersedia',
    with_driver: 'Dengan Sopir',
    self_drive: 'Lepas Kunci',

    // Why Choose Us
    why_badge: 'Keunggulan Kami',
    why_title: 'Mengapa Memilih Nusantara Sasak',
    why_1_title: 'Pengalaman Wisata Lokal',
    why_1_desc: 'Memahami rute terbaik, budaya Sasak, dan waktu kunjungan ideal di Lombok.',
    why_2_title: 'Pelayanan Profesional',
    why_2_desc: 'Tim yang responsif, ramah, dan siap membantu kebutuhan perjalanan Anda.',
    why_3_title: 'Opsi Perjalanan Fleksibel',
    why_3_desc: 'Tersedia paket siap pakai, sewa kendaraan, hingga rencana perjalanan khusus.',
    why_4_title: 'Dukungan Pelanggan Ramah',
    why_4_desc: 'Komunikasi mudah melalui WhatsApp sebelum dan selama perjalanan Anda.',
    why_5_title: 'Harga Jelas & Transparan',
    why_5_desc: 'Rincian biaya disampaikan dengan jelas tanpa biaya tersembunyi.',

    // Gallery & Testimonials & Contact
    gal_badge: 'Galeri Perjalanan',
    gal_title: 'Momen Indah di Lombok',
    testi_badge: 'Testimoni',
    testi_title: 'Cerita dari Pelanggan Kami',
    contact_badge: 'Hubungi Kami',
    contact_title: 'Siap Merencanakan Perjalanan Anda?',
    contact_desc: 'Hubungi tim kami di Kuta Mandalika melalui WhatsApp atau formulir kontak.',
    btn_whatsapp: 'Chat WhatsApp',

    // Footer
    footer_about: 'Layanan wisata dan rental kendaraan di Kuta Mandalika, Lombok Tengah, Nusa Tenggara Barat.',
    footer_quick_links: 'Tautan Cepat',
    footer_services: 'Layanan',
    footer_contact: 'Informasi Kontak',
    footer_rights: 'Hak cipta dilindungi.',

    // Auth
    login_title: 'Masuk ke Akun Anda',
    login_subtitle: 'Kelola pesanan dan pembayaran perjalanan Anda.',
    register_title: 'Daftar Akun Baru',
    register_subtitle: 'Buat akun untuk memesan paket wisata atau rental kendaraan.',
    email_label: 'Alamat Email',
    password_label: 'Kata Sandi',
    name_label: 'Nama Lengkap',
    phone_label: 'Nomor WhatsApp / Telepon',
    btn_login: 'Masuk',
    btn_register: 'Daftar Sekarang',
    forgot_password: 'Lupa kata sandi?',
    no_account: 'Belum punya akun?',
    have_account: 'Sudah punya akun?',

    // Booking & Payment
    booking_title: 'Formulir Pemesanan',
    tab_tour: 'Pesan Paket Wisata',
    tab_rental: 'Pesan Rental Kendaraan',
    tab_custom: 'Permintaan Custom Trip',
    pickup_airport: 'Penjemputan Bandara (Lombok International Airport)',
    pickup_hotel: 'Hotel / Penginapan',
    pickup_custom: 'Lokasi Pilihan Sendiri',
    btn_submit_booking: 'Kirim Pesanan',
    payment_title: 'Pembayaran Manual',
    upload_proof: 'Unggah Bukti Transfer',
    btn_submit_proof: 'Kirim Bukti Pembayaran',

    // Common States
    loading: 'Memuat data...',
    empty_data: 'Belum ada data tersedia.',
    error_generic: 'Terjadi kesalahan. Silakan coba lagi.',
    sample_tag: 'Contoh / Sample',
    all: 'Semua',
    search_placeholder: 'Cari...',
  },

  en: {
    // Navigation
    nav_home: 'Home',
    nav_about: 'About Us',
    nav_services: 'Services',
    nav_packages: 'Tour Packages',
    nav_rental: 'Rental',
    nav_destinations: 'Destinations',
    nav_gallery: 'Gallery',
    nav_testimonials: 'Testimonials',
    nav_contact: 'Contact',
    nav_login: 'Login',
    nav_account: 'My Account',
    nav_book_now: 'Book Now',
    nav_my_bookings: 'My Bookings',
    nav_admin: 'Admin Panel',
    nav_logout: 'Logout',

    // Setup Banner
    setup_banner: 'Preview Mode: Firebase is not configured yet. Login, booking, and admin features require setup in js/firebase-config.js.',
    setup_guide_link: 'View Setup Guide',

    // Hero
    hero_badge: 'Lombok, West Nusa Tenggara',
    hero_title: 'Discover the Beauty of Lombok with Nusantara Sasak',
    hero_desc: 'Trusted travel services and curated vehicle rentals in Kuta Mandalika, Lombok. Enjoy a comfortable, safe, and memorable island journey.',
    hero_cta_explore: 'Explore Lombok',
    hero_cta_book: 'Book Your Trip',

    // About
    about_badge: 'About Us',
    about_title: 'Your Local Travel Partner in Lombok Island',
    about_desc: 'Nusantara Sasak Travel and Rental is based in Kuta Mandalika, providing tour packages, car rentals, and motorcycle rentals with friendly and transparent service.',
    about_point_1: 'Locally based in Kuta Mandalika, Central Lombok',
    about_point_2: 'Flexible tour packages & vehicle rental options',
    about_point_3: 'Airport, hotel, or custom location pickup available',
    about_cta: 'Learn More',

    // Services
    services_badge: 'Our Services',
    services_title: 'Complete Solutions for Your Journey',
    services_desc: 'Choose the service that best matches your Lombok travel plans.',
    srv_car_title: 'Car Rental',
    srv_car_desc: 'Comfortable vehicles available with an experienced driver or self-drive option.',
    srv_motor_title: 'Motorcycle Rental',
    srv_motor_desc: 'Well-maintained motorcycles to explore Lombok beaches and hills freely.',
    srv_tour_title: 'Tour Packages',
    srv_tour_desc: 'Curated trips to Mandalika, Mount Rinjani, Gili Islands, and Pink Beach.',
    srv_custom_title: 'Custom Trip',
    srv_custom_desc: 'Design your own route, duration, and dream destinations with our team.',

    // Destinations
    dest_badge: 'Popular Destinations',
    dest_title: 'Natural & Cultural Wonders of Lombok',
    dest_desc: 'Discover exotic beaches, majestic mountains, and authentic Sasak traditions.',
    btn_view_details: 'View Details',
    btn_view_all: 'View All',

    // Packages & Rental
    pkg_badge: 'Featured Tour Packages',
    pkg_title: 'Curated Travel Packages',
    pkg_desc: 'Prices and availability are confirmed by our team. Sample items are labeled until configured by admin.',
    rental_badge: 'Vehicle Rental',
    rental_title: 'Cars & Motorcycles Fleet',
    rental_desc: 'Available with driver or self-drive according to company terms.',
    per_day: '/ day',
    available: 'Available',
    unavailable: 'Unavailable',
    with_driver: 'With Driver',
    self_drive: 'Self Drive',

    // Why Choose Us
    why_badge: 'Why Choose Us',
    why_title: 'Why Travel With Nusantara Sasak',
    why_1_title: 'Local Travel Experience',
    why_1_desc: 'Deep knowledge of Lombok routes, Sasak culture, and ideal visiting times.',
    why_2_title: 'Professional Service',
    why_2_desc: 'A responsive, courteous team ready to assist your travel needs.',
    why_3_title: 'Flexible Travel Options',
    why_3_desc: 'Ready-made packages, vehicle rentals, and fully custom itineraries.',
    why_4_title: 'Friendly Customer Support',
    why_4_desc: 'Easy communication via WhatsApp before and during your trip.',
    why_5_title: 'Affordable & Transparent Pricing',
    why_5_desc: 'Clear cost breakdowns with no hidden fees.',

    // Gallery & Testimonials & Contact
    gal_badge: 'Travel Gallery',
    gal_title: 'Moments Across Lombok',
    testi_badge: 'Testimonials',
    testi_title: 'Stories from Our Travelers',
    contact_badge: 'Contact Us',
    contact_title: 'Ready to Plan Your Trip?',
    contact_desc: 'Reach our team in Kuta Mandalika via WhatsApp or our contact form.',
    btn_whatsapp: 'Chat on WhatsApp',

    // Footer
    footer_about: 'Travel and vehicle rental services in Kuta Mandalika, Central Lombok, West Nusa Tenggara.',
    footer_quick_links: 'Quick Links',
    footer_services: 'Services',
    footer_contact: 'Contact Info',
    footer_rights: 'All rights reserved.',

    // Auth
    login_title: 'Sign In to Your Account',
    login_subtitle: 'Manage your bookings and trip payments.',
    register_title: 'Create New Account',
    register_subtitle: 'Sign up to book tour packages or rent a vehicle.',
    email_label: 'Email Address',
    password_label: 'Password',
    name_label: 'Full Name',
    phone_label: 'WhatsApp / Phone Number',
    btn_login: 'Sign In',
    btn_register: 'Register Now',
    forgot_password: 'Forgot password?',
    no_account: "Don't have an account?",
    have_account: 'Already have an account?',

    // Booking & Payment
    booking_title: 'Online Booking Form',
    tab_tour: 'Book Tour Package',
    tab_rental: 'Book Vehicle Rental',
    tab_custom: 'Request Custom Trip',
    pickup_airport: 'Airport Pickup (Lombok International Airport)',
    pickup_hotel: 'Hotel / Accommodation',
    pickup_custom: 'Custom Location',
    btn_submit_booking: 'Submit Booking',
    payment_title: 'Manual Payment',
    upload_proof: 'Upload Transfer Receipt',
    btn_submit_proof: 'Submit Payment Proof',

    // Common States
    loading: 'Loading data...',
    empty_data: 'No data available yet.',
    error_generic: 'An error occurred. Please try again.',
    sample_tag: 'Sample Data',
    all: 'All',
    search_placeholder: 'Search...',
  }
};

export function getLang() {
  const saved = localStorage.getItem(LANG_KEY);
  return saved === 'en' ? 'en' : 'id';
}

export function setLang(lang) {
  const normalized = lang === 'en' ? 'en' : 'id';
  localStorage.setItem(LANG_KEY, normalized);
  document.documentElement.lang = normalized;
  applyTranslations();
  window.dispatchEvent(new CustomEvent('languageChanged', { detail: { lang: normalized } }));
}

export function t(key) {
  const lang = getLang();
  return translations[lang]?.[key] || translations.id[key] || key;
}

export function applyTranslations() {
  const lang = getLang();
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    const text = translations[lang]?.[key];
    if (text) el.textContent = text;
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    const text = translations[lang]?.[key];
    if (text) el.setAttribute('placeholder', text);
  });

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.lang === lang);
  });
}

export function formatCurrency(amount) {
  const num = Number(amount);
  if (isNaN(num) || num <= 0) {
    return getLang() === 'en' ? 'Quote by Admin' : 'Ditentukan Admin';
  }
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(num);
}

export function formatRupiah(amount) {
  const num = Number(amount);
  const safe = isNaN(num) ? 0 : num;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(safe);
}

export function pickLocalized(obj, fieldBase) {
  if (!obj) return '';
  const lang = getLang();
  return obj[`${fieldBase}_${lang}`] || obj[`${fieldBase}_id`] || obj[`${fieldBase}_en`] || obj[fieldBase] || '';
}
