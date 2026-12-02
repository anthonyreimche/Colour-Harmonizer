// The bridge between the panel's params and the develop param bag: what is
// persisted, what the GPU reads, and the rule that keeps the smoothing stage's
// keys at zero (so `on` is 0 and the stage stays dormant) until smoothing is on
// and the effect is non-trivial.

import { describe, expect, it } from "vitest";
import { DEFAULT_PARAMS, harmonyNodes, type HarmonyParams } from "../src/harmony";
import {
  ALL_KEYS,
  HARMONIZE_ID,
  KEY,
  PARAM_KEYS,
  SMOOTH_ID,
  SMOOTH_KEY,
  deriveAll,
  editPatch,
  heldValue,
  readParams,
  rederivePatch,
  smoothActive,
} from "../src/params";
import { allStages } from "../src/stage";

const SAMPLE: HarmonyParams = {
  rule: 6,
  anchorHue: 0.37,
  customHues: [0.1, 0.2, 0.3, 0.4],
  customNodes: 3,
  nodeSat: [1.2, 0.8, 1, 1],
  pullStrength: 0.4,
  pullWidth: 1.5,
  neutralProtection: 0.3,
  smoothing: 0,
};

const SMOOTH_KEYS = Object.values(SMOOTH_KEY);

const allZero = (patch: Record<string, unknown>) =>
  SMOOTH_KEYS.every((k) => {
    const v = patch[k];
    return v === 0 || (Array.isArray(v) && v.every((x) => x === 0));
  });

describe("stage ids", () => {
  it("qualifies every key under its stage id", () => {
    expect(HARMONIZE_ID.startsWith("colour-harmony.harmonize")).toBe(true);
    expect(SMOOTH_ID.startsWith("colour-harmony.smooth")).toBe(true);
    for (const k of Object.values(KEY)) expect(k.startsWith(`${HARMONIZE_ID}.`)).toBe(true);
    for (const k of SMOOTH_KEYS) expect(k.startsWith(`${SMOOTH_ID}.`)).toBe(true);
  });
});

describe("readParams", () => {
  it("reads darktable's defaults from an empty bag", () => {
    expect(readParams({})).toEqual(DEFAULT_PARAMS);
  });

  it("falls back per key on foreign values and clamps out-of-range ones", () => {
    const p = readParams({
      [KEY.pullStrength]: "loud",
      [KEY.nodeSat]: [1, 2],
      [KEY.customHues]: [0.1, "x", 0.3, 0.4],
      [KEY.rule]: 42,
      [KEY.customNodes]: 7,
      [KEY.anchorHue]: Number.NaN,
      [KEY.pullWidth]: 0.9,
    });
    expect(p.pullStrength).toBe(DEFAULT_PARAMS.pullStrength);
    expect(p.nodeSat).toEqual(DEFAULT_PARAMS.nodeSat);
    expect(p.customHues).toEqual(DEFAULT_PARAMS.customHues);
    expect(p.rule).toBe(9);
    expect(p.customNodes).toBe(4);
    expect(p.anchorHue).toBe(DEFAULT_PARAMS.anchorHue);
    expect(p.pullWidth).toBe(0.9);
    expect(readParams({ [KEY.rule]: -3, [KEY.customNodes]: 1 })).toMatchObject({ rule: 0, customNodes: 2 });
  });

  it("clamps the effect sliders and node saturations to their ranges", () => {
    const p = readParams({
      [KEY.pullStrength]: 3,
      [KEY.pullWidth]: 9,
      [KEY.neutralProtection]: -0.5,
      [KEY.smoothing]: -1,
      [KEY.nodeSat]: [3, -1, 1, 0.5],
    });
    expect(p).toMatchObject({ pullStrength: 1, pullWidth: 4, neutralProtection: 0, smoothing: 0, nodeSat: [2, 0, 1, 0.5] });
    expect(readParams({ [KEY.pullWidth]: 0.1 }).pullWidth).toBe(0.25);
  });

  it("round-trips through deriveAll", () => {
    expect(readParams(deriveAll(SAMPLE))).toEqual(SAMPLE);
  });
});

describe("deriveAll", () => {
  it("writes the nodes the GPU reads next to the params, padded to a vec4", () => {
    const patch = deriveAll(SAMPLE);
    const { nodes, count } = harmonyNodes(SAMPLE);
    expect(patch[KEY.nodeCount]).toBe(count);
    expect(patch[KEY.nodes]).toEqual([...nodes, 0]);
    expect(patch[KEY.nodeSat]).toEqual(SAMPLE.nodeSat);
  });

  it("keeps the smoothing stage at zero while smoothing is off or the effect is nil", () => {
    expect(allZero(deriveAll(DEFAULT_PARAMS))).toBe(true);
    expect(allZero(deriveAll(SAMPLE))).toBe(true);
    expect(allZero(deriveAll({ ...DEFAULT_PARAMS, smoothing: 1 }))).toBe(true);
    expect(smoothActive({ ...DEFAULT_PARAMS, smoothing: 1 })).toBe(false);
  });

  it("drives the smoothing stage once smoothing is on and something is pulled", () => {
    const p = { ...SAMPLE, smoothing: 0.5, pullWidth: 2 };
    expect(smoothActive(p)).toBe(true);
    const patch = deriveAll(p);
    const { nodes, count } = harmonyNodes(p);
    expect(patch[SMOOTH_KEY.on]).toBe(1);
    expect(patch[SMOOTH_KEY.nodes]).toEqual([...nodes, 0]);
    expect(patch[SMOOTH_KEY.nodeCount]).toBe(count);
    expect(patch[SMOOTH_KEY.nodeSat]).toEqual(p.nodeSat);
    expect(patch[SMOOTH_KEY.pullWidth]).toBe(2);
    expect(patch[SMOOTH_KEY.blur]).toBe(0.5 * 2);
    expect(patch[SMOOTH_KEY.pullStrength]).toBe(p.pullStrength);
    expect(patch[SMOOTH_KEY.neutralProtection]).toBe(p.neutralProtection);
    const sat = deriveAll({ ...DEFAULT_PARAMS, smoothing: 1, nodeSat: [1, 0.5, 1, 1] });
    expect(sat[SMOOTH_KEY.on]).toBe(1);
    expect(sat[SMOOTH_KEY.blur]).toBe(1);
  });

  it("resets to darktable's defaults", () => {
    expect(readParams(deriveAll(DEFAULT_PARAMS))).toEqual(DEFAULT_PARAMS);
    expect(allZero(deriveAll(DEFAULT_PARAMS))).toBe(true);
  });
});

/** Every key as the stages read it. */
const reads = (bag: Record<string, unknown>) => Object.fromEntries(ALL_KEYS.map((k) => [k, heldValue(bag, k)]));

describe("rederivePatch", () => {
  it("leaves a bag with no harmony keys, or a freshly derived one, alone", () => {
    expect(rederivePatch({})).toBeNull();
    expect(rederivePatch({ "other-ext.stage.amount": 3 })).toBeNull();
    expect(rederivePatch(deriveAll(SAMPLE))).toBeNull();
    expect(rederivePatch(deriveAll({ ...SAMPLE, smoothing: 1 }))).toBeNull();
  });

  it("re-derives when a bag carries the rule keys without the GPU nodes", () => {
    const bag = deriveAll(SAMPLE);
    delete bag[KEY.nodes];
    delete bag[KEY.nodeCount];
    expect(reads({ ...bag, ...rederivePatch(bag) })).toEqual(deriveAll(SAMPLE));
  });

  it("re-derives when the nodes no longer match the anchor", () => {
    const bag = { ...deriveAll(SAMPLE), [KEY.anchorHue]: 0.8 };
    const patch = rederivePatch(bag);
    expect(patch).not.toBeNull();
    expect(patch![KEY.nodes]).toEqual([...harmonyNodes({ ...SAMPLE, anchorHue: 0.8 }).nodes, 0]);
  });

  it("rewrites a value stored out of its range, so the stage and the panel read the same", () => {
    const bag = { ...deriveAll(SAMPLE), [KEY.pullWidth]: 9 };
    expect(reads({ ...bag, ...rederivePatch(bag) })).toEqual(deriveAll({ ...SAMPLE, pullWidth: 4 }));
  });

  it("re-derives when the smoothing stage disagrees with the params", () => {
    const bag = { ...deriveAll({ ...SAMPLE, smoothing: 1 }), [SMOOTH_KEY.on]: 0 };
    expect(reads({ ...bag, ...rederivePatch(bag) })).toEqual(deriveAll({ ...SAMPLE, smoothing: 1 }));
  });
});

// A History step lists every bag key that differs from the step before it, a
// key the bag never held included. A preset, and Copy settings, carry only the
// keys the bag holds and are merged over the target's bag. So an edit writes
// every panel param the bag doesn't hold yet, whatever its value (a preset
// then carries the whole harmony), and otherwise only the keys whose value, as
// the stage reads it (the bag's, or the stage's default where the bag has
// none), it changes.
describe("editPatch", () => {
  it("reads a key the bag doesn't hold at the stages' registered default", () => {
    const declared = Object.fromEntries(
      allStages().flatMap((s) =>
        [...s.uniforms, ...(s.passes ?? []).flatMap((pass) => pass.uniforms ?? [])].map((u) => [`${s.id}.${u.key}`, u.default]),
      ),
    );
    for (const k of ALL_KEYS) expect(heldValue({}, k)).toEqual(declared[k]);
  });

  it("writes every panel param on a first edit, the ones left at their defaults included", () => {
    const patch = editPatch({}, { ...DEFAULT_PARAMS, pullStrength: 0.5 });
    for (const k of PARAM_KEYS) expect(k in patch).toBe(true);
    expect(patch[KEY.pullStrength]).toBe(0.5);
  });

  it("writes only what a later edit changes", () => {
    const bag = editPatch({}, { ...DEFAULT_PARAMS, pullStrength: 0.5 });
    expect(editPatch(bag, { ...DEFAULT_PARAMS, pullStrength: 0.6 })).toEqual({ [KEY.pullStrength]: 0.6 });
    const p = { ...DEFAULT_PARAMS, pullStrength: 0.5, anchorHue: 0.4 };
    expect(Object.keys(editPatch(bag, p)).sort()).toEqual([KEY.anchorHue, KEY.nodes].sort());
  });

  it("writes nothing at rest", () => {
    expect(editPatch({}, DEFAULT_PARAMS)).toEqual({});
    expect(editPatch(deriveAll(SAMPLE), SAMPLE)).toEqual({});
  });

  it("leaves the bag reading exactly what deriveAll gives, from an empty bag or a full one", () => {
    for (const from of [{}, deriveAll(DEFAULT_PARAMS), deriveAll(SAMPLE)]) {
      for (const p of [SAMPLE, { ...SAMPLE, smoothing: 1 }, DEFAULT_PARAMS]) {
        expect(reads({ ...from, ...editPatch(from, p) })).toEqual(deriveAll(p));
      }
    }
  });

  it("rewrites a foreign value the bag holds even where deriveAll gives the default", () => {
    expect(editPatch({ ...deriveAll(DEFAULT_PARAMS), [KEY.pullWidth]: "wide" }, DEFAULT_PARAMS)).toEqual({ [KEY.pullWidth]: 1 });
  });
});

// Core's preset and Copy settings copy the keys the bag holds (buildPartialBag)
// and merge them over the target's bag (applyPreset); the target then re-derives.
describe("a preset made from an edited photo, applied to another", () => {
  const presetOver = (target: Record<string, unknown>, source: Record<string, unknown>) => {
    const merged = { ...target, ...source };
    return { ...merged, ...rederivePatch(merged) };
  };
  const TARGET: HarmonyParams = { ...DEFAULT_PARAMS, rule: 6, anchorHue: 0.15, pullStrength: 0.3, pullWidth: 1.5, nodeSat: [1.5, 1, 1, 1], smoothing: 1 };

  it("gives the target the source's whole harmony, its default settings included", () => {
    const look: HarmonyParams = { ...DEFAULT_PARAMS, rule: 6, pullStrength: 0.5 };
    const source = editPatch({}, look);
    expect(reads(presetOver(deriveAll(TARGET), source))).toEqual(deriveAll(look));
  });

  it("does so after several edits", () => {
    let bag: Record<string, unknown> = {};
    const steps: HarmonyParams[] = [
      { ...DEFAULT_PARAMS, pullStrength: 0.5 },
      { ...DEFAULT_PARAMS, pullStrength: 0.5, rule: 8 },
      { ...DEFAULT_PARAMS, pullStrength: 0.5, rule: 8, neutralProtection: 0.2 },
    ];
    for (const p of steps) bag = { ...bag, ...editPatch(bag, p) };
    expect(reads(presetOver(deriveAll(TARGET), bag))).toEqual(deriveAll(steps[steps.length - 1]));
  });
});

describe("rederivePatch on a bag that holds only what was edited", () => {
  it("leaves it alone", () => {
    const bag = editPatch({}, { ...DEFAULT_PARAMS, pullStrength: 0.5 });
    expect(rederivePatch(bag)).toBeNull();
    expect(rederivePatch(editPatch({}, SAMPLE))).toBeNull();
  });

  it("writes only the keys that disagree", () => {
    const bag = { ...deriveAll(SAMPLE), [KEY.pullWidth]: 9 };
    expect(rederivePatch(bag)).toEqual({ [KEY.pullWidth]: 4 });
  });
});
