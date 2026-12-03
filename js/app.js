/**
 * Main Application Module
 * Early Warning For Drought Anticipation System (EDAS) Kab. Lembata
 * Stasiun Klimatologi BMKG & BPBD Lembata
 */

document.addEventListener('DOMContentLoaded', async () => {
  initTabs();
  initPeriodSelector();
  initMapControls();
  initDragAndDropUpload();
  initLogosAutoCheck();

  // Initialize Map
  if (window.initMap) {
    window.initMap();
  }

  // Load initial GeoJSON
  if (window.geoJsonManager) {
    await window.geoJsonManager.init();
    populatePeriodSelector();
  }
});

// 1. Tab Navigation System
function initTabs() {
  const tabButtons = document.querySelectorAll('.nav-tab-btn');
  const tabPanes = document.querySelectorAll('.tab-content-pane');

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.getAttribute('data-tab');

      // Update active button & indicator
      tabButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Switch pane
      tabPanes.forEach(pane => {
        if (pane.id === targetTab) {
          pane.classList.add('active');
        } else {
          pane.classList.remove('active');
        }
      });

      // Special tab lifecycle triggers
      if (targetTab === 'tabBeranda') {
        if (window.mapInstance) {
          setTimeout(() => window.mapInstance.invalidateSize(), 150);
        }
      } else if (targetTab === 'tabGlosarium') {
        if (window.initGlossaryFilters) {
          window.initGlossaryFilters();
        }
      } else if (targetTab === 'tabFotografi') {
        if (window.loadGalleryData) {
          window.loadGalleryData();
        }
      }
    });
  });
}

// 2. Period Selector & GeoJSON Switcher
function initPeriodSelector() {
  const periodSelect = document.getElementById('periodSelect');
  if (!periodSelect) return;

  periodSelect.addEventListener('change', async (e) => {
    const selectedFile = e.target.value;
    if (selectedFile && window.geoJsonManager) {
      // Close info panel if open
      if (window.infoPanelManager) {
        window.infoPanelManager.closePanel();
      }
      await window.geoJsonManager.loadGeoJsonFile(selectedFile);
    }
  });
}

function populatePeriodSelector() {
  const periodSelect = document.getElementById('periodSelect');
  if (!periodSelect || !window.geoJsonManager) return;

  const files = window.geoJsonManager.availableFiles;
  periodSelect.innerHTML = files.map(f => `
    <option value="${f.file}" ${f.file === window.geoJsonManager.currentFileName ? 'selected' : ''}>
      ${f.name || f.file}
    </option>
  `).join('');
}

// 3. Map Controls (Search, Kecamatan Filter, Legend Filter, Reset)
function initMapControls() {
  // Search input & button
  const searchInput = document.getElementById('villageSearchInput');
  const searchBtn = document.getElementById('villageSearchBtn');

  if (searchBtn && searchInput) {
    searchBtn.addEventListener('click', () => {
      window.searchVillage(searchInput.value);
    });

    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        window.searchVillage(searchInput.value);
      }
    });
  }

  // Kecamatan Select
  const kecSelect = document.getElementById('kecamatanFilterSelect');
  if (kecSelect) {
    kecSelect.addEventListener('change', (e) => {
      window.filterByKecamatan(e.target.value);
    });
  }

  // Legend Item Click Filters
  const legendRows = document.querySelectorAll('.legend-row');
  legendRows.forEach(row => {
    row.addEventListener('click', () => {
      const status = row.getAttribute('data-status');
      window.filterByStatus(status);
    });
  });

  // Reset Map View Button
  const resetBtn = document.getElementById('resetMapBtn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      if (kecSelect) kecSelect.value = 'ALL';
      window.filterByKecamatan('ALL');
      window.filterByStatus('ALL');
      window.resetMapView();
    });
  }
}

// 4. Drag & Drop & Upload Feature for 10-day GeoJSON Updates
function initDragAndDropUpload() {
  const uploadBtn = document.getElementById('uploadGeojsonBtn');
  const fileInput = document.getElementById('geojsonFileInput');
  const dropzoneModal = document.getElementById('uploadModal');
  const closeDropzoneBtn = document.getElementById('closeUploadModalBtn');
  const dropArea = document.getElementById('dragDropArea');

  if (uploadBtn && fileInput) {
    uploadBtn.addEventListener('click', () => {
      if (dropzoneModal) {
        dropzoneModal.classList.add('active');
      } else {
        fileInput.click();
      }
    });
  }

  if (closeDropzoneBtn && dropzoneModal) {
    closeDropzoneBtn.addEventListener('click', () => {
      dropzoneModal.classList.remove('active');
    });
  }

  if (fileInput) {
    fileInput.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (file) {
        await handleUploadedGeoJson(file);
      }
    });
  }

  if (dropArea) {
    ['dragenter', 'dragover'].forEach(eventName => {
      dropArea.addEventListener(eventName, (e) => {
        e.preventDefault();
        dropArea.classList.add('drag-hover');
      }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
      dropArea.addEventListener(eventName, (e) => {
        e.preventDefault();
        dropArea.classList.remove('drag-hover');
      }, false);
    });

    dropArea.addEventListener('drop', async (e) => {
      const dt = e.dataTransfer;
      const file = dt.files[0];
      if (file) {
        await handleUploadedGeoJson(file);
      }
    });
  }
}

async function handleUploadedGeoJson(file) {
  if (!file.name.endsWith('.geojson') && !file.name.endsWith('.json')) {
    alert('Harap pilih file dengan format .geojson atau .json');
    return;
  }

  try {
    const parsed = await window.geoJsonManager.loadFromUserFile(file);
    const dropzoneModal = document.getElementById('uploadModal');
    if (dropzoneModal) dropzoneModal.classList.remove('active');

    // Add option to period dropdown
    const periodSelect = document.getElementById('periodSelect');
    if (periodSelect) {
      const opt = document.createElement('option');
      opt.value = file.name;
      opt.textContent = `📁 ${file.name} (File Upload Baru)`;
      opt.selected = true;
      periodSelect.insertBefore(opt, periodSelect.firstChild);
    }

    // Switch to Beranda
    document.querySelector('.nav-tab-btn[data-tab="tabBeranda"]')?.click();

    showToast(`✅ Berhasil memuat ${parsed.features.length} desa dari file "${file.name}"!`);
  } catch (err) {
    alert('Terjadi kesalahan saat memproses GeoJSON: ' + err.message);
  }
}

// 5. Logo auto-check & fallback
function initLogosAutoCheck() {
  const logoBmkg = document.getElementById('headerLogoBmkg');
  const logoBpbd = document.getElementById('headerLogoBpbd');

  if (logoBmkg) {
    logoBmkg.onerror = () => {
      logoBmkg.src = 'data/logos/bmkg.svg';
    };
  }

  if (logoBpbd) {
    logoBpbd.onerror = () => {
      logoBpbd.src = 'data/logos/bpbd.svg';
    };
  }
}

// Toast notification helper
function showToast(msg) {
  let toast = document.getElementById('appToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'appToast';
    toast.className = 'app-toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
  }, 4000);
}

window.showToast = showToast;
