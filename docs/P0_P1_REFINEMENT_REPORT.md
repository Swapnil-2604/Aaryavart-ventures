# Aaryavart Ventures — P0 Stability & P1 Experience Refinement Report

**Date**: 2026-12-15  
**Directory**: `D:\internship data\aaryavart ventures`

---

## 1. Files Changed
- `src/styles/global.css` — Centralized CSS z-index hierarchy (`--z-canvas` through `--z-cursor`), fixed `.loader-glyph` contrast (`is-on-sand`), added `.divisions-eyebrow` dark pill scrim, and added responsive `.contact-form` styles.
- `src/config/routes.ts` *(new)* — Bidirectional route-to-URL mapping (`/`, `/projects`, `/services`, `/contact`, and `?project=<slug>`).
- `vercel.json` *(new)* — SPA rewrite fallback (`/(.*) -> /index.html`) for direct route loading and page refreshes on Vercel.
- `src/App.tsx` — Added `window.history.pushState` + `popstate` synchronization, modal back-button handling, `hideFooter` when `menuOpen` is true, and `React.lazy` + `Suspense` code-splitting for non-initial views.
- `src/services/contactAdapter.ts` *(new)* — Isolated `submitContactEnquiry` adapter supporting `VITE_CONTACT_ENDPOINT` with an honest `unconfigured` `mailto:` fallback (never fakes success or discards form data).
- `src/views/ContactView.tsx` — Built accessible, responsive enquiry form (Name, Email, Phone, Service Required, Budget, Project Details, Consent checkbox) with validation, loading, sent, unconfigured, and error states.
- `src/engine/WorldScene.ts` — Added viewport-aware portrait 3D camera framing (`getResponsivePreset`), live `handleResize` framing updates without recreating WebGLRenderer, and subtle homepage wheel-dolly (`[-0.85, 0.85]`).
- `src/components/LoaderEntrance.tsx` — Switched `.loader-glyph` contrast at `progress >= 50`.
- `vite.config.ts` — Added `manualChunks` splitting `three` (`vendor-three`) and `gsap`/`lenis` (`vendor-motion`).
- `src/vite-env.d.ts` *(new)* — Added Vite client TypeScript definitions for `import.meta.env`.

---

## 2. Issues Fixed
1. **P0 — Navigation Drawer Layering**: Documented z-index tokens (`--z-footer: 30`, `--z-drawer: 45`, `--z-header: 50`) and hid `.hud-footer` whenever `menuOpen` is true. Verified on desktop (`1440×900`) and mobile (`390×844`) that drawer links, email, and social links are unobstructed and clickable.
2. **P0 — Browser History & Deep Linking**: Implemented `pushState`/`popstate` routing across `/`, `/projects`, `/services`, `/contact`, and `/projects?project=<slug>`. Verified `Home → Projects → Modal → Back (closes modal) → Contact → Back → Back → Forward`, plus direct load/refresh on `/contact` and `/services`.
3. **P1 — Contact Enquiry Form & Adapter**: Built full validated enquiry form with all 8 Aaryavart service options. Confirmed empty-submit validation (`4` accessible field errors) and honest `unconfigured` adapter output with pre-filled `mailto:` handoff when `VITE_CONTACT_ENDPOINT` is unset.
4. **P1 — Responsive 3D Camera Framing**: Added `aspect < 1` portrait camera adjustment on `index` so the kinetic aperture sculpture remains visible alongside the center arch and stairs on `768×1024` and `390×844`/`375×812`.
5. **P2 — Visual Polish**: Fixed `.loader-glyph` contrast over the rising sandstone curtain, added a dark pill scrim behind `.divisions-eyebrow`, and added a gentle, clamped homepage wheel dolly.

---

## 3. Bundle Size Before & After (Phase 6 Performance)

| Metric | Before | After |
|---|---:|---:|
| Main entry JS chunk (`index-*.js`) | `797.53 kB` (`226.68 kB` gzip) | **`184.54 kB`** (`59.70 kB` gzip) |
| `vendor-three` (`three`) | bundled in main | `504.27 kB` (`128.84 kB` gzip) |
| `vendor-motion` (`gsap`, `lenis`) | bundled in main | `94.55 kB` (`34.36 kB` gzip) |
| Lazy route/modal chunks | none | `MenuDrawer` `2.23 kB`, `ProjectModal` `2.48 kB`, `DivisionsView` `3.35 kB`, `ProjectsView` `3.53 kB`, `ProjectArtwork` `3.85 kB`, `ContactView` `6.09 kB` |
| CSS (`index-*.css`) | `18.19 kB` (`4.17 kB` gzip) | `20.46 kB` (`4.63 kB` gzip) |

**Trade-off**: `vendor-three` remains `504.27 kB` minified (`128.84 kB` gzip) because Three.js powers the persistent entrance-background WebGL world; splitting it into its own vendor chunk alongside lazy-loaded views reduces the initial app entry chunk by **76.9%** and enables long-term browser caching across deployments.

---

## 4. Build & Playwright Validation Results
- **Production Build (`npm run build`)**: `tsc` and `vite build` passed with 0 errors (`53 modules transformed`).
- **Playwright E2E Suite** (`errors: []` — 0 console errors, 0 page errors):
  - `drawer_above_footer`: `true`
  - `modal_back_closes_modal`: `true`
  - `history_navigation`: `url_projects: "/projects"`, `url_modal: "/projects?project=immersive-commerce-platform"`, `url_contact: "/contact"`, `back1_is_projects: true`, `back2_is_home: true`, `fwd_is_projects: true`
  - `contact_form`: `direct_load_ok: true`, `validation_error_count: 4`, `unconfigured_adapter_honest: true`, `mailto_handoff_visible: true`
  - `direct_services_reduced_motion`: `true`
  - **All 6 Viewports** (`1440×900`, `1280×800`, `1024×768`, `768×1024`, `390×844`, `375×812`): `overflow: false`
- **Verification Screenshots** (in `scratch/p0_p1_verify/`):
  - `01_drawer_desktop_fixed.png` — Desktop drawer above hidden bottom dock
  - `04_drawer_mobile_fixed.png` — Mobile (`390×844`) drawer with zero bottom-dock overlap
  - `02_contact_form_desktop.png` — Contact enquiry form with honest unconfigured adapter + `mailto:` handoff
  - `03_portrait_768x1024.png`, `03_portrait_390x844.png`, `03_portrait_375x812.png` — Portrait responsive 3D camera framing

---

## 5. Remaining Limitations
1. **Contact Backend**: Set `VITE_CONTACT_ENDPOINT` in `.env` when ready to route form submissions to Formspree or a custom API; until then, submissions hand off to `mailto:projects@aaryavartventures.com`.
2. **Portfolio Media**: All 8 projects in `src/data/projects.ts` remain `[PLACEHOLDER]` entries with procedural SVG motifs until real client imagery and video reels are provided.
