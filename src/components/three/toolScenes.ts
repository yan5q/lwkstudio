/**
 * 3D scenes for the two free tools, in the Lowkey paper language: square sheets,
 * hairline edges, one accent from the theme.
 *
 *   leads  "Kolik vás stojí starý web": inquiries come off your website onto a pile;
 *          the ones an old site loses slip off the desk with an amber edge
 *   audit  the free web audit: a phone shows the audited page (Lighthouse's own phone
 *          screenshot), four paper bars rise to the scores
 *
 * Both are driven by React data (progress stays at 1); with reduced motion they jump
 * straight to the end state.
 */
import { BoxGeometry, Group, Mesh, MeshStandardMaterial, PlaneGeometry } from "three";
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
  readPalette,
  rr,
  slab,
} from "./scenes";


const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function upright(k: Kit, w: number, h: number, t: number, r: number) {
  const g = slab(w, h, t, r);
  g.rotateX(Math.PI / 2);
  g.translate(0, h / 2, 0);
  return k.track(g);
}

/* ---------- leads ---------- */

export interface LeadsData {
  /** how many of the sheets an old site loses, 0..LEAD_SHEETS */
  lost: number;
}
export const LEAD_SHEETS = 10;

function drawInquiry(c: Ctx, p: Palette, w: number, h: number) {
  page(c, p, w, h);
  const pad = w * 0.1;
  rr(c, pad, h * 0.14, h * 0.18, h * 0.18, 8, p.accent);
  rr(c, pad + h * 0.26, h * 0.16, w * 0.4, h * 0.07, 6, p.ink);
  rr(c, pad + h * 0.26, h * 0.27, w * 0.25, h * 0.05, 6, p.line);
  for (let i = 0; i < 3; i++) rr(c, pad, h * 0.48 + i * h * 0.13, (w - pad * 2) * (i === 2 ? 0.55 : 0.9), h * 0.05, 6, p.line);
}

function buildLeads(k: Kit): Built {
  const root = new Group();
  // your website, lying on the desk
  const siteEdge = k.edgeMat();
  const site = new Mesh(k.track(slab(2.1, 1.38, 0.04, 0.1)), [k.faceMat(k.face(960, 630, drawSite("hero"))), siteEdge]);
  site.position.set(-1.05, 0, -0.35);
  site.rotation.y = 0.08;
  root.add(site);

  const face = k.face(420, 290, drawInquiry);
  const geo = k.track(slab(0.66, 0.46, 0.014, 0.04));
  const jitter = [0.06, -0.05, 0.1, -0.08, 0.03, -0.11, 0.07, -0.02, 0.09, -0.06];
  const sheets = Array.from({ length: LEAD_SHEETS }, (_, i) => {
    const mat = k.faceMat(face);
    const edge = k.edgeMat();
    mat.transparent = edge.transparent = true;
    const m = new Mesh(geo, [mat, edge]);
    root.add(m);
    return { m, mat, edge, i, shown: 0, target: 0, rot: jitter[i] };
  });
  let lost = 0;

  return {
    root,
    camera: { pos: [3.2, 5.0, 6.4], look: [0.35, -0.05, 0.25], fov: 28, zoom: 1.5 },
    frontLight: 0.45,
    shadow: { size: [5.4, 3.6], y: -0.02 },
    update(d) {
      lost = Math.max(0, Math.min(LEAD_SHEETS - 1, Math.round((d as LeadsData).lost)));
      // the top of the pile goes first
      sheets.forEach((s) => (s.target = s.i >= LEAD_SHEETS - lost ? 1 : 0));
    },
    layout(p, tilt) {
      let moving = false;
      const appear = ease(p);
      const kept = LEAD_SHEETS - lost;
      let lostIndex = 0;
      sheets.forEach((s) => {
        s.shown += (s.target - s.shown) * 0.12;
        if (Math.abs(s.target - s.shown) > 0.002) moving = true;
        const t = ease(clamp01(s.shown));
        // on the pile
        const px = 0.95, py = 0.02 + Math.min(s.i, kept) * 0.03, pz = 0.55;
        // slipping off the front edge of the desk, fanned out
        const j = s.target ? lostIndex++ : 0;
        const lx = 1.75 + j * 0.3, ly = -0.15 - j * 0.16, lz = 0.75 + j * 0.22 + (j % 2) * 0.12;
        s.m.position.set(lerp(px, lx, t), lerp(py, ly, t) + (1 - appear) * (1.2 + s.i * 0.08), lerp(pz, lz, t));
        s.m.rotation.set(t * (0.9 + (j % 3) * 0.2), s.rot + t * (0.5 - j * 0.15), t * 0.35 * (j % 2 ? 1 : -1));
        s.mat.opacity = s.edge.opacity = lerp(1, 0.8, t) * clamp01(appear * 1.5 - s.i * 0.05);
        k.accentEdge(s.edge, t);
      });
      k.accentEdge(siteEdge, 0);
      root.rotation.y = -0.2 + tilt.x * 0.18;
      root.rotation.x = tilt.y * 0.05;
      return moving;
    },
  };
}

/* ---------- audit ---------- */

export interface AuditSceneData {
  /** "idle" before a run, "loading" while it runs, "done" with results */
  phase: "idle" | "loading" | "done";
  /** the audited page as a phone showed it, already loaded */
  screenshot: HTMLImageElement | null;
  /** performance, seo, accessibility, best practices; 0..100 or null */
  scores: (number | null)[];
}

const PHONE_W = 400, PHONE_H = 820;

function drawShot(img: HTMLImageElement | null) {
  return (c: Ctx, p: Palette, w: number, h: number) => {
    if (!img) return drawPhone(c, p, w, h);
    c.fillStyle = p.ink;
    c.fillRect(0, 0, w, h);
    const s = w * 0.06, sw = w - 2 * s, sh = h - 2 * s;
    c.save();
    c.beginPath();
    c.rect(s, s, sw, sh);
    c.clip();
    c.fillStyle = p.paper;
    c.fillRect(s, s, sw, sh);
    // fit the width, keep the top of the page
    const scale = sw / img.naturalWidth;
    c.drawImage(img, s, s, sw, Math.min(sh, img.naturalHeight * scale));
    c.restore();
  };
}

const stateColor = (score: number | null, p: Palette, bad: string) =>
  score == null ? p.line : score >= 90 ? p.positive : score >= 50 ? p.accent : bad;

function buildAudit(k: Kit): Built {
  const root = new Group();
  const phoneEdge = k.edgeMat();
  const screen = k.face(PHONE_W, PHONE_H, drawShot(null));
  const phone = new Mesh(upright(k, 0.92, 1.88, 0.09, 0.14), [k.faceMat(screen), phoneEdge]);
  phone.position.set(-0.7, 0, 0);
  phone.rotation.y = 0.32;
  root.add(phone);

  // the scan line that runs down the screen while the audit is measuring
  const scanMat = k.material(new MeshStandardMaterial({ color: readPalette().accent, emissive: readPalette().accent, emissiveIntensity: 0.4, transparent: true }));
  const scan = new Mesh(k.track(new PlaneGeometry(0.8, 0.025)), scanMat);
  scan.position.z = 0.05;
  phone.add(scan);
  scan.visible = false;

  // four score bars on a paper base
  const base = new Mesh(k.track(slab(1.7, 0.7, 0.04, 0.06)), [k.faceMat(k.face(64, 64, page)), k.edgeMat()]);
  base.position.set(0.75, 0, 0.1);
  root.add(base);
  const barGeo = k.track(new BoxGeometry(0.26, 1, 0.26));
  barGeo.translate(0, 0.5, 0);
  const capGeo = k.track(new BoxGeometry(0.27, 0.05, 0.27));
  const bars = [0, 1, 2, 3].map((i) => {
    const body = new Mesh(barGeo, k.edgeMat());
    const capMat = k.material(new MeshStandardMaterial({ color: readPalette().line, roughness: 0.6 }));
    const cap = new Mesh(capGeo, capMat);
    body.position.set(0.21 + i * 0.36, 0.04, 0.1);
    cap.position.set(0.21 + i * 0.36, 0.04, 0.1);
    root.add(body, cap);
    return { body, cap, capMat, target: 0, shown: 0, score: null as number | null };
  });

  let phase: AuditSceneData["phase"] = "idle";
  let img: HTMLImageElement | null = null;
  let scanT = 0;
  let palette = readPalette();
  const bad = () => getComputedStyle(document.documentElement).getPropertyValue("--destructive").trim() || "#B83218";
  const paintCaps = () => bars.forEach((b) => b.capMat.color.set(stateColor(b.score, palette, bad())));

  return {
    root,
    camera: { pos: [1.6, 2.6, 6.6], look: [0.05, 0.85, 0], fov: 28, zoom: 1.25 },
    frontLight: 0.75,
    shadow: { size: [4.6, 2.4], y: -0.01 },
    theme(p) {
      palette = p;
      scanMat.color.set(p.accent);
      scanMat.emissive.set(p.accent);
      paintCaps();
    },
    update(d) {
      const data = d as AuditSceneData;
      phase = data.phase;
      if (data.screenshot !== img) {
        img = data.screenshot;
        screen.draw = drawShot(img);
        screen.paint(palette);
      }
      bars.forEach((b, i) => {
        b.score = phase === "done" ? data.scores[i] ?? null : null;
        b.target = b.score == null ? 0 : b.score / 100;
      });
      paintCaps();
    },
    layout(p, tilt) {
      let moving = false;
      const e = ease(p);
      bars.forEach((b, i) => {
        b.shown += (b.target - b.shown) * (0.07 + i * 0.01);
        if (Math.abs(b.target - b.shown) > 0.001) moving = true;
        const h = 0.04 + 1.5 * b.shown * e;
        b.body.scale.y = h;
        b.cap.position.y = 0.04 + h + 0.025;
      });
      if (phase === "loading") {
        scanT = (scanT + 0.012) % 1;
        scan.visible = true;
        scan.position.y = 1.88 * (0.92 - 0.84 * scanT);
        scanMat.opacity = Math.sin(scanT * Math.PI);
        moving = true;
      } else scan.visible = false;
      k.accentEdge(phoneEdge, phase === "done" ? 1 : 0);
      root.rotation.y = -0.12 + tilt.x * 0.2;
      root.rotation.x = tilt.y * 0.05;
      return moving;
    },
  };
}

export const toolScenes: Partial<Record<SceneVariant, (k: Kit) => Built>> = {
  leads: buildLeads,
  audit: buildAudit,
};
