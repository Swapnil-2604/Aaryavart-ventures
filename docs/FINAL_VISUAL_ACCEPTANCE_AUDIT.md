# Aaryavart Ventures — Final Visual & Interaction Acceptance Audit

**Audit Date**: 2026-12-15  
**Target**: `D:\internship data\aaryavart ventures` (production preview build served on `http://127.0.0.1:4175`)  
**Benchmark**: Unseen Studio (`https://unseen.co/`) for craft, spatial continuity, and interaction quality  
**Evidence Captured**:
- Continuous desktop screen recording (`1280×800`, WebM) in `scratch/final_audit/videos/`
- Full state & 6-viewport screenshot suite (`1440×900`, `1280×800`, `1024×768`, `768×1024`, `390×844`, `375×812`) in `scratch/final_audit/`
- Automated interaction telemetry in `scratch/final_audit/audit_report.json`

---

## Overall Score: **7.1 / 10**

The refined build establishes a genuine persistent Three.js architectural world, clean entrance gating, an original Aaryavart aperture identity, zero console/runtime errors, and zero horizontal overflow across all 6 viewports. However, **two P0 defects** (bottom dock overlapping the open navigation drawer on mobile/desktop, and broken browser Back/Forward history navigation) plus **portrait mobile 3D framing**, **low-contrast loader/division text**, **missing contact inquiry form**, and **placeholder portfolio media** prevent it from reaching full production sign-off.

---

## Category-by-Category Evaluation

| # | Category | Score | Assessment |
|---|---|---:|---|
| 1 | **Composition & Visual Hierarchy** | **7.5 / 10** | Desktop hero framing (`03_home_hero.png`) cleanly separates the headline from the off-center aperture sculpture. On portrait mobile (`vp_390x844.png`, `vp_768x1024.png`), the right plinth sculpture is cropped out of view, leaving only the center arch and stairs. |
| 2 | **Typography & Readability** | **7.5 / 10** | Editorial serif italic (`Cormorant Garamond`) + geometric sans (`Space Grotesk`) pairing reads sharply on Home, Projects (`07_projects_all.png`), and Modal (`10_project_modal.png`). Defects: `.loader-glyph` (`AV 100%`) fades to low-contrast pale beige at 100% curtain (`01_loading.png`), and `.divisions-eyebrow` sits without a backdrop over light sandstone (`06_divisions.png`). |
| 3 | **3D Environment Quality** | **7.0 / 10** | SkyDome horizon gradient, beveled portal cornice, mineral bump-mapped sandstone, and basalt floor eliminate the earlier abrupt dark void and glossy plastic floor. Still reads as clean architectural primitives rather than rich studio-grade geometry. |
| 4 | **Lighting, Shadows & Materials** | **7.5 / 10** | Controlled tungsten key light, contact AO around stairs/plinth, and restrained terracotta rim light avoid white clipping (`03_home_hero.png`). Shadow edges on the stairs show slight shadow-map aliasing at `1024×1024`. |
| 5 | **Camera Movement & Spatial Transitions** | **7.5 / 10** | GSAP `power3.inOut` spatial camera arcs between `Index`, `Services`, `Projects`, and `Contact` feel cohesive and grounded (`y >= 0.85`). Mouse wheel on `Index` (`04_home_scroll.png`) produces no camera dolly or scroll response. |
| 6 | **Animation Smoothness & Timing** | **7.5 / 10** | Frame-rate-independent exponential damping (`1 - exp(-lambda * dt)`) keeps pointer parallax and drag smooth. On mobile (`vp_390x844.png`), staggered `HomeView` entrance (`0.85s + stagger`) leaves the CTA partially faded at `1.0s` post-tap. |
| 7 | **Interaction Feedback** | **8.0 / 10** | Dragging dismisses `DRAG TO ORBIT` (`drag_dismissed_hint: true`), custom cursor switches contextually (`VIEW`, `DRAG`), and `AnalyserNode` equalizer bars respond to real audio state (`matrix(1, 0, 0, 0.25, 0, 0)` when muted). |
| 8 | **Navigation Usability** | **5.0 / 10** | **Major defects**: (1) Opening `MenuDrawer` leaves `.hud-footer` (`z-index: 40`) rendered *above* `.menu-drawer` (`z-index: 35`), colliding with drawer contact/social links (`12_nav_drawer.png`, `vp_390x844_nav.png`). (2) `App.tsx` lacks `history.pushState` / `popstate`, so `page.go_back()` exits the site to `about:blank`. |
| 9 | **Portfolio Presentation** | **7.0 / 10** | Dynamic collection/discipline counts (`All 8` → `Client 5` → `Original 3`), hidden bottom dock on `Projects` (`07_projects_all.png`), and bespoke SVG motifs work cleanly. All 8 items remain `[PLACEHOLDER]` slots without real imagery or video reels. |
| 10 | **Mobile Experience** | **6.5 / 10** | Zero horizontal overflow across `768×1024`, `390×844`, and `375×812`. However, the mobile menu drawer footer collides with the bottom dock (`vp_390x844_nav.png`), and the 3D courtyard camera FOV/position crops out the sculptural focal object on narrow screens. |
| 11 | **Brand Identity & Originality** | **8.0 / 10** | The 6-blade cinema aperture + monolith emblem (`02_entrance.png`), obsidian/sandstone/terracotta/electric-orange palette, and brushed-bronze 3D aperture sculpture establish a distinct Aaryavart identity independent of Unseen Studio's twin eyes. |
| 12 | **Overall Creative-Agency Impression** | **7.0 / 10** | Communicates technical capability, motion craft, and Aaryavart's 3-division positioning clearly, but the navigation drawer z-index collision, lack of URL history routing, and placeholder-only portfolio prevent an 8.5+ studio-grade score. |

---

## Critical Defects (Must Fix)

1. **Bottom Dock Overlaps Open Navigation Drawer (Desktop & Mobile)**  
   - **Evidence**: `12_nav_drawer.png`, `vp_390x844_nav.png`  
   - **Observed**: `.hud-footer` overlaps `hello@aaryavartventures.com`, `Digital · Technology · Films`, and `YOUTUBE` at the bottom of the open drawer.  
   - **Responsible**: `src/App.tsx` (`hideFooter={route === 'projects' || Boolean(selectedProject)}` omits `menuOpen`) and `src/styles/global.css` (`.menu-drawer { z-index: 35; }` vs `.hud-footer { z-index: 40; }`).

2. **Browser Back / Forward Navigation Exits the Application**  
   - **Evidence**: `audit_report.json` (`url_after_projects: "http://127.0.0.1:4175/"`, `after_go_back_url: "about:blank"`, `after_go_back_still_on_contact: false`)  
   - **Observed**: Navigating between `Index`, `Services`, `Projects`, and `Contact` does not update the URL or browser history stack; clicking Browser Back leaves the app.  
   - **Responsible**: `src/App.tsx` (`handleNavigate` only calls `setRoute(next)` without `window.history.pushState` / `popstate` listener).

---

## Minor Defects

1. **Low-Contrast Loader Text at 100% Curtain**  
   - **Evidence**: `01_loading.png`  
   - **Observed**: `AV 100%` becomes faint off-white against the `#EADCD5` sandstone curtain right before the emblem appears.  
   - **Responsible**: `src/styles/global.css` (`.loader-glyph` uses `mix-blend-mode: difference; color: var(--ink-light);` without isolated blending).

2. **Mobile & Tablet Portrait 3D Framing Crops Focal Sculpture**  
   - **Evidence**: `vp_768x1024.png`, `vp_390x844.png`, `vp_375x812.png`  
   - **Observed**: The off-center kinetic aperture sphere at `x = 3.35` is outside the portrait frustum, leaving a sparser 3D composition on mobile/tablet.  
   - **Responsible**: `src/config/motion.ts` (`CAMERA_PRESETS.index`) and `src/engine/WorldScene.ts` (no responsive FOV/target adjustment for aspect ratio `< 1`).

3. **Divisions Eyebrow Contrast Over Sandstone Wall**  
   - **Evidence**: `06_divisions.png`  
   - **Observed**: `THREE INTEGRATED DIVISIONS` in `#FF5500` sits directly over the warm sandstone arch without a dark pill/scrim.  
   - **Responsible**: `src/views/DivisionsView.tsx` and `src/styles/global.css` (`.divisions-eyebrow`).

4. **Contact View Lacks an Interactive Inquiry Form**  
   - **Evidence**: `11_contact.png`, `audit_report.json` (`contact_has_form: false`)  
   - **Observed**: Only category tabs and `mailto:` links are present; visitors cannot submit a brief directly on-page.  
   - **Responsible**: `src/views/ContactView.tsx`.

5. **Homepage Wheel Scroll Has No Spatial Response**  
   - **Evidence**: `04_home_scroll.png`, `audit_report.json` (`home_scroll_changes_view: false`)  
   - **Observed**: Wheel scrolling on `Index` does not gently dolly the camera or transition to `Projects`/`Services`.  
   - **Responsible**: `src/engine/WorldScene.ts` / `src/views/HomeView.tsx`.

6. **All Portfolio Entries Remain Placeholders**  
   - **Evidence**: `07_projects_all.png`, `08_projects_client.png`, `09_projects_original.png`, `10_project_modal.png`  
   - **Observed**: All 8 projects are `[PLACEHOLDER]` items with procedural SVG motifs (`mediaUrl` and `videoPreviewUrl` are unset).  
   - **Responsible**: `src/data/projects.ts`.

---

## Prioritized Correction Plan

### P0 — Critical (Fix Immediately)
1. **Hide Footer When Menu Drawer Is Open & Fix Z-Index**: In `src/App.tsx`, pass `hideFooter={route === 'projects' || Boolean(selectedProject) || menuOpen}` to `HudChrome`, and raise `.menu-drawer` above `.hud-footer` (or keep `.hud-header` above `.menu-drawer` while hiding `.hud-footer`).
2. **Implement History / URL Routing**: In `src/App.tsx`, sync `route` and `selectedProject` with `window.history.pushState` (`/`, `/services`, `/projects`, `/contact`) and a `popstate` listener so Browser Back/Forward and deep links work reliably.

### P1 — High Priority (Visual & Functional Polish)
3. **Fix Loader Glyph Contrast**: Replace `mix-blend-mode: difference` on `.loader-glyph` (`src/styles/global.css`) with an explicit high-contrast color transition tied to `progress > 50`.
4. **Responsive Portrait 3D Framing**: In `src/engine/WorldScene.ts`, widen FOV slightly and pan `routeBaseTarget.x` slightly right when `aspect < 1` so the kinetic aperture sculpture remains visible on tablet/mobile portrait viewports.
5. **Contact Inquiry Form**: Add a clean, minimal inquiry form (Name, Email, Division, Brief) with client-side validation and confirmation state in `src/views/ContactView.tsx`.
6. **Divisions Eyebrow Scrim**: Add subtle dark backdrop or text-shadow to `.divisions-eyebrow` in `src/styles/global.css`.

### P2 — Medium Priority (Craft & Content)
7. **Homepage Wheel-to-Dolly Subtlety**: Map wheel delta on `Index` to a subtle, clamped camera Z-dolly (`[-0.8, 0.8]`) in `WorldScene.ts`.
8. **Replace `[PLACEHOLDER]` Portfolio Media**: Populate `mediaUrl` and `videoPreviewUrl` in `src/data/projects.ts` as real Aaryavart client imagery and film reels become available.
