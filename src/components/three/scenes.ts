/**
 * Small 3D scenes in one visual language (Lowkey brand manual v3): thin Surface sheets
 * with square corners and 1px-feeling edges on Paper/Charcoal, lit by a warm "blinds" light.
 * Edges light up in the section's accent (web = Tomato, apps = Cobalt, automation = Pool,
 * care = Butter); canvas text uses the brand fonts (Unbounded, Funnel Sans, Martian Mono).
 * Each scene tells one section's story as the reader scrolls past it.
 *
 *   process   four layers of a web page (sketch, design, code, live) lift apart
 *   projects  three finished sites fan out like a hand of cards
 *   services  a website, a phone and building blocks rise into place
 *   contact   an envelope opens and a letter slides out
 *   estimate  the inquiry wizard: a project sheet that collects one block per chosen feature
 *   booking   a tear-off desk calendar and a clock that follow the picked date and time
 *
 * Plain three.js and render-on-demand: a frame is drawn only while something is easing,
 * so an idle page costs nothing.
 */
import {
  BoxGeometry,
  BufferGeometry,
  CircleGeometry,
  CylinderGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  HemisphereLight,
  Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  Shape,
  ShapeGeometry,
  SRGBColorSpace,
  Texture,
  Vector3,
  WebGLRenderer,
} from "three";

export type BaseVariant = "process" | "projects" | "services" | "contact" | "estimate" | "booking";
export type PageVariant =
  | "svc-web" | "svc-app" | "svc-system"
  | "ind-remeslnici" | "ind-gastro" | "ind-e-shopy" | "ind-prezentacni-weby" | "ind-realitni-makleri"
  | "ind-autoservisy" | "ind-doprava-a-kuryri" | "ind-salony-krasy" | "ind-ubytovani";
/** the free tools: lost-leads calculator and web audit (toolScenes.ts) */
export type ToolVariant = "leads" | "audit";
export type SceneVariant = BaseVariant | PageVariant | ToolVariant;

export interface SceneHandle {
  setProgress(p: number): void;
  setPointer(x: number, y: number): void;
  /** Scene-specific state from React (the wizard's answers, the picked slot). */
  setData(data: unknown): void;
  refreshTheme(): void;
  resize(): void;
  dispose(): void;
}

export interface Palette {
  paper: string;
  ink: string;
  muted: string;
  faint: string;
  line: string;
  accent: string;
  positive: string;
  edge: string;
  shadow: string;
}

/** Brand colours (manual 02.1/02.2). Accents are the same in light and dark mode. */
export const BRAND = {
  paper: "#EDEAE4",
  surface: "#F7F5F0",
  charcoal: "#1C1B1A",
  charcoalSurface: "#262523",
  stone: "#67635D",
  line: "#CFCAC1",
  lineDark: "#3A3836",
  tomato: "#FF4F2B",
  apricot: "#FF9D4A",
  bubblegum: "#FF8AC4",
  butter: "#FFD84D",
  pool: "#2FB8B0",
  cobalt: "#3A57F5",
} as const;
export type BrandAccent = "tomato" | "apricot" | "bubblegum" | "butter" | "pool" | "cobalt";

/** Canvas fonts: Unbounded to shout, Funnel Sans to read, Martian Mono to label. */
export const FONT = {
  display: "'Unbounded Variable', 'Funnel Sans Variable', system-ui, sans-serif",
  sans: "'Funnel Sans Variable', system-ui, sans-serif",
  mono: "'Martian Mono Variable', ui-monospace, monospace",
} as const;

export function readPalette(): Palette {
  const css = getComputedStyle(document.documentElement);
  const v = (name: string) => css.getPropertyValue(name).trim();
  const dark = document.documentElement.classList.contains("dark");
  return {
    paper: v("--card") || (dark ? BRAND.charcoalSurface : BRAND.surface),
    ink: v("--foreground") || (dark ? BRAND.paper : BRAND.charcoal),
    muted: v("--muted-foreground") || BRAND.stone,
    faint: v("--muted") || (dark ? "#2E2D2A" : "#E4E0D8"),
    line: v("--border") || (dark ? BRAND.lineDark : BRAND.line),
    accent: v("--lead") || v("--accent") || BRAND.tomato,
    positive: v("--positive") || (dark ? BRAND.pool : "#1F7A74"),
    edge: dark ? "#3A3836" : "#DCD7CE",
    shadow: dark ? "rgba(0,0,0,0.5)" : "rgba(28,27,26,0.16)",
  };
}

/* ---------- drawing helpers ---------- */

export type Ctx = CanvasRenderingContext2D;
/**
 * A filled block. The brand draws square corners (manual 04.8), so the radius is ignored,
 * except where it asks for a full pill or dot (r ≥ half the short side), e.g. calendar rings.
 */
export const rr = (c: Ctx, x: number, y: number, w: number, h: number, r: number, fill: string) => {
  c.fillStyle = fill;
  c.beginPath();
  if (r * 2 >= Math.min(w, h) - 0.5) c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
  else c.rect(x, y, w, h);
  c.fill();
};

/** A canvas-backed texture that can be redrawn when the theme changes. */
export class Face {
  canvas = document.createElement("canvas");
  ctx: Ctx;
  tex: CanvasTexture;
  draw: (c: Ctx, p: Palette, w: number, h: number) => void;
  constructor(w: number, h: number, draw: (c: Ctx, p: Palette, w: number, h: number) => void, aniso: number) {
    this.draw = draw;
    this.canvas.width = w;
    this.canvas.height = h;
    this.ctx = this.canvas.getContext("2d")!;
    this.tex = new CanvasTexture(this.canvas);
    this.tex.colorSpace = SRGBColorSpace;
    this.tex.anisotropy = aniso;
  }
  paint(p: Palette) {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.draw(this.ctx, p, this.canvas.width, this.canvas.height);
    this.tex.needsUpdate = true;
  }
}

export const page = (c: Ctx, p: Palette, w: number, h: number) => {
  c.fillStyle = p.paper;
  c.fillRect(0, 0, w, h);
};

/** A finished web page, in a few layouts. */
export function drawSite(kind: "hero" | "listing" | "table" | "calendar") {
  return (c: Ctx, p: Palette, w: number, h: number) => {
    page(c, p, w, h);
    const pad = w * 0.055;
    const iw = w - pad * 2;
    rr(c, pad, pad, iw * 0.18, h * 0.035, 6, p.ink); // logo
    for (let i = 0; i < 3; i++) rr(c, w - pad - (i + 1) * iw * 0.09, pad, iw * 0.06, h * 0.03, 6, p.line);
    const top = pad + h * 0.1;
    if (kind === "hero") {
      rr(c, pad, top, iw * 0.55, h * 0.06, 8, p.ink);
      rr(c, pad, top + h * 0.085, iw * 0.42, h * 0.06, 8, p.ink);
      rr(c, pad, top + h * 0.19, iw * 0.5, h * 0.025, 6, p.line);
      rr(c, pad, top + h * 0.235, iw * 0.45, h * 0.025, 6, p.line);
      rr(c, pad, top + h * 0.3, iw * 0.17, h * 0.07, 10, p.accent);
      rr(c, pad + iw * 0.64, top, iw * 0.36, h * 0.4, 16, p.faint);
      for (let i = 0; i < 3; i++) rr(c, pad + i * (iw / 3) + (i ? 8 : 0), top + h * 0.48, iw / 3 - 16, h * 0.25, 16, p.faint);
    } else if (kind === "listing") {
      rr(c, pad, top, iw * 0.5, h * 0.06, 8, p.ink);
      rr(c, pad, top + h * 0.09, iw * 0.3, h * 0.025, 6, p.line);
      for (let r = 0; r < 2; r++)
        for (let i = 0; i < 3; i++) {
          const x = pad + i * (iw / 3) + (i ? 8 : 0), y = top + h * 0.18 + r * h * 0.33;
          rr(c, x, y, iw / 3 - 16, h * 0.2, 14, p.faint);
          rr(c, x, y + h * 0.22, iw * 0.2, h * 0.025, 6, p.ink);
          rr(c, x, y + h * 0.26, iw * 0.12, h * 0.025, 6, i === 1 && r === 0 ? p.accent : p.line);
        }
    } else if (kind === "table") {
      rr(c, pad, top, iw * 0.35, h * 0.06, 8, p.ink);
      rr(c, w - pad - iw * 0.16, top, iw * 0.16, h * 0.06, 10, p.accent);
      for (let r = 0; r < 7; r++) {
        const y = top + h * 0.13 + r * h * 0.095;
        rr(c, pad, y, iw, h * 0.075, 8, r % 2 ? p.paper : p.faint);
        rr(c, pad + iw * 0.03, y + h * 0.025, iw * 0.2, h * 0.025, 5, p.muted);
        rr(c, pad + iw * 0.4, y + h * 0.025, iw * 0.14, h * 0.025, 5, p.line);
        rr(c, pad + iw * 0.8, y + h * 0.02, iw * 0.12, h * 0.035, 8, r === 2 ? p.positive : p.line);
      }
    } else {
      rr(c, pad, top, iw * 0.4, h * 0.06, 8, p.ink);
      const cw = iw / 7, ch = h * 0.1;
      for (let r = 0; r < 5; r++)
        for (let i = 0; i < 7; i++) {
          const on = (r * 7 + i) % 5 === 1 || (r === 2 && i === 3);
          rr(c, pad + i * cw + 3, top + h * 0.12 + r * (ch + 6), cw - 6, ch, 8, on ? p.accent : p.faint);
        }
    }
  };
}

/** The four process layers. */
function drawStep(step: number) {
  return (c: Ctx, p: Palette, W: number, H: number) => {
    page(c, p, W, H);
    c.fillStyle = p.muted;
    c.font = `400 30px ${FONT.mono}`;
    c.fillText(String(step + 1).padStart(2, "0"), 56, 84);
    const pad = 56, top = 130, iw = W - pad * 2;
    const blocks = (fill: string) => {
      rr(c, pad + iw * 0.66, top, iw * 0.34, 236, 18, fill);
      for (let i = 0; i < 3; i++) rr(c, pad + i * (iw / 3) + (i ? 10 : 0), top + 290, iw / 3 - 20, 150, 18, fill);
    };
    if (step === 0) {
      c.strokeStyle = p.muted;
      c.lineWidth = 3;
      c.lineCap = "butt";
      c.setLineDash([14, 10]);
      const box = (x: number, y: number, w: number, h: number) => { c.beginPath(); c.rect(x, y, w, h); c.stroke(); };
      box(pad, top, iw * 0.58, 70);
      box(pad, top + 100, iw * 0.4, 36);
      box(pad + iw * 0.66, top, iw * 0.34, 236);
      for (let i = 0; i < 3; i++) box(pad + i * (iw / 3) + (i ? 10 : 0), top + 290, iw / 3 - 20, 150);
      c.setLineDash([]);
    } else if (step === 1) {
      rr(c, pad, top, iw * 0.55, 34, 8, p.ink);
      rr(c, pad, top + 50, iw * 0.42, 34, 8, p.ink);
      rr(c, pad, top + 112, iw * 0.5, 18, 6, p.faint);
      rr(c, pad, top + 142, iw * 0.44, 18, 6, p.faint);
      rr(c, pad, top + 190, 150, 44, 10, p.muted);
      blocks(p.faint);
    } else if (step === 2) {
      const rows = [[0, .34, 0], [1, .52, 1], [2, .4, 0], [2, .62, 0], [1, .3, 1], [2, .48, 0], [3, .36, 0], [3, .55, 1], [2, .28, 0], [1, .22, 0], [0, .18, 0]];
      rows.forEach(([ind, len, a], i) => rr(c, pad + ind * 48, top + i * 40, iw * len, 18, 9, a ? p.accent : p.line));
    } else {
      drawSite("hero")(c, p, W, H);
      c.fillStyle = p.muted;
      c.fillText("04", 56, 84);
    }
  };
}

export function drawPhone(c: Ctx, p: Palette, w: number, h: number) {
  c.fillStyle = p.ink;
  c.fillRect(0, 0, w, h);
  const s = w * 0.06;
  rr(c, s, s, w - 2 * s, h - 2 * s, 0, p.paper);
  const pad = w * 0.14, iw = w - pad * 2;
  rr(c, w / 2 - w * 0.12, s + h * 0.015, w * 0.24, h * 0.018, 20, p.ink);
  rr(c, pad, h * 0.1, iw * 0.6, h * 0.035, 8, p.ink);
  rr(c, pad, h * 0.16, iw, h * 0.2, 18, p.faint);
  for (let i = 0; i < 4; i++) {
    const y = h * 0.4 + i * h * 0.1;
    rr(c, pad, y, h * 0.07, h * 0.07, 14, i === 1 ? p.accent : p.faint);
    rr(c, pad + h * 0.09, y + h * 0.012, iw * 0.5, h * 0.02, 6, p.muted);
    rr(c, pad + h * 0.09, y + h * 0.042, iw * 0.32, h * 0.016, 6, p.line);
  }
  rr(c, pad, h * 0.84, iw, h * 0.06, 14, p.ink);
}

function drawLetter(c: Ctx, p: Palette, w: number, h: number) {
  page(c, p, w, h);
  const pad = w * 0.09, iw = w - pad * 2;
  rr(c, pad, h * 0.1, iw * 0.45, h * 0.05, 8, p.ink);
  for (let i = 0; i < 6; i++) rr(c, pad, h * 0.22 + i * h * 0.075, iw * (i === 5 ? 0.5 : 0.92 - (i % 2) * 0.12), h * 0.028, 6, p.line);
  rr(c, pad, h * 0.75, iw * 0.3, h * 0.08, 10, p.accent);
}

function drawEnvelope(c: Ctx, p: Palette, w: number, h: number) {
  page(c, p, w, h);
  c.strokeStyle = p.line;
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(0, h); c.lineTo(w / 2, h * 0.45); c.lineTo(w, h);
  c.moveTo(0, 0); c.lineTo(w * 0.42, h * 0.5);
  c.moveTo(w, 0); c.lineTo(w * 0.58, h * 0.5);
  c.stroke();
}

function drawShadow(c: Ctx, p: Palette, w: number) {
  const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  g.addColorStop(0, p.shadow);
  g.addColorStop(1, "rgba(28,27,26,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, w, w);
}

/* ---------- geometry ---------- */

function roundedShape(w: number, d: number, r: number) {
  const s = new Shape();
  const x = -w / 2, y = -d / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + d - r);
  s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  s.lineTo(x + r, y + d);
  s.quadraticCurveTo(x, y + d, x, y + d - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** A thin rounded slab whose top face takes a 0..1 mapped texture. Lies flat, face up. */
export function slab(w: number, d: number, t: number, r: number) {
  // Square corners (brand): keep only a hairline round-off so the edge still catches the light.
  const corner = Math.min(r, 0.012);
  const geo = new ExtrudeGeometry(roundedShape(w, d, corner), { depth: t, bevelEnabled: false, curveSegments: 2 });
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getY(i) + d / 2) / d);
  uv.needsUpdate = true;
  geo.rotateX(-Math.PI / 2);
  return geo;
}

export const ease = (t: number) => 1 - Math.pow(1 - t, 3);
export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
/** progress of a sub-range [a, b] of p */
export const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

/* ---------- scene variants ---------- */

export interface Built {
  root: Group;
  camera: { pos: [number, number, number]; look: [number, number, number]; fov: number; zoom: number };
  /** Returns true while it still has its own easing to finish. */
  layout(p: number, tilt: { x: number; y: number }): boolean | void;
  update?(data: unknown): void;
  theme?(p: Palette): void;
  /** extra light from the camera side, for faces that stand upright */
  frontLight?: number;
  shadow?: { size: [number, number]; y: number };
}

export interface Kit {
  face(w: number, h: number, draw: (c: Ctx, p: Palette, w: number, h: number) => void): Face;
  faceMat(f: Face): MeshStandardMaterial;
  /** An edge material; `accent` picks which brand accent it lights up in (default: the page's lead). */
  edgeMat(accent?: BrandAccent): MeshStandardMaterial;
  accentEdge(m: MeshStandardMaterial, amount: number): void;
  /** a solid in the ink colour (follows the theme) */
  inkMat(): MeshStandardMaterial;
  track<T extends BufferGeometry>(g: T): T;
  material<T extends Material>(m: T): T;
}

function buildProcess(k: Kit): Built {
  const root = new Group();
  const geo = k.track(slab(3.2, 2.0, 0.045, 0.12));
  const sheets = [0, 1, 2, 3].map((i) => {
    const edge = k.edgeMat();
    const m = new Mesh(geo, [k.faceMat(k.face(1024, 640, drawStep(i))), edge]);
    root.add(m);
    return { m, edge };
  });
  return {
    root,
    camera: { pos: [4.6, 6.6, 6.6], look: [0, 0.75, 0], fov: 28, zoom: 1.18 },
    shadow: { size: [5.1, 3.6], y: -0.02 },
    layout(p, tilt) {
      const e = ease(p);
      const gap = 0.14 + 0.56 * e;
      sheets.forEach((s, i) => {
        s.m.position.y = i * gap;
        k.accentEdge(s.edge, clamp01(p * 4 - i));
      });
      root.rotation.y = -0.18 + tilt.x * 0.22 + e * 0.1;
      root.rotation.x = tilt.y * 0.08;
    },
  };
}

function buildProjects(k: Kit): Built {
  const root = new Group();
  const geo = k.track(slab(2.4, 1.6, 0.04, 0.1));
  geo.rotateX(Math.PI / 2); // stand upright, face toward the camera
  const kinds = ["listing", "table", "calendar"] as const;
  const cards = kinds.map((kind) => {
    const pivot = new Group();
    const edge = k.edgeMat();
    const m = new Mesh(geo, [k.faceMat(k.face(960, 640, drawSite(kind))), edge]);
    m.position.y = 0.8; // pivot at the bottom edge, like cards held in a hand
    pivot.add(m);
    root.add(pivot);
    return { pivot, edge };
  });
  return {
    root,
    camera: { pos: [0.6, 1.9, 7.2], look: [0, 0.42, 0], fov: 28, zoom: 1.05 },
    frontLight: 0.7,
    shadow: { size: [5.5, 2.4], y: -0.4 },
    layout(p, tilt) {
      const e = ease(p);
      cards.forEach((c, i) => {
        const o = i - 1; // -1, 0, 1
        c.pivot.rotation.z = -o * 0.32 * e;
        c.pivot.position.x = o * 0.55 * e;
        c.pivot.position.z = -Math.abs(o) * 0.25 - i * 0.06;
        c.pivot.rotation.y = o * 0.18 * e;
        k.accentEdge(c.edge, i === 1 ? e : 0);
      });
      root.rotation.y = tilt.x * 0.25;
      root.rotation.x = -0.06 + tilt.y * 0.06;
    },
  };
}

function buildServices(k: Kit): Built {
  const root = new Group();
  // the website: a wide sheet lying flat
  const webEdge = k.edgeMat("tomato");
  const web = new Mesh(k.track(slab(2.6, 1.7, 0.05, 0.1)), [k.faceMat(k.face(960, 640, drawSite("hero"))), webEdge]);
  // the phone: a thicker slab, upright
  const phoneGeo = k.track(slab(0.78, 1.6, 0.09, 0.14));
  phoneGeo.rotateX(Math.PI / 2);
  const phoneEdge = k.edgeMat("cobalt");
  const phone = new Mesh(phoneGeo, [k.faceMat(k.face(400, 820, drawPhone)), phoneEdge]);
  // custom work and automation: building blocks in Pool, the top one Butter (care keeps it standing)
  const cube = k.track(new BoxGeometry(0.42, 0.42, 0.42));
  const plain = k.edgeMat("pool");
  const amber = k.edgeMat("butter");
  const blocks = [
    [0, 0, 0], [0.44, 0, 0], [0, 0, 0.44], [0, 0.44, 0],
  ].map(([x, y, z], i) => {
    const m = new Mesh(cube, i === 3 ? amber : plain);
    m.userData.base = new Vector3(x, y + 0.21, z);
    return m;
  });
  const blockGroup = new Group();
  blocks.forEach((b) => blockGroup.add(b));
  web.position.set(-0.55, 0, 0.25);
  phone.position.set(1.25, 0.8, -0.35);
  blockGroup.position.set(1.15, 0, 0.75);
  root.add(web, phone, blockGroup);
  return {
    root,
    camera: { pos: [3.8, 4.4, 6.8], look: [0.3, 0.45, 0], fov: 28, zoom: 1.12 },
    frontLight: 0.6,
    shadow: { size: [6, 4], y: -0.02 },
    layout(p, tilt) {
      const a = ease(seg(p, 0, 0.55)), b = ease(seg(p, 0.2, 0.75)), c = ease(seg(p, 0.4, 1));
      web.position.y = -0.6 * (1 - a);
      web.rotation.y = 0.25 * (1 - a);
      k.accentEdge(webEdge, a);
      phone.position.y = 0.8 - 0.9 * (1 - b);
      phone.rotation.y = -0.35 - 0.4 * (1 - b);
      k.accentEdge(phoneEdge, b);
      blocks.forEach((m, i) => {
        const t = ease(seg(c, i * 0.15, 0.55 + i * 0.15));
        const base = m.userData.base as Vector3;
        m.position.set(base.x, base.y + 1.2 * (1 - t), base.z);
        m.scale.setScalar(0.6 + 0.4 * t);
      });
      k.accentEdge(plain, c);
      k.accentEdge(amber, 1);
      root.rotation.y = -0.1 + tilt.x * 0.2;
      root.rotation.x = tilt.y * 0.06;
    },
  };
}

function buildContact(k: Kit): Built {
  const root = new Group();
  const W = 2.6, D = 1.7;
  const env = new Mesh(k.track(slab(W, D, 0.06, 0.08)), [k.faceMat(k.face(780, 510, drawEnvelope)), k.edgeMat()]);
  root.add(env);
  // the flap: a triangle hinged on the far edge
  const tri = new Shape();
  tri.moveTo(-W / 2, 0); tri.lineTo(W / 2, 0); tri.lineTo(0, -D * 0.55); tri.lineTo(-W / 2, 0);
  const flapGeo = k.track(new ShapeGeometry(tri));
  flapGeo.rotateX(-Math.PI / 2);
  const flapMat = k.edgeMat();
  flapMat.side = DoubleSide;
  const flap = new Mesh(flapGeo, flapMat);
  const hinge = new Group();
  hinge.position.set(0, 0.062, -D / 2);
  hinge.add(flap);
  root.add(hinge);
  // the letter
  const letterEdge = k.edgeMat();
  const letter = new Mesh(k.track(slab(W * 0.86, D * 0.92, 0.02, 0.05)), [k.faceMat(k.face(780, 520, drawLetter)), letterEdge]);
  root.add(letter);
  return {
    root,
    camera: { pos: [3.6, 5.6, 6.4], look: [0, 0.55, -0.3], fov: 28, zoom: 1.1 },
    frontLight: 0.5,
    shadow: { size: [4.6, 3.4], y: -0.02 },
    layout(p, tilt) {
      const open = ease(seg(p, 0, 0.45));
      const out = ease(seg(p, 0.35, 1));
      // closed: the flap lies over the envelope; open: it swings up and back on its hinge
      hinge.rotation.x = -Math.PI * open;
      // rises out of the envelope and tilts up toward the reader
      letter.position.set(0, 0.05 + out * 0.55, -out * 0.6);
      letter.rotation.x = out * 0.7;
      k.accentEdge(letterEdge, out);
      root.rotation.y = -0.2 + tilt.x * 0.2;
      root.rotation.x = tilt.y * 0.06;
    },
  };
}

/* ---------- estimate: the inquiry wizard ---------- */

export type EstimateKind = "web" | "eshop" | "app" | "system";
export interface EstimateData {
  kind: EstimateKind | null;
  /** chosen features, 0..9 */
  blocks: number;
  /** scope multiplier step, 0..3 */
  size: number;
  /** wizard step, 0..1 */
  step: number;
}

function buildEstimate(k: Kit): Built {
  const root = new Group();
  let kind: EstimateKind | null = null;
  const drawFor = (kd: EstimateKind | null) =>
    kd === "eshop" ? drawSite("listing") : kd === "system" ? drawSite("table") : kd === "app" ? drawPhone : kd === "web" ? drawSite("hero") : drawStep(0);
  const face = k.face(960, 640, drawFor(null));
  const sheetEdge = k.edgeMat();
  const sheet = new Mesh(k.track(slab(2.6, 1.7, 0.05, 0.1)), [k.faceMat(face), sheetEdge]);
  root.add(sheet);
  // a second, third and fourth sheet below for a bigger scope
  const under = [0, 1, 2].map(() => {
    const m = new Mesh(sheet.geometry, [k.faceMat(k.face(64, 64, (c, p, w, h) => page(c, p, w, h))), k.edgeMat()]);
    root.add(m);
    return m;
  });
  const cube = k.track(new BoxGeometry(0.34, 0.34, 0.34));
  const plain = k.edgeMat();
  const amber = k.edgeMat();
  const spots = [
    [-0.85, 0.45], [-0.42, 0.45], [0.01, 0.45], [0.44, 0.45], [0.87, 0.45],
    [-0.64, 0.45, 1], [-0.21, 0.45, 1], [0.22, 0.45, 1], [0.65, 0.45, 1],
  ];
  const blocks = spots.map(([x, z, layer], i) => {
    const m = new Mesh(cube, i % 4 === 3 ? amber : plain);
    m.userData = { x, z: z + (layer ? -0.02 : 0), y: layer ? 0.34 : 0, shown: 0, target: 0 };
    m.visible = false;
    root.add(m);
    return m;
  });
  let size = 0, sizeShown = 0;
  return {
    root,
    camera: { pos: [3.6, 5.2, 6.6], look: [0, 0.35, 0], fov: 28, zoom: 1.45 },
    frontLight: 0.5,
    shadow: { size: [5.2, 3.8], y: -0.02 },
    update(d) {
      const data = d as EstimateData;
      if (data.kind !== kind) {
        kind = data.kind;
        face.draw = drawFor(kind);
        face.paint(readPalette());
      }
      blocks.forEach((b, i) => (b.userData.target = i < data.blocks ? 1 : 0));
      size = data.size;
    },
    layout(p, tilt) {
      let moving = false;
      sizeShown += (size - sizeShown) * 0.14;
      if (Math.abs(size - sizeShown) > 0.002) moving = true;
      const lift = 0.16 * sizeShown;
      under.forEach((m, i) => {
        const t = clamp01(sizeShown - i);
        m.visible = t > 0.01;
        m.position.y = lift - (i + 1) * 0.16 * t;
        m.scale.setScalar(0.96 + 0.04 * t);
      });
      sheet.position.y = lift;
      k.accentEdge(sheetEdge, kind ? 1 : 0);
      blocks.forEach((b) => {
        const u = b.userData;
        u.shown += (u.target - u.shown) * 0.16;
        if (Math.abs(u.target - u.shown) > 0.002) moving = true;
        const t = ease(clamp01(u.shown));
        b.visible = u.shown > 0.01;
        b.position.set(u.x, lift + 0.05 + 0.17 + u.y + (1 - t) * 1.1, u.z);
        b.scale.setScalar(0.5 + 0.5 * t);
      });
      k.accentEdge(amber, 1);
      root.rotation.y = -0.22 + tilt.x * 0.2 + ease(p) * 0.12;
      root.rotation.x = tilt.y * 0.06;
      return moving;
    },
  };
}

/* ---------- booking: desk calendar + clock ---------- */

export interface BookingData {
  /** ISO instant of the picked slot, or the picked day at noon, or null */
  date: string | null;
  /** whether a time is chosen (the clock hands follow it) */
  hasTime: boolean;
  confirmed: boolean;
}

const MONTHS = ["leden", "únor", "březen", "duben", "květen", "červen", "červenec", "srpen", "září", "říjen", "listopad", "prosinec"];
const WEEKDAYS = ["neděle", "pondělí", "úterý", "středa", "čtvrtek", "pátek", "sobota"];

function pragueDate(iso: string) {
  const d = new Date(iso);
  const f = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Prague", year: "numeric", month: "numeric", day: "numeric", weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23" });
  const p = Object.fromEntries(f.formatToParts(d).map((x) => [x.type, x.value]));
  const wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday);
  return { day: +p.day, month: +p.month - 1, weekday: wd, h: +p.hour, m: +p.minute };
}

function drawCalendarSheet(iso: string | null, confirmed: boolean) {
  return (c: Ctx, p: Palette, w: number, h: number) => {
    page(c, p, w, h);
    // binding strip with rings
    rr(c, 0, 0, w, h * 0.2, 0, p.accent);
    for (let i = 0; i < 6; i++) rr(c, w * (0.14 + i * 0.145) - 9, h * 0.07, 18, h * 0.07, 9, p.paper);
    c.textAlign = "center";
    c.textBaseline = "alphabetic";
    if (!iso) {
      c.fillStyle = p.line;
      c.font = `600 280px ${FONT.display}`;
      c.fillText("?", w / 2, h * 0.78);
      return;
    }
    const d = pragueDate(iso);
    c.fillStyle = p.muted;
    c.font = `400 40px ${FONT.mono}`;
    c.fillText(WEEKDAYS[d.weekday].toUpperCase(), w / 2, h * 0.33);
    c.fillStyle = p.ink;
    c.font = `600 260px ${FONT.display}`;
    c.fillText(String(d.day), w / 2, h * 0.72);
    c.fillStyle = p.muted;
    c.font = `500 50px ${FONT.sans}`;
    c.fillText(MONTHS[d.month], w / 2, h * 0.88);
    if (confirmed) {
      c.strokeStyle = p.positive;
      c.lineWidth = 18;
      c.lineCap = "square";
      c.lineJoin = "miter";
      c.beginPath();
      c.moveTo(w * 0.73, h * 0.36); c.lineTo(w * 0.79, h * 0.42); c.lineTo(w * 0.9, h * 0.28);
      c.stroke();
    }
  };
}

function drawClockFace(c: Ctx, p: Palette, w: number) {
  c.fillStyle = p.paper;
  c.beginPath(); c.arc(w / 2, w / 2, w / 2, 0, Math.PI * 2); c.fill();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r1 = w * (i % 3 ? 0.4 : 0.36), r2 = w * 0.45;
    c.strokeStyle = i % 3 ? p.line : p.muted;
    c.lineWidth = i % 3 ? 5 : 9;
    c.lineCap = "butt";
    c.beginPath();
    c.moveTo(w / 2 + Math.sin(a) * r1, w / 2 - Math.cos(a) * r1);
    c.lineTo(w / 2 + Math.sin(a) * r2, w / 2 - Math.cos(a) * r2);
    c.stroke();
  }
}

function buildBooking(k: Kit): Built {
  const root = new Group();
  const W = 1.7, D = 1.9;
  // the pad: a stack of sheets lying on a slanted stand
  const pad = new Group();
  pad.position.set(-0.55, 0, 0);
  root.add(pad);
  const base = new Mesh(k.track(slab(W, D, 0.22, 0.08)), [k.faceMat(k.face(64, 64, (c, p, w, h) => page(c, p, w, h))), k.edgeMat()]);
  pad.add(base);
  let iso: string | null = null;
  let confirmed = false;
  const topFace = k.face(600, 670, drawCalendarSheet(null, false));
  const topEdge = k.edgeMat();
  const sheetGeo = k.track(slab(W, D, 0.012, 0.08));
  const top = new Mesh(sheetGeo, [k.faceMat(topFace), topEdge]);
  top.position.y = 0.222;
  pad.add(top);
  // the sheet being torn off: hinged at the far (binding) edge
  const flipFace = k.face(600, 670, drawCalendarSheet(null, false));
  const flipMat = k.faceMat(flipFace);
  flipMat.transparent = true;
  const flipEdge = k.edgeMat();
  flipEdge.transparent = true;
  const flip = new Mesh(sheetGeo, [flipMat, flipEdge]);
  flip.position.set(0, 0, D / 2);
  const hinge = new Group();
  hinge.position.set(0, 0.236, -D / 2);
  hinge.add(flip);
  hinge.visible = false;
  pad.add(hinge);
  let flipT = 1;

  // the clock: a short cylinder with a paper face and two hands
  const clock = new Group();
  clock.position.set(1.05, 0, 0.35);
  root.add(clock);
  const R = 0.62;
  const body = new Mesh(k.track(new CylinderGeometry(R, R, 0.16, 48)), k.edgeMat());
  body.position.y = 0.08;
  clock.add(body);
  const faceGeo = k.track(new CircleGeometry(R * 0.94, 48));
  faceGeo.rotateX(-Math.PI / 2);
  const dial = new Mesh(faceGeo, k.faceMat(k.face(256, 256, (c, p, w) => drawClockFace(c, p, w))));
  dial.position.y = 0.162;
  clock.add(dial);
  const handMat = k.material(new MeshStandardMaterial({ color: BRAND.charcoal, roughness: 0.6 }));
  const handGeo = (len: number, wd: number) => {
    const g = k.track(new BoxGeometry(wd, 0.02, len));
    g.translate(0, 0, -len / 2 + 0.05);
    return g;
  };
  const hourHand = new Mesh(handGeo(R * 0.5, 0.06), handMat);
  const minHand = new Mesh(handGeo(R * 0.78, 0.04), handMat);
  hourHand.position.y = 0.18;
  minHand.position.y = 0.2;
  const pinMat = k.edgeMat();
  const pin = new Mesh(k.track(new CylinderGeometry(0.05, 0.05, 0.06, 20)), pinMat);
  pin.position.y = 0.2;
  clock.add(hourHand, minHand, pin);
  // hands rest at 10:10 until a time is picked
  let handTarget = 10 * 60 + 10, handShown = handTarget;
  let hasTime = false;

  handMat.color.set(readPalette().ink);

  return {
    root,
    camera: { pos: [2.6, 5.4, 6.2], look: [0.2, 0.3, 0], fov: 28, zoom: 1.35 },
    frontLight: 0.55,
    shadow: { size: [5, 3.6], y: -0.02 },
    theme(p) {
      handMat.color.set(p.ink);
    },
    update(d) {
      const data = d as BookingData;
      const dayKey = (x: string | null) => (x ? new Date(x).toDateString() : "");
      if (dayKey(data.date) !== dayKey(iso)) {
        // tear the old sheet off, show the new date underneath
        flipFace.draw = drawCalendarSheet(iso, false);
        flipFace.paint(readPalette());
        flipT = 0;
        hinge.visible = true;
      }
      if (dayKey(data.date) !== dayKey(iso) || data.confirmed !== confirmed) {
        topFace.draw = drawCalendarSheet(data.date, data.confirmed);
        topFace.paint(readPalette());
      }
      iso = data.date;
      confirmed = data.confirmed;
      hasTime = data.hasTime;
      if (iso && hasTime) {
        const t = pragueDate(iso);
        let target = t.h * 60 + t.m;
        // turn forward or backward, whichever is shorter on a 12-hour dial
        while (target - handShown > 360) target -= 720;
        while (handShown - target > 360) target += 720;
        handTarget = target;
      }
    },
    layout(p, tilt) {
      let moving = false;
      if (flipT < 1) {
        flipT = Math.min(1, flipT + 0.035);
        moving = true;
        const e = ease(flipT);
        hinge.rotation.x = -Math.PI * 0.85 * e;
        hinge.position.y = 0.236 + e * 0.3;
        flipMat.opacity = flipEdge.opacity = 1 - seg(flipT, 0.55, 1);
        if (flipT >= 1) hinge.visible = false;
      }
      handShown += (handTarget - handShown) * 0.1;
      if (Math.abs(handTarget - handShown) > 0.05) moving = true;
      minHand.rotation.y = -((handShown % 60) / 60) * Math.PI * 2;
      hourHand.rotation.y = -((handShown / 60) % 12 / 12) * Math.PI * 2;
      k.accentEdge(topEdge, iso ? 1 : 0);
      k.accentEdge(pinMat, 1);
      const e = ease(p);
      pad.rotation.x = 0;
      pad.rotation.y = 0.12;
      clock.position.y = -0.4 * (1 - e);
      root.rotation.y = -0.15 + tilt.x * 0.2;
      root.rotation.x = tilt.y * 0.06;
      return moving;
    },
  };
}

const builders: Partial<Record<SceneVariant, (k: Kit) => Built>> = {
  process: buildProcess,
  projects: buildProjects,
  services: buildServices,
  contact: buildContact,
  estimate: buildEstimate,
  booking: buildBooking,
};

/** More scenes (the service and industry pages) register here, so this file stays the shared kit. */
export function registerScenes(more: Partial<Record<SceneVariant, (k: Kit) => Built>>) {
  Object.assign(builders, more);
}

/* ---------- mount ---------- */

export function mountScene(canvas: HTMLCanvasElement, opts: { variant: SceneVariant; still: boolean }): SceneHandle {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const scene = new Scene();
  // Warm light, as if through the blinds: a soft paper-toned sky and a slightly apricot key light.
  scene.add(new HemisphereLight(0xfffaf3, 0xcfcac1, 2.2));
  const sun = new DirectionalLight(0xffeedd, 1.6);
  sun.position.set(3, 8, 4);
  scene.add(sun);

  let palette = readPalette();
  const faces: Face[] = [];
  const materials: Material[] = [];
  const geometries: BufferGeometry[] = [];
  const textures: Texture[] = [];
  const edges: { m: MeshStandardMaterial; amount: number; to: Color | null }[] = [];
  const inks: MeshStandardMaterial[] = [];
  const accent = new Color(palette.accent);
  const base = new Color(palette.edge);

  const kit: Kit = {
    face(w, h, draw) {
      const f = new Face(w, h, draw, aniso);
      f.paint(palette);
      faces.push(f);
      textures.push(f.tex);
      return f;
    },
    faceMat(f) {
      const m = new MeshStandardMaterial({ map: f.tex, roughness: 0.92, metalness: 0 });
      materials.push(m);
      return m;
    },
    edgeMat(which) {
      const m = new MeshStandardMaterial({ color: base.clone(), roughness: 0.8 });
      materials.push(m);
      edges.push({ m, amount: 0, to: which ? new Color(BRAND[which]) : null });
      return m;
    },
    accentEdge(m, amount) {
      const e = edges.find((x) => x.m === m);
      if (e) e.amount = amount;
      m.color.copy(base).lerp(e?.to ?? accent, amount);
    },
    inkMat() {
      const m = new MeshStandardMaterial({ color: new Color(palette.ink), roughness: 0.7 });
      materials.push(m);
      inks.push(m);
      return m;
    },
    track(g) {
      geometries.push(g);
      return g;
    },
    material(m) {
      materials.push(m);
      return m;
    },
  };

  const build = builders[opts.variant] ?? buildServices;
  const built = build(kit);
  scene.add(built.root);

  let shadowFace: Face | null = null;
  if (built.shadow) {
    shadowFace = new Face(256, 256, (c, p, w) => drawShadow(c, p, w), 1);
    shadowFace.paint(palette);
    textures.push(shadowFace.tex);
    const mat = new MeshBasicMaterial({ map: shadowFace.tex, transparent: true, depthWrite: false });
    materials.push(mat);
    const g = new PlaneGeometry(...built.shadow.size);
    geometries.push(g);
    const shadow = new Mesh(g, mat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = built.shadow.y;
    scene.add(shadow);
  }

  if (built.frontLight) {
    const front = new DirectionalLight(0xfff6ec, built.frontLight);
    front.position.set(...built.camera.pos);
    scene.add(front);
  }

  const cam = built.camera;
  const camera = new PerspectiveCamera(cam.fov, 1, 0.1, 50);
  camera.position.set(...cam.pos);
  camera.lookAt(...cam.look);

  let progress = opts.still ? 1 : 0;
  let shown = progress;
  const pointer = { x: 0, y: 0 };
  const tilt = { x: 0, y: 0 };
  let raf = 0;
  let disposed = false;

  let busy = false;
  const draw = () => {
    busy = !!built.layout(shown, tilt);
    renderer.render(scene, camera);
  };

  function frame() {
    raf = 0;
    if (disposed) return;
    shown += (progress - shown) * 0.12;
    tilt.x += (pointer.x - tilt.x) * 0.08;
    tilt.y += (pointer.y - tilt.y) * 0.08;
    draw();
    if (busy || Math.abs(progress - shown) > 0.0005 || Math.abs(pointer.x - tilt.x) > 0.0005 || Math.abs(pointer.y - tilt.y) > 0.0005)
      raf = requestAnimationFrame(frame);
  }
  const kick = () => {
    if (!raf && !disposed) raf = requestAnimationFrame(frame);
  };

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.zoom = cam.zoom * Math.min(1, w / h / 1.35);
    camera.updateProjectionMatrix();
    if (opts.still) draw();
    else kick();
  }

  function refreshTheme() {
    palette = readPalette();
    accent.set(palette.accent);
    base.set(palette.edge);
    faces.forEach((f) => f.paint(palette));
    shadowFace?.paint(palette);
    edges.forEach((e) => e.m.color.copy(base).lerp(e.to ?? accent, e.amount));
    built.theme?.(palette);
    inks.forEach((m) => m.color.set(palette.ink));
    draw();
  }

  document.fonts?.ready.then(() => !disposed && refreshTheme());
  resize();

  return {
    setProgress(p) {
      if (opts.still) return;
      progress = clamp01(p);
      kick();
    },
    setData(data) {
      built.update?.(data);
      if (opts.still) {
        // no easing with reduced motion: jump straight to the end state
        for (let i = 0; i < 200 && built.layout(shown, tilt); i++);
        draw();
      } else kick();
    },
    setPointer(x, y) {
      if (opts.still) return;
      pointer.x = x;
      pointer.y = y;
      kick();
    },
    refreshTheme,
    resize,
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      textures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
      geometries.forEach((g) => g.dispose());
      scene.traverse((o: Object3D) => (o as Mesh).isMesh && (o as Mesh).dispose?.());
      renderer.dispose();
    },
  };
}
