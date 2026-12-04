// ============================================================
// ASET 8 TEMA UNIK KYWALLET
// (Warna, Maskot SVG, Wallpaper SVG, Ikon Navigasi, Animasi)
// ============================================================

window.KYWALLET_LOGO_SVG = `<svg viewBox="0 0 48 48" width="22" height="22" fill="none">
  <defs>
    <linearGradient id="kwGrad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#38bdf8"/>
      <stop offset="100%" stop-color="#6366f1"/>
    </linearGradient>
  </defs>
  <rect x="3" y="3" width="42" height="42" rx="12" fill="url(#kwGrad)"/>
  <circle cx="24" cy="14" r="6" fill="#fbbf24"/>
  <rect x="10" y="16" width="28" height="22" rx="6" fill="#ffffff"/>
  <path d="M16 22v10M16 27l5-5M18 26l4 6" stroke="#0284c7" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="27" y="23" width="12" height="8" rx="4" fill="#0284c7"/>
  <circle cx="31" cy="27" r="1.8" fill="#38bdf8"/>
</svg>`;

window.TRANSITION_EFFECTS = {
  auto: { id: 'auto', name: 'Ikuti Tema Aktif', css: null },
  'fade-slide': { id: 'fade-slide', name: '1. Halus Naik (Fade Slide)', css: 'anim-fade-slide 0.28s cubic-bezier(0.22, 1, 0.36, 1)' },
  'cyber-glitch': { id: 'cyber-glitch', name: '2. Cyber Glitch', css: 'anim-cyber-glitch 0.28s cubic-bezier(0.16, 1, 0.3, 1)' },
  'spring-pop': { id: 'spring-pop', name: '3. Pegas Membal (Spring Pop)', css: 'anim-spring-pop 0.32s cubic-bezier(0.34, 1.56, 0.64, 1)' },
  'glass-morph': { id: 'glass-morph', name: '4. Kaca Cair (Glass Morph)', css: 'anim-glass-morph 0.28s cubic-bezier(0.22, 1, 0.36, 1)' },
  'pocket-pop': { id: 'pocket-pop', name: '5. Kantong Ajaib (Pocket Pop)', css: 'anim-pocket-pop 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)' },
  'dino-hop': { id: 'dino-hop', name: '6. Lompat Ceria (Dino Hop)', css: 'anim-dino-hop 0.32s cubic-bezier(0.34, 1.56, 0.64, 1)' },
  'cozy-float': { id: 'cozy-float', name: '7. Melayang Lembut (Cozy Float)', css: 'anim-cozy-float 0.3s cubic-bezier(0.22, 1, 0.36, 1)' },
  'anime-slash': { id: 'anime-slash', name: '8. Anime Slash (Samping)', css: 'anim-anime-slash 0.28s cubic-bezier(0.22, 1, 0.36, 1)' }
};

window.THEMES = {
  cyber: {
    id: 'cyber',
    name: 'Tema Cyber',
    desc: 'Neon futuristik, wallpaper kota cyber & transisi glitch',
    swatch: 'linear-gradient(135deg, #060714, #00f5d4, #ff2a85)',
    statusBar: '#060714',
    isLightContent: true,
    mascotSvg: `<svg viewBox="0 0 40 40" width="26" height="26" fill="none">
      <polygon points="20,4 35,12 35,28 20,36 5,28 5,12" stroke="#060714" stroke-width="2.5" fill="#00f5d4"/>
      <path d="M13 18h14M15 24h10" stroke="#060714" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="15" cy="14" r="2" fill="#ff2a85"/>
      <circle cx="25" cy="14" r="2" fill="#ff2a85"/>
    </svg>`,
    wallpaperSvg: `<svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="cySky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#050614"/>
          <stop offset="65%" stop-color="#110b2e"/>
          <stop offset="100%" stop-color="#071a2b"/>
        </linearGradient>
        <linearGradient id="cySun" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ff2a85" stop-opacity="0.42"/>
          <stop offset="100%" stop-color="#00f5d4" stop-opacity="0.08"/>
        </linearGradient>
      </defs>
      <rect width="400" height="800" fill="url(#cySky)"/>
      <circle cx="200" cy="460" r="130" fill="url(#cySun)"/>
      <path d="M0 640 L0 510 L40 510 L40 460 L80 460 L80 540 L120 540 L120 420 L165 420 L165 520 L210 520 L210 440 L255 440 L255 500 L300 500 L300 410 L350 410 L350 530 L400 530 L400 640 Z" fill="#090d24" stroke="#00f5d4" stroke-opacity="0.28" stroke-width="1.5"/>
      <path d="M0 640 H400 M0 675 H400 M0 715 H400 M0 760 H400" stroke="#ff2a85" stroke-opacity="0.22" stroke-width="1"/>
      <path d="M40 640 L-20 800 M120 640 L60 800 M200 640 L200 800 M280 640 L340 800 M360 640 L420 800" stroke="#00f5d4" stroke-opacity="0.22" stroke-width="1"/>
    </svg>`,
    navIcons: {
      home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 21 9 21 21 3 21 3 9"/><polyline points="9 21 9 13 15 13 15 21"/></svg>`,
      transactions: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16M4 12h10M4 18h14"/><circle cx="19" cy="12" r="2"/></svg>`,
      budget: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 22 8 22 16 12 22 2 16 2 8"/><circle cx="12" cy="12" r="3"/></svg>`,
      savings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="6" width="18" height="14" rx="2"/><path d="M8 6V4h8v2M12 11v4M10 13h4"/></svg>`,
      settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l2.2 3.8 4.3.7-3 3.2.6 4.3L12 13l-4.1 2 .6-4.3-3-3.2 4.3-.7z"/><circle cx="12" cy="19" r="2"/></svg>`
    },
    ambientType: 'cyber'
  },

  klasik: {
    id: 'klasik',
    name: 'Tema Klasik',
    desc: 'Buku kas elegan, wallpaper ornamen emas & krem',
    swatch: 'linear-gradient(135deg, #f6f1e7, #1b4332, #b08938)',
    statusBar: '#f6f1e7',
    isLightContent: false,
    mascotSvg: `<svg viewBox="0 0 40 40" width="26" height="26" fill="none">
      <rect x="8" y="6" width="24" height="28" rx="4" fill="#fffdf8" stroke="#b08938" stroke-width="2.2"/>
      <path d="M14 14h12M14 20h12M14 26h8" stroke="#1b4332" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="28" cy="28" r="5" fill="#b08938"/>
    </svg>`,
    wallpaperSvg: `<svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice">
      <rect width="400" height="800" fill="#f6f1e7"/>
      <rect x="16" y="16" width="368" height="768" rx="24" fill="none" stroke="#b08938" stroke-opacity="0.22" stroke-width="2"/>
      <circle cx="200" cy="400" r="180" fill="none" stroke="#1b4332" stroke-opacity="0.06" stroke-width="2"/>
      <circle cx="200" cy="400" r="130" fill="none" stroke="#b08938" stroke-opacity="0.1" stroke-width="1.5" stroke-dasharray="6 6"/>
      <path d="M0 680 Q100 620 200 680 T400 680 L400 800 L0 800 Z" fill="#1b4332" fill-opacity="0.06"/>
    </svg>`,
    navIcons: {
      home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M9 21v-7h6v7"/></svg>`,
      transactions: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>`,
      budget: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 3v9l6 3"/></svg>`,
      savings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
      settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>`
    },
    ambientType: 'klasik'
  },

  fullcolor: {
    id: 'fullcolor',
    name: 'Tema Fullcolor',
    desc: 'Penuh warna ceria, wallpaper gelombang pop & pegas',
    swatch: 'linear-gradient(135deg, #ff595e, #ffca3a, #8ac926, #1982c4)',
    statusBar: '#fff8f0',
    isLightContent: false,
    mascotSvg: `<svg viewBox="0 0 40 40" width="26" height="26" fill="none">
      <circle cx="20" cy="20" r="15" fill="#ffca3a"/>
      <circle cx="14" cy="16" r="3" fill="#ff595e"/>
      <circle cx="26" cy="16" r="3" fill="#1982c4"/>
      <path d="M13 24c2 4 12 4 14 0" stroke="#1e1b4b" stroke-width="2.6" stroke-linecap="round"/>
    </svg>`,
    wallpaperSvg: `<svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice">
      <rect width="400" height="800" fill="#fff8f0"/>
      <circle cx="60" cy="120" r="95" fill="#ff595e" fill-opacity="0.14"/>
      <circle cx="350" cy="240" r="110" fill="#ffca3a" fill-opacity="0.2"/>
      <circle cx="90" cy="520" r="120" fill="#1982c4" fill-opacity="0.12"/>
      <path d="M0 660 C120 590 260 730 400 640 L400 800 L0 800 Z" fill="#8ac926" fill-opacity="0.16"/>
      <path d="M0 720 C140 660 280 770 400 700 L400 800 L0 800 Z" fill="#ec4899" fill-opacity="0.14"/>
    </svg>`,
    navIcons: {
      home: `<svg viewBox="0 0 24 24" fill="currentColor" opacity="0.9"><path d="M12 3l9 8h-3v9h-5v-5h-2v5H6v-9H3z"/></svg>`,
      transactions: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M7 7h10M7 12h10M7 17h6"/><circle cx="18" cy="17" r="2" fill="currentColor"/></svg>`,
      budget: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="3" y="4" width="18" height="16" rx="4"/><path d="M8 14v-3M12 14V8M16 14v-5"/></svg>`,
      savings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 3l3 6 6 1-4.5 4.2 1 6.3L12 17.5 6.5 20.5l1-6.3L3 10l6-1z"/></svg>`,
      settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/></svg>`
    },
    ambientType: 'fullcolor'
  },

  'liquid-glass': {
    id: 'liquid-glass',
    name: 'Tema Liquid Glass',
    desc: 'Kaca buram transparan, wallpaper aurora cair & morph',
    swatch: 'linear-gradient(135deg, #0c1428, #60a5fa, #c084fc)',
    statusBar: '#0c1428',
    isLightContent: true,
    mascotSvg: `<svg viewBox="0 0 40 40" width="26" height="26" fill="none">
      <path d="M20 5C20 5 31 17 31 24a11 11 0 1 1-22 0c0-7 11-19 11-19z" fill="rgba(255,255,255,0.85)"/>
      <path d="M15 24a5 5 0 0 0 5 5" stroke="#60a5fa" stroke-width="2.4" stroke-linecap="round"/>
    </svg>`,
    wallpaperSvg: `<svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="lg1" cx="25%" cy="20%" r="55%">
          <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#0c1428" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="lg2" cx="80%" cy="60%" r="60%">
          <stop offset="0%" stop-color="#a855f7" stop-opacity="0.42"/>
          <stop offset="100%" stop-color="#0c1428" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="400" height="800" fill="#0c1428"/>
      <rect width="400" height="800" fill="url(#lg1)"/>
      <rect width="400" height="800" fill="url(#lg2)"/>
      <path d="M-40 520 Q160 400 440 560" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="2"/>
      <path d="M-40 580 Q180 460 440 620" fill="none" stroke="rgba(96,165,250,0.16)" stroke-width="1.5"/>
    </svg>`,
    navIcons: {
      home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg>`,
      transactions: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4"/></svg>`,
      budget: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>`,
      savings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 3s6 6.5 6 11a6 6 0 1 1-12 0c0-4.5 6-11 6-11z"/></svg>`,
      settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="3.5"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4"/></svg>`
    },
    ambientType: 'liquid-glass'
  },

  doraemon: {
    id: 'doraemon',
    name: 'Tema Doraemon',
    desc: 'Biru langit, wallpaper awan & kantong ajaib',
    swatch: 'linear-gradient(135deg, #0096d6, #ffffff, #ffd700)',
    statusBar: '#e6f6ff',
    isLightContent: false,
    mascotSvg: `<svg viewBox="0 0 40 40" width="26" height="26" fill="none">
      <circle cx="20" cy="20" r="15" fill="#0096d6"/>
      <circle cx="20" cy="22" r="11.5" fill="#ffffff"/>
      <circle cx="16.5" cy="15" r="3" fill="#ffffff" stroke="#0c3559" stroke-width="1.4"/>
      <circle cx="23.5" cy="15" r="3" fill="#ffffff" stroke="#0c3559" stroke-width="1.4"/>
      <circle cx="17" cy="15.5" r="1.1" fill="#0c3559"/>
      <circle cx="23" cy="15.5" r="1.1" fill="#0c3559"/>
      <circle cx="20" cy="19" r="2.2" fill="#e53e3e"/>
      <path d="M13 24c2 4 12 4 14 0" stroke="#0c3559" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="20" cy="31.5" r="3" fill="#ffd700" stroke="#0c3559" stroke-width="1.3"/>
    </svg>`,
    wallpaperSvg: `<svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="dorSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#bfeaff"/>
          <stop offset="100%" stop-color="#e6f6ff"/>
        </linearGradient>
      </defs>
      <rect width="400" height="800" fill="url(#dorSky)"/>
      <g fill="#ffffff" fill-opacity="0.75">
        <circle cx="70" cy="140" r="32"/><circle cx="105" cy="135" r="38"/><circle cx="140" cy="145" r="28"/>
        <circle cx="270" cy="250" r="30"/><circle cx="305" cy="242" r="40"/><circle cx="342" cy="254" r="28"/>
      </g>
      <path d="M0 650 Q120 590 240 650 T400 630 L400 800 L0 800 Z" fill="#0096d6" fill-opacity="0.15"/>
      <circle cx="320" cy="690" r="38" fill="#ffd700" fill-opacity="0.22"/>
    </svg>`,
    navIcons: {
      home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><circle cx="12" cy="12" r="9"/><path d="M7 13a5 5 0 0 0 10 0H7z"/></svg>`,
      transactions: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><path d="M4 7h16M4 12h16M4 17h10"/><circle cx="18" cy="17" r="2.5"/></svg>`,
      budget: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><path d="M12 3a7 7 0 0 0-7 7v4l-2 2h18l-2-2v-4a7 7 0 0 0-7-7z"/><circle cx="12" cy="19" r="2"/></svg>`,
      savings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><path d="M5 11a7 7 0 0 0 14 0H5z"/><path d="M12 4v3M8 5l1 2M16 5l-1 2"/></svg>`,
      settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.5"/></svg>`
    },
    ambientType: 'doraemon'
  },

  naylong: {
    id: 'naylong',
    name: 'Tema Naylong',
    desc: 'Dino kuning gemoy, wallpaper bukit cerah & bintang',
    swatch: 'linear-gradient(135deg, #fde047, #fbbf24, #fb923c)',
    statusBar: '#fffbeb',
    isLightContent: false,
    mascotSvg: `<svg viewBox="0 0 40 40" width="26" height="26" fill="none">
      <circle cx="20" cy="21" r="14" fill="#fde047"/>
      <path d="M12 10l4-4 3 4 4-4 3 4" fill="#fb923c"/>
      <circle cx="15" cy="19" r="2" fill="#5c3a14"/>
      <circle cx="25" cy="19" r="2" fill="#5c3a14"/>
      <circle cx="12" cy="23" r="2.4" fill="#fb7185" opacity="0.7"/>
      <circle cx="28" cy="23" r="2.4" fill="#fb7185" opacity="0.7"/>
      <path d="M16 25c2 2.5 6 2.5 8 0" stroke="#5c3a14" stroke-width="2" stroke-linecap="round"/>
    </svg>`,
    wallpaperSvg: `<svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice">
      <rect width="400" height="800" fill="#fffbeb"/>
      <circle cx="320" cy="130" r="70" fill="#fde047" fill-opacity="0.45"/>
      <path d="M0 640 Q100 560 220 640 T400 620 L400 800 L0 800 Z" fill="#fef08a" fill-opacity="0.55"/>
      <path d="M0 700 Q150 640 280 710 T400 690 L400 800 L0 800 Z" fill="#fb923c" fill-opacity="0.16"/>
      <ellipse cx="85" cy="670" rx="28" ry="34" fill="#ffffff" fill-opacity="0.6" stroke="#f59e0b" stroke-opacity="0.25" stroke-width="2"/>
    </svg>`,
    navIcons: {
      home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 11l8-7 8 7v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><circle cx="12" cy="14" r="2.5"/></svg>`,
      transactions: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 9h8M8 13h8M8 17h4"/></svg>`,
      budget: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 2l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17l-5.9 3 1.2-6.5L2.5 8.9 9.1 8z"/></svg>`,
      savings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><ellipse cx="12" cy="13" rx="7" ry="8"/><path d="M9 12l2 2 4-4"/></svg>`,
      settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/></svg>`
    },
    ambientType: 'naylong'
  },

  'bubu-dudu': {
    id: 'bubu-dudu',
    name: 'Tema Bubu Dudu',
    desc: 'Beruang pastel imut, wallpaper awan pink & hati',
    swatch: 'linear-gradient(135deg, #fff5f7, #f472b6, #8d6e63)',
    statusBar: '#fff5f7',
    isLightContent: false,
    mascotSvg: `<svg viewBox="0 0 40 40" width="26" height="26" fill="none">
      <circle cx="11" cy="12" r="4.5" fill="#8d6e63"/>
      <circle cx="29" cy="12" r="4.5" fill="#8d6e63"/>
      <circle cx="20" cy="22" r="13" fill="#ffffff" stroke="#8d6e63" stroke-width="2"/>
      <circle cx="15.5" cy="20" r="1.8" fill="#4a3228"/>
      <circle cx="24.5" cy="20" r="1.8" fill="#4a3228"/>
      <circle cx="12.5" cy="23.5" r="2.2" fill="#f472b6" opacity="0.7"/>
      <circle cx="27.5" cy="23.5" r="2.2" fill="#f472b6" opacity="0.7"/>
      <path d="M18 24.5c1 1.5 3 1.5 4 0" stroke="#4a3228" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`,
    wallpaperSvg: `<svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice">
      <rect width="400" height="800" fill="#fff5f7"/>
      <circle cx="80" cy="180" r="90" fill="#fbcfe8" fill-opacity="0.4"/>
      <circle cx="330" cy="340" r="110" fill="#fce7f3" fill-opacity="0.75"/>
      <path d="M0 640 Q100 580 200 640 T400 640 L400 800 L0 800 Z" fill="#f9a8d4" fill-opacity="0.22"/>
      <path d="M0 710 Q140 660 280 710 T400 700 L400 800 L0 800 Z" fill="#8d6e63" fill-opacity="0.1"/>
    </svg>`,
    navIcons: {
      home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-4.5-9-9.5C1.5 7.5 4.5 4 8 4c2 0 3.3 1 4 2.2C12.7 5 14 4 16 4c3.5 0 6.5 3.5 5 7.5-2 5-9 9.5-9 9.5z"/></svg>`,
      transactions: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="5"/><path d="M8 10h8M8 14h5"/></svg>`,
      budget: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg>`,
      savings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 10a6 6 0 1 1 12 0c0 5-6 10-6 10S6 15 6 10z"/><circle cx="12" cy="10" r="2"/></svg>`,
      settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="12" r="4"/><circle cx="16" cy="12" r="4"/></svg>`
    },
    ambientType: 'bubu-dudu'
  },

  anime: {
    id: 'anime',
    name: 'Tema Anime',
    desc: 'Langit senja ungu, wallpaper Gunung Fuji & sakura',
    swatch: 'linear-gradient(135deg, #170f26, #ff6b9d, #a855f7)',
    statusBar: '#170f26',
    isLightContent: true,
    mascotSvg: `<svg viewBox="0 0 40 40" width="26" height="26" fill="none">
      <path d="M20 4l4 11 11 4-11 4-4 11-4-11-11-4 11-4z" fill="#ff6b9d"/>
      <circle cx="20" cy="19" r="4" fill="#fdf4ff"/>
    </svg>`,
    wallpaperSvg: `<svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="anSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#170f26"/>
          <stop offset="60%" stop-color="#31174d"/>
          <stop offset="100%" stop-color="#581c5c"/>
        </linearGradient>
      </defs>
      <rect width="400" height="800" fill="url(#anSky)"/>
      <circle cx="300" cy="160" r="54" fill="#ff6b9d" fill-opacity="0.28"/>
      <circle cx="316" cy="148" r="48" fill="#1b102d"/>
      <path d="M30 680 L185 470 L215 470 L370 680 Z" fill="#24163b" stroke="#ff6b9d" stroke-opacity="0.25" stroke-width="1.5"/>
      <path d="M160 502 L185 470 L215 470 L240 502 L220 494 L200 508 L180 494 Z" fill="#fdf4ff" fill-opacity="0.24"/>
      <path d="M0 675 Q200 630 400 685 L400 800 L0 800 Z" fill="#140b24"/>
    </svg>`,
    navIcons: {
      home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z"/></svg>`,
      transactions: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16M7 12h13M4 18h12"/></svg>`,
      budget: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v18M3 12h18"/><circle cx="12" cy="12" r="7"/></svg>`,
      savings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21c-4-3-8-6.5-8-11a5 5 0 0 1 8-3.8A5 5 0 0 1 20 10c0 4.5-4 8-8 11z"/></svg>`,
      settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>`
    },
    ambientType: 'anime'
  }
};

window.renderThemeWallpaper = function (themeId) {
  const wp = document.getElementById('theme-wallpaper');
  if (!wp) return;
  const theme = window.THEMES[themeId] || window.THEMES['liquid-glass'];
  wp.innerHTML = theme.wallpaperSvg || '';
};

window.renderThemeAmbient = function (themeId) {
  const container = document.getElementById('theme-ambient');
  if (!container) return;
  container.innerHTML = '';

  const theme = window.THEMES[themeId] || window.THEMES['liquid-glass'];
  const type = theme.ambientType;

  if (type === 'liquid-glass') {
    const orbs = [
      { top: '8%', left: '-10%', size: 220, bg: 'rgba(59,130,246,0.22)' },
      { top: '45%', left: '55%', size: 250, bg: 'rgba(168,85,247,0.2)' },
      { top: '75%', left: '10%', size: 190, bg: 'rgba(6,182,212,0.2)' }
    ];
    orbs.forEach((o, i) => {
      const el = document.createElement('div');
      el.className = 'ambient-particle orb';
      el.style.cssText = `top:${o.top};left:${o.left};width:${o.size}px;height:${o.size}px;background:${o.bg};animation-delay:${i * 1.5}s;`;
      container.appendChild(el);
    });
    for (let i = 0; i < 8; i++) {
      const el = document.createElement('div');
      el.className = 'ambient-particle';
      el.textContent = i % 2 === 0 ? '💧' : '✦';
      el.style.cssText = `left:${8 + i * 11}%;font-size:13px;color:#93c5fd;animation:float-up-soft ${8 + (i % 4)}s linear ${i * 0.8}s infinite;`;
      container.appendChild(el);
    }
  } else if (type === 'klasik') {
    const icons = ['🪙', '✒️', '✦', '📜'];
    for (let i = 0; i < 10; i++) {
      const el = document.createElement('div');
      el.className = 'ambient-particle';
      el.textContent = icons[i % icons.length];
      el.style.cssText = `left:${6 + i * 9}%;font-size:${13 + (i % 3) * 2}px;color:#b08938;opacity:0.45;animation:float-up-soft ${9 + (i % 4)}s linear ${i * 0.7}s infinite;`;
      container.appendChild(el);
    }
  } else if (type === 'anime') {
    for (let i = 0; i < 14; i++) {
      const el = document.createElement('div');
      el.className = 'ambient-particle';
      el.textContent = i % 3 === 0 ? '✦' : (i % 3 === 1 ? '🌸' : '🌙');
      const left = Math.random() * 96;
      const dur = 6 + Math.random() * 6;
      const delay = Math.random() * 6;
      el.style.cssText = `left:${left}%;font-size:${12 + (i % 3) * 4}px;color:#ff6b9d;animation:fall-drift ${dur}s linear ${delay}s infinite;`;
      container.appendChild(el);
    }
  } else if (type === 'bubu-dudu') {
    for (let i = 0; i < 12; i++) {
      const el = document.createElement('div');
      el.className = 'ambient-particle';
      el.textContent = i % 2 === 0 ? '💗' : '🐾';
      const left = Math.random() * 92;
      const dur = 7 + Math.random() * 5;
      const delay = Math.random() * 5;
      el.style.cssText = `left:${left}%;font-size:${13 + (i % 3) * 3}px;animation:float-up-soft ${dur}s ease-in ${delay}s infinite;`;
      container.appendChild(el);
    }
  } else if (type === 'naylong') {
    for (let i = 0; i < 12; i++) {
      const el = document.createElement('div');
      el.className = 'ambient-particle';
      el.textContent = i % 3 === 0 ? '⭐' : (i % 3 === 1 ? '🥚' : '✨');
      el.style.cssText = `left:${5 + i * 8}%;font-size:${12 + (i % 3) * 4}px;animation:float-up-soft ${7 + (i % 4)}s linear ${i * 0.6}s infinite;`;
      container.appendChild(el);
    }
  } else if (type === 'doraemon') {
    for (let i = 0; i < 10; i++) {
      const el = document.createElement('div');
      el.className = 'ambient-particle';
      el.textContent = i % 2 === 0 ? '🔔' : '☁️';
      el.style.cssText = `left:${Math.random() * 92}%;font-size:${14 + (i % 3) * 4}px;animation:float-up-soft ${8 + Math.random() * 5}s linear ${Math.random() * 5}s infinite;`;
      container.appendChild(el);
    }
  } else if (type === 'fullcolor') {
    const colors = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93'];
    const icons = ['★', '●', '◆', '▲'];
    for (let i = 0; i < 12; i++) {
      const el = document.createElement('div');
      el.className = 'ambient-particle';
      el.textContent = icons[i % icons.length];
      el.style.cssText = `left:${6 + i * 8}%;font-size:${14 + (i % 3) * 4}px;color:${colors[i % colors.length]};opacity:0.42;animation:float-up-soft ${7 + (i % 5)}s linear ${i * 0.5}s infinite;`;
      container.appendChild(el);
    }
  } else if (type === 'cyber') {
    const icons = ['◈', '⚡', '✦', '⬡'];
    for (let i = 0; i < 12; i++) {
      const el = document.createElement('div');
      el.className = 'ambient-particle';
      el.textContent = icons[i % icons.length];
      el.style.cssText = `left:${5 + i * 8}%;font-size:${12 + (i % 3) * 3}px;color:${i % 2 === 0 ? '#00f5d4' : '#ff2a85'};animation:float-up-soft ${6 + (i % 4)}s linear ${i * 0.5}s infinite;`;
      container.appendChild(el);
    }
  }
};
