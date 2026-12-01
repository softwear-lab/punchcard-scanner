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

function toggleTheme() {
  const targetTheme = currentTheme === 'light' ? 'dark' : 'light';
  trackEvent('toggle-theme', { theme: targetTheme });
  applyTheme(targetTheme);

  try {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: 'theme-change', theme: targetTheme }, '*');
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

window.addEventListener('storage', (e) => {
  if (e.key === 'theme' && (e.newValue === 'light' || e.newValue === 'dark')) {
    applyTheme(e.newValue);
  }
});

window.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'theme-change' && (e.data.theme === 'light' || e.data.theme === 'dark')) {
    applyTheme(e.data.theme);
  }
});

initTheme();
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', setupThemeListeners);
} else {
  setupThemeListeners();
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
  const chkInvert = document.getElementById('chk-invert');

  const canvasDigiSource = document.getElementById('canvas-digitizer-source');
  const canvasDigiPreview = document.getElementById('canvas-digitizer-preview');
  const btnDownloadDigitized = document.getElementById('btn-download-digitized');
  const toast = document.getElementById('toast');
  const editModeStatus = document.getElementById('edit-mode-status');
  const btnResetScan = document.getElementById('btn-reset-scan');
  const btnUndoEdit = document.getElementById('btn-undo-edit');
  const btnRedoEdit = document.getElementById('btn-redo-edit');
  const chkGridlines = document.getElementById('chk-gridlines');
  const btnAutoDetect = document.getElementById('btn-auto-detect');
  const exportDimNote = document.getElementById('export-dim-note');
  const workspaceDimBadge = document.getElementById('workspace-dim-badge');
  const visualizerGrid = document.getElementById('visualizer-grid');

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
  }

  function redoEdit() {
    if (!isEdited || redoStack.length === 0) return;
    undoStack.push(cloneGrid(digitizedGrid));
    digitizedGrid = redoStack.pop();
    drawGridToCanvas(digitizedGrid, canvasDigiPreview);
    applyPreviewZoom(previewZoom);
    updateHistoryButtons();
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
  function setPatternType(newType) {
    if (newType === currentPatternType) return;
    currentPatternType = newType;

    patternTypeCards.forEach(card => {
      const isMatch = card.getAttribute('data-type') === newType;
      card.classList.toggle('active', isMatch);
      const radio = card.querySelector('input[type="radio"]');
      if (radio) radio.checked = isMatch;
    });

    if (newType === 'punchcard') {
      if (lblThreshold) lblThreshold.textContent = 'Scan Threshold';
      if (controlRadius) controlRadius.classList.remove('hidden');
      if (controlSensitivity) controlSensitivity.classList.add('hidden');
      if (controlCoverage) controlCoverage.classList.add('hidden');
      if (controlMargin) controlMargin.classList.add('hidden');
    } else if (newType === 'cross_stitch') {
      if (lblThreshold) lblThreshold.textContent = 'Ink Darkness Threshold';
      if (controlRadius) controlRadius.classList.add('hidden');
      if (controlSensitivity) controlSensitivity.classList.remove('hidden');
      if (controlCoverage) controlCoverage.classList.add('hidden');
      if (controlMargin) controlMargin.classList.remove('hidden');
    } else if (newType === 'filet') {
      if (lblThreshold) lblThreshold.textContent = 'Fill Darkness Threshold';
      if (controlRadius) controlRadius.classList.add('hidden');
      if (controlSensitivity) controlSensitivity.classList.add('hidden');
      if (controlCoverage) controlCoverage.classList.remove('hidden');
      if (controlMargin) controlMargin.classList.remove('hidden');
    }

    if (digiImage) {
      digitize();
      drawDigitizerOverlay();
    }

    const typeLabels = {
      punchcard: 'Punchcard (Holes)',
      cross_stitch: 'Cross Stitch (X in square)',
      filet: 'Crochet Filet (Filled square)'
    };
    showToast(`Mode: ${typeLabels[newType] || newType}`, 'info');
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

  if (chkInvert) {
    chkInvert.addEventListener('change', () => {
      if (digiImage) digitize();
    });
  }

  function handleDigitizerFile(file) {
    if (!file.type.startsWith('image/')) {
      showToast('Please upload a valid image file.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        digiImage = img;
        updateHasImageState();
        if (typeof closeDrawer === 'function') closeDrawer();

        const thumbnailImg = document.getElementById('thumbnail-img');
        const statusFilename = document.getElementById('status-filename');
        const statusFilesize = document.getElementById('status-filesize');
        const uploadStatusBox = document.getElementById('upload-status-box');
        const dropZone = document.getElementById('digitizer-drop-zone');

        if (thumbnailImg) thumbnailImg.src = e.target.result;
        if (statusFilename) {
          statusFilename.textContent = file.name || 'punchcard-photo.png';
          statusFilename.title = file.name || 'punchcard-photo.png';
        }
        if (statusFilesize) statusFilesize.textContent = formatBytes(file.size);
        if (dropZone) dropZone.style.display = 'none';
        if (uploadStatusBox) uploadStatusBox.style.display = 'flex';

        const displayWidth = Math.min(540, img.width);
        const scale = displayWidth / img.width;
        canvasDigiSource.width = displayWidth;
        canvasDigiSource.height = img.height * scale;

        if (digiSrcPlaceholder) digiSrcPlaceholder.classList.add('hidden');

        activeDigiHandle = -1;
        btnDownloadDigitized.disabled = false;
        if (btnAutoDetect) btnAutoDetect.disabled = false;

        setEditMode(false);
        clearHistory();
        detectCorners();
        applySourceZoom(1.0);
        updateZoomButtonStates();
      };
      img.src = e.target.result;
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
    if (digiSrcPlaceholder) digiSrcPlaceholder.classList.remove('hidden');

    if (canvasDigiPreview) {
      const ctx = canvasDigiPreview.getContext('2d');
      ctx.clearRect(0, 0, canvasDigiPreview.width, canvasDigiPreview.height);
      canvasDigiPreview.style.width = '';
      canvasDigiPreview.style.height = '';
    }
    const prevPlaceholder = document.getElementById('digi-prev-placeholder');
    if (prevPlaceholder) prevPlaceholder.classList.remove('hidden');

    if (btnDownloadDigitized) btnDownloadDigitized.disabled = true;
    if (btnAutoDetect) btnAutoDetect.disabled = true;

    const uploadStatusBox = document.getElementById('upload-status-box');
    const dropZone = document.getElementById('digitizer-drop-zone');
    if (uploadStatusBox) uploadStatusBox.style.display = 'none';
    if (dropZone) dropZone.style.display = 'block';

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
    activeDigiHandle = -1;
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

    ctx.strokeStyle = isLight ? 'rgba(9, 105, 218, 0.45)' : 'rgba(56, 189, 248, 0.4)';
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

    ctx.strokeStyle = isLight ? 'rgba(207, 34, 46, 0.85)' : 'rgba(244, 63, 94, 0.85)';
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
        ? (isLight ? '#cf222e' : '#f43f5e')
        : (isLight ? '#0969da' : '#38bdf8');
      ctx.strokeStyle = isLight ? '#ffffff' : '#0d1117';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(h.x, h.y, 8, 0, 2 * Math.PI);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isLight ? '#24292f' : '#f0f6fc';
      ctx.font = 'bold 11px "JetBrains Mono", monospace';
      ctx.shadowColor = isLight ? '#ffffff' : '#000000';
      ctx.shadowBlur = 4;
      ctx.fillText(h.label, h.x + 10, h.y + 4);
      ctx.shadowBlur = 0;
    });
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

      const mapUVtoXY = (u, v) => {
        const topX = qTL.x * (1 - u) + qTR.x * u;
        const topY = qTL.y * (1 - u) + qTR.y * u;
        const botX = qBL.x * (1 - u) + qBR.x * u;
        const botY = qBL.y * (1 - u) + qBR.y * u;
        return {
          x: Math.round(topX * (1 - v) + botX * v),
          y: Math.round(topY * (1 - v) + botY * v)
        };
      };

      const getLuminance = (x, y) => {
        if (x < 0 || x >= imgW || y < 0 || y >= imgH) return 255;
        const idx = (y * imgW + x) * 4;
        return 0.299 * pixels[idx] + 0.587 * pixels[idx + 1] + 0.114 * pixels[idx + 2];
      };

      digitizedGrid = [];

      for (let r = 0; r < rows; r++) {
        const gridRow = [];
        for (let c = 0; c < cols; c++) {
          let val = 0;

          if (currentPatternType === 'punchcard') {
            const pt = mapUVtoXY((c + 0.5) / cols, (r + 0.5) / rows);
            let rSum = 0, gSum = 0, bSum = 0, count = 0;
            for (let dy = -radius; dy <= radius; dy++) {
              const sy = pt.y + dy;
              if (sy < 0 || sy >= imgH) continue;
              for (let dx = -radius; dx <= radius; dx++) {
                if (dx * dx + dy * dy > radius * radius) continue;
                const sx = pt.x + dx;
                if (sx < 0 || sx >= imgW) continue;
                const pixelIdx = (sy * imgW + sx) * 4;
                rSum += pixels[pixelIdx];
                gSum += pixels[pixelIdx + 1];
                bSum += pixels[pixelIdx + 2];
                count++;
              }
            }
            let isMarked = 0;
            if (count > 0) {
              const gray = 0.299 * (rSum / count) + 0.587 * (gSum / count) + 0.114 * (bSum / count);
              isMarked = (gray < threshold) ? 1 : 0;
            }
            val = invert ? (1 - isMarked) : isMarked;
          } else if (currentPatternType === 'cross_stitch') {
            const u0 = (c + margin) / cols;
            const u1 = (c + 1 - margin) / cols;
            const v0 = (r + margin) / rows;
            const v1 = (r + 1 - margin) / rows;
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
            const u0 = (c + margin) / cols;
            const u1 = (c + 1 - margin) / cols;
            const v0 = (r + margin) / rows;
            const v1 = (r + 1 - margin) / rows;
            let darkPoints = 0;
            const steps = 7;
            const totalSamples = steps * steps;

            for (let j = 0; j < steps; j++) {
              const vSample = v0 + (v1 - v0) * (j / (steps - 1));
              for (let i = 0; i < steps; i++) {
                const uSample = u0 + (u1 - u0) * (i / (steps - 1));
                const pt = mapUVtoXY(uSample, vSample);
                const lum = getLuminance(pt.x, pt.y);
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

  // --- Direct PNG Downloader ---
  btnDownloadDigitized.addEventListener('click', () => {
    if (digitizedGrid.length === 0) return;

    const cols = parseInt(digiColsInput.value) || 24;
    const rows = parseInt(digiRowsInput.value) || 60;

    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = cols;
    exportCanvas.height = rows;
    const ctx = exportCanvas.getContext('2d');
    const imgData = ctx.createImageData(cols, rows);
    const data = imgData.data;

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const val = digitizedGrid[y][x] === 1 ? 0 : 255;
        const idx = (y * cols + x) * 4;
        data[idx] = val;
        data[idx + 1] = val;
        data[idx + 2] = val;
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(imgData, 0, 0);

    const filename = `digitized_grid_${cols}x${rows}.png`;
    const link = document.createElement('a');
    link.download = filename;
    link.href = exportCanvas.toDataURL('image/png');
    link.click();

    showToast(`Downloaded ${filename}`, 'success');
  });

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
      chkInvert,
      digiFileInput,
      btnAutoDetect
    ];
    elementsToDisable.forEach(el => {
      if (el) el.disabled = active;
    });

    patternTypeRadios.forEach(radio => { radio.disabled = active; });
    patternTypeCards.forEach(card => card.classList.toggle('disabled', active));
    if (digiDropZone) digiDropZone.classList.toggle('disabled', active);
  }

  // --- Automatic Corner Detection ---
  function detectCorners() {
    if (!digiImage) return;

    try {
      const scanCanvas = document.createElement('canvas');
      const maxDimension = 600;
      let width = digiImage.width;
      let height = digiImage.height;
      if (width > maxDimension || height > maxDimension) {
        const scale = Math.min(maxDimension / width, maxDimension / height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      }
      scanCanvas.width = width;
      scanCanvas.height = height;

      const scanCtx = scanCanvas.getContext('2d');
      scanCtx.drawImage(digiImage, 0, 0, width, height);
      const pixels = scanCtx.getImageData(0, 0, width, height).data;

      const getLuminance = (px, py) => {
        const idx = (py * width + px) * 4;
        return 0.299 * pixels[idx] + 0.587 * pixels[idx + 1] + 0.114 * pixels[idx + 2];
      };

      const getBaselineCornerLuminance = (cornerX, cornerY) => {
        let sum = 0, count = 0;
        const radius = 2;
        for (let dy = -radius; dy <= radius; dy++) {
          const py = cornerY + dy;
          if (py < 0 || py >= height) continue;
          for (let dx = -radius; dx <= radius; dx++) {
            const px = cornerX + dx;
            if (px < 0 || px >= width) continue;
            sum += getLuminance(px, py);
            count++;
          }
        }
        return count > 0 ? sum / count : getLuminance(cornerX, cornerY);
      };

      const scanRayInward = (startX, startY, dx, dy) => {
        const baselineL = getBaselineCornerLuminance(startX, startY);
        const maxSteps = Math.floor(Math.min(width, height) * 0.45);
        const threshold = 35;

        for (let t = 5; t < maxSteps; t++) {
          const px = startX + dx * t;
          const py = startY + dy * t;
          if (px < 0 || px >= width || py < 0 || py >= height) break;
          const L = getLuminance(px, py);
          if (Math.abs(L - baselineL) > threshold) {
            let confirmCount = 0;
            const confirmSteps = 4;
            for (let k = 1; k <= confirmSteps; k++) {
              const cx = px + dx * k;
              const cy = py + dy * k;
              if (cx >= 0 && cx < width && cy >= 0 && cy < height) {
                if (Math.abs(getLuminance(cx, cy) - baselineL) > threshold) confirmCount++;
              }
            }
            if (confirmCount >= confirmSteps - 1) {
              return { x: px / width, y: py / height };
            }
          }
        }
        return null;
      };

      const tlNorm = scanRayInward(0, 0, 1, 1) || { x: 0.15, y: 0.15 };
      const trNorm = scanRayInward(width - 1, 0, -1, 1) || { x: 0.85, y: 0.15 };
      const blNorm = scanRayInward(0, height - 1, 1, -1) || { x: 0.15, y: 0.85 };
      const brNorm = scanRayInward(width - 1, height - 1, -1, -1) || { x: 0.85, y: 0.85 };

      const w = canvasDigiSource.width;
      const h = canvasDigiSource.height;
      digiHandles = [
        { x: tlNorm.x * w, y: tlNorm.y * h, label: 'TL' },
        { x: trNorm.x * w, y: trNorm.y * h, label: 'TR' },
        { x: blNorm.x * w, y: blNorm.y * h, label: 'BL' },
        { x: brNorm.x * w, y: brNorm.y * h, label: 'BR' }
      ];

      drawDigitizerOverlay();
      digitize();
      showToast('Grid corners auto-calibrated', 'success');
    } catch (err) {
      console.error('Corner detection error:', err);
      const w = canvasDigiSource.width;
      const h = canvasDigiSource.height;
      digiHandles = [
        { x: w * 0.15, y: h * 0.15, label: 'TL' },
        { x: w * 0.85, y: h * 0.15, label: 'TR' },
        { x: w * 0.15, y: h * 0.85, label: 'BL' },
        { x: w * 0.85, y: h * 0.85, label: 'BR' }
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

    helpTriggers.forEach(btn => btn.addEventListener('click', openModal));
    btnCloseModal.addEventListener('click', closeModal);
    helpModal.addEventListener('click', (e) => {
      if (e.target === helpModal) closeModal();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !helpModal.classList.contains('hidden')) closeModal();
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
});
