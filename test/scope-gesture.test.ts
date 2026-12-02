// The scope's wheel: each gesture reaches History as one step, named for what
// it changed as every other control's step is, and a rotation lands on the
// whole degree it names.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CUSTOM_RULE, DEFAULT_PARAMS, RULES, harmonyNodes, leftCustomAfter, rotationOf, type HarmonyParams } from "../src/harmony";
import { gestureCommitter, wheelLabel, wheelParams } from "../src/ScopeView";

describe("wheel history labels", () => {
  it("names a rotation and a rule cycle", () => {
    expect(wheelLabel(false)).toBe("Colour Harmony rotate");
    expect(wheelLabel(true)).toBe("Colour Harmony rule");
  });
});

describe("gestureCommitter", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("commits a gesture once, after it pauses, under its label", () => {
    const commits: string[] = [];
    const g = gestureCommitter((label) => commits.push(label), 300);
    g.push("Colour Harmony rotate");
    vi.advanceTimersByTime(200);
    g.push("Colour Harmony rotate");
    vi.advanceTimersByTime(200);
    expect(commits).toEqual([]);
    vi.advanceTimersByTime(100);
    expect(commits).toEqual(["Colour Harmony rotate"]);
  });

  it("closes the pending step when the gesture changes kind, so each step keeps its own name", () => {
    const commits: string[] = [];
    const g = gestureCommitter((label) => commits.push(label), 300);
    g.push("Colour Harmony rotate");
    g.push("Colour Harmony rule");
    expect(commits).toEqual(["Colour Harmony rotate"]);
    vi.advanceTimersByTime(300);
    expect(commits).toEqual(["Colour Harmony rotate", "Colour Harmony rule"]);
  });

  it("flushes a pending step at once, and nothing when none is pending", () => {
    const commits: string[] = [];
    const g = gestureCommitter((label) => commits.push(label), 300);
    g.flush();
    g.push("Colour Harmony rotate");
    g.flush();
    vi.advanceTimersByTime(1000);
    expect(commits).toEqual(["Colour Harmony rotate"]);
  });
});

describe("wheelParams", () => {
  it("lands a coarse or fine rotation on the whole degree it names", () => {
    let p = { ...DEFAULT_PARAMS, rule: 3, anchorHue: 0 };
    const coarse: number[] = [];
    for (let i = 0; i < 24; i++) {
      p = wheelParams(p, 1, false, false, 1);
      coarse.push(rotationOf(p));
    }
    expect(coarse.filter((r) => r % 15 !== 0)).toEqual([]);
    const fine: number[] = [];
    for (let i = 0; i < 360; i++) {
      const before = rotationOf(p);
      p = wheelParams(p, 1, true, false, 1);
      fine.push((rotationOf(p) - before + 360) % 360);
    }
    expect(fine.filter((d) => d !== 1)).toEqual([]);
  });

  it("cycles the rule on Alt and rotates only the active custom hues", () => {
    expect(wheelParams({ ...DEFAULT_PARAMS, rule: 3 }, 1, false, true, 1).rule).toBe(4);
    const custom = { ...DEFAULT_PARAMS, rule: CUSTOM_RULE, customNodes: 2 };
    const next = wheelParams(custom, 1, false, false, 1);
    expect(next.customHues[2]).toBe(custom.customHues[2]);
    expect(next.customHues[0]).not.toBe(custom.customHues[0]);
  });
});

describe("wheelParams round trips through the rules", () => {
  const palette = { ...DEFAULT_PARAMS, rule: CUSTOM_RULE, customNodes: 4, customHues: [0.34, 0.65, 0.93, 0.09] };

  it("brings the custom palette back after one Alt notch each way", () => {
    const away = wheelParams(palette, 1, false, true, 1);
    expect(away.rule).toBe(0);
    const left = leftCustomAfter(palette, away, null);
    const back = wheelParams(away, -1, false, true, -1, left);
    expect(back.rule).toBe(CUSTOM_RULE);
    expect(back.customHues).toEqual(palette.customHues);
    expect(back.customNodes).toBe(4);
  });

  it("brings it back after a full cycle of the rules", () => {
    let p: HarmonyParams = palette;
    let left: HarmonyParams | null = null;
    for (let i = 0; i < RULES.length; i++) {
      const next = wheelParams(p, 1, false, true, 1, left);
      left = leftCustomAfter(p, next, left);
      p = next;
    }
    expect(p.rule).toBe(CUSTOM_RULE);
    expect(p.customHues).toEqual(palette.customHues);
  });

  it("seeds Custom from the rule once the harmony was rotated after leaving it", () => {
    const away = wheelParams(palette, 1, false, true, 1);
    const left = leftCustomAfter(palette, away, null);
    const rotated = wheelParams(away, 1, false, false, 1, left);
    const back = wheelParams(rotated, -1, false, true, -1, leftCustomAfter(away, rotated, left));
    expect(back.customHues.slice(0, 2)).toEqual(harmonyNodes(rotated).nodes.concat(harmonyNodes(rotated).nodes));
  });
});
