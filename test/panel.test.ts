// The panel in the dock and in a mask's Adjust tab. HarmonyPanel holds no
// React hooks of its own (its store reads are the stand-in's selectors), so it
// is called as a plain function over the stand-in createElement and its
// element tree is walked: which tools it shows, and where its edits land.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { rybDegToSrgb, PICK_BAG } from "../src/colour";
import { sampleFromRgba } from "../src/capture";
import { CUSTOM_RULE, DEFAULT_PARAMS, RULES, findMaxChroma, harmonyNodes, hueDegrees, inferHarmony, rotationOf, rybToUcsExact, swatchColor, ucsToRyb, type HarmonyParams } from "../src/harmony";
import { HarmonyPanel } from "../src/Panel";
import { ALL_KEYS, KEY, PARAM_KEYS, deriveAll, heldValue, readParams } from "../src/params";
import { initRuntime } from "../src/runtime";
import type { ColourFieldProps, SelectProps, SliderProps } from "../src/safelight";
import { HarmonyScope, readoutText } from "../src/ScopeView";
import { CLS } from "../src/styles";
import { initStore, store } from "../src/store";
import { UI, fakeApi, type FakeElement, type FakeFrame, type Rig } from "./support/fake-api";

const isElement = (node: unknown): node is FakeElement =>
  typeof node === "object" && node !== null && "type" in node && "children" in node;

/** Every element in a tree, depth first. */
function elements(node: unknown): FakeElement[] {
  if (Array.isArray(node)) return node.flatMap(elements);
  if (!isElement(node)) return [];
  return [node, ...elements(node.children)];
}

function mount(rig: Rig): FakeElement[] {
  initRuntime(rig.api);
  initStore();
  return elements(HarmonyPanel());
}

const ofType = (tree: FakeElement[], type: unknown) => tree.filter((e) => e.type === type);
const buttons = (tree: FakeElement[], text: string) =>
  ofType(tree, UI.Button).filter((e) => e.children.includes(text) || elements(e.children).some((c) => c.children.includes(text)));
const sliderProps = (e: FakeElement) => e.props as unknown as SliderProps;

function field(tree: FakeElement[], label: string): ColourFieldProps {
  const found = ofType(tree, UI.ColourField).find((e) => e.props.label === label);
  if (!found) throw new Error(`no "${label}" colour field`);
  return found.props as unknown as ColourFieldProps;
}

function slider(tree: FakeElement[], label: string): SliderProps {
  const found = ofType(tree, UI.Slider).find((e) => e.props.label === label);
  if (!found) throw new Error(`no "${label}" slider`);
  return sliderProps(found);
}

const CUSTOM_THREE = { ...DEFAULT_PARAMS, rule: CUSTOM_RULE, customNodes: 3 };

describe("HarmonyPanel in the dock", () => {
  it("shows the scope and Infer, and no Pick buttons: the colour fields carry the eyedropper", () => {
    for (const p of [DEFAULT_PARAMS, CUSTOM_THREE]) {
      const tree = mount(fakeApi(deriveAll(p)));
      expect(ofType(tree, HarmonyScope)).toHaveLength(1);
      expect(buttons(tree, "Infer")).toHaveLength(1);
      expect(buttons(tree, "Pick")).toEqual([]);
    }
  });

  it("puts a hue-only colour field above the Anchor hue slider, and one per custom node above its Hue slider", () => {
    const anchor = ofType(mount(fakeApi(deriveAll(DEFAULT_PARAMS))), UI.ColourField);
    expect(anchor.map((e) => e.props.label)).toEqual(["Anchor"]);
    const custom = ofType(mount(fakeApi(deriveAll(CUSTOM_THREE))), UI.ColourField);
    expect(custom.map((e) => e.props.label)).toEqual(["Colour 1", "Colour 2", "Colour 3"]);
    for (const e of [...anchor, ...custom]) {
      expect("saturation" in e.props).toBe(false);
      expect("lightness" in e.props).toBe(false);
    }
  });

  it("shows the stored hue in RYB degrees, as the slider beside it does", () => {
    const tree = mount(fakeApi(deriveAll({ ...DEFAULT_PARAMS, anchorHue: 0.3 })));
    expect(Math.abs(field(tree, "Anchor").hue - slider(tree, "Anchor hue").value)).toBeLessThanOrEqual(0.5);
  });

  it("names the new rule as the rule step's detail", () => {
    const rig = fakeApi(deriveAll(DEFAULT_PARAMS));
    const tree = mount(rig);
    const select = ofType(tree, UI.Select)[0].props as unknown as SelectProps;
    select.onChange("6");
    expect(rig.commits).toEqual(["Colour Harmony rule"]);
    expect(rig.details).toEqual(["Triad"]);
  });

  it("shows each hue slider's value and reset value in whole degrees, on its 1° step", () => {
    const onStep = (v: number | undefined) => v !== undefined && Number.isInteger(v);
    const anchor = slider(mount(fakeApi(deriveAll({ ...DEFAULT_PARAMS, anchorHue: 0.3 }))), "Anchor hue");
    expect(onStep(anchor.value)).toBe(true);
    expect(onStep(anchor.defaultValue)).toBe(true);
    const tree = mount(fakeApi(deriveAll({ ...CUSTOM_THREE, customHues: [0.11, 0.37, 0.62, 0.9] })));
    for (const i of [0, 1, 2]) {
      const s = slider(tree, `Hue ${i + 1}`);
      expect(s.step).toBe(1);
      expect(onStep(s.value)).toBe(true);
      expect(onStep(s.defaultValue)).toBe(true);
    }
    expect(anchor.step).toBe(1);
  });

  it("shows the anchor as the rotation the harmony uses, the scope's readout", () => {
    for (const anchorHue of [0.1, 0.3, 0.55, 0.92]) {
      const p = { ...DEFAULT_PARAMS, anchorHue };
      expect(slider(mount(fakeApi(deriveAll(p))), "Anchor hue").value).toBe(rotationOf(p));
    }
  });

  it("keeps every whole hue typed into a hue slider", () => {
    const anchorRig = fakeApi(deriveAll(DEFAULT_PARAMS));
    const customRig = fakeApi(deriveAll(CUSTOM_THREE));
    const lost: string[] = [];
    for (let deg = 0; deg < 360; deg++) {
      slider(mount(anchorRig), "Anchor hue").onChange(deg);
      const shown = slider(mount(anchorRig), "Anchor hue").value;
      if (shown !== deg) lost.push(`anchor ${deg}->${shown}`);
      slider(mount(customRig), "Hue 2").onChange(deg);
      const custom = slider(mount(customRig), "Hue 2").value;
      if (custom !== deg) lost.push(`hue 2 ${deg}->${custom}`);
    }
    expect(lost).toEqual([]);
  });

  it("snaps a typed value to the slider's step and keeps it in range, as it shows it", () => {
    const rig = fakeApi(deriveAll(DEFAULT_PARAMS));
    slider(mount(rig), "Pull width").onChange(9);
    slider(mount(rig), "Smoothing").onChange(-1);
    slider(mount(rig), "Pull strength").onChange(0.123);
    const p = readParams(rig.develop.getState().paramBag);
    expect(p).toMatchObject({ pullWidth: 4, smoothing: 0, pullStrength: 0.12 });
    const shown = slider(mount(fakeApi({ ...deriveAll(DEFAULT_PARAMS), [KEY.pullStrength]: 0.123 })), "Pull strength");
    expect(shown.value).toBe(0.12);
  });

  it("keeps slider labels short enough for core's label column", () => {
    for (const p of [DEFAULT_PARAMS, CUSTOM_THREE]) {
      const tree = mount(fakeApi(deriveAll(p)));
      const labels = [...ofType(tree, UI.Slider), ...ofType(tree, UI.ColourField)].map((e) => String(e.props.label));
      expect(labels.filter((l) => l.length > 13)).toEqual([]);
    }
  });

  it("names each node's saturation in its history step", () => {
    const rig = fakeApi(deriveAll(DEFAULT_PARAMS));
    const s = slider(mount(rig), "Node 2");
    s.onChange(150);
    s.onCommit?.();
    expect(readParams(rig.develop.getState().paramBag).nodeSat[1]).toBe(1.5);
    expect(rig.commits).toEqual(["Colour Harmony node 2 saturation"]);
  });

  it("resets a custom hue slider to that node's default hue in RYB degrees", () => {
    const tree = mount(fakeApi(deriveAll(CUSTOM_THREE)));
    for (const i of [0, 1, 2]) {
      const expected = ucsToRyb(DEFAULT_PARAMS.customHues[i]) * 360;
      expect(Math.abs((slider(tree, `Hue ${i + 1}`).defaultValue ?? NaN) - expected)).toBeLessThanOrEqual(0.25);
    }
  });

  it("draws the track's colour and reads a picked colour back into RYB degrees", () => {
    const f = field(mount(fakeApi(deriveAll(DEFAULT_PARAMS))), "Anchor");
    expect(f.toRgb?.(120, 100, 50)).toEqual(rybDegToSrgb(120));
    const back = f.fromRgb?.(rybDegToSrgb(120));
    expect(back?.hue).toBeCloseTo(120, 0);
  });

  it("keeps the hue and says why when the picked colour is too grey to have one", () => {
    const rig = fakeApi(deriveAll(DEFAULT_PARAMS));
    const f = field(mount(rig), "Anchor");
    const back = f.fromRgb?.([33 / 255, 30 / 255, 25 / 255]);
    expect(back?.hue).toBe(f.hue);
    expect(rig.notices).toHaveLength(1);
    expect(rig.notices[0].message).toMatch(/grey/);
    expect(rig.notices[0].tone).toBe("info");
  });

  it("shows no notice for a colour that has a hue", () => {
    const rig = fakeApi(deriveAll(DEFAULT_PARAMS));
    field(mount(rig), "Anchor").fromRgb?.([54 / 255, 86 / 255, 137 / 255]);
    expect(rig.notices).toEqual([]);
  });

  it("samples the photo with the harmonizer off, so the pick is the colour it receives", () => {
    const f = field(mount(fakeApi(deriveAll(DEFAULT_PARAMS))), "Anchor");
    expect(f.pick).toEqual({ paramBag: PICK_BAG });
  });

  describe("Infer", () => {
    // The stand-in canvas reads back whatever pixels the frame drawn on it holds.
    beforeEach(() => {
      vi.stubGlobal(
        "OffscreenCanvas",
        class {
          constructor(public width: number, public height: number) {}
          drawn: FakeFrame | null = null;
          getContext() {
            return {
              drawImage: (frame: FakeFrame) => void (this.drawn = frame),
              getImageData: () => ({ data: this.drawn!.data }),
            };
          }
        },
      );
    });
    afterEach(() => vi.unstubAllGlobals());

    const pixels = (...rgb: [number, number, number][]) => {
      const data = new Uint8ClampedArray(rgb.length * 4);
      rgb.forEach(([r, g, b], i) => data.set([r, g, b, 255], i * 4));
      return data;
    };
    // What the photo holds, and what the render shows once the harmonizer has
    // pulled it toward one hue.
    const PHOTO = pixels([230, 40, 30], [30, 200, 220], [240, 60, 40], [40, 190, 230]);
    const PULLED = pixels([230, 40, 30], [230, 60, 40], [240, 60, 40], [220, 50, 30]);

    function inferRig(p: HarmonyParams, rendered = PULLED) {
      const rig = fakeApi(deriveAll(p));
      rig.develop.setState({ photoId: "photo" });
      rig.frame = (options) => ({ width: 2, height: 2, data: options?.paramBag === PICK_BAG ? PHOTO : rendered });
      const button = buttons(mount(rig), "Infer")[0];
      // The scope's sample, as the live sampler publishes it: the render.
      store().getState().setSample(sampleFromRgba(rendered, 2, 2));
      return { rig, infer: button.props.onClick as () => Promise<void> };
    }

    it("scores the photo's hues without the harmonizer, not the pulled render the scope shows", async () => {
      const expected = inferHarmony(sampleFromRgba(PHOTO, 2, 2).histogram);
      const pulled = inferHarmony(sampleFromRgba(PULLED, 2, 2).histogram);
      expect(expected).not.toEqual(pulled);
      const { rig, infer } = inferRig({ ...DEFAULT_PARAMS, pullStrength: 1 });
      await infer();
      const next = readParams(rig.develop.getState().paramBag);
      expect({ rule: next.rule, anchor: next.anchorHue }).toEqual(expected);
      expect(rig.commits).toEqual(["Colour Harmony infer"]);
      expect(rig.details).toEqual([`${RULES[next.rule].label} · anchor ${rotationOf(next)}°`]);
    });

    it("adds no step when the inferred rule and rotation are the ones already set", async () => {
      const r = inferHarmony(sampleFromRgba(PHOTO, 2, 2).histogram);
      const near = { ...DEFAULT_PARAMS, pullStrength: 1, rule: r.rule, anchorHue: r.anchor + 0.0005 };
      expect(rotationOf(near)).toBe(rotationOf({ ...near, anchorHue: r.anchor }));
      const { rig, infer } = inferRig(near, PHOTO);
      rig.registered.patches.length = 0;
      await infer();
      expect(rig.registered.patches).toEqual([]);
      expect(rig.commits).toEqual([]);
      expect(readParams(rig.develop.getState().paramBag).anchorHue).toBe(near.anchorHue);
    });
  });

  it("writes a field's drag as one undo step: live to the bag, one commit with the slider's label", () => {
    const rig = fakeApi(deriveAll(CUSTOM_THREE));
    const tree = mount(rig);
    const f = field(tree, "Colour 2");
    f.onChange({ hue: 200 });
    f.onChange({ hue: 210 });
    expect(rig.commits).toEqual([]);
    f.onCommit?.();
    const next = readParams(rig.develop.getState().paramBag);
    expect(next.customHues[1]).toBeCloseTo(rybToUcsExact(210 / 360), 9);
    expect(next.customHues[0]).toBe(CUSTOM_THREE.customHues[0]);
    expect(rig.commits).toEqual(["Colour Harmony hue 2"]);
    expect(rig.details).toEqual(["Hue 2 210°"]);
  });

  it("writes the anchor field to anchorHue", () => {
    const rig = fakeApi(deriveAll(DEFAULT_PARAMS));
    const f = field(mount(rig), "Anchor");
    f.onChange({ hue: 90 });
    f.onCommit?.();
    expect(readParams(rig.develop.getState().paramBag).anchorHue).toBeCloseTo(rybToUcsExact(0.25), 9);
    expect(rig.commits).toEqual(["Colour Harmony anchor hue"]);
    expect(rig.details).toEqual([`Anchor hue ${rotationOf(readParams(rig.develop.getState().paramBag))}°`]);
  });

  it("writes every param on a first drag, so a preset carries the whole harmony, and commits on release", () => {
    const rig = fakeApi();
    const pull = slider(mount(rig), "Pull strength");
    pull.onChange(0.6);
    pull.onCommit?.();
    const bag = rig.develop.getState().paramBag;
    for (const k of PARAM_KEYS) expect(k in bag).toBe(true);
    expect(readParams(bag)).toEqual({ ...DEFAULT_PARAMS, pullStrength: 0.6 });
    expect(rig.commits).toEqual(["Colour Harmony pull strength"]);
  });

  it("writes a later drag as the one key it changes, so History shows its value", () => {
    const rig = fakeApi();
    slider(mount(rig), "Pull strength").onChange(0.6);
    rig.registered.patches.length = 0;
    slider(mount(rig), "Pull strength").onChange(0.7);
    expect(rig.registered.patches).toEqual([{ [KEY.pullStrength]: 0.7 }]);
  });

  it("writes what the stages read through deriveAll, from a bag that holds the full set", () => {
    const rig = fakeApi(deriveAll(DEFAULT_PARAMS));
    slider(mount(rig), "Pull strength").onChange(0.6);
    expect(rig.develop.getState().paramBag).toEqual(deriveAll({ ...DEFAULT_PARAMS, pullStrength: 0.6 }));
    expect(rig.registered.patches).toEqual([{ [KEY.pullStrength]: 0.6 }]);
  });

  it("brings the custom palette back after the rule goes to another rule and back", () => {
    const palette = { ...DEFAULT_PARAMS, rule: CUSTOM_RULE, customNodes: 4, customHues: [0.34, 0.65, 0.93, 0.09] };
    const rig = fakeApi(deriveAll(palette));
    const rule = ofType(mount(rig), UI.Select)[0].props as unknown as SelectProps;
    rule.onChange("0");
    rule.onChange(String(CUSTOM_RULE));
    const back = readParams(rig.develop.getState().paramBag);
    expect(back.rule).toBe(CUSTOM_RULE);
    expect(back.customHues).toEqual(palette.customHues);
    expect(back.customNodes).toBe(4);
  });

  it("still seeds Custom from the rule once its palette was changed there", () => {
    const palette = { ...DEFAULT_PARAMS, rule: CUSTOM_RULE, customNodes: 4, customHues: [0.34, 0.65, 0.93, 0.09] };
    const rig = fakeApi(deriveAll(palette));
    const tree = mount(rig);
    const rule = ofType(tree, UI.Select)[0].props as unknown as SelectProps;
    rule.onChange("3");
    slider(elements(HarmonyPanel()), "Anchor hue").onChange(200);
    rule.onChange(String(CUSTOM_RULE));
    const seeded = readParams(rig.develop.getState().paramBag);
    expect(seeded.customNodes).toBe(2);
    expect(seeded.customHues.slice(0, 2)).toEqual(harmonyNodes({ ...seeded, rule: 3 }).nodes);
  });
});

// What measures or picks from the whole photo drives the photo's own harmony,
// so a mask's panel leaves it out.
describe("HarmonyPanel styling", () => {
  it("sets the node count in the extension's small-text class, with no inline type size", () => {
    const rig = fakeApi(deriveAll(DEFAULT_PARAMS));
    const tree = mount(rig);
    const count = tree.find((e) => e.type === "span" && e.children.some((c) => typeof c === "string" && /nodes?$/.test(c)));
    expect(count?.props.className).toBe(CLS.count);
    expect((count?.props.style as { fontSize?: unknown } | undefined)?.fontSize).toBeUndefined();
  });

  it("colours the scope's surface from the ui tokens", () => {
    const rig = fakeApi(deriveAll(DEFAULT_PARAMS));
    initRuntime(rig.api);
    initStore();
    const canvas = elements(HarmonyScope()).find((e) => e.type === "canvas");
    expect((canvas?.props.style as { background?: string }).background).toBe("surface-token");
  });

  it("pads the panel as its siblings do and spaces every slider group two apart", () => {
    const rig = fakeApi(deriveAll(DEFAULT_PARAMS));
    const tree = mount(rig);
    expect(tree[0].type).toBe(UI.Stack);
    expect(tree[0].props).toMatchObject({ gap: 6, style: { padding: 12 } });
    const maskRig = fakeApi();
    maskRig.inMask(deriveAll(DEFAULT_PARAMS));
    expect(mount(maskRig)[0].props.style).toBeUndefined();
    const effect = tree.find((e) => e.props.key === "effect");
    expect(effect?.type).toBe(UI.Stack);
    expect(effect?.props.gap).toBe(2);
    expect(tree.find((e) => e.props.key === "anchor")?.props.gap).toBe(2);
    expect(ofType(tree, UI.Panel)).toEqual([]);
    const saturation = ofType(tree, UI.Section).find((e) => e.props.title === "Saturation");
    const group = saturation?.children.find(isElement);
    expect(group?.type).toBe(UI.Stack);
    expect(group?.props.gap).toBe(2);
  });

  it("prints the rule and rotation under the plot in the readout class, not over the hue ring", () => {
    const complementary = { ...DEFAULT_PARAMS, rule: 3, anchorHue: 0.55 };
    for (const [p, text] of [
      [complementary, `${rotationOf(complementary)}° Complementary`],
      [CUSTOM_THREE, CUSTOM_THREE.customHues.slice(0, 3).map((hue) => `${hueDegrees(hue)}°`).join(" ")],
    ] as const) {
      const rig = fakeApi(deriveAll(p));
      initRuntime(rig.api);
      initStore();
      const tree = elements(HarmonyScope());
      const readout = tree.find((e) => e.props.className === CLS.readout);
      expect(readout?.children).toEqual([text]);
      expect(tree.indexOf(readout!)).toBeGreaterThan(tree.findIndex((e) => e.type === "canvas"));
    }
  });

  // The readout is one line of mono text, 13 px under Larger text, about
  // 7.8 px a character; in the narrowest dock it has 154 px.
  it("prints a Custom palette as its hues alone, on one line in the narrowest dock with Larger text", () => {
    const widest = { ...DEFAULT_PARAMS, rule: CUSTOM_RULE, customNodes: 4, customHues: [359, 358, 357, 356].map((d) => rybToUcsExact(d / 360)) };
    const text = readoutText(widest);
    expect(text).not.toContain("Custom");
    expect(text.length * 13 * 0.6).toBeLessThanOrEqual(154);
  });

  it("titles the readout with its text, which a long rule name may run past", () => {
    const p = { ...DEFAULT_PARAMS, rule: 2 };
    const rig = fakeApi(deriveAll(p));
    initRuntime(rig.api);
    initStore();
    const readout = elements(HarmonyScope()).find((e) => e.props.className === CLS.readout);
    expect(readout?.props.title).toBe(readoutText(p));
  });

  it("redraws the scope when the theme or its colour overrides change", () => {
    const rig = fakeApi(deriveAll(DEFAULT_PARAMS));
    initRuntime(rig.api);
    initStore();
    rig.effects.length = 0;
    HarmonyScope();
    const draw = rig.effects.find((deps) => deps.includes(rig.themeId));
    expect(draw).toBeDefined();
    expect(draw).toContain(rig.colorOverrides);
  });
});

describe("HarmonyPanel in a mask", () => {
  it("shows the mask's harmony, not the photo's", () => {
    const rig = fakeApi(deriveAll({ ...DEFAULT_PARAMS, pullStrength: 0.8 }));
    rig.inMask(deriveAll({ ...DEFAULT_PARAMS, pullStrength: 0.3 }));
    expect(slider(mount(rig), "Pull strength").value).toBe(0.3);
  });

  it("leaves the mask reading every derived value, each change from the mask's bag as it is now, and commits once", () => {
    const rig = fakeApi();
    const mask = rig.inMask();
    const tree = mount(rig);
    // Two changes off one render: the second starts from the first's write.
    slider(tree, "Pull strength").onChange(0.5);
    const smoothing = slider(tree, "Smoothing");
    smoothing.onChange(1);
    smoothing.onCommit?.();
    const bag = mask.getState().bag;
    expect(Object.fromEntries(ALL_KEYS.map((k) => [k, heldValue(bag, k)]))).toEqual(
      deriveAll({ ...DEFAULT_PARAMS, pullStrength: 0.5, smoothing: 1 }),
    );
    expect(rig.develop.getState().paramBag).toEqual({});
    expect(rig.commits).toEqual(["mask: Colour Harmony smoothing"]);
  });

  it("leaves out the scope and Infer, for a rule and for custom nodes", () => {
    for (const p of [DEFAULT_PARAMS, CUSTOM_THREE]) {
      const rig = fakeApi();
      rig.inMask(deriveAll(p));
      const tree = mount(rig);
      expect(ofType(tree, HarmonyScope)).toEqual([]);
      expect(buttons(tree, "Infer")).toEqual([]);
    }
    // The custom node rows themselves stay.
    const rig = fakeApi();
    rig.inMask(deriveAll(CUSTOM_THREE));
    expect(ofType(mount(rig), UI.Slider).map((e) => e.props.label)).toEqual(expect.arrayContaining(["Hue 1", "Hue 2", "Hue 3"]));
  });

  it("writes a colour field's change to the mask, not the photo", () => {
    const rig = fakeApi();
    const mask = rig.inMask(deriveAll(CUSTOM_THREE));
    const f = field(mount(rig), "Colour 1");
    f.onChange({ hue: 45 });
    f.onCommit?.();
    expect(readParams(mask.getState().bag).customHues[0]).toBeCloseTo(rybToUcsExact(45 / 360), 9);
    expect(rig.develop.getState().paramBag).toEqual({});
    expect(rig.commits).toEqual(["mask: Colour Harmony hue 1"]);
  });

  it("writes nothing to the photo, whatever it is given", () => {
    const rig = fakeApi();
    rig.inMask(deriveAll(CUSTOM_THREE));
    const tree = mount(rig);
    for (const b of ofType(tree, UI.Button)) (b.props.onClick as (() => void) | undefined)?.();
    for (const s of ofType(tree, UI.Slider).map(sliderProps)) {
      s.onChange(s.max ?? 1);
      s.onCommit?.();
    }
    for (const s of ofType(tree, UI.Select)) (s.props as unknown as SelectProps).onChange("6");
    expect(rig.registered.patches).toEqual([]);
    expect(rig.develop.getState().paramBag).toEqual({});
  });
});

describe("slider tracks", () => {
  const byte = (v: number) => Math.round(v * 255);
  const colours = (css: string) =>
    [...css.matchAll(/rgb\((\d+), (\d+), (\d+)\)/g)].map((m) => [Number(m[1]), Number(m[2]), Number(m[3])]);
  const withTrack = (tree: FakeElement[]) =>
    ofType(tree, UI.Slider).map(sliderProps).filter((s) => s.trackBackground !== undefined);

  /** The tracks as the panel drew them before they came from api.ui.gradients. */
  const legacyHue = () => Array.from({ length: 25 }, (_, i) => rybDegToSrgb((i / 24) * 360).map(byte));
  const legacySaturation = (hue: number) => {
    const edge = findMaxChroma(hue);
    const swatch = edge * 0.85;
    return Array.from({ length: 9 }, (_, i) => {
      const s = i / 8;
      const chroma = s <= 0.5 ? s * 2 * swatch : swatch + (s - 0.5) * 2 * (edge - swatch);
      return swatchColor(hue, chroma).map(byte);
    });
  };

  it("draws the anchor hue track as the RYB wheel through api.ui.gradients.sample", () => {
    const rig = fakeApi(deriveAll(DEFAULT_PARAMS));
    const hue = withTrack(mount(rig))[0];
    expect(hue.trackBackground).toBe(rig.api.ui.gradients.sample((t) => rybDegToSrgb(t * 360), 25));
    expect(colours(hue.trackBackground!)).toEqual(legacyHue());
  });

  it("draws each node's saturation track from the grey to the swatch chroma to the gamut edge", () => {
    const rig = fakeApi(deriveAll(CUSTOM_THREE));
    const tree = mount(rig);
    const nodes = harmonyNodes(readParams(deriveAll(CUSTOM_THREE))).nodes;
    nodes.forEach((hue, i) => {
      const track = slider(tree, `Node ${i + 1}`).trackBackground!;
      expect(colours(track), `node ${i + 1}`).toEqual(legacySaturation(hue));
    });
  });

  it("gives the custom rule's hue sliders the same wheel", () => {
    const tracks = withTrack(mount(fakeApi(deriveAll(CUSTOM_THREE)))).filter((s) => /^Hue/.test(s.label));
    expect(tracks).toHaveLength(3);
    for (const s of tracks) expect(colours(s.trackBackground!)).toEqual(legacyHue());
  });
});
