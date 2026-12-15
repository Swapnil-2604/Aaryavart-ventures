# Reference Analysis & Technical Plan — Aaryavart Ventures

## 1. Reference Analysis (`https://unseen.co/`)

### Initial Loading & Entrance Experience
- **Loader Phase**: Full-viewport deep charcoal (`#222222`) screen with a centered animated letterform (`U` cycling/morphing) above the studio wordmark and a 3-line positioning statement.
- **Curtain Reveal**: A warm neutral curtain rises from the bottom as assets initialize, transitioning the background from dark charcoal to a light neutral surface.
- **Entrance Gate**: Displays an animated dual-eye mark (subtle blink & cursor tracking), studio wordmark, tagline, a primary pill button (`Enter ↘`), and a bottom-centered underlined text link (`ENTER WITHOUT AUDIO`). No audio autoplays without explicit user consent.

### Main Homepage Composition & 3D World
- **Single Persistent WebGL Canvas (`#gl`)**: Full-viewport (`100vw × 100vh`) Three.js WebGL scene overlaid with crisp, accessible HTML/CSS HUD elements.
- **Architectural Environment**: Minimalist sunlit courtyard with arched openings, descending steps into rippling reflective water, sculptural rocks, an iridescent/emissive focal sphere on a ledge, and floating atmospheric motes.
- **Post-Processing**: Subtle film grain, soft bloom, and edge chromatic aberration giving a tactile, cinematic camera-lens feel.
- **Camera & Mouse/Drag Interactions**:
  - Subtle mouse-parallax camera drift with smooth exponential damping/inertia.
  - Click-and-drag horizontal/vertical orbit/pan with inertia release.
  - Custom circular ring cursor (`~28px`) with smooth lerp tracking and hover state scaling.
- **Persistent HUD Chrome**:
  - Top-left: Studio wordmark (`<a>` home link).
  - Top-right: Inline section links (`Index`, `Projects`, `Contact` — active item italicized) + circular `••` / `×` menu toggle (`53×53px`).
  - Bottom-left: Circular sound toggle (`53×53px` with animated waveform bars) + pill action button.
  - Bottom-center: Circular world/divisions portal button (`53×53px`).
  - Bottom-right: Copyright (`©2026`).

### Navigation & Multi-Room Camera Transitions
- **Right-Side Drawer Menu**: Slides in from the right (~41% desktop width, full-width on mobile), featuring oversized numbered links (`01`, `02`, `03`, `04`) with editorial serif/sans typography, contact details, and social links.
- **Camera-Driven Route Transitions**: Navigating between `Index`, `Projects`, `Divisions/World`, and `Contact` keeps the WebGL context alive and smoothly interpolates the 3D camera between distinct architectural chambers (e.g., courtyard → gallery chamber → studio lounge).

### Project Showcase & Portfolio
- **Header & Filters**: Centered editorial heading (`Selected Projects`) with a pill filter bar showing category counts (`All`, plus category tabs).
- **2-Column Curved Gallery**: Project cards arranged in a 2-column grid with cylindrical/perspective curvature during scroll, hover scale/glow feedback, title + discipline subtitle + `↘` arrow.
- **Project Detail View**: Full-screen transition into case study view with hero media, client/production metadata, narrative, deliverables, and next-project navigation.

### Typography & Visual Hierarchy
- **Pairing**: Editorial high-contrast serif (italic for expressive display accents like *Creating the*, *Say hello*, *Projects*) paired with a clean geometric sans-serif (`Space Grotesk` / `Inter` / `Syne` fallback for `Neue Montreal`).
- **Aaryavart Brand Adaptation**:
  - **Base**: Deep obsidian `#0B0B0D`, charcoal `#16161A`, warm stone `#F2EFEA` / `#E8E3DC` for light gallery/menu surfaces.
  - **Accent**: Electric Orange `#FF5500` (used with restraint on focal interactive states, active indicators, WebGL energy accents, and cursor highlights).

---

## 2. Technical Implementation Plan

- **Workspace Audit**: `d:\internship data\aaryavart ventures` is a greenfield directory (`Node v24.14.1`, `npm 11.11.0`).
- **Stack**:
  - **React 18 + Vite + TypeScript** for modular SPA architecture and fast builds.
  - **Three.js + `@react-three/fiber` + `@react-three/drei`** (or direct Three.js scene controller mounted in React for deterministic camera/shader control and zero overhead) — we will use **Three.js** directly inside a clean React `WebGLWorld` engine class/hook for maximum FPS, custom GLSL water/iridescent/film-grain shaders, and rock-solid cleanup.
  - **GSAP** for choreographed entrance curtains, drawer transitions, and typography reveals.
  - **Lenis** for smooth inertia scrolling on the Projects, Divisions, and Project Detail views.
  - **Web Audio API** procedural ambient soundscape synthesizer (no external MP3 dependency that could 404; warm generative harmonic pad + subtle UI hover/click micro-sounds, strictly gated behind user consent).

---

## 3. Component Architecture

```
src/
├── config/
│   ├── tokens.ts          # Colors (Electric Orange #FF5500, Deep Black #0B0B0D), typography, breakpoints
│   └── motion.ts          # Centralized GSAP easings, durations, lerp factors
├── data/
│   ├── divisions.ts       # 3 Aaryavart divisions (Digital Marketing, Tech & Web, Films & Production)
│   └── projects.ts        # Client Projects & Original Productions (clearly marked placeholders)
├── engine/
│   ├── AudioEngine.ts     # Web Audio API ambient synth + UI micro-SFX with mute/consent state
│   └── WorldScene.ts      # Persistent Three.js WebGL world (Courtyard, Gallery, Lounge, Divisions) + custom shaders
├── hooks/
│   ├── usePointer.ts      # Normalized mouse/touch tracking + drag inertia
│   ├── useReducedMotion.ts# prefers-reduced-motion media query hook
│   └── useLenisScroll.ts  # Lenis smooth scroll lifecycle
├── components/
│   ├── LoaderEntrance.tsx # Animated Aaryavart monogram loader + curtain + Enter / Enter Without Audio
│   ├── CustomCursor.tsx   # Inertia ring cursor with hover/drag labels
│   ├── HudChrome.tsx      # Top bar, bottom sound toggle, divisions portal, copyright
│   ├── MenuDrawer.tsx     # Numbered editorial slide-out navigation drawer
│   └── ProjectModal.tsx   # Full-screen project detail view & transitions
└── views/
    ├── HomeView.tsx       # Hero editorial typography + interactive 3D courtyard overlay
    ├── DivisionsView.tsx  # Interactive 3-division showcase (Marketing, Tech, Films)
    ├── ProjectsView.tsx   # Client Projects vs Original Productions toggle + category filters + curved 2-col grid
    └── ContactView.tsx    # Editorial contact experience in the 3D studio lounge
```

---

## 4. Asset Requirements
- **Procedural / Code-Driven Assets**:
  - 3D architectural courtyard, fluted columns, water shader with procedural normal ripples, iridescent sphere shader, floating dust/motes, and studio lounge geometry generated in Three.js.
  - Generative Web Audio API ambient soundscape.
  - Custom SVG Aaryavart monogram, animated eye/aperture mark, and division icons.
- **Project Visuals**:
  - High-contrast procedural/canvas-rendered or curated photographic/cinematic placeholders clearly tagged `[PLACEHOLDER]` in `src/data/projects.ts` so real client/production media can be dropped in cleanly.

---

## 5. Identified Limitations
1. **Proprietary 3D Assets & Audio**: `unseen.co` uses proprietary baked `.glb` models, custom studio photography, and hosted audio tracks that cannot be copied. We recreate the architectural spatial feel, water reflections, and ambient audio procedurally in Three.js and Web Audio API.
2. **Mobile & Reduced-Motion Fallbacks**: Heavy WebGL post-processing and drag-orbiting are simplified on mobile touchscreens (touch-swipe + lighter pixel ratio `dpr <= 1.5`) and paused/flattened when `prefers-reduced-motion: reduce` is active.
3. **Placeholder Portfolio Content**: Per guidelines, no client names, testimonials, or metrics are fabricated; placeholder entries are explicitly labeled for replacement.
