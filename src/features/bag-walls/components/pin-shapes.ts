import type { EnamelColor, PinShape } from "../types";

/** All pins share a 200×220 viewBox; the face is centred on (100, 112). */
export const pinViewBox = { width: 200, height: 220, cx: 100, cy: 112 };

function scallopedSeal(): string {
  const { cx, cy } = pinViewBox;
  const points: string[] = [];
  const steps = 240;
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const r = 92 + 5 * Math.cos(t * 16);
    points.push(`${(cx + r * Math.sin(t)).toFixed(2)} ${(cy - r * Math.cos(t)).toFixed(2)}`);
  }
  return `M${points.join(" L")} Z`;
}

export const pinPaths: Record<PinShape, string> = {
  shield: "M100 8 L182 30 Q186 31 186 36 L186 104 C186 158 148 192 100 214 C52 192 14 158 14 104 L14 36 Q14 31 18 30 Z",
  arch: "M24 206 Q24 214 32 214 L168 214 Q176 214 176 206 L176 94 C176 48 142 10 100 10 C58 10 24 48 24 94 Z",
  seal: scallopedSeal(),
  house: "M100 8 L190 82 Q194 86 188 86 L178 86 L178 206 Q178 214 170 214 L30 214 Q22 214 22 206 L22 86 L12 86 Q6 86 10 82 Z",
};

/** Enamel fill: [centre highlight, base, deep edge]. */
export const enamelPalette: Record<EnamelColor, [string, string, string]> = {
  indigo: ["#5b6fd6", "#34419a", "#1c2462"],
  teal: ["#3fb3ad", "#1f7f7c", "#0e4746"],
  red: ["#e2665c", "#b3322f", "#6c1717"],
  green: ["#5fa36a", "#2f6b3a", "#173a1e"],
  navy: ["#4363a8", "#1f2f5c", "#0d1530"],
  plum: ["#a2588f", "#6b2f63", "#3a1536"],
  sunset: ["#f4a25a", "#d0632b", "#8a3414"],
};

export const enamelSwatch: Record<EnamelColor, string> = Object.fromEntries(
  Object.entries(enamelPalette).map(([color, [, base]]) => [color, base]),
) as Record<EnamelColor, string>;
