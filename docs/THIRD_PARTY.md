# Third-party software
| Package | Licence | Used for |
| --- | --- | --- |
| next, react, react-dom | MIT | UI |
| pdf-lib | MIT | PDF merge/split/rotate/metadata |
| fflate | MIT | ZIP |
| yaml | ISC | YAML ⇄ JSON |
| tauri, tauri plugins | MIT / Apache-2.0 | Desktop shell |
| geist (Geist, Geist Mono, Geist Pixel) | SIL OFL 1.1 | Fonts, self-hosted via the `geist` package |
| clipboard-rs | MIT / Apache-2.0 | Reading copied files for the desktop wheel |
| vitest, @playwright/test, typescript, turbo | MIT / Apache-2.0 | Dev tooling |
Pixel icons and the toolbox logo were drawn for this project. The four halftone images were supplied by the owner (provenance and licence to be confirmed before publishing). Dusk (`DuskBotAI/duskbot`, PolyForm Noncommercial) was studied for ideas only; none of its code or art is included.

## Build-time and test-only (not shipped)
- `@img/sharp-libvips-*` (LGPL-3.0-or-later) comes with Next.js for its image optimiser. Images are unoptimised in the static export, and it is absent from the web output and the desktop app (checked by searching the output for `libvips`).
- `axe-core`, `@axe-core/playwright` (MPL-2.0) are used only by the accessibility tests.
- `caniuse-lite` (CC-BY-4.0) is data used by the build.
`pnpm audit --prod` reported no known vulnerabilities on 2026-12-05.

## Added with OCR and the Background Remover
- **tesseract.js** and **tesseract.js-core** (Apache-2.0), **@tesseract.js-data/*** language models (tessdata_best, Apache-2.0 / MIT packaging): in-browser OCR, copied to `/ocr` at build.
- **onnxruntime-web** (MIT): runs the background models in WebAssembly, copied to `/bg/ort` at build.
- **silueta.onnx** (MIT, Kikedaz) as packaged in the rembg releases (MIT, danielgatis/rembg v0.0.0). Downloaded at build, SHA-256 pinned in `apps/web/scripts/copy-bg-assets.mjs`, served from this site. Used on phones and as the last resort.
- **BiRefNet** (MIT, Zheng Peng et al.), in two ONNX exports: Lite from `studioludens/birefnet-lite-512` (MIT, 94 MB) and Full from `naddy24/birefnet-512-webgpu` (MIT, 451 MB). Not shipped with Flick: the browser downloads them from Hugging Face on first use, at a pinned revision, checks the SHA-256 and keeps them in IndexedDB. Hugging Face sees the request like any web server does; pictures are never sent.
- **BG0** (Apache-2.0, opencoredev/bg0): the choice of models, the device limits for the large one and the second look at the subject follow its approach. The code is our own.
- Edge colour clean-up follows the published blur-fusion method (Marco Forte, "Approximate Fast Foreground Colour Estimation", ICIP 2021). The code is our own.
- **Noto Sans** and **Noto Sans Devanagari** (SIL Open Font License 1.1, The Noto Project Authors): embedded in resume and invoice PDFs, files in `apps/web/public/fonts/noto`.
- **@pdf-lib/fontkit** (MIT) and **regenerator-runtime** (MIT): font embedding and Indic text shaping for those PDFs.

