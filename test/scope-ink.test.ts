// The scope's ink comes from the theme's custom properties as
// the canvas resolves them, since a canvas stroke can't name a CSS variable.

import { afterEach, describe, expect, it, vi } from "vitest";
import { scopeInk } from "../src/ScopeView";

function resolving(vars: Record<string, string>, backgroundColor = "rgb(30, 30, 30)") {
  vi.stubGlobal("getComputedStyle", () => ({
    backgroundColor,
    getPropertyValue: (name: string) => vars[name] ?? "",
  }));
}

const canvas = {} as HTMLCanvasElement;

describe("scopeInk", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("inks the guides in the theme's primary and muted text colours", () => {
    resolving({ "--color-text-primary": " #f0e6d2 ", "--color-text-muted": " #8a8070 " });
    const { ink, faint } = scopeInk(canvas);
    expect(ink).toBe("#f0e6d2");
    expect(faint).toBe("#8a8070");
  });

  it("tells a dark surface from a light one", () => {
    resolving({}, "rgb(30, 30, 30)");
    expect(scopeInk(canvas).dark).toBe(true);
    resolving({}, "rgb(245, 240, 228)");
    expect(scopeInk(canvas).dark).toBe(false);
  });

  it("falls back to ink against the surface's brightness, when the theme gives nothing", () => {
    resolving({}, "rgb(30, 30, 30)");
    expect(scopeInk(canvas)).toEqual({ ink: "rgba(235, 235, 235, 0.9)", faint: "rgba(235, 235, 235, 0.35)", dark: true });
    resolving({}, "rgb(240, 240, 240)");
    expect(scopeInk(canvas)).toMatchObject({ ink: "rgba(25, 25, 25, 0.85)", faint: "rgba(25, 25, 25, 0.35)" });
  });
});
