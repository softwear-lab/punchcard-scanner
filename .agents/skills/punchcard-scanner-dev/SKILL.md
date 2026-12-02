---
name: punchcard-scanner-dev
description: Architecture, computer-vision auto-detect pipeline, UI design-system conventions, and Playwright test workflow for softwear-lab/punchcard-scanner. Use when modifying corner detection, grid dimension estimation, digitization sampling, styling, or hub embedding in this repository.
---

# Punchcard Scanner Development Guide

## Core Constraints

- **Zero-build static site**: Pure HTML/CSS/vanilla JS hosted on GitHub Pages (`index.html`, `tokens.css`, `styles.css`, `app.js`). Never introduce npm bundlers, frameworks, or external CV libraries (no OpenCV.js).
- **Cache busting**: Whenever you edit `app.js` or `styles.css`, bump the query string in `index.html` (e.g., `app.js?v=22` -> `app.js?v=23`).
- **Design system**: Follow the shared Softwear Lab **Refined Neo-CLI** tokens in `tokens.css` (`--sl-*` variables, `VT323` display headings, `JetBrains Mono` controls, inline monochrome SVGs — no emojis in UI chrome).
- **Default theme**: Preserve `prefers-color-scheme` auto-detection when no `localStorage` preference is saved.
- **Hub embedding (`?embed=1`)**: Keep `[data-embed="true"]` layout rules intact and preserve bidirectional `postMessage({ type: 'theme-change', theme })` sync with `softwear-lab.github.io`.
- **User control over Grid Size**: Auto-detect pre-fills `#digi-cols` and `#digi-rows` on upload or Auto-Detect click, but both inputs must remain editable afterward and must never be overwritten during manual tuning.

## Computer-Vision Pipeline (`detectCorners()` in `app.js`)

0. **Auto-Enhance Contrast (`autoContrastGray`)**: Optional (disabled by default via `#chk-auto-enhance`). When enabled, stretches `p0.2..p99.8` -> `0..255` (gain capped at `4.0`, skipped if range `< 16` or `>= 238`) on both coarse `gray` and `hiGray` before corner & grid analysis.
1. **Coarse corner detection** (`maxDimension = 480`, grayscale + 3x3 Gaussian blur):
   - `detectCardQuad()`: Border background estimation -> `0.65x` shadow-safe Otsu threshold -> exterior-border flood-fill (`isOuterBg`, critical so interior punched holes never pollute outer edge fitting) -> largest foreground component -> Andrew's monotone chain convex hull -> 4-vertex maximum-area inscribed quad -> Huber IRLS line fitting on 4 sides.
   - `detectGridFrame()`: Sobel X/Y projections -> deterministic image-scale `minGap` peak clustering -> perimeter strip IRLS refinement.
   - `detectFiletPatternQuad()`: Dedicated multi-component detector for gridless, disconnected, or tilted crochet filet charts (searches inside detected paper if on a dark desk, rejects thin header/footer bars, estimates dominant edge orientation `θ ∈ [-20°, +20°]`, and returns a rotated tight quad). In `filet` mode, overrides `detectGridFrame()` whenever `gridQuad` misses `> 10%` of filet pattern pixels or `|θ| >= 1.5°`.
   - `detectAdaptiveMarksQuad()`: Integral-image local contrast fallback for tight crops or uneven lighting.
   - Priority order: `filet` combines `detectGridFrame()` + `detectFiletPatternQuad()` via pattern coverage; `cross_stitch` tries Grid Frame -> Chart Contour -> Pattern Bounds; `punchcard` tries Card Contour -> Grid Frame -> Hole Cluster.
2. **Hi-res border snapping (`refineBorderQuadOnHiRes` & `refineFiletOuterQuadOnHiRes`)**:
   - Maps the coarse quad onto `hiGray` (native `digiImage`, capped at `1600px`).
   - For gridded / card quads, `refineBorderQuadOnHiRes` checks all 4 sides for a crisp dark (or inverted light) frame stroke contrasting on **both** exterior and interior sides (preventing shifting light punchcards on dark desks) and fits sub-pixel Huber IRLS lines.
   - For `filet pattern` quads, `refineFiletOuterQuadOnHiRes` snaps each solid outer edge (`>= 45%` edge samples with `contrast >= 50`) to its outermost 50% step-edge crossing (preserving full 1-cell solid outer borders while achieving ~`0.05px` alignment for ultra-fine grids; sparse medallion edges keep their original edge line).
3. **Hi-res grid dimension estimation (`estimateGridDimensions`)**:
   - Rectifies the refined hi-res quad up to `targetMax = 1200` on the longest side (critical: downsampling to `480px` destroys 1px gridlines on dense 89×149 charts!).
   - **Filet Edge-Lattice Estimator (`estimateFiletEdgeLattice`)**: For `filet` mode (gridded OR gridless), extracts sub-pixel step-edge peaks (both unsigned `|ΔI|` and same-polarity rising edges to handle gapped filet squares) and maximizes weighted circular phase coherence $R(C)$ to recover the smallest fundamental cell count $C$ (`R >= 0.78`, `alignedFrac >= 0.85`), immune to merged multi-cell blocks and 4× concentric repeats.
   - **Ultra-Fine Filet Spectral Estimator (`estimateFiletUltraFineSpectrum`)**: Fallback for sub-4px/cell gridless filet patterns (~`1.45..6.5 px/cell` native, including sub-2px Nyquist-aliased tapestries like `164×249`). Uses an exact `1.0px`-step nearest-neighbor rectified patch (avoiding half-pixel bilinear Nyquist blur) to run a 1D `|grad|` DFT, disambiguates Nyquist mirrors `(f, L - f)` via 2-cell alternating intensity power (`C/2`) and bilinear cell-center bimodal sharpness, and polishes exact integer `(cols, rows)` within `±2`.
   - Builds three 1D periodic profiles per axis:
     - `lineX` / `lineY`: 70th-percentile darkness across 48 orthogonal slices, high-pass filtered with a local moving average (rejects smooth shadow ramps on unlined punchcards!) and `log1p`-compressed (prevents 10-cell major gridlines from drowning out 1-cell minor lines). Searches down to `minLag = 3`.
     - `gradXComp` / `gradYComp`: `log1p`-compressed horizontal/vertical gradient magnitude (`minLag = 4`).
     - `markXComp` / `markYComp`: Integral-image local contrast profile with `log1p` compression (prevents multi-row Fair Isle repeating motifs from drowning out single-row pitch; `minLag = 4`).
   - Runs detrended normalized autocorrelation (ACF), harmonic comb scoring (`k=1..4`), iterative sub-harmonic disambiguation (`div ∈ [2,3,4,5,6,8,10,12]`), multi-harmonic sub-pixel refinement (`k=2..8`), and cross-axis pitch reconciliation (`ratio > 1.85` / `< 0.54`).
   - Unmistakable printed gridlines (`line` confidence >= `0.40`) take priority in all pattern modes; low-confidence or blank cards return `null` and leave `#digi-cols`/`#digi-rows` unchanged.

## Digitization Sampling (`digitize()` in `app.js`)

- Samples from native full-resolution `digiImage` via bilinear UV mapping.
- **Auto-Enhance Contrast (`buildAutoEnhancedLuminance`)**: Optional (off by default). When `#chk-auto-enhance` is checked, estimates a smooth local paper/background illumination field via separable 1D morphological closing + box blur on a 160 px coarse grid (floored against global `p90` to avoid hollowing large solid blocks), divides out directional shadows, and applies a guarded quad `p0.5..p99.5` stretch (max gain `4.0`, skipped on blank cards with range `< 18`).
- **Auto-Adjust Sliders (`autoAdjustSliders`)**: Triggered by `#btn-auto-tune`. Uses unbiased 1D 2-Means clustering (immune to imbalanced 90/10 class ratios), Fisher-separation radius sweep for Punchcard `Sampling Width`, per-cell 10th-percentile core ink extrema for Cross Stitch `Ink Darkness Threshold`, and empirical empty-cell border-ring scanning (`measureSafeMarginPct`) so gridless filet keeps compact `12%` margins while dense gridded charts cleanly clear gridlines.
- Fine-cell guards compute `minCellPx`:
  - `punchcard`: caps effective disk radius to `Math.min(radius, Math.max(1, Math.floor(minCellPx * 0.35)))`.
  - `cross_stitch`: guards non-zero inset margin to `Math.min(0.32, Math.max(margin, 1.35 / minCellPx))` so ~5px cells avoid sampling 1px printed gridlines.
  - `filet`: uses continuous sub-pixel bilinear luminance interpolation (`getLuminanceBilinear` via `mapUVtoXYFloat`), switches to a tight `3×3` core grid when `minCellPx < 3.0`, and guards non-zero margin to `Math.max(margin, Math.min(0.40, 0.72 / minCellPx))` so ~`1.7px/cell` 1-cell stripes, checkerboards, and lettering never bleed across adjacent cells.

## Verification Checklist

Always run both checks before committing:

```bash
node --check app.js
python3 tests/test_scanner.py
```

To test a specific local chart image without committing it to the repo:

```bash
python3 tests/test_scanner.py --image /path/to/chart.jpg --mode cross_stitch --expect 89x149
```

Never commit copyrighted third-party book scans or large binary fixtures to the repository; add synthetic Pillow generators to `tests/test_scanner.py` instead.
