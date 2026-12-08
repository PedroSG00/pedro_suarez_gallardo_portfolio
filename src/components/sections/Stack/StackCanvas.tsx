'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createStackContext } from '@/lib/stack/stack-capabilities';
import type {
  StackSceneHandle,
  StackSceneStatus,
  StackSceneTechnology,
  StackSceneUpdate,
} from '@/lib/stack/stack-scene-types';

const SCENE_PRELOAD_MARGIN = '400px 0px';

type Props = StackSceneUpdate & {
  onSceneStatusChange: (status: StackSceneStatus) => void;
};

export type { StackSceneTechnology };

export default function StackCanvas({ onSceneStatusChange, ...update }: Props) {
  const { technologies, mode, yaw, pitch } = update;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<StackSceneHandle | null>(null);
  const latestUpdateRef = useRef(update);
  const [phase, setPhase] = useState<'loading' | 'ready' | 'fallback'>('loading');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const section = canvas.closest('section') ?? canvas;
    let active = true;
    let started = false;
    let observer: IntersectionObserver | null = null;
    let pendingContext: WebGL2RenderingContext | null = null;
    const dispose = () => {
      active = false;
      stopWatching();
      canvas.removeEventListener('webglcontextlost', failToFlatList);
      sceneRef.current?.dispose();
      sceneRef.current = null;
      pendingContext?.getExtension('WEBGL_lose_context')?.loseContext();
      pendingContext = null;
    };
    function failToFlatList() {
      if (!active) return;
      dispose();
      setPhase('fallback');
      onSceneStatusChange('fallback');
    }
    canvas.addEventListener('webglcontextlost', failToFlatList);

    const initialize = async () => {
      if (!active) return;
      try {
        pendingContext = createStackContext(canvas);
        if (!pendingContext) {
          failToFlatList();
          return;
        }
        const { mountStackScene } = await import('@/components/sections/Stack/stack-scene');
        if (!active || !pendingContext) return;
        const scene = mountStackScene(canvas, latestUpdateRef.current, pendingContext);
        pendingContext = null;
        sceneRef.current = scene;
        setPhase('ready');
        onSceneStatusChange(scene.supportsPerspective ? 'ready' : 'flat');
      } catch {
        failToFlatList();
      }
    };

    function stopWatching() {
      observer?.disconnect();
      observer = null;
      section.removeEventListener('focusin', start);
    }

    function start() {
      if (started || !active) return;
      started = true;
      stopWatching();
      void Promise.resolve().then(initialize);
    }

    if (!globalThis.CSS?.supports?.('animation-timeline: view()')) {
      void Promise.resolve().then(failToFlatList);
    } else if (typeof IntersectionObserver === 'undefined') {
      start();
    } else {
      observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) start();
      }, { rootMargin: SCENE_PRELOAD_MARGIN });
      observer.observe(section);
      section.addEventListener('focusin', start);
    }

    return dispose;
  }, [onSceneStatusChange]);

  useLayoutEffect(() => {
    latestUpdateRef.current = update;
    sceneRef.current?.update(update);
  });

  if (phase === 'fallback') return null;
  const sceneReady = phase === 'ready';

  return (
    <div
      data-stack-canvas-shell
      data-stack-scene-ready={sceneReady}
      aria-hidden="true"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        data-stack-canvas
        data-testid="stack-canvas"
        data-stack-scene-mode={mode}
        data-stack-scene-ready={sceneReady}
        data-stack-scene-card-count={technologies.length}
        data-stack-camera-yaw={yaw}
        data-stack-camera-pitch={pitch}
      />
    </div>
  );
}
