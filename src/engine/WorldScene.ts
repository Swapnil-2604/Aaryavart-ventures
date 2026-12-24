import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import gsap from 'gsap';
import { CAMERA_PRESETS } from '../config/motion';
import type { RouteId } from '../config/tokens';
import type { PointerState } from '../hooks/usePointer';
import {
  createAcousticWallMaps,
  createChromaFabricMaps,
  createLightShaftTexture,
  createStudioFloorMaps,
  type PbrTextureSet,
} from './proceduralTextures';

export type QualityTier = 'high' | 'balanced' | 'performance';

interface QualityProfile {
  tier: QualityTier;
  maxDpr: number;
  antialias: boolean;
  shadowSize: number;
  anisotropy: number;
}

const QUALITY_PROFILES: Record<QualityTier, QualityProfile> = {
  high: {
    tier: 'high',
    maxDpr: 1.75,
    antialias: true,
    shadowSize: 2048,
    anisotropy: 4,
  },
  balanced: {
    tier: 'balanced',
    maxDpr: 1.5,
    antialias: true,
    shadowSize: 1024,
    anisotropy: 2,
  },
  performance: {
    tier: 'performance',
    maxDpr: 1.25,
    antialias: false,
    shadowSize: 1024,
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
    // Ignore probe errors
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
  private floorMat!: THREE.MeshStandardMaterial;
  private recLedMat!: THREE.MeshStandardMaterial;
  private divisionRings: THREE.Mesh[] = [];

  private bgColor = new THREE.Color('#0E1012');
  private fogColor = new THREE.Color('#131718');
  private floorDarkColor = new THREE.Color('#17181B');
  private floorLightColor = new THREE.Color('#EAE5DE');
  private galleryMix = { value: 0 };
  private lastGalleryMix = -1;

  private envRenderTarget: THREE.WebGLRenderTarget | null = null;
  private floorMaps: PbrTextureSet;
  private chromaMaps: PbrTextureSet;
  private acousticMaps: PbrTextureSet;
  private lightShaftTex: THREE.CanvasTexture;
  private loadedTextures: THREE.Texture[] = [];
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
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;

    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.handleContextRestored);

    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = this.bgColor.clone();
    this.scene.fog = new THREE.FogExp2('#131718', 0.03);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRenderTarget = pmrem.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRenderTarget.texture;
    this.scene.environmentIntensity = 0.42;
    roomEnv.dispose();
    pmrem.dispose();

    this.aspect = container.clientWidth / Math.max(1, container.clientHeight);
    const initialPreset = this.getResponsivePreset('index', this.aspect);
    this.routeBasePos.set(...initialPreset.position);
    this.routeBaseTarget.set(...initialPreset.target);
    this.routeFov = initialPreset.fov;

    this.camera = new THREE.PerspectiveCamera(this.routeFov, this.aspect, 0.1, 90);
    this.camera.position.copy(this.routeBasePos);
    this.camera.lookAt(this.routeBaseTarget);

    const maxAniso = Math.min(this.quality.anisotropy, this.renderer.capabilities.getMaxAnisotropy());
    this.floorMaps = createStudioFloorMaps(7, 7);
    this.chromaMaps = createChromaFabricMaps(1, 1);
    this.acousticMaps = createAcousticWallMaps(5, 2);
    this.floorMaps.map.anisotropy = maxAniso;
    this.chromaMaps.map.anisotropy = maxAniso;
    this.acousticMaps.map.anisotropy = maxAniso;
    this.lightShaftTex = createLightShaftTexture();

    const texLoader = new THREE.TextureLoader();
    const loadPhoto = (url: string): THREE.Texture => {
      const tex = texLoader.load(url, () => {
        if (!this.disposed) {
          this.renderer.render(this.scene, this.camera);
        }
      });
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      this.loadedTextures.push(tex);
      return tex;
    };

    this.buildSkyDome();
    this.buildLights();
    this.buildStudioShell();
    this.buildInterviewArrangement(loadPhoto);
    this.buildForegroundCameras(loadPhoto);
    this.buildDivisionsWing();
    this.buildContactBay();

    window.addEventListener('resize', this.handleResize);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);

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
          uTopColor: { value: new THREE.Color('#0B0D0F') },
          uHorizonColor: { value: new THREE.Color('#1E2627') },
          uBottomColor: { value: new THREE.Color('#0E1012') },
        },
      })
    );
    const sky = new THREE.Mesh(this.trackGeo(new THREE.SphereGeometry(55, 20, 14)), this.skyMat);
    this.scene.add(sky);
  }

  private buildLights(): void {
    const hemi = new THREE.HemisphereLight('#DCD8D2', '#121516', 0.68);
    this.scene.add(hemi);

    // Primary studio softbox key light (static shadow map)
    const keyLight = new THREE.DirectionalLight('#FFF1E2', 2.25);
    keyLight.position.set(-4.2, 6.0, 5.4);
    keyLight.castShadow = true;
    const shadowSize = this.quality.shadowSize;
    keyLight.shadow.mapSize.set(shadowSize, shadowSize);
    keyLight.shadow.camera.near = 1.0;
    keyLight.shadow.camera.far = 24;
    const d = 8.5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0003;
    keyLight.shadow.normalBias = 0.025;
    this.scene.add(keyLight);

    // Cool-neutral right fill light
    const rightFill = new THREE.PointLight('#E6EEFF', 1.25, 14, 1.4);
    rightFill.position.set(2.8, 2.7, 1.4);
    this.scene.add(rightFill);

    // Left warm white lamp practical glow
    const leftLampGlow = new THREE.PointLight('#FFE2B8', 1.35, 5.5, 1.8);
    leftLampGlow.position.set(-2.3, 1.35, -3.15);
    this.scene.add(leftLampGlow);

    // Right warm orange-shaded floor lamp practical glow
    const rightLampGlow = new THREE.PointLight('#FF5500', 1.85, 6.0, 1.8);
    rightLampGlow.position.set(1.85, 1.45, -3.15);
    this.scene.add(rightLampGlow);
  }

  private buildStudioShell(): void {
    // Dark charcoal studio perimeter floor
    this.floorMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: this.floorDarkColor.clone(),
        map: this.floorMaps.map,
        normalMap: this.floorMaps.normalMap,
        normalScale: new THREE.Vector2(0.32, 0.32),
        roughnessMap: this.floorMaps.roughnessMap,
        roughness: 0.68,
        metalness: 0.06,
        envMapIntensity: 0.55,
      })
    );
    const floor = new THREE.Mesh(this.trackGeo(new THREE.PlaneGeometry(76, 76)), this.floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    // Green studio carpet flooring matching the actual Aaryavart interview room
    const greenCarpetMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: '#1D6B38',
        roughnessMap: this.floorMaps.roughnessMap,
        roughness: 0.94,
        metalness: 0.0,
      })
    );
    const studioCarpet = new THREE.Mesh(
      this.trackGeo(new THREE.PlaneGeometry(10.8, 5.4)),
      greenCarpetMat
    );
    studioCarpet.rotation.x = -Math.PI / 2;
    studioCarpet.position.set(0, 0.004, -1.65);
    studioCarpet.receiveShadow = true;
    this.scene.add(studioCarpet);

    // Draped 3D chroma-green curtain along left bay
    const chromaMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: '#1E8242',
        map: this.chromaMaps.map,
        normalMap: this.chromaMaps.normalMap,
        normalScale: new THREE.Vector2(0.78, 0.78),
        roughnessMap: this.chromaMaps.roughnessMap,
        roughness: 0.92,
        metalness: 0.0,
        side: THREE.DoubleSide,
      })
    );

    const curtainGeo = this.trackGeo(new THREE.PlaneGeometry(4.6, 4.5, 32, 2));
    const posAttr = curtainGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const zFold = Math.sin(x * 4.4) * 0.085 + Math.cos(x * 8.8) * 0.03;
      posAttr.setZ(i, zFold);
    }
    curtainGeo.computeVertexNormals();

    const curtain = new THREE.Mesh(curtainGeo, chromaMat);
    curtain.position.set(-4.35, 2.25, -1.85);
    curtain.rotation.y = Math.PI * 0.34;
    curtain.castShadow = true;
    curtain.receiveShadow = true;
    this.scene.add(curtain);

    // Dark teal/grey studio back wall matching the actual interview studio photograph
    const tealWallMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: '#2B3839',
        map: this.acousticMaps.map,
        normalMap: this.acousticMaps.normalMap,
        normalScale: new THREE.Vector2(0.28, 0.28),
        roughness: 0.88,
        metalness: 0.03,
      })
    );
    const backWall = new THREE.Mesh(
      this.trackGeo(new THREE.BoxGeometry(10.6, 5.2, 0.28)),
      tealWallMat
    );
    backWall.position.set(0.4, 2.6, -3.95);
    backWall.receiveShadow = true;
    this.scene.add(backWall);

    // Left terracotta/burgundy accent wall strip (from reference photo left wall)
    const terracottaWallMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: '#5E2A24', roughness: 0.88, metalness: 0.02 })
    );
    const leftAccentWall = new THREE.Mesh(
      this.trackGeo(new THREE.BoxGeometry(1.6, 5.2, 0.3)),
      terracottaWallMat
    );
    leftAccentWall.position.set(-3.9, 2.6, -3.88);
    leftAccentWall.receiveShadow = true;
    this.scene.add(leftAccentWall);

    // Right dark teal wall + warm wooden acoustic slat panel (from reference photo right wall)
    const rightWall = new THREE.Mesh(
      this.trackGeo(new THREE.BoxGeometry(0.28, 5.2, 7.2)),
      tealWallMat
    );
    rightWall.position.set(5.4, 2.6, -0.8);
    rightWall.receiveShadow = true;
    this.scene.add(rightWall);

    const woodSlatMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: '#68442E', roughness: 0.8, metalness: 0.04 })
    );
    const woodPanel = new THREE.Mesh(
      this.trackGeo(new THREE.BoxGeometry(0.95, 3.6, 0.06)),
      woodSlatMat
    );
    woodPanel.position.set(3.45, 1.9, -3.76);
    this.scene.add(woodPanel);

    // Distinctive white asymmetrical window-frame architectural feature on back wall
    const frameMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: '#DDDAD4', roughness: 0.55, metalness: 0.05 })
    );
    const frameGroup = new THREE.Group();
    frameGroup.position.set(-0.35, 1.85, -3.78);
    const barThickness = 0.045;
    const barDepth = 0.04;
    const bars: [number, number, number, number][] = [
      // [x, y, w, h]
      [-1.05, 0, barThickness, 2.35],
      [1.05, 0, barThickness, 2.35],
      [0, 1.15, 2.14, barThickness],
      [0, -1.15, 2.14, barThickness],
      [-0.12, 0.35, barThickness, 1.56],
      [0.35, -0.45, barThickness, 1.4],
      [-0.58, -0.15, 0.94, barThickness],
      [0.46, 0.25, 1.18, barThickness],
      [0.0, -0.78, 2.1, barThickness],
    ];
    bars.forEach(([bx, by, bw, bh]) => {
      const bar = new THREE.Mesh(
        this.trackGeo(new THREE.BoxGeometry(bw, bh, barDepth)),
        frameMat
      );
      bar.position.set(bx, by, 0);
      bar.castShadow = true;
      frameGroup.add(bar);
    });
    this.scene.add(frameGroup);

    // Overhead studio ceiling lighting grid (InstancedMesh)
    const railMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: '#16181A', roughness: 0.4, metalness: 0.85 })
    );
    const gridBeamGeo = this.trackGeo(new THREE.BoxGeometry(12.0, 0.06, 0.06));
    const gridBeams = new THREE.InstancedMesh(gridBeamGeo, railMat, 6);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 6; i++) {
      dummy.position.set(0.4, 4.65, -3.5 + i * 1.15);
      dummy.updateMatrix();
      gridBeams.setMatrixAt(i, dummy.matrix);
    }
    gridBeams.instanceMatrix.needsUpdate = true;
    this.scene.add(gridBeams);

    // Warm decorative studio lamps (left white lamp & right orange-shaded floor lamp)
    const warmShadeMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: '#FFF2DF',
        emissive: '#FFD29E',
        emissiveIntensity: 1.35,
        roughness: 0.6,
      })
    );
    const orangeShadeMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: '#E84A1A',
        emissive: '#FF4500',
        emissiveIntensity: 1.5,
        roughness: 0.5,
      })
    );

    const leftLamp = new THREE.Mesh(
      this.trackGeo(new THREE.CylinderGeometry(0.14, 0.17, 0.28, 18)),
      warmShadeMat
    );
    leftLamp.position.set(-2.35, 1.25, -3.25);
    this.scene.add(leftLamp);

    const rightLampPole = new THREE.Mesh(
      this.trackGeo(new THREE.CylinderGeometry(0.018, 0.022, 1.45, 10)),
      railMat
    );
    rightLampPole.position.set(1.85, 0.725, -3.25);
    this.scene.add(rightLampPole);

    const rightLampShade = new THREE.Mesh(
      this.trackGeo(new THREE.CylinderGeometry(0.12, 0.22, 0.28, 18)),
      orangeShadeMat
    );
    rightLampShade.position.set(1.85, 1.48, -3.25);
    this.scene.add(rightLampShade);

    // Soft studio overhead light beam
    const beamMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        map: this.lightShaftTex,
        transparent: true,
        opacity: 0.13,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const beam = new THREE.Mesh(this.trackGeo(new THREE.PlaneGeometry(2.6, 4.6)), beamMat);
    beam.position.set(-0.6, 2.35, -1.6);
    beam.rotation.set(0.2, -0.3, -0.25);
    this.scene.add(beam);
  }

  private buildInterviewArrangement(loadPhoto: (url: string) => THREE.Texture): void {
    const shadowDiscMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: '#050806',
        transparent: true,
        opacity: 0.44,
        depthWrite: false,
      })
    );

    // 1. Two Blue Upholstered Interview Armchairs with wooden legs (real cutout from user asset)
    const chairTex = loadPhoto('/assets/studio-props/blue-chair-cutout.png');
    const chairMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        map: chairTex,
        color: '#DCD6D0',
        transparent: true,
        alphaTest: 0.15,
        roughness: 0.8,
        metalness: 0.02,
        side: THREE.DoubleSide,
      })
    );

    const addChair = (x: number, z: number, rotY: number, mirrorX: boolean) => {
      const group = new THREE.Group();
      group.position.set(x, 0, z);
      group.rotation.y = rotY;

      const contact = new THREE.Mesh(
        this.trackGeo(new THREE.CircleGeometry(0.55, 24)),
        shadowDiscMat
      );
      contact.rotation.x = -Math.PI / 2;
      contact.position.y = 0.006;
      group.add(contact);

      // blue-chair-cutout.png is 573x666 (aspect = 0.86)
      const plane = new THREE.Mesh(
        this.trackGeo(new THREE.PlaneGeometry(1.12, 1.3)),
        chairMat
      );
      plane.position.y = 0.65;
      if (mirrorX) {
        plane.scale.x = -1;
      }
      group.add(plane);
      this.scene.add(group);
    };

    // Positioned opposite each other on the green studio floor
    addChair(-1.42, -2.05, 0.24, false);
    addChair(1.42, -2.05, -0.24, true);

    // 2. Small Square Centre Table / Ottoman between the chairs (real cutout)
    const ottomanTex = loadPhoto('/assets/studio-props/centre-ottoman-cutout.png');
    const ottomanMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        map: ottomanTex,
        color: '#DFD8D0',
        transparent: true,
        alphaTest: 0.15,
        roughness: 0.82,
        metalness: 0.02,
        side: THREE.DoubleSide,
      })
    );

    const ottomanShadow = new THREE.Mesh(
      this.trackGeo(new THREE.CircleGeometry(0.48, 24)),
      shadowDiscMat
    );
    ottomanShadow.rotation.x = -Math.PI / 2;
    ottomanShadow.position.set(0, 0.006, -1.92);
    this.scene.add(ottomanShadow);

    // centre-ottoman-cutout.png is 688x382 (aspect = 1.80)
    const ottomanPlane = new THREE.Mesh(
      this.trackGeo(new THREE.PlaneGeometry(0.92, 0.51)),
      ottomanMat
    );
    ottomanPlane.position.set(0, 0.26, -1.92);
    this.scene.add(ottomanPlane);

    // 3. Two Podcast Microphones on Adjustable Stands positioned between the chairs
    const micTex = loadPhoto('/assets/studio-props/podcast-mic-stand-cutout.png');
    const micMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        map: micTex,
        color: '#D8D2CA',
        transparent: true,
        alphaTest: 0.15,
        roughness: 0.72,
        metalness: 0.08,
        side: THREE.DoubleSide,
      })
    );

    const addTableMic = (x: number, z: number, mirrorX: boolean) => {
      // podcast-mic-stand-cutout.png is 523x787 (aspect = 0.665)
      const micPlane = new THREE.Mesh(
        this.trackGeo(new THREE.PlaneGeometry(0.42, 0.63)),
        micMat
      );
      micPlane.position.set(x, 0.76, z);
      if (mirrorX) {
        micPlane.scale.x = -1;
      }
      this.scene.add(micPlane);
    };

    addTableMic(-0.24, -1.84, false);
    addTableMic(0.24, -1.84, true);
  }

  private buildForegroundCameras(loadPhoto: (url: string) => THREE.Texture): void {
    const matteMetalMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: '#18181D', roughness: 0.36, metalness: 0.84 })
    );
    this.recLedMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: '#FF2A1A',
        emissive: '#FF2200',
        emissiveIntensity: 2.0,
        roughness: 0.2,
      })
    );

    const shadowDiscGeo = this.trackGeo(new THREE.CircleGeometry(0.42, 24));
    const shadowDiscMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: '#050507',
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      })
    );

    // Real transparent PNG cutout: Panasonic DVCPRO50 cinema/broadcast camera on Manfrotto 510 fluid head (CC0)
    const camTex = loadPhoto('/assets/studio-props/cinema-camera-cutout.png');
    const camCutoutMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        map: camTex,
        color: '#CCC4BC',
        transparent: true,
        alphaTest: 0.14,
        roughness: 0.78,
        metalness: 0.05,
        side: THREE.DoubleSide,
      })
    );

    const addCameraRig = (
      x: number,
      z: number,
      rotY: number,
      mirrorX: boolean,
      tripodH: number
    ) => {
      const rig = new THREE.Group();
      rig.position.set(x, 0, z);
      rig.rotation.y = rotY;

      const contact = new THREE.Mesh(shadowDiscGeo, shadowDiscMat);
      contact.rotation.x = -Math.PI / 2;
      contact.position.y = 0.006;
      rig.add(contact);

      const legGeo = this.trackGeo(new THREE.CylinderGeometry(0.013, 0.009, tripodH * 1.08, 10));
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3;
        const leg = new THREE.Mesh(legGeo, matteMetalMat);
        leg.position.set(Math.sin(a) * 0.22, tripodH * 0.48, Math.cos(a) * 0.22);
        leg.rotation.z = Math.sin(a) * 0.24;
        leg.rotation.x = -Math.cos(a) * 0.24;
        leg.castShadow = true;
        rig.add(leg);
      }

      const centerCol = new THREE.Mesh(
        this.trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 0.22, 12)),
        matteMetalMat
      );
      centerCol.position.y = tripodH * 0.96;
      rig.add(centerCol);

      const camPlane = new THREE.Mesh(
        this.trackGeo(new THREE.PlaneGeometry(0.72, 0.48)),
        camCutoutMat
      );
      camPlane.position.set(0, tripodH + 0.21, 0);
      if (mirrorX) {
        camPlane.scale.x = -1;
      }
      rig.add(camPlane);

      const tally = new THREE.Mesh(
        this.trackGeo(new THREE.SphereGeometry(0.011, 10, 10)),
        this.recLedMat
      );
      tally.position.set(mirrorX ? 0.068 : -0.068, tripodH + 0.27, 0.015);
      rig.add(tally);

      this.scene.add(rig);
    };

    addCameraRig(-2.55, 0.55, 0.5, false, 0.76);
    addCameraRig(2.55, 0.48, -0.5, true, 0.74);
  }

  private buildDivisionsWing(): void {
    const trapMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: '#1E1E24', roughness: 0.88, metalness: 0.08 })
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

    const trapGeo = this.trackGeo(new RoundedBoxGeometry(0.55, 3.2, 0.45, 2, 0.03));
    const ringGeo = this.trackGeo(new THREE.TorusGeometry(0.38, 0.022, 16, 48));

    const positions: [number, number][] = [
      [-8.2, -2.6],
      [-7.0, -4.4],
      [-5.6, -5.8],
    ];

    positions.forEach(([x, z], idx) => {
      const trap = new THREE.Mesh(trapGeo, trapMat);
      trap.position.set(x, 1.6, z);
      trap.castShadow = true;
      trap.receiveShadow = true;
      this.scene.add(trap);

      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.set(x, 3.45 + idx * 0.14, z);
      ring.rotation.x = Math.PI * 0.32;
      this.scene.add(ring);
      this.divisionRings.push(ring);
    });
  }

  private buildContactBay(): void {
    const caseMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: '#1B1B20', roughness: 0.52, metalness: 0.45 })
    );
    const bronzeMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: '#B8724B', roughness: 0.3, metalness: 0.88 })
    );

    const table = new THREE.Mesh(
      this.trackGeo(new RoundedBoxGeometry(3.4, 0.28, 2.2, 2, 0.03)),
      caseMat
    );
    table.position.set(8.6, 0.14, -2.0);
    table.castShadow = true;
    table.receiveShadow = true;
    this.scene.add(table);

    const pelicanCase = new THREE.Mesh(
      this.trackGeo(new RoundedBoxGeometry(1.15, 0.52, 0.82, 3, 0.04)),
      caseMat
    );
    pelicanCase.position.set(8.6, 0.54, -2.0);
    pelicanCase.castShadow = true;
    this.scene.add(pelicanCase);

    const accentReel = new THREE.Mesh(
      this.trackGeo(new THREE.TorusGeometry(0.36, 0.045, 16, 48)),
      bronzeMat
    );
    accentReel.position.set(8.6, 1.18, -2.0);
    accentReel.rotation.x = Math.PI * 0.22;
    this.scene.add(accentReel);
  }

  private getResponsivePreset(route: RouteId, aspect: number) {
    const base = CAMERA_PRESETS[route];
    if (aspect >= 1 || route !== 'index') {
      return base;
    }
    const portraitWeight = Math.min(1, 1 - aspect);
    const isNarrowMobile = aspect < 0.65;
    return {
      ...base,
      position: [
        base.position[0],
        base.position[1] + (isNarrowMobile ? 0.05 : 0.0),
        base.position[2] + (isNarrowMobile ? 1.65 : 1.05 * portraitWeight),
      ] as [number, number, number],
      target: [
        base.target[0],
        base.target[1] - (isNarrowMobile ? 0.12 : 0.08 * portraitWeight),
        base.target[2] - 0.1,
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
          ? new THREE.Color('#0E0E12')
          : route === 'contact'
            ? new THREE.Color('#131215')
            : new THREE.Color('#0E1012');

    const targetSkyHorizon =
      route === 'projects'
        ? new THREE.Color('#F2EFEA')
        : new THREE.Color('#1E2627');

    const targetSkyTop =
      route === 'projects'
        ? new THREE.Color('#DFDAD2')
        : new THREE.Color('#0B0D0F');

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

    if (Math.abs(this.galleryMix.value - this.lastGalleryMix) > 0.001) {
      this.lastGalleryMix = this.galleryMix.value;
      this.floorMat.color.copy(this.floorDarkColor).lerp(this.floorLightColor, this.galleryMix.value);
      this.floorMat.roughness = THREE.MathUtils.lerp(0.68, 0.9, this.galleryMix.value);
    }

    if (!this.reducedMotion) {
      this.recLedMat.emissiveIntensity = 1.4 + Math.sin(t * 3.2) * 0.9;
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
    this.loadedTextures.forEach((t) => t.dispose());
    this.envRenderTarget?.dispose();
    this.floorMaps.dispose();
    this.chromaMaps.dispose();
    this.acousticMaps.dispose();
    this.lightShaftTex.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
