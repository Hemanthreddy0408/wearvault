// Generates illustrated garment placeholders into public/seed/. They are stand-ins so the catalogue
// never shows broken links; replace them with real photos from the admin dashboard.
import { writeFileSync } from "fs";

const shade = (hex, f) => {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, Math.round(v * f)));
  return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => c(v).toString(16).padStart(2, "0")).join("")}`;
};

const shapes = {
  shirt: (c) => `
    <path d="M300 250 L220 290 L150 520 L210 540 L260 400 L260 800 L540 800 L540 400 L590 540 L650 520 L580 290 L500 250 L400 300 Z" fill="${c}"/>
    <path d="M300 250 L400 330 L500 250 L460 235 L400 270 L340 235 Z" fill="${shade(c, 0.82)}"/>
    <path d="M400 300 V800" stroke="${shade(c, 0.7)}" stroke-width="3"/>
    ${[380, 460, 540, 620, 700].map((y) => `<circle cx="412" cy="${y}" r="5" fill="${shade(c, 0.6)}"/>`).join("")}
    <path d="M400 330 L540 800 H540 V400 L590 540 L650 520 L580 290 L500 250 Z" fill="#000" opacity=".06"/>`,
  tee: (c) => `
    <path d="M320 245 L215 300 L160 450 L225 480 L262 400 L262 790 L538 790 L538 400 L575 480 L640 450 L585 300 L480 245 Q400 310 320 245 Z" fill="${c}"/>
    <path d="M320 245 Q400 310 480 245" fill="none" stroke="${shade(c, 0.75)}" stroke-width="12"/>
    <path d="M400 300 L538 790 V400 L575 480 L640 450 L585 300 L480 245 Z" fill="#000" opacity=".06"/>`,
  kurta: (c) => `
    <path d="M335 240 L230 290 L170 560 L230 580 L268 430 L250 880 L385 880 L400 820 L415 880 L550 880 L532 430 L570 580 L630 560 L570 290 L465 240 Q400 275 335 240 Z" fill="${c}"/>
    <rect x="335" y="236" width="130" height="22" rx="4" fill="${shade(c, 0.78)}"/>
    <path d="M400 270 V520" stroke="${shade(c, 0.65)}" stroke-width="3"/>
    ${[310, 370, 430, 490].map((y) => `<circle cx="400" cy="${y}" r="6" fill="${shade(c, 0.55)}"/>`).join("")}
    <path d="M252 700 H548" stroke="${shade(c, 1.35)}" stroke-width="10" opacity=".7"/>
    <path d="M251 722 H549" stroke="${shade(c, 0.6)}" stroke-width="3" stroke-dasharray="10 8"/>
    <path d="M400 275 L550 880 L532 430 L570 580 L630 560 L570 290 L465 240 Z" fill="#000" opacity=".06"/>`,
  dress: (c) => `
    <path d="M340 230 L320 250 L300 400 L345 500 L260 880 L540 880 L455 500 L500 400 L480 250 L460 230 Q400 290 340 230 Z" fill="${c}"/>
    <path d="M340 230 L335 190 M460 230 L465 190" stroke="${shade(c, 0.8)}" stroke-width="12" stroke-linecap="round"/>
    <path d="M345 500 H455" stroke="${shade(c, 0.7)}" stroke-width="16"/>
    <path d="M400 500 L430 880 M400 500 L370 880 M400 500 L330 880 M400 500 L470 880" stroke="${shade(c, 0.88)}" stroke-width="3" opacity=".6"/>
    <path d="M400 290 L540 880 L455 500 L500 400 L480 250 L460 230 Z" fill="#000" opacity=".06"/>`,
  trousers: (c) => `
    <path d="M270 260 H530 L560 870 H425 L400 440 L375 870 H240 Z" fill="${c}"/>
    <rect x="270" y="250" width="260" height="34" fill="${shade(c, 0.8)}"/>
    <path d="M400 284 V440" stroke="${shade(c, 0.65)}" stroke-width="3"/>
    <path d="M300 330 Q330 350 345 330 M500 330 Q470 350 455 330" fill="none" stroke="${shade(c, 0.65)}" stroke-width="3"/>
    <path d="M400 440 L425 870 H560 L530 260 H400 Z" fill="#000" opacity=".06"/>`,
  blazer: (c) => `
    <path d="M310 235 L210 290 L150 620 L215 640 L262 440 L262 820 L538 820 L538 440 L585 640 L650 620 L590 290 L490 235 L400 320 Z" fill="${c}"/>
    <path d="M310 235 L400 520 L360 560 L330 420 Z M490 235 L400 520 L440 560 L470 420 Z" fill="${shade(c, 0.72)}"/>
    <path d="M400 520 V820" stroke="${shade(c, 0.6)}" stroke-width="3"/>
    <circle cx="410" cy="600" r="9" fill="${shade(c, 0.5)}"/><circle cx="410" cy="690" r="9" fill="${shade(c, 0.5)}"/>
    <path d="M300 700 H360 M440 700 H500" stroke="${shade(c, 0.6)}" stroke-width="4"/>
    <path d="M400 320 L538 820 V440 L585 640 L650 620 L590 290 L490 235 Z" fill="#000" opacity=".06"/>`,
};

export function svg(kind, color, bg, variant = 0) {
  const flat = variant === 1;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" role="img">
  <rect width="800" height="1000" fill="${bg}"/>
  ${flat ? `<rect x="90" y="110" width="620" height="780" fill="${shade(bg, 0.94)}"/>` : `<circle cx="400" cy="470" r="330" fill="${shade(bg, 1.05)}"/>`}
  <ellipse cx="400" cy="935" rx="${flat ? 0 : 190}" ry="16" fill="#000" opacity=".12"/>
  ${flat ? "" : `<path d="M400 120 V170 M400 120 a22 22 0 1 1 22 22" fill="none" stroke="#2B2C2F" stroke-width="5" stroke-linecap="round"/><path d="M400 170 L270 245 M400 170 L530 245" stroke="#2B2C2F" stroke-width="5" stroke-linecap="round"/>`}
  <g transform="${flat ? "translate(0 -10) rotate(-3 400 500)" : ""}">${shapes[kind](color)}</g>
</svg>`;
}

const items = [
  ["linen-shirt-sage", "shirt", "#8FA58F", "#E9E2D3"],
  ["oxford-shirt-sky", "shirt", "#A9BFD0", "#EFE8DB"],
  ["cotton-tee-ink", "tee", "#33363B", "#E5DCCB"],
  ["cotton-tee-sand", "tee", "#C9B79C", "#E9E2D3"],
  ["kurta-indigo", "kurta", "#2E3F6B", "#E8DFCF"],
  ["kurta-ivory", "kurta", "#EDE6D6", "#D8CDB8"],
  ["kurta-mustard", "kurta", "#C8962B", "#EDE4D2"],
  ["dress-bottle", "dress", "#1E5B4B", "#EADFCC"],
  ["dress-rose", "dress", "#C98C86", "#EEE5D6"],
  ["chinos-khaki", "trousers", "#B09A74", "#E7DECD"],
  ["trousers-charcoal", "trousers", "#3A3C40", "#E9E1D1"],
  ["blazer-navy", "blazer", "#2D3550", "#E8DFCE"],
  ["blazer-stone", "blazer", "#B9AD98", "#EEE6D7"],
];
for (const [name, kind, color, bg] of items) {
  writeFileSync(`public/seed/${name}-1.svg`, svg(kind, color, bg, 0));
  writeFileSync(`public/seed/${name}-2.svg`, svg(kind, color, bg, 1));
}
console.log(`wrote ${items.length * 2} images`);
