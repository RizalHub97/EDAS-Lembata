/**
 * Glosarium Klimatologi & Early Warning For Drought Anticipation System (EDAS)
 * Stasiun Klimatologi BMKG & BPBD Kab. Lembata
 */

const GLOSSARY_DATA = [
  {
    id: 'edas',
    term: 'Early Warning For Drought Anticipation System (EDAS)',
    category: 'Konsep Dasar',
    tag: 'Konsep Utama',
    badgeClass: 'badge-primary',
    icon: '🎯',
    summary: 'Prakiraan cuaca dan iklim berbasis dampak risiko.',
    definition: 'Early Warning For Drougt Anticipation System (EDAS) adalah paradigma modern prakiraan cuaca dan iklim dari BMKG yang tidak hanya menyampaikan "apa yang akan terjadi pada cuaca/iklim" (What the weather will be), melainkan secara spesifik memprakirakan "apa dampak yang akan ditimbulkan oleh cuaca/iklim tersebut terhadap masyarakat, infrastruktur, dan mata pencaharian" (What the weather will do), serta langkah aksi intervensi apa yang harus segera diambil.',
    relevance: 'Di Kabupaten Lembata, EDAS membantu BPBD, Dinas Pertanian, dan Pemerintah Desa mempersiapkan respon dini sebelum kekeringan merusak tanaman atau mengeringkan sumber air minum warga.'
  },
  {
    id: 'dasarian',
    term: 'Dasarian',
    category: 'Parameter Waktu',
    tag: 'Siklus 10 Hari',
    badgeClass: 'badge-info',
    icon: '📅',
    summary: 'Satuan periode waktu 10 hari dalam analisis klimatologi BMKG.',
    definition: 'Dasarian adalah satuan rentang waktu selama 10 hari yang menjadi standar pemantauan dan prakiraan iklim BMKG. Dalam satu bulan terdapat 3 dasarian: Dasarian I (tanggal 1 s/d 10), Dasarian II (tanggal 11 s/d 20), dan Dasarian III (tanggal 21 s/d hari terakhir bulan tersebut: 28/29/30/31).',
    relevance: 'Dashboard peta interaktif ini diperbarui secara berkala setiap pergantian dasarian (10 hari sekali) menyesuaikan rilis resmi GeoJSON Stasiun Klimatologi BMKG.'
  },
  {
    id: 'hth',
    term: 'Hari Tanpa Hujan (HTH)',
    category: 'Indikator Iklim',
    tag: 'Indikator Utama',
    badgeClass: 'badge-warning',
    icon: '☀️',
    summary: 'Jumlah hari berturut-turut dengan curah hujan < 1 mm/hari.',
    definition: 'Hari Tanpa Hujan (HTH) adalah indikator operasional BMKG untuk mengukur durasi kekeringan meteorologis. HTH diklasifikasikan menjadi: Sangat Pendek (1-5 hari), Pendek (6-10 hari), Menengah (11-20 hari), Panjang (21-30 hari), Sangat Panjang (31-60 hari), dan Kekeringan Ekstrem (> 60 hari berturut-turut tanpa hujan efektif).',
    relevance: 'Wilayah di Lembata seperti Ile Ape dan Buyasuri pada puncak musim kemarau sering mencatat HTH > 60 hari, memicu status AWAS.'
  },
  {
    id: 'status-awas',
    term: 'Status AWAS (Merah)',
    category: 'Tingkat Peringatan',
    tag: 'Level 4 - Ekstrem',
    badgeClass: 'badge-danger',
    icon: '🔴',
    summary: 'Tingkat peringatan tertinggi dengan potensi kerugian parah.',
    definition: 'Status AWAS menandakan potensi dampak kekeringan yang sangat tinggi dan dapat melumpuhkan sendi-sendi kehidupan masyarakat. Ditandai dengan HTH > 60 hari, potensi gagal panen total (puso), sumur desa mengering, dan krisis air minum akut.',
    relevance: 'Aksi mandatori: Droping air bersih darurat oleh BPBD/Dinsos, pembagian pakan ternak cadangan, posko kesehatan keliling, dan status tanggap darurat daerah.'
  },
  {
    id: 'status-siaga',
    term: 'Status SIAGA (Orange)',
    category: 'Tingkat Peringatan',
    tag: 'Level 3 - Tinggi',
    badgeClass: 'badge-orange',
    icon: '🟠',
    summary: 'Peringatan risiko tinggi yang memerlukan kesiapsiagaan terpadu.',
    definition: 'Status SIAGA ditetapkan saat HTH berkisar 31-60 hari dengan curah hujan dasarian sangat rendah. Dampak yang mulai terjadi mencakup penurunan hasil panen 40-60%, debit air tanah menyusut, dan potensi kebakaran semak meningkat.',
    relevance: 'Aksi mandatori: Pengaturan jadwal giliran air bersih, persiapan tandon komunal, imbauan hemat air, dan pembatasan aktivitas pembakaran lahan.'
  },
  {
    id: 'status-waspada',
    term: 'Status WASPADA (Kuning)',
    category: 'Tingkat Peringatan',
    tag: 'Level 2 - Sedang',
    badgeClass: 'badge-yellow',
    icon: '🟡',
    summary: 'Peringatan dini awal untuk mitigasi dan penghematan.',
    definition: 'Status WASPADA terjadi ketika HTH mencapai 21-30 hari. Gejala kekeringan mulai terdeteksi berupa tanah retak mikro, penurunan debit irigasi permukaan, dan daun tanaman perkebunan mulai layu ringan.',
    relevance: 'Aksi mandatori: Pemantauan ketersediaan air embung/PAH, pemeliharaan pompa air, dan koordinasi kelompok tani dengan penyuluh pertanian.'
  },
  {
    id: 'status-aman',
    term: 'Tidak Ada Peringatan (Hijau)',
    category: 'Tingkat Peringatan',
    tag: 'Level 1 - Aman',
    badgeClass: 'badge-success',
    icon: '🟢',
    summary: 'Kondisi ketersediaan air dan curah hujan dalam batas normal.',
    definition: 'Status TIDAK ADA PERINGATAN berarti wilayah tersebut tidak menghadapi ancaman kekeringan signifikan dalam dasarian berjalan. Ketersediaan air tanah, embung, dan pakan ternak memadai untuk seluruh kebutuhan desa.',
    relevance: 'Aksi mandatori: Memaksimalkan penampungan air pada tandon/embung dan melanjutkan pola tanam terencana.'
  },
  {
    id: 'kekeringan-jenis',
    term: 'Kekeringan Meteorologis, Agronomis & Hidrologis',
    category: 'Konsep Dasar',
    tag: 'Klasifikasi',
    badgeClass: 'badge-primary',
    icon: '💧',
    summary: 'Tiga tahapan perkembangan bencana kekeringan.',
    definition: 'Kekeringan berkembang melalui 3 fase berurutan: (1) Kekeringan Meteorologis: defisit curah hujan di bawah normal; (2) Kekeringan Agronomis: kelembapan tanah berkurang drastis sehingga akar tanaman tidak dapat menyerap air; (3) Kekeringan Hidrologis: berkurangnya cadangan air permukaan (danau, embung, sungai) dan air tanah dalam.',
    relevance: 'EDAS Lembata mengintegrasikan ketiga fase ini ke dalam model spasial untuk menentukan intervensi yang tepat sasaran.'
  },
  {
    id: 'enso',
    term: 'El Niño - Southern Oscillation (ENSO)',
    category: 'Dinamika Atmosfer',
    tag: 'Fenomena Global',
    badgeClass: 'badge-info',
    icon: '🌊',
    summary: 'Anomali suhu permukaan laut di Samudra Pasifik Ekuator.',
    definition: 'El Niño adalah fenomena memanasnya suhu muka laut di Pasifik tengah dan timur yang menyebabkan angin pasat melemah dan sirkulasi massa udara basah tertarik menjauhi Indonesia. Akibatnya, wilayah Nusa Tenggara Timur (termasuk Lembata) mengalami musim kemarau yang lebih panjang, lebih kering, dan awal musim hujan yang terlambat.',
    relevance: 'Pada tahun El Niño, kewaspadaan EDAS di Lembata ditingkatkan sejak awal musim kemarau.'
  },
  {
    id: 'iod',
    term: 'Indian Ocean Dipole (IOD) Positif',
    category: 'Dinamika Atmosfer',
    tag: 'Fenomena Regional',
    badgeClass: 'badge-info',
    icon: '🌀',
    summary: 'Perbedaan suhu muka laut antara Samudra Hindia bagian barat dan timur.',
    definition: 'IOD Positif terjadi saat suhu permukaan laut di pantai timur Afrika lebih hangat dibandingkan di dekat pantai barat Sumatra dan Samudra Hindia selatan NTT. Hal ini memicu penurunan konveksi awan hujan di wilayah Indonesia selatan, memperparah intensitas kekeringan di kepulauan NTT.',
    relevance: 'Kombinasi El Niño dan IOD Positif merupakan pemicu utama kekeringan parah di NTT.'
  },
  {
    id: 'threshold',
    term: 'Threshold / Ambang Batas Dampak',
    category: 'Metodologi EDAS',
    tag: 'Penentuan Batas',
    badgeClass: 'badge-secondary',
    icon: '📊',
    summary: 'Nilai batas fisik iklim yang memicu timbulnya kerugian nyata.',
    definition: 'Threshold adalah batas kuantitatif (misal: HTH > 45 hari berturut-turut atau curah hujan dasarian < 10 mm) yang telah diuji berkorelasi langsung dengan terjadinya kegagalan panen, penurunan drastis debit air, atau timbulnya wabah penyakit lingkungan.',
    relevance: 'Threshold dalam EDAS Lembata dirumuskan bersama antara pakar BMKG dan dinas teknis Pemkab Lembata berdasarkan data historis bencana.'
  },
  {
    id: 'matriks-risiko',
    term: 'Matriks Risiko & Matriks Aksi EDAS',
    category: 'Metodologi EDAS',
    tag: 'Kerangka Kerja',
    badgeClass: 'badge-secondary',
    icon: '📑',
    summary: 'Tabel pemetaan antara peluang bahaya iklim dan keparahan dampak.',
    definition: 'Matriks Risiko EDAS memadukan Peluang Bahaya (Hazard Likelihood: Rendah, Sedang, Tinggi, Sangat Tinggi) dengan Keparahan Dampak (Impact Severity: Ringan, Sedang, Berat, Sangat Berat) untuk menghasilkan kode warna peringatan (Hijau, Kuning, Orange, Merah). Matriks Aksi menetapkan SOP respon instansi terkait.',
    relevance: 'Menjadi dasar logika penentuan status dan rekomendasi aksi pada papan informasi dashboard desa.'
  }
];

// Renderer and Search Logic for Glossary
function renderGlossary(filterCategory = 'Semua', searchQuery = '') {
  const container = document.getElementById('glossaryGrid');
  if (!container) return;

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filtered = GLOSSARY_DATA.filter(item => {
    const matchesCat = filterCategory === 'Semua' || item.category === filterCategory;
    const matchesSearch = !normalizedQuery || 
      item.term.toLowerCase().includes(normalizedQuery) ||
      item.definition.toLowerCase().includes(normalizedQuery) ||
      item.category.toLowerCase().includes(normalizedQuery) ||
      item.tag.toLowerCase().includes(normalizedQuery);
    return matchesCat && matchesSearch;
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="glossary-empty">
        <div class="empty-icon">🔍</div>
        <h3>Istilah tidak ditemukan</h3>
        <p>Tidak ditemukan istilah dengan kata kunci "${searchQuery}". Silakan coba kata kunci lain.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(item => `
    <div class="glossary-card" data-category="${item.category}">
      <div class="glossary-card-header">
        <div class="glossary-icon-badge">${item.icon}</div>
        <div class="glossary-badge-tag ${item.badgeClass}">${item.tag}</div>
      </div>
      <h3 class="glossary-term">${item.term}</h3>
      <div class="glossary-category-label">📂 ${item.category}</div>
      <p class="glossary-summary">${item.summary}</p>
      <div class="glossary-divider"></div>
      <div class="glossary-body">
        <p class="glossary-def"><strong>Penjelasan:</strong> ${item.definition}</p>
        ${item.relevance ? `<div class="glossary-relevance">💡 <strong>Relevansi di Lembata:</strong> ${item.relevance}</div>` : ''}
      </div>
    </div>
  `).join('');
}

function initGlossaryFilters() {
  const searchInput = document.getElementById('glossarySearchInput');
  const filterPills = document.querySelectorAll('.glossary-pill');

  let currentCategory = 'Semua';
  let currentSearch = '';

  filterPills.forEach(pill => {
    pill.addEventListener('click', () => {
      filterPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      currentCategory = pill.getAttribute('data-category') || 'Semua';
      renderGlossary(currentCategory, currentSearch);
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      currentSearch = e.target.value;
      renderGlossary(currentCategory, currentSearch);
    });
  }

  // Initial render
  renderGlossary();
}

window.initGlossaryFilters = initGlossaryFilters;
window.renderGlossary = renderGlossary;
