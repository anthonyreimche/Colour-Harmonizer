// Session state shared by the panel and the scope: the latest frame sample,
// and where Custom was last left, which the rule Select and the scope's Alt
// wheel both switch by. Built on the host's zustand `create` so the
// components subscribe like core.

import { leftCustomAfter, switchRule, type HarmonyParams } from "./harmony";
import { api } from "./runtime";
import type { StoreApi } from "./safelight";

/** A downscaled render reduced to what the scope and inference need. */
export interface ScopeSample {
  /** (RYB hue turn, chroma) per pixel, interleaved. */
  points: Float32Array;
  count: number;
  /** Chroma-weighted UCS hue histogram, HUE_BINS bins. */
  histogram: Float32Array;
  width: number;
  height: number;
}

export interface HarmonyUiState {
  sample: ScopeSample | null;
  setSample(sample: ScopeSample | null): void;
  /** The params as Custom was last left (switchRule). It is matched by value,
   *  so it serves whichever photo or mask still holds that palette. */
  leftCustom: HarmonyParams | null;
}

let current: StoreApi<HarmonyUiState> | null = null;

export function initStore(): void {
  current = api().stores.create<HarmonyUiState>((set) => ({
    sample: null,
    setSample: (sample) => set({ sample }),
    leftCustom: null,
  }));
}

export function store(): StoreApi<HarmonyUiState> {
  if (!current) throw new Error("[colour-harmony] store() called before activate()");
  return current;
}

/** Records a rule change from `prev` to `next` for the way back to Custom. */
export function noteRuleChange(prev: HarmonyParams, next: HarmonyParams): void {
  const s = store();
  s.setState({ leftCustom: leftCustomAfter(prev, next, s.getState().leftCustom) });
}

/** `p` on `rule`, keeping the custom nodes when only the rule has changed
 *  since Custom was left. */
export function changeRule(p: HarmonyParams, rule: number): HarmonyParams {
  const next = switchRule(p, rule, store().getState().leftCustom);
  noteRuleChange(p, next);
  return next;
}
