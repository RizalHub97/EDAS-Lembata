/**
 * Map Engine Module (Leaflet)
 * Early Warning For Drougt Anticipation System (EDAS) Kab. Lembata
 * Stasiun Klimatologi BMKG & BPBD Lembata
 */

let mapInstance = null;
let geoJsonLayer = null;
let selectedLayer = null;
let allFeaturesCache = [];
let currentFilterKecamatan = 'ALL';
let currentFilterStatus = 'ALL';

function initMap() {
  if (mapInstance) return;

  // Lembata Center Coordinates: Lat: -8.45, Lon: 123.55
  mapInstance = L.map('map', {
    center: [-8.45, 123.55],
    zoom: 10,
    zoomControl: false,
    minZoom: 9,
    maxZoom: 17
  });

  window.mapInstance = mapInstance;

  // Custom Zoom Control at Top-Left
  L.control.zoom({ position: 'topleft' }).addTo(mapInstance);

  // Basemap Tiles
  const positron = L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; <a href="https://carto.com/">CARTO</a> &copy; BMKG & BPBD Lembata',
    maxZoom: 19
  });

  const osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors | BMKG'
  });

  const satellite = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    attribution: '&copy; Esri World Imagery | BMKG'
  });

  // Default to clean light positron positron.addTo(mapInstance)
  osm.addTo(mapInstance);

  // Basemap Control Layer
  const baseLayers = {
    "Peta Terang (Default)": positron,
    "OpenStreetMap": osm,
    "Satelit / Citra": satellite
  };
  L.control.layers(baseLayers, null, { position: 'topright', collapsed: true }).addTo(mapInstance);

  // Connect GeoJson Manager callback
  window.geoJsonManager.onDataLoaded((geojsonData, meta) => {
    renderGeoJsonOnMap(geojsonData, meta);
    updateDashboardMeta(meta);
    populateKecamatanDropdown(geojsonData);
  });
}

function getFeatureStyle(feature) {
  const p = feature.properties || {};
  const status = p.status || 'Tidak Ada Peringatan';
  let color = '#2a9d8f';
  let fillOpacity = 0.65;

  if (status === 'Awas') {
    color = '#cc0000';
    fillOpacity = 0.75;
  } else if (status === 'Siaga') {
    color = '#ff6600';
    fillOpacity = 0.70;
  } else if (status === 'Waspada') {
    color = '#ffcc00';
    fillOpacity = 0.68;
  } else {
    color = '#2a9d8f';
    fillOpacity = 0.58;
  }

  // Check filter visibility
  const isKecMatch = currentFilterKecamatan === 'ALL' || p.kecamatan === currentFilterKecamatan;
  const isStatMatch = currentFilterStatus === 'ALL' || p.status === currentFilterStatus;

  if (!isKecMatch || !isStatMatch) {
    return {
      fillColor: '#94a3b8',
      fillOpacity: 0.15,
      color: '#cbd5e1',
      weight: 0.8,
      dashArray: '2,2'
    };
  }

  return {
    fillColor: color,
    fillOpacity: fillOpacity,
    color: '#ffffff',
    weight: 1.6,
    opacity: 1
  };
}

function renderGeoJsonOnMap(geojson, meta) {
  if (!mapInstance) return;

  if (geoJsonLayer) {
    mapInstance.removeLayer(geoJsonLayer);
  }

  allFeaturesCache = geojson.features || [];

  geoJsonLayer = L.geoJSON(geojson, {
    style: getFeatureStyle,
    onEachFeature: (feature, layer) => {
      const p = feature.properties || {};

      // Hover Tooltip
      const statusClass = p.status === 'Awas' ? 'tt-awas' : (p.status === 'Siaga' ? 'tt-siaga' : (p.status === 'Waspada' ? 'tt-waspada' : 'tt-aman'));
      
      const tooltipContent = `
        <div class="map-tooltip-content">
          <div class="tt-header">
            <strong>${p.desa}</strong>
            <span class="tt-status ${statusClass}">${p.status}</span>
          </div>
          <div class="tt-body">
            <span>Kecamatan: <b>${p.kecamatan}</b></span>
            <span>Update: <b>${p.periode_dasarian}</b></span>
          </div>
        </div>
      `;

      layer.bindTooltip(tooltipContent, {
        sticky: true,
        direction: 'auto',
        className: 'custom-leaflet-tooltip'
      });

      // Events
      layer.on({
        mouseover: (e) => {
          if (selectedLayer !== layer) {
            const l = e.target;
            l.setStyle({
              weight: 3.2,
              color: '#0b376d',
              fillOpacity: 0.88
            });
            l.bringToFront();
          }
        },
        mouseout: (e) => {
          if (selectedLayer !== layer) {
            geoJsonLayer.resetStyle(e.target);
          }
        },
        click: (e) => {
          selectVillageLayer(layer, feature.properties);
        }
      });
    }
  }).addTo(mapInstance);

  // Zoom to Lembata bounds
  try {
    const bounds = geoJsonLayer.getBounds();
    if (bounds.isValid()) {
      mapInstance.fitBounds(bounds, { padding: [25, 25] });
    }
  } catch (err) {
    console.warn('Could not fit bounds:', err);
  }

  updateLegendCounts(meta.stats);
}

function selectVillageLayer(layer, properties) {
  if (selectedLayer) {
    geoJsonLayer.resetStyle(selectedLayer);
  }

  selectedLayer = layer;

  if (layer && layer.setStyle) {
    layer.setStyle({
      weight: 4.5,
      color: '#0b376d',
      fillOpacity: 0.92,
      dashArray: ''
    });
    layer.bringToFront();
  }

  // Open Right Info Panel (State B)
  if (window.infoPanelManager) {
    window.infoPanelManager.showVillageInfo(properties, layer);
  }
}

function resetMapHighlight() {
  if (selectedLayer && geoJsonLayer) {
    geoJsonLayer.resetStyle(selectedLayer);
    selectedLayer = null;
  }
}

window.resetMapHighlight = resetMapHighlight;

function updateDashboardMeta(meta) {
  const elTitle = document.getElementById('metaDasarianBadge');
  const elRange = document.getElementById('metaPeriodeTanggal');
  const elTotalDesa = document.getElementById('metaTotalDesa');

  if (elTitle) elTitle.textContent = meta.dasarian || 'Dasarian Terkini';
  if (elRange) elRange.textContent = meta.periode || 'Agustus 2026';
  if (elTotalDesa) elTotalDesa.textContent = `${meta.totalDesa || 151} Desa`;
}

function updateLegendCounts(stats) {
  if (!stats) return;

  const countAwas = document.getElementById('legendCountAwas');
  const countSiaga = document.getElementById('legendCountSiaga');
  const countWaspada = document.getElementById('legendCountWaspada');
  const countAman = document.getElementById('legendCountAman');
  const countTotal = document.getElementById('legendCountTotal');

  if (countAwas) countAwas.textContent = `${stats.awas} desa`;
  if (countSiaga) countSiaga.textContent = `${stats.siaga} desa`;
  if (countWaspada) countWaspada.textContent = `${stats.waspada} desa`;
  if (countAman) countAman.textContent = `${stats.aman} desa`;
  if (countTotal) countTotal.textContent = `Total: ${stats.total} desa`;
}

function populateKecamatanDropdown(geojson) {
  const select = document.getElementById('kecamatanFilterSelect');
  if (!select) return;

  const kecSet = new Set();
  geojson.features.forEach(f => {
    if (f.properties?.kecamatan) {
      kecSet.add(f.properties.kecamatan);
    }
  });

  const sortedKec = Array.from(kecSet).sort();

  select.innerHTML = `<option value="ALL">📍 Semua Kecamatan (9 Kecamatan)</option>` +
    sortedKec.map(kec => `<option value="${kec}">Kecamatan ${kec}</option>`).join('');
}

// Search and Filter Handlers
function filterByKecamatan(kecamatan) {
  currentFilterKecamatan = kecamatan;
  if (geoJsonLayer) {
    geoJsonLayer.setStyle(getFeatureStyle);
  }

  // Zoom to filtered features
  if (kecamatan !== 'ALL' && geoJsonLayer) {
    const matchingLayers = [];
    geoJsonLayer.eachLayer(layer => {
      if (layer.feature?.properties?.kecamatan === kecamatan) {
        matchingLayers.push(layer);
      }
    });
    if (matchingLayers.length > 0) {
      const group = L.featureGroup(matchingLayers);
      mapInstance.fitBounds(group.getBounds(), { padding: [30, 30], maxZoom: 12 });
    }
  } else if (geoJsonLayer) {
    mapInstance.fitBounds(geoJsonLayer.getBounds(), { padding: [25, 25] });
  }
}

function filterByStatus(status) {
  if (currentFilterStatus === status) {
    currentFilterStatus = 'ALL'; // toggle off
  } else {
    currentFilterStatus = status;
  }

  // Update visual legend active state
  document.querySelectorAll('.legend-row').forEach(row => {
    const rowStatus = row.getAttribute('data-status');
    if (currentFilterStatus === 'ALL' || rowStatus === currentFilterStatus) {
      row.classList.remove('dimmed');
    } else {
      row.classList.add('dimmed');
    }
  });

  if (geoJsonLayer) {
    geoJsonLayer.setStyle(getFeatureStyle);
  }
}

function searchVillage(query) {
  if (!query || !query.trim()) return;
  const q = query.trim().toLowerCase();

  let matchedLayer = null;
  let matchedProps = null;

  if (geoJsonLayer) {
    geoJsonLayer.eachLayer(layer => {
      const p = layer.feature?.properties || {};
      const desa = (p.desa || '').toLowerCase();
      if (desa === q || desa.includes(q)) {
        if (!matchedLayer) {
          matchedLayer = layer;
          matchedProps = p;
        }
      }
    });
  }

  if (matchedLayer && matchedProps) {
    selectVillageLayer(matchedLayer, matchedProps);
  } else {
    alert(`Desa "${query}" tidak ditemukan.`);
  }
}

// Reset map view to full Lembata bounds
function resetMapView() {
  if (mapInstance && geoJsonLayer) {
    mapInstance.fitBounds(geoJsonLayer.getBounds(), { padding: [25, 25] });
  }
  if (window.infoPanelManager) {
    window.infoPanelManager.closePanel();
  }
}

window.initMap = initMap;
window.filterByKecamatan = filterByKecamatan;
window.filterByStatus = filterByStatus;
window.searchVillage = searchVillage;
window.resetMapView = resetMapView;
