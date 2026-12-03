/**
 * GeoJSON Loader & Parser Module
 * Early Warning For Drought Anticipation System (EDAS) Kab. Lembata
 * Stasiun Klimatologi BMKG & BPBD Lembata
 */

const STATUS_MAP = {
  'AWAS': { name: 'Awas', color: '#e63946', fillOpacity: 0.72, weight: 1.5, level: 4, badgeClass: 'badge-danger' },
  'SIAGA': { name: 'Siaga', color: '#f77f00', fillOpacity: 0.68, weight: 1.5, level: 3, badgeClass: 'badge-orange' },
  'WASPADA': { name: 'Waspada', color: '#fcbf49', fillOpacity: 0.65, weight: 1.5, level: 2, badgeClass: 'badge-yellow' },
  'TIDAK ADA PERINGATAN': { name: 'Tidak Ada Peringatan', color: '#2a9d8f', fillOpacity: 0.55, weight: 1.5, level: 1, badgeClass: 'badge-success' },
  'AMAN': { name: 'Tidak Ada Peringatan', color: '#2a9d8f', fillOpacity: 0.55, weight: 1.5, level: 1, badgeClass: 'badge-success' }
};

const DEFAULT_GEOJSON_FILES = [
  { file: 'das_2_nov.geojson', name: 'Dasarian II November 2026', isLatest: true },
  { file: 'das_1_nov.geojson', name: 'Dasarian I November 2026', isLatest: false },
  { file: 'das_3_okt.geojson', name: 'Dasarian III Oktober 2026', isLatest: false },
  { file: 'das_2_okt.geojson', name: 'Dasarian II Oktober 2026', isLatest: false },
  { file: 'das_1_okt.geojson', name: 'Dasarian I Oktober 2026', isLatest: false },
  { file: 'das_3_sep.geojson', name: 'Dasarian III September 2026', isLatest: false },
];

class GeoJsonManager {
  constructor() {
    this.currentData = null;
    this.currentFileName = 'das_2_nov.geojson';
    this.availableFiles = [...DEFAULT_GEOJSON_FILES];
    this.listeners = [];
  }

  onDataLoaded(callback) {
    this.listeners.push(callback);
  }

  notifyDataLoaded(data, meta) {
    this.listeners.forEach(cb => cb(data, meta));
  }

  async init() {
    await this.fetchFileList();
    await this.loadGeoJsonFile(this.currentFileName);
  }

  async fetchFileList() {
    try {
      const res = await fetch('/api/geojson-list');
      if (res.ok) {
        const data = await res.json();
        if (data && data.files && data.files.length > 0) {
          this.availableFiles = data.files;
        }
      }
    } catch (e) {
      // Offline / static file mode, fallback to default list
    }
  }

  async loadGeoJsonFile(filename) {
    this.currentFileName = filename;
    try {
      const url = `data/geojson/${filename}?t=${Date.now()}`;
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: Gagal memuat ${url}`);
      }
      const rawJson = await res.json();
      this.processAndSetData(rawJson, filename);
    } catch (err) {
      console.warn('Could not load remote GeoJSON, checking embedded fallback...', err);
      if (window.FALLBACK_LEMBATA_GEOJSON) {
        this.processAndSetData(window.FALLBACK_LEMBATA_GEOJSON, 'Fallback Data Lembata');
      } else {
        alert('Gagal memuat file GeoJSON. Pastikan file berada di data/geojson/' + filename);
      }
    }
  }

  processAndSetData(rawGeoJson, sourceName) {
    const normalized = this.normalizeGeoJson(rawGeoJson);
    this.currentData = normalized;

    const stats = this.computeStatistics(normalized);
    const meta = {
      sourceName: sourceName,
      title: rawGeoJson.metadata?.title || 'Impact Based Forecast Kekeringan Kab. Lembata',
      dasarian: rawGeoJson.metadata?.dasarian || normalized.features[0]?.properties?.periode_dasarian || 'Dasarian Terkini',
      periode: rawGeoJson.metadata?.periode || normalized.features[0]?.properties?.periode_tanggal || '2026',
      totalDesa: normalized.features.length,
      stats: stats
    };

    this.notifyDataLoaded(normalized, meta);
  }

  normalizeGeoJson(geojson) {
    if (!geojson || !geojson.features) return geojson;

    geojson.features.forEach((feature, idx) => {
      const p = feature.properties || {};

      // 1. Normalize Village name
      const desa = p.desa || p.NAMOBJ || p.WADMKD || p.DESA || p.nama_desa || `Desa ${idx + 1}`;
      
      // 2. Normalize District name
      const kecamatan = p.kecamatan || p.WADMKC || p.KECAMATAN || p.nama_kecamatan || 'Kab. Lembata';

      // 3. Normalize Status
      let rawStatus = (p.status || p.kategori || p.status_kekeringan || p.STATUS || 'Tidak Ada Peringatan').toString().trim().toUpperCase();
      let statusKey = 'TIDAK ADA PERINGATAN';
      if (rawStatus.includes('AWAS')) statusKey = 'AWAS';
      else if (rawStatus.includes('SIAGA')) statusKey = 'SIAGA';
      else if (rawStatus.includes('WASPADA')) statusKey = 'WASPADA';
      else if (rawStatus.includes('TIDAK') || rawStatus.includes('AMAN') || rawStatus.includes('NORMAL')) statusKey = 'TIDAK ADA PERINGATAN';

      const statusConf = STATUS_MAP[statusKey] || STATUS_MAP['TIDAK ADA PERINGATAN'];

      // 4. Normalize Impacts (Dampak)
      let dampakList = [];
      if (Array.isArray(p.dampak)) {
        dampakList = p.dampak;
      } else if (typeof p.dampak === 'string') {
        dampakList = p.dampak.split(/\r?\n|;|\d+\.\s+/).map(s => s.trim()).filter(s => s.length > 2);
      } else {
        dampakList = this.getDefaultDampak(statusConf.name);
      }

      // 5. Normalize Actions (Aksi)
      let aksiList = [];
      if (Array.isArray(p.aksi)) {
        aksiList = p.aksi;
      } else if (typeof p.aksi === 'string') {
        aksiList = p.aksi.split(/\r?\n|;|\d+\.\s+/).map(s => s.trim()).filter(s => s.length > 2);
      } else {
        aksiList = this.getDefaultAksi(statusConf.name);
      }

      // 6. Normalize HTH, Penduduk, & Luas (PERBAIKAN VARIABEL)
      const jumlah_penduduk = p.jumlah_penduduk || (statusConf.name === 'Awas' ? '65 Jiwa' : (statusConf.name === 'Siaga' ? '40 Jiwa' : (statusConf.name === 'Waspada' ? '24 Jiwa' : '7 Jiwa')));
      const penduduk_rentan = p.penduduk_rentan || (statusConf.name === 'Awas' ? '0 - 5 mm' : (statusConf.name === 'Siaga' ? '5 - 15 mm' : (statusConf.name === 'Waspada' ? '15 - 30 mm' : '> 30 mm')));
      const luas = p.luas_km2 || p.luas || (p.SHAPE_Area ? (p.SHAPE_Area * 11000).toFixed(2) : 5.0);
      
      // Tambahkan nilai default agar tidak 'undefined'
      const curah_hujan = p.curah_hujan || '-';
      const luas_sawah = p.luas_sawah || '-';
      const luas_tanam = p.luas_tanam || '-';

      feature.properties = {
        ...p,
        desa: desa,
        kecamatan: kecamatan,
        kabupaten: p.kabupaten || 'Lembata',
        status: statusConf.name,
        status_color: statusConf.color,
        status_level: statusConf.level,
        badge_class: statusConf.badgeClass,
        dampak: dampakList,
        aksi: aksiList,
        jumlah_penduduk: jumlah_penduduk, // Sudah diperbaiki (case-sensitive)
        curah_hujan: curah_hujan,         // Sudah diperbaiki (terdefinisi)
        luas_sawah: luas_sawah,           // Sudah diperbaiki (terdefinisi)
	luas_tanam: luas_tanam,
        penduduk_rentan: penduduk_rentan, 
        luas_km2: Number(Number(luas).toFixed(2))
      };
    });

    return geojson;
  }

  computeStatistics(geojson) {
    const stats = {
      awas: 0,
      siaga: 0,
      waspada: 0,
      aman: 0,
      total: geojson.features.length,
      byKecamatan: {}
    };

    geojson.features.forEach(f => {
      const st = f.properties.status;
      const kec = f.properties.kecamatan;

      if (st === 'Awas') stats.awas++;
      else if (st === 'Siaga') stats.siaga++;
      else if (st === 'Waspada') stats.waspada++;
      else stats.aman++;

      if (!stats.byKecamatan[kec]) {
        stats.byKecamatan[kec] = { total: 0, awas: 0, siaga: 0, waspada: 0, aman: 0 };
      }
      stats.byKecamatan[kec].total++;
      if (st === 'Awas') stats.byKecamatan[kec].awas++;
      else if (st === 'Siaga') stats.byKecamatan[kec].siaga++;
      else if (st === 'Waspada') stats.byKecamatan[kec].waspada++;
      else stats.byKecamatan[kec].aman++;
    });

    return stats;
  }

  getDefaultDampak(status) {
    if (status === 'Awas') {
      return [
        'Krisis air bersih parah untuk kebutuhan rumah tangga dan sanitasi warga.',
        'Potensi gagal panen total (puso) pada komoditas tanaman pangan jagung dan ubi.',
        'Penurunan debit sumber mata air dan sumur desa hingga kering.',
        'Kelangkaan pakan ternak dan meningkatnya risiko kematian hewan ternak.',
        'Meningkatnya potensi kebakaran hutan, lahan kebun, dan semak belukar.'
      ];
    } else if (status === 'Siaga') {
      return [
        'Penurunan pasokan air bersih dan air tanah desa sebesar 40-60%.',
        'Stres air pada tanaman pangan fase vegetatif dengan ancaman penurunan panen.',
        'Pakan ternak hijauan mulai menipis di padang penggembalaan desa.',
        'Peningkatan titik panas (hotspot) di kawasan perbukitan kering.'
      ];
    } else if (status === 'Waspada') {
      return [
        'Curah hujan rendah, lapisan atas tanah perkebunan mulai retak halus.',
        'Debit air irigasi permukaan mengalami sedikit penurunan.',
        'Ketersediaan air masih mencukupi namun perlu penghematan.'
      ];
    } else {
      return [
        'Kondisi ketersediaan air bersih dan air tanah dalam keadaan normal.',
        'Aktivitas pertanian dan sosial berjalan aman tanpa ancaman kekeringan.'
      ];
    }
  }

  getDefaultAksi(status) {
    if (status === 'Awas') {
      return [
        'BPBD dan Dinsos mendistribusikan air bersih mobil tangki terjadwal ke bak komunal warga.',
        'Pemerintah Desa mengaktifkan tandon darurat di tiap dusun terdampak krisis.',
        'Dinas Pertanian dan Peternakan menyalurkan pakan konsentrat dan bantuan cadangan pangan.',
        'Dinas Kesehatan membuka layanan posko kesehatan keliling untuk cegah ISPA dan diare.',
        'Pemberlakuan larangan keras dan sanksi adat/hukum bagi pembakaran semak lahan.'
      ];
    } else if (status === 'Siaga') {
      return [
        'Pemerintah Desa menerapkan giliran pembagian air bersih dari mata air komunal.',
        'Perawatan dan pembersihan sedimentasi pada pipa transmisi air bersih desa.',
        'Petani diimbau menerapkan mulsa jerami dan menunda penanaman komoditas boros air.',
        'Penyiapan tandon cadangan air oleh BPBD di kantor desa rawan.'
      ];
    } else if (status === 'Waspada') {
      return [
        'Pemantauan berkala volume air embung dan penampung air hujan (PAH).',
        'Gerakan hemat air rumah tangga dan perbaikan kebocoran pipa saluran.',
        'Petani memprioritaskan penyiraman tanaman pokok bernilai tinggi.'
      ];
    } else {
      return [
        'Memaksimalkan pengisian air pada embung desa dan tandon penampungan.',
        'Pemeliharaan rutin jaringan irigasi dan sistem sanitasi desa.',
        'Melanjutkan pola tanam sesuai kalender iklim BMKG.'
      ];
    }
  }

  // Load from user-uploaded File object (Drag & Drop or File Input)
  loadFromUserFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const parsed = JSON.parse(e.target.result);
          this.processAndSetData(parsed, file.name);
          resolve(parsed);
        } catch (err) {
          reject(new Error('Format file tidak valid. Pastikan file berformat GeoJSON (.geojson/.json).'));
        }
      };
      reader.onerror = () => reject(new Error('Gagal membaca file lokal.'));
      reader.readAsText(file);
    });
  }
}

window.geoJsonManager = new GeoJsonManager();