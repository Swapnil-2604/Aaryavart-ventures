# Studio 3D Hero — Hybrid Photographic Asset Manifest

**Status:** Pending user approval before integration into `src/engine/WorldScene.ts`.

---

## 1. Option A — Original Aaryavart Ventures Studio Photographs (Existing)

| Asset Path | Dimensions | Format | Source / Rights | Intended 3D Placement |
| --- | --- | --- | --- | --- |
| `public/assets/studio/studio-croma.jpg` | `1060×620` | JPEG (RGB) | Aaryavart Ventures original studio photo | Background / chroma-stage reference & studio set backdrop |
| `public/assets/podcast/podcast-session.jpg` | `1600×682` | JPEG (RGB) | Aaryavart Ventures POS podcast photo | Interview lounge & podcast monitor/wall reference |
| `public/assets/studio/studio-recording.jpg` | `1100×928` | JPEG (RGB) | Aaryavart Ventures original studio photo | Green-screen & umbrella lighting bay reference |
| `public/assets/studio/studio-editing.jpg` | `996×838` | JPEG (RGB) | Aaryavart Ventures original studio photo | Left acoustic booth / Divisions wing studio feed |
| `public/assets/studio/studio-podcast.jpg` | `901×760` | JPEG (RGB) | Aaryavart Ventures original studio photo | Right editing bay / rear studio monitor texture |
| `public/assets/about/clapper.jpg` | `1200×1345` | JPEG (RGB) | Aaryavart Ventures original asset | Foreground prop (requires clean alpha mask if used as cutout) |

---

## 2. Option B — Verified Open-License Native-Transparent Equipment Cutouts

| Asset Path | Dimensions | Format | Source URL | License & Attribution | Intended 3D Placement |
| --- | --- | --- | --- | --- | --- |
| `public/assets/studio-props/cinema-camera-cutout.png` | `1024×681` | PNG (RGBA, transparent) | `https://commons.wikimedia.org/wiki/File:Panasonic_DVCPRO50_camera_20140224.png` | **CC0 (Public Domain)** — `bandvela` | Foreground A-Cam / B-Cam cinema camera mounted on 3D tripod legs |
| `public/assets/studio-props/condenser-mic-cutout.png` | `306×900` | PNG (RGBA, transparent) | `https://commons.wikimedia.org/wiki/File:AKG_C214_Condenser_microphone.png` | **CC BY-SA 3.0** — `Lucasbosch` | Interview / podcast condenser microphone mounted on 3D boom arm |

---

## 3. Additional Licensed Candidates Inspected (Need Clean Alpha Masking or Replacement)

| Item | Wikimedia Commons File | License & Attribution | Notes |
| --- | --- | --- | --- |
| Softbox on Light Stand | `File:PhotoSEL_LS21E52_Softbox_Studio_Lighting_Kit.JPG` | **CC BY-SA 3.0** — `Katie Chan` | JPEG on cream wall; simple flood-fill clipped the white diffuser. Needs proper alpha masking or clean transparent PNG source. |
| Studio Monolight on Stand | `File:130902_Kominek_Walimex_PRO_VC_600_0007b.jpg` | **CC BY-SA 3.0** — `Vít Švajcr` | JPEG on studio sweep; gradient wall shadow makes flood-fill uneven without proper segmentation. |
| Cream Interview Armchairs & Umbrella Light | — | — | No native transparent PNGs found on Wikimedia Commons; either supply cutouts or keep refined photographic-textured 3D geometry for the chairs/umbrella while using photographic cutouts for cameras & mics. |
