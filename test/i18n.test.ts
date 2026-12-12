// Colour Harmony in the interface's language (Safelight 3.2.11, #326). Its text
// is keyed by the English: the panel and the scope read it through api.i18n,
// and what it registers (the panel's title, Preferences ▸ Colour Harmony)
// Safelight translates under the same keys. Every locale file translates
// every key the extension shows; en.json holds only the English plural forms.

/// <reference types="vite/client" />

import { afterEach, describe, expect, it } from "vitest";
import manifest from "../safelight.json";
import { CUSTOM_RULE, DEFAULT_PARAMS, MAX_NODES } from "../src/harmony";
import { activate, deactivate } from "../src/index";
import { HarmonyPanel } from "../src/Panel";
import { deriveAll } from "../src/params";
import { initRuntime } from "../src/runtime";
import type { ColourFieldProps, SelectProps, SliderProps } from "../src/safelight";
import { HarmonyScope } from "../src/ScopeView";
import { CLS } from "../src/styles";
import { initStore } from "../src/store";
import { UI, fakeApi, type FakeElement, type Message, type Rig } from "./support/fake-api";

const LOCALES = import.meta.glob<Record<string, Message>>("../locales/*.json", { eager: true, import: "default" });
const codeOf = (path: string) => path.replace(/^.*\/|\.json$/g, "");
const locale = (code: string): Record<string, Message> => {
  const found = Object.entries(LOCALES).find(([path]) => codeOf(path) === code);
  if (!found) throw new Error(`no locales/${code}.json`);
  return found[1];
};
const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
const forms = (message: Message): string[] => (typeof message === "string" ? [message] : Object.values(message).filter((f) => f !== undefined));

const isElement = (node: unknown): node is FakeElement =>
  typeof node === "object" && node !== null && "type" in node && "children" in node;
const elements = (node: unknown): FakeElement[] =>
  Array.isArray(node) ? node.flatMap(elements) : isElement(node) ? [node, ...elements(node.children)] : [];

function mount(rig: Rig): FakeElement[] {
  initRuntime(rig.api);
  initStore();
  return elements(HarmonyPanel());
}

afterEach(() => deactivate());

/** Every key Colour Harmony shows: what it registers, and what its panel and
 *  scope ask for under a rule and Custom, in the dock and in a mask, with a
 *  grey picked for a hue. */
function shownKeys(): Set<string> {
  const keys = new Set<string>([manifest.name]);
  const registered = fakeApi();
  activate(registered.api);
  for (const p of registered.registered.panels) keys.add(p.title);
  for (const s of registered.registered.settings) {
    if (s.title) keys.add(s.title);
    for (const f of s.fields) {
      keys.add(f.label);
      if (f.hint) keys.add(f.hint);
      if (f.type === "select") for (const o of f.options) keys.add(o.label);
    }
  }
  const rigs: Rig[] = [];
  for (const p of [DEFAULT_PARAMS, { ...DEFAULT_PARAMS, rule: CUSTOM_RULE, customNodes: MAX_NODES }]) {
    const dock = fakeApi(deriveAll(p));
    const tree = mount(dock);
    for (const field of tree.filter((e) => e.type === UI.ColourField)) (field.props as unknown as ColourFieldProps).fromRgb?.([0.5, 0.5, 0.5]);
    elements(HarmonyScope());
    const mask = fakeApi();
    mask.inMask(deriveAll(p));
    mount(mask);
    rigs.push(dock, mask);
  }
  for (const rig of rigs) for (const k of rig.asked) keys.add(k);
  return keys;
}

describe("Colour Harmony in other languages", () => {
  it("declares the languages it ships, and needs the Safelight that reads them", () => {
    const files = Object.keys(LOCALES).map(codeOf).sort();
    expect([...manifest.languages.available].sort()).toEqual(files);
    expect(manifest.minAppVersion).toBe("3.2.11");
  });

  it("translates every key it shows, in every language, with the same placeholders", () => {
    const keys = [...shownKeys()].sort();
    for (const code of manifest.languages.available.filter((c) => c !== "en")) {
      const table = locale(code);
      expect(keys.filter((k) => !(k in table)), `${code} is missing`).toEqual([]);
      expect(Object.keys(table).filter((k) => !keys.includes(k)), `${code} has unused`).toEqual([]);
      for (const k of keys) for (const form of forms(table[k])) expect(placeholders(form), `${code} ${k}`).toEqual(placeholders(k));
    }
  });

  it("gives English only the plural forms of keys it shows", () => {
    const keys = shownKeys();
    for (const [k, message] of Object.entries(locale("en"))) {
      expect(keys.has(k), k).toBe(true);
      expect(typeof message, k).toBe("object");
      for (const form of forms(message)) expect(placeholders(form), k).toEqual(placeholders(k));
    }
  });

  it("counts one node in the singular", () => {
    const tree = mount(fakeApi(deriveAll({ ...DEFAULT_PARAMS, rule: 0 })));
    expect(tree.find((e) => e.props.className === CLS.count)?.children).toEqual(["1 node"]);
  });

  it("labels the rule, the sliders, the node count and the scope in the language in use, and keeps History's step names in English", () => {
    const de = locale("de");
    const rig = fakeApi(deriveAll({ ...DEFAULT_PARAMS, rule: 6 }), { language: "de", messages: de });
    const tree = mount(rig);
    const select = tree.find((e) => e.type === UI.Select)?.props as unknown as SelectProps;
    expect(select.ariaLabel).toBe(de["Harmony rule"]);
    expect(select.options?.find((o) => o.value === "6")?.label).toBe(de.Triad);
    const sliders = tree.filter((e) => e.type === UI.Slider).map((e) => e.props as unknown as SliderProps);
    expect(sliders.map((s) => s.label)).toEqual(
      expect.arrayContaining([de["Anchor hue"], de["Pull strength"], de.Neutrals, "Knoten 1", "Knoten 3"]),
    );
    expect(tree.find((e) => e.props.className === CLS.count)?.children).toEqual(["3 Knoten"]);
    const scope = elements(HarmonyScope());
    expect(scope.find((e) => e.type === "canvas")?.props.title).toBe(de["Scroll to rotate the harmony by 15° · Ctrl+scroll for 1° · Shift+scroll changes the guide width · Alt+scroll cycles the rule"]);
    expect(String(scope.find((e) => e.props.className === CLS.readout)?.children[0])).toContain(String(de.Triad));
    sliders.find((s) => s.label === de.Neutrals)?.onCommit?.();
    expect(rig.commits).toEqual(["Colour Harmony neutral protection"]);
  });
});
