// It edits whatever useParamScope hands it: the photo's bag in the dock, a
// mask's in the Masking panel's Adjust tab. The scope and Infer measure
// from the whole photo, and the scope's wheel writes the photo's bag, so they
// show only in the dock.

import { unharmonizedSample } from "./capture";
import { PICK_BAG, hasHue, rgbToRybDeg, rybDegToSrgb } from "./colour";
import {
  CUSTOM_RULE,
  DEFAULT_PARAMS,
  MAX_NODES,
  RULES,
  findMaxChroma,
  harmonyNodes,
  hueDegrees,
  hueToSrgb,
  inferHarmony,
  rotationOf,
  rybToUcsExact,
  swatchColor,
  ucsToRyb,
  type HarmonyParams,
} from "./harmony";
import { RANGE, editPatch, readParams } from "./params";
import { api, h } from "./runtime";
import { HarmonyScope } from "./ScopeView";
import { changeRule, store } from "./store";
import { CLS } from "./styles";

const HUE_STOPS = 24;
const SAT_STOPS = 8;
/** darktable's swatch chroma, 85 % of the gamut edge. */
const SWATCH_FRACTION = 0.85;

const css = (rgb: readonly number[]) =>
  `rgb(${Math.round(rgb[0] * 255)}, ${Math.round(rgb[1] * 255)}, ${Math.round(rgb[2] * 255)})`;

let hueTrack: string | null = null;
/** The anchor and custom hue sliders' track: the RYB wheel in degrees. */
function hueTrackCss(): string {
  hueTrack ??= api().ui.gradients.sample((t) => rybDegToSrgb(t * 360), HUE_STOPS + 1);
  return hueTrack;
}

const satTracks = new Map<number, string>();
/** A saturation slider's track (darktable's _paint_sat_slider): grey to the
 *  swatch chroma over the first half, on to the gamut edge over the second. */
function satTrackCss(hue: number): string {
  const key = Math.round(hue * 1000);
  const cached = satTracks.get(key);
  if (cached) return cached;
  const edge = findMaxChroma(hue);
  const swatch = edge * SWATCH_FRACTION;
  const track = api().ui.gradients.sample((s) => {
    const chroma = s <= 0.5 ? s * 2 * swatch : swatch + (s - 0.5) * 2 * (edge - swatch);
    return swatchColor(hue, chroma);
  }, SAT_STOPS + 1);
  satTracks.set(key, track);
  return track;
}

/** Whole degrees: the harmony rotates in them (rotationOf), the scope prints
 *  them, and a sign and a decimal would overflow the Slider's value box under
 *  Larger text. */
const HUE_STEP_DEG = 1;

/** The Slider prints its value as given and takes a typed one unchecked, so
 *  a value is shown, and written, on its step and inside its range. */
const onStep = (v: number, step: number, min: number, max: number) => {
  const snapped = Math.round(v / step) * step;
  const clamped = snapped < min ? min : snapped > max ? max : snapped;
  return Number(clamped.toFixed(4));
};

const wrapDeg = (deg: number) => ((deg % 360) + 360) % 360;
const degToUcs = (deg: number) => rybToUcsExact(wrapDeg(deg) / 360);

const DEFAULT_ANCHOR_DEG = rotationOf(DEFAULT_PARAMS);

export function HarmonyPanel() {
  const { Slider } = api().components;
  const { Button, Select, Row, Stack, Section, ColourField, notify, tokens } = api().ui;
  const scope = api().develop.useParamScope();
  const t = api().i18n.useT();
  const inMask = scope.maskId !== null;
  const sample = store()((s) => s.sample);

  const p = readParams(scope.getParams());
  const isCustom = p.rule === CUSTOM_RULE;
  const harmony = harmonyNodes(p);
  // Slider drags outrun React's renders, so each change starts from the bag
  // the scope holds now rather than this render's snapshot.
  const live = (): HarmonyParams => readParams(scope.getParams());
  const apply = (next: HarmonyParams) => {
    const patch = editPatch(scope.getParams(), next);
    if (Object.keys(patch).length > 0) scope.setParams(patch);
  };
  const commit = (what: string, detail?: string) => scope.commit(`Colour Harmony ${what}`, detail ? { detail } : undefined);

  interface SliderSpec {
    label: string;
    /** The label as shown, where it is built from a number; defaults to the
     *  label in the language in use. */
    shown?: string;
    /** The History step's name after "Colour Harmony", where the label alone
     *  doesn't say what changed. Defaults to the label. */
    history?: string;
    value: number;
    range: readonly [number, number];
    step: number;
    defaultValue: number;
    update: (current: HarmonyParams, v: number) => HarmonyParams;
    trackBackground?: string;
    /** What the step did, for a value the History row can't show as the slider does. */
    detail?: (current: HarmonyParams) => string;
  }

  const slider = ({ label, shown, history, value, range: [min, max], step, defaultValue, update, trackBackground, detail }: SliderSpec) =>
    h(Slider, {
      key: label,
      label: shown ?? t(label),
      value: onStep(value, step, min, max),
      min,
      max,
      step,
      defaultValue,
      trackBackground,
      onChange: (v: number) => apply(update(live(), onStep(v, step, min, max))),
      onCommit: () => commit((history ?? label).toLowerCase(), detail?.(live())),
    });

  const swatch = (hue: number, key: string) =>
    h("div", {
      key,
      style: {
        width: 22,
        height: 22,
        flex: "0 0 auto",
        borderRadius: 4,
        background: css(hueToSrgb(hue)),
        border: `1px solid ${tokens.border}`,
      },
    });

  // An inferred anchor is a whole degree; one that rotates the harmony no
  // further than the hue already set changes nothing the photo shows.
  const infer = async () => {
    const s = await unharmonizedSample().catch(() => null);
    if (!s) return;
    const r = inferHarmony(s.histogram);
    const current = live();
    const next = { ...current, rule: r.rule, anchorHue: r.anchor };
    if (next.rule === current.rule && rotationOf(next) === rotationOf(current)) return;
    apply(next);
    commit("infer", `${RULES[next.rule].label} · anchor ${rotationOf(next)}°`);
  };

  const ruleRow = h(
    Row,
    { key: "rule", gap: 6 },
    h(
      "div",
      { style: { flex: "1 1 auto", minWidth: 0 } },
      h(Select, {
        value: String(p.rule),
        ariaLabel: t("Harmony rule"),
        options: RULES.map((r) => ({ value: String(r.id), label: t(r.label) })),
        onChange: (v: string) => {
          apply(changeRule(live(), Number(v)));
          commit("rule", RULES[Number(v)].label);
        },
      }),
    ),
    inMask
      ? null
      : h(
          Button,
          {
            size: "sm",
            disabled: !sample,
            title: t(
              "Infer from the image: score every rule and anchor against the image's hue distribution and pick the palette it already covers best",
            ),
            onClick: infer,
          },
          t("Infer"),
        ),
  );

  const hueSlider = (
    label: string,
    shown: string,
    shownDeg: number,
    defaultDeg: number,
    update: (current: HarmonyParams, ucs: number) => HarmonyParams,
    degOf: (current: HarmonyParams) => number,
  ) =>
    slider({
      detail: (current) => `${label} ${degOf(current)}°`,
      label,
      shown,
      value: shownDeg,
      range: [0, 360],
      step: HUE_STEP_DEG,
      defaultValue: defaultDeg,
      update: (current, deg) => update(current, degToUcs(deg)),
      trackBackground: hueTrackCss(),
    });

  // A hue as a field over its slider. The field works in RYB degrees like the
  // slider, and its eyedropper samples the photo without the harmonizer, the
  // colour the stages receive. One drag is one undo step under the slider's
  // label.
  const hueControl = (
    key: string,
    fieldLabel: string,
    sliderLabel: string,
    sliderShown: string,
    hue: number,
    shownDeg: number,
    defaultDeg: number,
    update: (current: HarmonyParams, ucs: number) => HarmonyParams,
    degOf: (current: HarmonyParams) => number,
  ) => {
    const deg = ucsToRyb(hue) * 360;
    return h(
      Stack,
      { key, gap: 2 },
      h(ColourField, {
        label: fieldLabel,
        hue: deg,
        title: t("Click to choose the hue; the eyedropper takes it from the image"),
        toRgb: (hueDeg: number) => rybDegToSrgb(hueDeg),
        fromRgb: (rgb) => {
          if (!hasHue(rgb)) notify({ message: t("That colour is too close to grey to have a hue, so the hue is unchanged."), tone: "info" });
          return { hue: rgbToRybDeg(rgb, deg), saturation: 100, lightness: 50 };
        },
        pick: { paramBag: PICK_BAG },
        onChange: (v: { hue: number }) => apply(update(live(), degToUcs(v.hue))),
        onCommit: () => commit(sliderLabel.toLowerCase(), `${sliderLabel} ${degOf(live())}°`),
      }),
      hueSlider(sliderLabel, sliderShown, shownDeg, defaultDeg, update, degOf),
    );
  };

  const anchorRow = isCustom
    ? null
    : hueControl("anchor", t("Anchor"), "Anchor hue", t("Anchor hue"), p.anchorHue, rotationOf(p), DEFAULT_ANCHOR_DEG, (current, ucs) => ({ ...current, anchorHue: ucs }), rotationOf);

  const customRows = isCustom
    ? [
        slider({
          label: "Nodes",
          value: p.customNodes,
          range: [2, MAX_NODES],
          step: 1,
          defaultValue: DEFAULT_PARAMS.customNodes,
          update: (current, v) => ({ ...current, customNodes: Math.round(v) }),
        }),
        ...p.customHues.slice(0, p.customNodes).map((hue, i) =>
          hueControl(`custom-${i}`, t("Colour {number}", { number: i + 1 }), `Hue ${i + 1}`, t("Hue {number}", { number: i + 1 }), hue, hueDegrees(hue), hueDegrees(DEFAULT_PARAMS.customHues[i]), (current, ucs) => ({
            ...current,
            customHues: current.customHues.map((v, k) => (k === i ? ucs : v)),
          }), (current) => hueDegrees(current.customHues[i])),
        ),
      ]
    : null;

  const swatchRow = isCustom
    ? null
    : h(
        Row,
        { key: "swatches", gap: 6 },
        ...harmony.nodes.map((hue, i) => swatch(hue, `node-${i}`)),
        h("span", { className: CLS.count }, t("{count} nodes", { count: harmony.count })),
      );

  const effectSliders = [
    slider({
      label: "Pull strength",
      value: p.pullStrength,
      range: RANGE.pullStrength,
      step: 0.01,
      defaultValue: DEFAULT_PARAMS.pullStrength,
      update: (c, v) => ({ ...c, pullStrength: v }),
    }),
    slider({
      label: "Pull width",
      value: p.pullWidth,
      range: RANGE.pullWidth,
      step: 0.01,
      defaultValue: DEFAULT_PARAMS.pullWidth,
      update: (c, v) => ({ ...c, pullWidth: v }),
    }),
    slider({
      label: "Neutrals",
      history: "neutral protection",
      value: p.neutralProtection,
      range: RANGE.neutralProtection,
      step: 0.01,
      defaultValue: DEFAULT_PARAMS.neutralProtection,
      update: (c, v) => ({ ...c, neutralProtection: v }),
    }),
    slider({
      label: "Smoothing",
      value: p.smoothing,
      range: RANGE.smoothing,
      step: 0.01,
      defaultValue: DEFAULT_PARAMS.smoothing,
      update: (c, v) => ({ ...c, smoothing: v }),
    }),
  ];

  // A Section, as Channel Mixer's groups are: a nested Panel insets its body,
  // which left these tracks a few pixels wide in a narrow dock.
  const [satLo, satHi] = RANGE.nodeSat;
  const saturation = h(
    Section,
    { key: "saturation", title: t("Saturation") },
    h(
      Stack,
      { gap: 2 },
      ...harmony.nodes.map((hue, i) =>
        slider({
          label: `Node ${i + 1}`,
          shown: t("Node {number}", { number: i + 1 }),
          history: `node ${i + 1} saturation`,
          value: p.nodeSat[i] * 100,
          range: [satLo * 100, satHi * 100],
          step: 1,
          defaultValue: 100,
          update: (c, v) => ({ ...c, nodeSat: c.nodeSat.map((s, k) => (k === i ? v / 100 : s)) }),
          trackBackground: satTrackCss(hue),
        }),
      ),
    ),
  );

  // A mask's copy sits in the mask card, which insets its body already.
  return h(
    Stack,
    { gap: 6, style: inMask ? undefined : { padding: 12 } },
    inMask ? null : h(HarmonyScope, { key: "scope" }),
    ruleRow,
    anchorRow,
    ...(customRows ?? []),
    swatchRow,
    h(Stack, { key: "effect", gap: 2 }, ...effectSliders),
    saturation,
  );
}
