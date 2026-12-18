import * as THREE from 'three';

export interface PbrTextureSet {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  dispose: () => void;
}

/** Deterministic pseudo-random helper so stone grain never flickers across loads. */
function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Converts a grayscale height canvas into a tangent-space normal map. */
function heightCanvasToNormalTexture(
  heightCanvas: HTMLCanvasElement,
  strength: number,
  repeatX: number,
  repeatY: number
): THREE.CanvasTexture {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const hCtx = heightCanvas.getContext('2d');
  const outCanvas = document.createElement('canvas');
  outCanvas.width = w;
  outCanvas.height = h;
  const outCtx = outCanvas.getContext('2d');

  if (hCtx && outCtx) {
    const src = hCtx.getImageData(0, 0, w, h).data;
    const dst = outCtx.createImageData(w, h);
    const sample = (x: number, y: number): number => {
      const wx = ((x % w) + w) % w;
      const wy = ((y % h) + h) % h;
      return src[(wy * w + wx) * 4] / 255;
    };

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const tl = sample(x - 1, y - 1);
        const t = sample(x, y - 1);
        const tr = sample(x + 1, y - 1);
        const l = sample(x - 1, y);
        const r = sample(x + 1, y);
        const bl = sample(x - 1, y + 1);
        const b = sample(x, y + 1);
        const br = sample(x + 1, y + 1);

        const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
        const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
        const dz = 1.0;
        const invLen = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz);

        const idx = (y * w + x) * 4;
        dst.data[idx] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
        dst.data[idx + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255);
        dst.data[idx + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
        dst.data[idx + 3] = 255;
      }
    }
    outCtx.putImageData(dst, 0, 0);
  }

  const tex = new THREE.CanvasTexture(outCanvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

/**
 * Generates warm architectural travertine / sandstone PBR maps with natural
 * sedimentary strata, subtle mineral pitting, and stone-course variation.
 */
export function createTravertineMaps(repeatX = 2.5, repeatY = 2.5): PbrTextureSet {
  const size = 512;
  const rand = seededRandom(4207);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  const heightCanvas = document.createElement('canvas');
  heightCanvas.width = size;
  heightCanvas.height = size;
  const hCtx = heightCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  // Base warm limestone / sandstone fill
  cCtx.fillStyle = '#C9B9AA';
  cCtx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#888888';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#D6D6D6';
  rCtx.fillRect(0, 0, size, size);

  // Horizontal travertine sedimentary bands
  for (let y = 0; y < size; y += 2) {
    const wave = Math.sin(y * 0.045) * 0.5 + Math.sin(y * 0.13 + 1.2) * 0.3;
    const tone = Math.round(wave * 10 + (rand() - 0.5) * 8);
    const r = Math.min(255, Math.max(0, 201 + tone));
    const g = Math.min(255, Math.max(0, 185 + Math.round(tone * 0.9)));
    const b = Math.min(255, Math.max(0, 170 + Math.round(tone * 0.85)));
    cCtx.fillStyle = `rgba(${r},${g},${b},0.42)`;
    cCtx.fillRect(0, y, size, 2);

    const hv = Math.min(255, Math.max(0, 136 + tone * 2));
    hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
    hCtx.fillRect(0, y, size, 2);
  }

  // Subtle organic mineral clouding
  for (let i = 0; i < 160; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rx = 24 + rand() * 64;
    const ry = 8 + rand() * 20;
    const warm = rand() > 0.5;
    cCtx.fillStyle = warm ? 'rgba(218,203,189,0.08)' : 'rgba(156,138,124,0.08)';
    cCtx.beginPath();
    cCtx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    cCtx.fill();

    const rv = warm ? 195 : 230;
    rCtx.fillStyle = `rgba(${rv},${rv},${rv},0.16)`;
    rCtx.beginPath();
    rCtx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    rCtx.fill();
  }

  // Fine travertine pores & mineral flecks
  for (let i = 0; i < 3800; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 1 + rand() * 5;
    const h = 1 + rand() * 1.5;
    const dark = rand() > 0.35;
    cCtx.fillStyle = dark ? 'rgba(112,96,84,0.12)' : 'rgba(236,226,216,0.12)';
    cCtx.fillRect(x, y, w, h);

    hCtx.fillStyle = dark ? 'rgba(85,85,85,0.28)' : 'rgba(175,175,175,0.18)';
    hCtx.fillRect(x, y, w, h);
  }

  // Subtle architectural stone-course ashlar joints
  cCtx.strokeStyle = 'rgba(110,95,85,0.16)';
  cCtx.lineWidth = 1.2;
  hCtx.strokeStyle = 'rgba(60,60,60,0.45)';
  hCtx.lineWidth = 1.5;
  for (let row = 1; row <= 3; row++) {
    const y = (size / 4) * row;
    cCtx.beginPath();
    cCtx.moveTo(0, y);
    cCtx.lineTo(size, y);
    cCtx.stroke();
    hCtx.beginPath();
    hCtx.moveTo(0, y);
    hCtx.lineTo(size, y);
    hCtx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(repeatX, repeatY);

  const normalMap = heightCanvasToNormalTexture(heightCanvas, 1.35, repeatX, repeatY);

  return {
    map,
    normalMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      normalMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Generates dark honed Nero Marquina / basalt marble PBR maps for the courtyard
 * floor and dark monolithic plinths.
 */
export function createDarkMarbleMaps(repeatX = 6, repeatY = 6): PbrTextureSet {
  const size = 512;
  const rand = seededRandom(8813);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  const heightCanvas = document.createElement('canvas');
  heightCanvas.width = size;
  heightCanvas.height = size;
  const hCtx = heightCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  cCtx.fillStyle = '#181518';
  cCtx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#7A7A7A';
  rCtx.fillRect(0, 0, size, size);

  // Subtle tonal stone slabs
  for (let i = 0; i < 120; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 28 + rand() * 75;
    cCtx.fillStyle = rand() > 0.5 ? 'rgba(34,28,31,0.14)' : 'rgba(14,12,14,0.16)';
    cCtx.beginPath();
    cCtx.arc(x, y, rad, 0, Math.PI * 2);
    cCtx.fill();

    const rv = 90 + Math.floor(rand() * 55);
    rCtx.fillStyle = `rgba(${rv},${rv},${rv},0.22)`;
    rCtx.beginPath();
    rCtx.arc(x, y, rad, 0, Math.PI * 2);
    rCtx.fill();
  }

  // Delicate warm-taupe & ivory mineral veins
  for (let v = 0; v < 14; v++) {
    let x = rand() * size;
    let y = rand() * size;
    let angle = rand() * Math.PI * 2;
    cCtx.strokeStyle = v % 3 === 0 ? 'rgba(186,158,136,0.12)' : 'rgba(120,104,96,0.09)';
    cCtx.lineWidth = 0.7 + rand() * 1.1;
    hCtx.strokeStyle = 'rgba(155,155,155,0.22)';
    hCtx.lineWidth = 1;

    cCtx.beginPath();
    hCtx.beginPath();
    cCtx.moveTo(x, y);
    hCtx.moveTo(x, y);
    for (let seg = 0; seg < 18; seg++) {
      angle += (rand() - 0.5) * 0.75;
      x += Math.cos(angle) * 18;
      y += Math.sin(angle) * 18;
      cCtx.lineTo(x, y);
      hCtx.lineTo(x, y);
    }
    cCtx.stroke();
    hCtx.stroke();
  }

  // Subtle tile grid joints
  cCtx.strokeStyle = 'rgba(8,7,9,0.45)';
  cCtx.lineWidth = 1.5;
  hCtx.strokeStyle = 'rgba(50,50,50,0.6)';
  hCtx.lineWidth = 1.5;
  for (let g = 1; g < 2; g++) {
    const pos = (size / 2) * g;
    cCtx.beginPath();
    cCtx.moveTo(pos, 0);
    cCtx.lineTo(pos, size);
    cCtx.moveTo(0, pos);
    cCtx.lineTo(size, pos);
    cCtx.stroke();

    hCtx.beginPath();
    hCtx.moveTo(pos, 0);
    hCtx.lineTo(pos, size);
    hCtx.moveTo(0, pos);
    hCtx.lineTo(size, pos);
    hCtx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(repeatX, repeatY);

  const normalMap = heightCanvasToNormalTexture(heightCanvas, 0.9, repeatX, repeatY);

  return {
    map,
    normalMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      normalMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Generates a soft golden-hour volumetric light beam texture for architectural openings.
 */
export function createLightShaftTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const vert = ctx.createLinearGradient(0, 0, 0, 256);
  vert.addColorStop(0, 'rgba(255, 224, 186, 0.28)');
  vert.addColorStop(0.55, 'rgba(255, 212, 168, 0.10)');
  vert.addColorStop(1, 'rgba(255, 200, 150, 0.0)');
  ctx.fillStyle = vert;
  ctx.fillRect(0, 0, 128, 256);

  // Soft horizontal falloff mask
  ctx.globalCompositeOperation = 'destination-in';
  const horiz = ctx.createLinearGradient(0, 0, 128, 0);
  horiz.addColorStop(0, 'rgba(0,0,0,0)');
  horiz.addColorStop(0.3, 'rgba(0,0,0,1)');
  horiz.addColorStop(0.7, 'rgba(0,0,0,1)');
  horiz.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = horiz;
  ctx.fillRect(0, 0, 128, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
