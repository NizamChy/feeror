/**
 * Placeholder product illustrations: each garment hangs on a hanger.
 * Primary image has a transparent background (so it can sit on any card or on the hero rail);
 * the alt image is a close crop of the collar/waist on a soft backdrop, used as the hover image.
 */
import type { Kind } from "./seed-data.ts";

const SHAPES: Record<Kind, string> = {
  tee: "M150 95 L95 118 L55 200 L105 222 L130 182 L130 430 L270 430 L270 182 L295 222 L345 200 L305 118 L250 95 Q200 128 150 95 Z",
  shirt:
    "M150 90 L95 115 L60 330 L100 338 L130 190 L128 440 L272 440 L270 190 L300 338 L340 330 L305 115 L250 90 L200 140 Z",
  panjabi:
    "M155 85 L100 110 L65 340 L105 348 L132 190 L120 470 L280 470 L268 190 L295 348 L335 340 L300 110 L245 85 Q200 112 155 85 Z",
  kurti:
    "M158 88 L112 108 L88 250 L122 258 L138 175 L112 465 L288 465 L262 175 L278 258 L312 250 L288 108 L242 88 Q200 130 158 88 Z",
  trousers: "M128 70 L272 70 L292 460 L222 460 L200 175 L178 460 L108 460 Z",
  hoodie:
    "M150 100 Q200 40 250 100 L305 120 L345 350 L300 360 L275 200 L275 440 L125 440 L125 200 L100 360 L55 350 L95 120 Z",
  jacket:
    "M148 88 L92 112 L58 360 L102 368 L128 195 L126 448 L274 448 L272 195 L298 368 L342 360 L308 112 L252 88 L200 120 Z",
};

/** Luminance 0..1, used to pick detail colours that read on light and dark fabrics. */
function luminance(hex: string): number {
  const n = parseInt(hex.replace("#", ""), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

function details(kind: Kind, dark: boolean): string {
  const line = dark ? "rgba(255,255,255,.14)" : "rgba(0,0,0,.16)";
  const dot = dark ? "rgba(255,255,255,.35)" : "rgba(0,0,0,.28)";
  const buttons = (ys: number[], x = 207) =>
    ys.map((y) => `<circle cx="${x}" cy="${y}" r="3.2" fill="${dot}"/>`).join("");
  switch (kind) {
    case "shirt":
      return (
        `<path d="M150 90 L178 128 L200 140 L196 104 Z M250 90 L222 128 L200 140 L204 104 Z" fill="${line}"/>` +
        `<path d="M200 140 V440" stroke="${line}" stroke-width="2"/>` +
        buttons([175, 225, 275, 325, 375]) +
        `<path d="M150 210 h36 v30 h-36 z" fill="none" stroke="${line}" stroke-width="2"/>`
      );
    case "jacket":
      return (
        `<path d="M148 88 L184 150 L200 120 Z M252 88 L216 150 L200 120 Z" fill="${line}"/>` +
        `<path d="M200 120 V448" stroke="${line}" stroke-width="2.5"/>` +
        buttons([190, 245, 300, 355]) +
        `<path d="M142 225 h46 v40 h-46 z M212 225 h46 v40 h-46 z" fill="none" stroke="${line}" stroke-width="2"/>` +
        `<path d="M142 225 h46 l-8 12 h-30 z M212 225 h46 l-8 12 h-30 z" fill="${line}"/>`
      );
    case "panjabi":
      return (
        `<path d="M181 94 Q200 104 219 94" fill="none" stroke="${line}" stroke-width="7"/>` +
        `<path d="M200 106 V240" stroke="${line}" stroke-width="2"/>` +
        buttons([130, 165, 200], 206) +
        `<path d="M132 300 v60 M268 300 v60" stroke="${line}" stroke-width="2"/>`
      );
    case "kurti":
      return (
        `<path d="M200 128 V230" stroke="${line}" stroke-width="2"/>` +
        `<path d="M118 420 Q200 432 282 420" fill="none" stroke="${line}" stroke-width="10" stroke-dasharray="4 7"/>` +
        `<path d="M138 175 Q200 186 262 175" fill="none" stroke="${line}" stroke-width="2"/>`
      );
    case "tee":
      return (
        `<path d="M150 95 Q200 128 250 95" fill="none" stroke="${line}" stroke-width="7"/>` +
        `<path d="M105 222 L130 182 M295 222 L270 182" stroke="${line}" stroke-width="2"/>`
      );
    case "hoodie":
      return (
        `<path d="M160 104 Q200 150 240 104" fill="${line}"/>` +
        `<path d="M186 140 v52 M214 140 v52" stroke="${line}" stroke-width="2.5" stroke-linecap="round"/>` +
        `<path d="M150 330 h100 l-14 52 h-72 z" fill="none" stroke="${line}" stroke-width="2"/>` +
        `<path d="M125 425 h150" stroke="${line}" stroke-width="10"/>`
      );
    case "trousers":
      return (
        `<path d="M128 92 H272" stroke="${line}" stroke-width="3"/>` +
        `<path d="M200 70 V175" stroke="${line}" stroke-width="2"/>` +
        `<path d="M140 100 Q160 140 186 104 M260 100 Q240 140 214 104" fill="none" stroke="${line}" stroke-width="2"/>` +
        `<path d="M150 180 L140 455 M250 180 L260 455" stroke="${line}" stroke-width="1.5"/>`
      );
  }
}

function hanger(kind: Kind): string {
  const hook = `<path d="M200 66 V44 C200 34 212 32 214 24 C216 14 206 8 198 10 C192 12 189 17 189 21" fill="none" stroke="#8E8F91" stroke-width="4" stroke-linecap="round"/>`;
  if (kind === "trousers") {
    // straight clip hanger
    return (
      hook +
      `<rect x="112" y="56" width="176" height="10" rx="5" fill="#C9A47C"/>` +
      `<rect x="134" y="60" width="12" height="20" rx="2" fill="#8E8F91"/>` +
      `<rect x="254" y="60" width="12" height="20" rx="2" fill="#8E8F91"/>`
    );
  }
  return (
    hook +
    `<path d="M200 62 C188 66 120 96 104 104 C96 108 100 114 108 114 H292 C300 114 304 108 296 104 C280 96 212 66 200 62 Z" fill="#C9A47C"/>` +
    `<path d="M108 114 H292" stroke="#A9855F" stroke-width="2"/>`
  );
}

export function illustration(kind: Kind, colourHex: string, alt: boolean): string {
  const dark = luminance(colourHex) < 0.35;
  const shape = SHAPES[kind];
  const defs =
    `<defs>` +
    `<linearGradient id="light" x1="0" y1="0" x2="1" y2="0.4">` +
    `<stop offset="0" stop-color="#fff" stop-opacity=".16"/>` +
    `<stop offset=".55" stop-color="#fff" stop-opacity="0"/>` +
    `<stop offset="1" stop-color="#000" stop-opacity=".14"/>` +
    `</linearGradient>` +
    `<linearGradient id="fall" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="#000" stop-opacity="0"/>` +
    `<stop offset="1" stop-color="#000" stop-opacity=".08"/>` +
    `</linearGradient>` +
    `<filter id="shadow" x="-20%" y="-10%" width="140%" height="130%">` +
    `<feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#000" flood-opacity=".14"/>` +
    `</filter>` +
    `</defs>`;

  const garment =
    `<g filter="url(#shadow)"><path d="${shape}" fill="${colourHex}" stroke="rgba(0,0,0,.10)" stroke-width="1.5" stroke-linejoin="round"/></g>` +
    `<path d="${shape}" fill="url(#light)"/>` +
    `<path d="${shape}" fill="url(#fall)"/>` +
    details(kind, dark);

  const body = hanger(kind) + garment;

  if (!alt) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500">${defs}${body}</svg>`;
  }
  // Close crop on the upper garment, on a soft backdrop.
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="70 30 260 325">${defs}` +
    `<rect x="0" y="0" width="400" height="500" fill="#E4E2DC"/>` +
    `<circle cx="200" cy="190" r="150" fill="#ECEAE5"/>` +
    `${body}</svg>`
  );
}
