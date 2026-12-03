const fs = require('fs');
const path = require('path');

const galleryDir = path.join(__dirname, '../data/gallery');
const items = JSON.parse(fs.readFileSync(path.join(galleryDir, 'manifest.json'), 'utf8'));

const palettes = [
  { bg1: '#0b376d', bg2: '#1b4965', accent: '#238c42', icon: '📋', badge: 'FGD EDAS' },
  { bg1: '#1b4965', bg2: '#2b2d42', accent: '#e76f51', icon: '🔍', badge: 'SURVEI HTH' },
  { bg1: '#2a9d8f', bg2: '#264653', accent: '#e9c46a', icon: '🌾', badge: 'SOSIALISASI' },
  { bg1: '#0077b6', bg2: '#023e8a', accent: '#48cae4', icon: '🌧️', badge: 'POS HUJAN' },
  { bg1: '#3d348b', bg2: '#2b2d42', accent: '#f77f00', icon: '🏛️', badge: 'KONTINJENSI' },
  { bg1: '#0d3b66', bg2: '#003049', accent: '#52b788', icon: '💧', badge: 'INTERVENSI' }
];

items.forEach((item, i) => {
  const p = palettes[i % palettes.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
    <defs>
      <linearGradient id="grad${i}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${p.bg1}" />
        <stop offset="100%" stop-color="${p.bg2}" />
      </linearGradient>
      <pattern id="grid${i}" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="1"/>
      </pattern>
    </defs>
    
    <rect width="800" height="500" fill="url(#grad${i})" rx="16"/>
    <rect width="800" height="500" fill="url(#grid${i})" rx="16"/>
    
    <circle cx="720" cy="80" r="120" fill="rgba(255,255,255,0.04)" />
    <circle cx="80" cy="420" r="160" fill="rgba(255,255,255,0.03)" />
    <path d="M-20,400 Q200,320 450,420 T820,360 L820,500 L-20,500 Z" fill="rgba(0,0,0,0.25)"/>

    <rect x="40" y="38" width="180" height="36" rx="18" fill="${p.accent}" />
    <text x="130" y="62" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="800" fill="#ffffff" text-anchor="middle" letter-spacing="1.5">${p.badge}</text>
    
    <text x="760" y="62" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="600" fill="rgba(255,255,255,0.85)" text-anchor="end">${item.tanggal}</text>

    <g transform="translate(400, 200)">
      <circle cx="0" cy="0" r="65" fill="rgba(255,255,255,0.12)" stroke="${p.accent}" stroke-width="3"/>
      <text x="0" y="20" font-size="56" text-anchor="middle">${p.icon}</text>
    </g>

    <rect x="30" y="310" width="740" height="160" rx="14" fill="rgba(10, 25, 47, 0.85)" stroke="rgba(255,255,255,0.15)" stroke-width="1.5" />
    <text x="55" y="350" font-family="Segoe UI, Arial, sans-serif" font-size="19" font-weight="800" fill="#ffffff">${item.title.substring(0, 52)}${item.title.length > 52 ? '...' : ''}</text>
    <text x="55" y="380" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="600" fill="#a8dadc">Lokasi: ${item.lokasi} | Kategori: ${item.kategori}</text>
    <text x="55" y="410" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="rgba(255,255,255,0.85)">${item.deskripsi.substring(0, 105)}...</text>
    <text x="55" y="440" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700" fill="${p.accent}">Narasumber: ${item.narasumber}</text>
  </svg>`;

  fs.writeFileSync(path.join(galleryDir, item.filename), svg, 'utf8');
});

console.log('Successfully generated 6 SVG photography items!');
