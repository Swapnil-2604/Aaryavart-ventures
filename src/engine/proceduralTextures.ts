import * as THREE from 'three';

export interface PbrTextureSet {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  dispose: () => void;
}

/** Deterministic pseudo-random helper so studio grain never flickers across loads. */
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
 * Generates dark charcoal polished studio concrete PBR maps with subtle trowel
 * variation and satin-matte light response.
 */
export function createStudioFloorMaps(repeatX = 6, repeatY = 6): PbrTextureSet {
  const size = 512;
  const rand = seededRandom(5107);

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

  cCtx.fillStyle = '#151417';
  cCtx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#9C9C9C';
  rCtx.fillRect(0, 0, size, size);

  // Subtle concrete trowel clouding & roughness variation
  for (let i = 0; i < 180; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 24 + rand() * 70;
    cCtx.fillStyle = rand() > 0.5 ? 'rgba(30,29,34,0.16)' : 'rgba(12,11,14,0.18)';
    cCtx.beginPath();
    cCtx.arc(x, y, rad, 0, Math.PI * 2);
    cCtx.fill();

    const rv = 115 + Math.floor(rand() * 70);
    rCtx.fillStyle = `rgba(${rv},${rv},${rv},0.22)`;
    rCtx.beginPath();
    rCtx.arc(x, y, rad, 0, Math.PI * 2);
    rCtx.fill();

    const hv = 118 + Math.floor(rand() * 20);
    hCtx.fillStyle = `rgba(${hv},${hv},${hv},0.25)`;
    hCtx.beginPath();
    hCtx.arc(x, y, rad * 0.6, 0, Math.PI * 2);
    hCtx.fill();
  }

  // Fine studio floor grain
  for (let i = 0; i < 2400; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const s = 1 + rand() * 2;
    cCtx.fillStyle = rand() > 0.5 ? 'rgba(38,37,42,0.12)' : 'rgba(8,8,10,0.12)';
    cCtx.fillRect(x, y, s, s);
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

  const normalMap = heightCanvasToNormalTexture(heightCanvas, 0.75, repeatX, repeatY);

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
 * Generates natural chroma-green muslin curtain & studio backdrop PBR maps with
 * vertical drapery folds and woven cloth micro-texture.
 */
export function createChromaFabricMaps(repeatX = 1, repeatY = 1): PbrTextureSet {
  const size = 512;
  const rand = seededRandom(3319);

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

  cCtx.fillStyle = '#1D823F';
  cCtx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#E6E6E6';
  rCtx.fillRect(0, 0, size, size);

  // Vertical fabric drapery folds
  for (let x = 0; x < size; x++) {
    const fold =
      Math.sin(x * 0.085) * 0.55 +
      Math.sin(x * 0.21 + 0.8) * 0.3 +
      Math.sin(x * 0.04) * 0.15;
    const shade = Math.round(fold * 22);
    const r = Math.min(255, Math.max(0, 29 + Math.round(shade * 0.45)));
    const g = Math.min(255, Math.max(0, 130 + shade));
    const b = Math.min(255, Math.max(0, 63 + Math.round(shade * 0.5)));
    cCtx.fillStyle = `rgb(${r},${g},${b})`;
    cCtx.fillRect(x, 0, 1, size);

    const hv = Math.min(255, Math.max(0, 128 + Math.round(fold * 72)));
    hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
    hCtx.fillRect(x, 0, 1, size);
  }

  // Subtle woven fabric grain
  for (let i = 0; i < 3200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    cCtx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)';
    cCtx.fillRect(x, y, 2, 1);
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

  const normalMap = heightCanvasToNormalTexture(heightCanvas, 1.5, repeatX, repeatY);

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
 * Generates dark charcoal studio acoustic wall PBR maps with subtle vertical
 * acoustic ribbing and matte plaster texture.
 */
export function createAcousticWallMaps(repeatX = 4, repeatY = 2): PbrTextureSet {
  const size = 512;
  const rand = seededRandom(7741);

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

  cCtx.fillStyle = '#232328';
  cCtx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#EBEBEB';
  rCtx.fillRect(0, 0, size, size);

  // Subtle vertical acoustic slat grooves
  const slatW = 32;
  for (let x = 0; x < size; x += slatW) {
    cCtx.fillStyle = 'rgba(10,10,12,0.55)';
    cCtx.fillRect(x, 0, 5, size);
    hCtx.fillStyle = '#383838';
    hCtx.fillRect(x, 0, 5, size);
  }

  for (let i = 0; i < 2800; i++) {
    const x = rand() * size;
    const y = rand() * size;
    cCtx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.04)';
    cCtx.fillRect(x, y, 2, 2);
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

  const normalMap = heightCanvasToNormalTexture(heightCanvas, 1.15, repeatX, repeatY);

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
 * Generates a soft warm studio light-beam texture for softboxes and back-kickers.
 */
export function createLightShaftTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const vert = ctx.createLinearGradient(0, 0, 0, 256);
  vert.addColorStop(0, 'rgba(255, 224, 186, 0.24)');
  vert.addColorStop(0.55, 'rgba(255, 200, 150, 0.08)');
  vert.addColorStop(1, 'rgba(255, 190, 140, 0.0)');
  ctx.fillStyle = vert;
  ctx.fillRect(0, 0, 128, 256);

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
