import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import TownPage from "./page";

describe("TownPage", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("muestra el título y el lienzo del pueblo", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    render(<TownPage />);
    expect(screen.getByRole("heading", { level: 1, name: "Tu pueblo" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /tu pueblo/i })).toBeInTheDocument();
  });
});
