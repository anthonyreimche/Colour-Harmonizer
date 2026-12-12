# Colour Harmony for SafeLight

A [SafeLight](https://github.com/anthonyreimche/SafeLight) extension for the
Develop module that pulls a photo's colours toward a complementary, triadic or
custom palette, together with the tool that makes it readable: an **RYB
vectorscope with colour harmony guides**, drawn in the panel from the live
render.

## What it does

Every colour is taken to a perceptual UCS (`J C H`) — a hue / chroma / lightness
model — and its hue is **pulled toward the nearest node** of a harmony rule. A
rule places one to four nodes on the RYB (paint) wheel from an **anchor hue**:

| Rule | Nodes (RYB degrees from the anchor) |
|---|---|
| Monochromatic | 0 |
| Analogous | −30, 0, +30 |
| Analogous complementary | −30, 0, +30, 180 |
| Complementary | 0, 180 |
| Split complementary | 0, 150, 210 |
| Dyad | −30, +30 |
| Triad | 0, 120, 240 |
| Tetrad | −30, +30, 150, 210 |
| Square | 0, 90, 180, 270 |
| Custom | 2–4 nodes you place yourself |

The pull is Gaussian in hue distance — strongest at a node, fading toward the
midpoint between nodes — so a colour already on the palette does not move and a
colour halfway between two nodes moves least. Neutrals are protected by their
low chroma. Each node also carries a **saturation** multiplier for the colours
it attracts. Settings persist per photo, take part in undo and presets, and
render identically in Develop, thumbnails and export. At the defaults the stages
are a bit-exact no-op.

## Controls

In panel order:

- **The scope** (top): the vectorscope of the current render with the guide
  sectors for the current rule, red at twelve o'clock and hues running
  counter-clockwise. **Scroll** rotates the harmony 15° on the RYB wheel
  (snapped), **Ctrl+scroll** 1°, **Shift+scroll** cycles the guide width
  (normal / large / narrow / line), **Alt+scroll** cycles the rule; custom nodes
  rotate as a group. One gesture is one undo entry, named for what it did
  (rotate or rule). The rotation in whole RYB degrees and the rule are printed
  under the plot; for Custom, each node's hue.
- **Rule** and **Infer**: Infer scores every predefined rule at every 1° anchor
  against a chroma-weighted histogram of the image's hues, read without the
  harmonizer, and picks the combination that already covers the most chromatic
  energy — the palette that needs the least correction. An Infer that lands on
  the rule and rotation already set changes nothing.
- **Anchor** colour field over the **Anchor hue** slider (whole RYB degrees,
  the rotation the scope prints, on a hue-coloured track): click the swatch
  to choose the hue, or use the eyedropper to anchor the palette on a spot in
  the image, read without the harmonizer's own effect. A spot too close to
  grey has no hue, so the hue stays as it was and a notice says so.
- **Custom**: a **Nodes** count and one colour field plus hue slider per node.
  Switching to Custom seeds the nodes from the rule you were on. If you left
  Custom and changed only the rule since, your custom nodes come back
  instead, so cycling through the rules with Alt+scroll loses nothing.
- The **swatches** of the current nodes.
- **Pull strength** (0 leaves colours alone), **Pull width** (below 1 only hues
  close to a node move; at 1 each node's influence tapers toward the midpoint
  between nodes; above 1 the zones overlap and everything drifts), **Neutrals**
  (neutral protection: shields greys, pastels and muted tones; the cutoff
  chroma grows as the cube of the slider), **Smoothing** (a spatial blur of the correction,
  for a softer, painterly transition; 0 keeps every detail).
- **Saturation**: one **Node** slider per node, 0 to 200 with 100 leaving the
  node's colours as they are, on a grey-to-vivid track for that node's hue.
- **Reset** from the panel's dock header menu.
- **In masks:** add Colour Harmony to a mask from the Masking panel's Adjust tab
  to pull the hues inside that mask only, with its own rule, anchor, pull,
  smoothing and saturation. The mask's Colour Harmony has the same controls as
  the panel's except the scope and Infer, which measure the
  whole photo. It needs the current processing: on a photo edited in an earlier
  SafeLight, use Update processing first.

Preferences ▸ Extensions ▸ Colour Harmony holds the scope's display settings:
logarithmic (the default) or linear radius, the guide width, how much of
the plot shows outside the guides, and the density shading: whether the
busiest parts of the plot lighten or darken (by default they lighten on a dark
theme and darken on a light one).

## Languages

From 1.3.0, on Safelight 3.2.11 or newer, the panel, the scope and Preferences ▸ Colour Harmony follow Safelight's language: English, French, German, Simplified Chinese and Traditional Chinese. The translations are in `locales/`, keyed by the English text. History's step names stay in English, because they are saved with the edit.

## How it runs

Two stages in SafeLight's scene-linear phase:

- **`colour-harmony.harmonize`** is the fused single pass as one inline block,
  entered only while smoothing is off and something is pulled. It carries
  every parameter the panel edits plus the derived UCS nodes, so the render is
  right when the panel never mounts (export, a freshly loaded edit or preset).
- **`colour-harmony.smooth`** is the two-pass path on the prepass framework: a
  map draw writes the correction field to a float target, eight blur draws
  smooth it, the inline applies it. Dragging pull strength or neutral
  protection is a prepass cache hit (they apply after the blur).

At rest neither stage is in the compiled render: the harmonize stage stays out
while pull strength is 0 and every node keeps its saturation, and the smooth
stage, passes and all, while smoothing is off. Its keys are written as zeros
until smoothing is on and the effect is non-trivial, which is what makes
smoothing free when it is off.

The blur is four à trous levels of the separable B3 spline `[1,4,6,4,1]/16`
(dilations s, 2s, 4s, 8s; their variances add up to 85·s², so `s = σ / √85`) at
five fetches per draw, 41 per pixel per frame. Its `scale` is the blurred
buffer's long edge over the full-size photo's, so smoothing 1 blurs 8 pixels of
the photo in Develop, thumbnails and export alike. Photos on process version 1
keep the radius they were edited with, taken against a fixed 4096-px long edge,
and the moved colour replaces the pixel instead of being added as a change.

Both stages are maskable: each mask that holds their keys runs a copy of them
right after them, with the mask's values, blended in by its coverage and
opacity. The smoothing copy runs its own map and blur draws, so a mask's
smoothing is its own; the live view runs at most four masks' passes per frame.

The scope reads a ≤192-px capture of the live view after
each settled render (`api.develop.captureFrame`, throttled to 150 ms and
coalesced), only while the panel is mounted. Infer takes its own capture with
the harmonizer left out, as the eyedroppers do, so a pull already applied
doesn't vote for itself.

Signed corrections need SafeLight's float render targets
(`EXT_color_buffer_float`, present on every desktop GPU); on the 8-bit fallback
smoothing degrades.

## Tests

`npm test` runs on the CPU against committed reference vectors (see the port
notes below): the UCS conversions, the RYB ↔ UCS lookups, node placement, the
weighted pull, the fused pixel, inference; the bag bridge and the smoothing
gate; the stage contracts and a **per-draw texture-fetch budget** on the real
GLSL; the vectorscope model; the frame sampler's scheduling; the colour
fields' mapping; the activation contract; the panel's controls in the dock and
in a mask.

`npm run test:gpu` runs the stages through a SafeLight checkout's WebGL harness
(headless Chromium on SwiftShader): both stages compile, the defaults are a
bit-exact no-op with smoothing on or off, the fused path matches the reference
answer for four rule / strength / saturation sets to 0.4–0.5 % of the change,
and the smoothing path matches a CPU reference of its blur to 0.8 %. Inside a
mask, both stages' copies match the same references where the mask covers and
leave every other pixel bit-exact, and a mask at the defaults changes nothing.
It needs the SafeLight repository beside this one (or `SAFELIGHT_CORE=<path>`)
with its dev dependencies installed. Pixels within half a degree of the
midpoint between two nodes are left out of the fused comparison: the
nearest-node rule flips there, and the GPU's hue is good to about 0.1°.

## Install

Install from the SafeLight **Extensions** window, or load this folder via
Developer Tools ▸ Extensions during development. A **Colour Harmony** panel
appears in Develop (right dock). Build from source with `npm install && npm run
build` (outputs `dist/index.js`). Needs Safelight 3.2.11 or later.

## Licence & credits

**GPL-3.0-or-later.** The algorithm, the colour science and the UI are a
reimplementation of darktable's color harmonizer (new in darktable 5.6) and
its RYB vectorscope, which are GPL-3.0; this extension is licensed under the
GPL to respect that. darktable UCS 22 is © Aurélien Pierre. darktable is © its
authors — see [darktable-org/darktable](https://github.com/darktable-org/darktable).
This is an independent port and is not affiliated with or endorsed by the
darktable project.

### Port notes

The controls follow the upstream module's order and wording, and the maths is
faithful to `src/iop/colorharmonizer.c` and `src/common/color_harmony.h`:

- **UCS.** Scene-linear RGB → XYZ D65 → xyY → darktable UCS 22 `J C H`
  (`colorspaces_inline_conversions.h`, every constant verbatim), the hue as a
  turn `(H + π) / 2π`.
- **Nodes.** The anchor's UCS hue becomes an integer RYB rotation through
  darktable's 720-entry lookup (`UCS hue → sRGB at J = 0.65 and 85 % of the
  gamut chroma → linear → HSV hue → Gossett RYB hue`, inverted by nearest
  match); the rule's sector table is rotated there and each node is taken back
  to UCS. The processing nodes and the scope's sectors are the same angles.
- **Pull.** With `σ = pullWidth · 0.5 / n`, each node weighs
  `w = exp(−d² / 2σ²)` in hue distance; the nearest node wins and the shift is
  `(node − hue) · w`. The chroma weight is `C / (C + neutral³ · 0.03)`; the new
  hue is `hue + shift · pullStrength · chromaWeight` and the new chroma
  `C · (1 + (sat − 1) · w · chromaWeight)`, then back to RGB.
- **Smoothing.** darktable computes the per-pixel correction `(shift, sat delta)`
  as a field, blurs it with a Gaussian of `σ = smoothing · max(1.5, 8 · scale) ·
  max(1, pullWidth)` pixels, and applies the blurred field to each pixel's own
  `J C H`. The harmonize stage is darktable's fused single pass and the smooth
  stage its two-pass path; pull strength and neutral protection apply after
  the blur there too, and the blur's `scale` is darktable's.
- **Infer.** Three circular box passes over the 360-bin histogram, then the
  coverage score `Σ histo · max_w / Σ histo` for 9 rules × 360 anchors.
- **Scope defaults.** The logarithmic radius, the 0.7 dim outside the guides
  and the orientation (red at twelve o'clock, hues counter-clockwise) are
  darktable's defaults.

One note on darktable's own comment that the Gaussian "tapers to ~14 % at the
midpoint between nodes": at width 1 the midpoint sits one σ from each node,
so the weight there is `exp(−½)`, about 61 %. The code, not the comment, is
what this port reproduces.

The CPU test vectors are generated from darktable's own C
(`test/reference/darktable_ref.c`, built with gcc by `npm run test:reference`;
the JSON is committed), and the GPU tests' fused reference is darktable's
answer, with its nearest-node rule.

Differences from darktable to be aware of:

- SafeLight's working space has sRGB primaries, so RGB reaches XYZ D65 through
  one matrix; darktable goes work profile → XYZ D50 → CAT16 → D65. The
  difference is a fraction of a percent in XYZ.
- Smoothing uses the iterated B3 spline, a close approximation of darktable's
  recursive Gaussian. Its map pass reads the image as edited up to the module,
  white balance included.
- The correction is added to each pixel as a change, so channels below zero
  and light past the UCS limit pass through; darktable rebuilds the pixel from
  its clipped UCS values. In gamut the results are the same.
- The scope, the histogram and the colour fields' swatches are display-referred
  (darktable's vectorscope is too; its module reads its own pipeline input).
  Hue survives the tone transform closely enough.
- The vectorscope is RYB only and lives in the panel, always in sync with the
  module; darktable's u*v* and AzBz modes and its "sync to vectorscope" toggle
  have no counterpart.
