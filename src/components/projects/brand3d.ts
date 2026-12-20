/**
 * Brand colours for the three.js scenes, read from the CSS tokens in src/index.css so the
 * canvases follow light/dark like the page does. The fallbacks are the same brand values,
 * used only if a token is missing.
 */
import type { Accent } from "@/data/site";

export interface Brand3D {
  dark: boolean;
  bg: string;
  surface: string;
  secondary: string;
  fg: string;
  muted: string;
  line: string;
  paper: string;
  charcoal: string;
  accentText: string;
  tomato: string;
  apricot: string;
  bubblegum: string;
  butter: string;
  pool: string;
  cobalt: string;
}

export function readBrand(): Brand3D {
  const css = getComputedStyle(document.documentElement);
  const v = (n: string, f: string) => css.getPropertyValue(n).trim() || f;
  const dark = document.documentElement.classList.contains("dark");
  return {
    dark,
    bg: v("--background", dark ? "#1C1B1A" : "#EDEAE4"),
    surface: v("--card", dark ? "#262523" : "#F7F5F0"),
    secondary: v("--secondary", dark ? "#2E2D2A" : "#E4E0D8"),
    fg: v("--foreground", dark ? "#EDEAE4" : "#1C1B1A"),
    muted: v("--muted-foreground", dark ? "#8E8A84" : "#67635D"),
    line: v("--border", dark ? "#3A3836" : "#CFCAC1"),
    paper: v("--paper", "#EDEAE4"),
    charcoal: v("--charcoal", "#1C1B1A"),
    accentText: v("--accent-text", dark ? "#FF4F2B" : "#B83218"),
    tomato: v("--tomato", "#FF4F2B"),
    apricot: v("--apricot", "#FF9D4A"),
    bubblegum: v("--bubblegum", "#FF8AC4"),
    butter: v("--butter", "#FFD84D"),
    pool: v("--pool", "#2FB8B0"),
    cobalt: v("--cobalt", "#3A57F5"),
  };
}

export const accentColor = (b: Brand3D, a: Accent) => b[a];
/** Ink that reads on an accent: Paper on Cobalt, Charcoal on the rest. */
export const inkOn = (b: Brand3D, a: Accent) => (a === "cobalt" ? b.paper : b.charcoal);

/** "#RRGGBB" + alpha as rgba(); anything else is returned as is. */
export function alpha(color: string, a: number) {
  const m = /^#?([0-9a-f]{6})$/i.exec(color.trim());
  if (!m) return color;
  const n = parseInt(m[1], 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

export const FONT_DISPLAY = `"Unbounded Variable", "Funnel Sans Variable", system-ui, sans-serif`;
export const FONT_SANS = `"Funnel Sans Variable", system-ui, sans-serif`;
export const FONT_MONO = `"Martian Mono Variable", ui-monospace, monospace`;

/** Wait for the three brand faces before cutting text into canvases. */
export function loadBrandFonts() {
  if (!document.fonts) return Promise.resolve();
  return Promise.all([
    document.fonts.load(`600 80px ${FONT_DISPLAY}`),
    document.fonts.load(`500 40px ${FONT_SANS}`),
    document.fonts.load(`400 40px ${FONT_MONO}`),
  ]).then(
    () => undefined,
    () => undefined,
  );
}

/**
 * The Blinds (02.3) painted into a canvas rect: warm light cut into horizontal slats, each
 * slid a little sideways, fading in from `fade` so it reads as light falling on the surface.
 */
export function paintBlinds(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  b: Brand3D,
  { bands = 8, fade = "left", strength = 1 }: { bands?: number; fade?: "left" | "right" | "none"; strength?: number } = {},
) {
  if (w < 2 || h < 2) return;
  const off = document.createElement("canvas");
  off.width = Math.ceil(w);
  off.height = Math.ceil(h);
  const o = off.getContext("2d")!;
  const shifts = [0, -0.07, 0.04, -0.03, 0.08, -0.05, 0.02, -0.08, 0.05, -0.02, 0.06, -0.04];
  const bh = h / bands;
  for (let i = 0; i < bands; i++) {
    const top = i * bh;
    const s = shifts[i % shifts.length] * w;
    o.save();
    o.beginPath();
    o.rect(0, top, w, bh + 0.5);
    o.clip();
    const g = o.createLinearGradient(s, 0, w * 0.55 + s, h);
    g.addColorStop(0, b.tomato);
    g.addColorStop(0.35, b.apricot);
    g.addColorStop(0.7, b.bubblegum);
    g.addColorStop(1, b.butter);
    o.fillStyle = g;
    o.fillRect(0, top, w, bh + 0.5);
    // slat shading: a darker lip on top, a highlight at the bottom
    const sh = o.createLinearGradient(0, top, 0, top + bh);
    sh.addColorStop(0, alpha(b.charcoal, 0.14));
    sh.addColorStop(0.22, alpha(b.charcoal, 0));
    sh.addColorStop(0.8, alpha(b.paper, 0));
    sh.addColorStop(1, alpha(b.paper, 0.22));
    o.fillStyle = sh;
    o.fillRect(0, top, w, bh + 0.5);
    o.restore();
  }
  if (fade !== "none") {
    o.globalCompositeOperation = "destination-in";
    const f = fade === "left" ? o.createLinearGradient(0, 0, w, 0) : o.createLinearGradient(w, 0, 0, 0);
    f.addColorStop(0, "rgba(0,0,0,0)");
    f.addColorStop(0.5, "rgba(0,0,0,0.75)");
    f.addColorStop(1, "rgba(0,0,0,1)");
    o.fillStyle = f;
    o.fillRect(0, 0, w, h);
  }
  ctx.save();
  ctx.globalAlpha *= strength * (b.dark ? 0.9 : 1);
  ctx.drawImage(off, x, y);
  ctx.restore();
}
