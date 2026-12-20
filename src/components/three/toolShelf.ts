/**
 * One small 3D object per tool card, all drawn by a single WebGL canvas laid over a row
 * of ordinary links. Each card has a slot element; every frame the renderer measures the
 * slots and draws each object into its slot's rectangle (scissor + viewport), so a whole
 * shelf costs one context however many cards it has, and the links stay plain HTML.
 *
 *   poptavka   an order sheet; hover lifts its building blocks apart, the top one amber
 *   rezervace  a desk calendar; hover flips the day over and turns the clock hand
 *   audit      a web page under a magnifier; hover slides the lens over the page
 *   kalkulacka a stack of coins; hover lets the top two slip off the pile
 *   ukazky     three finished sites standing in a row; hover fans them out
 *   klient     a project folder; hover opens the lid and the contents rise
 *   pece       a web page with a shield; hover stands the shield up, edge amber
 *
 * Same Lowkey paper language as the other scenes: thin square sheets, hairline edges, one
 * accent from the theme (Tomato). Canvas text: Unbounded for big numbers, Martian Mono for
 * labels and prices.
 * Render on demand: frames are drawn only while something eases, scrolls or resizes.
 */
import {
  BoxGeometry,
  BufferGeometry,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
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
  Texture,
  TorusGeometry,
  WebGLRenderer,
} from "three";
import { type Ctx, type Palette, Face, clamp01, drawSite, ease, page, readPalette, rr, slab, FONT } from "./scenes";
import type { ToolId } from "@/data/tools";

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

interface ShelfKit {
  face(w: number, h: number, draw: (c: Ctx, p: Palette, w: number, h: number) => void): Face;
  faceMat(f: Face): MeshStandardMaterial;
  edgeMat(): MeshStandardMaterial;
  /** 0 = paper edge, 1 = amber */
  accentEdge(m: MeshStandardMaterial, amount: number): void;
  inkMat(): MeshStandardMaterial;
  track<T extends BufferGeometry>(g: T): T;
  material<T extends Material>(m: T): T;
  palette(): Palette;
}

interface Tool {
  root: Group;
  camera: { pos: [number, number, number]; look: [number, number, number]; fov: number };
  /** h: hover 0..1 (eased), r: reveal 0..1 */
  layout(h: number): void;
  theme?(p: Palette): void;
  shadow: [number, number];
}

function upright(k: ShelfKit, w: number, h: number, t: number, r: number) {
  const g = slab(w, h, t, r);
  g.rotateX(Math.PI / 2);
  g.translate(0, h / 2, 0);
  return k.track(g);
}

/* ---------- faces ---------- */

function drawForm(c: Ctx, p: Palette, w: number, h: number) {
  page(c, p, w, h);
  const pad = w * 0.1, iw = w - pad * 2;
  rr(c, pad, h * 0.08, iw * 0.55, h * 0.05, 8, p.ink);
  for (let i = 0; i < 4; i++) {
    const y = h * 0.2 + i * h * 0.15;
    rr(c, pad, y, iw * 0.3, h * 0.025, 5, p.muted);
    c.strokeStyle = p.line;
    c.lineWidth = 4;
    c.beginPath();
    c.rect(pad, y + h * 0.04, iw, h * 0.065);
    c.stroke();
    if (i === 1) rr(c, pad + 10, y + h * 0.055, iw * 0.4, h * 0.035, 6, p.faint);
  }
  rr(c, pad, h * 0.82, iw * 0.42, h * 0.08, 12, p.accent);
}

function drawCoin(c: Ctx, p: Palette, w: number) {
  c.fillStyle = p.paper;
  c.fillRect(0, 0, w, w);
  c.strokeStyle = p.line;
  c.lineWidth = w * 0.03;
  c.beginPath();
  c.arc(w / 2, w / 2, w * 0.38, 0, Math.PI * 2);
  c.stroke();
  c.fillStyle = p.ink;
  c.font = `500 ${Math.round(w * 0.24)}px ${FONT.mono}`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText("Kč", w / 2, w / 2 + w * 0.02);
}

function drawCalendar(day: string, sub: string, accent: boolean) {
  return (c: Ctx, p: Palette, w: number, h: number) => {
    page(c, p, w, h);
    rr(c, 0, 0, w, h * 0.22, 0, accent ? p.accent : p.ink);
    c.fillStyle = accent ? p.ink : p.paper;
    c.font = `500 ${Math.round(h * 0.085)}px ${FONT.mono}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(sub, w / 2, h * 0.115);
    c.fillStyle = p.ink;
    c.font = `600 ${Math.round(h * 0.38)}px ${FONT.display}`;
    c.fillText(day, w / 2, h * 0.6);
  };
}

function drawClock(c: Ctx, p: Palette, w: number) {
  c.fillStyle = p.paper;
  c.fillRect(0, 0, w, w);
  c.fillStyle = p.muted;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r = w * 0.38, s = i % 3 === 0 ? w * 0.035 : w * 0.02;
    c.beginPath();
    c.arc(w / 2 + Math.cos(a) * r, w / 2 + Math.sin(a) * r, s, 0, Math.PI * 2);
    c.fill();
  }
}

function drawFolder(c: Ctx, p: Palette, w: number, h: number) {
  page(c, p, w, h);
  c.fillStyle = p.faint;
  c.fillRect(0, 0, w, h);
}

function drawFolderLid(c: Ctx, p: Palette, w: number, h: number) {
  page(c, p, w, h);
  const pad = w * 0.09;
  rr(c, pad, h * 0.14, w * 0.3, h * 0.07, 8, p.accent);
  rr(c, pad, h * 0.3, w * 0.5, h * 0.06, 8, p.ink);
  rr(c, pad, h * 0.42, w * 0.34, h * 0.04, 6, p.line);
  // milestones
  for (let i = 0; i < 4; i++) {
    const x = pad + i * (w - pad * 2) / 3.4;
    c.fillStyle = i < 2 ? p.positive : p.line;
    c.beginPath();
    c.arc(x + 10, h * 0.72, 12, 0, Math.PI * 2);
    c.fill();
    if (i < 3) rr(c, x + 26, h * 0.72 - 2, (w - pad * 2) / 3.4 - 32, 4, 2, i < 1 ? p.positive : p.line);
  }
}

function drawShieldFace(c: Ctx, p: Palette, w: number, h: number) {
  page(c, p, w, h);
  c.strokeStyle = p.positive;
  c.lineWidth = w * 0.07;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.beginPath();
  c.moveTo(w * 0.3, h * 0.5);
  c.lineTo(w * 0.45, h * 0.64);
  c.lineTo(w * 0.72, h * 0.36);
  c.stroke();
}

function drawShadow(c: Ctx, p: Palette, w: number) {
  const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  g.addColorStop(0, p.shadow);
  g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, w, w);
}

/* ---------- objects ---------- */

const CAM: Tool["camera"] = { pos: [2.3, 3.1, 3.6], look: [0, 0.12, 0], fov: 25 };

function buildPoptavka(k: ShelfKit): Tool {
  const root = new Group();
  const sheet = new Mesh(k.track(slab(1.15, 1.45, 0.03, 0.06)), [k.faceMat(k.face(460, 580, drawForm)), k.edgeMat()]);
  sheet.position.set(-0.3, 0, 0);
  sheet.rotation.y = 0.18;
  root.add(sheet);

  const geo = k.track(new BoxGeometry(0.5, 0.11, 0.34));
  const ink = k.inkMat();
  const blocks = [0, 1, 2].map((i) => {
    const m = i === 1 ? ink : k.edgeMat();
    const b = new Mesh(geo, m);
    root.add(b);
    return { b, m };
  });

  return {
    root,
    camera: CAM,
    shadow: [3, 2.4],
    layout(h) {
      blocks.forEach(({ b, m }, i) => {
        b.position.set(0.62, 0.06 + i * lerp(0.115, 0.26, h) + h * 0.08, 0.2);
        b.rotation.y = 0.18 + (i - 1) * 0.22 * h;
        if (i === 2) k.accentEdge(m, h);
      });
    },
  };
}

function buildRezervace(k: ShelfKit): Tool {
  const root = new Group();
  const W = 0.95, H = 0.82;
  const cal = new Group();
  cal.position.set(-0.25, 0, 0);
  cal.rotation.set(-0.22, 0.12, 0);
  root.add(cal);
  const back = new Mesh(upright(k, W, H, 0.06, 0.06), [k.faceMat(k.face(400, 345, drawCalendar("16", "úterý", true))), k.edgeMat()]);
  cal.add(back);
  // the front sheet hangs from the top edge and flips over it
  const hinge = new Group();
  hinge.position.set(0, H, 0.07);
  cal.add(hinge);
  const g = upright(k, W, H, 0.012, 0.06).clone();
  g.translate(0, -H, 0);
  k.track(g);
  const sheet = new Mesh(g, [k.faceMat(k.face(400, 345, drawCalendar("15", "pondělí", false))), k.edgeMat()]);
  hinge.add(sheet);

  // a small clock lying beside it
  const clock = new Group();
  clock.position.set(0.72, 0, 0.35);
  root.add(clock);
  const disc = k.track(new CylinderGeometry(0.3, 0.3, 0.06, 48));
  const clockFace = k.faceMat(k.face(256, 256, (c, p, w) => drawClock(c, p, w)));
  const edge = k.edgeMat();
  const body = new Mesh(disc, [edge, clockFace, edge]);
  body.position.y = 0.03;
  clock.add(body);
  const ink = k.inkMat();
  const hand = (len: number) => {
    const geo = k.track(new BoxGeometry(0.025, 0.012, len));
    geo.translate(0, 0, -len / 2);
    const m = new Mesh(geo, ink);
    m.position.y = 0.07;
    clock.add(m);
    return m;
  };
  const hour = hand(0.14);
  const minute = hand(0.22);

  return {
    root,
    camera: { ...CAM, look: [0.1, 0.3, 0] },
    shadow: [3, 2.2],
    layout(h) {
      hinge.rotation.x = -h * Math.PI * 0.92;
      minute.rotation.y = -h * Math.PI * 1.5;
      hour.rotation.y = 0.9 - h * 0.25;
      k.accentEdge(edge, h);
    },
  };
}

function buildAudit(k: ShelfKit): Tool {
  const root = new Group();
  const sheet = new Mesh(k.track(slab(1.7, 1.1, 0.03, 0.07)), [k.faceMat(k.face(680, 440, drawSite("hero"))), k.edgeMat()]);
  sheet.rotation.y = 0.12;
  root.add(sheet);

  const lens = new Group();
  root.add(lens);
  const ringMat = k.material(new MeshStandardMaterial({ roughness: 0.6 }));
  const ring = new Mesh(k.track(new TorusGeometry(0.3, 0.04, 14, 56)), ringMat);
  ring.rotation.x = -Math.PI / 2;
  lens.add(ring);
  const glass = new Mesh(
    k.track(new CircleGeometry(0.29, 48)),
    k.material(new MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, roughness: 0.1 })),
  );
  glass.rotation.x = -Math.PI / 2;
  lens.add(glass);
  const handleGeo = k.track(new CylinderGeometry(0.04, 0.045, 0.5, 16));
  handleGeo.rotateZ(Math.PI / 2);
  handleGeo.translate(0.55, 0, 0);
  const handle = new Mesh(handleGeo, k.inkMat());
  handle.rotation.y = -0.6;
  lens.add(handle);

  const ink = new Color(), amber = new Color();
  const theme = (p: Palette) => {
    ink.set(p.ink);
    amber.set(p.accent);
  };
  theme(k.palette());
  let hNow = 0;

  return {
    root,
    camera: CAM,
    shadow: [3, 2.2],
    theme,
    layout(h) {
      hNow = h;
      lens.position.set(lerp(0.55, -0.2, h), lerp(0.42, 0.22, h), lerp(0.3, -0.05, h));
      lens.rotation.set(lerp(-0.25, -0.05, h), 0, lerp(0.2, 0.05, h));
      ringMat.color.copy(ink).lerp(amber, hNow);
    },
  };
}

function buildKalkulacka(k: ShelfKit): Tool {
  const root = new Group();
  const geo = k.track(new CylinderGeometry(0.3, 0.3, 0.07, 48));
  const face = k.face(256, 256, (c, p, w) => drawCoin(c, p, w));
  const top = k.faceMat(face);
  const coin = (amberEdge: boolean) => {
    const e = k.edgeMat();
    if (amberEdge) k.accentEdge(e, 0.55);
    const m = new Mesh(geo, [e, top, e]);
    root.add(m);
    return { m, e };
  };
  const tall = Array.from({ length: 7 }, () => coin(false));
  const short = Array.from({ length: 3 }, () => coin(false));
  short.forEach(({ m }, i) => m.position.set(0.55, 0.035 + i * 0.075, 0.25));
  const n = tall.length;

  return {
    root,
    camera: { ...CAM, look: [0.15, 0.2, 0.1] },
    shadow: [3, 2.4],
    layout(h) {
      tall.forEach(({ m, e }, i) => {
        const base = { x: -0.25, y: 0.035 + i * 0.075, z: -0.05 };
        const slip = i >= n - 2 ? h : 0;
        if (!slip) {
          m.position.set(base.x, base.y, base.z);
          m.rotation.set(0, 0, 0);
          return;
        }
        const j = i - (n - 2); // 0 or 1
        const to = j === 0 ? { x: 0.1, z: 0.55 } : { x: 0.85, z: 0.45 };
        m.position.set(lerp(base.x, to.x, slip), lerp(base.y, 0.035, slip) + Math.sin(slip * Math.PI) * 0.25, lerp(base.z, to.z, slip));
        m.rotation.set(Math.sin(slip * Math.PI) * 0.6, 0, -Math.sin(slip * Math.PI) * 0.5 * (j ? 1 : -1));
        k.accentEdge(e, slip);
      });
    },
  };
}

function buildUkazky(k: ShelfKit): Tool {
  const root = new Group();
  const kinds = ["listing", "hero", "calendar"] as const;
  const geo = upright(k, 1.0, 0.66, 0.025, 0.05);
  const sites = kinds.map((kind, i) => {
    const edge = k.edgeMat();
    const m = new Mesh(geo, [k.faceMat(k.face(600, 396, drawSite(kind))), edge]);
    root.add(m);
    return { m, edge, i };
  });

  return {
    root,
    camera: { ...CAM, pos: [1.2, 2.2, 4.4], look: [0, 0.36, 0] },
    shadow: [3.4, 2],
    layout(h) {
      sites.forEach(({ m, edge, i }) => {
        const d = i - 1;
        m.position.set(d * lerp(0.42, 0.72, h), (d === 0 ? h * 0.12 : 0), -Math.abs(d) * lerp(0.35, 0.15, h) + (d === 0 ? 0.1 : 0));
        m.rotation.set(0, -d * lerp(0.42, 0.28, h), 0);
        if (d === 0) k.accentEdge(edge, h);
      });
    },
  };
}

function buildKlient(k: ShelfKit): Tool {
  const root = new Group();
  const W = 1.3, D = 0.95;
  const back = new Mesh(k.track(slab(W, D, 0.03, 0.06)), [k.faceMat(k.face(260, 190, drawFolder)), k.edgeMat()]);
  root.add(back);
  const inner = new Mesh(k.track(slab(W - 0.14, D - 0.12, 0.012, 0.03)), [k.faceMat(k.face(520, 380, drawSite("table"))), k.edgeMat()]);
  root.add(inner);

  const hinge = new Group();
  hinge.position.set(0, 0.075, -D / 2);
  root.add(hinge);
  const lidGeo = slab(W, D, 0.025, 0.06).clone();
  lidGeo.translate(0, 0, D / 2);
  k.track(lidGeo);
  const lidEdge = k.edgeMat();
  const lid = new Mesh(lidGeo, [k.faceMat(k.face(520, 380, drawFolderLid)), lidEdge]);
  hinge.add(lid);
  // the folder's tab, in amber
  const tab = new Mesh(k.track(slab(0.36, 0.14, 0.03, 0.04)), k.material(new MeshStandardMaterial({ roughness: 0.7 })));
  tab.position.set(-W / 2 + 0.25, 0, -D / 2 - 0.05);
  root.add(tab);
  const tabMat = tab.material as MeshStandardMaterial;
  const theme = (p: Palette) => tabMat.color.set(p.accent);
  theme(k.palette());

  return {
    root,
    camera: CAM,
    shadow: [2.8, 2.2],
    theme,
    layout(h) {
      hinge.rotation.x = -h * 1.15;
      inner.position.set(0, 0.035 + h * 0.22, -h * 0.05);
      inner.rotation.x = -h * 0.3;
      k.accentEdge(lidEdge, h);
    },
  };
}

function shieldGeometry(k: ShelfKit, w: number, h: number) {
  const s = new Shape();
  s.moveTo(0, h * 0.5);
  s.quadraticCurveTo(w * 0.28, h * 0.42, w * 0.5, h * 0.34);
  s.quadraticCurveTo(w * 0.52, -h * 0.2, 0, -h * 0.5);
  s.quadraticCurveTo(-w * 0.52, -h * 0.2, -w * 0.5, h * 0.34);
  s.quadraticCurveTo(-w * 0.28, h * 0.42, 0, h * 0.5);
  const geo = new ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: false, curveSegments: 16 });
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getY(i) + h / 2) / h);
  uv.needsUpdate = true;
  geo.translate(0, h / 2, 0);
  return k.track(geo);
}

function buildPece(k: ShelfKit): Tool {
  const root = new Group();
  const sheet = new Mesh(k.track(slab(1.55, 1.0, 0.03, 0.07)), [k.faceMat(k.face(620, 400, drawSite("hero"))), k.edgeMat()]);
  sheet.position.set(-0.25, 0, -0.15);
  sheet.rotation.y = 0.12;
  root.add(sheet);

  const edge = k.edgeMat();
  const shield = new Mesh(shieldGeometry(k, 0.62, 0.74), [k.faceMat(k.face(256, 300, drawShieldFace)), edge]);
  root.add(shield);

  return {
    root,
    camera: { ...CAM, look: [0.1, 0.25, 0] },
    shadow: [3, 2.2],
    layout(h) {
      shield.position.set(0.55, 0.03 + h * 0.14, 0.35);
      shield.rotation.set(lerp(-1.25, -0.08, h), lerp(-0.5, 0.35, h), 0);
      k.accentEdge(edge, h);
      sheet.position.y = h * 0.03;
    },
  };
}

const builders: Record<ToolId, (k: ShelfKit) => Tool> = {
  poptavka: buildPoptavka,
  rezervace: buildRezervace,
  audit: buildAudit,
  kalkulacka: buildKalkulacka,
  ukazky: buildUkazky,
  klient: buildKlient,
  pece: buildPece,
};

/* ---------- mount ---------- */

export interface ShelfHandle {
  setHover(index: number): void;
  /** play the entrance (objects settle into place one after another) */
  reveal(): void;
  /** redraw, e.g. after the row scrolled sideways */
  invalidate(): void;
  refreshTheme(): void;
  resize(): void;
  dispose(): void;
}

export function mountToolShelf(
  canvas: HTMLCanvasElement,
  opts: { tools: ToolId[]; slots: () => (HTMLElement | null)[]; still: boolean },
): ShelfHandle {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.setClearColor(0x000000, 0);
  renderer.autoClear = false;
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const scene = new Scene();
  scene.add(new HemisphereLight(0xffffff, 0xd8cfc0, 2.2));
  const sun = new DirectionalLight(0xffffff, 1.6);
  sun.position.set(3, 8, 4);
  scene.add(sun);
  const front = new DirectionalLight(0xffffff, 0.5);
  front.position.set(2, 3, 6);
  scene.add(front);

  let palette = readPalette();
  const faces: Face[] = [];
  const materials: Material[] = [];
  const geometries: BufferGeometry[] = [];
  const textures: Texture[] = [];
  const edges: { m: MeshStandardMaterial; amount: number }[] = [];
  const inks: MeshStandardMaterial[] = [];
  const accent = new Color(palette.accent);
  const base = new Color(palette.edge);

  const kit: ShelfKit = {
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
    edgeMat() {
      const m = new MeshStandardMaterial({ color: base.clone(), roughness: 0.8 });
      materials.push(m);
      edges.push({ m, amount: 0 });
      return m;
    },
    accentEdge(m, amount) {
      const e = edges.find((x) => x.m === m);
      if (e) e.amount = amount;
      m.color.copy(base).lerp(accent, amount);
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
    palette: () => palette,
  };

  const shadowFace = new Face(256, 256, (c, p, w) => drawShadow(c, p, w), 1);
  shadowFace.paint(palette);
  textures.push(shadowFace.tex);
  const shadowMat = new MeshBasicMaterial({ map: shadowFace.tex, transparent: true, depthWrite: false });
  materials.push(shadowMat);

  const items = opts.tools.map((id) => {
    const tool = builders[id](kit);
    const holder = new Group(); // reveal motion goes here, the tool's own layout inside
    holder.add(tool.root);
    const sg = new PlaneGeometry(...tool.shadow);
    geometries.push(sg);
    const shadow = new Mesh(sg, shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -0.005;
    holder.add(shadow);
    holder.visible = false;
    scene.add(holder);
    const camera = new PerspectiveCamera(tool.camera.fov, 1, 0.1, 50);
    camera.position.set(...tool.camera.pos);
    camera.lookAt(...tool.camera.look);
    tool.layout(0);
    return { tool, holder, camera, hover: 0, target: 0 };
  });

  const still = opts.still;
  let revealStart = still ? -Infinity : Infinity; // Infinity: not revealed yet
  let raf = 0;
  let disposed = false;

  const revealOf = (i: number, now: number) => (still ? 1 : ease(clamp01((now - revealStart - i * 90) / 750)));

  function draw(now: number) {
    const cw = canvas.clientWidth, ch = canvas.clientHeight;
    if (!cw || !ch) return false;
    const box = canvas.getBoundingClientRect();
    renderer.setScissorTest(false);
    renderer.clear();
    renderer.setScissorTest(true);
    const slots = opts.slots();
    let busy = false;
    items.forEach((it, i) => {
      const el = slots[i];
      if (!el) return;
      const r = el.getBoundingClientRect();
      const x = r.left - box.left, y = r.top - box.top;
      if (x + r.width <= 0 || y + r.height <= 0 || x >= cw || y >= ch || !r.width || !r.height) return;

      // ease hover
      if (still) it.hover = it.target;
      else {
        it.hover += (it.target - it.hover) * 0.14;
        if (Math.abs(it.target - it.hover) > 0.001) busy = true;
        else it.hover = it.target;
      }
      const rv = revealOf(i, now);
      if (rv < 1 && revealStart !== Infinity) busy = true;
      it.tool.layout(ease(it.hover));
      it.holder.position.y = (1 - rv) * -0.45;
      it.holder.rotation.y = (1 - rv) * -0.35 + it.hover * 0.06;
      it.holder.scale.setScalar(lerp(0.9, 1, rv));

      const aspect = r.width / r.height;
      it.camera.aspect = aspect;
      // keep the object inside narrow slots
      it.camera.zoom = 1.4 * Math.min(1, aspect / 1.6);
      it.camera.updateProjectionMatrix();
      const vy = ch - y - r.height;
      renderer.setViewport(x, vy, r.width, r.height);
      renderer.setScissor(x, vy, r.width, r.height);
      it.holder.visible = rv > 0;
      if (rv > 0) renderer.render(scene, it.camera);
      it.holder.visible = false;
    });
    return busy;
  }

  function frame(now: number) {
    raf = 0;
    if (disposed) return;
    if (draw(now)) raf = requestAnimationFrame(frame);
  }
  const kick = () => {
    if (!raf && !disposed) raf = requestAnimationFrame(frame);
  };

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    kick();
  }

  function refreshTheme() {
    palette = readPalette();
    accent.set(palette.accent);
    base.set(palette.edge);
    faces.forEach((f) => f.paint(palette));
    shadowFace.paint(palette);
    edges.forEach((e) => e.m.color.copy(base).lerp(accent, e.amount));
    inks.forEach((m) => m.color.set(palette.ink));
    items.forEach((it) => it.tool.theme?.(palette));
    kick();
  }

  document.fonts?.ready.then(() => !disposed && refreshTheme());
  resize();

  return {
    setHover(index) {
      items.forEach((it, i) => (it.target = i === index ? 1 : 0));
      kick();
    },
    reveal() {
      if (revealStart === Infinity) revealStart = performance.now();
      kick();
    },
    invalidate: kick,
    refreshTheme,
    resize,
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      textures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
      geometries.forEach((g) => g.dispose());
      scene.traverse((o: Object3D) => (o as Mesh).isMesh && (o as Mesh).geometry?.dispose());
      renderer.dispose();
    },
  };
}
