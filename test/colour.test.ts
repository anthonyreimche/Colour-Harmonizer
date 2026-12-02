// The colour field's model: the RYB wheel in degrees, drawn as the hue
// slider's track draws it and read back through darktable UCS.

import { describe, expect, it } from "vitest";
import { PICK_BAG, hasHue, rgbToRybDeg, rybDegToSrgb } from "../src/colour";
import { effectActive, hueToSrgb, rybToUcs } from "../src/harmony";
import { SMOOTH_KEY, readParams } from "../src/params";

describe("rybDegToSrgb", () => {
  it("is the colour the hue track shows at that degree", () => {
    for (const deg of [0, 45, 120, 200, 300, 359]) {
      expect(rybDegToSrgb(deg)).toEqual(hueToSrgb(rybToUcs(deg / 360)));
    }
  });
});

describe("rgbToRybDeg", () => {
  it("reads a colour's UCS hue back as RYB degrees", () => {
    for (const deg of [10, 60, 130, 210, 290]) {
      const back = rgbToRybDeg(rybDegToSrgb(deg), 0);
      const d = Math.abs(back - deg);
      expect(Math.min(d, 360 - d)).toBeLessThan(0.5);
    }
  });

  it("ignores a colour's chroma and lightness, only its hue counts", () => {
    const [r, g, b] = rybDegToSrgb(75);
    const dim = rgbToRybDeg([r * 0.6, g * 0.6, b * 0.6], 0);
    expect(Math.abs(dim - rgbToRybDeg([r, g, b], 0))).toBeLessThan(3);
  });

  it("keeps the fallback for a neutral, which has no hue", () => {
    expect(rgbToRybDeg([0.5, 0.5, 0.5], 123)).toBe(123);
    expect(rgbToRybDeg([0, 0, 0], 77)).toBe(77);
  });
});

describe("hasHue", () => {
  it("is false for a grey or a dark near-neutral, true for a saturated colour", () => {
    expect(hasHue([0.5, 0.5, 0.5])).toBe(false);
    expect(hasHue([33 / 255, 30 / 255, 25 / 255])).toBe(false);
    expect(hasHue([54 / 255, 86 / 255, 137 / 255])).toBe(true);
  });

  it("agrees with rgbToRybDeg on which colours keep the fallback", () => {
    for (const rgb of [[0.2, 0.2, 0.21], [0.13, 0.12, 0.1], [0.21, 0.34, 0.54], [0.9, 0.1, 0.1]] as const) {
      expect(rgbToRybDeg(rgb, -1) !== -1).toBe(hasHue(rgb));
    }
  });
});

describe("PICK_BAG", () => {
  it("leaves the harmonizer and its smoothing stage off for a capture", () => {
    expect(effectActive(readParams(PICK_BAG))).toBe(false);
    expect(PICK_BAG[SMOOTH_KEY.on]).toBe(0);
  });
});
