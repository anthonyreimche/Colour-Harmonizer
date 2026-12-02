// Activation contract against a stand-in API: what activate() registers under
// the extension id, that a bag with stale GPU values is re-derived live, and
// that deactivate() tears everything down. The panel itself is walked in
// panel.test.ts.

import { afterEach, describe, expect, it } from "vitest";
import { activate, deactivate } from "../src/index";
import { DEFAULT_PARAMS } from "../src/harmony";
import { HarmonyPanel } from "../src/Panel";
import { HARMONIZE_ID, HARMONIZE_UNIFORMS, KEY, SMOOTH_ID, SMOOTH_UNIFORMS, deriveAll } from "../src/params";
import manifest from "../safelight.json";
import { CLS } from "../src/styles";
import { fakeApi } from "./support/fake-api";

describe("activate", () => {
  afterEach(() => deactivate());

  it("registers both stages, the panel and the scope settings, and no canvas overlay", () => {
    const { api, registered } = fakeApi();
    activate(api);
    expect(registered.stages.map((s) => s.id)).toEqual([HARMONIZE_ID, SMOOTH_ID]);
    expect(registered.panels.map((p) => p.id)).toEqual(["colour-harmony.panel"]);
    expect(registered.panels[0].title).toBe("Colour Harmony");
    expect(registered.panels[0].defaultDock).toMatchObject({ module: "develop", direction: "right" });
    expect(typeof registered.panels[0].onReset).toBe("function");
    expect(registered.slots).toEqual([]);
    expect(registered.settings.length).toBe(1);
    expect(registered.settings[0].fields.map((f) => f.key).sort()).toEqual(["densityShade", "dim", "guideWidth", "scale"]);
  });

  it("offers the scope's density shading as a preference that follows the theme by default", () => {
    const { api, registered } = fakeApi();
    activate(api);
    const field = registered.settings[0].fields.find((f) => f.key === "densityShade");
    expect(field).toMatchObject({ type: "select", default: "theme" });
    expect(field?.type === "select" ? field.options.map((o) => o.value) : []).toEqual(["theme", "lighten", "darken"]);
  });

  it("registers the small text's stylesheet, which grows with Larger text as core's does", () => {
    const { api, registered } = fakeApi();
    activate(api);
    expect(registered.stylesheets).toHaveLength(1);
    const { css } = registered.stylesheets[0];
    expect(css).toContain(`.${CLS.count}) { font-size: 10px; color: muted-token;`);
    expect(css).toContain(`html.sl-larger-text .${CLS.count} { font-size: 12px !important; }`);
    expect(css).toContain(`.${CLS.readout}) { font-size: 11px; font-family: mono-token; color: primary-token;`);
    expect(css).toContain(`white-space: nowrap; overflow: hidden; text-overflow: ellipsis;`);
    expect(css).toContain(`html.sl-larger-text .${CLS.readout} { font-size: 13px !important; line-height: 1.45 !important; }`);
    deactivate();
    expect(registered.unregisteredStylesheets).toEqual([registered.stylesheets[0].id]);
  });

  it("offers the panel in masks, owning every key it writes for both stages", () => {
    const { api, registered } = fakeApi();
    activate(api);
    const mask = registered.panels[0].mask;
    expect(mask?.component).toBe(HarmonyPanel);
    // Smoothing on, so the smoothing stage's keys carry values too.
    const written = Object.keys(deriveAll({ ...DEFAULT_PARAMS, pullStrength: 0.5, smoothing: 1 }));
    expect(written.length).toBe(HARMONIZE_UNIFORMS.length + SMOOTH_UNIFORMS.length);
    expect([...(mask?.owns ?? [])].sort()).toEqual(written.sort());
  });

  it("resets the photo's harmony to darktable's defaults from the dock header", () => {
    const { api, registered, develop } = fakeApi();
    const commits: string[] = [];
    develop.setState({ commitEdit: async (label: string) => void commits.push(label) });
    activate(api);
    develop.setState({ paramBag: deriveAll({ ...DEFAULT_PARAMS, pullStrength: 0.7 }) });
    registered.panels[0].onReset?.();
    expect(develop.getState().paramBag[KEY.pullStrength]).toBe(0);
    expect(commits.length).toBe(1);
  });

  it("resets only the keys an edit moved, so History shows the value it undid", () => {
    const { api, registered, develop } = fakeApi();
    activate(api);
    develop.setState({ paramBag: deriveAll({ ...DEFAULT_PARAMS, pullStrength: 0.7 }) });
    registered.patches.length = 0;
    registered.panels[0].onReset?.();
    expect(registered.patches).toEqual([{ [KEY.pullStrength]: 0 }]);
  });

  it("re-derives the GPU values when a loaded bag's nodes disagree with its rule keys", () => {
    const { api, registered, develop } = fakeApi();
    activate(api);
    const stale = { ...deriveAll(DEFAULT_PARAMS), [KEY.anchorHue]: 0.6 };
    develop.setState({ paramBag: stale });
    expect(registered.patches.length).toBe(1);
    expect({ ...stale, ...registered.patches[0] }).toEqual(deriveAll({ ...DEFAULT_PARAMS, anchorHue: 0.6 }));
    expect(Object.keys(registered.patches[0])).toEqual([KEY.nodes]);
    develop.setState({ paramBag: deriveAll({ ...DEFAULT_PARAMS, anchorHue: 0.6 }) });
    expect(registered.patches.length).toBe(1);
  });

  it("drops the stages and stops listening on deactivate", () => {
    const { api, registered, develop } = fakeApi();
    activate(api);
    deactivate();
    expect(registered.unregisteredStages).toEqual([HARMONIZE_ID, SMOOTH_ID]);
    expect(registered.unregisteredSlots).toEqual([]);
    develop.setState({ paramBag: { ...deriveAll(DEFAULT_PARAMS), [KEY.anchorHue]: 0.6 } });
    expect(registered.patches.length).toBe(0);
  });
});

describe("user-facing text", () => {
  afterEach(() => deactivate());

  it("names no other program in the settings hints", () => {
    const { api, registered } = fakeApi();
    activate(api);
    for (const f of registered.settings[0].fields) expect(f.hint ?? "").not.toMatch(/darktable/i);
  });

  it("names no other program in the manifest", () => {
    expect(manifest.description).not.toMatch(/darktable/i);
    expect(manifest.keywords.filter((k) => /darktable/i.test(k))).toEqual([]);
  });
});
