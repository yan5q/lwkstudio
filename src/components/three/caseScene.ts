/**
 * The 3D scene at the top of a case study: the project's real screenshot lies on a paper
 * sheet over the layers it was built from (sketch, design, code). As the reader scrolls,
 * the stack comes apart like an exploded drawing, and the finished page lifts toward them.
 * Projects with an app or documents get a phone or a fan of pages beside it.
 *
 * Brand: square slabs, hairline drawing, edges that warm up to the project's accent, a light
 * tinted like the Blinds, colours read from the CSS tokens (light + dark). Same render-on-demand
 * loop as the other scenes: frames are drawn only while something is easing.
 */
import {
  CanvasTexture,
  Color,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  Shape,
  SRGBColorSpace,
  WebGLRenderer,
  type BufferGeometry,
  type Material,
  type Texture,
} from "three";
import type { Accent } from "@/data/site";
import { alpha, FONT_MONO, paintBlinds, readBrand, type Brand3D } from "@/components/projects/brand3d";

export type CaseExtra = "phone" | "sheets" | undefined;

export interface CaseSceneHandle {
  setProgress(p: number): void;
  setPointer(x: number, y: number): void;
  refreshTheme(): void;
  resize(): void;
  dispose(): void;
}

interface Palette {
  brand: Brand3D;
  paper: string;
  ink: string;
  muted: string;
  faint: string;
  line: string;
  accent: string;
  edge: string;
  shadow: string;
}

function readPalette(accent: Accent): Palette {
  const b = readBrand();
  return {
    brand: b,
    paper: b.surface,
    ink: b.fg,
    muted: b.muted,
    faint: b.secondary,
    line: b.line,
    accent: b[accent],
    edge: b.dark ? b.secondary : b.line,
    shadow: alpha(b.charcoal, b.dark ? 0.55 : 0.18),
  };
}

type Ctx = CanvasRenderingContext2D;
type Draw = (c: Ctx, p: Palette, w: number, h: number) => void;

/** Square block (the radius argument is kept for the phone, the one round object). */
const rr = (c: Ctx, x: number, y: number, w: number, h: number, _r: number, fill: string) => {
  c.fillStyle = fill;
  c.fillRect(x, y, w, h);
};
const round = (c: Ctx, x: number, y: number, w: number, h: number, r: number, fill: string) => {
  c.fillStyle = fill;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
};

class Face {
  canvas = document.createElement("canvas");
  ctx: Ctx;
  tex: CanvasTexture;
  draw: Draw;
  constructor(w: number, h: number, draw: Draw, aniso: number) {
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

/* ---------- faces ---------- */

const label = (c: Ctx, p: Palette, n: string) => {
  c.fillStyle = p.muted;
  c.font = `400 34px ${FONT_MONO}`;
  c.fillText(n, 56, 84);
};

/** The layers under the finished page: 01 sketch, 02 design, 03 code. */
function drawLayer(step: 0 | 1 | 2): Draw {
  return (c, p, W, H) => {
    c.fillStyle = p.paper;
    c.fillRect(0, 0, W, H);
    label(c, p, `0${step + 1}`);
    const pad = 56, top = 130, iw = W - pad * 2;
    if (step === 0) {
      c.strokeStyle = p.muted;
      c.lineWidth = 4;
      c.setLineDash([16, 12]);
      const box = (x: number, y: number, w: number, h: number) => c.strokeRect(x, y, w, h);
      box(pad, top, iw * 0.58, 90);
      box(pad, top + 120, iw * 0.4, 40);
      box(pad + iw * 0.66, top, iw * 0.34, 300);
      for (let i = 0; i < 3; i++) box(pad + i * (iw / 3) + (i ? 10 : 0), top + 350, iw / 3 - 20, 190);
      c.setLineDash([]);
    } else if (step === 1) {
      rr(c, pad, top, iw * 0.55, 44, 8, p.ink);
      rr(c, pad, top + 62, iw * 0.42, 44, 8, p.ink);
      rr(c, pad, top + 140, iw * 0.5, 22, 6, p.faint);
      rr(c, pad, top + 176, iw * 0.44, 22, 6, p.faint);
      rr(c, pad, top + 236, 180, 56, 12, p.accent);
      c.fillStyle = p.faint;
      c.fillRect(pad + iw * 0.66, top, iw * 0.34, 300);
      paintBlinds(c, pad + iw * 0.66, top, iw * 0.34, 300, p.brand, { bands: 6, fade: "none", strength: 0.9 });
      for (let i = 0; i < 3; i++) rr(c, pad + i * (iw / 3) + (i ? 10 : 0), top + 350, iw / 3 - 20, 190, 18, p.faint);
    } else {
      const rows = [[0, .34, 0], [1, .52, 1], [2, .4, 0], [2, .62, 0], [1, .3, 1], [2, .48, 0], [3, .36, 0], [3, .55, 1], [2, .28, 0], [1, .22, 0], [0, .18, 0], [0, .3, 0], [1, .44, 1]];
      rows.forEach(([ind, len, a], i) => rr(c, pad + ind * 56, top + i * 48, iw * len, 22, 11, a ? p.accent : p.line));
    }
  };
}

/** Until the screenshot arrives (or if there is none): a plain finished page. */
const drawPlaceholder: Draw = (c, p, w, h) => {
  c.fillStyle = p.paper;
  c.fillRect(0, 0, w, h);
  const pad = w * 0.055, iw = w - pad * 2, top = pad + h * 0.1;
  rr(c, pad, pad, iw * 0.18, h * 0.035, 6, p.ink);
  rr(c, pad, top, iw * 0.55, h * 0.06, 8, p.ink);
  rr(c, pad, top + h * 0.085, iw * 0.42, h * 0.06, 8, p.ink);
  rr(c, pad, top + h * 0.19, iw * 0.5, h * 0.025, 6, p.line);
  rr(c, pad, top + h * 0.3, iw * 0.17, h * 0.07, 10, p.accent);
  rr(c, pad + iw * 0.64, top, iw * 0.36, h * 0.4, 16, p.faint);
  paintBlinds(c, pad + iw * 0.64, top, iw * 0.36, h * 0.4, p.brand, { bands: 6, fade: "none", strength: 0.9 });
  for (let i = 0; i < 3; i++) rr(c, pad + i * (iw / 3) + (i ? 8 : 0), top + h * 0.48, iw / 3 - 16, h * 0.25, 16, p.faint);
};

/** The screenshot, cropped to cover the sheet from the top (where a page's hero is). */
function drawShot(img: HTMLImageElement | null): Draw {
  return (c, p, w, h) => {
    if (!img) return drawPlaceholder(c, p, w, h);
    c.fillStyle = p.paper;
    c.fillRect(0, 0, w, h);
    const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const dw = img.naturalWidth * s, dh = img.naturalHeight * s;
    c.drawImage(img, (w - dw) / 2, 0, dw, dh);
  };
}

/** A phone showing a month of shifts: a calendar with a few taken days. */
const drawPhone: Draw = (c, p, w, h) => {
  c.fillStyle = p.ink;
  c.fillRect(0, 0, w, h);
  const s = w * 0.06;
  round(c, s, s, w - 2 * s, h - 2 * s, w * 0.09, p.paper);
  const pad = w * 0.14, iw = w - pad * 2;
  rr(c, w / 2 - w * 0.12, s + h * 0.015, w * 0.24, h * 0.018, 20, p.ink);
  rr(c, pad, h * 0.1, iw * 0.55, h * 0.035, 8, p.ink);
  const cw = iw / 5, ch = h * 0.07;
  for (let r = 0; r < 6; r++)
    for (let i = 0; i < 5; i++) {
      const on = (r * 5 + i) % 4 === 1;
      rr(c, pad + i * cw + 3, h * 0.18 + r * (ch + 8), cw - 6, ch, 8, on ? p.accent : p.faint);
    }
  rr(c, pad, h * 0.74, iw, h * 0.06, 12, p.faint);
  rr(c, pad, h * 0.84, iw, h * 0.06, 14, p.ink);
};

/** An A4 document: a header, a table of lines and a total. */
const drawDoc: Draw = (c, p, w, h) => {
  c.fillStyle = p.paper;
  c.fillRect(0, 0, w, h);
  const pad = w * 0.1, iw = w - pad * 2;
  rr(c, pad, h * 0.07, iw * 0.4, h * 0.035, 6, p.ink);
  rr(c, pad + iw * 0.7, h * 0.07, iw * 0.3, h * 0.025, 6, p.line);
  for (let i = 0; i < 3; i++) rr(c, pad, h * 0.14 + i * h * 0.03, iw * (0.5 - i * 0.08), h * 0.016, 4, p.line);
  for (let i = 0; i < 8; i++) {
    const y = h * 0.3 + i * h * 0.055;
    rr(c, pad, y, iw, h * 0.04, 4, i % 2 ? p.paper : p.faint);
    rr(c, pad + iw * 0.03, y + h * 0.012, iw * 0.4, h * 0.016, 4, p.muted);
    rr(c, pad + iw * 0.75, y + h * 0.012, iw * 0.2, h * 0.016, 4, p.line);
  }
  rr(c, pad + iw * 0.55, h * 0.78, iw * 0.45, h * 0.05, 8, p.accent);
};

function drawShadow(c: Ctx, p: Palette, w: number) {
  const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  g.addColorStop(0, p.shadow);
  g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, w, w);
}

/* ---------- geometry ---------- */

function slab(w: number, d: number, t: number, r: number) {
  const s = new Shape();
  const x = -w / 2, y = -d / 2;
  if (r <= 0) {
    s.moveTo(x, y);
    s.lineTo(x + w, y);
    s.lineTo(x + w, y + d);
    s.lineTo(x, y + d);
    s.lineTo(x, y);
  } else {
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + d - r);
  s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  s.lineTo(x + r, y + d);
  s.quadraticCurveTo(x, y + d, x, y + d - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  }
  const geo = new ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 6 });
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getY(i) + d / 2) / d);
  uv.needsUpdate = true;
  geo.rotateX(-Math.PI / 2); // lies flat, face up
  return geo;
}

const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

/* ---------- mount ---------- */

export function mountCaseScene(
  canvas: HTMLCanvasElement,
  opts: { image: string | null; extra: CaseExtra; still: boolean; accent?: Accent },
): CaseSceneHandle {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const accentName: Accent = opts.accent ?? "tomato";
  let palette = readPalette(accentName);
  const white = new Color(1, 1, 1);
  // warm light, like sun through the blinds: white tinted a little towards Apricot
  const warm = () => white.clone().lerp(new Color(palette.brand.apricot), 0.16);
  const ground = () => new Color(palette.brand.paper).lerp(new Color(palette.brand.apricot), 0.2);

  const scene = new Scene();
  const hemi = new HemisphereLight(white, ground(), 2.2);
  scene.add(hemi);
  const sun = new DirectionalLight(warm(), 1.45);
  sun.position.set(3, 8, 4);
  scene.add(sun);

  const faces: Face[] = [];
  const materials: Material[] = [];
  const geometries: BufferGeometry[] = [];
  const textures: Texture[] = [];
  const edges: { m: MeshStandardMaterial; amount: number }[] = [];
  const accent = new Color(palette.accent);
  const base = new Color(palette.edge);

  const face = (w: number, h: number, draw: Draw) => {
    const f = new Face(w, h, draw, aniso);
    f.paint(palette);
    faces.push(f);
    textures.push(f.tex);
    return f;
  };
  const faceMat = (f: Face, rough = 0.92) => {
    const m = new MeshStandardMaterial({ map: f.tex, roughness: rough, metalness: 0 });
    materials.push(m);
    return m;
  };
  const edgeMat = () => {
    const m = new MeshStandardMaterial({ color: base.clone(), roughness: 0.8 });
    materials.push(m);
    edges.push({ m, amount: 0 });
    return m;
  };
  const accentEdge = (m: MeshStandardMaterial, amount: number) => {
    const e = edges.find((x) => x.m === m);
    if (e) e.amount = amount;
    m.color.copy(base).lerp(accent, amount);
  };
  const track = <T extends BufferGeometry>(g: T) => {
    geometries.push(g);
    return g;
  };

  const root = new Group();
  scene.add(root);

  // The stack: three layers and the finished page on top.
  const W = 3.2, D = 2.0;
  const geo = track(slab(W, D, 0.045, 0));
  const layers = ([0, 1, 2] as const).map((i) => {
    const edge = edgeMat();
    const m = new Mesh(geo, [faceMat(face(1024, 640, drawLayer(i))), edge]);
    root.add(m);
    return { m, edge };
  });
  const shotFace = face(1280, 800, drawShot(null));
  // a touch glossier than paper, like a screen
  const shotEdge = edgeMat();
  const shot = new Mesh(track(slab(W, D, 0.06, 0)), [faceMat(shotFace, 0.7), shotEdge]);
  const shotPivot = new Group(); // hinged at the near edge so the page lifts toward the reader
  shotPivot.position.z = D / 2;
  shot.position.z = -D / 2;
  shotPivot.add(shot);
  root.add(shotPivot);

  // Load the real screenshot.
  if (opts.image) {
    const img = new Image();
    img.decoding = "async";
    // cross-origin screenshots need CORS, or the canvas is tainted and WebGL refuses it;
    // without CORS the load fails and the drawn placeholder page stays
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (disposed) return;
      shotFace.draw = drawShot(img);
      shotFace.paint(palette);
      kick();
      if (opts.still) draw();
    };
    img.src = opts.image;
  }

  // Extras beside the stack
  let extraLayout: ((p: number) => void) | null = null;
  if (opts.extra === "phone") {
    const pg = track(slab(0.8, 1.64, 0.09, 0.14));
    pg.rotateX(Math.PI / 2); // upright, facing the camera
    const edge = edgeMat();
    const phone = new Mesh(pg, [faceMat(face(400, 820, drawPhone)), edge]);
    root.add(phone);
    extraLayout = (p) => {
      const t = ease(seg(p, 0.25, 0.9));
      phone.position.set(2.05, 0.82 - 0.9 * (1 - t), 0.35); // rises into place
      phone.rotation.y = -0.55 - 0.5 * (1 - t);
      accentEdge(edge, t);
    };
  } else if (opts.extra === "sheets") {
    const dg = track(slab(0.95, 1.34, 0.02, 0));
    const docs = [0, 1, 2].map(() => {
      const edge = edgeMat();
      const m = new Mesh(dg, [faceMat(face(420, 594, drawDoc)), edge]);
      root.add(m);
      return { m, edge };
    });
    extraLayout = (p) => {
      const t = ease(seg(p, 0.2, 0.95));
      docs.forEach((d, i) => {
        d.m.position.set(2.15 + i * 0.12 * t, 0.02 + i * (0.05 + 0.2 * t), 0.35 - i * 0.18 * t);
        d.m.rotation.y = -0.2 - i * 0.22 * t;
        accentEdge(d.edge, i === 2 ? t : 0);
      });
    };
  }

  // Contact shadow
  const shadowFace = new Face(256, 256, (c, p, w) => drawShadow(c, p, w), 1);
  shadowFace.paint(palette);
  textures.push(shadowFace.tex);
  const shadowMat = new MeshBasicMaterial({ map: shadowFace.tex, transparent: true, depthWrite: false });
  materials.push(shadowMat);
  const shadowGeo = track(new PlaneGeometry(opts.extra ? 6.6 : 5.2, 3.8));
  const shadow = new Mesh(shadowGeo, shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(opts.extra ? 0.5 : 0, -0.02, 0);
  scene.add(shadow);

  const camPos: [number, number, number] = [3.4, 5.2, 7.6];
  const look: [number, number, number] = [opts.extra ? 0.55 : 0, 0.55, 0];
  const front = new DirectionalLight(white, 0.55);
  front.position.set(...camPos);
  scene.add(front);
  const camera = new PerspectiveCamera(28, 1, 0.1, 50);
  camera.position.set(...camPos);
  camera.lookAt(...look);
  const baseZoom = opts.extra ? 1.0 : 1.12;

  const layout = (p: number, tilt: { x: number; y: number }) => {
    const e = ease(p);
    const gap = 0.07 + 0.36 * e;
    layers.forEach((l, i) => {
      l.m.position.y = i * gap;
      accentEdge(l.edge, clamp01(p * 4 - i) * 0.35);
    });
    shotPivot.position.y = 3 * gap + 0.12 * e;
    // the finished page lifts toward the reader so the screenshot reads
    shotPivot.rotation.x = 0.62 * ease(seg(p, 0.15, 1));
    accentEdge(shotEdge, ease(seg(p, 0.3, 1)));
    extraLayout?.(p);
    root.rotation.y = -0.16 + tilt.x * 0.2 + e * 0.06;
    root.rotation.x = tilt.y * 0.06;
  };

  let progress = opts.still ? 1 : 0;
  let shown = progress;
  const pointer = { x: 0, y: 0 };
  const tilt = { x: 0, y: 0 };
  let raf = 0;
  let disposed = false;

  function draw() {
    layout(shown, tilt);
    renderer.render(scene, camera);
  }
  function frame() {
    raf = 0;
    if (disposed) return;
    shown += (progress - shown) * 0.12;
    tilt.x += (pointer.x - tilt.x) * 0.08;
    tilt.y += (pointer.y - tilt.y) * 0.08;
    draw();
    if (Math.abs(progress - shown) > 0.0005 || Math.abs(pointer.x - tilt.x) > 0.0005 || Math.abs(pointer.y - tilt.y) > 0.0005)
      raf = requestAnimationFrame(frame);
  }
  function kick() {
    if (!raf && !disposed) raf = requestAnimationFrame(frame);
  }

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.zoom = baseZoom * Math.min(1, w / h / 1.5);
    camera.updateProjectionMatrix();
    if (opts.still) draw();
    else kick();
  }

  function refreshTheme() {
    palette = readPalette(accentName);
    hemi.groundColor.copy(ground());
    sun.color.copy(warm());
    accent.set(palette.accent);
    base.set(palette.edge);
    faces.forEach((f) => f.paint(palette));
    shadowFace.paint(palette);
    edges.forEach((e) => e.m.color.copy(base).lerp(accent, e.amount));
    draw();
  }

  document.fonts?.ready.then(() => !disposed && refreshTheme());
  resize();
  if (!opts.still) kick();

  return {
    setProgress(p) {
      if (opts.still) return;
      progress = clamp01(p);
      kick();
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
      renderer.dispose();
    },
  };
}
