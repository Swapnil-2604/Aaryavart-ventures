import * as THREE from 'three';
import gsap from 'gsap';
import { CAMERA_PRESETS } from '../config/motion';
import type { RouteId } from '../config/tokens';
import type { PointerState } from '../hooks/usePointer';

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

const WATER_VERTEX_SHADER = `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const WATER_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform vec3 uBaseColor;
  uniform vec3 uSkyColor;
  uniform vec3 uAccentColor;
  uniform float uGalleryMix;
  uniform vec2 uPointer;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  float wave(vec2 p, float t) {
    float w = sin(p.x * 1.9 + t * 0.95) * cos(p.y * 1.5 - t * 0.75);
    w += 0.45 * sin(p.x * 3.8 - t * 1.3 + p.y * 2.1);
    w += 0.2 * cos(p.x * 6.8 + p.y * 5.2 + t * 1.7);
    return w;
  }

  void main() {
    vec2 p = vWorldPos.xz * 0.52;
    float eps = 0.07;
    float h0 = wave(p, uTime);
    float hx = wave(p + vec2(eps, 0.0), uTime);
    float hz = wave(p + vec2(0.0, eps), uTime);
    vec3 normal = normalize(vec3(h0 - hx, 0.56, h0 - hz));

    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 3.6);

    // Subtle contact ambient occlusion near stairs and plinths
    float stairAO = smoothstep(0.4, 2.8, length(vWorldPos.xz - vec2(-0.2, -1.6)));
    float plinthAO = smoothstep(0.6, 3.2, length(vWorldPos.xz - vec2(3.1, -2.5)));
    float ao = mix(0.58, 1.0, min(stairAO, plinthAO));

    // Subtle pointer ripple highlight
    float distToPointer = length(vWorldPos.xz - vec2(uPointer.x * 3.2, -uPointer.y * 2.2));
    float ripple = exp(-distToPointer * 0.55) * 0.14;

    vec3 col = mix(uBaseColor, uSkyColor, clamp(fresnel * 0.55 + 0.08, 0.0, 1.0)) * ao;

    // Controlled terracotta/orange reflection near focal sculpture
    float orbGlow = exp(-length(vWorldPos.xz - vec2(3.35, -2.3)) * 0.52);
    col += uAccentColor * (orbGlow * 0.18 + ripple * 0.28);

    // Smoothly transition floor to matte alabaster in Projects gallery
    col = mix(col, vec3(0.93, 0.91, 0.89), uGalleryMix * 0.92);

    float dist = length(vWorldPos.xz);
    float alpha = smoothstep(34.0, 10.0, dist);
    gl_FragColor = vec4(col, alpha * 0.96);
  }
`;

const ORB_VERTEX_SHADER = `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  uniform float uTime;
  void main() {
    vec3 pos = position + normal * (sin(position.y * 3.5 + uTime * 1.1) * 0.008);
    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const ORB_FRAGMENT_SHADER = `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  uniform float uTime;
  uniform vec3 uAccent;
  void main() {
    float fresnel = pow(1.0 - max(dot(vNormal, vViewDir), 0.0), 2.2);
    vec3 terracotta = vec3(0.42, 0.22, 0.16);
    vec3 warmStone = vec3(0.76, 0.64, 0.56);
    vec3 base = mix(terracotta, warmStone, 0.45 + 0.35 * sin(vNormal.y * 2.4 + uTime * 0.6));
    vec3 col = mix(base, uAccent, fresnel * 0.78);
    col += uAccent * fresnel * 0.22;
    gl_FragColor = vec4(col, 1.0);
  }
`;

function createMineralTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4500; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const v = 105 + Math.floor(Math.random() * 50);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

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

  private routeBasePos = new THREE.Vector3(...CAMERA_PRESETS.index.position);
  private routeBaseTarget = new THREE.Vector3(...CAMERA_PRESETS.index.target);
  private routeFov = CAMERA_PRESETS.index.fov;
  private currentRoute: RouteId = 'index';
  private aspect = 1;
  private wheelDolly = 0;
  private targetWheelDolly = 0;

  private smoothPointer = new THREE.Vector2(0, 0);
  private dragOffset = new THREE.Vector2(0, 0);
  private targetDragOffset = new THREE.Vector2(0, 0);

  private skyMat!: THREE.ShaderMaterial;
  private waterMat!: THREE.ShaderMaterial;
  private orbMat!: THREE.ShaderMaterial;
  private orbMesh!: THREE.Mesh;
  private apertureGroup!: THREE.Group;
  private motes!: THREE.Points;
  private divisionRings: THREE.Mesh[] = [];

  private bgColor = new THREE.Color('#141215');
  private fogColor = new THREE.Color('#1C1719');
  private galleryMix = { value: 0 };

  private mineralTex: THREE.CanvasTexture;
  private routeTween: gsap.core.Tween | null = null;

  constructor(
    container: HTMLElement,
    pointerRef: React.RefObject<PointerState>,
    reducedMotion: boolean,
    onReady?: () => void
  ) {
    this.container = container;
    this.pointerRef = pointerRef;
    this.reducedMotion = reducedMotion;

    const isMobile = window.innerWidth < 768;
    this.renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.25 : 1.75));
    this.renderer.setSize(container.clientWidth, Math.max(1, container.clientHeight));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.96;

    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.handleContextRestored);

    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = this.bgColor.clone();
    this.scene.fog = new THREE.FogExp2('#1C1719', 0.036);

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

    this.mineralTex = createMineralTexture();

    this.buildSkyDome();
    this.buildLights();
    this.buildArchitecture();
    this.buildWater();
    this.buildDivisionsWing();
    this.buildContactLounge();
    this.buildMotes();

    window.addEventListener('resize', this.handleResize);
    window.addEventListener('wheel', this.handleWheel, { passive: true });

    // Render first frame synchronously so canvas is ready behind loader
    this.renderer.render(this.scene, this.camera);
    onReady?.();

    this.animate();
  }

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
    cancelAnimationFrame(this.rafId);
  };

  private handleContextRestored = (): void => {
    if (!this.disposed) {
      this.animate();
    }
  };

  private buildSkyDome(): void {
    this.skyMat = new THREE.ShaderMaterial({
      vertexShader: SKY_VERTEX_SHADER,
      fragmentShader: SKY_FRAGMENT_SHADER,
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTopColor: { value: new THREE.Color('#0E0D10') },
        uHorizonColor: { value: new THREE.Color('#423029') },
        uBottomColor: { value: new THREE.Color('#141215') },
      },
    });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(55, 24, 16), this.skyMat);
    this.scene.add(sky);
  }

  private buildLights(): void {
    const hemi = new THREE.HemisphereLight('#EADAD0', '#1A1618', 0.95);
    this.scene.add(hemi);

    // Cinematic tungsten directional key light
    const sun = new THREE.DirectionalLight('#FFE4CC', 1.85);
    sun.position.set(6.5, 10.5, 6.5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 32;
    const d = 13;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0005;
    this.scene.add(sun);

    // Controlled terracotta rim light off-center
    const orangeRim = new THREE.PointLight('#FF5500', 1.8, 11, 1.8);
    orangeRim.position.set(3.35, 2.3, -2.0);
    this.scene.add(orangeRim);
  }

  private createArchWall(
    width: number,
    height: number,
    archWidth: number,
    archHeight: number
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

    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.48,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 3,
    });
  }

  private buildArchitecture(): void {
    const sandstoneMat = new THREE.MeshStandardMaterial({
      color: '#C7B8AC',
      roughness: 0.88,
      metalness: 0.03,
      bumpMap: this.mineralTex,
      bumpScale: 0.015,
      roughnessMap: this.mineralTex,
    });

    const obsidianMat = new THREE.MeshStandardMaterial({
      color: '#1C1A1D',
      roughness: 0.72,
      metalness: 0.18,
      bumpMap: this.mineralTex,
      bumpScale: 0.01,
    });

    const bronzeMat = new THREE.MeshStandardMaterial({
      color: '#B85A32',
      roughness: 0.34,
      metalness: 0.78,
    });

    // Main back architectural wall with portal & beveled cornice
    const backWall = new THREE.Mesh(this.createArchWall(11.5, 6.8, 2.1, 4.5), sandstoneMat);
    backWall.position.set(0.4, 0, -4.5);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    this.scene.add(backWall);

    const cornice = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.24, 0.68), obsidianMat);
    cornice.position.set(0.4, 6.82, -4.26);
    cornice.castShadow = true;
    this.scene.add(cornice);

    // Left angled colonnade arches
    const arch1 = new THREE.Mesh(this.createArchWall(3.8, 6.4, 1.65, 4.1), sandstoneMat);
    arch1.position.set(-4.8, 0, -1.3);
    arch1.rotation.y = Math.PI * 0.36;
    arch1.castShadow = true;
    arch1.receiveShadow = true;
    this.scene.add(arch1);

    const arch2 = new THREE.Mesh(this.createArchWall(3.8, 6.4, 1.65, 3.8), sandstoneMat);
    arch2.position.set(-3.45, 0, -3.95);
    arch2.rotation.y = Math.PI * 0.36;
    arch2.castShadow = true;
    arch2.receiveShadow = true;
    this.scene.add(arch2);

    // Stepped amphitheater stairs descending into courtyard
    for (let i = 0; i < 6; i++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(3.4 - i * 0.12, 0.22, 0.56), sandstoneMat);
      step.position.set(-0.2, 0.1 + i * 0.2, -1.2 - i * 0.46);
      step.castShadow = true;
      step.receiveShadow = true;
      this.scene.add(step);
    }

    // Off-center right plinth & Aaryavart Kinetic Aperture Monolith (keeps hero text clear)
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.15, 2.3), sandstoneMat);
    ledge.position.set(3.2, 0.57, -2.7);
    ledge.castShadow = true;
    ledge.receiveShadow = true;
    this.scene.add(ledge);

    this.orbMat = new THREE.ShaderMaterial({
      vertexShader: ORB_VERTEX_SHADER,
      fragmentShader: ORB_FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uAccent: { value: new THREE.Color('#FF5500') },
      },
    });
    this.orbMesh = new THREE.Mesh(new THREE.SphereGeometry(0.56, 48, 48), this.orbMat);
    this.orbMesh.position.set(3.35, 1.78, -2.35);
    this.orbMesh.castShadow = true;
    this.scene.add(this.orbMesh);

    // Kinetic brushed-bronze aperture rings orbiting the focal sphere
    this.apertureGroup = new THREE.Group();
    this.apertureGroup.position.copy(this.orbMesh.position);
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.024, 16, 64), bronzeMat);
    outerRing.rotation.x = Math.PI * 0.28;
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.016, 12, 48), obsidianMat);
    innerRing.rotation.y = Math.PI * 0.35;
    this.apertureGroup.add(outerRing, innerRing);
    this.scene.add(this.apertureGroup);

    // Sculpted basalt & sandstone monolith blocks in foreground
    const block1 = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.52, 0.85), obsidianMat);
    block1.position.set(2.8, 0.24, 1.3);
    block1.rotation.y = 0.42;
    block1.castShadow = true;
    block1.receiveShadow = true;
    this.scene.add(block1);

    const block2 = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.56, 0.38, 6), sandstoneMat);
    block2.position.set(4.1, 0.16, 2.3);
    block2.rotation.y = 0.25;
    block2.castShadow = true;
    block2.receiveShadow = true;
    this.scene.add(block2);
  }

  private buildWater(): void {
    this.waterMat = new THREE.ShaderMaterial({
      vertexShader: WATER_VERTEX_SHADER,
      fragmentShader: WATER_FRAGMENT_SHADER,
      transparent: true,
      uniforms: {
        uTime: { value: 0 },
        uBaseColor: { value: new THREE.Color('#191619') },
        uSkyColor: { value: new THREE.Color('#8E7A70') },
        uAccentColor: { value: new THREE.Color('#FF5500') },
        uGalleryMix: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
      },
    });

    const water = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), this.waterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.y = 0;
    this.scene.add(water);
  }

  private buildDivisionsWing(): void {
    const pillarMat = new THREE.MeshStandardMaterial({
      color: '#1E1C20',
      roughness: 0.55,
      metalness: 0.22,
      bumpMap: this.mineralTex,
      bumpScale: 0.01,
    });
    const ringMat = new THREE.MeshStandardMaterial({
      color: '#FF5500',
      emissive: '#FF5500',
      emissiveIntensity: 0.42,
      roughness: 0.32,
      metalness: 0.68,
    });

    const positions: [number, number][] = [
      [-6.5, -2.5],
      [-5.1, -4.4],
      [-3.5, -5.8],
    ];

    positions.forEach(([x, z], idx) => {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 3.2, 24), pillarMat);
      pillar.position.set(x, 1.6, z);
      pillar.castShadow = true;
      this.scene.add(pillar);

      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.032, 16, 48), ringMat);
      ring.position.set(x, 3.55 + idx * 0.15, z);
      ring.rotation.x = Math.PI * 0.32;
      this.scene.add(ring);
      this.divisionRings.push(ring);
    });
  }

  private buildContactLounge(): void {
    const loungeMat = new THREE.MeshStandardMaterial({
      color: '#D5C7BC',
      roughness: 0.82,
      metalness: 0.04,
      bumpMap: this.mineralTex,
      bumpScale: 0.012,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: '#D9480F',
      roughness: 0.44,
      metalness: 0.25,
    });

    for (let i = 0; i < 12; i++) {
      const flute = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 6.2, 16), loungeMat);
      flute.position.set(6.8 + i * 0.36, 3.1, -4.6);
      flute.castShadow = true;
      flute.receiveShadow = true;
      this.scene.add(flute);
    }

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.32, 2.6), loungeMat);
    plinth.position.set(8.8, 0.16, -2.1);
    plinth.receiveShadow = true;
    this.scene.add(plinth);

    const sculpture = new THREE.Mesh(new THREE.TorusKnotGeometry(0.44, 0.13, 96, 20), accentMat);
    sculpture.position.set(8.8, 1.1, -2.1);
    sculpture.castShadow = true;
    this.scene.add(sculpture);
  }

  private buildMotes(): void {
    const count = 140;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 18;
      positions[i * 3 + 1] = 0.5 + Math.random() * 5.0;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 14 - 1;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: '#FFE7D6',
      size: 0.04,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    });
    this.motes = new THREE.Points(geo, mat);
    this.scene.add(this.motes);
  }

  private getResponsivePreset(route: RouteId, aspect: number) {
    const base = CAMERA_PRESETS[route];
    if (aspect >= 1 || route !== 'index') {
      return base;
    }
    // Portrait framing: subtly pan target toward the right kinetic aperture sculpture
    // and widen FOV slightly without zooming out excessively
    const portraitWeight = Math.min(1, 1 - aspect);
    return {
      ...base,
      position: [
        base.position[0] + 0.75 * portraitWeight,
        base.position[1],
        base.position[2] + 0.55 * portraitWeight,
      ] as [number, number, number],
      target: [
        base.target[0] + 1.25 * portraitWeight,
        base.target[1],
        base.target[2],
      ] as [number, number, number],
      fov: Math.min(54, base.fov + 11 * portraitWeight),
    };
  }

  private handleWheel = (e: WheelEvent): void => {
    if (this.currentRoute !== 'index' || this.reducedMotion) return;
    this.targetWheelDolly = THREE.MathUtils.clamp(
      this.targetWheelDolly + e.deltaY * 0.0012,
      -0.85,
      0.85
    );
  };

  public setRoute(route: RouteId): void {
    this.currentRoute = route;
    if (route !== 'index') {
      this.targetWheelDolly = 0;
    }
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
        : new THREE.Color('#423029');

    const targetSkyTop =
      route === 'projects'
        ? new THREE.Color('#DFDAD2')
        : new THREE.Color('#0E0D10');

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
    if (this.disposed) return;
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
    this.targetWheelDolly *= 1 - springFactor;
    this.wheelDolly += (this.targetWheelDolly - this.wheelDolly) * dragFactor;

    const parallaxX = this.reducedMotion ? 0 : this.smoothPointer.x * 0.55;
    const parallaxY = this.reducedMotion ? 0 : this.smoothPointer.y * 0.25;

    const finalY = Math.max(0.85, this.routeBasePos.y + parallaxY + this.dragOffset.y);
    this.camera.position.set(
      this.routeBasePos.x + parallaxX + this.dragOffset.x,
      finalY,
      this.routeBasePos.z + this.wheelDolly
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

    this.waterMat.uniforms.uTime.value = t;
    this.waterMat.uniforms.uGalleryMix.value = this.galleryMix.value;
    this.waterMat.uniforms.uPointer.value.copy(this.smoothPointer);
    this.orbMat.uniforms.uTime.value = t;

    if (!this.reducedMotion) {
      const bob = Math.sin(t * 0.85) * 0.055;
      this.orbMesh.position.y = 1.78 + bob;
      this.apertureGroup.position.y = 1.78 + bob;
      this.apertureGroup.rotation.z = t * 0.22;
      this.apertureGroup.rotation.y = Math.sin(t * 0.4) * 0.35;
      this.motes.rotation.y = t * 0.018;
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
    window.removeEventListener('wheel', this.handleWheel);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.handleContextRestored);
    this.mineralTex.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
