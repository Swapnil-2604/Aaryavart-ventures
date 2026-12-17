# Phase 14B — Visual Acceptance Remediation Report

**Date:** 2026-12-17
**Branch:** `preview/phase12-brand-project-redesign`
**Scope:** Implementation and verification of all 5 findings from `docs/PHASE14A_VISUAL_ACCEPTANCE_REPORT.md` without redesigning the website.

---

## 1. Fixes Implemented

### 1.1 Portrait Film Poster Correction (P1)
- **Files:** `src/data/projects.ts`, `src/components/ProjectArtwork.tsx`, `src/styles/global.css`
- **Change:** Added optional `coverFit?: 'cover' | 'contain'` to `ProjectItem` in `src/data/projects.ts` and set `coverFit: 'contain'` on the three portrait film posters (`film-muskan` / `/assets/work/film-muskan.jpg`, `film-rarest` / `/assets/work/film-rarest.jpg`, `film-butter-box` / `/assets/work/film-triyam.jpg`). Updated `ProjectArtwork.tsx` to apply `.is-contain` (`object-fit: contain; padding: 12px;`) when `coverFit === 'contain'`.
- **Verification:** `मुस्कान — Muskan`, `Rarest of Rare`, and `Butter Box` all render with `is-contain` (`object-fit: contain`) in both project cards and the cinematic `ProjectModal` hero visual, preserving full poster titles and billing blocks without vertical cropping. Landscape projects remain `object-fit: cover`.

### 1.2 Studio Image Mapping (P1)
- **File:** `src/data/studio.ts`
- **Change:** Visually inspected all studio photographs and corrected `STUDIO_CONTENT.facilities`:
  - `01 Recording Room` → `/assets/studio/studio-editing.jpg` (condenser microphone, pop filter, headphones in treated acoustic booth; `996px`)
  - `02 Editing Room` → `/assets/studio/studio-podcast.jpg` (dual-monitor video editing and colour-grading suite; `901px`)
  - `03 Croma Room` → `/assets/studio/studio-croma.jpg` (lit green-screen croma floor; `1060px`)
  - `04 Podcast Setup` → `/assets/podcast/podcast-session.jpg` (multi-camera podcast floor with POS mugs and studio lighting; `1600px`)

### 1.3 About Image Correction (P1)
- **File:** `src/views/AboutView.tsx`
- **Change:** Replaced `ABOUT_CONTENT.images.gear` (`/assets/about/about-gear.jpg`, which contained baked-in Mission/Vision text) with `ABOUT_CONTENT.images.clapper` (`/assets/about/clapper.jpg`, `1200px` wide) and updated its `alt` attribute to `"Film clapperboard on set at Aaryavart Ventures"`.

### 1.4 Mobile Bottom Dock Visibility (P2)
- **File:** `src/App.tsx`
- **Change:** Updated `idToRoute` mapping for `'section-about'` from `'index'` to `'divisions'` so `hideFooter={activeSection !== 'index' || Boolean(selectedProject) || menuOpen}` hides `.hud-footer` when `#section-about` is active on mobile while keeping it visible on Home (`#section-index`).

### 1.5 Services Expanded Header Clearance (P2)
- **Files:** `src/views/DivisionsView.tsx`, `src/styles/global.css`
- **Change:** Applied `.is-expanded` to `#section-divisions` when `showAllVerticals` is open (`justify-content: flex-start; padding-top: 148px;` on desktop, `padding-top: 96px;` on mobile) so `.divisions-detail` stays anchored cleanly below `.hud-header` rather than expanding upward into the fixed header.

---

## 2. Build & QA Results

| Check | Result | Notes |
| --- | --- | --- |
| `npx tsc --noEmit` | **PASS** | 0 TypeScript errors |
| `npm run build` | **PASS** | Clean Vite production build (`1.92s`) |
| `320×700` responsive | **PASS** | `overflow: false`, `broken_images: []`, `page_errors: []` |
| `375×812` responsive | **PASS** | `overflow: false`, `broken_images: []`, `page_errors: []` |
| `390×844` responsive | **PASS** | `overflow: false`, `broken_images: []`, `page_errors: []` |
| `768×1024` responsive | **PASS** | `overflow: false`, `broken_images: []`, `page_errors: []` |
| `1024×768` responsive | **PASS** | `overflow: false`, `broken_images: []`, `page_errors: []` |
| `1440×900` responsive | **PASS** | `overflow: false`, `broken_images: []`, `page_errors: []` |
| `prefers-reduced-motion: reduce` | **PASS** | Matched cleanly |
| Mobile bottom dock (Home vs About) | **PASS** | Home `hidden: false, opacity: 1`; About `hidden: true, opacity: 0` |
| Portrait posters (`Muskan`, `Rarest of Rare`, `Butter Box`) | **PASS** | All 3 cards & modals render `object-fit: contain` without cropping |
| Studio 4-room mappings | **PASS** | All 4 rooms match visual content and load (`naturalWidth` 901–1600) |
| About image (`/assets/about/clapper.jpg`) | **PASS** | Loaded cleanly (`naturalWidth: 1200`), no duplicate baked-in text |

> Note: A single `404 (Not Found)` console message appears in local `vite preview` because `/_vercel/speed-insights/script.js` is only served on Vercel deployments.

---

## 3. Screenshots Captured

All verification screenshots were captured and inspected under `scratch/phase14b_shots/`:
- `about_desktop.png`
- `services_expanded_desktop.png`
- `studio_desktop.png`
- `modal_muskan_desktop.png`
- `modal_rarest_desktop.png`
- `modal_butter-box_desktop.png`
- `modal_muskan_mobile.png`
- `mobile_home_dock.png`
- `mobile_about_no_dock.png`

---

## 4. Modified Files

- `src/data/projects.ts`
- `src/components/ProjectArtwork.tsx`
- `src/data/studio.ts`
- `src/views/AboutView.tsx`
- `src/App.tsx`
- `src/views/DivisionsView.tsx`
- `src/styles/global.css`
- `docs/PHASE14B_REMEDIATION_REPORT.md`
