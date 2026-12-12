// The slice of Safelight's extension API this extension touches, mirrored from
// the app's src/extensions/types.ts, src/extensions/ui-kit.tsx,
// src/extensions/develop-host.tsx and src/state/develop-store.ts. Extensions are
// standalone bundles, so the host's source is not on the type path; React types
// come from @types/react (dev only).

import type { ComponentType, CSSProperties, ReactNode } from "react";

export interface StoreApi<T> {
  (): T;
  <U>(selector: (state: T) => U): U;
  getState(): T;
  setState(partial: Partial<T> | ((s: T) => Partial<T>)): void;
  subscribe(listener: (state: T, prev: T) => void): () => void;
}

export type StateCreator<T> = (
  set: (partial: Partial<T> | ((s: T) => Partial<T>)) => void,
  get: () => T,
) => T;

/** Core develop params: opaque here, only ever handed back to core. */
export type DevelopParams = Record<string, unknown> & { readonly __develop: unique symbol };

export interface DevelopStoreState {
  photoId: string | null;
  params: DevelopParams;
  previewParams: DevelopParams | null;
  /** Extension stage params by qualified key. Values are whatever the owning
   *  stage wrote and come back from sidecar JSON — a runtime boundary. */
  paramBag: Record<string, unknown>;
  /** Recomputed by core after every settled render; its identity changing is
   *  the "frame changed" signal. */
  histogram: object | null;
  setDynParams(patch: Record<string, unknown>): void;
  commitEdit(label: string, options?: CommitOptions): Promise<void>;
}

/** A point on the canvas, in its pixels, from its top-left corner. */
export interface CanvasPoint {
  x: number;
  y: number;
}

export interface PickDragTool {
  /** A press on the image, as it happens. */
  onPress?(point: CanvasPoint): void;
  /** A press on the image with the colour the view shows there, sRGB 0-1,
   *  once the probe answers; never for a press released before that. */
  onDown?(rgb: readonly [number, number, number], point: CanvasPoint): void;
  /** The drag, after an onDown. */
  onMove?(point: CanvasPoint): void;
  /** The drag ended, after an onDown. */
  onUp?(): void;
}

export type GlslType = "float" | "int" | "bool" | "vec2" | "vec3" | "vec4" | "sampler2D";

export interface UniformDeclaration {
  key: string;
  glslType: GlslType;
  default: number | number[] | boolean;
  range?: { min: number; max: number; step?: number };
  label?: string;
  /** Worked out from the stage's other values, never an edit (3.2.0). */
  computed?: boolean;
  /** How the value reads in History, shortcut readouts and `slu` when its
   *  control shows it in other units than the stage stores (3.2.10). */
  display?: ParamDisplay;
}

/** A stored value as its control shows it: shown = stored x scale + offset (3.2.10). */
export interface ParamDisplay {
  scale?: number;
  offset?: number;
  unit?: string;
  decimals?: number;
  /** Names for a value that picks one of a few choices: `options[n]` names a stored n. */
  options?: string[];
}

export interface StagePass {
  glsl: string;
  helpers?: string;
  iterations?: number;
  uniforms?: UniformDeclaration[];
}

export type ProcessingPhase =
  | "geometry"
  | "decode"
  | "noise-reduction"
  | "scene-linear"
  | "tone-map"
  | "display-adjust"
  | "effects"
  | "output-encode";

export interface ProcessingStageContribution {
  id: string;
  name: string;
  phase: ProcessingPhase;
  priority?: number;
  glsl: string;
  helpers?: string;
  uniforms: UniformDeclaration[];
  passes?: StagePass[];
  presetScope?: "global" | "per-image";
  /** What the passes read first: the decoded source, or the image as edited
   *  up to this stage. */
  reads?: "source" | "current";
  /** With reads "current": the first process version that reads the current
   *  image; older photos read the source (Safelight 3.2.0). */
  readsCurrentFrom?: number;
  /** Runs the stage again inside each mask whose bag holds its keys, with that
   *  mask's values, blended by its coverage; a stage with passes runs its own
   *  per mask (Safelight 3.1.0, process version 2 photos). */
  mask?: { maskable: true };
  /** Uniform values at which the stage changes nothing: while they all hold
   *  (vectors element by element), it stays out of the compiled program, and
   *  a mask copy is judged by the mask's values (Safelight 3.2.1). */
  dormantWhen?: Readonly<Record<string, number | number[] | boolean>>;
  /** Works out the stage's computed uniforms for a photo an export draws that
   *  was never opened in Develop (Safelight 3.2.10). */
  computeUniforms?(input: ComputeUniformsInput): Record<string, number | number[] | boolean> | null | undefined;
}

/** What a stage's computeUniforms is handed for one photo (3.2.10). */
export interface ComputeUniformsInput {
  paramBag: Readonly<Record<string, unknown>>;
}

/** A commit's options (3.2.10). */
export interface CommitOptions {
  /** What the step did, as the control shows it: History shows it beside the label. */
  detail?: string;
}

export interface PanelContribution {
  id: string;
  title: string;
  component: ComponentType;
  defaultDock?: {
    module: "library" | "develop";
    direction: "left" | "right" | "bottom";
    order?: number;
    width?: number;
    height?: number;
  };
  /** The modules the panel may be docked in; omitted, every module (Safelight 3.2.8). */
  modules?: readonly string[];
  onReset?: () => void;
  /** Offers the panel in a mask's Adjust tab: each mask that adds it renders
   *  `component`, which edits that mask's values through useParamScope. `owns`
   *  lists every qualified key it writes, seeded on add and cleared on remove. */
  mask?: { component: ComponentType; order?: number; owns: readonly string[] };
}

/** The params a panel edits: the photo's bag, or one mask's (maskId set).
 *  Reads see the store as it is now, not as the render was handed it. */
export interface ParamScope {
  maskId: string | null;
  getParam(key: string): unknown;
  /** The stored values by qualified key, without defaults. */
  getParams(): Readonly<Record<string, unknown>>;
  setParams(patch: Record<string, unknown>): void;
  commit(label: string, options?: CommitOptions): void;
}

export interface SlotContribution {
  id: string;
  slot: "develop-canvas-overlay" | "develop-toolbar" | "library-toolbar" | "library-subbar";
  component: ComponentType;
  order?: number;
}

export type SettingsField =
  | { key: string; label: string; hint?: string; type: "boolean"; default: boolean }
  | { key: string; label: string; hint?: string; type: "number"; default: number; min?: number; max?: number; step?: number }
  | {
      key: string;
      label: string;
      hint?: string;
      type: "select";
      default: string;
      options: { value: string; label: string }[];
    };

export interface SettingsContribution {
  title?: string;
  fields: SettingsField[];
  order?: number;
  keywords?: string[];
}

export interface SliderProps {
  label: string;
  value: number;
  onChange(value: number): void;
  onCommit?(): void;
  min?: number;
  max?: number;
  step?: number;
  defaultValue?: number;
  hideValue?: boolean;
  compact?: boolean;
  /** CSS background for the track (a hue or chroma gradient); the fill bar
   *  becomes a marker so the gradient stays visible. */
  trackBackground?: string;
}

export interface PanelProps {
  /** Where whether it is open is kept; the title when left out (Safelight 3.2.11). */
  id?: string;
  title: string;
  defaultOpen?: boolean;
  children?: ReactNode;
}

export interface ButtonProps {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md";
  active?: boolean;
  full?: boolean;
  disabled?: boolean;
  title?: string;
  onClick?(): void;
  children?: ReactNode;
}

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  value: string;
  onChange(value: string): void;
  options?: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  ariaLabel?: string;
  title?: string;
}

export interface RowProps {
  children?: ReactNode;
  gap?: number;
  align?: CSSProperties["alignItems"];
  justify?: CSSProperties["justifyContent"];
  wrap?: boolean;
  style?: CSSProperties;
}

export interface StackProps {
  children?: ReactNode;
  gap?: number;
  style?: CSSProperties;
}

/** Display-encoded sRGB, 0 to 1. */
export type Rgb = readonly [number, number, number];

export interface Hsl {
    /** Degrees, 0 to 360. */
    hue: number;
    /** Percent, 0 to 100. */
    saturation: number;
    /** Percent, 0 to 100. */
    lightness: number;
}

/** The channels a field has: always hue, saturation and lightness when given. */
export interface ColourValue {
    hue: number;
    saturation?: number;
    lightness?: number;
}

export interface ColourFieldProps {
    label: string;
    /** Degrees, 0 to 360. */
    hue: number;
    /** Percent, 0 to 100. Leave it out for a hue-only field. */
    saturation?: number;
    /** Percent, 0 to 100. Give it for a field that also sets lightness. */
    lightness?: number;
    /** Live while a drag lasts, and once for a key, hex or pick; carries the
     *  field's channels only. */
    onChange(value: ColourValue): void;
    /** A drag ended, or a key, hex or pick changed the colour. */
    onCommit?(): void;
    /** The colour to show for hue, saturation and lightness (a missing channel
     *  comes as 100 and 50), display sRGB 0 to 1. Default: HSL. */
    toRgb?(hue: number, saturation: number, lightness: number): Rgb;
    /** A typed or picked colour (display sRGB 0 to 1) in the field's channels.
     *  Default: HSL. */
    fromRgb?(rgb: Rgb): Hsl;
    /** The eyedropper. `true` (the default) takes the colour the view shows;
     *  `{ paramBag }` samples a capture with that bag merged over the photo's,
     *  to leave the extension's own effect out; `false` hides it. */
    pick?: boolean | {
        paramBag: Record<string, unknown>;
    };
    /** The swatch's tooltip. */
    title?: string;
}

export type NoticeTone = "info" | "success" | "warning" | "error";

export interface NoticeOptions {
    message: string;
    /** info and success go by themselves; warning and error stay until
     *  dismissed. */
    tone?: NoticeTone;
}

export interface NoticeHandle {
    update(next: Partial<NoticeOptions>): void;
    close(): void;
}


/** An extension's colour model: hue in degrees, saturation and lightness in
 *  percent, to display sRGB 0 to 1. ColourField takes the same function. */
export type TrackColourModel = (hue: number, saturation: number, lightness: number) => Rgb;

export interface HueTrackOptions {
  /** Percent, 0 to 100. Default 100. */
  saturation?: number;
  /** Percent, 0 to 100. Default 50. */
  lightness?: number;
  /** The hue at the track's left end, in degrees. Default 0. */
  from?: number;
  /** The hue at the track's right end, in degrees. Default 360. */
  to?: number;
  /** How many colours the track is drawn from, ends included. Default 13. */
  stops?: number;
  /** Default: HSL. */
  toRgb?: TrackColourModel;
}

export interface SaturationTrackOptions {
  /** Percent, 0 to 100. Default 50. */
  lightness?: number;
  /** The colour at the left end in place of the model's saturation 0, such
   *  as a dark grey; the track blends from it to the full hue. */
  neutral?: Rgb;
  /** How many colours the track is drawn from, ends included. Default 11. */
  stops?: number;
  /** Default: HSL. */
  toRgb?: TrackColourModel;
}

export interface LightnessTrackOptions {
  /** Percent, 0 to 100. Default 100. */
  saturation?: number;
  /** How many colours the track is drawn from, ends included. Default 11. */
  stops?: number;
  /** Default: HSL. */
  toRgb?: TrackColourModel;
}

/** A colour on a track: evenly spaced among its neighbours, or `at` a place
 *  along it, 0 to 1. */
export type TrackStop = Rgb | {
  colour: Rgb;
  at: number;
};

/** CSS `linear-gradient`s for slider tracks, drawn as core's own colour bars
 *  draw them. Needs Safelight 3.2.10. */
export interface TrackGradients {
  /** The hue wheel, left to right, at one saturation and lightness. */
  hue(options?: HueTrackOptions): string;
  /** One hue from no saturation to full. `hue` in degrees. */
  saturation(hue: number, options?: SaturationTrackOptions): string;
  /** One hue from black, through the colour, to white. `hue` in degrees. */
  lightness(hue: number, options?: LightnessTrackOptions): string;
  /** `colour(t)` for t from 0 at the left to 1 at the right, at `stops`
   *  evenly spaced places (default 13), for a track a single model can't draw. */
  sample(colour: (t: number) => Rgb, stops?: number): string;
  /** The colours given, left to right. */
  stops(colours: readonly TrackStop[]): string;
  /** Each colour a hard-edged band of equal width, left to right. */
  bands(colours: readonly Rgb[]): string;
}

export interface UiKit {
  Button: ComponentType<ButtonProps>;
  Select: ComponentType<SelectProps>;
  Row: ComponentType<RowProps>;
  Stack: ComponentType<StackProps>;
  /** A colour control: a swatch as wide as the row that opens a picker under
   *  it, and an eyedropper that takes the colour of the photo where it is
   *  clicked. Needs Safelight 3.2.8. */
  ColourField(props: ColourFieldProps): import("react").JSX.Element;
  Section: ComponentType<SectionProps>;
  /** Colour tracks for a Slider's `trackBackground`. Needs Safelight 3.2.10. */
  gradients: TrackGradients;
  /** A bar in the app's bottom stack under the extension's name, with a ×
   *  to dismiss. Needs Safelight 3.2.8. */
  notify(notice: string | NoticeOptions): NoticeHandle;
  tokens: Readonly<Record<string, string>>;
}

export interface SectionProps {
  title: ReactNode;
  /** Optional control rendered at the right of the section header. */
  right?: ReactNode;
  children?: ReactNode;
}

export interface StylesheetContribution {
  /** Globally unique, e.g. "my-ext.controls". */
  id: string;
  /** Plain CSS. */
  css: string;
}

export interface PickerIconProps {
  size?: number;
}

declare function PickerIcon({ size }: PickerIconProps): import("react").JSX.Element;

export interface SafelightAPI {
  version: 1;
  extensionId: string;
  react: typeof import("react");
  registerProcessingStage(c: ProcessingStageContribution): void;
  unregisterProcessingStage(id: string): void;
  registerPanel(c: PanelContribution): void;
  registerSlot(c: SlotContribution): void;
  unregisterSlot(id: string): void;
  registerSettings(c: SettingsContribution): void;
  registerStylesheet(c: StylesheetContribution): void;
  unregisterStylesheet(id: string): void;
  settings: {
    get<T>(key: string, fallback: T): T;
    set(key: string, value: unknown): void;
    onChange(cb: (key: string, value: unknown) => void): () => void;
  };
  /** This extension's translations: locales/<code>.json, keyed by the English
   *  text, read before activate. A key no file has shows as English, its
   *  placeholders filled. Registered text (titles, settings) is translated by
   *  Safelight under the same English keys. Needs Safelight 3.2.11. */
  i18n: {
    t(key: string, values?: Readonly<Record<string, string | number>>): string;
    useT(): (key: string, values?: Readonly<Record<string, string | number>>) => string;
    language(): string;
    useLanguage(): string;
    onChange(listener: (language: string) => void): () => void;
  };
  components: {
    Slider: ComponentType<SliderProps>;
    Panel: ComponentType<PanelProps>;
    PickerIcon: typeof PickerIcon;
  };
  ui: UiKit;
  stores: {
    create<T>(init: StateCreator<T>): StoreApi<T>;
    useDevelopStore: StoreApi<DevelopStoreState>;
    useThemeStore: StoreApi<ActiveIdState>;
    useSettings: StoreApi<AppSettings>;
  };
  develop: {
    /** `paramBag` is merged over the photo's extension-stage params for this
     *  capture only. */
    captureFrame(params: DevelopParams, options?: { asShown?: boolean; paramBag?: Record<string, unknown> }): Promise<ImageBitmap>;
    /** Hold the canvas's pick-drag tool (an eyedropper or on-image target
     *  tool), or with null let go of it. While it's held, a press on the image
     *  calls `tool.onPress` with the point in the canvas's pixels at once;
     *  with `onDown`, it is also handed the colour the view shows there (sRGB,
     *  0-1) once the probe answers, then the drag to `onMove` and its end to
     *  `onUp`. A held Ctrl, Cmd or Space pans instead, and Escape lets go.
     *  One extension holds it at a time: the last to set it. It is let go when
     *  the extension stops. */
    setPickDrag(tool: PickDragTool | null): void;
    /** React hook: whether this extension holds the pick-drag tool. */
    usePickDragHeld(): boolean;
    /** The mask's scope inside a mask's Adjust tab, the photo's anywhere else. */
    useParamScope(): ParamScope;
  };
}

export interface ExtensionModule {
  activate(api: SafelightAPI): void;
  deactivate?(): void;
}

/** The active theme's id. */
export interface ActiveIdState {
  activeId: string;
}

/** The slice of the app's Preferences read here: per-theme colour overrides,
 *  theme id to CSS custom property to value. */
export interface AppSettings {
  colorOverrides: Record<string, Record<string, string>>;
}
