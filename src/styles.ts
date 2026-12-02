// The panel's two runs of small text, as plain CSS: the app's Tailwind build
// never scans an extension, and an inline size can't follow Preferences ▸
// Accessibility ▸ Larger text. The `html.sl-larger-text` rules repeat core's
// for its 10px and 11px text. `:where()` keeps the base rules at zero
// specificity, so a stylesheet that restyles the panel wins over them.
// CORE-SEAM: api.ui.Text and the text-size tokens (Safelight 3.2.9) replace
// this once minAppVersion reaches 3.2.9.

import { EXT_ID } from "./params";

export const CLS = {
  /** The node count beside the swatches: core's 10px muted text. */
  count: `${EXT_ID}-count`,
  /** The rule and rotation under the scope: 11px, in the mono face, on one
   *  line (cut short, with the whole text in its title, past the dock's width). */
  readout: `${EXT_ID}-readout`,
} as const;

export const STYLESHEET_ID = `${EXT_ID}.styles`;

export function harmonyCss(t: Readonly<Record<string, string>>): string {
  return `
:where(.${CLS.count}) { font-size: 10px; color: ${t.textMuted}; margin-left: auto; }
:where(.${CLS.readout}) { font-size: 11px; font-family: ${t.fontMono}; color: ${t.textPrimary}; margin-top: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
html.sl-larger-text .${CLS.count} { font-size: 12px !important; }
html.sl-larger-text .${CLS.readout} { font-size: 13px !important; line-height: 1.45 !important; }
`;
}
