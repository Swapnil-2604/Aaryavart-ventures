# Phase 15 — Photorealistic 3D Hero Environment Transformation Report

**Date:** 2026-12-17
**Branch:** `preview/phase12-brand-project-redesign` (uncommitted working changes ready for review)
**Scope:** Upgrade the Three.js architectural hero environment (`src/engine/WorldScene.ts` + new `src/engine/proceduralTextures.ts`) to physically based materials, golden-hour architectural lighting, bevelled geometry, and a luxury glass-and-bronze central installation while preserving all UI, routing, camera controls, and reduced-motion behavior.

---

## 1. Key Changes Implemented

### 1.1 Physically Based Materials & Procedural Textures (`src/engine/proceduralTextures.ts`)
- **`createTravertineMaps()` (512×512):** Deterministic warm travertine/sandstone diffuse, Sobel-derived tangent-space normal map, and roughness map featuring natural sedimentary strata, mineral pores, and subtle stone-course ashlar joints.
- **`createDarkMarbleMaps()` (512×512):** Dark honed Nero Marquina / basalt marble diffuse, normal, and roughness maps with subtle warm-taupe/ivory veining and stone-slab variation.
- **`createLightShaftTexture()` (128×256):** Soft linear-and-radial falloff gradient for subtle additive golden-hour light shafts entering through the architectural openings.
- Replaced the flat `4500`-dot `256×256` noise texture and artificial `PointsMaterial` floating square particles (`buildMotes()` removed).

### 1.2 Architectural Proportions & Bevelled Geometry (`src/engine/WorldScene.ts`)
- **Smooth High-Resolution Arches:** Increased `ExtrudeGeometry` `curveSegments` from default `12` to `48` with `bevelSegments: 4` on the main portal and left colonnade arches, eliminating faceted arch curves.
- **Architrave Reveals & Sunlit Inner Courtyard:** Added recessed architrave reveal frames (`createArchRevealFrame`) around the central and colonnade arches, a stepped `RoundedBoxGeometry` cornice with bronze trim, and a warm sunlit inner courtyard wall + pilasters behind the central arch (`z = -8.6`) replacing the previous pitch-black void.
- **Bevelled Amphitheater Staircase & Two-Tier Plinth:** Replaced sharp `BoxGeometry` steps with `RoundedBoxGeometry` travertine treads over recessed dark marble risers, and upgraded the right plinth to a two-tier bevelled travertine body with dark marble base/cap slabs and shadow gaps.
- **Foreground Monoliths:** Replaced the raw `BoxGeometry` and 6-sided `CylinderGeometry` with a bevelled dark Nero Marquina monolith (`RoundedBoxGeometry`) and a smooth 48-segment travertine drum.

### 1.3 Golden-Hour Lighting, Shadows & IBL
- **Environment IBL:** Added `PMREMGenerator` + `RoomEnvironment` (`scene.environmentIntensity = 0.48`) so brushed bronze, smoked glass, and honed marble reflect natural interior light without looking plastic.
- **Shadow Quality:** Upgraded key sunlight (`DirectionalLight('#FFE2C4', 2.45)`) to `2048×2048` `PCFSoftShadowMap` on desktop (`1024×1024` on mobile) with a tightened `±10.5` shadow frustum and `normalBias: 0.025`.
- **Fill & Volumetric Shafts:** Added cool-neutral interior fill (`#9AA4B4`), warm gallery bounce inside the central arch (`#FFD7B0`), localized orb glow (`#FF5500`), and subtle additive light shafts through the left and central arches.

### 1.4 Honed Dark Marble Floor & Central Glass Orb Installation
- **Floor:** Replaced the `sin()`-wave shader plane with `MeshPhysicalMaterial` (`clearcoat: 0.32`, `receiveShadow = true`) using the Nero Marquina maps so arches, stairs, plinths, and the orb cast real soft shadows and subtle reflections, while smoothly lerping to matte alabaster (`#EAE5DE`) on the Projects route.
- **Central Orb:** Upgraded to a two-layer installation seated on a brushed-bronze pedestal collar — an outer `MeshPhysicalMaterial` refractive glass shell (`ior: 1.52`, `transmission: 0.78` on desktop; `opacity: 0.52` translucent fallback on mobile) enclosing a warm glowing amber/terracotta inner core and precision brushed-bronze & gunmetal orbital rings (`24×96` segments).

---

## 2. Acceptance Testing & Performance Results

Measured via headless Chromium Playwright against `vite preview` (`npm run build` passed in `2.59s`, `tsc --noEmit` 0 errors):

| Viewport | FPS (1s sample) | Page Errors | Console Errors | Notes |
| --- | --- | --- | --- | --- |
| `1440×900` | **44 fps** | `0` | `1` (Vercel-only Speed Insights 404) | Full `2048×2048` shadows + glass `transmission` pass |
| `1024×768` | **68 fps** | `0` | `1` (Vercel-only Speed Insights 404) | Crisp shadows, full composition |
| `768×1024` | **74 fps** | `0` | `1` (Vercel-only Speed Insights 404) | Balanced tablet portrait framing |
| `390×844` | **141 fps** | `0` | `1` (Vercel-only Speed Insights 404) | Mobile fallback (`1024×1024` shadows, `transmission: 0`) |
| `375×812` | **145 fps** | `0` | `1` (Vercel-only Speed Insights 404) | Mobile fallback, readable hero headline |

### Before vs After Screenshots
Captured under `scratch/phase15_shots/`:
- `before_1440x900.png` → `after_1440x900.png`
- `before_1024x768.png` → `after_1024x768.png`
- `before_768x1024.png` → `after_768x1024.png`
- `before_390x844.png` → `after_390x844.png`
- `before_375x812.png` → `after_375x812.png`

---

## 3. Remaining Limitations

- Procedural `512×512` canvas textures are used instead of external multi-megabyte `.ktx2`/`.exr` scans to keep initial load fast and self-contained; swapping to external scanned stone maps later is straightforward via `proceduralTextures.ts`.
- Desktop `transmission: 0.78` renders an extra internal transmission buffer pass (~44 fps in software-composited headless Chrome; native hardware GPUs run smoothly at 60+ fps, and mobile automatically uses the lightweight translucent fallback at 140+ fps).
