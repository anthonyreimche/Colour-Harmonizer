// The RYB vectorscope with darktable's colour harmony guides, drawn from the
// live sample (capture.ts) on a square canvas at the top of the panel. Its
// wheel is darktable's vectorscope wheel: a notch rotates the harmony 15° on
// the RYB wheel (snapped), Ctrl a degree, Shift cycles the guide width, Alt
// cycles the rule; custom nodes rotate as a group. Changes go to the bag live
// and commit after a short pause, one gesture one undo entry, named for what
// it changed.
//
// The plot sits on the panel's themed surface (var(--color-surface-0)). A
// canvas stroke can't name a CSS variable, so the ink is the theme's text
// tokens as the canvas resolves them, and the plot redraws when the theme or
// its overrides change. The density is coloured by the RYB ring and lifted
// toward white on a dark surface, black on a light one, or as the
// `densityShade` setting holds it; outside the guide sectors it is dimmed by
// the `dim` setting. The rule and rotation (for Custom, each node's hue) are
// text under the plot, where they follow Larger text and never cross the
// ring.

import type { CSSProperties } from "react";
import { startLiveSampler } from "./capture";
import {
  CUSTOM_RULE,
  RULES,
  hueDegrees,
  rotationOf,
  rybToUcsExact,
  switchRule,
  ucsToRyb,
  wrapHue,
  type HarmonyParams,
} from "./harmony";
import { editPatch, readParams } from "./params";
import { api, h } from "./runtime";
import {
  DEFAULT_DIM,
  DENSITY_SHADES,
  GUIDE_WIDTHS,
  baseLog,
  customSectors,
  cycle,
  densityIntensity,
  densityLiftTarget,
  densityScale,
  hueAtPlotAngle,
  hueRingColors,
  plotAngle,
  polarToPoint,
  ruleSectors,
  sameDensity,
  wheelStep,
  type DensityShade,
  type DensitySource,
  type GuideWidth,
  type ScopeScale,
  type Sector,
} from "./scope";
import { noteRuleChange, store, type ScopeSample } from "./store";
import { CLS } from "./styles";

export const SETTING = { scale: "scale", guideWidth: "guideWidth", dim: "dim", densityShade: "densityShade" } as const;
export const GUIDE_WIDTH_ORDER: readonly GuideWidth[] = ["normal", "large", "narrow", "line"];

const COMMIT_DELAY_MS = 300;
const RING_STOPS = 48;
const RING_WIDTH_PX = 3;
const PLOT_MARGIN_PX = 8;
const VERTEX_RADIUS_PX = 3;
const COLOUR_LUT_SIZE = 360;
/** darktable lifts the plotted hue mesh toward white (hard light, 55 %). */
const DENSITY_LIFT = 0.45;
const HINT =
  "Scroll to rotate the harmony by 15° · Ctrl+scroll for 1° · Shift+scroll changes the guide width · Alt+scroll cycles the rule";

export interface ScopePrefs {
  scale: ScopeScale;
  guideWidth: GuideWidth;
  dim: number;
  densityShade: DensityShade;
}

export function readPrefs(): ScopePrefs {
  const s = api().settings;
  const scale = s.get<string>(SETTING.scale, "log");
  const width = s.get<string>(SETTING.guideWidth, "normal");
  const dim = s.get<number>(SETTING.dim, DEFAULT_DIM);
  const shade = s.get<string>(SETTING.densityShade, "theme");
  return {
    scale: scale === "linear" ? "linear" : "log",
    guideWidth: (GUIDE_WIDTH_ORDER as readonly string[]).includes(width) ? (width as GuideWidth) : "normal",
    dim: typeof dim === "number" && Number.isFinite(dim) ? Math.min(1, Math.max(0, dim)) : DEFAULT_DIM,
    densityShade: (DENSITY_SHADES as readonly string[]).includes(shade) ? (shade as DensityShade) : "theme",
  };
}

const css = (rgb: readonly number[], alpha = 1) =>
  `rgba(${Math.round(rgb[0] * 255)}, ${Math.round(rgb[1] * 255)}, ${Math.round(rgb[2] * 255)}, ${alpha})`;

const RING = hueRingColors(RING_STOPS);
const COLOUR_LUT = hueRingColors(COLOUR_LUT_SIZE);

export interface ScopeInk {
  ink: string;
  faint: string;
  /** Whether the resolved surface is dark. */
  dark: boolean;
}

/** The theme's text colours as the canvas resolves them, and whether its
 *  surface is dark. Where a token is missing, ink that reads against it. */
export function scopeInk(canvas: HTMLCanvasElement): ScopeInk {
  const cs = getComputedStyle(canvas);
  const token = (name: string) => cs.getPropertyValue(name).trim();
  const m = cs.backgroundColor.match(/\d+(?:\.\d+)?/g);
  const dark = m ? (Number(m[0]) + Number(m[1]) + Number(m[2])) / (3 * 255) < 0.5 : true;
  const fallback = dark
    ? { ink: "rgba(235, 235, 235, 0.9)", faint: "rgba(235, 235, 235, 0.35)" }
    : { ink: "rgba(25, 25, 25, 0.85)", faint: "rgba(25, 25, 25, 0.35)" };
  return {
    ink: token("--color-text-primary") || fallback.ink,
    faint: token("--color-text-muted") || fallback.faint,
    dark,
  };
}

interface DensityLayer extends DensitySource {
  canvas: HTMLCanvasElement;
}

/** The plotted density as an RGBA layer at device resolution, coloured by
 *  the ring hue and lifted toward `lift` (1 white, 0 black) with intensity. */
function buildDensity(sample: ScopeSample, scale: ScopeScale, sizePx: number, plotRadiusPx: number, lift: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = sizePx;
  canvas.height = sizePx;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const bins = new Uint32Array(sizePx * sizePx);
  const c = sizePx / 2;
  for (let i = 0; i < sample.count; i++) {
    const [x, y] = polarToPoint(sample.points[i * 2], sample.points[i * 2 + 1], scale);
    const ix = Math.round(c + x * plotRadiusPx);
    const iy = Math.round(c - y * plotRadiusPx);
    if (ix >= 0 && ix < sizePx && iy >= 0 && iy < sizePx) bins[iy * sizePx + ix]++;
  }
  const gain = densityScale(2 * plotRadiusPx, sample.count);
  const image = ctx.createImageData(sizePx, sizePx);
  const px = image.data;
  for (let iy = 0; iy < sizePx; iy++) {
    for (let ix = 0; ix < sizePx; ix++) {
      const count = bins[iy * sizePx + ix];
      if (count === 0) continue;
      const v = densityIntensity(count, gain);
      const turn = hueAtPlotAngle(Math.atan2(c - iy, ix - c));
      const colour = COLOUR_LUT[Math.floor(turn * COLOUR_LUT_SIZE) % COLOUR_LUT_SIZE];
      const k = DENSITY_LIFT * v;
      const o = (iy * sizePx + ix) * 4;
      px[o] = Math.round(255 * (colour[0] * (1 - k) + lift * k));
      px[o + 1] = Math.round(255 * (colour[1] * (1 - k) + lift * k));
      px[o + 2] = Math.round(255 * (colour[2] * (1 - k) + lift * k));
      px[o + 3] = Math.round(255 * v);
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

function sectorsOf(p: HarmonyParams, halfWidth: number): Sector[] {
  if (p.rule === CUSTOM_RULE) {
    return customSectors(p.customHues.slice(0, p.customNodes).map(ucsToRyb), halfWidth);
  }
  return ruleSectors(p.rule, rotationOf(p), halfWidth);
}

function sectorPath(ctx: CanvasRenderingContext2D, sectors: Sector[], cx: number, cy: number, R: number, scale: ScopeScale): void {
  ctx.beginPath();
  for (const s of sectors) {
    const r = R * (scale === "log" ? baseLog(s.radius, 1) : s.radius);
    ctx.moveTo(cx, cy);
    // Canvas angles run clockwise (y down); plot angles counter-clockwise.
    ctx.arc(cx, cy, r, -plotAngle(s.a0), -plotAngle(s.a1), true);
    ctx.closePath();
  }
}

/** The wheel's effect on the params (darktable's _vec_eventbox_scroll).
 *  `leftCustom` is switchRule's, for an Alt notch back to Custom. */
export function wheelParams(
  p: HarmonyParams,
  delta: number,
  ctrl: boolean,
  alt: boolean,
  altDelta: number,
  leftCustom: HarmonyParams | null = null,
): HarmonyParams {
  if (alt) return switchRule(p, cycle(RULES.length, p.rule, altDelta), leftCustom);
  if (p.rule === CUSTOM_RULE) {
    const step = ctrl ? 1 / 360 : 15 / 360;
    return {
      ...p,
      customHues: p.customHues.map((hue, i) => (i < p.customNodes ? rybToUcsExact(wrapHue(ucsToRyb(hue) + delta * step)) : hue)),
    };
  }
  const rotation = wheelStep(ctrl ? "fine" : "coarse", rotationOf(p), delta);
  return { ...p, anchorHue: rybToUcsExact(rotation / 360) };
}

/** The text under the plot: the rotation and the rule, `name` giving the
 *  rule's name as shown, or for Custom each node's hue, as its Hue slider
 *  shows it. Four hues and the rule's name would run onto a second line in a
 *  narrow dock, and the rule Select under the scope already says Custom. */
export function readoutText(p: HarmonyParams, name: (rule: string) => string = (rule) => rule): string {
  if (p.rule === CUSTOM_RULE) return p.customHues.slice(0, p.customNodes).map((hue) => `${hueDegrees(hue)}°`).join(" ");
  const rule = RULES[p.rule];
  return `${rotationOf(p)}° ${rule ? name(rule.label) : ""}`;
}

/** The History step a wheel gesture makes. */
export function wheelLabel(alt: boolean): string {
  return alt ? "Colour Harmony rule" : "Colour Harmony rotate";
}

export interface GestureCommitter {
  /** A wheel notch of the gesture `label` names; commits once it pauses. */
  push(label: string): void;
  /** Commits a pending gesture now. */
  flush(): void;
}

/** One History step per gesture: notches commit together after `delayMs`
 *  without one, and a notch of another kind closes the step before it, so
 *  each step keeps the name of what it did. */
export function gestureCommitter(commit: (label: string) => void, delayMs: number): GestureCommitter {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let pending: string | null = null;
  const flush = () => {
    if (timer !== null) clearTimeout(timer);
    timer = null;
    const label = pending;
    pending = null;
    if (label !== null) commit(label);
  };
  return {
    push(label) {
      if (pending !== null && pending !== label) flush();
      if (timer !== null) clearTimeout(timer);
      pending = label;
      timer = setTimeout(flush, delayMs);
    },
    flush,
  };
}

export function HarmonyScope() {
  const { useEffect, useRef, useState } = api().react;
  const dev = api().stores.useDevelopStore;
  const t = api().i18n.useT();
  const sample = store()((s) => s.sample);
  const paramBag = dev((s) => s.paramBag);
  const themeId = api().stores.useThemeStore((s) => s.activeId);
  const colorOverrides = api().stores.useSettings((s) => s.colorOverrides);
  const [size, setSize] = useState(240);
  const [prefsEpoch, setPrefsEpoch] = useState(0);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const densityRef = useRef<DensityLayer | null>(null);
  const gesture = useRef<GestureCommitter | null>(null);
  gesture.current ??= gestureCommitter((label) => void dev.getState().commitEdit(label), COMMIT_DELAY_MS);

  useEffect(() => startLiveSampler(), []);
  useEffect(() => api().settings.onChange(() => setPrefsEpoch((e: number) => e + 1)), []);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0].contentRect.width;
      if (w > 0) setSize(Math.round(w));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => () => gesture.current?.flush(), []);

  // Attached natively (non-passive) so the dock does not scroll; React's
  // onWheel is passive and cannot preventDefault.
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const dominant = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? -e.deltaX : e.deltaY;
      const delta = dominant > 0 ? 1 : dominant < 0 ? -1 : 0;
      if (delta === 0) return;
      if (e.shiftKey) {
        const prefs = readPrefs();
        const next = GUIDE_WIDTH_ORDER[cycle(GUIDE_WIDTH_ORDER.length, GUIDE_WIDTH_ORDER.indexOf(prefs.guideWidth), delta)];
        api().settings.set(SETTING.guideWidth, next);
        setPrefsEpoch((v: number) => v + 1);
        return;
      }
      const selection = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const altDelta = selection > 0 ? 1 : -1;
      const state = dev.getState();
      if (!state.photoId) return;
      const current = readParams(state.paramBag);
      const next = wheelParams(current, delta, e.ctrlKey, e.altKey, altDelta, store().getState().leftCustom);
      if (e.altKey) noteRuleChange(current, next);
      state.setDynParams(editPatch(state.paramBag, next));
      gesture.current?.push(wheelLabel(e.altKey));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const W = size;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(W * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, W);

    const prefs = readPrefs();
    const p = readParams(paramBag);
    const { ink, faint, dark } = scopeInk(canvas);
    const cx = W / 2;
    const cy = W / 2;
    const R = W / 2 - PLOT_MARGIN_PX;
    if (R <= 4) return;

    // Hue ring and the six RYB vertices. A conic stop at fraction f sits at
    // canvas angle f·2π (clockwise, y down), which is plot angle −f·2π.
    const ring = ctx.createConicGradient(0, cx, cy);
    for (let i = 0; i <= RING_STOPS; i++) {
      const hue = hueAtPlotAngle((-i / RING_STOPS) * 2 * Math.PI);
      ring.addColorStop(i / RING_STOPS, css(RING[Math.round(hue * RING_STOPS) % RING_STOPS], 0.85));
    }
    ctx.lineWidth = RING_WIDTH_PX;
    ctx.strokeStyle = ring;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, 2 * Math.PI);
    ctx.stroke();
    for (let k = 0; k < 6; k++) {
      const a = plotAngle(k / 6);
      ctx.beginPath();
      ctx.arc(cx + R * Math.cos(a), cy - R * Math.sin(a), VERTEX_RADIUS_PX, 0, 2 * Math.PI);
      ctx.fillStyle = css(RING[(k * RING_STOPS) / 6]);
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = faint;
      ctx.stroke();
    }

    const halfWidth = GUIDE_WIDTHS[prefs.guideWidth];
    const sectors = sectorsOf(p, halfWidth);
    if (sample) {
      const lift = densityLiftTarget(prefs.densityShade, dark);
      const source: DensitySource = { sample, scale: prefs.scale, sizePx: Math.round(W * dpr), lift };
      let built = densityRef.current;
      if (!built || !sameDensity(built, source)) {
        built = { ...source, canvas: buildDensity(sample, prefs.scale, source.sizePx, R * dpr, lift) };
        densityRef.current = built;
      }
      const layer = built.canvas;
      const dimmed = halfWidth > 0 && sectors.length > 0;
      ctx.save();
      ctx.globalAlpha = dimmed ? prefs.dim : 1;
      ctx.drawImage(layer, 0, 0, W, W);
      ctx.restore();
      if (dimmed) {
        ctx.save();
        sectorPath(ctx, sectors, cx, cy, R, prefs.scale);
        ctx.clip();
        ctx.drawImage(layer, 0, 0, W, W);
        ctx.restore();
      }
    } else {
      densityRef.current = null;
    }

    if (sectors.length > 0) {
      sectorPath(ctx, sectors, cx, cy, R, prefs.scale);
      ctx.lineWidth = 1;
      ctx.strokeStyle = ink;
      ctx.stroke();
    }
  }, [sample, paramBag, size, prefsEpoch, themeId, colorOverrides]);

  const readout = readoutText(readParams(paramBag), t);
  const style: CSSProperties = {
    width: size,
    height: size,
    display: "block",
    borderRadius: 4,
    background: api().ui.tokens.surface0,
    touchAction: "none",
  };
  return h(
    "div",
    { ref: wrapRef, style: { width: "100%" } },
    h("canvas", { ref: canvasRef, style, title: t(HINT) }),
    h("div", { className: CLS.readout, title: readout }, readout),
  );
}
