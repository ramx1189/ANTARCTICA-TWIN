# ANTARCTICA-TWIN | PolarSync

Educational Antarctic station monitoring dashboard with an interactive WebGL 3D concept model, simulated telemetry, energy distribution, environmental sensors and alerts.

## Run locally
Extract the ZIP and keep all files together. Double-click index.html in Chrome or Edge. No external JavaScript libraries, build step or internet connection are needed for the 3D model. If you prefer a local server, open CMD in the extracted folder and run `python -m http.server 8000`, then visit http://localhost:8000.

## 3D controls
Drag to orbit (mouse or touch), scroll or use + and − to zoom, Auto rotate to spin, and Reset to restore the initial camera. WebGL must be enabled in the browser.

## Files
- index.html — dashboard
- style.css — responsive layout and styles
- script.js — interactive WebGL viewer and simulated telemetry
- station-model.js — local renderable geometry converted from the supplied GLB
- station.glb — original station model for editing or reuse
- README.md — documentation

The original GLB geometry is preserved. Display colors were assigned using its material names because its base colors were all gray. The original GLB remains unchanged.

## Deploy on GitHub Pages
Upload all six files to the repository root. Settings → Pages → Deploy from a branch → main → / (root) → Save.

## Limitations
Educational concept only. The station model is illustrative and not a verified replica of Maitri. All telemetry, alerts and status information are simulated. Do not use for real operations or safety decisions.
