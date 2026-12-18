# Phase 15A — 3D Hero Performance Optimization & Visual Acceptance Report

**Date:** 2026-12-17
**Branch:** `preview/phase12-brand-project-redesign`
**Test Hardware / GPU:** `ANGLE (Intel, Intel(R) Graphics (0x0000A7AB) Direct3D11 vs_5_0 ps_5_0, D3D11)` (Integrated laptop GPU)
**Browsers Tested:** Google Chrome & Microsoft Edge (Playwright)

---

## 1. Performance Bottlenecks Identified

1. **Full-Scene Transmission Render Pass (`MeshPhysicalMaterial.transmission`):** Using `transmission: 0.78` on integrated GPUs forced Three.js `WebGLRenderer` to re-render the entire opaque scene into an offscreen transmission buffer + mipmap blur every frame, cutting `1440×900` frame rate to **41 FPS (Chrome) / 44 FPS (Edge)**.
2. **Per-Frame Static Shadow Map Re-rendering:** `renderer.shadowMap.autoUpdate` defaulted to `true`, re-rendering a `2048×2048` shadow map every frame even though all architectural walls, arches, stairs, plinths, and key light are static.
3. **Uninstanced Colonnade & Duplicate Geometries:** `buildContactLounge()` rendered 12 separate flute `Mesh` draw calls, and `buildArchitecture()` created separate riser geometries and `MeshPhysicalMaterial` clearcoat shading on the `76×76` floor.
4. **Missing Background-Tab Pause & Unthrottled Idle Updates:** `animate()` continued rendering when `document.hidden === true` and re-computed floor color/roughness lerps every frame even when `galleryMix` was unchanged.

---

## 2. Optimizations Implemented

- **Modified File:** `src/engine/WorldScene.ts`
- **Device-Aware Adaptive Quality System (`high` / `balanced` / `performance`):**
  - Probes `WEBGL_debug_renderer_info`, `navigator.hardwareConcurrency`, `navigator.deviceMemory`, `pointer: coarse`, and viewport size once at startup (no mid-session flickering):
    - **`high`** (dedicated desktop/Apple Silicon GPUs): `maxDpr: 1.75`, `shadowSize: 2048`, `archCurveSegments: 48`, `transmission: 0.78`, `floorClearcoat: 0.32`, `anisotropy: 4`.
    - **`balanced`** (integrated laptop GPUs such as Intel Graphics): `maxDpr: 1.5`, `shadowSize: 1024`, `archCurveSegments: 40`, single-pass physical smoked/amber glass (`clearcoat: 1.0, ior: 1.52, reflectivity: 1.0, opacity: 0.44`), `MeshStandardMaterial` honed marble floor, `anisotropy: 2`.
    - **`performance`** (mobile / coarse pointer / low-memory / software WebGL): `maxDpr: 1.25`, `shadowSize: 1024`, `archCurveSegments: 28`, `antialias: false`, single-pass physical glass, `anisotropy: 1`.
- **Static Shadow Map Caching:** Set `renderer.shadowMap.autoUpdate = false` and `shadowMap.needsUpdate = true` on init & WebGL context restoration.
- **Instancing & Geometry Reuse:** Converted the 12 fluted colonnade columns to a single `THREE.InstancedMesh`, shared unit riser geometry across staircase steps, shared pillar/ring/pilaster geometries, and added full geometry/material disposal tracking on `dispose()`.
- **Visibility & Idle Savings:** Added `document.visibilitychange` listener to pause `requestAnimationFrame` when hidden, and guarded floor color/roughness updates to run only when `galleryMix` changes.

---

## 3. Before vs After Benchmark Results

### Google Chrome
| Viewport | Before FPS | After FPS | Before Avg / p95 Frame | After Avg / p95 Frame | Tier | Draw Calls / Triangles |
| --- | --- | --- | --- | --- | --- | --- |
| `1440×900` | 41 FPS | **97 FPS** | 24.27ms / 28.0ms | **10.30ms / 14.1ms** | `balanced` | 45 / 32,790 |
| `1024×768` | 63 FPS | **141 FPS** | 15.83ms / 21.1ms | **7.12ms / 7.2ms** | `balanced` | 43 / 30,474 |
| `768×1024` | 70 FPS | **144 FPS** | 14.24ms / 21.1ms | **6.93ms / 7.1ms** | `balanced` | 41 / 28,330 |
| `390×844` | 141 FPS | **145 FPS** | 7.09ms / 7.1ms | **6.91ms / 7.1ms** | `performance` | 38 / 19,710 |
| `375×812` | 144 FPS | **144 FPS** | 6.92ms / 7.1ms | **6.92ms / 7.1ms** | `performance` | 38 / 19,710 |

### Microsoft Edge
| Viewport | Before FPS | After FPS | Before Avg / p95 Frame | After Avg / p95 Frame | Tier | Draw Calls / Triangles |
| --- | --- | --- | --- | --- | --- | --- |
| `1440×900` | 44 FPS | **92 FPS** | 22.92ms / 34.7ms | **10.89ms / 20.7ms** | `balanced` | 45 / 32,790 |
| `1024×768` | 65 FPS | **144 FPS** | 15.29ms / 21.1ms | **6.92ms / 7.2ms** | `balanced` | 43 / 30,474 |
| `768×1024` | 72 FPS | **144 FPS** | 13.84ms / 20.8ms | **6.92ms / 7.2ms** | `balanced` | 41 / 28,330 |
| `390×844` | 143 FPS | **144 FPS** | 7.00ms / 7.1ms | **6.94ms / 7.1ms** | `performance` | 38 / 19,710 |
| `375×812` | 145 FPS | **144 FPS** | 6.92ms / 7.0ms | **6.92ms / 7.1ms** | `performance` | 38 / 19,710 |

---

## 4. Visual Quality, Interaction & Build Verification

- **Visual Parity:** Inspected `after_chrome_1440x900.png` and `after_chrome_390x844.png` — travertine stone strata, bevelled arches and architraves, sunlit inner courtyard, Nero Marquina marble floor with cast shadows, brushed bronze rings, and the glowing amber core inside the translucent glass shell are all preserved without cartoon flattening.
- **Interactions & Resilience:** Verified mouse parallax, drag-to-orbit, scroll transition into `#section-projects`, `webglcontextlost`/`webglcontextrestored` handlers, `prefers-reduced-motion: reduce`, and `0` page errors.
- **Build:** `npx tsc --noEmit` and `npm run build` passed (`1.93s`).

---

## 5. Remaining Limitations

- True refractive background distortion (`MeshPhysicalMaterial.transmission`) is reserved for the `high` tier (dedicated desktop / Apple Silicon GPUs); integrated laptops (`balanced`) and mobile (`performance`) use single-pass physical clearcoat/specular glass so `1440×900` stays at 92–97 FPS instead of ~41–44 FPS.
- `high` tier (`NVIDIA` / `AMD RX` / `Apple M` GPUs) was not directly benchmarked on this Intel integrated test machine.
