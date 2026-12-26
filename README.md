# Punchcard Scanner

A zero-build, client-side web tool for digitizing physical knitting punchcards, cross-stitch charts, and crochet filet patterns from photos or scans into exact 1-to-1 pixel binary PNGs (1-bit black & white) ready for AYAB (All Yarns Are Beautiful), electronic knitting machines, and digital craft workflows.

Part of the [Softwear Lab](https://softwear-lab.github.io) suite — works standalone or embedded (`?embed=1`) with automatic theme synchronization.

---

## Features

- **Drag & Drop, Clipboard Paste (`Ctrl+V`), & Session Auto-Save**: Drop or paste any photo or scan of a punchcard or chart to calibrate automatically, rotate sideways photos 90°, and resume work automatically across reloads.
- **Three Pattern Types**:
  - **Punchcard**: Circular punched holes in a grid using central radial sampling with adjustable neighborhood radius.
  - **Cross Stitch**: Crosses (`X`), plusses (`+`), dots, or symbols inside grid squares, using border-margin insetting to ignore printed chart dividing lines and multi-sample stroke/diagonal detection.
  - **Crochet Filet**: Solid filled squares vs. empty mesh evaluated by square area fill coverage.
- **Multi-Strategy Auto-Detect & Grid Guessing**:
  - Automatically detects card/chart boundaries across textured tables, perspective tilt, shadows, and white-page book scans using a pure-JS computer-vision pipeline (exterior flood-fill card contour + Huber IRLS line fitting, Sobel grid-frame detector, adaptive local-contrast fallback, and high-res sub-pixel border snapping).
  - Automatically estimates and pre-fills **Columns** and **Rows** (handling repeating Fair Isle motifs, thick 10-cell major gridlines, rectangular stitch gauges, and dense ~5 px/cell charts), while leaving both inputs freely editable afterward.
  - Draggable perspective handles (`TL`, `TR`, `BL`, `BR`) allow manual corner fine-tuning at any time.
- **Adaptive Image Tuning**:
  - **Auto-Adjust Sliders**: One-click mode-aware tuning using unbiased 1D 2-Means clustering, Fisher-optimal Punchcard sampling width search, and measured gridline-clearing margin detection to set optimal **Threshold**, **Sampling Width** / **Mark Sensitivity** / **Fill Coverage**, and **Border Inset Margin**, while leaving all sliders manually editable.
  - **Auto-Enhance Contrast** (optional, off by default): Enable for dim, hazy, or heavily shadowed photos to stretch contrast during detection and normalize directional shadows during digitization via local background illumination estimation.
  - **Scan / Ink Darkness Threshold**, **Sampling Width** (Punchcard), **Mark Sensitivity** (Cross Stitch), **Fill Coverage** (Crochet Filet), **Border Inset Margin** (Cross Stitch & Filet), and **Invert Polarity** for light-on-dark or backlit cards.
- **Interactive Workspace & Edit Mode**:
  - **Split / Source / Preview** view switcher with independent canvas zoom controls.
  - Click or drag directly on the digitized preview to paint/erase individual stitches.
  - **Undo / Redo** (`Ctrl+Z` / `Ctrl+Shift+Z`), calibration input locking while editing to protect manual touch-ups, and **Reset to Scan**.
- **Exports & Hub Handoff**: One-click download of 1-to-1 pixel **1-bit PNG**, true **1-bit Windows BMP** (`img2track` / `AYAB`), **Brother-numbered Chart SVG**, **Copy PNG to clipboard**, and **1-click handoff to Knitting Chart Generator**, all processed 100% locally in the browser.
- **Bilingual EN / PL, 2-tab Help modal (`?`), & Light / Dark themes**: Synced automatically when embedded in the Softwear Lab Hub.

---

## How It Works

1. **Multi-Strategy Corner Detection (`detectCorners`)**:
   - **Card / Chart Contour**: Estimates background color from image borders, runs exterior flood-fill so interior punched holes do not interfere with outer edges, extracts the largest foreground component, computes its convex hull and maximum-area inscribed quadrilateral, and refines all four edges with Huber IRLS line fitting.
   - **Grid Frame Detector**: Uses Sobel horizontal/vertical gradient projections to locate periodic gridlines and fits perimeter strip lines.
   - **Rotated Filet Pattern Detector**: Dedicated multi-component foreground detector for gridless, disconnected, or tilted crochet filet charts—filters out isolated title/footer bars, estimates dominant block-edge orientation, and fits a rotated bounding quad.
   - **Adaptive Bounds Fallback**: Uses an integral-image local contrast map for tightly cropped or unevenly lit photos.
   - **High-Res Border Snapping**: Projects the quad onto high-resolution image data (up to 1600 px) and snaps printed dark/light chart borders to sub-pixel center accuracy.
2. **Grid Dimension Estimation (`estimateGridDimensions`)**:
   - Bilinearly rectifies the refined quad at high resolution (up to 1200 px on the longest side) so fine 1 px gridlines are preserved.
   - For **Crochet Filet** (both gridded and gridless charts), runs an **Edge-Position Circular Coherence** lattice estimator on unsigned and same-polarity step edges, backed by a native-resolution **Ultra-Fine Spectral Estimator** (`|grad|` DFT + `C/2` alternating-stripe power + cell-center phase alignment) for sub-4 px/cell tapestries down to ~1.5 px/cell.
   - Computes 70th-percentile high-pass gridline profiles (isolating continuous gridlines from sparse letters/stitches and rejecting smooth shadows), `log1p`-compressed gradient profiles, and `log1p`-compressed local-contrast mark profiles.
   - Estimates fundamental column and row periods using detrended normalized autocorrelation, harmonic comb scoring, iterative sub-harmonic disambiguation (preventing motif repeats or 10-cell major lines from masking single cells), multi-harmonic sub-pixel refinement, and cross-axis pitch reconciliation.
3. **Bilinear Sampling & Pattern Digitization (`digitize`)**:
   - Maps regular grid coordinates `(u, v)` onto the perspective quad in native full-resolution image space, with sub-pixel bilinear luminance interpolation and cell-size-aware sampling guards for dense (~5 px/cell) and ultra-fine (~1.7 px/cell) charts.

---

## Running Locally

The app is pure vanilla HTML, CSS, and JavaScript with no build step. Serve it from any static HTTP server:

```bash
python3 -m http.server 8123
```

Then open [http://localhost:8123](http://localhost:8123) in your browser.

To preview the embedded Softwear Lab hub layout:

```
http://localhost:8123/?embed=1
```

---

## Automated Tests

A self-contained Playwright end-to-end regression suite lives in [tests/test_scanner.py](tests/test_scanner.py). It generates synthetic fixtures on the fly (covering tilted shadowed punchcards, repeating 24×60 Fair Isle cards, blank cards, 10-cell major-line cross-stitch grids, shadowed crochet filet charts, and dense 89×149 fine-grid charts) and also verifies manual editing, Edit Mode Undo/Redo, view switching, theme toggling, and `?embed=1` `postMessage` sync.

### Setup

```bash
pip install pillow playwright
playwright install chromium
```

### Run the full test suite

```bash
node --check app.js
python3 tests/test_scanner.py
```

### Test a single local image

```bash
python3 tests/test_scanner.py --image /path/to/chart.jpg --mode cross_stitch --expect 89x149
```

---

## Agent Skill & CLI Automation

A headless CLI runner and AI agent skill (`punchcard-chart-scanner`) powered by this repository are maintained in [softwear-lab/machine-knitting-workspace](https://github.com/softwear-lab/machine-knitting-workspace):

- **Agent Skill**: [`.agents/skills/punchcard-chart-scanner`](https://github.com/softwear-lab/machine-knitting-workspace/tree/main/.agents/skills/punchcard-chart-scanner) — scans punchcard, cross-stitch, or crochet filet photos with Auto-Detect and Auto-Adjust Sliders enabled by default, plus optional Coons-patch curved-edge unwarping, output polarity flipping, and Auto-Enhance Contrast.
- **CLI Runner**: [`tools/punchcard_chart_scanner.py`](https://github.com/softwear-lab/machine-knitting-workspace/blob/main/tools/punchcard_chart_scanner.py) — exports exact 1-to-1 pixel binary PNGs plus a side-by-side preview screenshot for automated Brother KH-930 / KR-850 workflows (supporting `--unwarp-curved`, `--flip-output`, `--invert`, and `--auto-enhance`).

---

## Project Structure

- [index.html](index.html) — Application markup, pattern selector, grid & tuning controls, workspace canvases, and Help modal.
- [app.js](app.js) — Multi-strategy corner detection, hi-res border refinement, grid dimension estimator, bilinear digitizer, Edit Mode undo/redo, PNG export, and theme/embed sync.
- [tokens.css](tokens.css) — Shared Softwear Lab Refined Neo-CLI design tokens (dark & light themes).
- [styles.css](styles.css) — Layout, controls, responsive drawer, and embedded mode styles.
- [tests/test_scanner.py](tests/test_scanner.py) — Self-contained Playwright regression & CV benchmark suite.
- [.agents/skills/punchcard-scanner-dev/SKILL.md](.agents/skills/punchcard-scanner-dev/SKILL.md) — Developer & AI-agent reference for architecture, CV pitfalls, and testing conventions.
