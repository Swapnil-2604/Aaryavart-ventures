import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';

interface HeroStudioCanvasProps {
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  scrollProgressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  isMobile: boolean;
  onReady?: () => void;
}

const DESKTOP_URLS: [string, string, string] = [
  '/assets/studio/layers/hero-bg.webp',
  '/assets/studio/layers/hero-midground.webp',
  '/assets/studio/layers/hero-foreground.webp',
];

const MOBILE_URLS: [string, string, string] = [
  '/assets/studio/layers/hero-mobile-bg.webp',
  '/assets/studio/layers/hero-mobile-midground.webp',
  '/assets/studio/layers/hero-mobile-foreground.webp',
];

// Tight content bounding boxes [x0, y0, x1, y1] within full [W, H] to eliminate transparent overdraw
const LAYER_BOUNDS = {
  desktop: {
    fullW: 1688,
    fullH: 932,
    mg: [307, 426, 1359, 932] as const,
    fg: [666, 356, 963, 932] as const,
  },
  mobile: {
    fullW: 1088,
    fullH: 1552,
    mg: [13, 1046, 1065, 1552] as const,
    fg: [372, 976, 669, 1552] as const,
  },
};

const CAMERA_BASE_Z = 4.8;
const Z_BG = -0.45;
const Z_MG = -0.10;
const Z_FG = 0.20;
const Z_ATMO = 0.36;

function computeLayerRect(
  bbox: readonly [number, number, number, number],
  fullW: number,
  fullH: number,
  planeWAtZ: number,
  planeHAtZ: number
) {
  const [x0, y0, x1, y1] = bbox;
  const wNorm = (x1 - x0) / fullW;
  const hNorm = (y1 - y0) / fullH;
  const cxNorm = (x0 + x1) / 2 / fullW - 0.5;
  const cyNorm = 0.5 - (y0 + y1) / 2 / fullH;
  return {
    w: planeWAtZ * wNorm,
    h: planeHAtZ * hNorm,
    x: planeWAtZ * cxNorm,
    y: planeHAtZ * cyNorm,
  };
}

const StudioScene: React.FC<{
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  scrollProgressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  isMobile: boolean;
}> = ({ pointerRef, scrollProgressRef, reducedMotion, isMobile }) => {
  const { camera, size } = useThree();
  const bgRef = useRef<THREE.Mesh>(null);
  const mgRef = useRef<THREE.Mesh>(null);
  const fgRef = useRef<THREE.Mesh>(null);
  const atmoRef = useRef<THREE.Mesh>(null);

  const introZ = useRef({ z: reducedMotion ? CAMERA_BASE_Z : 5.02 });
  const smoothPtr = useRef(new THREE.Vector2(0, 0));

  const urls = isMobile ? MOBILE_URLS : DESKTOP_URLS;
  const [bgTex, mgTex, fgTex] = useTexture(urls);

  useEffect(() => {
    [bgTex, mgTex, fgTex].forEach((tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.needsUpdate = true;
    });
  }, [bgTex, mgTex, fgTex]);

  // Subtle atmospheric foreground vignette texture (no color tint, no distortion)
  const overlayTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(128, 128, 52, 128, 128, 148);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0.0)');
      grad.addColorStop(0.66, 'rgba(0, 0, 0, 0.07)');
      grad.addColorStop(1, 'rgba(6, 8, 9, 0.40)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);
    }
    return new THREE.CanvasTexture(canvas);
  }, []);

  useEffect(() => {
    return () => {
      overlayTex.dispose();
    };
  }, [overlayTex]);

  useEffect(() => {
    if (reducedMotion) {
      introZ.current.z = CAMERA_BASE_Z;
      return;
    }
    const tween = gsap.to(introZ.current, {
      z: CAMERA_BASE_Z,
      duration: 1.4,
      ease: 'power3.out',
    });
    return () => {
      tween.kill();
    };
  }, [reducedMotion]);

  const bounds = isMobile ? LAYER_BOUNDS.mobile : LAYER_BOUNDS.desktop;
  const distBg = CAMERA_BASE_Z - Z_BG;
  const fovRad = THREE.MathUtils.degToRad(42);
  const vpHAtBg = 2 * Math.tan(fovRad / 2) * distBg;
  const vpAspect = size.width / Math.max(1, size.height);
  const vpWAtBg = vpHAtBg * vpAspect;

  const imgAspect = bounds.fullW / bounds.fullH;
  const overscan = isMobile ? 1.05 : 1.08;
  const bgW = vpAspect >= imgAspect ? vpWAtBg * overscan : vpHAtBg * imgAspect * overscan;
  const bgH = vpAspect >= imgAspect ? (vpWAtBg / imgAspect) * overscan : vpHAtBg * overscan;

  const scaleMg = (CAMERA_BASE_Z - Z_MG) / distBg;
  const scaleFg = (CAMERA_BASE_Z - Z_FG) / distBg;
  const scaleAtmo = (CAMERA_BASE_Z - Z_ATMO) / distBg;

  const mgRect = computeLayerRect(bounds.mg, bounds.fullW, bounds.fullH, bgW * scaleMg, bgH * scaleMg);
  const fgRect = computeLayerRect(bounds.fg, bounds.fullW, bounds.fullH, bgW * scaleFg, bgH * scaleFg);

  const mobileYOffset = isMobile ? 0.04 : 0;

  useFrame((_, delta) => {
    if (document.hidden) return;
    const dt = Math.min(delta, 0.05);
    const damp = 1 - Math.exp(-5.0 * dt);

    if (!reducedMotion) {
      smoothPtr.current.x += (pointerRef.current.x - smoothPtr.current.x) * damp;
      smoothPtr.current.y += (pointerRef.current.y - smoothPtr.current.y) * damp;
    } else {
      smoothPtr.current.set(0, 0);
    }

    const px = smoothPtr.current.x;
    const py = smoothPtr.current.y;
    const scroll = reducedMotion ? 0 : scrollProgressRef.current;

    const camPx = isMobile ? 0.055 : 0.11;
    const camPy = isMobile ? 0.028 : 0.055;

    camera.position.x = px * camPx;
    camera.position.y = py * camPy - scroll * 0.24;
    camera.position.z = introZ.current.z - scroll * 0.28;
    camera.lookAt(px * 0.02, -scroll * 0.08, 0);

    const m = isMobile ? 0.55 : 1.0;

    if (bgRef.current) {
      bgRef.current.position.x = -px * 0.018 * m;
      bgRef.current.position.y = mobileYOffset - py * 0.010 * m;
    }
    if (mgRef.current) {
      mgRef.current.position.x = mgRect.x + px * 0.032 * m;
      mgRef.current.position.y = mobileYOffset + mgRect.y + py * 0.016 * m;
    }
    if (fgRef.current) {
      fgRef.current.position.x = fgRect.x + px * 0.075 * m;
      fgRef.current.position.y = mobileYOffset + fgRect.y + py * 0.036 * m;
    }
    if (atmoRef.current) {
      atmoRef.current.position.x = px * 0.105 * m;
      atmoRef.current.position.y = py * 0.052 * m;
    }
  });

  return (
    <>
      {/* Layer 1: Background studio wall, geometric window frame, lamps, carpet */}
      <mesh ref={bgRef} position={[0, mobileYOffset, Z_BG]} renderOrder={0}>
        <planeGeometry args={[bgW, bgH, 1, 1]} />
        <meshBasicMaterial map={bgTex} toneMapped={false} />
      </mesh>

      {/* Layer 2: Midground blue velvet interview chairs + gold legs (tightly cropped) */}
      <mesh ref={mgRef} position={[mgRect.x, mobileYOffset + mgRect.y, Z_MG]} renderOrder={1}>
        <planeGeometry args={[mgRect.w, mgRect.h, 1, 1]} />
        <meshBasicMaterial map={mgTex} transparent depthWrite={false} toneMapped={false} />
      </mesh>

      {/* Layer 3: Foreground two podcast microphones, stands & central ottoman (tightly cropped) */}
      <mesh ref={fgRef} position={[fgRect.x, mobileYOffset + fgRect.y, Z_FG]} renderOrder={2}>
        <planeGeometry args={[fgRect.w, fgRect.h, 1, 1]} />
        <meshBasicMaterial map={fgTex} transparent depthWrite={false} toneMapped={false} />
      </mesh>

      {/* Layer 4: Subtle atmospheric lighting & depth vignette */}
      <mesh ref={atmoRef} position={[0, 0, Z_ATMO]} renderOrder={3}>
        <planeGeometry args={[vpWAtBg * scaleAtmo * 1.15, vpHAtBg * scaleAtmo * 1.15, 1, 1]} />
        <meshBasicMaterial map={overlayTex} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </>
  );
};

export const HeroStudioCanvas: React.FC<HeroStudioCanvasProps> = ({
  pointerRef,
  scrollProgressRef,
  reducedMotion,
  isMobile,
  onReady,
}) => {
  return (
    <Canvas
      className="home-backdrop__canvas"
      dpr={isMobile ? [1, 1.25] : [1, 1.75]}
      camera={{ position: [0, 0, CAMERA_BASE_Z], fov: 42, near: 0.1, far: 30 }}
      gl={{
        antialias: !isMobile,
        powerPreference: 'high-performance',
        alpha: true,
      }}
      onCreated={() => {
        onReady?.();
      }}
    >
      <Suspense fallback={null}>
        <StudioScene
          pointerRef={pointerRef}
          scrollProgressRef={scrollProgressRef}
          reducedMotion={reducedMotion}
          isMobile={isMobile}
        />
      </Suspense>
    </Canvas>
  );
};
