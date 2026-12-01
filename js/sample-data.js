/**
 * Sample / Placeholder Data
 * Digunakan hanya untuk pratinjau ketika koleksi Firestore belum diisi oleh Admin.
 * Semua data contoh ditandai dengan isSample: true dan tidak diklaim sebagai data resmi.
 */

export const DEFAULT_WHATSAPP = '6287830371966';
export const DEFAULT_WHATSAPP_DISPLAY = '087830371966';
export const DEFAULT_WHATSAPP_URL =
  'https://wa.me/6287830371966?text=Halo%20Nusantara%20Sasak%20Travel%20and%20Rental%2C%20saya%20ingin%20bertanya%20mengenai%20layanan%20wisata%20dan%20rental%20yang%20tersedia.';
export const DEFAULT_INSTAGRAM_URL =
  'https://www.instagram.com/nuarsa_travel_rental?evlk=MXEwYm92cm1lejhieA==';
export const DEFAULT_ADDRESS =
  'Mengalung, Kuta Mandalika, Pujut, Lombok Tengah, Nusa Tenggara Barat, Indonesia.';

export const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80';

export const sampleDestinations = [
  {
    id: 'kuta-mandalika',
    name_id: 'Pantai Kuta Mandalika',
    name_en: 'Kuta Mandalika Beach',
    region: 'Lombok Tengah',
    description_id: 'Pantai berpasir putih dengan garis pantai memukau dan kawasan wisata terpadu Mandalika.',
    description_en: 'White sand beach with stunning coastline in the integrated Mandalika tourism area.',
    image: 'https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?auto=format&fit=crop&w=1000&q=80',
    highlights_id: ['Pasir merica unik', 'Dekat Sirkuit Mandalika', 'Spot sunset'],
    highlights_en: ['Unique pepper-grain sand', 'Near Mandalika Circuit', 'Sunset spot'],
    isSample: true
  },
  {
    id: 'gunung-rinjani',
    name_id: 'Gunung Rinjani',
    name_en: 'Mount Rinjani',
    region: 'Lombok Utara / Timur',
    description_id: 'Gunung berapi ikonik dengan Danau Segara Anak yang mempesona bagi pendaki dan pecinta alam.',
    description_en: 'Iconic volcano featuring the breathtaking Segara Anak crater lake for trekkers and nature lovers.',
    image: 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1000&q=80',
    highlights_id: ['Danau Segara Anak', 'Pemandangan sunrise', 'Trekking Senaru & Sembalun'],
    highlights_en: ['Segara Anak Lake', 'Sunrise panorama', 'Senaru & Sembalun trails'],
    isSample: true
  },
  {
    id: 'gili-trawangan',
    name_id: 'Gili Trawangan',
    name_en: 'Gili Trawangan',
    region: 'Lombok Utara',
    description_id: 'Pulau bebas kendaraan bermotor dengan air laut jernih untuk snorkeling dan bersantai.',
    description_en: 'Car-free tropical island with crystal clear water ideal for snorkeling and island relaxation.',
    image: 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1000&q=80',
    highlights_id: ['Snorkeling terumbu karang', 'Bersepeda keliling pulau', 'Sunset point'],
    highlights_en: ['Coral reef snorkeling', 'Island cycling', 'Sunset point'],
    isSample: true
  },
  {
    id: 'pink-beach',
    name_id: 'Pantai Pink (Tangsi)',
    name_en: 'Pink Beach (Tangsi)',
    region: 'Lombok Timur',
    description_id: 'Pantai langka berpasir merah muda alami yang berpadu dengan air laut biru jernih.',
    description_en: 'Rare natural pink-sand beach framed by calm turquoise waters.',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80',
    highlights_id: ['Pasir merah muda alami', 'Snorkeling Gili Petelu', 'Bukit Tanjung Ringgit'],
    highlights_en: ['Natural pink sand', 'Gili Petelu snorkeling', 'Tanjung Ringgit cliff'],
    isSample: true
  },
  {
    id: 'desa-sasak',
    name_id: 'Desa Adat Sasak (Sade / Ende)',
    name_en: 'Sasak Traditional Village',
    region: 'Lombok Tengah',
    description_id: 'Mengenal arsitektur rumah adat Bale Tani, tradisi menenun songket, dan budaya asli Suku Sasak.',
    description_en: 'Experience traditional Bale Tani houses, handwoven songket crafts, and authentic Sasak heritage.',
    image: 'https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&w=1000&q=80',
    highlights_id: ['Rumah adat Bale Tani', 'Tenun ikat tradisional', 'Tari Peresean'],
    highlights_en: ['Bale Tani traditional houses', 'Handwoven textiles', 'Cultural performances'],
    isSample: true
  },
  {
    id: 'bukit-merese',
    name_id: 'Bukit Merese & Tanjung Aan',
    name_en: 'Merese Hill & Tanjung Aan',
    region: 'Lombok Tengah',
    description_id: 'Perbukitan hijau menghadap Samudra Hindia dan teluk Tanjung Aan dengan panorama 360 derajat.',
    description_en: 'Rolling green hills overlooking the Indian Ocean and Tanjung Aan bay with 360-degree views.',
    image: 'https://images.unsplash.com/photo-1506929562872-bb421503ef21?auto=format&fit=crop&w=1000&q=80',
    highlights_id: ['Panorama sunset terbaik', 'Teluk Tanjung Aan', 'Spot foto ikonik'],
    highlights_en: ['Best sunset panorama', 'Tanjung Aan bay', 'Iconic photo spots'],
    isSample: true
  }
];

export const samplePackages = [
  {
    id: 'sample-mandalika-sasak',
    name_id: '[Contoh] Tur Mandalika & Budaya Sasak',
    name_en: '[Sample] Mandalika & Sasak Culture Tour',
    category: 'cultural',
    durationDays: 1,
    duration_id: '1 Hari (Full Day)',
    duration_en: '1 Day (Full Day)',
    price: 550000,
    minPax: 2,
    description_id: 'Contoh paket wisata sehari mengunjungi Desa Adat Sasak, Pantai Kuta Mandalika, Tanjung Aan, dan Bukit Merese.',
    description_en: 'Sample full-day tour visiting Sasak Traditional Village, Kuta Mandalika Beach, Tanjung Aan, and Merese Hill.',
    image: 'https://images.unsplash.com/photo-1506929562872-bb421503ef21?auto=format&fit=crop&w=1000&q=80',
    itinerary_id: ['Penjemputan hotel/bandara', 'Kunjungan Desa Adat Sasak', 'Pantai Kuta Mandalika & Makan Siang', 'Pantai Tanjung Aan & Bukit Merese Sunset', 'Kembali ke hotel'],
    itinerary_en: ['Hotel/Airport pickup', 'Sasak Traditional Village visit', 'Kuta Mandalika Beach & Lunch', 'Tanjung Aan & Merese Hill Sunset', 'Drop-off at hotel'],
    included_id: ['Transportasi ber-AC', 'Sopir merangkap pemandu lokal', 'Air mineral'],
    included_en: ['Air-conditioned vehicle', 'Local driver-guide', 'Mineral water'],
    excluded_id: ['Tiket masuk destinasi', 'Makan siang & pengeluaran pribadi'],
    excluded_en: ['Entrance tickets', 'Lunch & personal expenses'],
    published: true,
    isSample: true
  },
  {
    id: 'sample-gili-trawangan',
    name_id: '[Contoh] Eksplorasi 3 Gili & Snorkeling',
    name_en: '[Sample] 3 Gili Islands & Snorkeling Trip',
    category: 'island',
    durationDays: 1,
    duration_id: '1 Hari (Full Day)',
    duration_en: '1 Day (Full Day)',
    price: 750000,
    minPax: 2,
    description_id: 'Contoh paket wisata bahari menjelajahi Gili Trawangan, Gili Meno, dan Gili Air dengan aktivitas snorkeling.',
    description_en: 'Sample marine tour exploring Gili Trawangan, Gili Meno, and Gili Air with snorkeling.',
    image: 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1000&q=80',
    itinerary_id: ['Penjemputan menuju Pelabuhan Teluk Nare', 'Private/Sharing boat ke 3 Gili', 'Snorkeling spot patung bawah air & penyu', 'Waktu bebas di Gili Trawangan', 'Kembali ke hotel'],
    itinerary_en: ['Pickup to Teluk Nare Harbor', 'Boat transfer to 3 Gili', 'Snorkeling at underwater statues & turtle point', 'Free time in Gili Trawangan', 'Return to hotel'],
    included_id: ['Antar jemput darat', 'Peralatan snorkeling'],
    included_en: ['Land transfer', 'Snorkeling gear'],
    excluded_id: ['Makan siang', 'Sewa sepeda di pulau'],
    excluded_en: ['Lunch', 'Island bicycle rental'],
    published: true,
    isSample: true
  },
  {
    id: 'sample-rinjani-explorer',
    name_id: '[Contoh] Paket Lombok 3H2M Alam & Pantai',
    name_en: '[Sample] 3D2N Lombok Nature & Beach',
    category: 'adventure',
    durationDays: 3,
    duration_id: '3 Hari 2 Malam',
    duration_en: '3 Days 2 Nights',
    price: 1850000,
    minPax: 2,
    description_id: 'Contoh paket multi-hari menggabungkan pesona pantai selatan Mandalika, air terjun kaki Rinjani, dan wisata Gili.',
    description_en: 'Sample multi-day package combining southern Mandalika beaches, Rinjani foothills waterfalls, and Gili Islands.',
    image: 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1000&q=80',
    itinerary_id: ['Hari 1: Kedatangan & Tur Sasak Mandalika', 'Hari 2: Wisata 3 Gili', 'Hari 3: Air Terjun Sendang Gile & Pengantaran Bandara'],
    itinerary_en: ['Day 1: Arrival & Sasak Mandalika Tour', 'Day 2: 3 Gili Islands Trip', 'Day 3: Sendang Gile Waterfall & Airport Drop-off'],
    included_id: ['Transportasi selama tur', 'Sopir profesional'],
    included_en: ['Tour transportation', 'Professional driver'],
    excluded_id: ['Akomodasi hotel (opsional)', 'Tiket pesawat'],
    excluded_en: ['Hotel accommodation (optional)', 'Flight tickets'],
    published: true,
    isSample: true
  }
];

export const sampleVehicles = [
  {
    id: 'sample-avanza',
    name: '[Contoh] Toyota Avanza / MPV',
    category: 'car',
    capacity: 6,
    transmission: 'Automatic / Manual',
    pricePerDay: 450000,
    rentalMethods: ['with_driver', 'self_drive'],
    available: true,
    description_id: 'Mobil MPV keluarga yang nyaman untuk perjalanan keliling Lombok dan Mandalika.',
    description_en: 'Comfortable family MPV ideal for touring around Lombok and Mandalika.',
    image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=80',
    isSample: true
  },
  {
    id: 'sample-innova',
    name: '[Contoh] Toyota Innova Reborn',
    category: 'car',
    capacity: 7,
    transmission: 'Automatic',
    pricePerDay: 750000,
    rentalMethods: ['with_driver'],
    available: true,
    description_id: 'MPV premium dengan kabin luas untuk kenyamanan ekstra selama perjalanan wisata.',
    description_en: 'Premium MPV with spacious cabin for extra comfort during your island tours.',
    image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1000&q=80',
    isSample: true
  },
  {
    id: 'sample-nmax',
    name: '[Contoh] Yamaha NMAX 155',
    category: 'motorcycle',
    capacity: 2,
    transmission: 'Automatic (Matic)',
    pricePerDay: 120000,
    rentalMethods: ['self_drive'],
    available: true,
    description_id: 'Skuter matik bertenaga dan nyaman untuk menjelajahi pantai-pantai di Kuta Mandalika.',
    description_en: 'Powerful and comfortable maxi-scooter for exploring Kuta Mandalika beaches.',
    image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1000&q=80',
    isSample: true
  },
  {
    id: 'sample-vario',
    name: '[Contoh] Honda Vario 125/160',
    category: 'motorcycle',
    capacity: 2,
    transmission: 'Automatic (Matic)',
    pricePerDay: 90000,
    rentalMethods: ['self_drive'],
    available: false,
    description_id: 'Motor lincah dan hemat bahan bakar untuk mobilitas harian di Lombok.',
    description_en: 'Agile and fuel-efficient scooter for daily mobility around Lombok.',
    image: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=1000&q=80',
    isSample: true
  }
];

export const sampleGallery = [
  {
    id: 'gal-1',
    category: 'beach',
    caption_id: 'Pantai Kuta Mandalika, Lombok Tengah',
    caption_en: 'Kuta Mandalika Beach, Central Lombok',
    image: 'https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?auto=format&fit=crop&w=1000&q=80',
    isSample: true
  },
  {
    id: 'gal-2',
    category: 'nature',
    caption_id: 'Pesona Gunung Rinjani dari ketinggian',
    caption_en: 'Mount Rinjani scenic view',
    image: 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1000&q=80',
    isSample: true
  },
  {
    id: 'gal-3',
    category: 'island',
    caption_id: 'Perairan jernih Gili Trawangan',
    caption_en: 'Crystal clear waters of Gili Trawangan',
    image: 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1000&q=80',
    isSample: true
  },
  {
    id: 'gal-4',
    category: 'beach',
    caption_id: 'Panorama Bukit Merese & Tanjung Aan',
    caption_en: 'Merese Hill & Tanjung Aan panorama',
    image: 'https://images.unsplash.com/photo-1506929562872-bb421503ef21?auto=format&fit=crop&w=1000&q=80',
    isSample: true
  }
];
