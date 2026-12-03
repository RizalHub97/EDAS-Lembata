/**
 * Modul Galeri Dokumentasi Kegiatan EDAS Lembata
 * Stasiun Klimatologi BMKG & BPBD Kab. Lembata
 */

let currentGalleryItems = [];
let activeLightboxIndex = 0;

async function loadGalleryData() {
  const container = document.getElementById('galleryGrid');
  if (!container) return;

  container.innerHTML = `
    <div class="gallery-loading">
      <div class="spinner"></div>
      <p>Memuat foto dokumentasi kegiatan EDAS Lembata...</p>
    </div>
  `;

  try {
    // 1. Try fetching from server API first
    let items = null;
    try {
      const resApi = await fetch('/api/gallery-list');
      if (resApi.ok) {
        const data = await resApi.json();
        if (data && data.items && data.items.length > 0) {
          items = data.items;
        }
      }
    } catch (e) {
      // Server API might not be running if static HTML, fallback to manifest.json
    }

    // 2. Fallback to static manifest.json
    if (!items) {
      const resManifest = await fetch('data/gallery/manifest.json');
      if (resManifest.ok) {
        items = await resManifest.json();
      }
    }

    if (!items || items.length === 0) {
      showEmptyGallery('Belum ada foto yang dimasukkan ke dalam folder data/gallery/');
      return;
    }

    currentGalleryItems = items;
    renderGalleryGrid(items);
    initGalleryFilters(items);
  } catch (err) {
    console.error('Error loading gallery:', err);
    showEmptyGallery('Gagal memuat galeri. Pastikan file foto dan manifest.json berada di folder data/gallery/.');
  }
}

function showEmptyGallery(message) {
  const container = document.getElementById('galleryGrid');
  if (!container) return;
  container.innerHTML = `
    <div class="gallery-empty">
      <div class="empty-icon">📷</div>
      <h3>Galeri Foto Kosong</h3>
      <p>${message}</p>
      <div class="gallery-hint">
        💡 <em>Tips: Masukkan foto (.jpg, .png, .svg) ke dalam folder <code>data/gallery/</code> untuk menambah dokumentasi.</em>
      </div>
    </div>
  `;
}

function renderGalleryGrid(items) {
  const container = document.getElementById('galleryGrid');
  if (!container) return;

  container.innerHTML = items.map((item, idx) => {
    const imgPath = `data/gallery/${item.filename}`;
    return `
      <div class="gallery-item-card" data-category="${item.kategori || 'Kegiatan'}" onclick="openLightbox(${idx})">
        <div class="gallery-img-wrapper">
          <img src="${imgPath}" alt="${item.title}" loading="lazy" />
          <div class="gallery-img-overlay">
            <span class="view-btn">🔍 Lihat Foto</span>
          </div>
          <span class="gallery-tag">${item.kategori || 'Dokumentasi'}</span>
        </div>
        <div class="gallery-item-info">
          <div class="gallery-date">📅 ${item.tanggal || 'Agustus 2026'} ${item.lokasi ? `| 📍 ${item.lokasi}` : ''}</div>
          <h4 class="gallery-item-title">${item.title}</h4>
          <p class="gallery-item-desc">${item.deskripsi ? item.deskripsi.substring(0, 95) + '...' : ''}</p>
          ${item.narasumber ? `<div class="gallery-author">👥 ${item.narasumber}</div>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

function initGalleryFilters(items) {
  const filterContainer = document.getElementById('galleryFilters');
  if (!filterContainer) return;

  const categories = ['Semua', ...new Set(items.map(i => i.kategori).filter(Boolean))];

  filterContainer.innerHTML = categories.map((cat, i) => `
    <button class="gallery-pill ${i === 0 ? 'active' : ''}" data-category="${cat}">
      ${cat}
    </button>
  `).join('');

  filterContainer.querySelectorAll('.gallery-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      filterContainer.querySelectorAll('.gallery-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      const cat = pill.getAttribute('data-category');
      const filtered = cat === 'Semua' ? items : items.filter(it => it.kategori === cat);
      renderGalleryGrid(filtered);
    });
  });
}

// Lightbox Modal
function openLightbox(index) {
  if (!currentGalleryItems || currentGalleryItems.length === 0) return;
  activeLightboxIndex = index;
  const item = currentGalleryItems[index];

  const modal = document.getElementById('galleryLightboxModal');
  const imgEl = document.getElementById('lightboxImg');
  const titleEl = document.getElementById('lightboxTitle');
  const metaEl = document.getElementById('lightboxMeta');
  const descEl = document.getElementById('lightboxDesc');
  const authorEl = document.getElementById('lightboxAuthor');

  if (!modal) return;

  imgEl.src = `data/gallery/${item.filename}`;
  titleEl.textContent = item.title;
  metaEl.innerHTML = `<span>📅 ${item.tanggal}</span> • <span>📍 ${item.lokasi}</span> • <span>🏷️ ${item.kategori}</span>`;
  descEl.textContent = item.deskripsi;
  authorEl.textContent = item.narasumber ? `Narasumber / Tim: ${item.narasumber}` : '';

  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  const modal = document.getElementById('galleryLightboxModal');
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
}

function nextLightbox() {
  if (!currentGalleryItems.length) return;
  activeLightboxIndex = (activeLightboxIndex + 1) % currentGalleryItems.length;
  openLightbox(activeLightboxIndex);
}

function prevLightbox() {
  if (!currentGalleryItems.length) return;
  activeLightboxIndex = (activeLightboxIndex - 1 + currentGalleryItems.length) % currentGalleryItems.length;
  openLightbox(activeLightboxIndex);
}

// Keyboard navigation
document.addEventListener('keydown', (e) => {
  const modal = document.getElementById('galleryLightboxModal');
  if (modal && modal.classList.contains('active')) {
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') nextLightbox();
    if (e.key === 'ArrowLeft') prevLightbox();
  }
});

window.loadGalleryData = loadGalleryData;
window.openLightbox = openLightbox;
window.closeLightbox = closeLightbox;
window.nextLightbox = nextLightbox;
window.prevLightbox = prevLightbox;
