# CMM Rotating Probe Head Calculator

Offline-capable web app (RationalDMIS / PC-DMIS / Renishaw). No build step, no internet needed after the first load.

## Files
- `index.html`, `app.js`, `styles.css` - the app
- `vendor/` - React, ReactDOM, three.js (bundled, so it works offline)
- `manifest.webmanifest`, `sw.js`, `icons/` - desktop/phone install (PWA)
- `assets/ultra-logo.svg` - placeholder logo

## Add the company logo
Save the Ultra Corpotech logo as `assets/ultra-logo.png` (about 300 px wide, transparent or white background). It is picked up automatically; until then the placeholder SVG shows.

## Publish on GitHub Pages
1. Create a GitHub repository and upload all files from this folder (keep the folder structure).
2. Settings > Pages > Deploy from branch > `main` / root.
3. Open the `https://<user>.github.io/<repo>/` link.

## Install on desktop
Open the link in Chrome or Edge and click the install icon in the address bar (or menu > Install app). The installed app uses `icons/icon-512.png` (probe head).

## Updating
After changing any file, change `V` in `sw.js` (for example `probe-calc-v2`) so installed copies refresh.

Created by Sourabh Vijay Patil - +91 8087233868
