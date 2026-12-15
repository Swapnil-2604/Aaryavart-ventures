import { useEffect, useRef } from 'react';

export interface PointerState {
  x: number;
  y: number;
  nx: number; // -1 to 1
  ny: number; // -1 to 1
  isDragging: boolean;
  hasMovedPastThreshold: boolean;
  dragDeltaX: number;
  dragDeltaY: number;
}

const DRAG_THRESHOLD_PX = 5;

export function usePointer(onDragSuccess?: () => void) {
  const stateRef = useRef<PointerState>({
    x: typeof window !== 'undefined' ? window.innerWidth / 2 : 0,
    y: typeof window !== 'undefined' ? window.innerHeight / 2 : 0,
    nx: 0,
    ny: 0,
    isDragging: false,
    hasMovedPastThreshold: false,
    dragDeltaX: 0,
    dragDeltaY: 0,
  });

  const downPosRef = useRef({ x: 0, y: 0 });
  const lastPosRef = useRef({ x: 0, y: 0 });
  const onDragSuccessRef = useRef(onDragSuccess);
  onDragSuccessRef.current = onDragSuccess;

  useEffect(() => {
    const updateNorm = (clientX: number, clientY: number) => {
      stateRef.current.x = clientX;
      stateRef.current.y = clientY;
      stateRef.current.nx = (clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      stateRef.current.ny = -(clientY / Math.max(1, window.innerHeight)) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button, a, input, textarea, [data-no-drag="true"]')) {
        return;
      }
      stateRef.current.isDragging = true;
      stateRef.current.hasMovedPastThreshold = false;
      downPosRef.current = { x: e.clientX, y: e.clientY };
      lastPosRef.current = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      updateNorm(e.clientX, e.clientY);
      if (!stateRef.current.isDragging) return;

      const totalDist = Math.hypot(
        e.clientX - downPosRef.current.x,
        e.clientY - downPosRef.current.y
      );
      if (totalDist >= DRAG_THRESHOLD_PX) {
        if (!stateRef.current.hasMovedPastThreshold) {
          stateRef.current.hasMovedPastThreshold = true;
          onDragSuccessRef.current?.();
        }
        const dx = e.clientX - lastPosRef.current.x;
        const dy = e.clientY - lastPosRef.current.y;
        stateRef.current.dragDeltaX += dx;
        stateRef.current.dragDeltaY += dy;
      }
      lastPosRef.current = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = () => {
      if (stateRef.current.isDragging) {
        stateRef.current.isDragging = false;
        stateRef.current.hasMovedPastThreshold = false;
      }
    };

    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, []);

  return stateRef;
}
