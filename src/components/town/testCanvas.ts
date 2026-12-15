import { vi } from "vitest";

/** Contexto 2D falso para pruebas (jsdom no implementa canvas). */
export function createFakeContext() {
  const ctx = {
    fillStyle: "" as string,
    imageSmoothingEnabled: true,
    fillRect: vi.fn(),
    clearRect: vi.fn(),
    drawImage: vi.fn(),
  };
  return { ctx, as2d: ctx as unknown as CanvasRenderingContext2D };
}
