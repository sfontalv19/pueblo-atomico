"use client";

import { useEffect, useRef } from "react";
import { BUILDINGS, WALK_LOOP, positionOnLoop } from "./townMap";
import {
  NATIVE_HEIGHT,
  NATIVE_WIDTH,
  blitScaled,
  drawCharacter,
  drawTown,
} from "./townRenderer";

/** Velocidad del personaje, en tiles por segundo. */
const WALK_SPEED = 2.5;
/** Pasos (rebotes) por segundo. */
const STEPS_PER_SECOND = 6;

function createBuffer(): [HTMLCanvasElement, CanvasRenderingContext2D] | null {
  const canvas = document.createElement("canvas");
  canvas.width = NATIVE_WIDTH;
  canvas.height = NATIVE_HEIGHT;
  const ctx = canvas.getContext("2d");
  return ctx ? [canvas, ctx] : null;
}

export default function TownCanvas({ scale = 3 }: { scale?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;

    // Fondo estático (suelo + edificios) dibujado una sola vez a resolución nativa.
    const background = createBuffer();
    // Lienzo nativo de cada frame: fondo + personaje, que luego se amplía.
    const frame = createBuffer();
    if (!background || !frame) return;
    const [bgCanvas, bgCtx] = background;
    const [frameCanvas, frameCtx] = frame;
    drawTown(bgCtx, BUILDINGS);

    let rafId = 0;
    const start = performance.now();
    const render = (now: number) => {
      const seconds = (now - start) / 1000;
      const pos = positionOnLoop(WALK_LOOP, seconds * WALK_SPEED);

      frameCtx.drawImage(bgCanvas, 0, 0);
      drawCharacter(frameCtx, pos.x, pos.y, pos.direction, Math.floor(seconds * STEPS_PER_SECOND));
      blitScaled(ctx, frameCanvas, scale);

      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);

    return () => cancelAnimationFrame(rafId);
  }, [scale]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="Tu pueblo: tres edificios junto a un camino por el que pasea un vecino"
      width={NATIVE_WIDTH * scale}
      height={NATIVE_HEIGHT * scale}
      className="h-auto max-w-full rounded border-4 border-zinc-800 [image-rendering:pixelated]"
    />
  );
}
