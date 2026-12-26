// --- Inline Monochrome SVG Icons ---
const SVG_ICONS = {
  sun: '<svg class="sl-icon sl-icon-md" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>',
  moon: '<svg class="sl-icon sl-icon-md" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
  check: '<svg class="sl-icon sl-icon-sm" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>',
  info: '<svg class="sl-icon sl-icon-sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
  error: '<svg class="sl-icon sl-icon-sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>'
};

// --- Theme & Analytics Subsystem ---
let currentTheme = 'dark';

function trackEvent(eventName, eventData = {}) {
  if (window.umami && typeof window.umami.track === 'function') {
    try {
      window.umami.track(eventName, eventData);
    } catch (err) {}
  }
}

function updateThemeButton(theme) {
  const toggleBtns = document.querySelectorAll('.theme-toggle-btn');
  toggleBtns.forEach(toggleBtn => {
    if (theme === 'light') {
      toggleBtn.innerHTML = SVG_ICONS.moon;
      toggleBtn.setAttribute('title', 'Switch to Dark Theme');
      toggleBtn.setAttribute('aria-label', 'Switch to Dark Theme');
    } else {
      toggleBtn.innerHTML = SVG_ICONS.sun;
      toggleBtn.setAttribute('title', 'Switch to Light Theme');
      toggleBtn.setAttribute('aria-label', 'Switch to Light Theme');
    }
  });
}

function applyTheme(theme) {
  currentTheme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  if (document.body) {
    document.body.setAttribute('data-theme', theme);
  }

  try {
    localStorage.setItem('theme', theme);
  } catch (e) {
    try {
      sessionStorage.setItem('theme', theme);
    } catch (e2) {}
  }

  updateThemeButton(theme);

  if (typeof window.onThemeChange === 'function') {
    try {
      window.onThemeChange(theme);
    } catch (e) {}
  }
}

function isLocalDevHost() {
  return window.location.protocol === 'file:' ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1';
}

function isTrustedSoftwearOrigin(origin) {
  if (origin === 'https://softwear-lab.github.io') return true;
  if (window.location.origin && window.location.origin !== 'null' && origin === window.location.origin) return true;
  if (window.location.protocol === 'file:' && origin === 'null') return true;
  if (isLocalDevHost() && /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(origin)) return true;
  return false;
}

function getSoftwearParentTargetOrigin() {
  if (window.location.origin && window.location.origin !== 'null') {
    return window.location.origin;
  }
  return window.location.protocol === 'file:' ? '*' : 'https://softwear-lab.github.io';
}

function toggleTheme() {
  const targetTheme = currentTheme === 'light' ? 'dark' : 'light';
  trackEvent('toggle-theme', { theme: targetTheme });
  applyTheme(targetTheme);

  try {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: 'theme-change', theme: targetTheme }, getSoftwearParentTargetOrigin());
    }
  } catch (e) {}
}

function initTheme() {
  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem('theme') || sessionStorage.getItem('theme');
  } catch (e) {}

  if (savedTheme === 'light' || savedTheme === 'dark') {
    applyTheme(savedTheme);
  } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
    applyTheme('light');
  } else {
    applyTheme('dark');
  }
}

window.applyTheme = applyTheme;
window.toggleTheme = toggleTheme;
window.trackEvent = trackEvent;
window.initTheme = initTheme;

function setupThemeListeners() {
  initTheme();
  document.querySelectorAll('.theme-toggle-btn').forEach(btn => {
    btn.onclick = toggleTheme;
  });
}

// --- Bilingual EN / PL Localization Subsystem ---
const SCANNER_I18N = {
  en: {
    setup: 'Setup',
    change: 'Change',
    patternType: 'Pattern Type',
    typePunchcard: 'Punchcard',
    typeCrossStitch: 'Cross Stitch',
    typeFilet: 'Filet',
    gridSize: 'Grid Size',
    cols: 'Cols',
    rows: 'Rows',
    autoDetectBtn: 'Auto-Detect & Tune',
    fineTune: 'Fine-Tune',
    autoAdjustSliders: 'Auto-Adjust Sliders',
    thresholdPunchcard: 'Scan Threshold',
    thresholdCrossStitch: 'Ink Darkness Threshold',
    thresholdFilet: 'Fill Darkness Threshold',
    samplingWidth: 'Sampling Width',
    markSensitivity: 'Mark Sensitivity',
    fillCoverage: 'Fill Coverage',
    borderInsetMargin: 'Border Inset Margin',
    autoEnhanceContrast: 'Auto-Enhance Contrast',
    invertPolarity: 'Invert Polarity (Light on Dark)',
    downloadPng: 'Download Scanned PNG',
    openInChartGen: 'Open in Chart Generator',
    help: 'Help',
    dropPrimary: 'Drop a photo, click to upload, or paste (Ctrl+V)',
    dropSecondary: 'Auto-detects corners, grid size & threshold locally in your browser',
    trySample: 'or try a sample 24×40 punchcard',
    viewSplit: 'Split View',
    viewSource: 'Source',
    viewPreview: 'Preview',
    gridlines: 'Gridlines',
    editModeActive: 'Edit Mode Active',
    undo: 'Undo',
    redo: 'Redo',
    resetToScan: 'Reset to Scan',
    scannedPreview: 'Scanned pattern preview',
    exportOptions: 'Export options',
    exportMirrorKh930: 'Mirror PNG/BMP (KH-930)',
    pngModeLabel: 'PNG style',
    pngModeBitmap: '1:1 Bitmap',
    pngModeGrid: 'Visual Grid',
    exportBmp: '1-bit BMP',
    exportSvg: 'Chart SVG',
    copyPng: 'Copy PNG',
    exportStencil: '1:1 Punchcard Stencil SVG (24-st)',
    downloadGridPng: 'Download Visual Grid PNG',
    tipMargin: 'Insets cell sampling inward so printed chart gridlines are not mistaken for dark stitches.',
    tipAutoEnhance: 'Evens out directional lighting shadows and boosts dim photos before thresholding.',
    tipInvert: 'Enable for bright punched holes over a white desk, or white marks on dark background.',
    tipMirror: 'Flips 1:1 PNG & 1-bit BMP horizontally for Brother KH-930 knitting (purl side faces you). Numbered Chart SVG stays right-side-up.',
    helpTitle: 'How to Use Punchcard Scanner',
    helpTabGuide: 'Guide',
    helpTabTips: 'Shortcuts & Tips',
    helpStep1Title: 'Pick Pattern Type & Upload',
    helpStep1Body: 'Choose <strong>Punchcard</strong> (punched holes), <strong>Cross Stitch</strong> (X/marks in squares), or <strong>Filet</strong> (solid squares), then drop, paste (<code>Ctrl+V</code>), or select a photo. Corners, grid dimensions, and thresholds auto-detect locally and your session auto-saves across reloads.',
    helpStep2Title: 'Check Alignment, Rotate & Grid Size',
    helpStep2Body: 'Use the <strong>Rotate 90&deg;</strong> button if your photo is sideways, drag the TL, TR, BL, BR corner pins on <strong>Source</strong>, or adjust <strong>Cols / Rows</strong>. Switch to <strong>Source</strong> view for full-width alignment.',
    helpStep3Title: 'Fine-Tune & Edit Stitches',
    helpStep3Body: 'Expand <strong>Fine-Tune</strong> to adjust threshold, sampling width/margin, <strong>Auto-Enhance Contrast</strong> (for shadowed photos), or <strong>Invert Polarity</strong>. Click or drag cells in <strong>Preview</strong> to toggle stitches (<code>Ctrl+Z</code> / <code>Ctrl+Shift+Z</code>).',
    helpStep4Title: 'Export or Open in Chart Generator',
    helpStep4Body: 'Download a 1:1 PNG or expand <strong>Export options</strong> for <strong>KH-930 Mirror</strong>, true <strong>1-bit BMP</strong> (img2track / AYAB), numbered <strong>Chart SVG</strong>, <strong>Visual Grid PNG</strong>, printable <strong>1:1 24-st Punchcard Stencil SVG</strong>, or click <strong>Open in Chart Generator</strong> inside the Hub.',
    helpShortcutsHeading: 'Keyboard Shortcuts',
    scPaste: 'Paste a photo or screenshot directly from clipboard',
    scUndo: 'Undo manual cell edit in Preview',
    scRedo: 'Redo manual cell edit in Preview',
    scHelp: 'Open or close this Help modal',
    scEsc: 'Close Help modal or mobile drawer',
    helpMachineHeading: 'Brother KH-930 / KR-850 & AYAB Tips',
    tipMachine1: '<strong>True 1-bit BMP:</strong> Exports an uncompressed 1bpp Windows BMP accepted natively by <code>img2track</code> and <code>AYAB</code>.',
    tipMachine2: '<strong>KH-930 Mirror:</strong> Enable <strong>Mirror PNG/BMP (KH-930)</strong> for asymmetrical motifs or text so the finished knit side matches your original card.',
    tipMachine3: '<strong>1:1 Physical Punchcard Stencil:</strong> For 24-column cards, export the <strong>1:1 Punchcard Stencil SVG</strong> and print at 100% scale (4.5 mm &times; 5.0 mm Brother pitch + tractor holes) to punch fresh Mylar cards.',
    helpFaqHeading: 'Troubleshooting',
    faq1: '<strong>Uneven shadows across card:</strong> Expand <strong>Fine-Tune</strong> and enable <strong>Auto-Enhance Contrast</strong> to normalize illumination before thresholding.',
    faq2: '<strong>White holes on bright table:</strong> Place dark paper behind physical punchcards, or toggle <strong>Invert Polarity (Light on Dark)</strong>.',
    toastRotated: 'Rotated photo 90° clockwise',
    toastPasted: 'Pasted image from clipboard',
    toastRestored: 'Restored previous scan session',
    toastSentToChartGen: 'Sent scanned chart to Knitting Chart Generator',
    toastCopiedPng: 'Copied 1-to-1 PNG to clipboard',
    toastCopyFailed: 'Clipboard copy unsupported in this browser',
    toastStencilNon24: 'Brother stencil requires 24 columns (currently {cols}) — adjust Cols to 24 or use Chart SVG.'
  },
  pl: {
    setup: 'Ustawienia',
    change: 'Zmień',
    patternType: 'Typ Wzoru',
    typePunchcard: 'Karta',
    typeCrossStitch: 'Haft krzyż.',
    typeFilet: 'Siatkowy',
    gridSize: 'Rozmiar Siatki',
    cols: 'Kol.',
    rows: 'Rz.',
    autoDetectBtn: 'Wykryj i Dopasuj',
    fineTune: 'Dostrajanie',
    autoAdjustSliders: 'Auto-Dopasuj Suwaki',
    thresholdPunchcard: 'Próg Skanowania',
    thresholdCrossStitch: 'Próg Ciemności Tuszu',
    thresholdFilet: 'Próg Wypełnienia',
    samplingWidth: 'Promień Próbkowania',
    markSensitivity: 'Czułość Znaków',
    fillCoverage: 'Pokrycie Kratki',
    borderInsetMargin: 'Margines Od Siatki',
    autoEnhanceContrast: 'Auto-Kontrast (Cienie)',
    invertPolarity: 'Odwróć Polaryzację (Jasne na Ciemnym)',
    downloadPng: 'Pobierz PNG 1-bit',
    downloadGridPng: 'Pobierz Siatkę PNG',
    openInChartGen: 'Otwórz w Generatorze Schematów',
    help: 'Pomoc',
    dropPrimary: 'Upuść zdjęcie, kliknij aby wgrać lub wklej (Ctrl+V)',
    dropSecondary: 'Automatycznie wykrywa rogi, rozmiar siatki i próg lokalnie w przeglądarce',
    trySample: 'lub wypróbuj przykładową kartę 24×40',
    viewSplit: 'Podzielony',
    viewSource: 'Źródło',
    viewPreview: 'Podgląd',
    gridlines: 'Siatka',
    editModeActive: 'Tryb Edycji Aktywny',
    undo: 'Cofnij',
    redo: 'Ponów',
    resetToScan: 'Resetuj do Skanu',
    scannedPreview: 'Podgląd zeskanowanego wzoru',
    exportOptions: 'Opcje eksportu',
    exportMirrorKh930: 'Lustro PNG/BMP (KH-930)',
    pngModeLabel: 'Styl PNG',
    pngModeBitmap: 'Bitmapa 1:1',
    pngModeGrid: 'Siatka z Nr',
    exportBmp: 'BMP 1-bit',
    exportSvg: 'Schemat SVG',
    copyPng: 'Kopiuj PNG',
    exportStencil: 'Szablon Karty 1:1 SVG (24 ocz.)',
    tipMargin: 'Wsuwa obszar próbkowania do wnętrza kratki, aby linie siatki nie były mylone z oczkami.',
    tipAutoEnhance: 'Wyrównuje nierówne cienie i rozciąga kontrast słabych zdjęć przed skanowaniem.',
    tipInvert: 'Włącz dla jasnych dziurek na białym stole lub jasnych symboli na ciemnym tle.',
    tipMirror: 'Odbija PNG 1:1 i BMP 1-bit w poziomie dla maszyny Brother KH-930. Numerowany schemat SVG pozostaje nieodbity.',
    helpTitle: 'Jak Używać Skanera Kart',
    helpTabGuide: 'Instrukcja',
    helpTabTips: 'Skróty i Wskazówki',
    helpStep1Title: 'Wybierz Typ Wzoru i Wgraj Zdjęcie',
    helpStep1Body: 'Wybierz <strong>Kartę</strong> (dziurki), <strong>Haft krzyżykowy</strong> (znaki w kratkach) lub <strong>Siatkowy</strong> (wypełnione kratki), a następnie upuść, wklej (<code>Ctrl+V</code>) lub wybierz zdjęcie. Rogi, wymiary i progi wykrywane są automatycznie, a sesja zapisuje się lokalnie.',
    helpStep2Title: 'Sprawdź Dopasowanie, Obrót i Wymiary',
    helpStep2Body: 'Użyj przycisku <strong>Obrót 90&deg;</strong> dla zdjęć bokiem, przeciągnij pinezki TL, TR, BL, BR na panelu <strong>Źródło</strong> lub popraw <strong>Kol. / Rz.</strong>.',
    helpStep3Title: 'Dostrój i Edytuj Oczka',
    helpStep3Body: 'Rozwiń <strong>Dostrajanie</strong>, aby zmienić próg, promień/margines, <strong>Auto-Kontrast</strong> (dla zdjęć w cieniu) lub <strong>Odwróć Polaryzację</strong>. Kliknij lub przeciągnij kratki w <strong>Podglądzie</strong>, aby ręcznie przełączać oczka (<code>Ctrl+Z</code> / <code>Ctrl+Shift+Z</code>).',
    helpStep4Title: 'Eksportuj lub Otwórz w Generatorze',
    helpStep4Body: 'Pobierz PNG 1:1 lub rozwiń <strong>Opcje eksportu</strong>: <strong>Lustro KH-930</strong>, <strong>BMP 1-bit</strong> (img2track / AYAB), <strong>Schemat SVG</strong>, <strong>Siatkę PNG</strong>, szablon <strong>Karty 1:1 SVG (24 ocz.)</strong> lub kliknij <strong>Otwórz w Generatorze Schematów</strong>.',
    helpShortcutsHeading: 'Skróty Klawiszowe',
    scPaste: 'Wklej zdjęcie lub zrzut ekranu prosto ze schowka',
    scUndo: 'Cofnij ręczną edycję kratki w Podglądzie',
    scRedo: 'Ponów ręczną edycję kratki w Podglądzie',
    scHelp: 'Otwórz lub zamknij okno Pomocy',
    scEsc: 'Zamknij okno Pomocy lub panel mobilny',
    helpMachineHeading: 'Wskazówki Brother KH-930 / KR-850 i AYAB',
    tipMachine1: '<strong>Prawdziwe BMP 1-bit:</strong> Eksportuje nieskompresowany 1-bitowy plik Windows BMP akceptowany bezpośrednio przez <code>img2track</code> i <code>AYAB</code>.',
    tipMachine2: '<strong>Lustro KH-930:</strong> Włącz <strong>Lustro PNG/BMP (KH-930)</strong> dla asymetrycznych wzorów lub napisów, aby prawa strona dzianiny zgadzała się z kartą.',
    tipMachine3: '<strong>Szablon Karty 1:1:</strong> Dla kart 24-kolumnowych pobierz <strong>Szablon Karty 1:1 SVG</strong> i wydrukuj w skali 100% (rozstaw 4,5 &times; 5,0 mm + otwory prowadzące).',
    helpFaqHeading: 'Rozwiązywanie Problemów',
    faq1: '<strong>Nierówne cienie na karcie:</strong> Rozwiń <strong>Dostrajanie</strong> i włącz <strong>Auto-Kontrast (Cienie)</strong>.',
    faq2: '<strong>Jasne dziurki na jasnym stole:</strong> Podłóż ciemną kartkę pod kartę perforowaną lub włącz <strong>Odwróć Polaryzację</strong>.',
    toastRotated: 'Obrócono zdjęcie o 90° w prawo',
    toastPasted: 'Wklejono obraz ze schowka',
    toastRestored: 'Przywrócono poprzednią sesję skanowania',
    toastSentToChartGen: 'Wysłano skan do Generatora Schematów',
    toastCopiedPng: 'Skopiowano PNG 1:1 do schowka',
    toastCopyFailed: 'Kopiowanie obrazu nie jest wspierane w tej przeglądarce',
    toastStencilNon24: 'Szablon Brother wymaga 24 kolumn (obecnie {cols}) — zmień Kol. na 24 lub użyj Schematu SVG.'
  }
};

let currentScannerLang = 'en';

function tScanner(key) {
  const dict = SCANNER_I18N[currentScannerLang] || SCANNER_I18N.en;
  return dict[key] || SCANNER_I18N.en[key] || key;
}

function applyScannerLanguage(lang, broadcast = false) {
  const normalized = lang === 'pl' ? 'pl' : 'en';
  currentScannerLang = normalized;
  document.documentElement.lang = normalized;

  try {
    localStorage.setItem('softwear-lang', normalized);
  } catch (e) {}

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = tScanner(key);
  });
  document.querySelectorAll('[data-i18n-html]').forEach(el => {
    const key = el.getAttribute('data-i18n-html');
    if (key) el.innerHTML = tScanner(key);
  });
  document.querySelectorAll('[data-tip-i18n]').forEach(el => {
    const key = el.getAttribute('data-tip-i18n');
    if (key) el.setAttribute('data-tip', tScanner(key));
  });

  document.querySelectorAll('.lang-toggle-btn').forEach(btn => {
    btn.textContent = normalized.toUpperCase();
    btn.title = normalized === 'pl' ? 'Switch to English (EN)' : 'Przełącz na Polski (PL)';
  });

  if (typeof window.onScannerLangChange === 'function') {
    try { window.onScannerLangChange(normalized); } catch (e) {}
  }

  if (broadcast) {
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'lang-change', lang: normalized }, getSoftwearParentTargetOrigin());
      }
    } catch (e) {}
  }
}

function toggleScannerLanguage() {
  applyScannerLanguage(currentScannerLang === 'pl' ? 'en' : 'pl', true);
}

function initScannerLanguage() {
  let saved = 'en';
  try {
    const stored = localStorage.getItem('softwear-lang');
    if (stored === 'en' || stored === 'pl') saved = stored;
  } catch (e) {}
  applyScannerLanguage(saved, false);
  document.querySelectorAll('.lang-toggle-btn').forEach(btn => {
    btn.onclick = toggleScannerLanguage;
  });
}

window.applyScannerLanguage = applyScannerLanguage;
window.toggleScannerLanguage = toggleScannerLanguage;

window.addEventListener('storage', (e) => {
  if (e.key === 'theme' && (e.newValue === 'light' || e.newValue === 'dark')) {
    applyTheme(e.newValue);
  } else if (e.key === 'softwear-lang' && (e.newValue === 'en' || e.newValue === 'pl')) {
    applyScannerLanguage(e.newValue, false);
  }
});

window.addEventListener('message', (e) => {
  if (!isTrustedSoftwearOrigin(e.origin)) return;
  if (!e.data) return;
  if (e.data.type === 'theme-change' && (e.data.theme === 'light' || e.data.theme === 'dark')) {
    applyTheme(e.data.theme);
  } else if (e.data.type === 'lang-change' && (e.data.lang === 'en' || e.data.lang === 'pl')) {
    applyScannerLanguage(e.data.lang, false);
  }
});

initTheme();
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    setupThemeListeners();
    initScannerLanguage();
  });
} else {
  setupThemeListeners();
  initScannerLanguage();
}
window.addEventListener('load', setupThemeListeners);

// ==========================================================================
// Main Punchcard Scanner Application
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
  window.onThemeChange = () => {
    if (digiImage && typeof drawDigitizerOverlay === 'function') {
      drawDigitizerOverlay();
    }
  };

  // --- State Variables ---
  let digiImage = null;
  let digiHandles = [];
  let activeDigiHandle = -1;
  let digitizedGrid = [];
  let isEdited = false;
  let isDrawing = false;
  let drawValue = 0;
  let openDrawer = null;
  let closeDrawer = null;
  let currentPatternType = 'punchcard';
  let currentImageDataUrl = null;
  let currentFileName = 'punchcard-photo.png';
  let currentFileSize = 0;
  let isRestoringSession = false;

  // Edit Mode Undo / Redo History
  const MAX_HISTORY = 50;
  let undoStack = [];
  let redoStack = [];
  let strokeSnapshot = null;
  let strokeChanged = false;

  const cloneGrid = (grid) => grid.map(row => row.slice());

  const updateHasImageState = () => {
    const sectionImport = document.getElementById('section-import');
    if (digiImage) {
      document.body.classList.add('has-image');
      if (sectionImport) sectionImport.classList.add('has-image');
    } else {
      document.body.classList.remove('has-image');
      if (sectionImport) sectionImport.classList.remove('has-image');
    }
  };
  updateHasImageState();

  // --- DOM Elements ---
  const digiDropZone = document.getElementById('digitizer-drop-zone');
  const digiFileInput = document.getElementById('digitizer-file-input');
  const sourceCanvasContainer = document.getElementById('source-canvas-container');
  const digiSrcPlaceholder = document.getElementById('digi-src-placeholder');
  const digiColsInput = document.getElementById('digi-cols');
  const digiRowsInput = document.getElementById('digi-rows');
  const digiThresholdSlider = document.getElementById('digi-threshold-slider');
  const digiThresholdVal = document.getElementById('digi-threshold-val');
  const digiRadiusSlider = document.getElementById('digi-radius-slider');
  const digiRadiusVal = document.getElementById('digi-radius-val');

  const patternTypeCards = document.querySelectorAll('.pattern-type-option');
  const patternTypeRadios = document.querySelectorAll('input[name="pattern-type"]');
  const lblThreshold = document.getElementById('lbl-threshold');
  const controlRadius = document.getElementById('control-radius');
  const controlSensitivity = document.getElementById('control-sensitivity');
  const controlCoverage = document.getElementById('control-coverage');
  const controlMargin = document.getElementById('control-margin');
  const digiSensitivitySlider = document.getElementById('digi-sensitivity-slider');
  const digiSensitivityVal = document.getElementById('digi-sensitivity-val');
  const digiCoverageSlider = document.getElementById('digi-coverage-slider');
  const digiCoverageVal = document.getElementById('digi-coverage-val');
  const digiMarginSlider = document.getElementById('digi-margin-slider');
  const digiMarginVal = document.getElementById('digi-margin-val');
  const chkAutoEnhance = document.getElementById('chk-auto-enhance');
  const chkInvert = document.getElementById('chk-invert');

  const canvasDigiSource = document.getElementById('canvas-digitizer-source');
  const canvasDigiPreview = document.getElementById('canvas-digitizer-preview');
  const btnDownloadDigitized = document.getElementById('btn-download-digitized');
  const btnDownloadBmp = document.getElementById('btn-download-bmp');
  const btnDownloadSvg = document.getElementById('btn-download-svg');
  const btnCopyPng = document.getElementById('btn-copy-png');
  const btnDownloadStencil = document.getElementById('btn-download-stencil');
  const chkExportMirror = document.getElementById('chk-export-mirror');
  const btnSendToChartGen = document.getElementById('btn-send-to-chartgen');
  const btnRotateImage = document.getElementById('btn-rotate-image');
  const btnTrySample = document.getElementById('btn-try-sample');
  let activePngStyle = 'bitmap';

  function setExportButtonsDisabled(disabled) {
    [btnDownloadDigitized, btnDownloadBmp, btnDownloadSvg, btnCopyPng, btnDownloadStencil, btnSendToChartGen].forEach(btn => {
      if (btn) btn.disabled = disabled;
    });
  }

  function updatePrimaryDownloadLabel() {
    const lbl = document.getElementById('btn-download-digitized-label');
    if (lbl) lbl.textContent = activePngStyle === 'grid' ? tScanner('downloadGridPng') : tScanner('downloadPng');
  }

  const toast = document.getElementById('toast');
  const editModeStatus = document.getElementById('edit-mode-status');
  const btnResetScan = document.getElementById('btn-reset-scan');
  const btnUndoEdit = document.getElementById('btn-undo-edit');
  const btnRedoEdit = document.getElementById('btn-redo-edit');
  const chkGridlines = document.getElementById('chk-gridlines');
  const btnAutoDetect = document.getElementById('btn-auto-detect');
  const btnAutoTune = document.getElementById('btn-auto-tune');
  const exportDimNote = document.getElementById('export-dim-note');
  const workspaceDimBadge = document.getElementById('workspace-dim-badge');
  const visualizerGrid = document.getElementById('visualizer-grid');

  function updateThresholdLabelForType(type) {
    if (!lblThreshold) return;
    if (type === 'cross_stitch') lblThreshold.textContent = tScanner('thresholdCrossStitch');
    else if (type === 'filet') lblThreshold.textContent = tScanner('thresholdFilet');
    else lblThreshold.textContent = tScanner('thresholdPunchcard');
  }

  window.onScannerLangChange = () => {
    updateThresholdLabelForType(currentPatternType);
    updatePrimaryDownloadLabel();
  };
  updateThresholdLabelForType(currentPatternType);

  function updateDimensionReadouts() {
    const cols = parseInt(digiColsInput ? digiColsInput.value : 24) || 24;
    const rows = parseInt(digiRowsInput ? digiRowsInput.value : 60) || 60;
    if (exportDimNote) exportDimNote.textContent = `1-bit B&W · ${cols}×${rows} px`;
    if (workspaceDimBadge) workspaceDimBadge.textContent = `${cols} × ${rows} px`;
  }
  updateDimensionReadouts();

  function updateHistoryButtons() {
    if (btnUndoEdit) btnUndoEdit.disabled = undoStack.length === 0;
    if (btnRedoEdit) btnRedoEdit.disabled = redoStack.length === 0;
  }

  function clearHistory() {
    undoStack = [];
    redoStack = [];
    strokeSnapshot = null;
    strokeChanged = false;
    updateHistoryButtons();
  }

  function undoEdit() {
    if (!isEdited || undoStack.length === 0) return;
    redoStack.push(cloneGrid(digitizedGrid));
    digitizedGrid = undoStack.pop();
    drawGridToCanvas(digitizedGrid, canvasDigiPreview);
    applyPreviewZoom(previewZoom);
    updateHistoryButtons();
    scheduleSessionSave();
  }

  function redoEdit() {
    if (!isEdited || redoStack.length === 0) return;
    undoStack.push(cloneGrid(digitizedGrid));
    digitizedGrid = redoStack.pop();
    drawGridToCanvas(digitizedGrid, canvasDigiPreview);
    applyPreviewZoom(previewZoom);
    updateHistoryButtons();
    scheduleSessionSave();
  }

  if (btnUndoEdit) btnUndoEdit.addEventListener('click', undoEdit);
  if (btnRedoEdit) btnRedoEdit.addEventListener('click', redoEdit);

  // Keyboard shortcuts for Undo / Redo in Edit Mode
  window.addEventListener('keydown', (e) => {
    const tag = document.activeElement ? document.activeElement.tagName : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!isEdited) return;

    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === 'z' && !e.shiftKey) {
      e.preventDefault();
      undoEdit();
    } else if (mod && ((e.key.toLowerCase() === 'z' && e.shiftKey) || e.key.toLowerCase() === 'y')) {
      e.preventDefault();
      redoEdit();
    }
  });

  // --- Workspace Layout Switcher (Split / Source / Preview) ---
  const viewSwitchBtns = document.querySelectorAll('.view-switch-btn');
  viewSwitchBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const layout = btn.getAttribute('data-layout');
      if (!layout || !visualizerGrid) return;
      visualizerGrid.setAttribute('data-layout', layout);
      viewSwitchBtns.forEach(b => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      requestAnimationFrame(() => {
        if (digiImage) applySourceZoom(sourceZoom);
        if (digitizedGrid && digitizedGrid.length > 0) applyPreviewZoom(previewZoom);
      });
    });
  });

  // --- Canvas Zoom Controls ---
  let sourceZoom = 1.0;
  let previewZoom = 1.0;

  const btnZoomOutSource = document.getElementById('btn-zoom-out-source');
  const btnZoomInSource = document.getElementById('btn-zoom-in-source');
  const zoomValSource = document.getElementById('zoom-val-source');

  const btnZoomOutPreview = document.getElementById('btn-zoom-out-preview');
  const btnZoomInPreview = document.getElementById('btn-zoom-in-preview');
  const zoomValPreview = document.getElementById('zoom-val-preview');

  function updateZoomButtonStates() {
    const hasSource = Boolean(digiImage);
    if (btnZoomOutSource) btnZoomOutSource.disabled = !hasSource || sourceZoom <= 0.5;
    if (btnZoomInSource) btnZoomInSource.disabled = !hasSource || sourceZoom >= 3.0;
    if (zoomValSource) zoomValSource.style.pointerEvents = hasSource ? 'auto' : 'none';

    const hasGrid = Boolean(digitizedGrid && digitizedGrid.length > 0);
    if (btnZoomOutPreview) btnZoomOutPreview.disabled = !hasGrid || previewZoom <= 0.5;
    if (btnZoomInPreview) btnZoomInPreview.disabled = !hasGrid || previewZoom >= 3.0;
    if (zoomValPreview) zoomValPreview.style.pointerEvents = hasGrid ? 'auto' : 'none';
  }

  function getCanvasFitDimensions(canvas) {
    if (!canvas || !canvas.width || !canvas.height) return { width: 320, height: 420 };
    const container = canvas.parentElement;
    const padX = 28;
    const padY = 28;
    const availW = Math.max(140, (container && container.clientWidth ? container.clientWidth - padX : 400));
    const availH = Math.max(140, (container && container.clientHeight ? container.clientHeight - padY : 440));
    const scale = Math.min(availW / canvas.width, availH / canvas.height);
    return {
      width: Math.max(20, Math.round(canvas.width * scale)),
      height: Math.max(20, Math.round(canvas.height * scale))
    };
  }

  function applySourceZoom(newZoom) {
    sourceZoom = Math.max(0.5, Math.min(3.0, Math.round(newZoom * 100) / 100));
    if (canvasDigiSource && canvasDigiSource.width && canvasDigiSource.height) {
      const fit = getCanvasFitDimensions(canvasDigiSource);
      canvasDigiSource.style.width = `${Math.round(fit.width * sourceZoom)}px`;
      canvasDigiSource.style.height = `${Math.round(fit.height * sourceZoom)}px`;
    }
    if (zoomValSource) zoomValSource.textContent = `${Math.round(sourceZoom * 100)}%`;
    updateZoomButtonStates();
  }

  function applyPreviewZoom(newZoom) {
    previewZoom = Math.max(0.5, Math.min(3.0, Math.round(newZoom * 100) / 100));
    if (canvasDigiPreview && canvasDigiPreview.width && canvasDigiPreview.height) {
      const fit = getCanvasFitDimensions(canvasDigiPreview);
      canvasDigiPreview.style.width = `${Math.round(fit.width * previewZoom)}px`;
      canvasDigiPreview.style.height = `${Math.round(fit.height * previewZoom)}px`;
    }
    if (zoomValPreview) zoomValPreview.textContent = `${Math.round(previewZoom * 100)}%`;
    updateZoomButtonStates();
  }

  window.addEventListener('resize', () => {
    if (digiImage) applySourceZoom(sourceZoom);
    if (digitizedGrid && digitizedGrid.length > 0) applyPreviewZoom(previewZoom);
  });

  if (btnZoomOutSource) btnZoomOutSource.addEventListener('click', () => applySourceZoom(sourceZoom - 0.25));
  if (btnZoomInSource) btnZoomInSource.addEventListener('click', () => applySourceZoom(sourceZoom + 0.25));
  if (zoomValSource) zoomValSource.addEventListener('click', () => applySourceZoom(1.0));

  if (btnZoomOutPreview) btnZoomOutPreview.addEventListener('click', () => applyPreviewZoom(previewZoom - 0.25));
  if (btnZoomInPreview) btnZoomInPreview.addEventListener('click', () => applyPreviewZoom(previewZoom + 0.25));
  if (zoomValPreview) zoomValPreview.addEventListener('click', () => applyPreviewZoom(1.0));

  if (canvasDigiSource && canvasDigiSource.parentElement) {
    canvasDigiSource.parentElement.addEventListener('wheel', (e) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        if (!digiImage) return;
        applySourceZoom(sourceZoom + (e.deltaY < 0 ? 0.25 : -0.25));
      }
    }, { passive: false });
  }

  if (canvasDigiPreview && canvasDigiPreview.parentElement) {
    canvasDigiPreview.parentElement.addEventListener('wheel', (e) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        if (!digitizedGrid || digitizedGrid.length === 0) return;
        applyPreviewZoom(previewZoom + (e.deltaY < 0 ? 0.25 : -0.25));
      }
    }, { passive: false });
  }

  updateZoomButtonStates();

  // --- Drag & Drop File Selection (Sidebar + Source Canvas) ---
  const wireDropTarget = (el) => {
    if (!el) return;
    el.addEventListener('dragover', (e) => {
      e.preventDefault();
      el.classList.add('drag-over');
    });
    el.addEventListener('dragleave', () => {
      el.classList.remove('drag-over');
    });
    el.addEventListener('drop', (e) => {
      e.preventDefault();
      el.classList.remove('drag-over');
      if (e.dataTransfer.files.length > 0 && !isEdited) {
        handleDigitizerFile(e.dataTransfer.files[0]);
      }
    });
  };

  wireDropTarget(digiDropZone);
  wireDropTarget(sourceCanvasContainer);

  if (digiSrcPlaceholder && digiFileInput) {
    digiSrcPlaceholder.addEventListener('click', () => {
      digiFileInput.click();
    });
  }

  digiFileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
      handleDigitizerFile(e.target.files[0]);
    }
  });

  // --- Pattern Type Switching & Tuning Handlers ---
  const emptyPatternPills = document.querySelectorAll('.empty-pattern-pill');
  const fineTuneBadge = document.getElementById('fine-tune-badge');

  function updateFineTuneBadge() {
    if (!fineTuneBadge) return;
    let count = 0;
    if (chkAutoEnhance && chkAutoEnhance.checked) count++;
    if (chkInvert && chkInvert.checked) count++;
    if (count > 0) {
      fineTuneBadge.textContent = String(count);
      fineTuneBadge.classList.remove('hidden');
    } else {
      fineTuneBadge.classList.add('hidden');
    }
  }
  updateFineTuneBadge();

  function setPatternType(newType, opts = {}) {
    const force = Boolean(opts.force);
    const silent = Boolean(opts.silent);
    if (!force && newType === currentPatternType) return;
    currentPatternType = newType;

    patternTypeCards.forEach(card => {
      const isMatch = card.getAttribute('data-type') === newType;
      card.classList.toggle('active', isMatch);
      const radio = card.querySelector('input[type="radio"]');
      if (radio) radio.checked = isMatch;
    });

    emptyPatternPills.forEach(pill => {
      const isMatch = pill.getAttribute('data-type') === newType;
      pill.classList.toggle('active', isMatch);
      pill.setAttribute('aria-checked', isMatch ? 'true' : 'false');
    });

    updateThresholdLabelForType(newType);

    if (newType === 'punchcard') {
      if (controlRadius) controlRadius.classList.remove('hidden');
      if (controlSensitivity) controlSensitivity.classList.add('hidden');
      if (controlCoverage) controlCoverage.classList.add('hidden');
      if (controlMargin) controlMargin.classList.add('hidden');
    } else if (newType === 'cross_stitch') {
      if (controlRadius) controlRadius.classList.add('hidden');
      if (controlSensitivity) controlSensitivity.classList.remove('hidden');
      if (controlCoverage) controlCoverage.classList.add('hidden');
      if (controlMargin) controlMargin.classList.remove('hidden');
    } else if (newType === 'filet') {
      if (controlRadius) controlRadius.classList.add('hidden');
      if (controlSensitivity) controlSensitivity.classList.add('hidden');
      if (controlCoverage) controlCoverage.classList.remove('hidden');
      if (controlMargin) controlMargin.classList.remove('hidden');
    }

    if (digiImage && !opts.skipDigitize) {
      const tuned = !isEdited ? autoAdjustSliders({ silent: true }) : null;
      if (!tuned) digitize();
      drawDigitizerOverlay();
      scheduleSessionSave();
    }

    if (!silent) {
      const typeLabels = {
        punchcard: 'Punchcard (Holes)',
        cross_stitch: 'Cross Stitch (X in square)',
        filet: 'Crochet Filet (Filled square)'
      };
      showToast(`Mode: ${typeLabels[newType] || newType}`, 'info');
    }
  }

  patternTypeCards.forEach(card => {
    card.addEventListener('click', () => {
      if (isEdited) return;
      const type = card.getAttribute('data-type');
      if (type) {
        setPatternType(type);
        trackEvent('select-pattern-type', { patternType: type });
      }
    });
  });

  emptyPatternPills.forEach(pill => {
    pill.addEventListener('click', () => {
      if (isEdited) return;
      const type = pill.getAttribute('data-type');
      if (type) {
        setPatternType(type);
        trackEvent('select-pattern-type', { patternType: type });
      }
    });
  });

  patternTypeRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
      if (isEdited) return;
      if (e.target.checked) {
        setPatternType(e.target.value);
        trackEvent('select-pattern-type', { patternType: e.target.value });
      }
    });
  });

  // --- Form Controls Listeners ---
  const tuningSliders = [
    { el: digiColsInput, valEl: null, suffix: '' },
    { el: digiRowsInput, valEl: null, suffix: '' },
    { el: digiThresholdSlider, valEl: digiThresholdVal, suffix: '' },
    { el: digiRadiusSlider, valEl: digiRadiusVal, suffix: 'px' },
    { el: digiSensitivitySlider, valEl: digiSensitivityVal, suffix: '%' },
    { el: digiCoverageSlider, valEl: digiCoverageVal, suffix: '%' },
    { el: digiMarginSlider, valEl: digiMarginVal, suffix: '%' }
  ];

  tuningSliders.forEach(({ el, valEl, suffix }) => {
    if (!el) return;
    el.addEventListener('input', () => {
      if (valEl) valEl.textContent = el.value + suffix;
      updateDimensionReadouts();
      if (digiImage) {
        digitize();
        drawDigitizerOverlay();
      }
    });
  });

  if (chkAutoEnhance) {
    chkAutoEnhance.addEventListener('change', () => {
      updateFineTuneBadge();
      if (digiImage) digitize();
    });
  }

  if (chkInvert) {
    chkInvert.addEventListener('change', () => {
      updateFineTuneBadge();
      if (digiImage) digitize();
    });
  }

  function loadImageFromDataUrl(dataUrl, filename, size, options = {}) {
    const img = new Image();
    img.onload = () => {
      digiImage = img;
      currentImageDataUrl = dataUrl;
      currentFileName = filename || 'punchcard-photo.png';
      currentFileSize = size || Math.round(dataUrl.length * 0.75);
      updateHasImageState();
      if (typeof closeDrawer === 'function') closeDrawer();

      const thumbnailImg = document.getElementById('thumbnail-img');
      const statusFilename = document.getElementById('status-filename');
      const statusFilesize = document.getElementById('status-filesize');
      const uploadStatusBox = document.getElementById('upload-status-box');

      if (thumbnailImg) thumbnailImg.src = dataUrl;
      if (statusFilename) {
        statusFilename.textContent = currentFileName;
        statusFilename.title = currentFileName;
      }
      if (statusFilesize) statusFilesize.textContent = formatBytes(currentFileSize);
      if (uploadStatusBox) uploadStatusBox.style.display = 'flex';

      const displayWidth = Math.min(540, img.width);
      const scale = displayWidth / img.width;
      canvasDigiSource.width = displayWidth;
      canvasDigiSource.height = img.height * scale;

      activeDigiHandle = -1;
      setExportButtonsDisabled(false);
      if (btnRotateImage) btnRotateImage.disabled = false;
      if (btnAutoDetect) btnAutoDetect.disabled = false;
      if (btnAutoTune) btnAutoTune.disabled = false;

      if (options.restoreState) {
        const st = options.restoreState;
        isRestoringSession = true;
        try {
          if (st.patternType) setPatternType(st.patternType, { force: true, silent: true, skipDigitize: true });
          if (digiColsInput && st.cols) digiColsInput.value = st.cols;
          if (digiRowsInput && st.rows) digiRowsInput.value = st.rows;
          if (digiThresholdSlider && st.threshold != null) {
            digiThresholdSlider.value = st.threshold;
            if (digiThresholdVal) digiThresholdVal.textContent = String(st.threshold);
          }
          if (digiRadiusSlider && st.radius != null) {
            digiRadiusSlider.value = st.radius;
            if (digiRadiusVal) digiRadiusVal.textContent = `${st.radius}px`;
          }
          if (digiSensitivitySlider && st.sensitivity != null) {
            digiSensitivitySlider.value = st.sensitivity;
            if (digiSensitivityVal) digiSensitivityVal.textContent = `${st.sensitivity}%`;
          }
          if (digiCoverageSlider && st.coverage != null) {
            digiCoverageSlider.value = st.coverage;
            if (digiCoverageVal) digiCoverageVal.textContent = `${st.coverage}%`;
          }
          if (digiMarginSlider && st.margin != null) {
            digiMarginSlider.value = st.margin;
            if (digiMarginVal) digiMarginVal.textContent = `${st.margin}%`;
          }
          if (chkAutoEnhance) chkAutoEnhance.checked = Boolean(st.autoEnhance);
          if (chkInvert) chkInvert.checked = Boolean(st.invert);
          updateFineTuneBadge();
          updateDimensionReadouts();

          if (Array.isArray(st.handles) && st.handles.length === 4) {
            digiHandles = st.handles.map(h => ({ x: h.x, y: h.y, label: h.label }));
          } else {
            detectCorners();
          }

          clearHistory();
          if (st.isEdited && Array.isArray(st.editedGrid) && st.editedGrid.length > 0) {
            setEditMode(true);
            digitizedGrid = cloneGrid(st.editedGrid);
            drawGridToCanvas(digitizedGrid, canvasDigiPreview);
            applyPreviewZoom(previewZoom);
          } else {
            setEditMode(false);
            digitize();
          }
          drawDigitizerOverlay();
          applySourceZoom(1.0);
          updateZoomButtonStates();
        } finally {
          isRestoringSession = false;
        }
        if (options.toastMessage) showToast(options.toastMessage, 'info');
        return;
      }

      setEditMode(false);
      clearHistory();
      detectCorners();
      applySourceZoom(1.0);
      updateZoomButtonStates();
      scheduleSessionSave();
      if (options.toastMessage) showToast(options.toastMessage, 'success');
    };
    img.src = dataUrl;
  }

  function handleDigitizerFile(file) {
    if (!file || !file.type || !file.type.startsWith('image/')) {
      showToast('Please upload a valid image file.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      loadImageFromDataUrl(e.target.result, file.name || 'punchcard-photo.png', file.size);
    };
    reader.readAsDataURL(file);
  }

  function formatBytes(bytes) {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  }

  const btnChangeFile = document.getElementById('btn-change-file');
  const btnRemoveFile = document.getElementById('btn-remove-file');

  if (btnChangeFile && digiFileInput) {
    btnChangeFile.addEventListener('click', () => digiFileInput.click());
  }

  function executeRemoveImage() {
    digiImage = null;
    currentImageDataUrl = null;
    digiHandles = [];
    digitizedGrid = [];
    setEditMode(false);
    clearHistory();
    activeDigiHandle = -1;
    if (digiFileInput) digiFileInput.value = '';

    if (canvasDigiSource) {
      const ctx = canvasDigiSource.getContext('2d');
      ctx.clearRect(0, 0, canvasDigiSource.width, canvasDigiSource.height);
      canvasDigiSource.style.width = '';
      canvasDigiSource.style.height = '';
    }

    if (canvasDigiPreview) {
      const ctx = canvasDigiPreview.getContext('2d');
      ctx.clearRect(0, 0, canvasDigiPreview.width, canvasDigiPreview.height);
      canvasDigiPreview.style.width = '';
      canvasDigiPreview.style.height = '';
    }
    const prevPlaceholder = document.getElementById('digi-prev-placeholder');
    if (prevPlaceholder) prevPlaceholder.classList.remove('hidden');

    setExportButtonsDisabled(true);
    if (btnRotateImage) btnRotateImage.disabled = true;
    if (btnAutoDetect) btnAutoDetect.disabled = true;
    if (btnAutoTune) btnAutoTune.disabled = true;

    const uploadStatusBox = document.getElementById('upload-status-box');
    if (uploadStatusBox) uploadStatusBox.style.display = 'none';

    const fineTuneDetails = document.getElementById('fine-tune-details');
    if (fineTuneDetails) fineTuneDetails.open = false;

    clearSavedSession();
    updateHasImageState();
    updateZoomButtonStates();
    showToast('Photo removed', 'info');
  }

  if (btnRemoveFile) btnRemoveFile.addEventListener('click', executeRemoveImage);

  // --- Mouse & Touch Corner Handle Dragging ---
  canvasDigiSource.addEventListener('mousedown', startDrag);
  canvasDigiSource.addEventListener('mousemove', drag);
  window.addEventListener('mouseup', endDrag);

  canvasDigiSource.addEventListener('touchstart', (e) => {
    startDrag(e);
    e.preventDefault();
  }, { passive: false });
  canvasDigiSource.addEventListener('touchmove', (e) => {
    drag(e);
    e.preventDefault();
  }, { passive: false });
  window.addEventListener('touchend', endDrag);

  function startDrag(e) {
    if (!digiImage || digiHandles.length === 0 || isEdited) return;
    const pos = getCanvasMousePos(canvasDigiSource, e);
    const rect = canvasDigiSource.getBoundingClientRect();

    let minDistance = 28;
    let idx = -1;
    for (let i = 0; i < digiHandles.length; i++) {
      const internalDist = Math.hypot(pos.x - digiHandles[i].x, pos.y - digiHandles[i].y);
      const screenDist = internalDist * (rect.width / canvasDigiSource.width);
      if (screenDist < minDistance) {
        minDistance = screenDist;
        idx = i;
      }
    }
    activeDigiHandle = idx;
  }

  function drag(e) {
    if (activeDigiHandle === -1 || !digiImage) return;
    const pos = getCanvasMousePos(canvasDigiSource, e);
    digiHandles[activeDigiHandle].x = Math.max(0, Math.min(canvasDigiSource.width, pos.x));
    digiHandles[activeDigiHandle].y = Math.max(0, Math.min(canvasDigiSource.height, pos.y));
    drawDigitizerOverlay();
    digitize();
  }

  function endDrag() {
    if (activeDigiHandle !== -1) {
      activeDigiHandle = -1;
      scheduleSessionSave();
    }
  }

  function getCanvasMousePos(canvas, e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) * (canvas.width / rect.width),
      y: (clientY - rect.top) * (canvas.height / rect.height)
    };
  }

  // --- Render Overlay Guidelines ---
  function drawDigitizerOverlay() {
    if (!digiImage) return;
    const ctx = canvasDigiSource.getContext('2d');
    ctx.drawImage(digiImage, 0, 0, canvasDigiSource.width, canvasDigiSource.height);

    const tl = digiHandles[0];
    const tr = digiHandles[1];
    const bl = digiHandles[2];
    const br = digiHandles[3];

    const cols = parseInt(digiColsInput.value) || 24;
    const rows = parseInt(digiRowsInput.value) || 60;
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';

    ctx.strokeStyle = isLight ? 'rgba(200, 30, 108, 0.45)' : 'rgba(244, 114, 182, 0.4)';
    ctx.lineWidth = 1.0;

    for (let c = 0; c <= cols; c++) {
      const u = c / cols;
      ctx.beginPath();
      ctx.moveTo(tl.x * (1 - u) + tr.x * u, tl.y * (1 - u) + tr.y * u);
      ctx.lineTo(bl.x * (1 - u) + br.x * u, bl.y * (1 - u) + br.y * u);
      ctx.stroke();
    }

    for (let r = 0; r <= rows; r++) {
      const v = r / rows;
      ctx.beginPath();
      ctx.moveTo(tl.x * (1 - v) + bl.x * v, tl.y * (1 - v) + bl.y * v);
      ctx.lineTo(tr.x * (1 - v) + br.x * v, tr.y * (1 - v) + br.y * v);
      ctx.stroke();
    }

    ctx.strokeStyle = isLight ? 'rgba(220, 38, 38, 0.85)' : 'rgba(239, 68, 68, 0.85)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(tl.x, tl.y);
    ctx.lineTo(tr.x, tr.y);
    ctx.lineTo(br.x, br.y);
    ctx.lineTo(bl.x, bl.y);
    ctx.closePath();
    ctx.stroke();

    digiHandles.forEach((h, idx) => {
      ctx.fillStyle = activeDigiHandle === idx
        ? (isLight ? '#dc2626' : '#ef4444')
        : (isLight ? '#c81e6c' : '#f472b6');
      ctx.strokeStyle = isLight ? '#ffffff' : '#110e12';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(h.x, h.y, 8, 0, 2 * Math.PI);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isLight ? '#231c21' : '#faf5f8';
      ctx.font = 'bold 11px "JetBrains Mono", monospace';
      ctx.shadowColor = isLight ? '#ffffff' : '#000000';
      ctx.shadowBlur = 4;
      ctx.fillText(h.label, h.x + 10, h.y + 4);
      ctx.shadowBlur = 0;
    });
  }

  // --- Auto-Enhance Contrast Helpers ---
  // Global percentile contrast stretch (1st..99th percentile -> 0..255, gain capped to avoid amplifying blank noise)
  function autoContrastGray(buf, maxGain = 4.0) {
    const N = buf.length;
    if (N < 64) return;
    const hist = new Uint32Array(256);
    for (let i = 0; i < N; i++) {
      const v = buf[i];
      hist[v < 0 ? 0 : (v > 255 ? 255 : (v | 0))]++;
    }
    const loTarget = Math.max(1, Math.floor(N * 0.002));
    const hiTarget = Math.max(loTarget + 1, Math.floor(N * 0.998));
    let acc = 0, pLo = 0, pHi = 255;
    for (let b = 0; b < 256; b++) {
      acc += hist[b];
      if (acc >= loTarget) { pLo = b; break; }
    }
    acc = 0;
    for (let b = 0; b < 256; b++) {
      acc += hist[b];
      if (acc >= hiTarget) { pHi = b; break; }
    }
    const range = pHi - pLo;
    if (range < 16 || range >= 238) return; // Skip flat/blank images or already full-range scans
    const rawGain = 255 / range;
    if (rawGain <= maxGain) {
      for (let i = 0; i < N; i++) {
        const s = (buf[i] - pLo) * rawGain;
        buf[i] = s < 0 ? 0 : (s > 255 ? 255 : s);
      }
    } else {
      const mid = 0.5 * (pLo + pHi);
      for (let i = 0; i < N; i++) {
        const s = (buf[i] - mid) * maxGain + 127.5;
        buf[i] = s < 0 ? 0 : (s > 255 ? 255 : s);
      }
    }
  }

  // Illumination-normalized + quad-stretched luminance accessor for digitize():
  // Removes directional shadows via a smooth local paper/background envelope (morphological
  // closing on a coarse 160px grid), then stretches compressed low-contrast quads to full range.
  function buildAutoEnhancedLuminance(pixels, imgW, imgH, qTL, qTR, qBL, qBR, invert) {
    const rawLumAt = (x, y) => {
      if (x < 0 || x >= imgW || y < 0 || y >= imgH) return invert ? 0 : 255;
      const idx = (y * imgW + x) * 4;
      return 0.299 * pixels[idx] + 0.587 * pixels[idx + 1] + 0.114 * pixels[idx + 2];
    };

    const maxBgDim = 160;
    const scale = Math.min(1, maxBgDim / Math.max(imgW, imgH));
    const bgW = Math.max(24, Math.round(imgW * scale));
    const bgH = Math.max(24, Math.round(imgH * scale));
    const bgN = bgW * bgH;
    const coarse = new Float32Array(bgN);

    for (let y = 0; y < bgH; y++) {
      const sy = Math.min(imgH - 1, Math.floor(((y + 0.5) / bgH) * imgH));
      const rowOff = y * bgW;
      for (let x = 0; x < bgW; x++) {
        const sx = Math.min(imgW - 1, Math.floor(((x + 0.5) / bgW) * imgW));
        coarse[rowOff + x] = rawLumAt(sx, sy);
      }
    }

    // Separable 1D dilate (for bright paper bg) or erode (for dark bg when inverted)
    const rMorph = Math.max(8, Math.round(Math.min(bgW, bgH) * 0.14));
    const tmpM = new Float32Array(bgN);
    const env = new Float32Array(bgN);

    for (let y = 0; y < bgH; y++) {
      const rowOff = y * bgW;
      for (let x = 0; x < bgW; x++) {
        const x0 = Math.max(0, x - rMorph);
        const x1 = Math.min(bgW - 1, x + rMorph);
        let best = coarse[rowOff + x0];
        if (invert) {
          for (let k = x0 + 1; k <= x1; k++) { const v = coarse[rowOff + k]; if (v < best) best = v; }
        } else {
          for (let k = x0 + 1; k <= x1; k++) { const v = coarse[rowOff + k]; if (v > best) best = v; }
        }
        tmpM[rowOff + x] = best;
      }
    }
    for (let x = 0; x < bgW; x++) {
      for (let y = 0; y < bgH; y++) {
        const y0 = Math.max(0, y - rMorph);
        const y1 = Math.min(bgH - 1, y + rMorph);
        let best = tmpM[y0 * bgW + x];
        if (invert) {
          for (let k = y0 + 1; k <= y1; k++) { const v = tmpM[k * bgW + x]; if (v < best) best = v; }
        } else {
          for (let k = y0 + 1; k <= y1; k++) { const v = tmpM[k * bgW + x]; if (v > best) best = v; }
        }
        env[y * bgW + x] = best;
      }
    }

    // Separable 1D box blur to turn morphological envelope into a smooth illumination field
    const rBlur = Math.max(6, Math.round(rMorph * 0.75));
    const bgField = new Float32Array(bgN);
    const pref = new Float64Array(Math.max(bgW, bgH) + 1);

    for (let y = 0; y < bgH; y++) {
      const rowOff = y * bgW;
      pref[0] = 0;
      for (let x = 0; x < bgW; x++) pref[x + 1] = pref[x] + env[rowOff + x];
      for (let x = 0; x < bgW; x++) {
        const a = Math.max(0, x - rBlur);
        const b = Math.min(bgW, x + rBlur + 1);
        tmpM[rowOff + x] = (pref[b] - pref[a]) / (b - a);
      }
    }
    for (let x = 0; x < bgW; x++) {
      pref[0] = 0;
      for (let y = 0; y < bgH; y++) pref[y + 1] = pref[y] + tmpM[y * bgW + x];
      for (let y = 0; y < bgH; y++) {
        const a = Math.max(0, y - rBlur);
        const b = Math.min(bgH, y + rBlur + 1);
        bgField[y * bgW + x] = (pref[b] - pref[a]) / (b - a);
      }
    }

    const sampleBg = (x, y) => {
      const fx = Math.max(0, Math.min(bgW - 1, ((x + 0.5) / imgW) * bgW - 0.5));
      const fy = Math.max(0, Math.min(bgH - 1, ((y + 0.5) / imgH) * bgH - 0.5));
      const x0 = Math.floor(fx), y0 = Math.floor(fy);
      const x1 = Math.min(bgW - 1, x0 + 1), y1 = Math.min(bgH - 1, y0 + 1);
      const tx = fx - x0, ty = fy - y0;
      const v00 = bgField[y0 * bgW + x0];
      const v10 = bgField[y0 * bgW + x1];
      const v01 = bgField[y1 * bgW + x0];
      const v11 = bgField[y1 * bgW + x1];
      return (v00 * (1 - tx) + v10 * tx) * (1 - ty) + (v01 * (1 - tx) + v11 * tx) * ty;
    };

    // Sample the quad interior to compute global paper floor (prevents hollowing large solid blocks)
    // and normalized dynamic range for guarded percentile contrast stretch
    const gridN = 40;
    const rawQuadVals = [];
    const quadCoords = [];
    for (let j = 0; j < gridN; j++) {
      const v = (j + 0.5) / gridN;
      const lx = qTL.x * (1 - v) + qBL.x * v;
      const ly = qTL.y * (1 - v) + qBL.y * v;
      const rx = qTR.x * (1 - v) + qBR.x * v;
      const ry = qTR.y * (1 - v) + qBR.y * v;
      for (let i = 0; i < gridN; i++) {
        const u = (i + 0.5) / gridN;
        const sx = Math.round(lx * (1 - u) + rx * u);
        const sy = Math.round(ly * (1 - u) + ry * u);
        const rl = rawLumAt(sx, sy);
        rawQuadVals.push(rl);
        quadCoords.push(sx, sy, rl);
      }
    }
    rawQuadVals.sort((a, b) => a - b);
    const globalP90 = rawQuadVals[Math.floor(rawQuadVals.length * 0.90)] || 220;
    const globalP10 = rawQuadVals[Math.floor(rawQuadVals.length * 0.10)] || 35;
    const bgFloor = Math.max(36, globalP90 * 0.42);
    const bgCeil = Math.min(215, globalP10 + (255 - globalP10) * 0.55);

    const normAt = (x, y, rawL) => {
      const bg = sampleBg(x, y);
      if (!invert) {
        const effBg = Math.max(bg, bgFloor);
        const v = (rawL / effBg) * 255;
        return v > 255 ? 255 : (v < 0 ? 0 : v);
      } else {
        const effBg = Math.min(bg, bgCeil);
        const span = Math.max(40, 255 - effBg);
        const v = ((rawL - effBg) / span) * 255;
        return v > 255 ? 255 : (v < 0 ? 0 : v);
      }
    };

    const normVals = new Float32Array(gridN * gridN);
    for (let k = 0; k < gridN * gridN; k++) {
      normVals[k] = normAt(quadCoords[k * 3], quadCoords[k * 3 + 1], quadCoords[k * 3 + 2]);
    }
    normVals.sort();
    const p2 = normVals[Math.floor(normVals.length * 0.005)];
    const p98 = normVals[Math.floor(normVals.length * 0.995)];
    const range = p98 - p2;

    // Guarded stretch: only stretch when there are real marks (range >= 18) and room to enhance
    const doStretch = (range >= 18 && range < 238);
    const gain = doStretch ? Math.min(4.0, 255 / range) : 1.0;

    return (x, y) => {
      if (x < 0 || x >= imgW || y < 0 || y >= imgH) return invert ? 0 : 255;
      const nVal = normAt(x, y, rawLumAt(x, y));
      if (!doStretch) return nVal;
      const s = (nVal - p2) * gain;
      return s < 0 ? 0 : (s > 255 ? 255 : s);
    };
  }

  // --- Bilinear Mapping & Digitization ---
  function digitize() {
    try {
      if (!digiImage || isEdited) return;

      const cols = parseInt(digiColsInput.value) || 24;
      const rows = parseInt(digiRowsInput.value) || 60;
      const threshold = parseInt(digiThresholdSlider.value) || 128;
      const radius = parseInt(digiRadiusSlider.value) || 3;
      const sensitivity = (parseInt(digiSensitivitySlider ? digiSensitivitySlider.value : 15) || 15) / 100;
      const coverage = (parseInt(digiCoverageSlider ? digiCoverageSlider.value : 40) || 40) / 100;
      const margin = (parseInt(digiMarginSlider ? digiMarginSlider.value : 18) || 18) / 100;
      const invert = Boolean(chkInvert && chkInvert.checked);
      const autoEnhance = Boolean(chkAutoEnhance && chkAutoEnhance.checked);

      const offCanvas = document.createElement('canvas');
      offCanvas.width = digiImage.width;
      offCanvas.height = digiImage.height;
      const offCtx = offCanvas.getContext('2d');
      offCtx.drawImage(digiImage, 0, 0);
      const imgData = offCtx.getImageData(0, 0, offCanvas.width, offCanvas.height);
      const pixels = imgData.data;
      const imgW = digiImage.width;
      const imgH = digiImage.height;

      const scaleX = imgW / canvasDigiSource.width;
      const scaleY = imgH / canvasDigiSource.height;

      const qTL = { x: digiHandles[0].x * scaleX, y: digiHandles[0].y * scaleY };
      const qTR = { x: digiHandles[1].x * scaleX, y: digiHandles[1].y * scaleY };
      const qBL = { x: digiHandles[2].x * scaleX, y: digiHandles[2].y * scaleY };
      const qBR = { x: digiHandles[3].x * scaleX, y: digiHandles[3].y * scaleY };

      const mapUVtoXYFloat = (u, v) => {
        const topX = qTL.x * (1 - u) + qTR.x * u;
        const topY = qTL.y * (1 - u) + qTR.y * u;
        const botX = qBL.x * (1 - u) + qBR.x * u;
        const botY = qBL.y * (1 - u) + qBR.y * u;
        return {
          x: topX * (1 - v) + botX * v,
          y: topY * (1 - v) + botY * v
        };
      };

      const mapUVtoXY = (u, v) => {
        const pt = mapUVtoXYFloat(u, v);
        return { x: Math.round(pt.x), y: Math.round(pt.y) };
      };

      const getLuminance = autoEnhance
        ? buildAutoEnhancedLuminance(pixels, imgW, imgH, qTL, qTR, qBL, qBR, invert)
        : (x, y) => {
            if (x < 0 || x >= imgW || y < 0 || y >= imgH) return 255;
            const idx = (y * imgW + x) * 4;
            return 0.299 * pixels[idx] + 0.587 * pixels[idx + 1] + 0.114 * pixels[idx + 2];
          };

      const getLuminanceBilinear = (fx, fy) => {
        const x0 = Math.max(0, Math.min(imgW - 1, Math.floor(fx)));
        const y0 = Math.max(0, Math.min(imgH - 1, Math.floor(fy)));
        const x1 = Math.min(imgW - 1, x0 + 1);
        const y1 = Math.min(imgH - 1, y0 + 1);
        const tx = Math.max(0, Math.min(1, fx - x0));
        const ty = Math.max(0, Math.min(1, fy - y0));
        const v00 = getLuminance(x0, y0);
        const v10 = getLuminance(x1, y0);
        const v01 = getLuminance(x0, y1);
        const v11 = getLuminance(x1, y1);
        return (v00 * (1 - tx) + v10 * tx) * (1 - ty) + (v01 * (1 - tx) + v11 * tx) * ty;
      };

      const avgCellW = 0.5 * (Math.hypot(qTR.x - qTL.x, qTR.y - qTL.y) + Math.hypot(qBR.x - qBL.x, qBR.y - qBL.y)) / cols;
      const avgCellH = 0.5 * (Math.hypot(qBL.x - qTL.x, qBL.y - qTL.y) + Math.hypot(qBR.x - qTR.x, qBR.y - qTR.y)) / rows;
      const minCellPx = Math.max(1, Math.min(avgCellW, avgCellH));
      const effectiveRadius = Math.min(radius, Math.max(1, Math.floor(minCellPx * 0.35)));
      const effectiveMargin = margin > 0 ? Math.min(0.32, Math.max(margin, 1.35 / minCellPx)) : 0;
      const filetEffMargin = margin > 0 ? Math.max(margin, Math.min(0.40, 0.72 / minCellPx)) : 0;
      const filetSteps = minCellPx < 3.0 ? 3 : 7;

      digitizedGrid = [];

      for (let r = 0; r < rows; r++) {
        const gridRow = [];
        for (let c = 0; c < cols; c++) {
          let val = 0;

          if (currentPatternType === 'punchcard') {
            const pt = mapUVtoXY((c + 0.5) / cols, (r + 0.5) / rows);
            let lumSum = 0, count = 0;
            for (let dy = -effectiveRadius; dy <= effectiveRadius; dy++) {
              const sy = pt.y + dy;
              if (sy < 0 || sy >= imgH) continue;
              for (let dx = -effectiveRadius; dx <= effectiveRadius; dx++) {
                if (dx * dx + dy * dy > effectiveRadius * effectiveRadius) continue;
                const sx = pt.x + dx;
                if (sx < 0 || sx >= imgW) continue;
                lumSum += getLuminance(sx, sy);
                count++;
              }
            }
            let isMarked = 0;
            if (count > 0) {
              const gray = lumSum / count;
              isMarked = (gray < threshold) ? 1 : 0;
            }
            val = invert ? (1 - isMarked) : isMarked;
          } else if (currentPatternType === 'cross_stitch') {
            const u0 = (c + effectiveMargin) / cols;
            const u1 = (c + 1 - effectiveMargin) / cols;
            const v0 = (r + effectiveMargin) / rows;
            const v1 = (r + 1 - effectiveMargin) / rows;
            let darkPoints = 0, diagDarkPoints = 0, plusDarkPoints = 0;
            const steps = 7;
            const totalSamples = steps * steps;

            for (let j = 0; j < steps; j++) {
              const vSample = v0 + (v1 - v0) * (j / (steps - 1));
              for (let i = 0; i < steps; i++) {
                const uSample = u0 + (u1 - u0) * (i / (steps - 1));
                const pt = mapUVtoXY(uSample, vSample);
                const lum = getLuminance(pt.x, pt.y);
                const isPointDark = invert ? (lum > threshold) : (lum < threshold);
                if (isPointDark) {
                  darkPoints++;
                  if (i === j || i === (steps - 1 - j)) diagDarkPoints++;
                  if (i === Math.floor(steps / 2) || j === Math.floor(steps / 2)) plusDarkPoints++;
                }
              }
            }

            const strokeRatio = darkPoints / totalSamples;
            const diagTotal = (steps * 2) - 1;
            const diagRatio = diagDarkPoints / diagTotal;
            const plusRatio = plusDarkPoints / diagTotal;
            val = (strokeRatio >= sensitivity ||
                   diagRatio >= Math.max(0.24, sensitivity * 1.4) ||
                   plusRatio >= Math.max(0.24, sensitivity * 1.4)) ? 1 : 0;
          } else if (currentPatternType === 'filet') {
            const u0 = (c + filetEffMargin) / cols;
            const u1 = (c + 1 - filetEffMargin) / cols;
            const v0 = (r + filetEffMargin) / rows;
            const v1 = (r + 1 - filetEffMargin) / rows;
            let darkPoints = 0;
            const steps = filetSteps;
            const totalSamples = steps * steps;

            for (let j = 0; j < steps; j++) {
              const vSample = v0 + (v1 - v0) * (j / (steps - 1));
              for (let i = 0; i < steps; i++) {
                const uSample = u0 + (u1 - u0) * (i / (steps - 1));
                const pt = mapUVtoXYFloat(uSample, vSample);
                const lum = getLuminanceBilinear(pt.x, pt.y);
                if (invert ? (lum > threshold) : (lum < threshold)) darkPoints++;
              }
            }
            val = (darkPoints / totalSamples >= coverage) ? 1 : 0;
          }

          gridRow.push(val);
        }
        digitizedGrid.push(gridRow);
      }

      drawGridToCanvas(digitizedGrid, canvasDigiPreview);
      applyPreviewZoom(previewZoom);
      updateZoomButtonStates();
      scheduleSessionSave();
    } catch (err) {
      showToast('Scanner error: ' + err.message, 'error');
      console.error(err);
    }
  }

  function drawGridToCanvas(grid, canvas) {
    if (!grid || grid.length === 0) return;
    const h = grid.length;
    const w = grid[0].length;
    const maxDisplayWidth = 320;
    const pixelScale = Math.max(1, Math.floor(maxDisplayWidth / w));

    canvas.width = w * pixelScale;
    canvas.height = h * pixelScale;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    const container = canvas.parentElement;
    const placeholder = container.querySelector('.canvas-placeholder');
    if (placeholder) placeholder.classList.add('hidden');

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        ctx.fillStyle = grid[y][x] === 1 ? '#000000' : '#ffffff';
        ctx.fillRect(x * pixelScale, y * pixelScale, pixelScale, pixelScale);
      }
    }

    if (chkGridlines && chkGridlines.checked && pixelScale >= 4) {
      ctx.strokeStyle = 'rgba(110, 118, 129, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 1; x < w; x++) {
        ctx.moveTo(x * pixelScale, 0);
        ctx.lineTo(x * pixelScale, h * pixelScale);
      }
      for (let y = 1; y < h; y++) {
        ctx.moveTo(0, y * pixelScale);
        ctx.lineTo(w * pixelScale, y * pixelScale);
      }
      ctx.stroke();
    }
  }

  function getGridForExport(mirror) {
    if (!digitizedGrid || digitizedGrid.length === 0) return [];
    if (!mirror) return digitizedGrid;
    return digitizedGrid.map(row => row.slice().reverse());
  }

  function encode1BitBMP(grid) {
    const h = grid.length;
    const w = h ? grid[0].length : 0;
    const rowStride = Math.ceil(w / 32) * 4;
    const pixelBytes = rowStride * h;
    const fileSize = 62 + pixelBytes;
    const buf = new ArrayBuffer(fileSize);
    const view = new DataView(buf);
    const bytes = new Uint8Array(buf);

    view.setUint8(0, 0x42);
    view.setUint8(1, 0x4D);
    view.setUint32(2, fileSize, true);
    view.setUint32(6, 0, true);
    view.setUint32(10, 62, true);

    view.setUint32(14, 40, true);
    view.setInt32(18, w, true);
    view.setInt32(22, h, true);
    view.setUint16(26, 1, true);
    view.setUint16(28, 1, true);
    view.setUint32(30, 0, true);
    view.setUint32(34, pixelBytes, true);
    view.setInt32(38, 2835, true);
    view.setInt32(42, 2835, true);
    view.setUint32(46, 2, true);
    view.setUint32(50, 2, true);

    bytes[54] = 0; bytes[55] = 0; bytes[56] = 0; bytes[57] = 0;
    bytes[58] = 255; bytes[59] = 255; bytes[60] = 255; bytes[61] = 0;

    for (let y = 0; y < h; y++) {
      const srcRow = grid[h - 1 - y];
      const rowOffset = 62 + y * rowStride;
      for (let x = 0; x < w; x++) {
        if (srcRow[x] === 0) {
          bytes[rowOffset + (x >> 3)] |= (0x80 >> (x & 7));
        }
      }
    }
    return new Blob([buf], { type: 'image/bmp' });
  }

  function buildExportPngDataUrl(mirror = false) {
    const grid = getGridForExport(mirror);
    if (grid.length === 0) return null;
    const rows = grid.length;
    const cols = grid[0].length;
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = cols;
    exportCanvas.height = rows;
    const ctx = exportCanvas.getContext('2d');
    const imgData = ctx.createImageData(cols, rows);
    const data = imgData.data;

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const val = grid[y][x] === 1 ? 0 : 255;
        const idx = (y * cols + x) * 4;
        data[idx] = val;
        data[idx + 1] = val;
        data[idx + 2] = val;
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(imgData, 0, 0);
    const suffix = mirror ? '_kh930_mirror' : '';
    return {
      canvas: exportCanvas,
      dataUrl: exportCanvas.toDataURL('image/png'),
      cols,
      rows,
      filename: `digitized_grid_${cols}x${rows}${suffix}.png`
    };
  }

  function buildVisualGridPngDataUrl() {
    if (!digitizedGrid || digitizedGrid.length === 0) return null;
    const rows = digitizedGrid.length;
    const cols = digitizedGrid[0].length;
    const cell = Math.max(8, Math.min(20, Math.floor(960 / Math.max(cols, 20))));
    const ml = 36, mt = 14, mr = 14, mb = 28;
    const c = document.createElement('canvas');
    c.width = ml + cols * cell + mr;
    c.height = mt + rows * cell + mb;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, c.width, c.height);

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        ctx.fillStyle = digitizedGrid[y][x] === 1 ? '#141115' : '#faf7f9';
        ctx.fillRect(ml + x * cell, mt + y * cell, cell, cell);
      }
    }
    for (let x = 0; x <= cols; x++) {
      const px = ml + x * cell + 0.5;
      const major = (x === 0 || x === cols || x % 10 === 0);
      const five = !major && x % 5 === 0;
      ctx.strokeStyle = major ? '#d9487b' : (five ? '#8d828a' : '#d2cbd0');
      ctx.lineWidth = major ? 1.4 : 0.8;
      ctx.beginPath();
      ctx.moveTo(px, mt);
      ctx.lineTo(px, mt + rows * cell);
      ctx.stroke();
    }
    for (let y = 0; y <= rows; y++) {
      const py = mt + y * cell + 0.5;
      const knitRow = rows - y;
      const major = (y === 0 || y === rows || knitRow % 10 === 0);
      const five = !major && knitRow % 5 === 0;
      ctx.strokeStyle = major ? '#d9487b' : (five ? '#8d828a' : '#d2cbd0');
      ctx.lineWidth = major ? 1.4 : 0.8;
      ctx.beginPath();
      ctx.moveTo(ml, py);
      ctx.lineTo(ml + cols * cell, py);
      ctx.stroke();
    }
    ctx.fillStyle = '#574853';
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let y = 0; y < rows; y++) {
      const knitRow = rows - y;
      if (knitRow === 1 || knitRow === rows || knitRow % 5 === 0) {
        ctx.fillText(String(knitRow), ml - 6, mt + (y + 0.5) * cell);
      }
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let x = 0; x < cols; x++) {
      const colNum = x + 1;
      if (colNum === 1 || colNum === cols || colNum % 5 === 0) {
        ctx.fillText(String(colNum), ml + (x + 0.5) * cell, mt + rows * cell + 6);
      }
    }
    return {
      dataUrl: c.toDataURL('image/png'),
      cols,
      rows,
      filename: `digitized_grid_${cols}x${rows}_visual.png`
    };
  }

  function buildScannerChartSvg() {
    if (!digitizedGrid || digitizedGrid.length === 0) return null;
    const rows = digitizedGrid.length;
    const cols = digitizedGrid[0].length;
    const cell = 14;
    const ml = 36, mt = 14, mr = 14, mb = 28;
    const svgW = ml + cols * cell + mr;
    const svgH = mt + rows * cell + mb;
    const parts = [
      `<svg xmlns="http://www.w3.org/2000/svg" width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}">`,
      `<rect width="100%" height="100%" fill="#ffffff"/>`
    ];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        if (digitizedGrid[y][x] === 1) {
          parts.push(`<rect x="${ml + x * cell}" y="${mt + y * cell}" width="${cell}" height="${cell}" fill="#141115"/>`);
        }
      }
    }
    for (let x = 0; x <= cols; x++) {
      const px = ml + x * cell;
      const major = (x === 0 || x === cols || x % 10 === 0);
      parts.push(`<line x1="${px}" y1="${mt}" x2="${px}" y2="${mt + rows * cell}" stroke="${major ? '#d9487b' : '#c8c2c6'}" stroke-width="${major ? 1.4 : 0.7}"/>`);
    }
    for (let y = 0; y <= rows; y++) {
      const py = mt + y * cell;
      const knitRow = rows - y;
      const major = (y === 0 || y === rows || knitRow % 10 === 0);
      parts.push(`<line x1="${ml}" y1="${py}" x2="${ml + cols * cell}" y2="${py}" stroke="${major ? '#d9487b' : '#c8c2c6'}" stroke-width="${major ? 1.4 : 0.7}"/>`);
    }
    for (let y = 0; y < rows; y++) {
      const knitRow = rows - y;
      if (knitRow === 1 || knitRow === rows || knitRow % 5 === 0) {
        parts.push(`<text x="${ml - 6}" y="${mt + (y + 0.5) * cell + 3}" font-family="monospace" font-size="10" text-anchor="end" fill="#574853">${knitRow}</text>`);
      }
    }
    for (let x = 0; x < cols; x++) {
      const colNum = x + 1;
      if (colNum === 1 || colNum === cols || colNum % 5 === 0) {
        parts.push(`<text x="${ml + (x + 0.5) * cell}" y="${mt + rows * cell + 16}" font-family="monospace" font-size="10" text-anchor="middle" fill="#574853">${colNum}</text>`);
      }
    }
    parts.push('</svg>');
    return { svg: parts.join('\n'), filename: `digitized_grid_${cols}x${rows}_chart.svg` };
  }

  function buildBrother24StencilSvg() {
    if (!digitizedGrid || digitizedGrid.length === 0) return null;
    const rows = digitizedGrid.length;
    const cols = digitizedGrid[0].length;
    if (cols !== 24) return { errorCols: cols };

    // Exact Brother standard-gauge 24-stitch punchcard dimensions in millimeters
    const cardW = 140.0;
    const colPitch = 4.5;
    const rowPitch = 5.0;
    const padTop = 15.0;
    const padBot = 15.0;
    const cardH = padTop + (rows - 1) * rowPitch + padBot;
    const col0X = (cardW - (cols - 1) * colPitch) / 2; // 18.25 mm
    const holeR = 1.8; // 3.6 mm punch hole diameter
    const tractorR = 2.25; // 4.5 mm sprocket feed hole diameter

    const parts = [
      `<svg xmlns="http://www.w3.org/2000/svg" width="${cardW}mm" height="${cardH.toFixed(1)}mm" viewBox="0 0 ${cardW} ${cardH.toFixed(1)}">`,
      `<rect x="0.2" y="0.2" width="${(cardW - 0.4).toFixed(1)}" height="${(cardH - 0.4).toFixed(1)}" fill="#ffffff" stroke="#111111" stroke-width="0.4"/>`,
      `<text x="${(cardW / 2).toFixed(1)}" y="6.5" font-family="monospace" font-size="3.2" text-anchor="middle" fill="#555555">BROTHER 24-ST PUNCHCARD STENCIL (1:1 SCALE · 4.5x5.0mm PITCH · ${rows} ROWS)</text>`
    ];

    for (let r = 0; r < rows; r++) {
      const cy = padTop + r * rowPitch;
      // Left & right tractor sprocket holes
      parts.push(`<circle cx="8.0" cy="${cy.toFixed(2)}" r="${tractorR}" fill="none" stroke="#111111" stroke-width="0.35"/>`);
      parts.push(`<circle cx="${(cardW - 8.0).toFixed(1)}" cy="${cy.toFixed(2)}" r="${tractorR}" fill="none" stroke="#111111" stroke-width="0.35"/>`);

      // Subtle guide line every 5 rows + row label (bottom-up knit row)
      const knitRow = rows - r;
      if (knitRow === 1 || knitRow === rows || knitRow % 5 === 0) {
        parts.push(`<line x1="14.5" y1="${cy.toFixed(2)}" x2="${(cardW - 14.5).toFixed(1)}" y2="${cy.toFixed(2)}" stroke="#d9487b" stroke-width="0.18" stroke-dasharray="1.2 1.2"/>`);
        parts.push(`<text x="13.5" y="${(cy + 1.0).toFixed(2)}" font-family="monospace" font-size="2.6" text-anchor="end" fill="#555555">${knitRow}</text>`);
      }

      for (let c = 0; c < cols; c++) {
        const cx = col0X + c * colPitch;
        if (digitizedGrid[r][c] === 1) {
          parts.push(`<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${holeR}" fill="#111111"/>`);
        } else {
          parts.push(`<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="0.35" fill="#cccccc"/>`);
        }
      }
    }
    parts.push('</svg>');
    return { svg: parts.join('\n'), filename: `brother_24x${rows}_stencil_1to1.svg` };
  }

  // PNG style switch (1:1 Bitmap vs Visual Grid)
  document.querySelectorAll('#png-style-switch .seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activePngStyle = btn.getAttribute('data-png-style') || 'bitmap';
      document.querySelectorAll('#png-style-switch .seg-btn').forEach(b => b.classList.toggle('active', b === btn));
      updatePrimaryDownloadLabel();
    });
  });

  // --- Direct PNG Downloader ---
  btnDownloadDigitized.addEventListener('click', () => {
    const mirror = Boolean(chkExportMirror && chkExportMirror.checked);
    const exported = activePngStyle === 'grid' ? buildVisualGridPngDataUrl() : buildExportPngDataUrl(mirror);
    if (!exported) return;

    const link = document.createElement('a');
    link.download = exported.filename;
    link.href = exported.dataUrl;
    link.click();

    showToast(`Downloaded ${exported.filename}`, 'success');
  });

  // --- True 1-bit BMP Downloader ---
  if (btnDownloadBmp) {
    btnDownloadBmp.addEventListener('click', () => {
      const mirror = Boolean(chkExportMirror && chkExportMirror.checked);
      const grid = getGridForExport(mirror);
      if (grid.length === 0) return;
      const blob = encode1BitBMP(grid);
      const rows = grid.length;
      const cols = grid[0].length;
      const suffix = mirror ? '_kh930_mirror' : '';
      const fn = `digitized_grid_${cols}x${rows}${suffix}.bmp`;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = fn;
      link.href = url;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast(`Downloaded ${fn}`, 'success');
    });
  }

  // --- Numbered Chart SVG Downloader ---
  if (btnDownloadSvg) {
    btnDownloadSvg.addEventListener('click', () => {
      const res = buildScannerChartSvg();
      if (!res) return;
      const blob = new Blob([res.svg], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = res.filename;
      link.href = url;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast(`Downloaded ${res.filename}`, 'success');
    });
  }

  // --- Copy 1-to-1 PNG to Clipboard ---
  if (btnCopyPng) {
    btnCopyPng.addEventListener('click', () => {
      const mirror = Boolean(chkExportMirror && chkExportMirror.checked);
      const exported = buildExportPngDataUrl(mirror);
      if (!exported) return;
      if (navigator.clipboard && window.ClipboardItem) {
        exported.canvas.toBlob((blob) => {
          if (!blob) return;
          navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
            .then(() => showToast(tScanner('toastCopiedPng'), 'success'))
            .catch(() => showToast(tScanner('toastCopyFailed'), 'info'));
        }, 'image/png');
      } else {
        showToast(tScanner('toastCopyFailed'), 'info');
      }
    });
  }

  // --- Printable 1:1 24-st Brother Punchcard Stencil SVG ---
  if (btnDownloadStencil) {
    btnDownloadStencil.addEventListener('click', () => {
      const res = buildBrother24StencilSvg();
      if (!res) return;
      if (res.errorCols) {
        showToast(tScanner('toastStencilNon24').replace('{cols}', String(res.errorCols)), 'info');
        return;
      }
      const blob = new Blob([res.svg], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = res.filename;
      link.href = url;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast(`Downloaded ${res.filename}`, 'success');
    });
  }

  // --- Cross-Tool Hub Handoff -> Knitting Chart Generator ---
  if (btnSendToChartGen) {
    btnSendToChartGen.addEventListener('click', () => {
      const exported = buildExportPngDataUrl(false);
      if (!exported) return;
      try {
        window.parent.postMessage({
          type: 'open-in-chart-generator',
          dataUrl: exported.dataUrl,
          filename: exported.filename,
          cols: exported.cols,
          rows: exported.rows,
          preferOriginal: true
        }, getSoftwearParentTargetOrigin());
        trackEvent('handoff-to-chart-generator', { cols: exported.cols, rows: exported.rows });
        showToast(tScanner('toastSentToChartGen'), 'success');
      } catch (err) {
        console.error('Chart Generator handoff failed:', err);
      }
    });
  }

  // --- Toast Helper ---
  let toastTimeout = null;
  function showToast(message, type = 'success') {
    if (!toast) return;
    if (toastTimeout) {
      clearTimeout(toastTimeout);
      toastTimeout = null;
    }

    toast.setAttribute('data-type', type);
    const msgEl = toast.querySelector('.toast-message');
    if (msgEl) msgEl.textContent = message;
    const iconEl = document.getElementById('toast-icon');
    if (iconEl) {
      if (type === 'error') iconEl.innerHTML = SVG_ICONS.error;
      else if (type === 'info') iconEl.innerHTML = SVG_ICONS.info;
      else iconEl.innerHTML = SVG_ICONS.check;
    }

    toast.classList.add('show');
    toastTimeout = setTimeout(() => {
      toast.classList.remove('show');
      toastTimeout = null;
    }, 2800);
  }

  // --- Control Lock/Unlock Helpers ---
  function setEditMode(active) {
    isEdited = active;
    if (editModeStatus) editModeStatus.classList.toggle('hidden', !active);

    const elementsToDisable = [
      digiColsInput,
      digiRowsInput,
      digiThresholdSlider,
      digiRadiusSlider,
      digiSensitivitySlider,
      digiCoverageSlider,
      digiMarginSlider,
      chkAutoEnhance,
      chkInvert,
      digiFileInput,
      btnAutoDetect,
      btnAutoTune,
      btnRotateImage
    ];
    elementsToDisable.forEach(el => {
      if (el) el.disabled = active;
    });

    patternTypeRadios.forEach(radio => { radio.disabled = active; });
    patternTypeCards.forEach(card => card.classList.toggle('disabled', active));
    if (digiDropZone) digiDropZone.classList.toggle('disabled', active);
  }

  // --- Automatic Corner Detection (Multi-Strategy CV Pipeline) ---
  function detectCorners() {
    if (!digiImage) return;

    try {
      const scanCanvas = document.createElement('canvas');
      const maxDimension = 480;
      let width = digiImage.width;
      let height = digiImage.height;
      if (width > maxDimension || height > maxDimension) {
        const scale = Math.min(maxDimension / width, maxDimension / height);
        width = Math.max(32, Math.round(width * scale));
        height = Math.max(32, Math.round(height * scale));
      }
      scanCanvas.width = width;
      scanCanvas.height = height;

      const scanCtx = scanCanvas.getContext('2d');
      scanCtx.drawImage(digiImage, 0, 0, width, height);
      const rgba = scanCtx.getImageData(0, 0, width, height).data;
      const N = width * height;
      const autoEnhance = Boolean(chkAutoEnhance && chkAutoEnhance.checked);

      // 1. Extract grayscale luminance, optional auto-contrast stretch, & fast 3x3 Gaussian blur
      const gray = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        const p = i * 4;
        gray[i] = 0.299 * rgba[p] + 0.587 * rgba[p + 1] + 0.114 * rgba[p + 2];
      }
      if (autoEnhance) {
        autoContrastGray(gray, 4.0);
      }

      const smooth = new Float32Array(N);
      const tmp = new Float32Array(N);
      for (let y = 0; y < height; y++) {
        const row = y * width;
        for (let x = 0; x < width; x++) {
          const xm = x > 0 ? x - 1 : 0;
          const xp = x < width - 1 ? x + 1 : width - 1;
          tmp[row + x] = (gray[row + xm] + 2 * gray[row + x] + gray[row + xp]) * 0.25;
        }
      }
      for (let y = 0; y < height; y++) {
        const ym = (y > 0 ? y - 1 : 0) * width;
        const y0 = y * width;
        const yp = (y < height - 1 ? y + 1 : height - 1) * width;
        for (let x = 0; x < width; x++) {
          smooth[y0 + x] = (tmp[ym + x] + 2 * tmp[y0 + x] + tmp[yp + x]) * 0.25;
        }
      }

      // --- Geometry Helpers ---
      const cross2D = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);

      const quadArea = (q) => {
        // q = [TL, TR, BL, BR] -> polygon order TL -> TR -> BR -> BL
        const poly = [q[0], q[1], q[3], q[2]];
        let sum = 0;
        for (let i = 0; i < 4; i++) {
          const a = poly[i];
          const b = poly[(i + 1) % 4];
          sum += a.x * b.y - b.x * a.y;
        }
        return Math.abs(sum) * 0.5;
      };

      const isValidQuad = (q) => {
        if (!q || q.length !== 4) return false;
        const poly = [q[0], q[1], q[3], q[2]]; // CW in image coords (y down)
        for (let i = 0; i < 4; i++) {
          if (!Number.isFinite(poly[i].x) || !Number.isFinite(poly[i].y)) return false;
          if (poly[i].x < -width * 0.05 || poly[i].x > width * 1.05 ||
              poly[i].y < -height * 0.05 || poly[i].y > height * 1.05) return false;
        }
        // Convexity & orientation check
        let sign = 0;
        for (let i = 0; i < 4; i++) {
          const a = poly[i];
          const b = poly[(i + 1) % 4];
          const c = poly[(i + 2) % 4];
          const cr = cross2D(a, b, c);
          if (Math.abs(cr) < 1e-3) return false;
          if (sign === 0) sign = cr > 0 ? 1 : -1;
          else if ((cr > 0 ? 1 : -1) !== sign) return false;

          // Edge length check
          const len1 = Math.hypot(b.x - a.x, b.y - a.y);
          const len2 = Math.hypot(c.x - b.x, c.y - b.y);
          if (len1 < Math.min(width, height) * 0.12) return false;

          // Corner angle between 42 deg and 138 deg
          const dot = (a.x - b.x) * (c.x - b.x) + (a.y - b.y) * (c.y - b.y);
          const cosAng = Math.max(-1, Math.min(1, dot / (len1 * len2)));
          const deg = Math.acos(cosAng) * (180 / Math.PI);
          if (deg < 42 || deg > 138) return false;
        }
        const areaRatio = quadArea(q) / (width * height);
        return areaRatio >= 0.05 && areaRatio <= 0.98;
      };

      // Fit line a*x + b*y + c = 0 (with a^2 + b^2 = 1) using IRLS (Huber weights)
      const fitLineIRLS = (pts) => {
        if (pts.length < 2) return null;
        let weights = new Float64Array(pts.length).fill(1);
        let a = 0, b = 1, c = 0;
        for (let iter = 0; iter < 5; iter++) {
          let wSum = 0, mx = 0, my = 0;
          for (let i = 0; i < pts.length; i++) {
            const w = weights[i];
            wSum += w;
            mx += w * pts[i].x;
            my += w * pts[i].y;
          }
          if (wSum <= 1e-6) return null;
          mx /= wSum;
          my /= wSum;

          let sxx = 0, syy = 0, sxy = 0;
          for (let i = 0; i < pts.length; i++) {
            const w = weights[i];
            const dx = pts[i].x - mx;
            const dy = pts[i].y - my;
            sxx += w * dx * dx;
            syy += w * dy * dy;
            sxy += w * dx * dy;
          }
          // Eigenvector for smallest eigenvalue of 2x2 covariance
          const theta = 0.5 * Math.atan2(2 * sxy, sxx - syy);
          // Direction vector = (cos, sin), normal = (-sin, cos)
          a = -Math.sin(theta);
          b = Math.cos(theta);
          c = -(a * mx + b * my);

          // Update Huber weights
          const delta = 2.0;
          for (let i = 0; i < pts.length; i++) {
            const d = Math.abs(a * pts[i].x + b * pts[i].y + c);
            weights[i] = d <= delta ? 1.0 : (delta / d);
          }
        }
        return { a, b, c };
      };

      const intersectLines = (l1, l2) => {
        if (!l1 || !l2) return null;
        const det = l1.a * l2.b - l2.a * l1.b;
        if (Math.abs(det) < 1e-5) return null;
        return {
          x: (l1.b * l2.c - l2.b * l1.c) / det,
          y: (l2.a * l1.c - l1.a * l2.c) / det
        };
      };

      // Order 4 arbitrary corner points as [TL, TR, BL, BR]
      const orderCorners = (pts) => {
        if (!pts || pts.length !== 4) return null;
        const cx = (pts[0].x + pts[1].x + pts[2].x + pts[3].x) * 0.25;
        const cy = (pts[0].y + pts[1].y + pts[2].y + pts[3].y) * 0.25;
        // Sort clockwise around centroid starting from top-left
        const sorted = pts.slice().sort((p, q) => Math.atan2(p.y - cy, p.x - cx) - Math.atan2(q.y - cy, q.x - cx));
        // Rotate so index 0 has minimum x + y (top-left)
        let tlIdx = 0;
        let bestSum = Infinity;
        for (let i = 0; i < 4; i++) {
          const s = sorted[i].x + sorted[i].y;
          if (s < bestSum) { bestSum = s; tlIdx = i; }
        }
        const tl = sorted[tlIdx];
        const tr = sorted[(tlIdx + 1) % 4];
        const br = sorted[(tlIdx + 2) % 4];
        const bl = sorted[(tlIdx + 3) % 4];
        return [tl, tr, bl, br];
      };

      // Convex hull (Andrew's monotone chain)
      const convexHull = (pts) => {
        if (pts.length <= 3) return pts.slice();
        const sorted = pts.slice().sort((a, b) => a.x === b.x ? a.y - b.y : a.x - b.x);
        const lower = [];
        for (const p of sorted) {
          while (lower.length >= 2 && cross2D(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) {
            lower.pop();
          }
          lower.push(p);
        }
        const upper = [];
        for (let i = sorted.length - 1; i >= 0; i--) {
          const p = sorted[i];
          while (upper.length >= 2 && cross2D(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) {
            upper.pop();
          }
          upper.push(p);
        }
        lower.pop();
        upper.pop();
        return lower.concat(upper);
      };

      // Find best 4-vertex quadrilateral on a convex hull (maximizing inscribed quad area)
      // then refine edges via IRLS line fitting on the actual boundary pixels
      const fitQuadFromBoundary = (boundaryPts) => {
        if (boundaryPts.length < 16) return null;
        const hull = convexHull(boundaryPts);
        const H = hull.length;
        if (H < 4) return null;

        // Seed 4 hull indices using extreme diagonal projections
        let iTL = 0, iTR = 0, iBR = 0, iBL = 0;
        for (let i = 1; i < H; i++) {
          const p = hull[i];
          if (p.x + p.y < hull[iTL].x + hull[iTL].y) iTL = i;
          if (p.x - p.y > hull[iTR].x - hull[iTR].y) iTR = i;
          if (p.x + p.y > hull[iBR].x + hull[iBR].y) iBR = i;
          if (p.x - p.y < hull[iBL].x - hull[iBL].y) iBL = i;
        }
        // Build sorted unique 4 indices in hull order
        let idxs = Array.from(new Set([iTL, iTR, iBR, iBL])).sort((a, b) => a - b);
        if (idxs.length < 4) {
          idxs = [0, Math.floor(H / 4), Math.floor(H / 2), Math.floor((3 * H) / 4)];
        }

        const polyArea4 = (i0, i1, i2, i3) => {
          const s = [i0, i1, i2, i3].sort((u, v) => u - v);
          const a = hull[s[0]], b = hull[s[1]], c = hull[s[2]], d = hull[s[3]];
          return Math.abs(cross2D(a, b, c)) * 0.5 + Math.abs(cross2D(a, c, d)) * 0.5;
        };

        // Coordinate ascent on hull vertices to maximize inscribed quad area (handles arbitrary rotation)
        let improved = true;
        for (let pass = 0; pass < 8 && improved; pass++) {
          improved = false;
          for (let k = 0; k < 4; k++) {
            let bestIdx = idxs[k];
            let bestA = polyArea4(idxs[0], idxs[1], idxs[2], idxs[3]);
            for (let j = 0; j < H; j++) {
              if (j === idxs[(k + 1) % 4] || j === idxs[(k + 2) % 4] || j === idxs[(k + 3) % 4]) continue;
              const prev = idxs[k];
              idxs[k] = j;
              const candA = polyArea4(idxs[0], idxs[1], idxs[2], idxs[3]);
              if (candA > bestA + 1e-3) {
                bestA = candA;
                bestIdx = j;
                improved = true;
              }
              idxs[k] = prev;
            }
            idxs[k] = bestIdx;
          }
        }
        idxs.sort((u, v) => u - v);

        const seed = orderCorners([hull[idxs[0]], hull[idxs[1]], hull[idxs[2]], hull[idxs[3]]]);
        if (!seed) return null;

        // Refine each of the 4 sides via IRLS line fitting on boundary points belonging to that edge
        const edges = [
          [seed[0], seed[1]], // top
          [seed[1], seed[3]], // right
          [seed[3], seed[2]], // bottom
          [seed[2], seed[0]]  // left
        ];
        const buckets = [[], [], [], []];
        const tol = Math.max(5, Math.min(width, height) * 0.03);

        for (let i = 0; i < boundaryPts.length; i++) {
          const p = boundaryPts[i];
          let bestEdge = -1;
          let bestDist = tol;
          for (let e = 0; e < 4; e++) {
            const A = edges[e][0];
            const B = edges[e][1];
            const vx = B.x - A.x;
            const vy = B.y - A.y;
            const len2 = vx * vx + vy * vy;
            if (len2 < 4) continue;
            const t = ((p.x - A.x) * vx + (p.y - A.y) * vy) / len2;
            // Exclude 10% near corners so rounded corners don't tilt the fitted edge
            if (t < 0.1 || t > 0.9) continue;
            const px = A.x + t * vx;
            const py = A.y + t * vy;
            const d = Math.hypot(p.x - px, p.y - py);
            if (d < bestDist) {
              bestDist = d;
              bestEdge = e;
            }
          }
          if (bestEdge !== -1) buckets[bestEdge].push(p);
        }

        if (buckets.every(b => b.length >= 6)) {
          const lines = buckets.map(fitLineIRLS);
          const cTL = intersectLines(lines[3], lines[0]);
          const cTR = intersectLines(lines[0], lines[1]);
          const cBR = intersectLines(lines[1], lines[2]);
          const cBL = intersectLines(lines[2], lines[3]);
          const refined = [cTL, cTR, cBL, cBR];
          if (isValidQuad(refined)) return refined;
        }

        return isValidQuad(seed) ? seed : null;
      };

      // =====================================================================
      // STRATEGY B: Foreground Card Quadrilateral (RGB + Luma Otsu + Outer Contour)
      // =====================================================================
      const detectCardQuad = () => {
        // Sample full 3% perimeter for robust median background color & MAD
        const borderR = [], borderG = [], borderB = [];
        const margin = Math.max(2, Math.floor(Math.min(width, height) * 0.025));
        const step = Math.max(1, Math.floor(Math.max(width, height) / 120));
        for (let x = 0; x < width; x += step) {
          for (const y of [margin, height - 1 - margin]) {
            const p = (y * width + x) * 4;
            borderR.push(rgba[p]); borderG.push(rgba[p + 1]); borderB.push(rgba[p + 2]);
          }
        }
        for (let y = 0; y < height; y += step) {
          for (const x of [margin, width - 1 - margin]) {
            const p = (y * width + x) * 4;
            borderR.push(rgba[p]); borderG.push(rgba[p + 1]); borderB.push(rgba[p + 2]);
          }
        }
        const median = (arr) => {
          const s = arr.slice().sort((a, b) => a - b);
          return s[Math.floor(s.length / 2)] || 0;
        };
        const bgR = median(borderR), bgG = median(borderG), bgB = median(borderB);

        const borderDists = [];
        for (let i = 0; i < borderR.length; i++) {
          borderDists.push(Math.hypot(borderR[i] - bgR, borderG[i] - bgG, borderB[i] - bgB));
        }
        const bgMad = median(borderDists);

        // Compute per-pixel distance from background (0..255 scaled)
        const dist = new Uint8Array(N);
        const hist = new Uint32Array(256);
        for (let i = 0; i < N; i++) {
          const p = i * 4;
          const d = Math.min(255, Math.round(Math.hypot(rgba[p] - bgR, rgba[p + 1] - bgG, rgba[p + 2] - bgB) * 0.65));
          dist[i] = d;
          hist[d]++;
        }

        // Otsu threshold on distance histogram
        let totalSum = 0;
        for (let t = 0; t < 256; t++) totalSum += t * hist[t];
        let sumB = 0, wB = 0, maxVar = 0, otsuT = 28;
        for (let t = 0; t < 256; t++) {
          wB += hist[t];
          if (wB === 0) continue;
          const wF = N - wB;
          if (wF === 0) break;
          sumB += t * hist[t];
          const mB = sumB / wB;
          const mF = (totalSum - sumB) / wF;
          const v = wB * wF * (mB - mF) * (mB - mF);
          if (v > maxVar) { maxVar = v; otsuT = t; }
        }
        const thresh = Math.max(18, Math.round(bgMad * 2.6), Math.min(Math.round(otsuT * 0.65), 90));

        // Build foreground mask
        const mask = new Uint8Array(N);
        let fgCount = 0;
        for (let i = 0; i < N; i++) {
          if (dist[i] >= thresh) {
            mask[i] = 1;
            fgCount++;
          }
        }
        const fgRatio = fgCount / N;
        if (fgRatio < 0.05 || fgRatio > 0.94) return null;

        // Flood-fill exterior background from image edges so interior punched holes
        // are NEVER treated as outer card boundary pixels
        const isOuterBg = new Uint8Array(N);
        const queue = new Int32Array(N);
        let bgHead = 0, bgTail = 0;
        const enqueueBg = (idx) => {
          if (!mask[idx] && !isOuterBg[idx]) {
            isOuterBg[idx] = 1;
            queue[bgTail++] = idx;
          }
        };
        for (let x = 0; x < width; x++) {
          enqueueBg(x);
          enqueueBg((height - 1) * width + x);
        }
        for (let y = 1; y < height - 1; y++) {
          enqueueBg(y * width);
          enqueueBg(y * width + (width - 1));
        }
        while (bgHead < bgTail) {
          const cur = queue[bgHead++];
          const cx = cur % width;
          const cy = (cur - cx) / width;
          if (cx > 0) enqueueBg(cur - 1);
          if (cx < width - 1) enqueueBg(cur + 1);
          if (cy > 0) enqueueBg(cur - width);
          if (cy < height - 1) enqueueBg(cur + width);
        }

        // Connected component labeling (BFS) on solid foreground (mask || !isOuterBg)
        const visited = new Uint8Array(N);
        let bestComp = null;
        let bestScore = 0;

        for (let y = 1; y < height - 1; y++) {
          for (let x = 1; x < width - 1; x++) {
            const idx = y * width + x;
            if (isOuterBg[idx] || visited[idx]) continue;

            let qHead = 0, qTail = 0;
            queue[qTail++] = idx;
            visited[idx] = 1;
            let borderTouch = 0;
            const compBoundary = [];

            while (qHead < qTail) {
              const cur = queue[qHead++];
              const cx = cur % width;
              const cy = (cur - cx) / width;
              if (cx === 0 || cx === width - 1 || cy === 0 || cy === height - 1) borderTouch++;

              let isOuterEdge = false;
              const nbrs = [
                cx > 0 ? cur - 1 : -1,
                cx < width - 1 ? cur + 1 : -1,
                cy > 0 ? cur - width : -1,
                cy < height - 1 ? cur + width : -1
              ];
              for (let k = 0; k < 4; k++) {
                const nb = nbrs[k];
                if (nb === -1 || isOuterBg[nb]) {
                  isOuterEdge = true;
                } else if (!visited[nb]) {
                  visited[nb] = 1;
                  queue[qTail++] = nb;
                }
              }
              if (isOuterEdge) compBoundary.push({ x: cx, y: cy });
            }

            // Favor large components that don't span the entire outer photo border
            const areaFrac = qTail / N;
            if (areaFrac < 0.05) continue;
            const borderPenalty = borderTouch > (width + height) * 0.4 ? 0.35 : 1.0;
            const score = qTail * borderPenalty;
            if (score > bestScore) {
              bestScore = score;
              bestComp = compBoundary;
            }
          }
        }

        if (!bestComp || bestComp.length < 24) return null;
        return fitQuadFromBoundary(bestComp);
      };

      // =====================================================================
      // STRATEGY A: Gridline / Printed Chart Frame Detector (Cross Stitch & Filet)
      // =====================================================================
      const detectGridFrame = () => {
        // Compute directional Sobel gradients
        const gxAbs = new Float32Array(N);
        const gyAbs = new Float32Array(N);
        const colProj = new Float64Array(width);
        const rowProj = new Float64Array(height);

        for (let y = 1; y < height - 1; y++) {
          const ym = (y - 1) * width;
          const y0 = y * width;
          const yp = (y + 1) * width;
          for (let x = 1; x < width - 1; x++) {
            const gx = -smooth[ym + x - 1] + smooth[ym + x + 1]
                       - 2 * smooth[y0 + x - 1] + 2 * smooth[y0 + x + 1]
                       - smooth[yp + x - 1] + smooth[yp + x + 1];
            const gy = -smooth[ym + x - 1] - 2 * smooth[ym + x] - smooth[ym + x + 1]
                       + smooth[yp + x - 1] + 2 * smooth[yp + x] + smooth[yp + x + 1];
            const ax = Math.abs(gx);
            const ay = Math.abs(gy);
            gxAbs[y0 + x] = ax;
            gyAbs[y0 + x] = ay;
            if (ax > 26 && ax > ay * 1.35) colProj[x] += ax;
            if (ay > 26 && ay > ax * 1.35) rowProj[y] += ay;
          }
        }

        const findStrongPeaks = (proj, len, minGap) => {
          let maxVal = 0, sumVal = 0;
          for (let i = 2; i < len - 2; i++) {
            if (proj[i] > maxVal) maxVal = proj[i];
            sumVal += proj[i];
          }
          const meanVal = sumVal / Math.max(1, len - 4);
          if (maxVal < meanVal * 2.2 || maxVal < 400) return [];
          const peakThresh = Math.max(meanVal * 1.25, maxVal * 0.14);
          const peaks = [];
          for (let i = 2; i < len - 2; i++) {
            if (proj[i] >= peakThresh && proj[i] >= proj[i - 1] && proj[i] >= proj[i + 1]) {
              if (peaks.length === 0 || i - peaks[peaks.length - 1] >= minGap) {
                peaks.push(i);
              } else if (proj[i] > proj[peaks[peaks.length - 1]]) {
                peaks[peaks.length - 1] = i;
              }
            }
          }
          return peaks;
        };

        const minGap = Math.max(3, Math.floor(Math.min(width, height) * 0.012));
        const xPeaks = findStrongPeaks(colProj, width, minGap);
        const yPeaks = findStrongPeaks(rowProj, height, minGap);

        if (xPeaks.length < 3 || yPeaks.length < 3) return null;

        // Trim isolated outlier lines far from the main periodic cluster
        const trimCluster = (peaks) => {
          if (peaks.length < 4) return [peaks[0], peaks[peaks.length - 1]];
          const diffs = [];
          for (let i = 1; i < peaks.length; i++) diffs.push(peaks[i] - peaks[i - 1]);
          diffs.sort((a, b) => a - b);
          const medStep = diffs[Math.floor(diffs.length / 2)];
          const maxJump = Math.max(medStep * 2.15, 16);

          // Find longest contiguous run of peaks with gap <= maxJump
          let bestStart = 0, bestEnd = 0, curStart = 0;
          for (let i = 1; i < peaks.length; i++) {
            if (peaks[i] - peaks[i - 1] > maxJump) {
              if (i - 1 - curStart > bestEnd - bestStart) {
                bestStart = curStart;
                bestEnd = i - 1;
              }
              curStart = i;
            }
          }
          if (peaks.length - 1 - curStart > bestEnd - bestStart) {
            bestStart = curStart;
            bestEnd = peaks.length - 1;
          }
          return [peaks[bestStart], peaks[bestEnd]];
        };

        const [x0, x1] = trimCluster(xPeaks);
        const [y0, y1] = trimCluster(yPeaks);

        if (x1 - x0 < width * 0.2 || y1 - y0 < height * 0.2) return null;

        // Refine slightly tilted outer grid borders by fitting lines along the 4 perimeter strips
        const strip = Math.max(4, Math.round(Math.min(width, height) * 0.025));
        const topPts = [], botPts = [], leftPts = [], rightPts = [];

        for (let x = x0 + strip; x <= x1 - strip; x += 2) {
          let bestTopY = -1, bestTopV = 35;
          for (let y = Math.max(1, y0 - strip); y <= Math.min(height - 2, y0 + strip); y++) {
            if (gyAbs[y * width + x] > bestTopV) { bestTopV = gyAbs[y * width + x]; bestTopY = y; }
          }
          if (bestTopY !== -1) topPts.push({ x, y: bestTopY });

          let bestBotY = -1, bestBotV = 35;
          for (let y = Math.max(1, y1 - strip); y <= Math.min(height - 2, y1 + strip); y++) {
            if (gyAbs[y * width + x] > bestBotV) { bestBotV = gyAbs[y * width + x]; bestBotY = y; }
          }
          if (bestBotY !== -1) botPts.push({ x, y: bestBotY });
        }

        for (let y = y0 + strip; y <= y1 - strip; y += 2) {
          let bestLeftX = -1, bestLeftV = 35;
          for (let x = Math.max(1, x0 - strip); x <= Math.min(width - 2, x0 + strip); x++) {
            if (gxAbs[y * width + x] > bestLeftV) { bestLeftV = gxAbs[y * width + x]; bestLeftX = x; }
          }
          if (bestLeftX !== -1) leftPts.push({ x: bestLeftX, y });

          let bestRightX = -1, bestRightV = 35;
          for (let x = Math.max(1, x1 - strip); x <= Math.min(width - 2, x1 + strip); x++) {
            if (gxAbs[y * width + x] > bestRightV) { bestRightV = gxAbs[y * width + x]; bestRightX = x; }
          }
          if (bestRightX !== -1) rightPts.push({ x: bestRightX, y });
        }

        if (topPts.length >= 6 && botPts.length >= 6 && leftPts.length >= 6 && rightPts.length >= 6) {
          const lTop = fitLineIRLS(topPts);
          const lBot = fitLineIRLS(botPts);
          const lLeft = fitLineIRLS(leftPts);
          const lRight = fitLineIRLS(rightPts);
          const refined = [
            intersectLines(lLeft, lTop),
            intersectLines(lTop, lRight),
            intersectLines(lBot, lLeft),
            intersectLines(lRight, lBot)
          ];
          if (isValidQuad(refined)) return refined;
        }

        const boxQuad = [
          { x: x0, y: y0 },
          { x: x1, y: y0 },
          { x: x0, y: y1 },
          { x: x1, y: y1 }
        ];
        return isValidQuad(boxQuad) ? boxQuad : null;
      };

      // =====================================================================
      // STRATEGY C: Adaptive Local-Contrast Pattern Bounds (Tight crops / Uneven lighting)
      // =====================================================================
      const detectAdaptiveMarksQuad = () => {
        // Integral image of smooth luminance for O(1) local box mean
        const iw = width + 1;
        const integral = new Float64Array(iw * (height + 1));
        for (let y = 0; y < height; y++) {
          let rowSum = 0;
          const sRow = y * width;
          const iPrev = y * iw;
          const iCur = (y + 1) * iw;
          for (let x = 0; x < width; x++) {
            rowSum += smooth[sRow + x];
            integral[iCur + x + 1] = integral[iPrev + x + 1] + rowSum;
          }
        }

        const win = Math.max(8, Math.round(Math.min(width, height) * 0.06));
        const markPts = [];
        const invert = Boolean(chkInvert && chkInvert.checked);

        for (let y = 2; y < height - 2; y += 2) {
          const y0 = Math.max(0, y - win);
          const y1 = Math.min(height, y + win + 1);
          for (let x = 2; x < width - 2; x += 2) {
            const x0 = Math.max(0, x - win);
            const x1 = Math.min(width, x + win + 1);
            const area = (x1 - x0) * (y1 - y0);
            const localMean = (integral[y1 * iw + x1] - integral[y0 * iw + x1] - integral[y1 * iw + x0] + integral[y0 * iw + x0]) / area;
            const diff = invert ? (smooth[y * width + x] - localMean) : (localMean - smooth[y * width + x]);
            if (diff > 24) {
              markPts.push({ x, y });
            }
          }
        }

        if (markPts.length < 30) return null;

        // Robust 2nd..98th percentile bounding quad (ignores stray dust near edges)
        const xs = markPts.map(p => p.x).sort((a, b) => a - b);
        const ys = markPts.map(p => p.y).sort((a, b) => a - b);
        const lo = Math.floor(xs.length * 0.02);
        const hi = Math.min(xs.length - 1, Math.floor(xs.length * 0.98));
        const padX = (xs[hi] - xs[lo]) / Math.max(4, (parseInt(digiColsInput.value) || 24) * 2);
        const padY = (ys[hi] - ys[lo]) / Math.max(4, (parseInt(digiRowsInput.value) || 60) * 2);

        const x0 = Math.max(0, xs[lo] - padX);
        const x1 = Math.min(width - 1, xs[hi] + padX);
        const y0 = Math.max(0, ys[lo] - padY);
        const y1 = Math.min(height - 1, ys[hi] + padY);
        const quad = [
          { x: x0, y: y0 },
          { x: x1, y: y0 },
          { x: x0, y: y1 },
          { x: x1, y: y1 }
        ];
        return isValidQuad(quad) ? quad : null;
      };

      // =====================================================================
      // STRATEGY D: Multi-Component Rotated Filet Pattern Detector (Gridless / Disconnected / Tilted)
      // =====================================================================
      const detectFiletPatternQuad = () => {
        const invert = Boolean(chkInvert && chkInvert.checked);

        // Determine search ROI and paper background luminance:
        // If a bright paper sheet sits on a dark desk, search strictly inside the paper quad.
        const borderLums = [];
        const bMargin = Math.max(2, Math.floor(Math.min(width, height) * 0.02));
        for (let x = 0; x < width; x += 3) {
          borderLums.push(smooth[bMargin * width + x], smooth[(height - 1 - bMargin) * width + x]);
        }
        for (let y = 0; y < height; y += 3) {
          borderLums.push(smooth[y * width + bMargin], smooth[y * width + (width - 1 - bMargin)]);
        }
        borderLums.sort((a, b) => a - b);
        const borderMed = borderLums[Math.floor(borderLums.length * 0.5)] || 240;

        let roiX0 = 2, roiY0 = 2, roiX1 = width - 3, roiY1 = height - 3;
        let bgLum = borderMed;

        if (!invert && borderMed < 115) {
          const paperQuad = detectCardQuad();
          if (paperQuad) {
            const pxs = paperQuad.map(p => p.x);
            const pys = paperQuad.map(p => p.y);
            const padX = Math.max(4, Math.round((Math.max(...pxs) - Math.min(...pxs)) * 0.03));
            const padY = Math.max(4, Math.round((Math.max(...pys) - Math.min(...pys)) * 0.03));
            roiX0 = Math.max(2, Math.round(Math.min(...pxs)) + padX);
            roiX1 = Math.min(width - 3, Math.round(Math.max(...pxs)) - padX);
            roiY0 = Math.max(2, Math.round(Math.min(...pys)) + padY);
            roiY1 = Math.min(height - 3, Math.round(Math.max(...pys)) - padY);
            if (roiX1 - roiX0 < 24 || roiY1 - roiY0 < 24) return null;
            const innerLums = [];
            for (let y = roiY0; y <= roiY1; y += 3) {
              for (let x = roiX0; x <= roiX1; x += 3) innerLums.push(smooth[y * width + x]);
            }
            innerLums.sort((a, b) => a - b);
            bgLum = innerLums[Math.floor(innerLums.length * 0.85)] || 230;
          }
        }

        // Compute local background contrast inside ROI (handles both solid black & shaded/colored blocks)
        const roiW = roiX1 - roiX0 + 1;
        const roiH = roiY1 - roiY0 + 1;
        const diffBuf = new Uint8Array(N);
        const diffHist = new Uint32Array(256);
        let roiPixels = 0;

        // Also compute light local illumination estimate on 40px blocks for shadowed paper
        const iw = width + 1;
        const integral = new Float64Array(iw * (height + 1));
        for (let y = 0; y < height; y++) {
          let rs = 0;
          const rOff = y * width;
          const iPrev = y * iw;
          const iCur = (y + 1) * iw;
          for (let x = 0; x < width; x++) {
            rs += smooth[rOff + x];
            integral[iCur + x + 1] = integral[iPrev + x + 1] + rs;
          }
        }
        const locWin = Math.max(18, Math.round(Math.min(roiW, roiH) * 0.14));

        for (let y = roiY0; y <= roiY1; y++) {
          const y0 = Math.max(roiY0, y - locWin);
          const y1 = Math.min(roiY1 + 1, y + locWin + 1);
          for (let x = roiX0; x <= roiX1; x++) {
            const x0 = Math.max(roiX0, x - locWin);
            const x1 = Math.min(roiX1 + 1, x + locWin + 1);
            const locMean = (integral[y1 * iw + x1] - integral[y0 * iw + x1] - integral[y1 * iw + x0] + integral[y0 * iw + x0]) / ((x1 - x0) * (y1 - y0));
            const ref = invert ? Math.min(bgLum, locMean) : Math.max(bgLum * 0.72, Math.min(bgLum, locMean * 1.08));
            const rawDiff = invert ? (smooth[y * width + x] - ref) : (ref - smooth[y * width + x]);
            const d = rawDiff > 0 ? Math.min(255, Math.round(rawDiff)) : 0;
            diffBuf[y * width + x] = d;
            diffHist[d]++;
            roiPixels++;
          }
        }

        // Otsu threshold on foreground contrast histogram
        let totalSum = 0;
        for (let t = 0; t < 256; t++) totalSum += t * diffHist[t];
        let sumB = 0, wB = 0, maxVar = 0, otsuT = 40;
        for (let t = 0; t < 256; t++) {
          wB += diffHist[t];
          if (wB === 0) continue;
          const wF = roiPixels - wB;
          if (wF === 0) break;
          sumB += t * diffHist[t];
          const mB = sumB / wB;
          const mF = (totalSum - sumB) / wF;
          const v = wB * wF * (mB - mF) * (mB - mF);
          if (v > maxVar) { maxVar = v; otsuT = t; }
        }
        const fgThresh = Math.max(28, Math.min(otsuT, 120));

        // Build foreground mask and extract connected components to drop dust & isolated header/footer bars
        const fg = new Uint8Array(N);
        let totalFg = 0;
        for (let y = roiY0; y <= roiY1; y++) {
          const rOff = y * width;
          for (let x = roiX0; x <= roiX1; x++) {
            if (diffBuf[rOff + x] >= fgThresh) {
              fg[rOff + x] = 1;
              totalFg++;
            }
          }
        }
        if (totalFg < 40 || totalFg > roiPixels * 0.92) return null;

        const visited = new Uint8Array(N);
        const queue = new Int32Array(N);
        const comps = [];
        for (let y = roiY0; y <= roiY1; y++) {
          for (let x = roiX0; x <= roiX1; x++) {
            const start = y * width + x;
            if (!fg[start] || visited[start]) continue;
            let qh = 0, qt = 0;
            visited[start] = 1;
            queue[qt++] = start;
            let minX = x, maxX = x, minY = y, maxY = y;
            const pix = [];
            while (qh < qt) {
              const cur = queue[qh++];
              pix.push(cur);
              const cx = cur % width;
              const cy = (cur - cx) / width;
              if (cx < minX) minX = cx;
              if (cx > maxX) maxX = cx;
              if (cy < minY) minY = cy;
              if (cy > maxY) maxY = cy;
              if (cx > roiX0 && fg[cur - 1] && !visited[cur - 1]) { visited[cur - 1] = 1; queue[qt++] = cur - 1; }
              if (cx < roiX1 && fg[cur + 1] && !visited[cur + 1]) { visited[cur + 1] = 1; queue[qt++] = cur + 1; }
              if (cy > roiY0 && fg[cur - width] && !visited[cur - width]) { visited[cur - width] = 1; queue[qt++] = cur - width; }
              if (cy < roiY1 && fg[cur + width] && !visited[cur + width]) { visited[cur + width] = 1; queue[qt++] = cur + width; }
            }
            comps.push({ pix, area: pix.length, minX, maxX, minY, maxY });
          }
        }

        // Filter out tiny specks and sort largest-first so index 0 is the main pattern body (not a top header bar)
        const validComps = comps.filter(c => c.area >= 10).sort((a, b) => b.area - a.area);
        if (validComps.length === 0) return null;

        // Compute main body bounds (ignoring tiny isolated strips near top/bottom/side edges like headers or page numbers)
        const keptMask = new Uint8Array(N);
        let coreMinX = validComps[0].minX, coreMaxX = validComps[0].maxX;
        let coreMinY = validComps[0].minY, coreMaxY = validComps[0].maxY;
        const totalValidArea = validComps.reduce((s, c) => s + c.area, 0);

        // Iteratively expand core bounds with legitimate pattern blocks while rejecting isolated thin title/footer bars
        let changed = true;
        const used = new Uint8Array(validComps.length);
        used[0] = 1;
        while (changed) {
          changed = false;
          for (let i = 0; i < validComps.length; i++) {
            if (used[i]) continue;
            const c = validComps[i];
            const cw = c.maxX - c.minX + 1;
            const ch = c.maxY - c.minY + 1;
            const gapX = Math.max(0, c.minX - coreMaxX, coreMinX - c.maxX);
            const gapY = Math.max(0, c.minY - coreMaxY, coreMinY - c.maxY);
            // Reject thin elongated header/footer bars sitting far outside the pattern in Y or X
            const isHeaderBar = (ch < roiH * 0.045 && cw > ch * 4 && gapY > roiH * 0.06 && c.area < totalValidArea * 0.08);
            const isSideLabel = (cw < roiW * 0.045 && ch > cw * 4 && gapX > roiW * 0.06 && c.area < totalValidArea * 0.08);
            const isIsolatedFooterBox = (c.area < totalValidArea * 0.02 && (gapY > roiH * 0.05 || gapX > roiW * 0.05) && ch < roiH * 0.04);
            const isCornerLabel = (c.area < totalValidArea * 0.005 && gapX > 4 && gapY > 4 && Math.max(cw, ch) < Math.min(roiW, roiH) * 0.12);
            if (isHeaderBar || isSideLabel || isIsolatedFooterBox || isCornerLabel) continue;
            used[i] = 1;
            if (c.minX < coreMinX) coreMinX = c.minX;
            if (c.maxX > coreMaxX) coreMaxX = c.maxX;
            if (c.minY < coreMinY) coreMinY = c.minY;
            if (c.maxY > coreMaxY) coreMaxY = c.maxY;
            changed = true;
          }
        }

        const patternPts = [];
        for (let i = 0; i < validComps.length; i++) {
          if (!used[i]) continue;
          const pix = validComps[i].pix;
          for (let k = 0; k < pix.length; k++) {
            const idx = pix[k];
            keptMask[idx] = 1;
            const px = idx % width;
            patternPts.push({ x: px, y: (idx - px) / width });
          }
        }
        if (patternPts.length < 40) return null;

        // Estimate dominant block-edge orientation angle in [-20°, +20°] (0.25° bins, folded mod 90°)
        const binCount = 161; // -20.0° .. +20.0° in 0.25° steps
        const angHist = new Float64Array(binCount);
        for (let y = Math.max(1, coreMinY - 1); y <= Math.min(height - 2, coreMaxY + 1); y++) {
          const ym = (y - 1) * width, y0 = y * width, yp = (y + 1) * width;
          for (let x = Math.max(1, coreMinX - 1); x <= Math.min(width - 2, coreMaxX + 1); x++) {
            if (!keptMask[y0 + x] && !keptMask[y0 + x - 1] && !keptMask[y0 + x + 1] && !keptMask[ym + x] && !keptMask[yp + x]) continue;
            const gx = -smooth[ym + x - 1] + smooth[ym + x + 1] - 2 * smooth[y0 + x - 1] + 2 * smooth[y0 + x + 1] - smooth[yp + x - 1] + smooth[yp + x + 1];
            const gy = -smooth[ym + x - 1] - 2 * smooth[ym + x] - smooth[ym + x + 1] + smooth[yp + x - 1] + 2 * smooth[yp + x] + smooth[yp + x + 1];
            const mag = Math.hypot(gx, gy);
            if (mag < 45) continue;
            let deg = ((Math.atan2(gy, gx) * 180 / Math.PI) % 90 + 90) % 90;
            if (deg > 45) deg -= 90;
            if (deg >= -20 && deg <= 20) {
              const bin = Math.round((deg + 20) * 4);
              if (bin >= 0 && bin < binCount) angHist[bin] += mag;
            }
          }
        }

        // Smooth orientation histogram & pick peak
        let bestBin = 80, bestAngVal = 0;
        for (let b = 1; b < binCount - 1; b++) {
          const s = angHist[b - 1] + 2 * angHist[b] + angHist[b + 1];
          if (s > bestAngVal) { bestAngVal = s; bestBin = b; }
        }
        let angleDeg = bestBin * 0.25 - 20;
        // Snap tiny noise angles (< 0.45°) to exact 0°
        if (Math.abs(angleDeg) < 0.45) angleDeg = 0;
        const rad = (angleDeg * Math.PI) / 180;
        const cosA = Math.cos(rad);
        const sinA = Math.sin(rad);

        // Project all kept filet pattern pixels onto rotated (u, v) axes
        let uMin = Infinity, uMax = -Infinity, vMin = Infinity, vMax = -Infinity;
        for (let i = 0; i < patternPts.length; i++) {
          const p = patternPts[i];
          const u = p.x * cosA + p.y * sinA;
          const v = -p.x * sinA + p.y * cosA;
          if (u < uMin) uMin = u;
          if (u > uMax) uMax = u;
          if (v < vMin) vMin = v;
          if (v > vMax) vMax = v;
        }
        // Account for 1px pixel footprint symmetrically around integer pixel centers
        uMin -= 0.5;
        uMax += 0.5;
        vMin -= 0.5;
        vMax += 0.5;

        const toXY = (u, v) => ({
          x: Math.max(0, Math.min(width - 1, u * cosA - v * sinA)),
          y: Math.max(0, Math.min(height - 1, u * sinA + v * cosA))
        });

        const quad = [
          toXY(uMin, vMin), // TL
          toXY(uMax, vMin), // TR
          toXY(uMin, vMax), // BL
          toXY(uMax, vMax)  // BR
        ];
        if (!isValidQuad(quad)) return null;
        return { quad, angleDeg, patternPts };
      };

      // =====================================================================
      // HIGH-RES REFINEMENT & GRID SIZE ESTIMATION (Preserves Fine 4-5px Cells)
      // =====================================================================
      const buildHiResGray = () => {
        const hiMaxDim = 1600;
        let hiW = digiImage.width;
        let hiH = digiImage.height;
        if (hiW > hiMaxDim || hiH > hiMaxDim) {
          const s = Math.min(hiMaxDim / hiW, hiMaxDim / hiH);
          hiW = Math.max(64, Math.round(hiW * s));
          hiH = Math.max(64, Math.round(hiH * s));
        }
        const hiCanvas = document.createElement('canvas');
        hiCanvas.width = hiW;
        hiCanvas.height = hiH;
        const hiCtx = hiCanvas.getContext('2d');
        hiCtx.drawImage(digiImage, 0, 0, hiW, hiH);
        const hiRgba = hiCtx.getImageData(0, 0, hiW, hiH).data;
        const hiGray = new Float32Array(hiW * hiH);
        for (let i = 0; i < hiW * hiH; i++) {
          const p = i * 4;
          hiGray[i] = 0.299 * hiRgba[p] + 0.587 * hiRgba[p + 1] + 0.114 * hiRgba[p + 2];
        }
        if (autoEnhance) {
          autoContrastGray(hiGray, 4.0);
        }
        return { hiGray, hiW, hiH };
      };

      const sampleHiBilinear = (hiGray, hiW, hiH, fx, fy) => {
        const x0 = Math.max(0, Math.min(hiW - 1, Math.floor(fx)));
        const y0 = Math.max(0, Math.min(hiH - 1, Math.floor(fy)));
        const x1 = Math.min(hiW - 1, x0 + 1);
        const y1 = Math.min(hiH - 1, y0 + 1);
        const tx = Math.max(0, Math.min(1, fx - x0));
        const ty = Math.max(0, Math.min(1, fy - y0));
        const v00 = hiGray[y0 * hiW + x0];
        const v10 = hiGray[y0 * hiW + x1];
        const v01 = hiGray[y1 * hiW + x0];
        const v11 = hiGray[y1 * hiW + x1];
        return (v00 * (1 - tx) + v10 * tx) * (1 - ty) + (v01 * (1 - tx) + v11 * tx) * ty;
      };

      // Snap quad edges to the sub-pixel center of a printed dark (or light) frame line
      // when all 4 edges have a crisp border stroke flanked by contrasting exterior & interior.
      const refineBorderQuadOnHiRes = (hiQuad, hiGray, hiW, hiH) => {
        const invert = Boolean(chkInvert && chkInvert.checked);
        const cx = 0.25 * (hiQuad[0].x + hiQuad[1].x + hiQuad[2].x + hiQuad[3].x);
        const cy = 0.25 * (hiQuad[0].y + hiQuad[1].y + hiQuad[2].y + hiQuad[3].y);
        const edgeDefs = [
          [hiQuad[0], hiQuad[1]], // top
          [hiQuad[1], hiQuad[3]], // right
          [hiQuad[3], hiQuad[2]], // bottom
          [hiQuad[2], hiQuad[0]]  // left
        ];

        const fittedLines = [];
        for (let e = 0; e < 4; e++) {
          const A = edgeDefs[e][0];
          const B = edgeDefs[e][1];
          const dx = B.x - A.x;
          const dy = B.y - A.y;
          const len = Math.hypot(dx, dy);
          if (len < 40) return hiQuad;

          // Unit inward normal pointing toward quad centroid
          let nx = -dy / len;
          let ny = dx / len;
          const mx = 0.5 * (A.x + B.x);
          const my = 0.5 * (A.y + B.y);
          if ((cx - mx) * nx + (cy - my) * ny < 0) {
            nx = -nx;
            ny = -ny;
          }

          const numSamples = 60;
          const pts = [];
          const searchR = 7;

          for (let s = 0; s < numSamples; s++) {
            const t = 0.06 + (0.88 * s) / (numSamples - 1);
            const bx = A.x + dx * t;
            const by = A.y + dy * t;

            // Sample profile along normal: negative d = outward, positive d = inward
            const prof = [];
            for (let d = -searchR - 3; d <= searchR + 3; d++) {
              const px = bx + nx * d;
              const py = by + ny * d;
              if (px < 1 || px >= hiW - 2 || py < 1 || py >= hiH - 2) {
                prof.push(invert ? 0 : 255);
              } else {
                prof.push(sampleHiBilinear(hiGray, hiW, hiH, px, py));
              }
            }
            const off = searchR + 3;

            // Find strongest dark (or bright if inverted) ridge within [-searchR, +searchR]
            let bestD = null;
            let bestContrast = 0;
            for (let d = -searchR; d <= searchR; d++) {
              const v = prof[off + d];
              const outerRef = Math.max(prof[off + d - 2], prof[off + d - 3]);
              const innerRef = Math.max(prof[off + d + 2], prof[off + d + 3]);
              const outerMin = Math.min(prof[off + d - 2], prof[off + d - 3]);
              const innerMin = Math.min(prof[off + d + 2], prof[off + d + 3]);
              const cOut = invert ? (v - outerMin) : (outerRef - v);
              const cIn = invert ? (v - innerMin) : (innerRef - v);
              // Must contrast cleanly on BOTH sides (true printed line, not a step edge of a card)
              if (cOut >= 35 && cIn >= 25) {
                const score = Math.min(cOut, cIn) + 0.25 * (cOut + cIn);
                if (score > bestContrast) {
                  bestContrast = score;
                  bestD = d;
                }
              }
            }

            if (bestD !== null) {
              // Parabolic / weighted sub-pixel center around bestD
              const vL = prof[off + bestD - 1];
              const vC = prof[off + bestD];
              const vR = prof[off + bestD + 1];
              const denom = (vL - 2 * vC + vR);
              let subD = bestD;
              if (Math.abs(denom) > 1e-4) {
                const delta = 0.5 * (vL - vR) / denom;
                subD = bestD + Math.max(-0.5, Math.min(0.5, delta));
              }
              pts.push({ x: bx + nx * subD, y: by + ny * subD });
            }
          }

          if (pts.length < Math.floor(numSamples * 0.65)) {
            return hiQuad; // Not a full 4-sided printed border frame
          }
          const line = fitLineIRLS(pts);
          if (!line) return hiQuad;
          fittedLines.push(line);
        }

        const refined = [
          intersectLines(fittedLines[3], fittedLines[0]), // TL
          intersectLines(fittedLines[0], fittedLines[1]), // TR
          intersectLines(fittedLines[2], fittedLines[3]), // BL
          intersectLines(fittedLines[1], fittedLines[2])  // BR
        ];
        if (!refined.every(p => p && p.x >= 0 && p.x <= hiW - 1 && p.y >= 0 && p.y <= hiH - 1)) {
          return hiQuad;
        }
        // Ensure refinement didn't jump wildly away from initial quad
        for (let i = 0; i < 4; i++) {
          if (Math.hypot(refined[i].x - hiQuad[i].x, refined[i].y - hiQuad[i].y) > 14) {
            return hiQuad;
          }
        }
        return refined;
      };

      // Snap gridless filet pattern outer edges to the outermost 50% step-edge transition
      // (preserves full 1-cell solid outer borders while achieving ~0.05px alignment on ultra-fine grids).
      const refineFiletOuterQuadOnHiRes = (hiQuad, hiGray, hiW, hiH) => {
        const invert = Boolean(chkInvert && chkInvert.checked);
        const cx = 0.25 * (hiQuad[0].x + hiQuad[1].x + hiQuad[2].x + hiQuad[3].x);
        const cy = 0.25 * (hiQuad[0].y + hiQuad[1].y + hiQuad[2].y + hiQuad[3].y);
        const edgeDefs = [
          [hiQuad[0], hiQuad[1]], // top
          [hiQuad[1], hiQuad[3]], // right
          [hiQuad[3], hiQuad[2]], // bottom
          [hiQuad[2], hiQuad[0]]  // left
        ];

        const fittedLines = [];
        let refinedEdges = 0;
        for (let e = 0; e < 4; e++) {
          const A = edgeDefs[e][0];
          const B = edgeDefs[e][1];
          const dx = B.x - A.x;
          const dy = B.y - A.y;
          const len = Math.hypot(dx, dy);
          if (len < 40) return hiQuad;

          // Unit inward normal pointing toward quad centroid
          let nx = -dy / len;
          let ny = dx / len;
          const mx = 0.5 * (A.x + B.x);
          const my = 0.5 * (A.y + B.y);
          if ((cx - mx) * nx + (cy - my) * ny < 0) {
            nx = -nx;
            ny = -ny;
          }

          const numSamples = 48;
          const pts = [];
          const profD = [];
          const profV = [];
          for (let s = 0; s < numSamples; s++) {
            const t = 0.06 + 0.88 * (s / (numSamples - 1));
            const bx = A.x + dx * t;
            const by = A.y + dy * t;
            profD.length = 0;
            profV.length = 0;
            const extVals = [];
            let intExtreme = invert ? -1 : 256;
            for (let step = 0; step <= 20; step++) {
              const d = -5.0 + step * 0.5;
              const fx = bx + nx * d;
              const fy = by + ny * d;
              const v = sampleHiBilinear(hiGray, hiW, hiH, fx, fy);
              profD.push(d);
              profV.push(v);
              if (d <= -2.0) extVals.push(v);
              if (d >= 0.0 && d <= 4.5) {
                if (invert ? (v > intExtreme) : (v < intExtreme)) intExtreme = v;
              }
            }
            if (extVals.length < 3) continue;
            extVals.sort((a, b) => a - b);
            const extMed = extVals[Math.floor(extVals.length * 0.5)];
            const contrast = invert ? (intExtreme - extMed) : (extMed - intExtreme);
            if (contrast < 50) continue;

            const mid = 0.5 * (extMed + intExtreme);
            // Walk inward from d=-4.5 to find the outermost 50% step-edge crossing
            for (let i = 1; i < profD.length; i++) {
              if (profD[i - 1] < -4.5 || profD[i] > 4.5) continue;
              const v0 = profV[i - 1], v1 = profV[i];
              const crossed = invert ? (v0 <= mid && v1 > mid) : (v0 >= mid && v1 < mid);
              if (crossed) {
                const frac = Math.abs(v0 - mid) / Math.max(1e-6, Math.abs(v0 - v1));
                const subD = profD[i - 1] + frac * (profD[i] - profD[i - 1]);
                pts.push({ x: bx + nx * subD, y: by + ny * subD });
                break;
              }
            }
          }

          if (pts.length >= Math.floor(numSamples * 0.45)) {
            const line = fitLineIRLS(pts);
            if (line) {
              fittedLines.push(line);
              refinedEdges++;
              continue;
            }
          }
          // Sparse edge (e.g. decorative medallion): keep original edge line unchanged
          const origLine = fitLineIRLS([A, B]);
          if (!origLine) return hiQuad;
          fittedLines.push(origLine);
        }

        if (refinedEdges === 0) return hiQuad;
        const refined = [
          intersectLines(fittedLines[3], fittedLines[0]), // TL
          intersectLines(fittedLines[0], fittedLines[1]), // TR
          intersectLines(fittedLines[2], fittedLines[3]), // BL
          intersectLines(fittedLines[1], fittedLines[2])  // BR
        ];
        if (!refined.every(p => p && p.x >= 0 && p.x <= hiW - 1 && p.y >= 0 && p.y <= hiH - 1)) {
          return hiQuad;
        }
        for (let i = 0; i < 4; i++) {
          if (Math.hypot(refined[i].x - hiQuad[i].x, refined[i].y - hiQuad[i].y) > 6) {
            return hiQuad;
          }
        }
        return refined;
      };

      const estimateGridDimensions = (hiQuad, hiGray, hiW, hiH) => {
        const [qTL, qTR, qBL, qBR] = hiQuad;
        const avgW = 0.5 * (Math.hypot(qTR.x - qTL.x, qTR.y - qTL.y) + Math.hypot(qBR.x - qBL.x, qBR.y - qBL.y));
        const avgH = 0.5 * (Math.hypot(qBL.x - qTL.x, qBL.y - qTL.y) + Math.hypot(qBR.x - qTR.x, qBR.y - qTR.y));
        if (avgW < 24 || avgH < 24) return null;

        // Rectify hi-res quad into an orthogonal grayscale patch (up to 1200px on longest side
        // so dense 150-row charts preserve full native 1px gridline sharpness).
        const targetMax = 1200;
        const warpScale = Math.min(targetMax / Math.max(avgW, avgH), 1.5);
        const warpW = Math.max(48, Math.round(avgW * warpScale));
        const warpH = Math.max(48, Math.round(avgH * warpScale));
        const rect = new Float32Array(warpW * warpH);

        for (let y = 0; y < warpH; y++) {
          const v = (y + 0.5) / warpH;
          const lx = qTL.x * (1 - v) + qBL.x * v;
          const ly = qTL.y * (1 - v) + qBL.y * v;
          const rx = qTR.x * (1 - v) + qBR.x * v;
          const ry = qTR.y * (1 - v) + qBR.y * v;
          const rowOff = y * warpW;
          for (let x = 0; x < warpW; x++) {
            const u = (x + 0.5) / warpW;
            rect[rowOff + x] = sampleHiBilinear(hiGray, hiW, hiH, lx * (1 - u) + rx * u, ly * (1 - u) + ry * u);
          }
        }

        const invert = Boolean(chkInvert && chkInvert.checked);

        // 1. 70th-percentile gridline darkness profile: printed gridlines run continuously across
        // the entire chart (so their 70th percentile stays dark), while sparse stitches/letters/X's
        // leave >=30% of each column/row empty (so cell interiors stay bright).
        const lineX = new Float64Array(warpW);
        const lineY = new Float64Array(warpH);
        const sliceN = 48;
        const sliceBuf = new Float64Array(sliceN);
        const pIdx = Math.floor(sliceN * (invert ? 0.30 : 0.70));

        const yStart = Math.max(2, Math.floor(warpH * 0.03));
        const ySpan = Math.max(1, warpH - 2 * yStart - 1);
        for (let x = 0; x < warpW; x++) {
          for (let s = 0; s < sliceN; s++) {
            const y = yStart + Math.floor((s * ySpan) / (sliceN - 1));
            sliceBuf[s] = rect[y * warpW + x];
          }
          sliceBuf.sort();
          lineX[x] = invert ? sliceBuf[pIdx] : (255 - sliceBuf[pIdx]);
        }

        const xStart = Math.max(2, Math.floor(warpW * 0.03));
        const xSpan = Math.max(1, warpW - 2 * xStart - 1);
        for (let y = 0; y < warpH; y++) {
          const rowOff = y * warpW;
          for (let s = 0; s < sliceN; s++) {
            const x = xStart + Math.floor((s * xSpan) / (sliceN - 1));
            sliceBuf[s] = rect[rowOff + x];
          }
          sliceBuf.sort();
          lineY[y] = invert ? sliceBuf[pIdx] : (255 - sliceBuf[pIdx]);
        }

        // Remove slow illumination/shadow gradients via local high-pass baseline, then apply
        // soft log compression so thick 10-cell major gridlines don't drown out thin minor lines.
        const compressLineProfile = (arr) => {
          const n = arr.length;
          const r = Math.max(4, Math.min(16, Math.floor(n / 12)));
          const pref = new Float64Array(n + 1);
          for (let i = 0; i < n; i++) pref[i + 1] = pref[i] + arr[i];
          const high = new Float64Array(n);
          for (let i = 0; i < n; i++) {
            const a = Math.max(0, i - r);
            const b = Math.min(n, i + r + 1);
            high[i] = Math.max(0, arr[i] - (pref[b] - pref[a]) / (b - a));
          }
          const sorted = Array.from(high).sort((a, b) => a - b);
          const p95 = sorted[Math.floor(sorted.length * 0.95)] || 0;
          if (p95 < 10) return null; // Flat or smooth shadow ramp — no printed gridlines present
          const scale = Math.max(10, p95 * 0.25);
          const out = new Float64Array(n);
          for (let i = 0; i < n; i++) {
            out[i] = Math.log1p(high[i] / scale);
          }
          return out;
        };
        const lineXComp = compressLineProfile(lineX);
        const lineYComp = compressLineProfile(lineY);

        // 2. 1D gradient profiles (for faint gridlines) & local-contrast mark profiles (for holes/dots)
        const gradX = new Float64Array(warpW);
        const gradY = new Float64Array(warpH);
        const yPad = Math.max(2, Math.floor(warpH * 0.04));
        const xPad = Math.max(2, Math.floor(warpW * 0.04));

        for (let y = yPad; y < warpH - yPad; y++) {
          const r = y * warpW;
          for (let x = 1; x < warpW - 1; x++) {
            gradX[x] += Math.abs(rect[r + x + 1] - rect[r + x - 1]);
          }
        }
        for (let x = xPad; x < warpW - xPad; x++) {
          for (let y = 1; y < warpH - 1; y++) {
            gradY[y] += Math.abs(rect[(y + 1) * warpW + x] - rect[(y - 1) * warpW + x]);
          }
        }

        // Integral image of rectified patch for adaptive hole/mark contrast profile
        const rw = warpW + 1;
        const rInt = new Float64Array(rw * (warpH + 1));
        for (let y = 0; y < warpH; y++) {
          let rs = 0;
          const rOff = y * warpW;
          const iPrev = y * rw;
          const iCur = (y + 1) * rw;
          for (let x = 0; x < warpW; x++) {
            rs += rect[rOff + x];
            rInt[iCur + x + 1] = rInt[iPrev + x + 1] + rs;
          }
        }

        const markX = new Float64Array(warpW);
        const markY = new Float64Array(warpH);
        const locWin = Math.max(5, Math.min(32, Math.round(Math.min(warpW, warpH) * 0.05)));

        for (let y = 1; y < warpH - 1; y++) {
          const y0 = Math.max(0, y - locWin);
          const y1 = Math.min(warpH, y + locWin + 1);
          const rOff = y * warpW;
          for (let x = 1; x < warpW - 1; x++) {
            const x0 = Math.max(0, x - locWin);
            const x1 = Math.min(warpW, x + locWin + 1);
            const lm = (rInt[y1 * rw + x1] - rInt[y0 * rw + x1] - rInt[y1 * rw + x0] + rInt[y0 * rw + x0]) / ((x1 - x0) * (y1 - y0));
            const diff = invert ? (rect[rOff + x] - lm) : (lm - rect[rOff + x]);
            if (diff > 16) {
              markX[x] += diff;
              markY[y] += diff;
            }
          }
        }

        // Soft log dynamic-range compression on mark profiles so rows/cols with few holes
        // contribute nearly equal pulse height to dense motif bands (prevents Fair Isle
        // multi-row repeats from drowning out the single-row pitch in autocorrelation).
        const compressProfile = (arr) => {
          const sorted = Array.from(arr).sort((a, b) => a - b);
          const p95 = sorted[Math.floor(sorted.length * 0.95)] || 0;
          if (p95 <= 1) return arr;
          const scale = Math.max(120, p95 * 0.12);
          const out = new Float64Array(arr.length);
          for (let i = 0; i < arr.length; i++) {
            out[i] = Math.log1p(arr[i] / scale);
          }
          return out;
        };
        const markXComp = compressProfile(markX);
        const markYComp = compressProfile(markY);

        // Estimate fundamental period & cell count on a 1D periodic signal via detrended ACF + harmonic comb
        const estimateAxis = (sig, minCells, maxCells, minLagFloor, subMinLagFloor) => {
          if (!sig) return null;
          const L = sig.length;
          if (L < 32) return null;

          // Trim 2px at each end to avoid border edge artifacts
          const trim = Math.min(3, Math.floor(L * 0.015));
          const n = L - trim * 2;
          if (n < 24) return null;

          // Detrend using moving average window so large motifs/shadows don't skew ACF
          const winR = Math.max(6, Math.floor(n / 10));
          const prefix = new Float64Array(n + 1);
          for (let i = 0; i < n; i++) prefix[i + 1] = prefix[i] + sig[i + trim];

          const d = new Float64Array(n);
          let mean = 0;
          for (let i = 0; i < n; i++) {
            const a = Math.max(0, i - winR);
            const b = Math.min(n, i + winR + 1);
            d[i] = sig[i + trim] - (prefix[b] - prefix[a]) / (b - a);
            mean += d[i];
          }
          mean /= n;

          let energy = 0;
          for (let i = 0; i < n; i++) {
            d[i] -= mean;
            energy += d[i] * d[i];
          }
          if (energy < 1e-6) return null;

          const minLag = Math.max(minLagFloor, Math.floor(L / maxCells));
          const maxLag = Math.min(Math.floor(L / minCells), Math.floor(n * 0.48));
          if (maxLag <= minLag + 2) return null;

          // Normalized autocorrelation with overlap compensation
          const acf = new Float64Array(maxLag + 2);
          for (let lag = 0; lag <= maxLag + 1; lag++) {
            let s = 0, e1 = 0, e2 = 0;
            const limit = n - lag;
            for (let i = 0; i < limit; i++) {
              const v1 = d[i];
              const v2 = d[i + lag];
              s += v1 * v2;
              e1 += v1 * v1;
              e2 += v2 * v2;
            }
            const denom = Math.sqrt(e1 * e2);
            acf[lag] = denom > 1e-6 ? (s / denom) : 0;
          }

          // Helper: parabolic sub-pixel peak position around integer lag
          const refinePeak = (lag) => {
            if (lag <= 1 || lag >= maxLag) return lag;
            const y0 = acf[lag - 1], y1 = acf[lag], y2 = acf[lag + 1];
            const denom = (y0 - 2 * y1 + y2);
            if (Math.abs(denom) < 1e-6) return lag;
            const delta = 0.5 * (y0 - y2) / denom;
            return lag + Math.max(-0.5, Math.min(0.5, delta));
          };

          // Collect candidate local peaks
          const candidates = [];
          for (let lag = minLag; lag <= maxLag; lag++) {
            if (acf[lag] >= 0.18 && acf[lag] >= acf[lag - 1] && acf[lag] >= acf[lag + 1]) {
              // Compute harmonic comb score across multiples k = 1..4
              let comb = 0, wSum = 0;
              for (let k = 1; k <= 4; k++) {
                const hLag = lag * k;
                if (hLag > maxLag) break;
                let hVal = acf[hLag];
                if (hLag - 1 >= minLag && acf[hLag - 1] > hVal) hVal = acf[hLag - 1];
                if (hLag + 1 <= maxLag && acf[hLag + 1] > hVal) hVal = acf[hLag + 1];
                const w = 1 / k;
                comb += hVal * w;
                wSum += w;
              }
              const combScore = wSum > 0 ? comb / wSum : acf[lag];
              candidates.push({ lag, acfVal: acf[lag], combScore });
            }
          }

          if (candidates.length === 0) return null;

          // Find highest comb score candidate
          let best = candidates[0];
          for (const c of candidates) {
            if (c.combScore > best.combScore) best = c;
          }

          // Iterative sub-harmonic disambiguation: prefer true single-cell period P over
          // repeating motif periods (2P..12P, including 10-cell major gridlines & Fair Isle repeats)
          let chosen = best;
          let reduced = true;
          for (let step = 0; step < 4 && reduced; step++) {
            reduced = false;
            for (const div of [2, 3, 4, 5, 6, 8, 10, 12]) {
              const target = chosen.lag / div;
              if (target < minLag) continue;
              let subBest = null;
              for (const c of candidates) {
                if (Math.abs(c.lag - target) <= Math.max(1.5, target * 0.12)) {
                  if (!subBest || c.combScore > subBest.combScore) subBest = c;
                }
              }
              if (subBest && subBest.lag >= subMinLagFloor && subBest.acfVal >= 0.28 && subBest.combScore >= chosen.combScore * 0.45) {
                chosen = subBest;
                reduced = true;
                break;
              }
            }
          }

          // Multi-harmonic sub-pixel period refinement for exact integer cell count
          const refineFromLag = (startLag, score) => {
            const baseP = refinePeak(startLag);
            let pSum = baseP;
            let pWeight = 1.0;
            for (let k = 2; k <= 8; k++) {
              const expected = Math.round(baseP * k);
              if (expected >= maxLag) break;
              let localMaxLag = expected;
              let localMaxVal = -1;
              for (let j = Math.max(minLag, expected - 2); j <= Math.min(maxLag, expected + 2); j++) {
                if (acf[j] > localMaxVal) {
                  localMaxVal = acf[j];
                  localMaxLag = j;
                }
              }
              if (localMaxVal >= 0.20 && acf[localMaxLag] >= acf[localMaxLag - 1] && acf[localMaxLag] >= acf[localMaxLag + 1]) {
                const fineHarm = refinePeak(localMaxLag) / k;
                pSum += fineHarm * k;
                pWeight += k;
              }
            }
            const pitch = pSum / pWeight;
            const count = Math.round(L / pitch);
            if (count < minCells || count > maxCells) return null;
            return { count, pitch, confidence: score, candidates, refineFromLag };
          };

          return refineFromLag(chosen.lag, chosen.combScore);
        };

        const pickBestAxis = (lineRes, gradRes, markRes, preferGrid) => {
          const minConf = 0.24;
          const lOk = lineRes && lineRes.confidence >= minConf;
          const gOk = gradRes && gradRes.confidence >= minConf;
          const mOk = markRes && markRes.confidence >= minConf;

          // Unmistakable printed gridlines spanning the entire chart take priority in all modes
          if (lOk && lineRes.confidence >= 0.40) return lineRes;

          if (preferGrid) {
            if (lOk && (!gOk || lineRes.confidence >= gradRes.confidence * 0.85)) return lineRes;
            if (gOk && (!mOk || gradRes.confidence >= markRes.confidence * 0.8)) return gradRes;
            return mOk ? markRes : null;
          } else {
            if (mOk && (!gOk || markRes.confidence >= gradRes.confidence * 0.85)) return markRes;
            if (lOk && (!gOk || lineRes.confidence >= gradRes.confidence)) return lineRes;
            return gOk ? gradRes : null;
          }
        };

        const preferGrid = (currentPatternType === 'cross_stitch' || currentPatternType === 'filet');
        const gradXComp = compressProfile(gradX);
        const gradYComp = compressProfile(gradY);

        // Dedicated Edge-Position Circular Coherence lattice estimator for Crochet Filet:
        // Works on BOTH gridded AND gridless filet charts (where merged solid blocks only produce
        // step-edge transitions at a subset of gridlines, fooling standard ACF into motif multiples).
        const estimateFiletEdgeLattice = () => {
          const edgeX = new Float64Array(warpW);
          const edgeY = new Float64Array(warpH);
          const posEdgeX = new Float64Array(warpW);
          const posEdgeY = new Float64Array(warpH);
          for (let y = yPad; y < warpH - yPad; y++) {
            const r = y * warpW;
            for (let x = 0; x < warpW - 1; x++) {
              const diff = invert ? (rect[r + x + 1] - rect[r + x]) : (rect[r + x] - rect[r + x + 1]);
              const d = Math.abs(diff);
              if (d > 18) edgeX[x] += d;
              if (diff > 18) posEdgeX[x] += diff;
            }
          }
          for (let x = xPad; x < warpW - xPad; x++) {
            for (let y = 0; y < warpH - 1; y++) {
              const diff = invert ? (rect[(y + 1) * warpW + x] - rect[y * warpW + x]) : (rect[y * warpW + x] - rect[(y + 1) * warpW + x]);
              const d = Math.abs(diff);
              if (d > 18) edgeY[y] += d;
              if (diff > 18) posEdgeY[y] += diff;
            }
          }

          const extractEdgePeaks = (sig, L, includeAnchors = true) => {
            let maxV = 0;
            for (let i = 2; i < L - 2; i++) if (sig[i] > maxV) maxV = sig[i];
            if (maxV < 120) return null;
            const thresh = maxV * 0.08;
            const nmsR = Math.max(3, Math.floor(L / 130));
            const rawPeaks = [];
            for (let i = 2; i < L - 2; i++) {
              const v = sig[i];
              if (v < thresh || v < sig[i - 1] || v < sig[i + 1]) continue;
              // Local maximum within +-nmsR
              let isMax = true;
              const lo = Math.max(1, i - nmsR);
              const hi = Math.min(L - 2, i + nmsR);
              for (let j = lo; j <= hi; j++) {
                if (sig[j] > v || (sig[j] === v && j < i)) { isMax = false; break; }
              }
              if (!isMax) continue;
              // Sub-pixel centroid around i (+0.5 because forward diff between i and i+1 sits at i+0.5)
              const wL = sig[i - 1], wC = v, wR = sig[i + 1];
              const wSum = wL + wC + wR;
              const pos = (i + 0.5) + (wSum > 0 ? (wR - wL) / wSum : 0);
              rawPeaks.push({ pos, val: v });
            }
            if (rawPeaks.length < 3) return null;
            const vals = rawPeaks.map(p => p.val).sort((a, b) => a - b);
            const medVal = vals[Math.floor(vals.length * 0.5)] || maxV * 0.3;
            const scale = Math.max(80, medVal * 0.4);
            const peaks = rawPeaks.map(p => ({ pos: p.pos, w: Math.log1p(p.val / scale) }));
            if (includeAnchors) {
              // Anchor quad boundaries 0 and L as cell edges
              const anchorW = Math.log1p(medVal / scale);
              peaks.push({ pos: 0, w: anchorW }, { pos: L, w: anchorW });
            }
            return peaks;
          };

          const solveLatticeAxis = (peaks, L, minC, maxC) => {
            if (!peaks || peaks.length < 4) return null;
            const maxAllowedC = Math.min(maxC, Math.floor(L / 5.5));
            if (maxAllowedC < minC) return null;

            let totalW = 0;
            for (const p of peaks) totalW += p.w;
            if (totalW <= 0) return null;

            const scored = [];
            let bestR = 0;
            for (let C = minC; C <= maxAllowedC; C++) {
              const P = L / C;
              const k = (2 * Math.PI) / P;
              let cosS = 0, sinS = 0;
              for (let i = 0; i < peaks.length; i++) {
                const a = peaks[i].pos * k;
                cosS += peaks[i].w * Math.cos(a);
                sinS += peaks[i].w * Math.sin(a);
              }
              const R = Math.hypot(cosS, sinS) / totalW;
              if (R < 0.74) continue;
              let phi = (Math.atan2(sinS, cosS) / (2 * Math.PI)) * P;
              if (phi < 0) phi += P;
              let alignedW = 0;
              const tol = P * 0.19;
              for (let i = 0; i < peaks.length; i++) {
                let rem = (peaks[i].pos - phi) % P;
                if (rem < 0) rem += P;
                const dist = Math.min(rem, P - rem);
                if (dist <= tol) alignedW += peaks[i].w;
              }
              const alignedFrac = alignedW / totalW;
              if (alignedFrac >= 0.78) {
                if (R > bestR) bestR = R;
                scored.push({ count: C, pitch: P, R, alignedFrac });
              }
            }
            if (scored.length === 0 || bestR < 0.78) return null;
            // Pick smallest fundamental C that cleanly aligns >=85% of edges (prevents gapped filet
            // squares from over-splitting into tiny gap-width multiples like 5*C), falling back to bestR*0.90.
            let chosen = scored.find(s => s.R >= 0.78 && s.alignedFrac >= 0.85);
            if (!chosen) {
              const strongCut = Math.max(0.78, bestR * 0.90);
              chosen = scored.find(s => s.R >= strongCut) || null;
            }
            return chosen ? { count: chosen.count, pitch: chosen.pitch, confidence: chosen.R, alignedFrac: chosen.alignedFrac, scored } : null;
          };

          const pickLattice = (uSig, pSig, L, minC, maxC) => {
            const latU = solveLatticeAxis(extractEdgePeaks(uSig, L, true), L, minC, maxC);
            const latP = solveLatticeAxis(extractEdgePeaks(pSig, L, false), L, minC, maxC);
            if (latP && latP.confidence >= 0.82 && latP.alignedFrac >= 0.85 && (!latU || latU.count >= latP.count * 2)) {
              return latP;
            }
            return latU || latP;
          };

          let colLat = pickLattice(edgeX, posEdgeX, warpW, 4, 200);
          let rowLat = pickLattice(edgeY, posEdgeY, warpH, 4, 350);

          // Cross-axis cell aspect reconciliation for lattice candidates
          if (colLat && rowLat) {
            const ratio = rowLat.pitch / colLat.pitch;
            if (ratio > 1.75) {
              const near = rowLat.scored.find(s => s.pitch >= colLat.pitch * 0.65 && s.pitch <= colLat.pitch * 1.55 && s.R >= 0.76);
              if (near) rowLat = { count: near.count, pitch: near.pitch, confidence: near.R, scored: rowLat.scored };
            } else if (ratio < 0.57) {
              const near = colLat.scored.find(s => s.pitch >= rowLat.pitch * 0.65 && s.pitch <= rowLat.pitch * 1.55 && s.R >= 0.76);
              if (near) colLat = { count: near.count, pitch: near.pitch, confidence: near.R, scored: colLat.scored };
            }
          }
          return { colLat, rowLat };
        };

        // Native-resolution spectral estimator for ultra-fine gridless Crochet Filet charts
        // (~1.45..6.5 px/cell native, including sub-2px Nyquist-aliased patterns like 164x249 tapestries).
        // Uses 1.0x nearest-neighbor |grad| DFT + 2-cell alternating intensity DFT (C/2) +
        // bilinear cell-center bimodal sharpness to disambiguate Nyquist mirrors and lock exact integer counts.
        const estimateFiletUltraFineSpectrum = () => {
          const natW = Math.floor(avgW);
          const natH = Math.floor(avgH);
          if (Math.min(natW, natH) < 48 || Math.max(natW, natH) > 950) return null;

          // Build exact 1.0px-step nearest-neighbor rectified patch (avoids half-pixel bilinear Nyquist notch)
          const nat = new Float32Array(natW * natH);
          for (let y = 0; y < natH; y++) {
            const v = (y + 0.5) / avgH;
            const lx = qTL.x * (1 - v) + qBL.x * v;
            const ly = qTL.y * (1 - v) + qBL.y * v;
            const rx = qTR.x * (1 - v) + qBR.x * v;
            const ry = qTR.y * (1 - v) + qBR.y * v;
            const rowOff = y * natW;
            for (let x = 0; x < natW; x++) {
              const u = (x + 0.5) / avgW;
              const sx = Math.max(0, Math.min(hiW - 1, Math.round(lx * (1 - u) + rx * u)));
              const sy = Math.max(0, Math.min(hiH - 1, Math.round(ly * (1 - u) + ry * u)));
              nat[rowOff + x] = hiGray[sy * hiW + sx];
            }
          }

          // Adaptive luminance midpoint & half-span for contrast-invariant cell-center sharpness
          const lumSample = [];
          const lsY = Math.max(1, Math.floor(natH / 40));
          const lsX = Math.max(1, Math.floor(natW / 40));
          for (let y = 0; y < natH; y += lsY) {
            const rowOff = y * natW;
            for (let x = 0; x < natW; x += lsX) lumSample.push(nat[rowOff + x]);
          }
          lumSample.sort((a, b) => a - b);
          const p10 = lumSample[Math.floor(lumSample.length * 0.10)] || 0;
          const p90 = lumSample[Math.floor(lumSample.length * 0.90)] || 255;
          if (p90 - p10 < 40) return null;
          const midLum = 0.5 * (p10 + p90);
          const halfSpan = Math.max(20, 0.5 * (p90 - p10));

          const yP = Math.max(2, Math.floor(natH * 0.04));
          const xP = Math.max(2, Math.floor(natW * 0.04));
          const gx = new Float64Array(natW - 1);
          const gy = new Float64Array(natH - 1);
          for (let y = yP; y < natH - yP; y++) {
            const rOff = y * natW;
            for (let x = 0; x < natW - 1; x++) {
              gx[x] += Math.abs(nat[rOff + x + 1] - nat[rOff + x]);
            }
          }
          for (let x = xP; x < natW - xP; x++) {
            for (let y = 0; y < natH - 1; y++) {
              gy[y] += Math.abs(nat[(y + 1) * natW + x] - nat[y * natW + x]);
            }
          }

          // Strided native rows/cols for C/2 alternating stripe/checkerboard power
          const xLines = [];
          const yStepL = Math.max(1, Math.floor((natH - 2 * yP) / 28));
          for (let y = yP; y < natH - yP; y += yStepL) {
            const line = new Float64Array(natW);
            const rOff = y * natW;
            for (let x = 0; x < natW; x++) line[x] = nat[rOff + x];
            xLines.push(line);
          }
          const yLines = [];
          const xStepL = Math.max(1, Math.floor((natW - 2 * xP) / 28));
          for (let x = xP; x < natW - xP; x += xStepL) {
            const line = new Float64Array(natH);
            for (let y = 0; y < natH; y++) line[y] = nat[y * natW + x];
            yLines.push(line);
          }

          const findSpectralCandidates = (g, avgL, lines, minC, maxC) => {
            const N = g.length;
            let meanG = 0;
            for (let i = 0; i < N; i++) meanG += g[i];
            meanG /= N;
            if (meanG < 1e-4) return [];

            const half = Math.floor(avgL / 2);
            if (half < 12) return [];
            const mags = new Float64Array(half + 1);
            const norm = N * meanG;
            for (let f = 1; f <= half; f++) {
              const k = (2 * Math.PI * f) / avgL;
              let cs = 0, sn = 0;
              for (let i = 0; i < N; i++) {
                const a = k * i;
                cs += g[i] * Math.cos(a);
                sn += g[i] * Math.sin(a);
              }
              mags[f] = Math.hypot(cs, sn) / norm;
            }

            const bgSlice = [];
            for (let f = 8; f <= half; f++) bgSlice.push(mags[f]);
            bgSlice.sort((a, b) => a - b);
            const medMag = bgSlice.length > 0 ? bgSlice[Math.floor(bgSlice.length * 0.5)] : 0.05;
            const peakFloor = Math.max(0.15, medMag * 2.8);

            const peaks = [];
            for (let f = Math.max(8, minC); f < half; f++) {
              if (mags[f] >= peakFloor && mags[f] >= mags[f - 1] && mags[f] >= mags[f + 1]) {
                const y0 = mags[f - 1], y1 = mags[f], y2 = mags[f + 1];
                const denom = y0 - 2 * y1 + y2;
                const delta = Math.abs(denom) > 1e-6 ? Math.max(-0.5, Math.min(0.5, 0.5 * (y0 - y2) / denom)) : 0;
                peaks.push({ mag: y1, subF: f + delta });
              }
            }
            peaks.sort((a, b) => b.mag - a.mag);

            const cands = [];
            const seen = new Set();
            const topPeaks = peaks.slice(0, 6);
            for (const pk of topPeaks) {
              const freqs = [pk.subF, avgL - pk.subF];
              for (const cf of freqs) {
                const cInt = Math.round(cf);
                const pitch = avgL / cf;
                if (cInt < minC || cInt > maxC || pitch < 1.40 || pitch > 6.5 || seen.has(cInt)) continue;
                seen.add(cInt);
                // Measure variance-normalized 2-cell alternating intensity power at cf/2
                let altS = 0, altN = 0;
                const k2 = (2 * Math.PI * (cf * 0.5)) / avgL;
                for (const line of lines) {
                  const lenL = line.length;
                  let m = 0;
                  for (let i = 0; i < lenL; i++) m += line[i];
                  m /= lenL;
                  let vSum = 0;
                  for (let i = 0; i < lenL; i++) { const d = line[i] - m; vSum += d * d; }
                  const variance = vSum / lenL;
                  if (variance < 400) continue;
                  let cs = 0, sn = 0;
                  for (let i = 0; i < lenL; i++) {
                    const a = k2 * i;
                    const dv = line[i] - m;
                    cs += dv * Math.cos(a);
                    sn += dv * Math.sin(a);
                  }
                  const mag2 = Math.hypot(cs, sn) / lenL;
                  altS += (mag2 * mag2) / variance;
                  altN++;
                }
                const altP = altN > 0 ? (altS / altN) : 0;
                cands.push({ count: cInt, subC: cf, pitch, gradMag: pk.mag, altP });
              }
            }
            return cands;
          };

          const maxColsSpec = parseInt(digiColsInput && digiColsInput.max) || 200;
          const maxRowsSpec = Math.min(400, parseInt(digiRowsInput && digiRowsInput.max) || 500);
          const xCands = findSpectralCandidates(gx, avgW, xLines, 16, maxColsSpec);
          const yCands = findSpectralCandidates(gy, avgH, yLines, 16, maxRowsSpec);
          if (xCands.length === 0 || yCands.length === 0) return null;

          const evalCellSharpness = (cols, rows) => {
            if (cols < 16 || rows < 16 || cols > maxColsSpec || rows > maxRowsSpec) return 0;
            if (avgW / cols < 1.38 || avgH / rows < 1.38) return 0;
            const rStep = Math.max(1, Math.floor(rows / 85));
            const cStep = Math.max(1, Math.floor(cols / 85));
            let s = 0, n = 0;
            for (let r = 0; r < rows; r += rStep) {
              const v = (r + 0.5) / rows;
              const lx = qTL.x * (1 - v) + qBL.x * v;
              const ly = qTL.y * (1 - v) + qBL.y * v;
              const rx = qTR.x * (1 - v) + qBR.x * v;
              const ry = qTR.y * (1 - v) + qBR.y * v;
              for (let c = 0; c < cols; c += cStep) {
                const u = (c + 0.5) / cols;
                const lum = sampleHiBilinear(hiGray, hiW, hiH, lx * (1 - u) + rx * u, ly * (1 - u) + ry * u);
                s += Math.abs(lum - midLum);
                n++;
              }
            }
            return n > 0 ? (s / (n * halfSpan)) : 0;
          };

          let bestPair = null;
          for (const cx of xCands) {
            for (const cy of yCands) {
              const ratio = cy.pitch / cx.pitch;
              if (ratio < 0.72 || ratio > 1.38) continue;
              let bestSh = 0, bestC = cx.count, bestR = cy.count;
              for (let dc = -1; dc <= 1; dc++) {
                for (let dr = -1; dr <= 1; dr++) {
                  const sh = evalCellSharpness(cx.count + dc, cy.count + dr);
                  if (sh > bestSh) {
                    bestSh = sh;
                    bestC = cx.count + dc;
                    bestR = cy.count + dr;
                  }
                }
              }
              if (bestSh < 0.55) continue;
              const aspectBonus = 1 / (1 + 2.0 * Math.abs(Math.log(ratio)));
              const score = (cx.gradMag + cy.gradMag) * Math.pow(bestSh, 3) * (1 + 120 * (cx.altP + cy.altP)) * aspectBonus;
              if (!bestPair || score > bestPair.score) {
                bestPair = { score, cols: bestC, rows: bestR, sharp: bestSh, gradSum: cx.gradMag + cy.gradMag };
              }
            }
          }

          if (!bestPair || bestPair.gradSum < 0.34) return null;

          // Final +-2 integer polish maximizing exact cell-center phase alignment
          let finalC = bestPair.cols;
          let finalR = bestPair.rows;
          let finalSh = bestPair.sharp;
          for (let dc = -2; dc <= 2; dc++) {
            for (let dr = -2; dr <= 2; dr++) {
              const cTry = bestPair.cols + dc;
              const rTry = bestPair.rows + dr;
              const sh = evalCellSharpness(cTry, rTry);
              if (sh > finalSh + 0.002) {
                finalSh = sh;
                finalC = cTry;
                finalR = rTry;
              }
            }
          }

          return {
            colSpec: { count: finalC, pitch: warpW / finalC, confidence: Math.min(0.95, finalSh) },
            rowSpec: { count: finalR, pitch: warpH / finalR, confidence: Math.min(0.95, finalSh) }
          };
        };

        const filetLattice = (currentPatternType === 'filet') ? estimateFiletEdgeLattice() : { colLat: null, rowLat: null };
        if (currentPatternType === 'filet' && (!filetLattice.colLat || !filetLattice.rowLat)) {
          const ultraSpec = estimateFiletUltraFineSpectrum();
          if (ultraSpec) {
            if (!filetLattice.colLat && ultraSpec.colSpec) filetLattice.colLat = ultraSpec.colSpec;
            if (!filetLattice.rowLat && ultraSpec.rowSpec) filetLattice.rowLat = ultraSpec.rowSpec;
          }
        }

        const colLineEst = estimateAxis(lineXComp, 4, 220, 3, 3);
        const colGradEst = estimateAxis(gradXComp, 4, 200, 4, 5);
        const colMarkEst = estimateAxis(markXComp, 4, 200, 4, 5);
        const rowLineEst = estimateAxis(lineYComp, 4, 450, 3, 3);
        const rowGradEst = estimateAxis(gradYComp, 4, 400, 4, 5);
        const rowMarkEst = estimateAxis(markYComp, 4, 400, 4, 5);

        let colEst = filetLattice.colLat || pickBestAxis(colLineEst, colGradEst, colMarkEst, preferGrid);
        let rowEst = filetLattice.rowLat || pickBestAxis(rowLineEst, rowGradEst, rowMarkEst, preferGrid);

        // Cross-axis cell aspect ratio sanity check: real grid cells are roughly 0.6x..2.0x square.
        const findNearCandidate = (ests, refPitch, minAcf) => {
          for (const est of ests) {
            if (!est || !est.candidates) continue;
            let bestNear = null;
            for (const c of est.candidates) {
              if (c.lag >= refPitch * 0.6 && c.lag <= refPitch * 1.75 && c.acfVal >= minAcf) {
                if (!bestNear || c.combScore > bestNear.combScore) bestNear = c;
              }
            }
            if (bestNear) {
              const refined = est.refineFromLag(bestNear.lag, bestNear.combScore);
              if (refined) return refined;
            }
          }
          return null;
        };

        if (colEst && rowEst) {
          const ratio = rowEst.pitch / colEst.pitch;
          const minReasonablePitch = (colEst === colLineEst || rowEst === rowLineEst) ? 3.2 : 5.5;
          if (ratio > 1.85) {
            const rowDown = colEst.pitch >= minReasonablePitch ? findNearCandidate([rowEst, rowLineEst, rowGradEst, rowMarkEst], colEst.pitch, 0.24) : null;
            if (rowDown) {
              rowEst = rowDown;
            } else {
              const colUp = findNearCandidate([colEst, colLineEst, colGradEst, colMarkEst], rowEst.pitch, 0.20);
              if (colUp) colEst = colUp;
            }
          } else if (ratio < 0.54) {
            const colDown = rowEst.pitch >= minReasonablePitch ? findNearCandidate([colEst, colLineEst, colGradEst, colMarkEst], rowEst.pitch, 0.24) : null;
            if (colDown) {
              colEst = colDown;
            } else {
              const rowUp = findNearCandidate([rowEst, rowLineEst, rowGradEst, rowMarkEst], colEst.pitch, 0.20);
              if (rowUp) rowEst = rowUp;
            }
          }
        }

        if (!colEst && !rowEst) return null;
        return {
          cols: colEst ? colEst.count : null,
          rows: rowEst ? rowEst.count : null
        };
      };

      // =====================================================================
      // Run Strategies in Pattern-Appropriate Priority Order
      // =====================================================================
      let detected = null;
      let methodLabel = '';

      if (currentPatternType === 'filet') {
        const gridQuad = detectGridFrame();
        const filetInfo = detectFiletPatternQuad();

        if (gridQuad && filetInfo) {
          // Verify gridQuad actually covers the full filet pattern (gridless disconnected motifs
          // or tilted scans can cause axis-aligned detectGridFrame to crop only a sub-region).
          const poly = [gridQuad[0], gridQuad[1], gridQuad[3], gridQuad[2]]; // CW TL->TR->BR->BL
          let areaSign = 0;
          for (let e = 0; e < 4; e++) {
            const a = poly[e], b = poly[(e + 1) % 4];
            areaSign += (b.x - a.x) * (b.y + a.y);
          }
          const dir = areaSign <= 0 ? -1 : 1;
          const edgeNorms = [];
          for (let e = 0; e < 4; e++) {
            const a = poly[e], b = poly[(e + 1) % 4];
            const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
            edgeNorms.push({ ax: a.x, ay: a.y, dx: (b.x - a.x) / len, dy: (b.y - a.y) / len });
          }

          let insideCnt = 0;
          const pts = filetInfo.patternPts;
          const pStep = Math.max(1, Math.floor(pts.length / 800));
          let checked = 0;
          for (let i = 0; i < pts.length; i += pStep) {
            const p = pts[i];
            let ok = true;
            for (let e = 0; e < 4; e++) {
              const en = edgeNorms[e];
              const signed = ((p.x - en.ax) * en.dy - (p.y - en.ay) * en.dx) * dir;
              if (signed < -4) { ok = false; break; }
            }
            if (ok) insideCnt++;
            checked++;
          }
          const coverage = checked > 0 ? insideCnt / checked : 1;

          if (coverage >= 0.90 && Math.abs(filetInfo.angleDeg) < 1.5) {
            detected = gridQuad;
            methodLabel = 'grid frame';
          } else {
            detected = filetInfo.quad;
            methodLabel = 'filet pattern';
          }
        } else if (gridQuad) {
          detected = gridQuad;
          methodLabel = 'grid frame';
        } else if (filetInfo) {
          detected = filetInfo.quad;
          methodLabel = 'filet pattern';
        }
        if (!detected) {
          detected = detectCardQuad();
          if (detected) methodLabel = 'chart contour';
        }
        if (!detected) {
          detected = detectAdaptiveMarksQuad();
          if (detected) methodLabel = 'pattern bounds';
        }
      } else if (currentPatternType === 'cross_stitch') {
        detected = detectGridFrame();
        if (detected) methodLabel = 'grid frame';
        if (!detected) {
          detected = detectCardQuad();
          if (detected) methodLabel = 'chart contour';
        }
        if (!detected) {
          detected = detectAdaptiveMarksQuad();
          if (detected) methodLabel = 'pattern bounds';
        }
      } else {
        // Punchcard mode: prefer outer card quadrilateral, then grid frame, then hole bounds
        detected = detectCardQuad();
        if (detected) methodLabel = 'card contour';
        if (!detected) {
          detected = detectGridFrame();
          if (detected) methodLabel = 'grid frame';
        }
        if (!detected) {
          detected = detectAdaptiveMarksQuad();
          if (detected) methodLabel = 'hole cluster';
        }
      }

      const w = canvasDigiSource.width;
      const h = canvasDigiSource.height;

      if (detected) {
        // Project detected quad to high-res image, snap printed chart borders sub-pixel accurately,
        // and estimate grid columns & rows without downsampling away fine gridlines.
        const { hiGray, hiW, hiH } = buildHiResGray();
        let hiQuad = detected.map(p => ({
          x: (p.x / width) * hiW,
          y: (p.y / height) * hiH
        }));
        if (methodLabel === 'filet pattern') {
          hiQuad = refineFiletOuterQuadOnHiRes(hiQuad, hiGray, hiW, hiH);
        } else {
          hiQuad = refineBorderQuadOnHiRes(hiQuad, hiGray, hiW, hiH);
        }

        const clamp = (v, max) => Math.max(0, Math.min(max, v));
        digiHandles = [
          { x: clamp((hiQuad[0].x / hiW) * w, w), y: clamp((hiQuad[0].y / hiH) * h, h), label: 'TL' },
          { x: clamp((hiQuad[1].x / hiW) * w, w), y: clamp((hiQuad[1].y / hiH) * h, h), label: 'TR' },
          { x: clamp((hiQuad[2].x / hiW) * w, w), y: clamp((hiQuad[2].y / hiH) * h, h), label: 'BL' },
          { x: clamp((hiQuad[3].x / hiW) * w, w), y: clamp((hiQuad[3].y / hiH) * h, h), label: 'BR' }
        ];

        // Estimate and pre-fill editable Columns & Rows inside the refined quad
        const guessedGrid = estimateGridDimensions(hiQuad, hiGray, hiW, hiH);
        let gridNote = '';
        if (guessedGrid) {
          const maxColsAttr = parseInt(digiColsInput && digiColsInput.max) || 200;
          const maxRowsAttr = parseInt(digiRowsInput && digiRowsInput.max) || 500;
          if (guessedGrid.cols && digiColsInput) digiColsInput.value = Math.min(maxColsAttr, guessedGrid.cols);
          if (guessedGrid.rows && digiRowsInput) digiRowsInput.value = Math.min(maxRowsAttr, guessedGrid.rows);
          updateDimensionReadouts();
          if (guessedGrid.cols || guessedGrid.rows) {
            gridNote = ` · ${digiColsInput.value}×${digiRowsInput.value}`;
          }
        }

        drawDigitizerOverlay();
        const tuneSummary = autoAdjustSliders({ silent: true });
        if (!tuneSummary) digitize();
        showToast(`Auto-detected (${methodLabel}${gridNote}${tuneSummary ? ' · tuned' : ''})`, 'success');
      } else {
        digiHandles = [
          { x: w * 0.12, y: h * 0.12, label: 'TL' },
          { x: w * 0.88, y: h * 0.12, label: 'TR' },
          { x: w * 0.12, y: h * 0.88, label: 'BL' },
          { x: w * 0.88, y: h * 0.88, label: 'BR' }
        ];
        drawDigitizerOverlay();
        digitize();
        showToast('Could not lock onto edges cleanly. Drag pins to align.', 'info');
      }
    } catch (err) {
      console.error('Corner detection error:', err);
      const w = canvasDigiSource.width;
      const h = canvasDigiSource.height;
      digiHandles = [
        { x: w * 0.12, y: h * 0.12, label: 'TL' },
        { x: w * 0.88, y: h * 0.12, label: 'TR' },
        { x: w * 0.12, y: h * 0.88, label: 'BL' },
        { x: w * 0.88, y: h * 0.88, label: 'BR' }
      ];
      drawDigitizerOverlay();
      digitize();
      showToast('Auto-calibrate fallback applied. Adjust pins manually.', 'info');
    }
  }

  // --- Pixel Editing Interaction (with Stroke Undo/Redo) ---
  function commitStrokeHistory() {
    if (strokeSnapshot && strokeChanged) {
      undoStack.push(strokeSnapshot);
      if (undoStack.length > MAX_HISTORY) undoStack.shift();
      redoStack = [];
      updateHistoryButtons();
      scheduleSessionSave();
    }
    strokeSnapshot = null;
    strokeChanged = false;
  }

  function handlePreviewInteraction(e, isStart) {
    if (!digiImage || digitizedGrid.length === 0) return;

    const rect = canvasDigiPreview.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;

    const canvasX = (clientX - rect.left) * (canvasDigiPreview.width / rect.width);
    const canvasY = (clientY - rect.top) * (canvasDigiPreview.height / rect.height);

    const rows = digitizedGrid.length;
    const cols = digitizedGrid[0].length;
    const col = Math.floor(canvasX / (canvasDigiPreview.width / cols));
    const row = Math.floor(canvasY / (canvasDigiPreview.height / rows));

    if (col >= 0 && col < cols && row >= 0 && row < rows) {
      if (isStart) {
        if (!isEdited) {
          setEditMode(true);
          showToast('Manual Edit Mode active (Ctrl+Z to undo)', 'info');
        }
        strokeSnapshot = cloneGrid(digitizedGrid);
        strokeChanged = true;
        isDrawing = true;
        drawValue = digitizedGrid[row][col] === 1 ? 0 : 1;
        digitizedGrid[row][col] = drawValue;
        drawGridToCanvas(digitizedGrid, canvasDigiPreview);
      } else if (isDrawing && digitizedGrid[row][col] !== drawValue) {
        digitizedGrid[row][col] = drawValue;
        strokeChanged = true;
        drawGridToCanvas(digitizedGrid, canvasDigiPreview);
      }
    }
  }

  if (canvasDigiPreview) {
    canvasDigiPreview.addEventListener('mousedown', (e) => handlePreviewInteraction(e, true));
    canvasDigiPreview.addEventListener('mousemove', (e) => handlePreviewInteraction(e, false));
    canvasDigiPreview.addEventListener('touchstart', (e) => {
      handlePreviewInteraction(e, true);
      e.preventDefault();
    }, { passive: false });
    canvasDigiPreview.addEventListener('touchmove', (e) => {
      handlePreviewInteraction(e, false);
      e.preventDefault();
    }, { passive: false });
  }

  window.addEventListener('mouseup', () => {
    if (isDrawing) {
      isDrawing = false;
      commitStrokeHistory();
    }
  });
  window.addEventListener('touchend', () => {
    if (isDrawing) {
      isDrawing = false;
      commitStrokeHistory();
    }
  });

  if (btnResetScan) {
    btnResetScan.addEventListener('click', () => {
      setEditMode(false);
      clearHistory();
      digitize();
      showToast('Grid reset to scan parameters', 'info');
    });
  }

  if (chkGridlines) {
    chkGridlines.addEventListener('change', () => {
      if (digitizedGrid.length > 0) drawGridToCanvas(digitizedGrid, canvasDigiPreview);
    });
  }

  if (btnAutoDetect) {
    btnAutoDetect.addEventListener('click', () => {
      if (isEdited) {
        if (!confirm('Auto-detecting corners will overwrite your manual pixel edits. Continue?')) return;
        setEditMode(false);
        clearHistory();
      }
      detectCorners();
    });
  }

  // --- Auto-Adjust Sliders (Unbiased 2-Means, Fisher Radius & Measured Gridline Margin) ---
  function autoAdjustSliders(opts = {}) {
    const silent = Boolean(opts && opts.silent);
    if (!digiImage || !digiHandles || digiHandles.length !== 4) return null;

    try {
      const cols = Math.max(1, parseInt(digiColsInput.value) || 24);
      const rows = Math.max(1, parseInt(digiRowsInput.value) || 60);
      const invert = Boolean(chkInvert && chkInvert.checked);
      const autoEnhance = Boolean(chkAutoEnhance && chkAutoEnhance.checked);

      const offCanvas = document.createElement('canvas');
      offCanvas.width = digiImage.width;
      offCanvas.height = digiImage.height;
      const offCtx = offCanvas.getContext('2d');
      offCtx.drawImage(digiImage, 0, 0);
      const pixels = offCtx.getImageData(0, 0, offCanvas.width, offCanvas.height).data;
      const imgW = digiImage.width;
      const imgH = digiImage.height;

      const scaleX = imgW / canvasDigiSource.width;
      const scaleY = imgH / canvasDigiSource.height;
      const qTL = { x: digiHandles[0].x * scaleX, y: digiHandles[0].y * scaleY };
      const qTR = { x: digiHandles[1].x * scaleX, y: digiHandles[1].y * scaleY };
      const qBL = { x: digiHandles[2].x * scaleX, y: digiHandles[2].y * scaleY };
      const qBR = { x: digiHandles[3].x * scaleX, y: digiHandles[3].y * scaleY };

      const mapUVtoXYFloat = (u, v) => {
        const topX = qTL.x * (1 - u) + qTR.x * u;
        const topY = qTL.y * (1 - u) + qTR.y * u;
        const botX = qBL.x * (1 - u) + qBR.x * u;
        const botY = qBL.y * (1 - u) + qBR.y * u;
        return {
          x: topX * (1 - v) + botX * v,
          y: topY * (1 - v) + botY * v
        };
      };

      const mapUVtoXY = (u, v) => {
        const pt = mapUVtoXYFloat(u, v);
        return { x: Math.round(pt.x), y: Math.round(pt.y) };
      };

      const getLuminance = autoEnhance
        ? buildAutoEnhancedLuminance(pixels, imgW, imgH, qTL, qTR, qBL, qBR, invert)
        : (x, y) => {
            if (x < 0 || x >= imgW || y < 0 || y >= imgH) return 255;
            const idx = (y * imgW + x) * 4;
            return 0.299 * pixels[idx] + 0.587 * pixels[idx + 1] + 0.114 * pixels[idx + 2];
          };

      const getLuminanceBilinear = (fx, fy) => {
        const x0 = Math.max(0, Math.min(imgW - 1, Math.floor(fx)));
        const y0 = Math.max(0, Math.min(imgH - 1, Math.floor(fy)));
        const x1 = Math.min(imgW - 1, x0 + 1);
        const y1 = Math.min(imgH - 1, y0 + 1);
        const tx = Math.max(0, Math.min(1, fx - x0));
        const ty = Math.max(0, Math.min(1, fy - y0));
        const v00 = getLuminance(x0, y0);
        const v10 = getLuminance(x1, y0);
        const v01 = getLuminance(x0, y1);
        const v11 = getLuminance(x1, y1);
        return (v00 * (1 - tx) + v10 * tx) * (1 - ty) + (v01 * (1 - tx) + v11 * tx) * ty;
      };

      const avgCellW = 0.5 * (Math.hypot(qTR.x - qTL.x, qTR.y - qTL.y) + Math.hypot(qBR.x - qBL.x, qBR.y - qBL.y)) / cols;
      const avgCellH = 0.5 * (Math.hypot(qBL.x - qTL.x, qBL.y - qTL.y) + Math.hypot(qBR.x - qTR.x, qBR.y - qTR.y)) / rows;
      const minCellPx = Math.max(1, Math.min(avgCellW, avgCellH));

      // Helper: unbiased 1D 2-Means clustering (immune to class-size imbalance unlike raw Otsu)
      // Returns { threshold, fisher, mLo, mHi, valid }
      const twoMeansSplit = (values, minSpan, fallback, clampLo, clampHi) => {
        const n = values.length;
        if (n < 8) return { threshold: fallback, fisher: 0, mLo: fallback, mHi: fallback, valid: false };
        const sorted = Float64Array.from(values).sort();
        const pLo = sorted[Math.max(0, Math.floor(n * 0.01))];
        const pHi = sorted[Math.min(n - 1, Math.floor(n * 0.99))];
        if (pHi - pLo < minSpan) {
          return { threshold: fallback, fisher: 0, mLo: pLo, mHi: pHi, valid: false };
        }

        let t = 0.5 * (pLo + pHi);
        let mLo = pLo, mHi = pHi;
        for (let iter = 0; iter < 14; iter++) {
          let s0 = 0, c0 = 0, s1 = 0, c1 = 0;
          for (let i = 0; i < n; i++) {
            const v = values[i];
            if (v < t) { s0 += v; c0++; } else { s1 += v; c1++; }
          }
          if (c0 === 0 || c1 === 0) break;
          mLo = s0 / c0;
          mHi = s1 / c1;
          const nextT = 0.5 * (mLo + mHi);
          if (Math.abs(nextT - t) < 0.25) { t = nextT; break; }
          t = nextT;
        }

        // Compute Fisher separation score (between-class gap^2 / within-class variance)
        let v0 = 0, c0 = 0, v1 = 0, c1 = 0;
        for (let i = 0; i < n; i++) {
          const v = values[i];
          if (v < t) { const d = v - mLo; v0 += d * d; c0++; }
          else { const d = v - mHi; v1 += d * d; c1++; }
        }
        if (c0 < 2 || c1 < 2 || (mHi - mLo) < minSpan * 0.65) {
          return { threshold: fallback, fisher: 0, mLo, mHi, valid: false };
        }
        const var0 = v0 / c0;
        const var1 = v1 / c1;
        const fisher = ((mHi - mLo) * (mHi - mLo)) / (var0 + var1 + 25);
        const clamped = Math.max(clampLo, Math.min(clampHi, Math.round(t)));
        return { threshold: clamped, fisher, mLo, mHi, valid: true };
      };

      // Helper: measure actual printed gridline intrusion on empty cells to pick tightest safe margin
      const measureSafeMarginPct = (minPct, maxPct) => {
        const useBi = (currentPatternType === 'filet' && minCellPx < 4.0);
        const samplePt = (u, v) => {
          if (useBi) {
            const pt = mapUVtoXYFloat(u, v);
            return getLuminanceBilinear(pt.x, pt.y);
          }
          const pt = mapUVtoXY(u, v);
          return getLuminance(pt.x, pt.y);
        };

        const rStep = Math.max(1, Math.floor(rows / 28));
        const cStep = Math.max(1, Math.floor(cols / 28));
        const sampledCells = [];
        for (let r = 0; r < rows; r += rStep) {
          for (let c = 0; c < cols; c += cStep) {
            sampledCells.push({ r, c, centerLum: samplePt((c + 0.5) / cols, (r + 0.5) / rows) });
          }
        }
        if (sampledCells.length < 8) return Math.max(minPct, Math.min(maxPct, 18));

        // Focus on the background/empty half of cells (brightest when !invert, darkest when invert)
        sampledCells.sort((a, b) => invert ? (a.centerLum - b.centerLum) : (b.centerLum - a.centerLum));
        const emptyCells = sampledCells.slice(0, Math.max(6, Math.floor(sampledCells.length * 0.45)));

        const medianOf = (arr) => {
          const s = arr.slice().sort((a, b) => a - b);
          return s[Math.floor(s.length * 0.5)] || 0;
        };

        // Check if cell borders (u=0 / v=0) actually have a printed gridline darker than cell centers
        const borderDiffs = [];
        for (const cell of emptyCells) {
          const bLum = 0.5 * (samplePt(cell.c / cols, (cell.r + 0.5) / rows) + samplePt((cell.c + 0.5) / cols, cell.r / rows));
          borderDiffs.push(invert ? (bLum - cell.centerLum) : (cell.centerLum - bLum));
        }
        const medBorderDrop = medianOf(borderDiffs);
        if (medBorderDrop < 18) {
          // Gridless chart! No printed gridlines at borders -> keep margin compact
          return minPct;
        }

        // Gridded chart: pick smallest candidate margin where empty-cell inset ring clears the gridline
        const candidates = [12, 14, 16, 18, 22, 26, 28].filter(m => m >= minPct && m <= maxPct);
        for (const mPct of candidates) {
          const m = mPct / 100;
          const ringDrops = [];
          for (const cell of emptyCells) {
            const l1 = samplePt((cell.c + m) / cols, (cell.r + 0.5) / rows);
            const l2 = samplePt((cell.c + 1 - m) / cols, (cell.r + 0.5) / rows);
            const l3 = samplePt((cell.c + 0.5) / cols, (cell.r + m) / rows);
            const l4 = samplePt((cell.c + 0.5) / cols, (cell.r + 1 - m) / rows);
            const worstRing = invert ? Math.max(l1, l2, l3, l4) : Math.min(l1, l2, l3, l4);
            ringDrops.push(invert ? (worstRing - cell.centerLum) : (cell.centerLum - worstRing));
          }
          if (medianOf(ringDrops) <= 14) {
            return mPct;
          }
        }
        return maxPct;
      };

      const setSlider = (slider, labelEl, val, suffix = '') => {
        if (!slider) return;
        const lo = parseInt(slider.min);
        const hi = parseInt(slider.max);
        const clamped = Math.max(lo, Math.min(hi, Math.round(val)));
        slider.value = clamped;
        if (labelEl) labelEl.textContent = clamped + suffix;
        return clamped;
      };

      let summary = '';

      if (currentPatternType === 'punchcard') {
        // Sweep candidate radii and pick the radius maximizing Fisher hole-vs-paper separation
        const maxR = Math.max(1, Math.min(8, Math.floor(minCellPx * 0.30)));
        const rStep = Math.max(1, Math.floor(rows / 40));
        const cStep = Math.max(1, Math.floor(cols / 40));
        let bestRadius = Math.max(1, Math.min(maxR, Math.round(minCellPx * 0.18)));
        let bestThresh = 128;
        let bestScore = -1;

        for (let rad = 1; rad <= maxR; rad++) {
          const cellMeans = [];
          for (let r = 0; r < rows; r += rStep) {
            for (let c = 0; c < cols; c += cStep) {
              const pt = mapUVtoXY((c + 0.5) / cols, (r + 0.5) / rows);
              let sum = 0, cnt = 0;
              for (let dy = -rad; dy <= rad; dy++) {
                const sy = pt.y + dy;
                if (sy < 0 || sy >= imgH) continue;
                for (let dx = -rad; dx <= rad; dx++) {
                  if (dx * dx + dy * dy > rad * rad) continue;
                  const sx = pt.x + dx;
                  if (sx < 0 || sx >= imgW) continue;
                  sum += getLuminance(sx, sy);
                  cnt++;
                }
              }
              if (cnt > 0) cellMeans.push(sum / cnt);
            }
          }
          const res = twoMeansSplit(cellMeans, 20, 128, 35, 225);
          // Slight noise-resistance preference for rad >= 2 on large cells (>= 14px)
          const stabilityBonus = (minCellPx >= 14 && rad >= 2) ? 1.06 : 1.0;
          const score = res.valid ? res.fisher * stabilityBonus : -1;
          if (score > bestScore) {
            bestScore = score;
            bestRadius = rad;
            bestThresh = res.threshold;
          }
        }

        const tVal = setSlider(digiThresholdSlider, digiThresholdVal, bestThresh, '');
        const rVal = setSlider(digiRadiusSlider, digiRadiusVal, bestRadius, 'px');
        summary = `Threshold ${tVal} · Width ${rVal}px`;
      } else if (currentPatternType === 'cross_stitch') {
        const optMarginPct = measureSafeMarginPct(14, 28);
        const marginF = optMarginPct / 100;
        const rStep = Math.max(1, Math.floor(rows / 36));
        const cStep = Math.max(1, Math.floor(cols / 36));
        const cellCoreInks = [];
        const cellPatches = [];
        const steps = 7;

        for (let r = 0; r < rows; r += rStep) {
          for (let c = 0; c < cols; c += cStep) {
            const u0 = (c + marginF) / cols;
            const u1 = (c + 1 - marginF) / cols;
            const v0 = (r + marginF) / rows;
            const v1 = (r + 1 - marginF) / rows;
            const patch = [];
            for (let j = 0; j < steps; j++) {
              const vs = v0 + (v1 - v0) * (j / (steps - 1));
              for (let i = 0; i < steps; i++) {
                const us = u0 + (u1 - u0) * (i / (steps - 1));
                const pt = mapUVtoXY(us, vs);
                patch.push(getLuminance(pt.x, pt.y));
              }
            }
            const sortedPatch = patch.slice().sort((a, b) => a - b);
            // 10th percentile (core stroke darkness) ignores anti-aliased gray halos around thin X strokes
            const coreIdx = invert ? Math.floor(sortedPatch.length * 0.90) : Math.floor(sortedPatch.length * 0.10);
            cellCoreInks.push(sortedPatch[coreIdx]);
            cellPatches.push(patch);
          }
        }

        const tRes = twoMeansSplit(cellCoreInks, 22, 128, 40, 220);
        const optThresh = tRes.threshold;

        // Measure per-cell stroke ratios using the exact 7x7 sampling matrix from digitize()
        const strokePcts = [];
        for (const patch of cellPatches) {
          let dark = 0;
          for (let k = 0; k < patch.length; k++) {
            if (invert ? (patch[k] > optThresh) : (patch[k] < optThresh)) dark++;
          }
          strokePcts.push((dark / patch.length) * 100);
        }
        const sRes = twoMeansSplit(strokePcts, 14, 15, 10, 26);

        const tVal = setSlider(digiThresholdSlider, digiThresholdVal, optThresh, '');
        const sVal = setSlider(digiSensitivitySlider, digiSensitivityVal, sRes.threshold, '%');
        const mVal = setSlider(digiMarginSlider, digiMarginVal, optMarginPct, '%');
        summary = `Threshold ${tVal} · Sensitivity ${sVal}% · Margin ${mVal}%`;
      } else {
        // Crochet Filet
        const optMarginPct = measureSafeMarginPct(12, 26);
        const marginF = Math.max(optMarginPct / 100, Math.min(0.40, 0.72 / minCellPx));
        const rStep = Math.max(1, Math.floor(rows / 36));
        const cStep = Math.max(1, Math.floor(cols / 36));
        const interiorLums = [];
        const cellPatches = [];
        const steps = minCellPx < 3.0 ? 3 : 7;

        for (let r = 0; r < rows; r += rStep) {
          for (let c = 0; c < cols; c += cStep) {
            const u0 = (c + marginF) / cols;
            const u1 = (c + 1 - marginF) / cols;
            const v0 = (r + marginF) / rows;
            const v1 = (r + 1 - marginF) / rows;
            const patch = [];
            for (let j = 0; j < steps; j++) {
              const vs = v0 + (v1 - v0) * (j / (steps - 1));
              for (let i = 0; i < steps; i++) {
                const us = u0 + (u1 - u0) * (i / (steps - 1));
                const pt = mapUVtoXYFloat(us, vs);
                const lum = getLuminanceBilinear(pt.x, pt.y);
                interiorLums.push(lum);
                patch.push(lum);
              }
            }
            cellPatches.push(patch);
          }
        }

        const tRes = twoMeansSplit(interiorLums, 22, 128, 40, 220);
        const optThresh = tRes.threshold;

        const fillPcts = [];
        for (const patch of cellPatches) {
          let dark = 0;
          for (let k = 0; k < patch.length; k++) {
            if (invert ? (patch[k] > optThresh) : (patch[k] < optThresh)) dark++;
          }
          fillPcts.push((dark / patch.length) * 100);
        }
        const cRes = twoMeansSplit(fillPcts, 25, 40, 25, 60);

        const tVal = setSlider(digiThresholdSlider, digiThresholdVal, optThresh, '');
        const cVal = setSlider(digiCoverageSlider, digiCoverageVal, cRes.threshold, '%');
        const mVal = setSlider(digiMarginSlider, digiMarginVal, optMarginPct, '%');
        summary = `Threshold ${tVal} · Coverage ${cVal}% · Margin ${mVal}%`;
      }

      digitize();
      if (!silent) {
        showToast(`Auto-adjusted (${summary})`, 'success');
      }
      return summary;
    } catch (err) {
      console.error('Auto-adjust error:', err);
      if (!silent) {
        showToast('Could not auto-adjust sliders', 'error');
      }
      return null;
    }
  }

  if (btnAutoTune) {
    btnAutoTune.addEventListener('click', () => {
      if (isEdited) return;
      autoAdjustSliders();
    });
  }

  // --- Help Modal Logic ---
  const helpTriggers = [
    document.getElementById('btn-help'),
    document.getElementById('btn-help-header'),
    document.getElementById('btn-help-mobile')
  ].filter(Boolean);
  const helpModal = document.getElementById('help-modal');
  const btnCloseModal = document.getElementById('btn-close-modal');

  if (helpModal && btnCloseModal) {
    const openModal = () => {
      helpModal.classList.remove('hidden');
      helpModal.offsetHeight;
      helpModal.classList.add('show');
    };

    const closeModal = () => {
      helpModal.classList.remove('show');
      setTimeout(() => {
        if (!helpModal.classList.contains('show')) helpModal.classList.add('hidden');
      }, 220);
    };

    helpModal.querySelectorAll('.help-tab-btn').forEach(tabBtn => {
      tabBtn.addEventListener('click', () => {
        const target = tabBtn.getAttribute('data-help-tab');
        helpModal.querySelectorAll('.help-tab-btn').forEach(b => {
          const on = b === tabBtn;
          b.classList.toggle('active', on);
          b.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        helpModal.querySelectorAll('.help-panel').forEach(panel => {
          panel.classList.toggle('hidden', panel.id !== `help-panel-${target}`);
        });
      });
    });

    helpTriggers.forEach(btn => btn.addEventListener('click', openModal));
    btnCloseModal.addEventListener('click', closeModal);
    helpModal.addEventListener('click', (e) => {
      if (e.target === helpModal) closeModal();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !helpModal.classList.contains('hidden')) {
        closeModal();
        return;
      }
      const tag = document.activeElement ? document.activeElement.tagName : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === '?') {
        e.preventDefault();
        if (helpModal.classList.contains('hidden')) openModal();
        else closeModal();
      }
    });
  }

  // --- Collapsible Sidebar Sections ---
  const togglePanelSection = (header) => {
    const section = header.closest('.panel-section');
    if (section) {
      const isCollapsed = section.classList.toggle('collapsed');
      header.setAttribute('aria-expanded', !isCollapsed);
    }
  };

  document.addEventListener('click', (e) => {
    const header = e.target.closest('.panel-section-header');
    if (header) togglePanelSection(header);
  });

  document.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.classList && e.target.classList.contains('panel-section-header')) {
      e.preventDefault();
      togglePanelSection(e.target);
    }
  });

  // --- Desktop Sidebar Collapse Toggle ---
  const btnToggleSidebar = document.getElementById('btn-toggle-sidebar');
  const controlPanel = document.querySelector('.control-panel');

  if (btnToggleSidebar && controlPanel) {
    controlPanel.addEventListener('transitionend', (e) => {
      if (e.propertyName === 'width') {
        if (digiImage) applySourceZoom(sourceZoom);
        if (digitizedGrid && digitizedGrid.length > 0) applyPreviewZoom(previewZoom);
      }
    });

    btnToggleSidebar.addEventListener('click', () => {
      controlPanel.classList.toggle('collapsed');
      const isCollapsed = controlPanel.classList.contains('collapsed');
      btnToggleSidebar.title = isCollapsed ? 'Expand Controls Sidebar' : 'Collapse Controls Sidebar';
      btnToggleSidebar.setAttribute('aria-expanded', !isCollapsed);
    });
  }

  // --- Mobile Setup Drawer Toggle ---
  const btnToggleDrawer = document.getElementById('btn-toggle-drawer');
  const btnCloseDrawer = document.getElementById('btn-close-drawer');
  const drawerBackdrop = document.getElementById('drawer-backdrop');

  openDrawer = () => {
    if (controlPanel) {
      controlPanel.classList.remove('collapsed');
      controlPanel.classList.add('active');
    }
    if (drawerBackdrop) drawerBackdrop.classList.add('active');
    document.body.classList.add('drawer-open');
  };

  closeDrawer = () => {
    if (controlPanel) controlPanel.classList.remove('active');
    if (drawerBackdrop) drawerBackdrop.classList.remove('active');
    document.body.classList.remove('drawer-open');
  };

  if (btnToggleDrawer) btnToggleDrawer.addEventListener('click', openDrawer);
  if (btnCloseDrawer) btnCloseDrawer.addEventListener('click', closeDrawer);
  if (drawerBackdrop) drawerBackdrop.addEventListener('click', closeDrawer);

  if (digiFileInput) {
    digiFileInput.addEventListener('change', () => {
      if (window.innerWidth <= 1024) setTimeout(closeDrawer, 300);
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && controlPanel && controlPanel.classList.contains('active')) {
      closeDrawer();
    }
  });

  // ==========================================================================
  // Phase 1C: Rotate 90°, Sample 24x40 Punchcard, Clipboard Paste & IndexedDB
  // ==========================================================================
  const SESSION_DB_NAME = 'SoftwearPunchcardDB';
  const SESSION_STORE_NAME = 'session';
  const SESSION_KEY = 'current';
  let sessionSaveTimer = null;

  function openSessionDB() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = indexedDB.open(SESSION_DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(SESSION_STORE_NAME)) {
          db.createObjectStore(SESSION_STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  function saveSessionNow() {
    if (!digiImage || !currentImageDataUrl || isRestoringSession) return;
    const payload = {
      dataUrl: currentImageDataUrl,
      filename: currentFileName,
      size: currentFileSize,
      patternType: currentPatternType,
      cols: parseInt(digiColsInput ? digiColsInput.value : 24) || 24,
      rows: parseInt(digiRowsInput ? digiRowsInput.value : 60) || 60,
      threshold: parseInt(digiThresholdSlider ? digiThresholdSlider.value : 128) || 128,
      radius: parseInt(digiRadiusSlider ? digiRadiusSlider.value : 3) || 3,
      sensitivity: parseInt(digiSensitivitySlider ? digiSensitivitySlider.value : 15) || 15,
      coverage: parseInt(digiCoverageSlider ? digiCoverageSlider.value : 40) || 40,
      margin: parseInt(digiMarginSlider ? digiMarginSlider.value : 18) || 18,
      autoEnhance: Boolean(chkAutoEnhance && chkAutoEnhance.checked),
      invert: Boolean(chkInvert && chkInvert.checked),
      handles: digiHandles.map(h => ({ x: h.x, y: h.y, label: h.label })),
      isEdited: Boolean(isEdited),
      editedGrid: isEdited ? cloneGrid(digitizedGrid) : null,
      savedAt: Date.now()
    };
    openSessionDB().then((db) => {
      const tx = db.transaction(SESSION_STORE_NAME, 'readwrite');
      tx.objectStore(SESSION_STORE_NAME).put(payload, SESSION_KEY);
      tx.oncomplete = () => db.close();
      tx.onerror = () => db.close();
    }).catch(() => {});
  }

  function scheduleSessionSave() {
    if (isRestoringSession || !digiImage || !currentImageDataUrl) return;
    if (sessionSaveTimer) clearTimeout(sessionSaveTimer);
    sessionSaveTimer = setTimeout(() => {
      sessionSaveTimer = null;
      saveSessionNow();
    }, 250);
  }

  function clearSavedSession() {
    if (sessionSaveTimer) {
      clearTimeout(sessionSaveTimer);
      sessionSaveTimer = null;
    }
    openSessionDB().then((db) => {
      const tx = db.transaction(SESSION_STORE_NAME, 'readwrite');
      tx.objectStore(SESSION_STORE_NAME).delete(SESSION_KEY);
      tx.oncomplete = () => db.close();
      tx.onerror = () => db.close();
    }).catch(() => {});
  }

  function restoreSessionFromIndexedDB() {
    openSessionDB().then((db) => {
      const tx = db.transaction(SESSION_STORE_NAME, 'readonly');
      const req = tx.objectStore(SESSION_STORE_NAME).get(SESSION_KEY);
      req.onsuccess = () => {
        const saved = req.result;
        db.close();
        if (saved && saved.dataUrl && !digiImage) {
          loadImageFromDataUrl(saved.dataUrl, saved.filename, saved.size, {
            restoreState: saved,
            toastMessage: tScanner('toastRestored')
          });
        }
      };
      req.onerror = () => db.close();
    }).catch(() => {});
  }

  function rotateImage90() {
    if (!digiImage || isEdited) return;
    const rotCanvas = document.createElement('canvas');
    rotCanvas.width = digiImage.height;
    rotCanvas.height = digiImage.width;
    const rCtx = rotCanvas.getContext('2d');
    rCtx.translate(rotCanvas.width / 2, rotCanvas.height / 2);
    rCtx.rotate(Math.PI / 2);
    rCtx.drawImage(digiImage, -digiImage.width / 2, -digiImage.height / 2);
    const rotatedDataUrl = rotCanvas.toDataURL('image/png');
    trackEvent('rotate-image-90');
    loadImageFromDataUrl(rotatedDataUrl, currentFileName, currentFileSize, {
      toastMessage: tScanner('toastRotated')
    });
  }

  if (btnRotateImage) {
    btnRotateImage.addEventListener('click', rotateImage90);
  }

  function loadSamplePunchcard() {
    const W = 640;
    const H = 720;
    const sampleCanvas = document.createElement('canvas');
    sampleCanvas.width = W;
    sampleCanvas.height = H;
    const ctx = sampleCanvas.getContext('2d');

    // Dark desk background for high-contrast card boundary
    ctx.fillStyle = '#1e2228';
    ctx.fillRect(0, 0, W, H);

    // Brother 24x40 punchcard body (matches exact knit-gauge rectangle proportions)
    const x0 = 104;
    const y0 = 100;
    const cols = 24;
    const rows = 40;
    const cellW = 18;
    const cellH = 13;
    const cardW = cols * cellW;
    const cardH = rows * cellH;

    ctx.fillStyle = '#eee4cd';
    ctx.fillRect(x0, y0, cardW, cardH);

    // Classic 8-stitch Fair Isle diamond + trellis motif punched cleanly across 24x40
    ctx.fillStyle = '#1c1e23';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const d = Math.abs((c % 8) - 4) + Math.abs((r % 8) - 4);
        const punched = (d === 2 || d === 3 || ((c + r) % 4 === 0 && (r % 8 === 0 || c % 8 === 0)));
        if (punched) {
          const cx = x0 + (c + 0.5) * cellW;
          const cy = y0 + (r + 0.5) * cellH;
          ctx.beginPath();
          ctx.ellipse(cx, cy, 4.2, 3.6, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    const dataUrl = sampleCanvas.toDataURL('image/png');
    setPatternType('punchcard', { silent: true });
    trackEvent('load-sample-punchcard');
    loadImageFromDataUrl(dataUrl, 'sample-punchcard-24x40.png', Math.round(dataUrl.length * 0.75));
  }

  if (btnTrySample) {
    btnTrySample.addEventListener('click', loadSamplePunchcard);
  }

  // Global Ctrl+V / Cmd+V clipboard image paste
  window.addEventListener('paste', (e) => {
    if (isEdited) return;
    const items = e.clipboardData && e.clipboardData.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type && items[i].type.startsWith('image/')) {
        const blob = items[i].getAsFile();
        if (blob) {
          e.preventDefault();
          const reader = new FileReader();
          reader.onload = (ev) => {
            loadImageFromDataUrl(ev.target.result, 'pasted-photo.png', blob.size, {
              toastMessage: tScanner('toastPasted')
            });
          };
          reader.readAsDataURL(blob);
          trackEvent('paste-image');
          break;
        }
      }
    }
  });

  // Restore previous session if present in IndexedDB
  restoreSessionFromIndexedDB();
});
