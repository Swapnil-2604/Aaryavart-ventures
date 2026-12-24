import type { RouteId } from './tokens';

export const MOTION = {
  easeOutExpo: 'power4.out',
  easeInOutExpo: 'power4.inOut',
  easeOutQuart: 'power3.out',
  curtainDuration: 1.15,
  routeFadeDuration: 0.65,
  drawerDuration: 0.72,
  microDuration: 0.25,
  tabDuration: 0.44,
  revealDuration: 0.72,
  revealDistance: 24,
  revealStagger: 0.075,
  chipStagger: 0.032,
  scrollTriggerStart: 'top 80%',
  cursorLerp: 0.16,
  pointerDamping: 0.06,
  dragDamping: 0.08,
  dragSensitivity: 0.0045,
} as const;

export interface CameraPreset {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
  ambientTone: 'courtyard' | 'gallery' | 'divisions' | 'lounge';
}

export const CAMERA_PRESETS: Record<RouteId, CameraPreset> = {
  index: {
    position: [0, 2.05, 8.2],
    target: [0, 1.98, -1.5],
    fov: 44,
    ambientTone: 'courtyard',
  },
  divisions: {
    position: [-3.4, 2.05, 5.2],
    target: [-0.8, 1.45, -2.2],
    fov: 46,
    ambientTone: 'divisions',
  },
  projects: {
    position: [0, 2.3, 10.4],
    target: [0, 2.2, 0],
    fov: 42,
    ambientTone: 'gallery',
  },
  contact: {
    position: [6.4, 1.65, 4.6],
    target: [8.8, 1.35, -1.8],
    fov: 43,
    ambientTone: 'lounge',
  },
};
