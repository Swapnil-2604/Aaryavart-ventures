import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import gsap from 'gsap';
import { CAMERA_PRESETS } from '../config/motion';
import type { RouteId } from '../config/tokens';
import type { PointerState } from '../hooks/usePointer';
import {
  createDarkMarbleMaps,
  createLightShaftTexture,
  createTravertineMaps,
  type PbrTextureSet,
} from './proceduralTextures';

export type QualityTier = 'high' | 'balanced' | 'performance';

interface QualityProfile {
  tier: QualityTier;
  maxDpr: number;
  antialias: boolean;
  shadowSize: number;
  archCurveSegments: number;
  useTransmission: boolean;
  floorClearcoat: number;
  anisotropy: number;
}

const QUALITY_PROFILES: Record<QualityTier, QualityProfile> = {
  high: {
    tier: 'high',
    maxDpr: 1.75,
    antialias: true,
    shadowSize: 2048,
    archCurveSegments: 48,
    useTransmission: true,
    floorClearcoat: 0.32,
    anisotropy: 4,
  },
  balanced: {
    tier: 'balanced',
    maxDpr: 1.5,
    antialias: true,
    shadowSize: 1024,
    archCurveSegments: 40,
    useTransmission: false,
    floorClearcoat: 0.0,
    anisotropy: 2,
  },
  performance: {
    tier: 'performance',
    maxDpr: 1.25,
    antialias: false,
    shadowSize: 1024,
    archCurveSegments: 28,
    useTransmission: false,
    floorClearcoat: 0.0,
    anisotropy: 1,
  },
};

function detectQualityTier(): QualityTier {
  const isCoarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const isNarrow = window.innerWidth < 768;
  const cores = navigator.hardwareConcurrency || 4;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;

  if (isCoarse || isNarrow || (typeof mem === 'number' && mem <= 4) || cores <= 4) {
    return 'performance';
  }

  // Probe WebGL renderer string to distinguish integrated vs dedicated GPUs
  let gpu = '';
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (gl) {
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      if (ext) {
        gpu = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '').toLowerCase();
      }
    }
  } catch {
    // Ignore probe errors and fall back to balanced
  }

  if (
    gpu.includes('swiftshader') ||
    gpu.includes('llvmpipe') ||
    gpu.includes('microsoft basic render')
  ) {
    return 'performance';
  }

  const isDedicatedDesktop =
    gpu.includes('nvidia') ||
    gpu.includes('geforce') ||
    gpu.includes('rtx') ||
    gpu.includes('gtx') ||
    gpu.includes('radeon rx') ||
    gpu.includes('radeon pro') ||
    gpu.includes('apple m');

  if (isDedicatedDesktop && cores >= 6) {
    return 'high';
  }

  return 'balanced';
}

const SKY_VERTEX_SHADER = `
  varying vec3 vWorldPosition;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const SKY_FRAGMENT_SHADER = `
  uniform vec3 uTopColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uBottomColor;
  varying vec3 vWorldPosition;
  void main() {
    float h = normalize(vWorldPosition).y;
    vec3 col = mix(uHorizonColor, uTopColor, smoothstep(0.0, 0.65, max(h, 0.0)));
    col = mix(col, uBottomColor, smoothstep(0.0, -0.35, min(h, 0.0)));
    gl_FragColor = vec4(col, 1.0);
  }
`;

export class WorldScene {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private clock = new THREE.Clock();
  private elapsed = 0;
  private rafId = 0;
  private pointerRef: React.RefObject<PointerState>;
  private reducedMotion = false;
  private disposed = false;
  private quality: QualityProfile;

  private routeBasePos = new THREE.Vector3(...CAMERA_PRESETS.index.position);
  private routeBaseTarget = new THREE.Vector3(...CAMERA_PRESETS.index.target);
  private routeFov = CAMERA_PRESETS.index.fov;
  private currentRoute: RouteId = 'index';
  private aspect = 1;

  private smoothPointer = new THREE.Vector2(0, 0);
  private dragOffset = new THREE.Vector2(0, 0);
  private targetDragOffset = new THREE.Vector2(0, 0);

  private skyMat!: THREE.ShaderMaterial;
  private floorMat!: THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial;
  private orbMesh!: THREE.Mesh;
  private orbCoreMesh!: THREE.Mesh;
  private orbCoreMat!: THREE.MeshStandardMaterial;
  private apertureGroup!: THREE.Group;
  private divisionRings: THREE.Mesh[] = [];

  private bgColor = new THREE.Color('#141215');
  private fogColor = new THREE.Color('#1A1617');
  private floorDarkColor = new THREE.Color('#1C181B');
  private floorLightColor = new THREE.Color('#EAE5DE');
  private galleryMix = { value: 0 };
  private lastGalleryMix = -1;

  private envRenderTarget: THREE.WebGLRenderTarget | null = null;
  private travertineMaps: PbrTextureSet;
  private marbleMaps: PbrTextureSet;
  private lightShaftTex: THREE.CanvasTexture;
  private routeTween: gsap.core.Tween | null = null;
  private geometriesToDispose: THREE.BufferGeometry[] = [];
  private materialsToDispose: THREE.Material[] = [];

  constructor(
    container: HTMLElement,
    pointerRef: React.RefObject<PointerState>,
    reducedMotion: boolean,
    onReady?: () => void
  ) {
    this.container = container;
    this.pointerRef = pointerRef;
    this.reducedMotion = reducedMotion;

    const tier = detectQualityTier();
    this.quality = QUALITY_PROFILES[tier];

    this.renderer = new THREE.WebGLRenderer({
      antialias: this.quality.antialias,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.quality.maxDpr));
    this.renderer.setSize(container.clientWidth, Math.max(1, container.clientHeight));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    // Architectural geometry & key light are static: bake shadow map once instead of every frame
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;

    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.handleContextRestored);

    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = this.bgColor.clone();
    this.scene.fog = new THREE.FogExp2('#1A1617', 0.028);

    // Subtle physically based interior IBL for realistic stone, bronze, glass & marble reflections
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRenderTarget = pmrem.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRenderTarget.texture;
    this.scene.environmentIntensity = 0.48;
    roomEnv.dispose();
    pmrem.dispose();

    this.aspect = container.clientWidth / Math.max(1, container.clientHeight);
    const initialPreset = this.getResponsivePreset('index', this.aspect);
    this.routeBasePos.set(...initialPreset.position);
    this.routeBaseTarget.set(...initialPreset.target);
    this.routeFov = initialPreset.fov;

    this.camera = new THREE.PerspectiveCamera(
      this.routeFov,
      this.aspect,
      0.1,
      90
    );
    this.camera.position.copy(this.routeBasePos);
    this.camera.lookAt(this.routeBaseTarget);

    const maxAniso = Math.min(this.quality.anisotropy, this.renderer.capabilities.getMaxAnisotropy());
    this.travertineMaps = createTravertineMaps(2.4, 2.4);
    this.marbleMaps = createDarkMarbleMaps(8, 8);
    this.travertineMaps.map.anisotropy = maxAniso;
    this.marbleMaps.map.anisotropy = maxAniso;
    this.lightShaftTex = createLightShaftTexture();

    this.buildSkyDome();
    this.buildLights();
    this.buildArchitecture();
    this.buildFloor();
    this.buildDivisionsWing();
    this.buildContactLounge();

    window.addEventListener('resize', this.handleResize);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);

    // Render first frame synchronously (and bake static shadows) so canvas is ready behind loader
    this.renderer.render(this.scene, this.camera);
    this.publishPerfDiagnostics();
    onReady?.();

    this.animate();
  }

  private trackGeo<T extends THREE.BufferGeometry>(geo: T): T {
    this.geometriesToDispose.push(geo);
    return geo;
  }

  private trackMat<T extends THREE.Material>(mat: T): T {
    this.materialsToDispose.push(mat);
    return mat;
  }

  private publishPerfDiagnostics(): void {
    const win = window as Window & {
      __AARYAVART_WORLD_TIER__?: QualityTier;
      __AARYAVART_WORLD_INFO__?: {
        calls: number;
        triangles: number;
        geometries: number;
        textures: number;
      };
    };
    win.__AARYAVART_WORLD_TIER__ = this.quality.tier;
    win.__AARYAVART_WORLD_INFO__ = {
      calls: this.renderer.info.render.calls,
      triangles: this.renderer.info.render.triangles,
      geometries: this.renderer.info.memory.geometries,
      textures: this.renderer.info.memory.textures,
    };
  }

  private handleVisibilityChange = (): void => {
    if (this.disposed) return;
    if (document.hidden) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    } else {
      this.clock.getDelta();
      if (!this.rafId) {
        this.animate();
      }
    }
  };

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
    cancelAnimationFrame(this.rafId);
    this.rafId = 0;
  };

  private handleContextRestored = (): void => {
    if (!this.disposed) {
      this.renderer.shadowMap.needsUpdate = true;
      this.clock.getDelta();
      this.animate();
    }
  };

  private buildSkyDome(): void {
    this.skyMat = this.trackMat(
      new THREE.ShaderMaterial({
        vertexShader: SKY_VERTEX_SHADER,
        fragmentShader: SKY_FRAGMENT_SHADER,
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uTopColor: { value: new THREE.Color('#121014') },
          uHorizonColor: { value: new THREE.Color('#4B372D') },
          uBottomColor: { value: new THREE.Color('#141215') },
        },
      })
    );
    const sky = new THREE.Mesh(this.trackGeo(new THREE.SphereGeometry(55, 20, 14)), this.skyMat);
    this.scene.add(sky);
  }

  private buildLights(): void {
    // Soft sky-to-stone indirect bounce
    const hemi = new THREE.HemisphereLight('#F3E4D5', '#1F1A19', 0.72);
    this.scene.add(hemi);

    // Golden-hour architectural key sunlight (shadow map baked statically)
    const sun = new THREE.DirectionalLight('#FFE2C4', 2.45);
    sun.position.set(7.2, 11.2, 6.0);
    sun.castShadow = true;
    const shadowSize = this.quality.shadowSize;
    sun.shadow.mapSize.set(shadowSize, shadowSize);
    sun.shadow.camera.near = 1.5;
    sun.shadow.camera.far = 30;
    const d = 10.5;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0003;
    sun.shadow.normalBias = 0.025;
    this.scene.add(sun);

    // Subtle cool-neutral interior fill so shadow sides retain architectural detail
    const fill = new THREE.DirectionalLight('#9AA4B4', 0.36);
    fill.position.set(-6.5, 5.0, 7.5);
    this.scene.add(fill);

    // Warm sunlit gallery bounce beyond the central arch
    const galleryBounce = new THREE.PointLight('#FFD7B0', 1.35, 16, 1.6);
    galleryBounce.position.set(0.4, 3.8, -6.6);
    this.scene.add(galleryBounce);

    // Restrained warm terracotta/amber glow localized around the glass orb installation
    const orbAccent = new THREE.PointLight('#FF5500', 1.4, 7.2, 1.9);
    orbAccent.position.set(3.35, 2.05, -2.05);
    this.scene.add(orbAccent);
  }

  private createArchWall(
    width: number,
    height: number,
    archWidth: number,
    archHeight: number,
    depth = 0.56
  ): THREE.ExtrudeGeometry {
    const shape = new THREE.Shape();
    shape.moveTo(-width / 2, 0);
    shape.lineTo(width / 2, 0);
    shape.lineTo(width / 2, height);
    shape.lineTo(-width / 2, height);
    shape.closePath();

    const hole = new THREE.Path();
    const r = archWidth / 2;
    const straightH = archHeight - r;
    hole.moveTo(-r, 0);
    hole.lineTo(-r, straightH);
    hole.absarc(0, straightH, r, Math.PI, 0, true);
    hole.lineTo(r, 0);
    hole.closePath();
    shape.holes.push(hole);

    return this.trackGeo(
      new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelThickness: 0.035,
        bevelSize: 0.035,
        bevelSegments: 3,
        curveSegments: this.quality.archCurveSegments,
      })
    );
  }

  private createArchRevealFrame(
    archWidth: number,
    archHeight: number,
    frameThickness = 0.14,
    depth = 0.62
  ): THREE.ExtrudeGeometry {
    const outerW = archWidth + frameThickness * 2;
    const outerR = outerW / 2;
    const innerR = archWidth / 2;
    const straightH = archHeight - innerR;

    const shape = new THREE.Shape();
    shape.moveTo(-outerR, 0);
    shape.lineTo(-outerR, straightH);
    shape.absarc(0, straightH, outerR, Math.PI, 0, true);
    shape.lineTo(outerR, 0);
    shape.lineTo(innerR, 0);
    shape.lineTo(innerR, straightH);
    shape.absarc(0, straightH, innerR, 0, Math.PI, false);
    shape.lineTo(-innerR, 0);
    shape.closePath();

    return this.trackGeo(
      new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.02,
        bevelSegments: 2,
        curveSegments: this.quality.archCurveSegments,
      })
    );
  }

  private buildArchitecture(): void {
    const travertineMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: '#D2C2B3',
        map: this.travertineMaps.map,
        normalMap: this.travertineMaps.normalMap,
        normalScale: new THREE.Vector2(0.55, 0.55),
        roughnessMap: this.travertineMaps.roughnessMap,
        roughness: 0.86,
        metalness: 0.02,
        envMapIntensity: 0.65,
      })
    );

    const warmPlasterMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: '#B8A698',
        map: this.travertineMaps.map,
        normalMap: this.travertineMaps.normalMap,
        normalScale: new THREE.Vector2(0.35, 0.35),
        roughness: 0.9,
        metalness: 0.02,
        envMapIntensity: 0.55,
      })
    );

    const darkMarbleMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: '#1E1A1D',
        map: this.marbleMaps.map,
        normalMap: this.marbleMaps.normalMap,
        normalScale: new THREE.Vector2(0.4, 0.4),
        roughnessMap: this.marbleMaps.roughnessMap,
        roughness: 0.42,
        metalness: 0.12,
        envMapIntensity: 0.85,
      })
    );

    const bronzeMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: '#B8724B',
        roughness: 0.26,
        metalness: 0.9,
        envMapIntensity: 1.15,
      })
    );

    const gunmetalMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: '#252226',
        roughness: 0.34,
        metalness: 0.85,
        envMapIntensity: 0.95,
      })
    );

    // Main back architectural wall with high-resolution bevelled portal
    const backWall = new THREE.Mesh(this.createArchWall(12.2, 7.0, 2.25, 4.65, 0.58), travertineMat);
    backWall.position.set(0.4, 0, -4.65);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    this.scene.add(backWall);

    // Recessed architectural architrave around the central portal
    const portalReveal = new THREE.Mesh(
      this.createArchRevealFrame(2.25, 4.65, 0.13, 0.68),
      warmPlasterMat
    );
    portalReveal.position.set(0.4, 0, -4.7);
    portalReveal.castShadow = true;
    portalReveal.receiveShadow = true;
    this.scene.add(portalReveal);

    // Sunlit inner gallery courtyard beyond the central arch (replaces black void)
    const distantWall = new THREE.Mesh(
      this.trackGeo(new RoundedBoxGeometry(10.5, 6.8, 0.45, 2, 0.04)),
      warmPlasterMat
    );
    distantWall.position.set(0.4, 3.4, -8.6);
    distantWall.receiveShadow = true;
    this.scene.add(distantWall);

    // Shared pilaster geometry in the inner gallery for depth
    const pilasterGeo = this.trackGeo(new RoundedBoxGeometry(0.48, 6.6, 0.48, 2, 0.03));
    [-1.4, 2.2].forEach((px) => {
      const pilaster = new THREE.Mesh(pilasterGeo, travertineMat);
      pilaster.position.set(px, 3.3, -7.8);
      pilaster.castShadow = true;
      pilaster.receiveShadow = true;
      this.scene.add(pilaster);
    });

    // Stepped bevelled cornice & shadow-gap trim
    const cornice = new THREE.Mesh(
      this.trackGeo(new RoundedBoxGeometry(12.5, 0.26, 0.78, 2, 0.03)),
      darkMarbleMat
    );
    cornice.position.set(0.4, 7.06, -4.36);
    cornice.castShadow = true;
    cornice.receiveShadow = true;
    this.scene.add(cornice);

    const upperTrim = new THREE.Mesh(
      this.trackGeo(new RoundedBoxGeometry(12.4, 0.08, 0.68, 2, 0.02)),
      bronzeMat
    );
    upperTrim.position.set(0.4, 6.88, -4.34);
    this.scene.add(upperTrim);

    // Left angled colonnade arches with smooth curvature + reveal frames
    const arch1 = new THREE.Mesh(this.createArchWall(3.85, 6.6, 1.72, 4.2, 0.52), travertineMat);
    arch1.position.set(-4.85, 0, -1.25);
    arch1.rotation.y = Math.PI * 0.36;
    arch1.castShadow = true;
    arch1.receiveShadow = true;
    this.scene.add(arch1);

    const arch1Reveal = new THREE.Mesh(
      this.createArchRevealFrame(1.72, 4.2, 0.11, 0.58),
      warmPlasterMat
    );
    arch1Reveal.position.set(-4.85, 0, -1.25);
    arch1Reveal.rotation.y = Math.PI * 0.36;
    arch1Reveal.castShadow = true;
    arch1Reveal.receiveShadow = true;
    this.scene.add(arch1Reveal);

    const arch2 = new THREE.Mesh(this.createArchWall(3.85, 6.6, 1.72, 3.9, 0.52), travertineMat);
    arch2.position.set(-3.45, 0, -3.95);
    arch2.rotation.y = Math.PI * 0.36;
    arch2.castShadow = true;
    arch2.receiveShadow = true;
    this.scene.add(arch2);

    // Soft golden-hour volumetric light shafts streaming through the arches
    const shaftMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        map: this.lightShaftTex,
        transparent: true,
        opacity: 0.22,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const shaft1 = new THREE.Mesh(this.trackGeo(new THREE.PlaneGeometry(2.6, 5.6)), shaftMat);
    shaft1.position.set(-3.2, 2.95, -1.3);
    shaft1.rotation.set(0.22, Math.PI * 0.36, -0.34);
    this.scene.add(shaft1);

    const shaft2 = new THREE.Mesh(this.trackGeo(new THREE.PlaneGeometry(2.4, 5.0)), shaftMat);
    shaft2.position.set(0.4, 3.15, -3.9);
    shaft2.rotation.set(0.26, 0.18, -0.25);
    this.scene.add(shaft2);

    // Bevelled amphitheater staircase: shared unit riser geometry + bevelled treads
    const sharedRiserGeo = this.trackGeo(new THREE.BoxGeometry(1, 0.16, 0.46));
    for (let i = 0; i < 6; i++) {
      const stepWidth = 3.5 - i * 0.14;
      const yBase = i * 0.21;
      const zPos = -1.15 - i * 0.48;

      const riser = new THREE.Mesh(sharedRiserGeo, darkMarbleMat);
      riser.scale.set(stepWidth - 0.08, 1, 1);
      riser.position.set(-0.18, yBase + 0.08, zPos - 0.04);
      riser.castShadow = true;
      riser.receiveShadow = true;
      this.scene.add(riser);

      const tread = new THREE.Mesh(
        this.trackGeo(new RoundedBoxGeometry(stepWidth, 0.075, 0.56, 2, 0.02)),
        travertineMat
      );
      tread.position.set(-0.18, yBase + 0.185, zPos);
      tread.castShadow = true;
      tread.receiveShadow = true;
      this.scene.add(tread);
    }

    // Two-tier bevelled architectural plinth on right with dark marble cap & shadow gap
    const plinthBase = new THREE.Mesh(
      this.trackGeo(new RoundedBoxGeometry(4.95, 0.12, 2.1, 2, 0.02)),
      darkMarbleMat
    );
    plinthBase.position.set(3.25, 0.06, -2.7);
    plinthBase.castShadow = true;
    plinthBase.receiveShadow = true;
    this.scene.add(plinthBase);

    const plinthBody = new THREE.Mesh(
      this.trackGeo(new RoundedBoxGeometry(5.2, 0.94, 2.3, 3, 0.04)),
      travertineMat
    );
    plinthBody.position.set(3.25, 0.58, -2.7);
    plinthBody.castShadow = true;
    plinthBody.receiveShadow = true;
    this.scene.add(plinthBody);

    const plinthCap = new THREE.Mesh(
      this.trackGeo(new RoundedBoxGeometry(5.32, 0.09, 2.42, 2, 0.025)),
      darkMarbleMat
    );
    plinthCap.position.set(3.25, 1.09, -2.7);
    plinthCap.castShadow = true;
    plinthCap.receiveShadow = true;
    this.scene.add(plinthCap);

    // Sculptural bronze pedestal collar seated beneath the glass orb
    const pedestalCollar = new THREE.Mesh(
      this.trackGeo(new THREE.CylinderGeometry(0.42, 0.52, 0.07, 40)),
      bronzeMat
    );
    pedestalCollar.position.set(3.35, 1.17, -2.35);
    pedestalCollar.castShadow = true;
    pedestalCollar.receiveShadow = true;
    this.scene.add(pedestalCollar);

    // Central Orb Installation: High tier uses full transmission; Balanced/Perf uses single-pass physical glass
    const outerGlassMat = this.trackMat(
      new THREE.MeshPhysicalMaterial(
        this.quality.useTransmission
          ? {
              color: '#FFF3EA',
              roughness: 0.08,
              metalness: 0.0,
              transmission: 0.78,
              ior: 1.52,
              thickness: 1.15,
              attenuationColor: new THREE.Color('#FF5A1A'),
              attenuationDistance: 1.35,
              clearcoat: 1.0,
              clearcoatRoughness: 0.05,
              envMapIntensity: 1.35,
            }
          : {
              color: '#FFCEB5',
              roughness: 0.09,
              metalness: 0.04,
              transparent: true,
              opacity: 0.44,
              ior: 1.52,
              reflectivity: 1.0,
              clearcoat: 1.0,
              clearcoatRoughness: 0.05,
              envMapIntensity: 1.45,
            }
      )
    );

    const orbSegs = this.quality.tier === 'performance' ? 32 : 44;
    this.orbMesh = new THREE.Mesh(
      this.trackGeo(new THREE.SphereGeometry(0.56, orbSegs, orbSegs)),
      outerGlassMat
    );
    this.orbMesh.position.set(3.35, 1.82, -2.35);
    this.orbMesh.castShadow = true;
    this.scene.add(this.orbMesh);

    this.orbCoreMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: '#FF7028',
        emissive: '#FF4500',
        emissiveIntensity: 1.65,
        roughness: 0.32,
        metalness: 0.12,
      })
    );
    this.orbCoreMesh = new THREE.Mesh(
      this.trackGeo(new THREE.SphereGeometry(0.27, 28, 28)),
      this.orbCoreMat
    );
    this.orbCoreMesh.position.copy(this.orbMesh.position);
    this.scene.add(this.orbCoreMesh);

    // Precision brushed-bronze & gunmetal orbital rings
    this.apertureGroup = new THREE.Group();
    this.apertureGroup.position.copy(this.orbMesh.position);
    const ringSegs = this.quality.tier === 'performance' ? 64 : 88;
    const outerRing = new THREE.Mesh(
      this.trackGeo(new THREE.TorusGeometry(0.84, 0.021, 20, ringSegs)),
      bronzeMat
    );
    outerRing.rotation.x = Math.PI * 0.28;
    outerRing.castShadow = true;
    const innerRing = new THREE.Mesh(
      this.trackGeo(new THREE.TorusGeometry(0.71, 0.014, 16, 72)),
      gunmetalMat
    );
    innerRing.rotation.y = Math.PI * 0.35;
    innerRing.castShadow = true;
    this.apertureGroup.add(outerRing, innerRing);
    this.scene.add(this.apertureGroup);

    // Foreground architectural monoliths (bevelled Nero Marquina bench + smooth travertine drum)
    const block1 = new THREE.Mesh(
      this.trackGeo(new RoundedBoxGeometry(1.22, 0.44, 0.86, 3, 0.045)),
      darkMarbleMat
    );
    block1.position.set(2.85, 0.22, 1.35);
    block1.rotation.y = 0.42;
    block1.castShadow = true;
    block1.receiveShadow = true;
    this.scene.add(block1);

    const block2 = new THREE.Mesh(
      this.trackGeo(new THREE.CylinderGeometry(0.46, 0.5, 0.36, 40)),
      travertineMat
    );
    block2.position.set(4.15, 0.18, 2.35);
    block2.castShadow = true;
    block2.receiveShadow = true;
    this.scene.add(block2);
  }

  private buildFloor(): void {
    const baseProps = {
      color: this.floorDarkColor.clone(),
      map: this.marbleMaps.map,
      normalMap: this.marbleMaps.normalMap,
      normalScale: new THREE.Vector2(0.32, 0.32),
      roughnessMap: this.marbleMaps.roughnessMap,
      roughness: 0.42,
      metalness: 0.06,
      envMapIntensity: 0.78,
    };

    this.floorMat = this.trackMat(
      this.quality.floorClearcoat > 0
        ? new THREE.MeshPhysicalMaterial({
            ...baseProps,
            clearcoat: this.quality.floorClearcoat,
            clearcoatRoughness: 0.26,
          })
        : new THREE.MeshStandardMaterial(baseProps)
    );

    const floor = new THREE.Mesh(this.trackGeo(new THREE.PlaneGeometry(76, 76)), this.floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    floor.receiveShadow = true;
    this.scene.add(floor);
  }

  private buildDivisionsWing(): void {
    const pillarMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: '#1E1C20',
        map: this.marbleMaps.map,
        normalMap: this.marbleMaps.normalMap,
        normalScale: new THREE.Vector2(0.3, 0.3),
        roughness: 0.46,
        metalness: 0.18,
      })
    );
    const ringMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: '#D86A34',
        emissive: '#FF5500',
        emissiveIntensity: 0.36,
        roughness: 0.28,
        metalness: 0.85,
      })
    );

    const sharedPillarGeo = this.trackGeo(new THREE.CylinderGeometry(0.28, 0.34, 3.2, 32));
    const sharedRingGeo = this.trackGeo(new THREE.TorusGeometry(0.48, 0.028, 18, 56));

    const positions: [number, number][] = [
      [-6.5, -2.5],
      [-5.1, -4.4],
      [-3.5, -5.8],
    ];

    positions.forEach(([x, z], idx) => {
      const pillar = new THREE.Mesh(sharedPillarGeo, pillarMat);
      pillar.position.set(x, 1.6, z);
      pillar.castShadow = true;
      pillar.receiveShadow = true;
      this.scene.add(pillar);

      const ring = new THREE.Mesh(sharedRingGeo, ringMat);
      ring.position.set(x, 3.55 + idx * 0.15, z);
      ring.rotation.x = Math.PI * 0.32;
      this.scene.add(ring);
      this.divisionRings.push(ring);
    });
  }

  private buildContactLounge(): void {
    const loungeMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: '#D5C7BC',
        map: this.travertineMaps.map,
        normalMap: this.travertineMaps.normalMap,
        normalScale: new THREE.Vector2(0.45, 0.45),
        roughness: 0.84,
        metalness: 0.03,
      })
    );
    const accentMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: '#C25828',
        roughness: 0.32,
        metalness: 0.82,
      })
    );

    // Instanced fluted colonnade (1 draw call instead of 12)
    const fluteGeo = this.trackGeo(new THREE.CylinderGeometry(0.18, 0.18, 6.4, 20));
    const flutes = new THREE.InstancedMesh(fluteGeo, loungeMat, 12);
    flutes.castShadow = true;
    flutes.receiveShadow = true;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 12; i++) {
      dummy.position.set(6.8 + i * 0.36, 3.2, -4.6);
      dummy.updateMatrix();
      flutes.setMatrixAt(i, dummy.matrix);
    }
    flutes.instanceMatrix.needsUpdate = true;
    this.scene.add(flutes);

    const plinth = new THREE.Mesh(
      this.trackGeo(new RoundedBoxGeometry(3.8, 0.32, 2.6, 2, 0.03)),
      loungeMat
    );
    plinth.position.set(8.8, 0.16, -2.1);
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    this.scene.add(plinth);

    const sculpture = new THREE.Mesh(
      this.trackGeo(new THREE.TorusKnotGeometry(0.44, 0.12, 96, 20)),
      accentMat
    );
    sculpture.position.set(8.8, 1.1, -2.1);
    sculpture.castShadow = true;
    this.scene.add(sculpture);
  }

  private getResponsivePreset(route: RouteId, aspect: number) {
    const base = CAMERA_PRESETS[route];
    if (aspect >= 1 || route !== 'index') {
      return base;
    }
    // Portrait framing: balance the central arch, stairs, and glass orb installation
    const portraitWeight = Math.min(1, 1 - aspect);
    return {
      ...base,
      position: [
        base.position[0] + 1.15 * portraitWeight,
        base.position[1],
        base.position[2] + 1.25 * portraitWeight,
      ] as [number, number, number],
      target: [
        base.target[0] + 1.85 * portraitWeight,
        base.target[1],
        base.target[2],
      ] as [number, number, number],
      fov: Math.min(56, base.fov + 12 * portraitWeight),
    };
  }

  public setRoute(route: RouteId): void {
    this.currentRoute = route;
    const preset = this.getResponsivePreset(route, this.aspect);
    this.routeTween?.kill();

    const targetBg =
      route === 'projects'
        ? new THREE.Color('#ECE8E2')
        : route === 'divisions'
          ? new THREE.Color('#111013')
          : route === 'contact'
            ? new THREE.Color('#1B1718')
            : new THREE.Color('#141215');

    const targetSkyHorizon =
      route === 'projects'
        ? new THREE.Color('#F2EFEA')
        : new THREE.Color('#4B372D');

    const targetSkyTop =
      route === 'projects'
        ? new THREE.Color('#DFDAD2')
        : new THREE.Color('#121014');

    const targetGallery = route === 'projects' ? 1 : 0;
    const dur = this.reducedMotion ? 0.01 : 1.35;

    const animState = {
      px: this.routeBasePos.x,
      py: this.routeBasePos.y,
      pz: this.routeBasePos.z,
      tx: this.routeBaseTarget.x,
      ty: this.routeBaseTarget.y,
      tz: this.routeBaseTarget.z,
      fov: this.routeFov,
      gal: this.galleryMix.value,
      br: this.bgColor.r,
      bg: this.bgColor.g,
      bb: this.bgColor.b,
    };

    this.routeTween = gsap.to(animState, {
      px: preset.position[0],
      py: preset.position[1],
      pz: preset.position[2],
      tx: preset.target[0],
      ty: preset.target[1],
      tz: preset.target[2],
      fov: preset.fov,
      gal: targetGallery,
      br: targetBg.r,
      bg: targetBg.g,
      bb: targetBg.b,
      duration: dur,
      ease: 'power3.inOut',
      onUpdate: () => {
        this.routeBasePos.set(animState.px, animState.py, animState.pz);
        this.routeBaseTarget.set(animState.tx, animState.ty, animState.tz);
        this.routeFov = animState.fov;
        this.galleryMix.value = animState.gal;
        this.bgColor.setRGB(animState.br, animState.bg, animState.bb);
        this.fogColor.copy(this.bgColor);
      },
    });

    gsap.to(this.skyMat.uniforms.uHorizonColor.value, {
      r: targetSkyHorizon.r,
      g: targetSkyHorizon.g,
      b: targetSkyHorizon.b,
      duration: dur,
      ease: 'power2.inOut',
    });
    gsap.to(this.skyMat.uniforms.uTopColor.value, {
      r: targetSkyTop.r,
      g: targetSkyTop.g,
      b: targetSkyTop.b,
      duration: dur,
      ease: 'power2.inOut',
    });
  }

  public setReducedMotion(reduced: boolean): void {
    this.reducedMotion = reduced;
  }

  private handleResize = (): void => {
    if (!this.container) return;
    const w = this.container.clientWidth;
    const h = Math.max(1, this.container.clientHeight);
    this.aspect = w / h;
    this.camera.aspect = this.aspect;

    if (!this.routeTween || !this.routeTween.isActive()) {
      const responsive = this.getResponsivePreset(this.currentRoute, this.aspect);
      this.routeBasePos.set(...responsive.position);
      this.routeBaseTarget.set(...responsive.target);
      this.routeFov = responsive.fov;
      this.camera.fov = this.routeFov;
    }

    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private animate = (): void => {
    if (this.disposed || document.hidden) return;
    this.rafId = requestAnimationFrame(this.animate);

    const dt = Math.min(this.clock.getDelta(), 0.05);
    if (!this.reducedMotion) {
      this.elapsed += dt;
    }
    const t = this.elapsed;

    // Frame-rate-independent exponential damping: 1 - exp(-lambda * dt)
    const pointerFactor = 1 - Math.exp(-6.5 * dt);
    const dragFactor = 1 - Math.exp(-8.0 * dt);
    const springFactor = 1 - Math.exp(-1.4 * dt);

    const p = this.pointerRef.current;
    if (p) {
      this.smoothPointer.x += (p.nx - this.smoothPointer.x) * pointerFactor;
      this.smoothPointer.y += (p.ny - this.smoothPointer.y) * pointerFactor;

      if (p.dragDeltaX !== 0 || p.dragDeltaY !== 0) {
        this.targetDragOffset.x = THREE.MathUtils.clamp(
          this.targetDragOffset.x - p.dragDeltaX * 0.0048,
          -1.9,
          1.9
        );
        this.targetDragOffset.y = THREE.MathUtils.clamp(
          this.targetDragOffset.y + p.dragDeltaY * 0.0032,
          -0.55,
          0.95
        );
        p.dragDeltaX = 0;
        p.dragDeltaY = 0;
      } else if (!p.isDragging) {
        this.targetDragOffset.multiplyScalar(1 - springFactor);
      }
    }

    this.dragOffset.lerp(this.targetDragOffset, dragFactor);

    const parallaxX = this.reducedMotion ? 0 : this.smoothPointer.x * 0.55;
    const parallaxY = this.reducedMotion ? 0 : this.smoothPointer.y * 0.25;

    const finalY = Math.max(0.85, this.routeBasePos.y + parallaxY + this.dragOffset.y);
    this.camera.position.set(
      this.routeBasePos.x + parallaxX + this.dragOffset.x,
      finalY,
      this.routeBasePos.z
    );
    this.camera.lookAt(
      this.routeBaseTarget.x + parallaxX * 0.25,
      this.routeBaseTarget.y + parallaxY * 0.14,
      this.routeBaseTarget.z
    );

    if (Math.abs(this.camera.fov - this.routeFov) > 0.02) {
      this.camera.fov = this.routeFov;
      this.camera.updateProjectionMatrix();
    }

    this.scene.background = this.bgColor;
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.copy(this.fogColor);
    }

    // Only update floor finish when galleryMix changes (zero per-frame work when idle)
    if (Math.abs(this.galleryMix.value - this.lastGalleryMix) > 0.001) {
      this.lastGalleryMix = this.galleryMix.value;
      this.floorMat.color.copy(this.floorDarkColor).lerp(this.floorLightColor, this.galleryMix.value);
      this.floorMat.roughness = THREE.MathUtils.lerp(0.42, 0.88, this.galleryMix.value);
    }

    if (!this.reducedMotion) {
      const bob = Math.sin(t * 0.85) * 0.048;
      this.orbMesh.position.y = 1.82 + bob;
      this.orbCoreMesh.position.y = 1.82 + bob;
      this.apertureGroup.position.y = 1.82 + bob;
      this.apertureGroup.rotation.z = t * 0.22;
      this.apertureGroup.rotation.y = Math.sin(t * 0.4) * 0.35;
      this.orbCoreMat.emissiveIntensity = 1.5 + Math.sin(t * 1.4) * 0.25;
      this.divisionRings.forEach((ring, i) => {
        ring.rotation.z = t * (0.35 + i * 0.14);
        ring.rotation.y = Math.sin(t * 0.55 + i) * 0.35;
      });
    }

    this.renderer.render(this.scene, this.camera);
  };

  public dispose(): void {
    this.disposed = true;
    this.routeTween?.kill();
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.handleContextRestored);
    this.geometriesToDispose.forEach((g) => g.dispose());
    this.materialsToDispose.forEach((m) => m.dispose());
    this.envRenderTarget?.dispose();
    this.travertineMaps.dispose();
    this.marbleMaps.dispose();
    this.lightShaftTex.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
