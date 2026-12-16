# Phase 11B — Original Brand Content Integration Plan

**Status:** PLAN ONLY — Awaiting user approval before implementation  
**Policy:** No source code modified, no backend/security changes, no deployments or pushes, and no fabricated client logos, equipment claims, or portfolio outcomes.

---

## 1. Existing Architecture & Recommended Integration Points

The current single-page flow in [`src/App.tsx`](file:///d:/internship%20data/aaryavart%20ventures/src/App.tsx) renders:
1. `HomeView` (`#section-index`) — 3D architectural WebGL hero
2. `AboutView` (`#section-about`) — Solid obsidian editorial introduction
3. `DivisionsView` (`#section-divisions`) — Warm sandstone 3-division interactive showcase
4. `ProjectsView` (`#section-projects`) — Light editorial portfolio (`All Work`, `Client Projects`, `Original Productions`)
5. `ContactView` (`#section-contact`) — Dark cinematic enquiry panel
6. `SiteFooter` (`#section-footer`) — Minimal black footer

**Recommended Visual Rhythm with Phase 11B:**
`Hero (3D)` → `About (Obsidian)` → `Services (Sandstone)` → **`Production Capabilities (Deep Charcoal / Editorial Stills)`** → `Selected Projects (Alabaster)` → *`Brands & Collaborations (Gated — hidden until real logos exist)`* → `Contact (Dark Cinematic)` → `Footer (Black)`

---

## 2. Section-by-Section Content Mapping

### A. About (`src/views/AboutView.tsx`)
- **Current Heading:** `"An independent studio where strategy, code & cinema converge."`
- **Proposed Heading:** `"An independent creative studio. From the first idea to the final frame."` (retaining the serif italic + sans editorial contrast).
- **Supporting Copy & Pillars:** Keep the asymmetric 2-column layout and 3 pillars (`Brand & Growth Systems`, `Interactive Web & Automation`, `Cinema & Original Production`), explicitly framing Aaryavart Ventures as an integrated production house and creative-technology studio without unsupported claims.

### B. Services (`src/data/divisions.ts`, `src/views/DivisionsView.tsx`)
Retain the existing 3 divisions (`01 Digital Marketing`, `02 Technology & Web Development`, `03 Films & Creative Production`) and map the original **6 growth verticals** cleanly as capabilities:

| Original Vertical | Target Division | Mapped Capabilities |
| :--- | :--- | :--- |
| **Films** | `03 Films & Creative Production` | Commercial Filmmaking, Corporate Films, Advertisement Films, Cinematography |
| **Events** | `03 Films & Creative Production` | Wedding & Event Films, Event Production & Coverage |
| **Social Media** | `01 Digital Marketing` | Social Media Management, Content Strategy, Creative Campaigns |
| **AI** | `03 Films & Creative Production` & `02 Technology & Web Development` | AI Filmmaking, Business Automation |
| **Webinars** | `03 Films & Creative Production` | Webinar & Live Production |
| **Podcasts** | `03 Films & Creative Production` | Podcast & Video Production |

### C. New Production Capabilities Section (`src/views/ProductionView.tsx` + `src/data/production.ts`)
- **Placement:** Between `DivisionsView` (`#section-divisions`) and `ProjectsView` (`#section-projects`).
- **Heading:** `"From concept to final frame."`
- **Structure:** Restrained editorial grid (avoiding excessive cards or purple gradients) highlighting the 6 production verticals (`Films`, `Events`, `Social Media`, `AI`, `Webinars`, `Podcasts`) plus product/campaign shoots.
- **Guardrail:** Render **only** verified, approved behind-the-scenes/production photographs; do **not** invent studio square footage, stage names, or unverified in-house camera/lighting gear. If photos are not yet supplied, render clean, explicitly labeled `[PRODUCTION STILL PENDING]` editorial frames or keep the section feature-flagged until assets arrive.
- **Navigation Impact:** Add `#section-production` to `App.tsx` section observer; keep top header nav (`Index`, `Projects`, `Services`, `Contact`) uncluttered.

### D. Selected Projects (`src/data/projects.ts`, `src/views/ProjectsView.tsx`)
- **Current Filter Pills:** `All`, `Marketing`, `Technology`, `Films`, `AI & Experiment`.
- **Proposed Categorisation:** Expand `ProjectDiscipline` (or add a secondary `category` tag) so portfolio items map cleanly to **`Films`**, **`Campaigns`**, **`Product Shoots`**, **`Branding`**, and **`Technology`** (while keeping `All Work`, `Client Projects`, `Original Productions`, dynamic counts, `ProjectModal`, and `/projects?project=<slug>` URLs working).
- **Guardrail:** Keep all 8 existing `[PLACEHOLDER]` entries unchanged until real client/original case studies and media are provided.

### E. Brands & Collaborations (`src/data/collaborations.ts` — Deferred / Feature-Flagged)
- **Recommendation:** Implement a minimalist monochrome logo strip component that renders **only when** `COLLABORATIONS.length > 0` (empty by default).
- **Guardrail:** Do not display fabricated or placeholder brand logos. Activate only after receiving approved SVG/PNG logos and client permissions.

### F. Contact (`src/views/ContactView.tsx`)
- **Current Heading / Subheading:** `"Say hello"` / `"WE LOOK FORWARD TO CREATING WITH YOU"`
- **Proposed Copy:** Strengthen closing headline to `"Have an idea worth making?"` with supporting line `"Tell us what you want to make."`
- **Backend & Form:** Keep all form fields, validation, honeypot, `contactAdapter.ts`, and `api/contact.ts` completely unchanged.

---

## 3. Required Assets Before Full Visual Rollout

1. **Production Capabilities Stills (6–8 landscape/4:3 images, WebP/JPG, ≥1200px wide):**
   - Behind-the-scenes filmmaking / commercial shoot
   - Product / campaign photography shoot
   - Event coverage
   - Podcast / webinar recording setup
   - Social media / AI production workflow visual
2. **Client Logos (Optional, for Brands & Collaborations):**
   - Monochrome SVG or transparent PNG logos + written display permission.
3. **Portfolio Replacement Media (Separate from Phase 11B):**
   - Real cover images/videos for the 8 `[PLACEHOLDER]` entries when ready.

---

## 4. Implementation Impact & Effort Estimate

| File / Area | Change Type | Risk | Notes |
| :--- | :--- | :--- | :--- |
| `src/views/AboutView.tsx` | Copy refinement | Low | No layout or animation changes |
| `src/data/divisions.ts` | Capability additions | Low | Preserves `id`, `filterKey`, `defaultContactService` |
| `src/views/ProductionView.tsx` & `src/data/production.ts` | New section | Medium | Requires responsive QA (`320px`–`1440px`) and ScrollTrigger cleanup |
| `src/data/projects.ts` & `src/views/ProjectsView.tsx` | Filter taxonomy update | Low–Medium | Verify dynamic filter counts and `DivisionsView` `filterKey` mapping |
| `src/views/ContactView.tsx` | Heading/CTA copy update | Low | Zero form or `api/contact.ts` changes |
| `src/styles/global.css` | Styles for `#section-production` | Medium | Must preserve obsidian/sandstone/terracotta/alabaster rhythm |

---

## 5. Recommendation

1. **Approve Phase 11B-1 (Copy & Taxonomy — Zero New Assets Needed):** Update `AboutView` heading, `divisions.ts` 6-vertical mapping, `ProjectsView` discipline labels, and `ContactView` closing CTA (`"Have an idea worth making?"` / `"Tell us what you want to make."`).
2. **Approve Phase 11B-2 (Production Capabilities Section):** Build `ProductionView` (`"From concept to final frame."`) once you confirm whether to use temporary labeled still frames or supply the first batch of production photographs.
3. **Defer Brands & Collaborations:** Keep `COLLABORATIONS` empty/hidden until real approved client logos are provided.
