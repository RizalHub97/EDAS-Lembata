/**
 * Papan Informasi (State B Panel) Module
 * Early Warning For Drought Anticipation System (EDAS) Kab. Lembata
 * Stasiun Klimatologi BMKG & BPBD Lembata
 */

class InfoPanelManager {
  constructor() {
    this.container = document.getElementById('infoPanel');
    this.mapContainer = document.getElementById('mapSection');
    this.appLayout = document.getElementById('mainAppContainer');
    this.closeBtn = document.getElementById('closePanelBtn');
    this.currentSelectedFeature = null;

    this.initEvents();
  }

  initEvents() {
    if (this.closeBtn) {
      this.closeBtn.addEventListener('click', () => {
        this.closePanel();
      });
    }

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen()) {
        this.closePanel();
      }
    });
  }

  isOpen() {
    return this.appLayout && this.appLayout.classList.contains('state-b-active');
  }

  showVillageInfo(properties, layer) {
    this.currentSelectedFeature = properties;

    // Elements
    const elDesa = document.getElementById('panelNamaDesa');
    const elKec = document.getElementById('panelKecamatan');
    const elStatusBadge = document.getElementById('panelStatusBadge');
    const elPenduduk = document.getElementById('panelJumlahPenduduk');
    const elRentan = document.getElementById('panelPendudukRentan');
    const elLuas = document.getElementById('panelLuas');
    const elSawah = document.getElementById('panelSawah');
    const elTanam = document.getElementById('panelTanam');
    const elDampakList = document.getElementById('panelDampakList');
    const elAksiList = document.getElementById('panelAksiList');
    const elPeriode = document.getElementById('panelPeriode');

    if (!elDesa) return;

    // Set texts
    elDesa.textContent = properties.desa || 'Desa';
    elKec.textContent = `Kecamatan ${properties.kecamatan || '-'}`;
    if (elPeriode) elPeriode.textContent = properties.periode_dasarian || 'Dasarian Terkini';

    // Status Badge
    const status = properties.status || 'Tidak Ada Peringatan';
    let badgeClass = 'status-tag-aman';
    let icon = '🟢';

    if (status === 'Awas') {
      badgeClass = 'status-tag-awas';
      icon = '🔴';
    } else if (status === 'Siaga') {
      badgeClass = 'status-tag-siaga';
      icon = '🟠';
    } else if (status === 'Waspada') {
      badgeClass = 'status-tag-waspada';
      icon = '🟡';
    }

    elStatusBadge.className = `status-pill-large ${badgeClass}`;
    elStatusBadge.innerHTML = `<span class="status-dot"></span> <strong>${status.toUpperCase()}</strong>`;

    // Metrics
    if (elPenduduk) elPenduduk.textContent = properties.jumlah_penduduk ? `${properties.jumlah_penduduk} jiwa` : '-';
    if (elRentan) elRentan.textContent = properties.penduduk_rentan ? `${properties.penduduk_rentan} jiwa` : '-';
    if (elLuas) elLuas.textContent = properties.luas_km2 ? `${properties.luas_km2} km²` : '-';
    if (elSawah) elSawah.textContent = properties.luas_sawah ? `${properties.luas_sawah} Ha` : '-';
    if (elTanam) elTanam.textContent = properties.luas_tanam ? `${properties.luas_tanam} Ha` : '-';

    // Impacts (Dampak)
    if (elDampakList) {
      const dampakArr = Array.isArray(properties.dampak) ? properties.dampak : [properties.dampak];
      if (dampakArr.length === 0 || !dampakArr[0]) {
        elDampakList.innerHTML = `<li class="no-data">Tidak ada catatan dampak spesifik.</li>`;
      } else {
        elDampakList.innerHTML = dampakArr.map((item, idx) => `
          <li class="dampak-item">
            <span class="item-num">${idx + 1}</span>
            <span class="item-text">${item}</span>
          </li>
        `).join('');
      }
    }

    // Actions (Aksi)
    if (elAksiList) {
      const aksiArr = Array.isArray(properties.aksi) ? properties.aksi : [properties.aksi];
      if (aksiArr.length === 0 || !aksiArr[0]) {
        elAksiList.innerHTML = `<li class="no-data">Lakukan pemantauan rutin dan penghematan air.</li>`;
      } else {
        elAksiList.innerHTML = aksiArr.map((item, idx) => `
          <li class="aksi-item">
            <span class="item-num action-num">${idx + 1}</span>
            <span class="item-text">${item}</span>
          </li>
        `).join('');
      }
    }

    // Switch layout to State B
    if (this.appLayout) {
      this.appLayout.classList.add('state-b-active');
    }

    // Trigger map resize smoothly
    if (window.mapInstance) {
      setTimeout(() => {
        window.mapInstance.invalidateSize({ animate: true });
        if (layer && layer.getBounds) {
          window.mapInstance.flyToBounds(layer.getBounds(), {
            padding: [40, 40],
            maxZoom: 13,
            duration: 0.8
          });
        }
      }, 250);
    }
  }

  closePanel() {
    if (this.appLayout) {
      this.appLayout.classList.remove('state-b-active');
    }
    this.currentSelectedFeature = null;

    // Reset map highlight if any
    if (window.resetMapHighlight) {
      window.resetMapHighlight();
    }

    // Resize map back to full width
    if (window.mapInstance) {
      setTimeout(() => {
        window.mapInstance.invalidateSize({ animate: true });
      }, 250);
    }
  }
}

window.infoPanelManager = new InfoPanelManager();
