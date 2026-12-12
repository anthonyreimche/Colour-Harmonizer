// A stand-in for the slice of the Safelight API the extension touches: stores
// that behave like the host's zustand ones, the registrations activate()
// makes, and the param scope a panel edits — the photo's bag, or a mask's once
// inMask() is called, as inside the Masking panel's Adjust tab. createElement
// builds plain element records and the UI kit's components are bare markers,
// so a component that holds no React hooks of its own can be called as a
// function and its element tree walked.

import en from "../../locales/en.json";
import { gradients } from "./gradients";
import type {
  ActiveIdState,
  AppSettings,
  DevelopStoreState,
  NoticeOptions,
  PanelContribution,
  ParamScope,
  ProcessingStageContribution,
  SafelightAPI,
  SettingsContribution,
  SlotContribution,
  StylesheetContribution,
  StateCreator,
  StoreApi,
} from "../../src/safelight";

export function fakeStore<T extends object>(init: StateCreator<T> | T): StoreApi<T> {
  let state: T;
  const listeners = new Set<(s: T, prev: T) => void>();
  const set = (partial: Partial<T> | ((s: T) => Partial<T>)) => {
    const prev = state;
    state = { ...state, ...(typeof partial === "function" ? partial(state) : partial) };
    for (const l of listeners) l(state, prev);
  };
  const get = () => state;
  state = typeof init === "function" ? (init as StateCreator<T>)(set, get) : init;
  const hook = ((selector?: (s: T) => unknown) => (selector ? selector(state) : state)) as StoreApi<T>;
  hook.getState = get;
  hook.setState = set;
  hook.subscribe = (l) => {
    listeners.add(l);
    return () => listeners.delete(l);
  };
  return hook;
}

/** What the stand-in createElement returns. */
export interface FakeElement {
  type: unknown;
  props: Record<string, unknown>;
  children: unknown[];
}

/** The host's components, as markers an element's type is matched against. */
export const UI = {
  Slider: function Slider() {
    return null;
  },
  Panel: function Panel() {
    return null;
  },
  ColourField: function ColourField() {
    return null;
  },
  Button: function Button() {
    return null;
  },
  Select: function Select() {
    return null;
  },
  Row: function Row() {
    return null;
  },
  Stack: function Stack() {
    return null;
  },
  Section: function Section() {
    return null;
  },
};

export interface Registered {
  stages: ProcessingStageContribution[];
  panels: PanelContribution[];
  slots: SlotContribution[];
  settings: SettingsContribution[];
  unregisteredStages: string[];
  unregisteredSlots: string[];
  stylesheets: StylesheetContribution[];
  unregisteredStylesheets: string[];
  /** Every setDynParams patch, i.e. every write to the photo's bag. */
  patches: Record<string, unknown>[];
}

/** A frame captureFrame hands back: the pixels the stand-in OffscreenCanvas
 *  reads back, and the options it was captured with. */
export interface FakeFrame {
  width: number;
  height: number;
  data: Uint8ClampedArray;
  options?: { paramBag?: Record<string, unknown> };
  close(): void;
}

export interface MaskState {
  bag: Record<string, unknown>;
}

export interface Rig {
  api: SafelightAPI;
  registered: Registered;
  develop: StoreApi<DevelopStoreState>;
  /** Commit labels in order; a mask's are prefixed "mask: ". */
  commits: string[];
  /** The detail each commit gave, in step with `commits`. */
  details: (string | undefined)[];
  /** Every notice shown, in order. */
  notices: NoticeOptions[];
  /** Each useEffect's dependency list, in call order. */
  effects: unknown[][];
  themeId: string;
  colorOverrides: Record<string, Record<string, string>>;
  /** What captureFrame renders for the options it is given; a blank 1×1 by
   *  default, the host's "no renderer" frame. */
  frame: (options?: { paramBag?: Record<string, unknown> }) => Omit<FakeFrame, "options" | "close">;
  /** Puts what renders from here on inside a mask holding `bag`, as the core's
   *  Masking panel does; returns the mask's store. */
  inMask(bag?: Record<string, unknown>): StoreApi<MaskState>;
  /** Every key the extension asked api.i18n for, in any language. */
  asked: Set<string>;
}

/** A locale file's message: text, or plural forms picked by `count`. */
export type Message = string | Readonly<{ other: string } & Partial<Record<string, string>>>;

/** Fills `{name}` placeholders and picks a plural form the way core does. */
function format(message: Message, values: Readonly<Record<string, string | number>> | undefined, language: string): string {
  const count = values?.count;
  const text =
    typeof message === "string"
      ? message
      : typeof count === "number"
        ? (message[`=${count}`] ?? message[new Intl.PluralRules(language).select(count)] ?? message.other)
        : message.other;
  return text.replace(/\{(\w+)\}/g, (token, name: string) => (values?.[name] === undefined ? token : String(values[name])));
}

/** `language` and `messages` stand in for the interface's language and the
 *  extension's locale file for it; a key it lacks falls back to en.json, then
 *  to the key. */
export function fakeApi(
  bag: Record<string, unknown> = {},
  { language = "en", messages = {} as Readonly<Record<string, Message>> } = {},
): Rig {
  const asked = new Set<string>();
  const english: Readonly<Record<string, Message>> = en;
  const t = (key: string, values?: Readonly<Record<string, string | number>>): string => {
    asked.add(key);
    return format(messages[key] ?? english[key] ?? key, values, language);
  };
  const registered: Registered = {
    stages: [],
    panels: [],
    slots: [],
    settings: [],
    unregisteredStages: [],
    unregisteredSlots: [],
    stylesheets: [],
    unregisteredStylesheets: [],
    patches: [],
  };
  const commits: string[] = [];
  const details: (string | undefined)[] = [];
  const notices: NoticeOptions[] = [];
  const develop = fakeStore<DevelopStoreState>({
    photoId: null,
    paramBag: bag,
    histogram: null,
    previewParams: null,
    setDynParams: (patch) => {
      registered.patches.push(patch);
      develop.setState((s) => ({ paramBag: { ...s.paramBag, ...patch } }));
    },
    commitEdit: async (label: string, options) => {
      commits.push(label);
      details.push(options?.detail);
    },
  } as Partial<DevelopStoreState> as DevelopStoreState);

  const photoScope: ParamScope = {
    maskId: null,
    getParam: (key) => develop.getState().paramBag[key],
    getParams: () => develop.getState().paramBag,
    setParams: (patch) => develop.getState().setDynParams(patch),
    commit: (label, options) => void develop.getState().commitEdit(label, options),
  };
  let mask: StoreApi<MaskState> | null = null;
  const maskScope = (m: StoreApi<MaskState>): ParamScope => ({
    maskId: "mask-1",
    getParam: (key) => m.getState().bag[key],
    getParams: () => m.getState().bag,
    setParams: (patch) => m.setState((s) => ({ bag: { ...s.bag, ...patch } })),
    commit: (label) => void commits.push(`mask: ${label}`),
  });

  const effects: unknown[][] = [];
  const themeId = "theme-under-test";
  const colorOverrides: Record<string, Record<string, string>> = {};
  const theme = fakeStore<ActiveIdState>({ activeId: themeId });
  const appSettings = fakeStore<AppSettings>({ colorOverrides });
  const values = new Map<string, unknown>();
  const api = {
    version: 1,
    extensionId: "colour-harmony",
    react: {
      createElement: (type: unknown, props: Record<string, unknown> | null, ...children: unknown[]): FakeElement => ({
        type,
        props: props ?? {},
        children,
      }),
      useEffect: (effect: () => void, deps?: unknown[]) => {
        effects.push(deps ?? []);
        effect();
      },
      useState: <T,>(init: T) => [init, () => undefined],
      useRef: <T,>(current: T) => ({ current }),
    },
    registerProcessingStage: (c: ProcessingStageContribution) => void registered.stages.push(c),
    unregisterProcessingStage: (id: string) => void registered.unregisteredStages.push(id),
    registerPanel: (c: PanelContribution) => void registered.panels.push(c),
    registerSlot: (c: SlotContribution) => void registered.slots.push(c),
    unregisterSlot: (id: string) => void registered.unregisteredSlots.push(id),
    registerSettings: (c: SettingsContribution) => void registered.settings.push(c),
    registerStylesheet: (c: StylesheetContribution) => void registered.stylesheets.push(c),
    unregisterStylesheet: (id: string) => void registered.unregisteredStylesheets.push(id),
    i18n: {
      t,
      useT: () => t,
      language: () => language,
      useLanguage: () => language,
      onChange: () => () => undefined,
    },
    settings: {
      get: <T,>(key: string, fallback: T) => (values.has(key) ? (values.get(key) as T) : fallback),
      set: (key: string, value: unknown) => void values.set(key, value),
      onChange: () => () => undefined,
    },
    components: { Slider: UI.Slider, Panel: UI.Panel },
    ui: { Button: UI.Button, Select: UI.Select, Row: UI.Row, Stack: UI.Stack, ColourField: UI.ColourField, Section: UI.Section, gradients, notify: (n: string | NoticeOptions) => {
        notices.push(typeof n === "string" ? { message: n } : n);
        return { update: () => undefined, close: () => undefined };
      }, tokens: { border: "#444", surface0: "surface-token", textMuted: "muted-token", textPrimary: "primary-token", fontMono: "mono-token" } },
    stores: { create: fakeStore, useDevelopStore: develop, useThemeStore: theme, useSettings: appSettings },
    develop: {
      useParamScope: () => (mask ? maskScope(mask) : photoScope),
      captureFrame: async (_params: unknown, options?: { paramBag?: Record<string, unknown> }): Promise<FakeFrame> => ({
        ...rig.frame(options),
        options,
        close: () => undefined,
      }),
    },
  } as unknown as SafelightAPI;

  const inMask = (maskBag: Record<string, unknown> = {}) => {
    mask = fakeStore<MaskState>({ bag: maskBag });
    return mask;
  };
  const rig: Rig = {
    api,
    registered,
    develop,
    commits,
    details,
    notices,
    effects,
    themeId,
    colorOverrides,
    frame: () => ({ width: 1, height: 1, data: new Uint8ClampedArray(4) }),
    inMask,
    asked,
  };
  return rig;
}
