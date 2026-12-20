/**
 * 3D scenes for the service pages and industry pages, in the Lowkey paper language:
 * thin square sheets (brand manual: square corners, 1px lines), hairline shading and one
 * accent (the theme's --accent, Tomato). Canvas text uses the brand fonts. Each tells the page's story
 * as the reader scrolls past (progress 0 → 1); with reduced motion only the final frame shows.
 *
 *   svc-web               page components drop onto an empty browser window
 *   svc-app               three phones fan out, a notification pops up
 *   svc-system            loose spreadsheets tidy up, a dashboard's bars rise
 *   ind-remeslnici        a house goes up, the hammer swings
 *   ind-gastro            a menu opens, a beer pours
 *   ind-e-shopy           products drop into a shopping bag
 *   ind-prezentacni-weby  a page splits into its sections
 *   ind-realitni-makleri  houses rise on a map, a pin lands on one
 *   ind-autoservisy       a car rolls in, the part it needs lifts out
 *   ind-doprava-a-kuryri  a parcel travels its route, stops light up
 *   ind-salony-krasy      bookings fly into a calendar
 *   ind-ubytovani         a bed gets made, the room key drops
 */
import {
  BoxGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  Shape,
  SphereGeometry,
  TorusGeometry,
  Vector3,
} from "three";
import {
  type Built,
  type Ctx,
  type Kit,
  type Palette,
  type SceneVariant,
  clamp01,
  drawPhone,
  drawSite,
  ease,
  page,
  rr,
  seg,
  slab,
  FONT,
} from "./scenes";


/* ---------- small helpers ---------- */

const box = (k: Kit, w: number, h: number, d: number) => k.track(new BoxGeometry(w, h, d));

/** A gable roof: a triangular prism with its ridge along x, base at y = 0. */
function roof(k: Kit, w: number, h: number, d: number) {
  const s = new Shape();
  s.moveTo(-d / 2, 0);
  s.lineTo(d / 2, 0);
  s.lineTo(0, h);
  s.lineTo(-d / 2, 0);
  const g = new ExtrudeGeometry(s, { depth: w, bevelEnabled: false });
  g.translate(0, 0, -w / 2);
  g.rotateY(Math.PI / 2);
  return k.track(g);
}

/** A slab standing upright, face toward +z, bottom edge at y = 0. */
function upright(k: Kit, w: number, h: number, t: number, r: number) {
  const g = slab(w, h, t, r);
  g.rotateX(Math.PI / 2);
  g.translate(0, h / 2, 0);
  return k.track(g);
}

function amber(k: Kit) {
  const m = k.edgeMat();
  k.accentEdge(m, 1);
  return m;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** A small house: walls with a drawn front, and a roof. Origin at the floor centre. */
function house(k: Kit, w: number, d: number, wallH: number, roofMat: MeshStandardMaterial, front: (c: Ctx, p: Palette, w: number, h: number) => void) {
  const g = new Group();
  const plain = k.edgeMat();
  const frontMat = k.faceMat(k.face(256, Math.round((256 * wallH) / w), front));
  const walls = new Mesh(box(k, w, wallH, d), [plain, plain, plain, plain, frontMat, plain]);
  walls.position.y = wallH / 2;
  const top = new Mesh(roof(k, w * 1.08, wallH * 0.75, d * 1.14), roofMat);
  top.position.y = wallH;
  g.add(walls, top);
  return { g, walls, top };
}

const houseFront = (c: Ctx, p: Palette, w: number, h: number) => {
  page(c, p, w, h);
  rr(c, w * 0.4, h * 0.42, w * 0.2, h * 0.58, 4, p.muted); // door
  rr(c, w * 0.1, h * 0.28, w * 0.2, h * 0.26, 4, p.faint);
  rr(c, w * 0.7, h * 0.28, w * 0.2, h * 0.26, 4, p.faint);
};

/* ---------- textures ---------- */

const browserFrame = (c: Ctx, p: Palette, w: number, h: number) => {
  page(c, p, w, h);
  rr(c, 0, 0, w, h * 0.09, 0, p.faint);
  // window buttons as three small square tiles in the page's own palette
  [p.accent, p.muted, p.line].forEach((col, i) => rr(c, 24 + i * 30, h * 0.03, 16, 16, 0, col));
  rr(c, w * 0.25, h * 0.022, w * 0.5, h * 0.045, 0, p.paper);
  c.strokeStyle = p.line;
  c.lineWidth = 3;
  c.setLineDash([14, 10]);
  c.beginPath();
  c.rect(w * 0.05, h * 0.15, w * 0.9, h * 0.78);
  c.stroke();
  c.setLineDash([]);
};

const heroBlock = (c: Ctx, p: Palette, w: number, h: number) => {
  page(c, p, w, h);
  rr(c, w * 0.06, h * 0.16, w * 0.8, h * 0.17, 8, p.ink);
  rr(c, w * 0.06, h * 0.4, w * 0.6, h * 0.17, 8, p.ink);
  rr(c, w * 0.06, h * 0.68, w * 0.7, h * 0.07, 6, p.line);
  rr(c, w * 0.06, h * 0.81, w * 0.55, h * 0.07, 6, p.line);
};

const imageBlock = (c: Ctx, p: Palette, w: number, h: number) => {
  page(c, p, w, h);
  rr(c, w * 0.05, h * 0.08, w * 0.9, h * 0.84, 14, p.faint);
  c.fillStyle = p.line;
  c.beginPath();
  c.moveTo(w * 0.1, h * 0.85); c.lineTo(w * 0.4, h * 0.4); c.lineTo(w * 0.6, h * 0.65); c.lineTo(w * 0.72, h * 0.5); c.lineTo(w * 0.9, h * 0.85);
  c.fill();
  c.fillStyle = p.accent;
  c.beginPath();
  c.arc(w * 0.75, h * 0.28, h * 0.1, 0, Math.PI * 2);
  c.fill();
};

const cardBlock = (c: Ctx, p: Palette, w: number, h: number) => {
  page(c, p, w, h);
  rr(c, w * 0.08, h * 0.1, w * 0.84, h * 0.5, 10, p.faint);
  rr(c, w * 0.08, h * 0.68, w * 0.6, h * 0.09, 5, p.ink);
  rr(c, w * 0.08, h * 0.82, w * 0.4, h * 0.07, 5, p.line);
};

const fill = (key: keyof Palette) => (c: Ctx, p: Palette, w: number, h: number) => rr(c, 0, 0, w, h, 0, p[key]);

function phoneScreen(kind: "chat" | "map") {
  return (c: Ctx, p: Palette, w: number, h: number) => {
    c.fillStyle = p.ink;
    c.fillRect(0, 0, w, h);
    const s = w * 0.06;
    rr(c, s, s, w - 2 * s, h - 2 * s, w * 0.09, p.paper);
    rr(c, w / 2 - w * 0.12, s + h * 0.015, w * 0.24, h * 0.018, 20, p.ink);
    const pad = w * 0.14, iw = w - pad * 2;
    if (kind === "chat") {
      for (let i = 0; i < 6; i++) {
        const mine = i % 2 === 1;
        const bw = iw * (0.45 + ((i * 37) % 30) / 100);
        rr(c, mine ? w - pad - bw : pad, h * 0.1 + i * h * 0.12, bw, h * 0.08, 18, mine ? p.accent : p.faint);
      }
      rr(c, pad, h * 0.85, iw, h * 0.055, 16, p.faint);
    } else {
      rr(c, pad, h * 0.08, iw, h * 0.52, 18, p.faint);
      c.strokeStyle = p.line;
      c.lineWidth = 6;
      c.beginPath();
      c.moveTo(pad, h * 0.3); c.lineTo(w - pad, h * 0.22);
      c.moveTo(w * 0.45, h * 0.08); c.lineTo(w * 0.55, h * 0.6);
      c.stroke();
      c.fillStyle = p.accent;
      c.beginPath();
      c.arc(w * 0.52, h * 0.34, w * 0.06, 0, Math.PI * 2);
      c.fill();
      rr(c, pad, h * 0.66, iw * 0.7, h * 0.035, 8, p.ink);
      rr(c, pad, h * 0.72, iw * 0.5, h * 0.025, 6, p.line);
      rr(c, pad, h * 0.84, iw, h * 0.06, 14, p.ink);
    }
  };
}

const dashboard = (c: Ctx, p: Palette, w: number, h: number) => {
  page(c, p, w, h);
  rr(c, 0, 0, w * 0.18, h, 0, p.faint);
  for (let i = 0; i < 5; i++) rr(c, w * 0.03, h * 0.12 + i * h * 0.09, w * 0.12, h * 0.035, 6, i === 1 ? p.accent : p.line);
  for (let i = 0; i < 3; i++) {
    rr(c, w * 0.22 + i * w * 0.26, h * 0.06, w * 0.23, h * 0.16, 12, p.faint);
    rr(c, w * 0.24 + i * w * 0.26, h * 0.1, w * 0.1, h * 0.04, 6, p.ink);
  }
  c.strokeStyle = p.line;
  c.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    c.beginPath();
    c.moveTo(w * 0.22, h * 0.35 + i * h * 0.18);
    c.lineTo(w * 0.96, h * 0.35 + i * h * 0.18);
    c.stroke();
  }
};

const spreadsheet = (c: Ctx, p: Palette, w: number, h: number) => {
  page(c, p, w, h);
  c.strokeStyle = p.line;
  c.lineWidth = 2;
  for (let x = 0; x <= 4; x++) { c.beginPath(); c.moveTo(w * 0.06 + x * w * 0.22, h * 0.06); c.lineTo(w * 0.06 + x * w * 0.22, h * 0.94); c.stroke(); }
  for (let y = 0; y <= 12; y++) { c.beginPath(); c.moveTo(w * 0.06, h * 0.06 + y * h * 0.073); c.lineTo(w * 0.94, h * 0.06 + y * h * 0.073); c.stroke(); }
  rr(c, w * 0.06, h * 0.06, w * 0.88, h * 0.073, 0, p.faint);
  for (let y = 1; y < 12; y++) rr(c, w * 0.09, h * 0.08 + y * h * 0.073, w * (0.08 + ((y * 13) % 9) / 100), h * 0.03, 4, p.muted);
};

function menuPage(right: boolean) {
  return (c: Ctx, p: Palette, w: number, h: number) => {
    page(c, p, w, h);
    const pad = w * 0.12;
    if (!right) rr(c, pad, h * 0.08, w * 0.5, h * 0.06, 8, p.ink);
    for (let i = 0; i < (right ? 7 : 5); i++) {
      const y = (right ? h * 0.1 : h * 0.24) + i * h * 0.115;
      rr(c, pad, y, w * 0.5, h * 0.035, 6, p.muted);
      rr(c, w - pad - w * 0.16, y, w * 0.16, h * 0.035, 6, i === 2 && right ? p.accent : p.line);
      rr(c, pad, y + h * 0.05, w * 0.36, h * 0.022, 5, p.line);
    }
  };
}

const bagFront = (c: Ctx, p: Palette, w: number, h: number) => {
  page(c, p, w, h);
  rr(c, 0, h * 0.58, w, h * 0.1, 0, p.accent);
  rr(c, w * 0.35, h * 0.25, w * 0.3, h * 0.12, 10, p.ink);
};

function siteSection(kind: "nav" | "hero" | "cards" | "footer") {
  return (c: Ctx, p: Palette, w: number, h: number) => {
    page(c, p, w, h);
    const pad = w * 0.05;
    if (kind === "nav") {
      rr(c, pad, h * 0.3, w * 0.14, h * 0.4, 8, p.ink);
      for (let i = 0; i < 3; i++) rr(c, w * 0.5 + i * w * 0.1, h * 0.38, w * 0.07, h * 0.24, 6, p.line);
      rr(c, w * 0.82, h * 0.22, w * 0.13, h * 0.56, 10, p.accent);
    } else if (kind === "hero") {
      rr(c, pad, h * 0.18, w * 0.5, h * 0.13, 8, p.ink);
      rr(c, pad, h * 0.36, w * 0.38, h * 0.13, 8, p.ink);
      rr(c, pad, h * 0.58, w * 0.42, h * 0.05, 6, p.line);
      rr(c, pad, h * 0.67, w * 0.36, h * 0.05, 6, p.line);
      rr(c, pad, h * 0.78, w * 0.15, h * 0.1, 10, p.accent);
      rr(c, w * 0.6, h * 0.14, w * 0.35, h * 0.74, 14, p.faint);
    } else if (kind === "cards") {
      for (let i = 0; i < 3; i++) {
        const x = pad + i * ((w - pad * 2) / 3) + (i ? 10 : 0), cw = (w - pad * 2) / 3 - 20;
        rr(c, x, h * 0.12, cw, h * 0.5, 12, p.faint);
        rr(c, x, h * 0.7, cw * 0.7, h * 0.08, 6, p.ink);
        rr(c, x, h * 0.83, cw * 0.5, h * 0.06, 6, p.line);
      }
    } else {
      rr(c, 0, 0, w, h, 0, p.ink);
      for (let i = 0; i < 4; i++) rr(c, pad + i * w * 0.22, h * 0.35, w * 0.12, h * 0.12, 5, p.muted);
      rr(c, pad, h * 0.65, w * 0.3, h * 0.1, 5, p.muted);
    }
  };
}

const mapTex = (c: Ctx, p: Palette, w: number, h: number) => {
  page(c, p, w, h);
  c.fillStyle = p.faint;
  c.beginPath(); c.ellipse(w * 0.2, h * 0.3, w * 0.12, h * 0.16, 0.4, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.ellipse(w * 0.82, h * 0.75, w * 0.14, h * 0.12, -0.3, 0, Math.PI * 2); c.fill();
  c.strokeStyle = p.line;
  c.lineWidth = 10;
  c.beginPath();
  c.moveTo(0, h * 0.62); c.bezierCurveTo(w * 0.3, h * 0.5, w * 0.6, h * 0.7, w, h * 0.45);
  c.moveTo(w * 0.45, 0); c.bezierCurveTo(w * 0.5, h * 0.4, w * 0.38, h * 0.7, w * 0.48, h);
  c.stroke();
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(0, h * 0.2); c.lineTo(w, h * 0.12);
  c.moveTo(w * 0.75, 0); c.lineTo(w * 0.7, h);
  c.stroke();
};

const listingCard = (c: Ctx, p: Palette, w: number, h: number) => {
  page(c, p, w, h);
  rr(c, w * 0.08, h * 0.06, w * 0.84, h * 0.46, 12, p.faint);
  rr(c, w * 0.08, h * 0.58, w * 0.7, h * 0.06, 6, p.ink);
  rr(c, w * 0.08, h * 0.68, w * 0.5, h * 0.04, 5, p.line);
  rr(c, w * 0.08, h * 0.76, w * 0.56, h * 0.04, 5, p.line);
  rr(c, w * 0.08, h * 0.85, w * 0.38, h * 0.08, 8, p.accent);
};

/** Route stops, in texture coordinates (0..1 across, 0..1 down). */
const ROUTE: [number, number][] = [[0.08, 0.82], [0.28, 0.72], [0.4, 0.46], [0.6, 0.42], [0.7, 0.2], [0.92, 0.24]];
const STOPS = [0, 2, 4, 5];

const routeTex = (c: Ctx, p: Palette, w: number, h: number) => {
  mapTex(c, p, w, h);
  c.strokeStyle = p.muted;
  c.lineWidth = 6;
  c.setLineDash([18, 14]);
  c.beginPath();
  ROUTE.forEach(([x, y], i) => (i ? c.lineTo(x * w, y * h) : c.moveTo(x * w, y * h)));
  c.stroke();
  c.setLineDash([]);
};

const calendarEmpty = (c: Ctx, p: Palette, w: number, h: number) => {
  page(c, p, w, h);
  rr(c, w * 0.06, h * 0.06, w * 0.34, h * 0.07, 8, p.ink);
  rr(c, w * 0.78, h * 0.06, w * 0.16, h * 0.07, 8, p.line);
  for (let r = 0; r < CAL.rows; r++)
    for (let i = 0; i < CAL.cols; i++) {
      const [x, y, cw, ch] = calCell(i, r);
      rr(c, (x - cw / 2) * w + 3, (y - ch / 2) * h + 3, cw * w - 6, ch * h - 6, 8, p.faint);
    }
};
const CAL = { cols: 7, rows: 5, x0: 0.06, x1: 0.94, y0: 0.2, y1: 0.94 };
/** centre (0..1) and size of a calendar cell */
function calCell(i: number, r: number): [number, number, number, number] {
  const cw = (CAL.x1 - CAL.x0) / CAL.cols, ch = (CAL.y1 - CAL.y0) / CAL.rows;
  return [CAL.x0 + (i + 0.5) * cw, CAL.y0 + (r + 0.5) * ch, cw, ch];
}

/* ---------- scenes ---------- */

const CAM_ANGLE = { pos: [3.8, 4.4, 6.8] as [number, number, number], look: [0.2, 0.45, 0] as [number, number, number], fov: 28, zoom: 1.12 };
const CAM_FRONT = { pos: [0.6, 1.9, 7.2] as [number, number, number], look: [0, 0.75, 0] as [number, number, number], fov: 28, zoom: 1.05 };

function buildWeb(k: Kit): Built {
  const root = new Group();
  const frameEdge = k.edgeMat();
  root.add(new Mesh(k.track(slab(3.2, 2.1, 0.04, 0.1)), [k.faceMat(k.face(1024, 672, browserFrame)), frameEdge]));
  const parts = [
    { w: 1.6, d: 0.62, x: -0.62, z: -0.35, draw: heroBlock },
    { w: 0.95, d: 0.62, x: 0.95, z: -0.35, draw: imageBlock },
    { w: 0.92, d: 0.62, x: -1.0, z: 0.5, draw: cardBlock },
    { w: 0.92, d: 0.62, x: 0, z: 0.5, draw: cardBlock },
    { w: 0.92, d: 0.62, x: 1.0, z: 0.5, draw: cardBlock },
    { w: 0.42, d: 0.14, x: -1.2, z: 0.07, draw: fill("accent") },
  ].map((pt, i) => {
    const edge = i === 5 ? amber(k) : k.edgeMat();
    const m = new Mesh(k.track(slab(pt.w, pt.d, 0.035, 0.05)), [k.faceMat(k.face(Math.round(pt.w * 300), Math.round(pt.d * 300), pt.draw)), edge]);
    root.add(m);
    return { m, pt, edge };
  });
  return {
    root,
    camera: { ...CAM_ANGLE, pos: [3.4, 6, 6.4], look: [0, 0.3, 0], zoom: 1.15 },
    shadow: { size: [5.2, 3.8], y: -0.02 },
    layout(p, tilt) {
      parts.forEach(({ m, pt, edge }, i) => {
        const t = ease(seg(p, i * 0.1, 0.45 + i * 0.1));
        m.position.set(pt.x * lerp(1.25, 1, t), 0.045 + (1 - t) * (1.1 + i * 0.18), pt.z * lerp(1.3, 1, t));
        m.rotation.y = (1 - t) * (i % 2 ? 0.3 : -0.3);
        if (i !== 5) k.accentEdge(edge, i === 0 ? t : 0);
      });
      k.accentEdge(frameEdge, ease(seg(p, 0.85, 1)));
      root.rotation.y = -0.12 + tilt.x * 0.2;
      root.rotation.x = tilt.y * 0.06;
    },
  };
}

function buildApp(k: Kit): Built {
  const root = new Group();
  const geo = upright(k, 0.78, 1.6, 0.09, 0.14);
  const draws = [phoneScreen("chat"), drawPhone, phoneScreen("map")];
  const phones = draws.map((d) => {
    const edge = k.edgeMat();
    const m = new Mesh(geo, [k.faceMat(k.face(400, 820, d)), edge]);
    root.add(m);
    return { m, edge };
  });
  const note = new Mesh(upright(k, 0.72, 0.22, 0.04, 0.08), [k.faceMat(k.face(360, 110, (c, p, w, h) => {
    rr(c, 0, 0, w, h, 0, p.paper);
    rr(c, w * 0.05, h * 0.2, h * 0.6, h * 0.6, 10, p.accent);
    rr(c, w * 0.3, h * 0.25, w * 0.5, h * 0.18, 5, p.ink);
    rr(c, w * 0.3, h * 0.55, w * 0.35, h * 0.14, 5, p.line);
  })), amber(k)]);
  root.add(note);
  return {
    root,
    camera: { ...CAM_FRONT, look: [0, 0.8, 0] },
    frontLight: 0.7,
    shadow: { size: [4.6, 2.2], y: -0.01 },
    layout(p, tilt) {
      const rise = ease(seg(p, 0, 0.5));
      const fan = ease(seg(p, 0.25, 0.8));
      phones.forEach(({ m, edge }, i) => {
        const o = i - 1;
        m.position.set(o * 0.95 * fan, i === 1 ? -0.5 * (1 - rise) : -0.3 * (1 - fan), o === 0 ? 0.15 : -0.25 * fan);
        m.rotation.y = -o * 0.38 * fan;
        k.accentEdge(edge, i === 1 ? rise : 0);
      });
      const n = ease(seg(p, 0.65, 1));
      note.position.set(0.32, 1.45 + 0.12 * n, 0.3);
      note.scale.setScalar(Math.max(0.001, n));
      root.rotation.y = tilt.x * 0.25;
      root.rotation.x = tilt.y * 0.05;
    },
  };
}

function buildSystem(k: Kit): Built {
  const root = new Group();
  const dashEdge = k.edgeMat();
  root.add(new Mesh(k.track(slab(2.9, 1.9, 0.04, 0.1)), [k.faceMat(k.face(1024, 672, dashboard)), dashEdge]));
  const heights = [0.35, 0.6, 0.45, 0.9, 0.55];
  const plain = k.edgeMat();
  const gold = amber(k);
  const bar = box(k, 0.24, 1, 0.24);
  const bars = heights.map((h, i) => {
    const m = new Mesh(bar, i === 3 ? gold : plain);
    m.position.set(-0.55 + i * 0.4, 0, 0.3);
    root.add(m);
    return { m, h };
  });
  const sheetGeo = k.track(slab(0.85, 1.1, 0.015, 0.03));
  const sheetMat = [k.faceMat(k.face(400, 520, spreadsheet)), k.edgeMat()];
  const messy = [
    { from: new Vector3(-1.6, 1.4, -0.4), rot: [0.5, 0.6, -0.3] },
    { from: new Vector3(-0.6, 1.8, -0.9), rot: [-0.4, -0.5, 0.4] },
    { from: new Vector3(0.6, 1.5, -0.6), rot: [0.3, 1.1, 0.2] },
  ];
  const sheets = messy.map((s) => {
    const m = new Mesh(sheetGeo, sheetMat);
    root.add(m);
    return { m, s };
  });
  return {
    root,
    camera: { ...CAM_ANGLE, look: [0, 0.5, 0], zoom: 1.08 },
    frontLight: 0.5,
    shadow: { size: [5.2, 3.8], y: -0.02 },
    layout(p, tilt) {
      const tidy = ease(seg(p, 0, 0.55));
      sheets.forEach(({ m, s }, i) => {
        const to = new Vector3(-1.05, 0.05 + i * 0.02, 0.35);
        m.position.lerpVectors(s.from, to, tidy);
        m.rotation.set(s.rot[0] * (1 - tidy), s.rot[1] * (1 - tidy), s.rot[2] * (1 - tidy));
        m.scale.setScalar(lerp(1, 0.55, tidy));
      });
      bars.forEach(({ m, h }, i) => {
        const t = ease(seg(p, 0.4 + i * 0.08, 0.75 + i * 0.05));
        const hh = Math.max(0.01, h * t);
        m.scale.y = hh;
        m.position.y = 0.04 + hh / 2;
      });
      k.accentEdge(dashEdge, ease(seg(p, 0.8, 1)));
      root.rotation.y = -0.15 + tilt.x * 0.2;
      root.rotation.x = tilt.y * 0.06;
    },
  };
}

function buildTrades(k: Kit): Built {
  const root = new Group();
  const ground = new Mesh(k.track(slab(1.9, 1.5, 0.05, 0.06)), k.edgeMat());
  ground.position.set(-0.3, 0, 0);
  root.add(ground);
  const roofMat = amber(k);
  const h = house(k, 1.3, 1.0, 0.75, roofMat, houseFront);
  h.g.position.set(-0.3, 0.05, 0);
  root.add(h.g);
  // hammer: pivot at the end of the handle
  const hammer = new Group();
  const ink = k.inkMat();
  const handle = new Mesh(box(k, 0.07, 0.07, 0.9), k.edgeMat());
  handle.position.z = -0.45;
  const head = new Mesh(box(k, 0.38, 0.13, 0.15), ink);
  head.position.z = -0.88;
  hammer.add(handle, head);
  hammer.position.set(1.15, 0.04, 0.85);
  root.add(hammer);
  // a stack of planks
  const plank = box(k, 1.1, 0.06, 0.2);
  const planks = [0, 1, 2].map((i) => {
    const m = new Mesh(plank, k.edgeMat());
    m.position.set(1.1, 0.03 + i * 0.065, -0.5 + (i % 2) * 0.22);
    root.add(m);
    return m;
  });
  return {
    root,
    camera: { ...CAM_ANGLE, look: [0.1, 0.55, 0] },
    frontLight: 0.6,
    shadow: { size: [5, 3.6], y: -0.02 },
    layout(p, tilt) {
      const walls = ease(seg(p, 0, 0.45));
      h.walls.scale.y = Math.max(0.01, walls);
      h.walls.position.y = (0.75 * Math.max(0.01, walls)) / 2;
      const r = ease(seg(p, 0.35, 0.75));
      h.top.position.y = 0.75 * walls + (1 - r) * 1.4;
      h.top.visible = r > 0.001;
      k.accentEdge(roofMat, r);
      const swing = seg(p, 0.6, 1);
      hammer.rotation.y = -0.5 + Math.sin(swing * Math.PI) * 0.25;
      hammer.rotation.x = Math.sin(swing * Math.PI * 2) * 0.35 * (1 - swing);
      planks.forEach((m, i) => (m.rotation.y = 0.2 * (1 - ease(seg(p, 0.1 * i, 0.5))) * (i % 2 ? -1 : 1)));
      root.rotation.y = -0.1 + tilt.x * 0.2;
      root.rotation.x = tilt.y * 0.06;
    },
  };
}

function buildGastro(k: Kit): Built {
  const root = new Group();
  // the menu: two pages hinged in the middle
  const menu = new Group();
  const pageGeo = upright(k, 0.72, 1.05, 0.03, 0.04);
  const leftPivot = new Group(), rightPivot = new Group();
  const left = new Mesh(pageGeo, [k.faceMat(k.face(360, 520, menuPage(false))), k.edgeMat()]);
  const rightEdge = k.edgeMat();
  const right = new Mesh(pageGeo, [k.faceMat(k.face(360, 520, menuPage(true))), rightEdge]);
  left.position.x = -0.36;
  right.position.x = 0.36;
  leftPivot.add(left);
  rightPivot.add(right);
  menu.add(leftPivot, rightPivot);
  menu.position.set(-0.55, 0, -0.35);
  root.add(menu);
  // a plate
  const plate = new Mesh(k.track(new CylinderGeometry(0.62, 0.5, 0.06, 48)), k.edgeMat());
  plate.position.set(0.55, 0.03, 0.55);
  const rim = new Mesh(k.track(new TorusGeometry(0.56, 0.025, 8, 48)), k.edgeMat());
  rim.rotation.x = Math.PI / 2;
  rim.position.set(0.55, 0.065, 0.55);
  root.add(plate, rim);
  // a beer: the glass fills, the foam rides on top
  const beer = amber(k);
  const liquid = new Mesh(k.track(new CylinderGeometry(0.2, 0.17, 1, 32)), beer);
  const foam = new Mesh(k.track(new CylinderGeometry(0.205, 0.205, 0.1, 32)), k.edgeMat());
  const glass = new Group();
  glass.add(liquid, foam);
  glass.position.set(1.25, 0, -0.25);
  root.add(glass);
  return {
    root,
    camera: { ...CAM_ANGLE, look: [0.3, 0.5, 0] },
    frontLight: 0.7,
    shadow: { size: [4.8, 3.6], y: -0.01 },
    layout(p, tilt) {
      const o = ease(seg(p, 0, 0.55));
      leftPivot.rotation.y = lerp(Math.PI * 0.48, 0.2, o);
      rightPivot.rotation.y = -lerp(Math.PI * 0.48, 0.2, o);
      k.accentEdge(rightEdge, o);
      const f = ease(seg(p, 0.35, 1));
      const hh = 0.06 + 0.56 * f;
      liquid.scale.y = hh;
      liquid.position.y = hh / 2;
      foam.position.y = hh + 0.05;
      root.rotation.y = -0.15 + tilt.x * 0.2;
      root.rotation.x = tilt.y * 0.06;
    },
  };
}

function buildShop(k: Kit): Built {
  const root = new Group();
  // an open-topped bag from five panels
  const bag = new Group();
  const W = 1.0, H = 0.95, D = 0.6, T = 0.03;
  const paper = k.edgeMat();
  const frontMat = k.faceMat(k.face(320, 300, bagFront));
  const panel = (w: number, h: number, d: number, x: number, y: number, z: number, front = false) => {
    const m = new Mesh(box(k, w, h, d), front ? [paper, paper, paper, paper, frontMat, paper] : paper);
    m.position.set(x, y, z);
    bag.add(m);
  };
  panel(W, T, D, 0, T / 2, 0);
  panel(W, H, T, 0, H / 2, D / 2, true);
  panel(W, H, T, 0, H / 2, -D / 2);
  panel(T, H, D, -W / 2, H / 2, 0);
  panel(T, H, D, W / 2, H / 2, 0);
  const handleGeo = k.track(new TorusGeometry(0.2, 0.022, 8, 24, Math.PI));
  [-1, 1].forEach((s) => {
    const hdl = new Mesh(handleGeo, k.inkMat());
    hdl.position.set(0, H, s * (D / 2 - 0.02));
    bag.add(hdl);
  });
  bag.position.set(0.45, 0, 0.15);
  root.add(bag);
  const products = [
    { s: [0.34, 0.5, 0.3], x: -0.2, z: 0, amber: false },
    { s: [0.3, 0.62, 0.26], x: 0.18, z: -0.05, amber: true },
    { s: [0.26, 0.38, 0.26], x: 0.02, z: 0.12, amber: false },
  ].map((pr, i) => {
    const m = new Mesh(box(k, pr.s[0], pr.s[1], pr.s[2]), pr.amber ? amber(k) : i === 2 ? k.inkMat() : k.edgeMat());
    root.add(m);
    return { m, pr };
  });
  const card = new Mesh(upright(k, 1.35, 0.95, 0.03, 0.06), [k.faceMat(k.face(560, 400, drawSite("listing"))), k.edgeMat()]);
  card.position.set(-0.95, 0, -0.45);
  card.rotation.y = 0.35;
  root.add(card);
  return {
    root,
    camera: { ...CAM_ANGLE, look: [0, 0.6, 0] },
    frontLight: 0.7,
    shadow: { size: [4.6, 3.4], y: -0.01 },
    layout(p, tilt) {
      products.forEach(({ m, pr }, i) => {
        const t = ease(seg(p, 0.1 + i * 0.17, 0.55 + i * 0.17));
        const restY = H - pr.s[1] / 2 + 0.22; // resting on what's already in the bag, tops showing
        m.position.set(0.45 + pr.x, restY + (1 - t) * (1.6 + i * 0.3), 0.15 + pr.z);
        m.rotation.y = (1 - t) * (i - 1) * 0.8;
      });
      card.position.y = -0.2 * (1 - ease(seg(p, 0, 0.4)));
      root.rotation.y = -0.15 + tilt.x * 0.2;
      root.rotation.x = tilt.y * 0.06;
    },
  };
}

function buildSections(k: Kit): Built {
  const root = new Group();
  const W = 2.4;
  const parts = [
    { h: 0.28, draw: siteSection("nav") },
    { h: 0.95, draw: siteSection("hero") },
    { h: 0.62, draw: siteSection("cards") },
    { h: 0.3, draw: siteSection("footer") },
  ];
  const total = parts.reduce((a, b) => a + b.h, 0);
  let top = total;
  const sections = parts.map((pt) => {
    const edge = k.edgeMat();
    const m = new Mesh(upright(k, W, pt.h, 0.04, 0.03), [k.faceMat(k.face(900, Math.round((900 * pt.h) / W), pt.draw)), edge]);
    top -= pt.h;
    m.userData.y = top;
    root.add(m);
    return { m, edge };
  });
  return {
    root,
    camera: { pos: [3.2, 2.6, 6.6], look: [0, 1.0, -0.4], fov: 28, zoom: 1.0 },
    frontLight: 0.7,
    shadow: { size: [4.4, 2.6], y: -0.01 },
    layout(p, tilt) {
      const e = ease(p);
      sections.forEach(({ m, edge }, i) => {
        m.position.set(i * 0.08 * e, m.userData.y as number, -i * 0.42 * e);
        k.accentEdge(edge, i === 1 ? e : 0);
      });
      root.position.x = 0.15;
      root.rotation.y = -0.25 + tilt.x * 0.2;
      root.rotation.x = tilt.y * 0.05;
    },
  };
}

function buildRealty(k: Kit): Built {
  const root = new Group();
  root.add(new Mesh(k.track(slab(3.0, 2.0, 0.04, 0.1)), [k.faceMat(k.face(900, 600, mapTex)), k.edgeMat()]));
  const gold = amber(k);
  const spots = [
    { x: -0.95, z: -0.45, s: 0.75, gold: false },
    { x: 0.05, z: 0.2, s: 1, gold: true },
    { x: 0.95, z: -0.6, s: 0.8, gold: false },
  ];
  const houses = spots.map((sp) => {
    const h = house(k, 0.7, 0.55, 0.42, sp.gold ? gold : k.edgeMat(), houseFront);
    h.g.position.set(sp.x, 0.04, sp.z);
    root.add(h.g);
    return { h, sp };
  });
  const pin = new Group();
  const stick = new Mesh(k.track(new CylinderGeometry(0.018, 0.018, 0.45, 8)), k.inkMat());
  stick.position.y = 0.225;
  const ball = new Mesh(k.track(new SphereGeometry(0.1, 24, 16)), gold);
  ball.position.y = 0.5;
  pin.add(stick, ball);
  root.add(pin);
  const card = new Mesh(upright(k, 0.8, 1.05, 0.03, 0.05), [k.faceMat(k.face(320, 420, listingCard)), k.edgeMat()]);
  card.position.set(1.5, 0.04, 0.85);
  card.rotation.y = -0.6;
  root.add(card);
  return {
    root,
    camera: { ...CAM_ANGLE, look: [0.15, 0.4, 0] },
    frontLight: 0.6,
    shadow: { size: [5, 3.6], y: -0.02 },
    layout(p, tilt) {
      houses.forEach(({ h, sp }, i) => {
        const t = ease(seg(p, i * 0.15, 0.45 + i * 0.15));
        h.g.scale.set(sp.s, Math.max(0.01, sp.s * t), sp.s);
      });
      const drop = ease(seg(p, 0.55, 0.9));
      pin.position.set(0.05, 0.04 + 0.75 + (1 - drop) * 1.2, 0.2);
      pin.visible = drop > 0.001;
      card.position.y = 0.04 - 0.3 * (1 - ease(seg(p, 0.3, 0.8)));
      root.rotation.y = -0.12 + tilt.x * 0.2;
      root.rotation.x = tilt.y * 0.06;
    },
  };
}

function buildCars(k: Kit): Built {
  const root = new Group();
  const car = new Group();
  const bodyEdge = k.edgeMat();
  const body = new Mesh(box(k, 1.7, 0.36, 0.82), bodyEdge);
  body.position.y = 0.36;
  const cabin = new Mesh(box(k, 0.95, 0.3, 0.74), k.edgeMat());
  cabin.position.set(-0.12, 0.69, 0);
  const glass = new Mesh(box(k, 0.97, 0.18, 0.76), k.inkMat());
  glass.position.set(-0.12, 0.7, 0);
  car.add(body, cabin, glass);
  const wheelGeo = k.track(new CylinderGeometry(0.19, 0.19, 0.12, 24));
  wheelGeo.rotateX(Math.PI / 2);
  const tyre = k.inkMat();
  const hub = amber(k);
  const hubGeo = k.track(new CylinderGeometry(0.07, 0.07, 0.13, 12));
  hubGeo.rotateX(Math.PI / 2);
  const wheels = [[-0.55, 0.42], [0.55, 0.42], [-0.55, -0.42], [0.55, -0.42]].map(([x, z]) => {
    const w = new Group();
    w.add(new Mesh(wheelGeo, tyre), new Mesh(hubGeo, hub));
    w.position.set(x, 0.19, z);
    car.add(w);
    return w;
  });
  root.add(car);
  // the part: lifts out above the car
  const part = new Mesh(box(k, 0.42, 0.28, 0.3), hub);
  root.add(part);
  // a stack of tyres
  const tyreGeo = k.track(new TorusGeometry(0.22, 0.09, 12, 32));
  tyreGeo.rotateX(Math.PI / 2);
  [0, 1, 2].forEach((i) => {
    const t = new Mesh(tyreGeo, tyre);
    t.position.set(1.45, 0.09 + i * 0.18, -0.75);
    root.add(t);
  });
  return {
    root,
    camera: { ...CAM_ANGLE, look: [0.2, 0.45, 0] },
    frontLight: 0.6,
    shadow: { size: [5, 3.4], y: -0.01 },
    layout(p, tilt) {
      const drive = ease(seg(p, 0, 0.6));
      const x = lerp(-2.6, -0.2, drive);
      car.position.x = x;
      wheels.forEach((w) => (w.rotation.z = -(x + 2.6) / 0.19));
      k.accentEdge(bodyEdge, ease(seg(p, 0.5, 0.8)));
      const lift = ease(seg(p, 0.6, 1));
      part.position.set(-0.2 + 0.3, 0.6 + lift * 0.75, 0);
      part.rotation.y = lift * 0.6;
      part.visible = lift > 0.001;
      root.rotation.y = -0.12 + tilt.x * 0.2;
      root.rotation.x = tilt.y * 0.06;
    },
  };
}

function buildRoute(k: Kit): Built {
  const root = new Group();
  const MW = 3.2, MD = 2.1;
  root.add(new Mesh(k.track(slab(MW, MD, 0.04, 0.1)), [k.faceMat(k.face(1024, 672, routeTex)), k.edgeMat()]));
  const toWorld = ([u, v]: [number, number]) => new Vector3((u - 0.5) * MW, 0.04, (v - 0.5) * MD);
  const pts = ROUTE.map(toWorld);
  const lens = pts.slice(1).map((pt, i) => pt.distanceTo(pts[i]));
  const total = lens.reduce((a, b) => a + b, 0);
  const at = (t: number) => {
    let d = t * total;
    for (let i = 0; i < lens.length; i++) {
      if (d <= lens[i] || i === lens.length - 1) return new Vector3().lerpVectors(pts[i], pts[i + 1], clamp01(d / lens[i]));
      d -= lens[i];
    }
    return pts[pts.length - 1].clone();
  };
  const stopT = STOPS.map((s) => lens.slice(0, s).reduce((a, b) => a + b, 0) / total);
  const parcel = new Group();
  const crate = new Mesh(box(k, 0.32, 0.24, 0.32), k.edgeMat());
  crate.position.y = 0.12;
  const tape = new Mesh(box(k, 0.33, 0.245, 0.07), amber(k));
  tape.position.y = 0.12;
  parcel.add(crate, tape);
  root.add(parcel);
  const stickGeo = k.track(new CylinderGeometry(0.016, 0.016, 0.38, 8));
  const ballGeo = k.track(new SphereGeometry(0.085, 20, 14));
  const pins = STOPS.map((s) => {
    const g = new Group();
    const stick = new Mesh(stickGeo, k.inkMat());
    stick.position.y = 0.19;
    const mat = k.edgeMat();
    const ball = new Mesh(ballGeo, mat);
    ball.position.y = 0.42;
    g.add(stick, ball);
    g.position.copy(pts[s]);
    root.add(g);
    return { g, mat };
  });
  return {
    root,
    camera: { ...CAM_ANGLE, pos: [3.4, 5.8, 6.4], look: [0, 0.25, 0], zoom: 1.3 },
    frontLight: 0.4,
    shadow: { size: [5.4, 3.8], y: -0.02 },
    layout(p, tilt) {
      const t = ease(seg(p, 0.05, 0.95));
      const pos = at(t);
      const ahead = at(Math.min(1, t + 0.01));
      parcel.position.copy(pos);
      if (ahead.distanceTo(pos) > 1e-4) parcel.rotation.y = Math.atan2(ahead.x - pos.x, ahead.z - pos.z);
      pins.forEach(({ g, mat }, i) => {
        const on = clamp01((t - stopT[i] + 0.04) / 0.08);
        g.scale.setScalar(0.6 + 0.4 * on);
        k.accentEdge(mat, on);
      });
      root.rotation.y = -0.1 + tilt.x * 0.2;
      root.rotation.x = tilt.y * 0.06;
    },
  };
}

function buildBooking(k: Kit): Built {
  const root = new Group();
  const CW = 2.2, CH = 1.6, CT = 0.04;
  const calEdge = k.edgeMat();
  const cal = new Mesh(upright(k, CW, CH, CT, 0.08), [k.faceMat(k.face(880, 640, calendarEmpty)), calEdge]);
  cal.position.set(-0.35, 0.05, -0.4);
  root.add(cal);
  const slots: [number, number][] = [[1, 0], [3, 1], [5, 2], [2, 3], [4, 4]];
  const blocks = slots.map(([i, r], n) => {
    const [cx, cy, cw, ch] = calCell(i, r);
    const m = new Mesh(box(k, cw * CW * 0.86, ch * CH * 0.8, 0.06), n === 2 ? amber(k) : n % 2 ? k.inkMat() : amber(k));
    m.userData.to = new Vector3(-0.35 + (cx - 0.5) * CW, 0.05 + (1 - cy) * CH, -0.4 + CT + 0.03);
    m.userData.from = new Vector3(0.6 + n * 0.35, 1.6 + (n % 3) * 0.3, 1.4);
    root.add(m);
    return m;
  });
  // a round mirror on a small stand
  const mirror = new Group();
  const ring = new Mesh(k.track(new TorusGeometry(0.4, 0.035, 10, 48)), amber(k));
  const glass = new Mesh(k.track(new CylinderGeometry(0.39, 0.39, 0.02, 48)), k.edgeMat());
  glass.rotation.x = Math.PI / 2;
  const disc = new Group();
  disc.add(ring, glass);
  disc.position.y = 0.62;
  const stand = new Mesh(box(k, 0.5, 0.16, 0.3), k.edgeMat());
  stand.position.y = 0.08;
  mirror.add(disc, stand);
  mirror.position.set(1.3, 0, 0.35);
  mirror.rotation.y = -0.5;
  root.add(mirror);
  return {
    root,
    camera: { ...CAM_FRONT, pos: [1.8, 2.4, 7], look: [0.1, 0.8, 0] },
    frontLight: 0.7,
    shadow: { size: [4.8, 2.8], y: -0.01 },
    layout(p, tilt) {
      blocks.forEach((m, n) => {
        const t = ease(seg(p, n * 0.12, 0.45 + n * 0.12));
        m.position.lerpVectors(m.userData.from as Vector3, m.userData.to as Vector3, t);
        m.rotation.set((1 - t) * 0.6, (1 - t) * -0.8, (1 - t) * 0.4);
        m.visible = t > 0.001;
      });
      k.accentEdge(calEdge, ease(seg(p, 0.8, 1)));
      disc.rotation.y = (1 - ease(seg(p, 0, 0.6))) * 0.9;
      root.rotation.y = tilt.x * 0.22;
      root.rotation.x = tilt.y * 0.05;
    },
  };
}

function buildStay(k: Kit): Built {
  const root = new Group();
  const bed = new Group();
  const frame = new Mesh(box(k, 1.6, 0.26, 2.0), k.inkMat());
  frame.position.y = 0.13;
  const mattress = new Mesh(box(k, 1.5, 0.2, 1.9), k.edgeMat());
  mattress.position.y = 0.36;
  const head = new Mesh(box(k, 1.6, 0.75, 0.08), k.inkMat());
  head.position.set(0, 0.375, -1.0);
  bed.add(frame, mattress, head);
  const blanketMat = amber(k);
  const blanket = new Mesh(box(k, 1.54, 0.05, 1.15), blanketMat);
  const pillowGeo = box(k, 0.6, 0.13, 0.36);
  const pillows = [-0.37, 0.37].map((x) => {
    const m = new Mesh(pillowGeo, k.edgeMat());
    m.userData.x = x;
    bed.add(m);
    return m;
  });
  bed.add(blanket);
  root.add(bed);
  // the room key: an amber tag on a ring
  const key = new Group();
  const tag = new Mesh(k.track(slab(0.22, 0.5, 0.03, 0.06)), [k.faceMat(k.face(110, 250, (c, p, w, h) => {
    rr(c, 0, 0, w, h, 0, p.paper);
    rr(c, w * 0.15, h * 0.08, w * 0.7, h * 0.08, 6, p.accent);
    c.fillStyle = p.ink;
    c.font = `600 56px ${FONT.display}`;
    c.textAlign = "center";
    c.fillText("12", w / 2, h * 0.62);
  })), amber(k)]);
  const ring = new Mesh(k.track(new TorusGeometry(0.08, 0.014, 8, 24)), k.inkMat());
  ring.rotation.x = Math.PI / 2;
  ring.position.set(0, 0.02, -0.32);
  key.add(tag, ring);
  root.add(key);
  return {
    root,
    camera: { ...CAM_ANGLE, look: [0.1, 0.35, 0], zoom: 1.02 },
    frontLight: 0.6,
    shadow: { size: [3.6, 3.6], y: -0.01 },
    layout(p, tilt) {
      const b = ease(seg(p, 0, 0.5));
      blanket.position.set(lerp(1.7, 0, b), 0.485, 0.35);
      blanket.rotation.z = (1 - b) * -0.25;
      pillows.forEach((m, i) => {
        const t = ease(seg(p, 0.3 + i * 0.12, 0.7 + i * 0.12));
        m.position.set(m.userData.x as number, 0.53 + (1 - t) * 1.1, -0.68);
        m.rotation.y = (1 - t) * (i ? 0.6 : -0.6);
      });
      const kd = ease(seg(p, 0.65, 1));
      key.position.set(0.25, 0.48 + (1 - kd) * 1.4, 0.75);
      key.rotation.set(0, 0.5 + (1 - kd) * 1.4, 0);
      key.visible = kd > 0.001;
      root.position.x = -0.1;
      root.rotation.y = -0.35 + tilt.x * 0.2;
      root.rotation.x = tilt.y * 0.05;
    },
  };
}

export const pageScenes: Partial<Record<SceneVariant, (k: Kit) => Built>> = {
  "svc-web": buildWeb,
  "svc-app": buildApp,
  "svc-system": buildSystem,
  "ind-remeslnici": buildTrades,
  "ind-gastro": buildGastro,
  "ind-e-shopy": buildShop,
  "ind-prezentacni-weby": buildSections,
  "ind-realitni-makleri": buildRealty,
  "ind-autoservisy": buildCars,
  "ind-doprava-a-kuryri": buildRoute,
  "ind-salony-krasy": buildBooking,
  "ind-ubytovani": buildStay,
};
