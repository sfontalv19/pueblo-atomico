import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createFakeContext } from "./testCanvas";
import TownCanvas from "./TownCanvas";
import { NATIVE_HEIGHT, NATIVE_WIDTH } from "./townRenderer";

describe("TownCanvas", () => {
  let frames: FrameRequestCallback[];
  let visible: ReturnType<typeof createFakeContext>;

  beforeEach(() => {
    frames = [];
    visible = createFakeContext();
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => frames.push(cb));
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    // El primer getContext es el del canvas visible; los siguientes, los buffers nativos.
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(function (this: HTMLCanvasElement) {
      return (this.isConnected ? visible.as2d : createFakeContext().as2d) as never;
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("muestra el pueblo como imagen accesible del tamaño escalado", () => {
    render(<TownCanvas scale={2} />);
    const canvas = screen.getByRole("img", { name: /tu pueblo/i });
    expect(canvas).toHaveAttribute("width", String(NATIVE_WIDTH * 2));
    expect(canvas).toHaveAttribute("height", String(NATIVE_HEIGHT * 2));
  });

  it("cada frame se amplía sin suavizado y la animación sigue en bucle", () => {
    render(<TownCanvas scale={3} />);
    expect(frames).toHaveLength(1);

    frames[0](1000);
    expect(visible.ctx.imageSmoothingEnabled).toBe(false);
    expect(visible.ctx.drawImage).toHaveBeenCalledWith(
      expect.anything(), 0, 0, NATIVE_WIDTH, NATIVE_HEIGHT, 0, 0, NATIVE_WIDTH * 3, NATIVE_HEIGHT * 3,
    );
    expect(frames).toHaveLength(2);
  });

  it("detiene la animación al desmontarse", () => {
    const { unmount } = render(<TownCanvas />);
    unmount();
    expect(cancelAnimationFrame).toHaveBeenCalled();
  });

  it("no falla si el navegador no soporta canvas", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    render(<TownCanvas />);
    expect(screen.getByRole("img")).toBeInTheDocument();
    expect(frames).toHaveLength(0);
  });
});
