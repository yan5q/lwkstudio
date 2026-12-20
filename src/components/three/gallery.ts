/**
 * The project gallery: finished projects as thin square panels in a curved row (brand: square
 * corners, 1px lines, Unbounded names, the project's accent as the rule over the name, warm
 * Blinds light on title cards).
 * Drag or swipe sideways to flip through them, click a side panel to bring it to the
 * front, click the front one to open the project. Vertical swipes still scroll the page.
 *
 * Render-on-demand like the other scenes: frames are drawn only while something moves.
 */
import {
  Color,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  Scene,
  Shape,
  ShapeGeometry,
  SRGBColorSpace,
  CanvasTexture,
  Texture,
  TextureLoader,
  Vector2,
  WebGLRenderer,
} from "three";
import type { Accent } from "@/data/site";
import { alpha, FONT_DISPLAY, FONT_MONO, paintBlinds, readBrand } from "@/components/projects/brand3d";

export interface GalleryItem {
  title: string;
  image: string | null;
  /** The project's accent (rule over the name). Tomato when missing. */
  accent?: Accent;
}

export interface GalleryHandle {
  goTo(index: number): void;
  resize(): void;
  refreshTheme(): void;
  dispose(): void;
}

interface Options {
  items: GalleryItem[];
  start: number;
  still: boolean;
  onActive(index: number): void;
  onSelect(index: number): void;
}

const ease = (t: number) => 1 - Math.pow(1 - t, 3);

const W = 3.2;
const H = 2; // 16:10, same as the card images
const DEPTH = 0.05;

function palette() {
  const b = readBrand();
  return {
    brand: b,
    card: b.surface,
    ink: b.fg,
    edge: b.line,
    shadow: alpha(b.charcoal, b.dark ? 0.6 : 0.2),
    bg: b.bg,
  };
}

/** Square panel outline (the shape kept as a Shape so the extrusion code stays the same). */
function rect(w: number, h: number) {
  const s = new Shape();
  s.moveTo(-w / 2, -h / 2);
  s.lineTo(w / 2, -h / 2);
  s.lineTo(w / 2, h / 2);
  s.lineTo(-w / 2, h / 2);
  s.lineTo(-w / 2, -h / 2);
  return s;
}

/** Title card for a project without a screenshot (and while the screenshot loads). */
function drawTitle(c: HTMLCanvasElement, title: string) {
  const p = palette();
  const ctx = c.getContext("2d")!;
  const w = c.width, h = c.height;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = p.card;
  ctx.fillRect(0, 0, w, h);
  paintBlinds(ctx, w * 0.4, 0, w * 0.6, h, p.brand, { bands: 8, fade: "left", strength: 0.85 });
  ctx.fillStyle = p.ink;
  const px = Math.round(h * 0.085);
  ctx.font = `600 ${px}px ${FONT_DISPLAY}`;
  ctx.letterSpacing = `${-px * 0.03}px`;
  ctx.textBaseline = "top";
  ctx.fillText(title.split(" - ")[0], w * 0.06, h * 0.08, w * 0.88);
  ctx.letterSpacing = "0px";
  ctx.strokeStyle = p.edge;
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, w - 2, h - 2);
}

function drawShadow(c: HTMLCanvasElement) {
  const ctx = c.getContext("2d")!;
  const w = c.width;
  ctx.clearRect(0, 0, w, w);
  const g = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  g.addColorStop(0, palette().shadow);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, w);
}

/** Show the top of the image at the card's aspect ratio, like object-fit: cover; object-position: top. */
function cover(tex: Texture) {
  const img = tex.image as { width: number; height: number };
  const ia = img.width / img.height, ca = W / H;
  tex.repeat.set(1, 1);
  tex.offset.set(0, 0);
  if (ia > ca) {
    tex.repeat.x = ca / ia;
    tex.offset.x = (1 - tex.repeat.x) / 2;
  } else {
    tex.repeat.y = ia / ca;
    tex.offset.y = 1 - tex.repeat.y;
  }
  tex.needsUpdate = true;
}


/* ---------- 3D headline ---------- */

const FONT = FONT_DISPLAY;

interface Headline {
  group: Group;
  glyphs: { mesh: Mesh; mat: MeshBasicMaterial }[];
  rule: Mesh;
  sub: { mesh: Mesh; mat: MeshBasicMaterial } | null;
  scrim: Mesh;
  scrimMat: MeshBasicMaterial;
  dispose(): void;
}

/** Bottom-of-card Charcoal fade so Paper text reads on any screenshot. */
function scrimTexture() {
  const ink = readBrand().charcoal;
  const c = document.createElement("canvas");
  c.width = 4;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, alpha(ink, 0));
  g.addColorStop(0.4, alpha(ink, 0));
  g.addColorStop(0.75, alpha(ink, 0.45));
  g.addColorStop(1, alpha(ink, 0.78));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 4, 256);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/**
 * The project name as a lower third: Paper Unbounded set tight, one plane per letter so the
 * letters can rise into place, a short rule in the project's accent above it and the project
 * type under it in Martian Mono.
 * Letters float a little in front of the card, so the tilt on hover gives real parallax.
 */
function buildHeadline(title: string, scrimGeo: ShapeGeometry, scrimTex: Texture, accent: string): Headline {
  const [name, ...rest] = title.split(" - ").map((t) => t.trim());
  const subtitle = rest.join(" - ");
  const px = 160;
  const track = -0.025 * px; // tight, like the page headings
  const font = `600 ${px}px ${FONT}`;
  const pad = 36; // room for the soft shadow around each letter
  const ctx0 = document.createElement("canvas").getContext("2d")!;
  ctx0.font = font;
  const chars = [...name];
  // advance of each letter, kerning kept by measuring prefixes
  const xs: number[] = [];
  let prefix = "";
  chars.forEach((ch, i) => {
    xs.push(ctx0.measureText(prefix).width + i * track);
    prefix += ch;
  });
  const totalW = ctx0.measureText(name).width + (chars.length - 1) * track;
  const widths = chars.map((ch) => ctx0.measureText(ch).width);

  // atlas: every letter in its own cell so neighbours never bleed into each other
  const cellH = Math.ceil(px * 1.3 + pad * 2);
  const base = Math.round(pad + px * 0.98);
  const cellW = widths.map((w) => Math.ceil(w + pad * 2));
  const c = document.createElement("canvas");
  c.width = Math.max(1, cellW.reduce((s, w) => s + w, 0));
  c.height = cellH;
  const ctx = c.getContext("2d")!;
  ctx.font = font;
  ctx.textBaseline = "alphabetic";
  const brand = readBrand();
  ctx.fillStyle = brand.paper;
  ctx.shadowColor = alpha(brand.charcoal, 0.32);
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 4;
  const cellX: number[] = [];
  let cx = 0;
  chars.forEach((ch, i) => {
    cellX.push(cx);
    ctx.fillText(ch, cx + pad, base);
    cx += cellW[i];
  });
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;

  // Fit the word inside the card
  const unit = Math.min(0.2 / px, (W * 0.8) / totalW); // world units per canvas px
  const gh = cellH * unit;

  const group = new Group();
  const glyphs: Headline["glyphs"] = [];
  const geos: PlaneGeometry[] = [];
  const mats: MeshBasicMaterial[] = [];
  chars.forEach((ch, i) => {
    if (ch.trim() === "") return;
    const gw = cellW[i] * unit;
    const geo = new PlaneGeometry(gw, gh);
    const uv = geo.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setX(k, (cellX[i] + (uv.getX(k) ? cellW[i] : 0)) / c.width);
    uv.needsUpdate = true;
    // origin on the baseline, at the letter's left edge
    geo.translate(gw / 2 - pad * unit, gh / 2 - (cellH - base) * unit, 0);
    geos.push(geo);
    const mat = new MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 });
    mats.push(mat);
    const mesh = new Mesh(geo, mat);
    mesh.renderOrder = 2; // always over the scrim
    mesh.position.x = xs[i] * unit;
    group.add(mesh);
    glyphs.push({ mesh, mat });
  });

  // short amber rule above the name, drawn from the left
  const capH = px * 0.72 * unit;
  const ruleGeo = new PlaneGeometry(0.16, 0.012);
  ruleGeo.translate(0.08, 0, 0);
  geos.push(ruleGeo);
  const ruleMat = new MeshBasicMaterial({ color: new Color(accent) });
  mats.push(ruleMat);
  const rule = new Mesh(ruleGeo, ruleMat);
  rule.renderOrder = 2;
  rule.position.set(0.004, capH + 0.075, 0);
  rule.scale.x = 0.0001;
  group.add(rule);

  // project type under the name
  let sub: Headline["sub"] = null;
  let subTex: CanvasTexture | null = null;
  if (subtitle) {
    const spx = 48;
    const sc = document.createElement("canvas");
    const sctx = sc.getContext("2d")!;
    const sfont = `400 ${spx}px ${FONT_MONO}`;
    const subText = subtitle.toUpperCase();
    sctx.font = sfont;
    sc.width = Math.ceil(sctx.measureText(subText).width + pad * 2);
    sc.height = Math.ceil(spx * 1.4 + pad * 2);
    sctx.font = sfont;
    sctx.fillStyle = brand.paper;
    sctx.shadowColor = alpha(brand.charcoal, 0.35);
    sctx.shadowBlur = 16;
    sctx.fillText(subText, pad, pad + spx);
    subTex = new CanvasTexture(sc);
    subTex.colorSpace = SRGBColorSpace;
    const su = Math.min(0.05 / spx, (W * 0.8) / sc.width);
    const sgeo = new PlaneGeometry(sc.width * su, sc.height * su);
    sgeo.translate((sc.width * su) / 2 - pad * su, -(sc.height * su) / 2 + pad * su, 0);
    geos.push(sgeo);
    const smat = new MeshBasicMaterial({ map: subTex, transparent: true, depthWrite: false, opacity: 0 });
    mats.push(smat);
    const smesh = new Mesh(sgeo, smat);
    smesh.renderOrder = 2;
    smesh.position.set(0.002, -0.045, 0);
    group.add(smesh);
    sub = { mesh: smesh, mat: smat };
  }

  const bottom = subtitle ? 0.24 : 0.17;
  group.position.set(-W / 2 + 0.2, -H / 2 + bottom, 0.04);

  const scrimMat = new MeshBasicMaterial({ map: scrimTex, transparent: true, depthWrite: false, opacity: 0 });
  const scrim = new Mesh(scrimGeo, scrimMat);
  scrim.position.z = 0.003;
  scrim.renderOrder = 1;

  return {
    group,
    glyphs,
    rule,
    sub,
    scrim,
    scrimMat,
    dispose() {
      tex.dispose();
      subTex?.dispose();
      mats.forEach((m) => m.dispose());
      geos.forEach((g) => g.dispose());
      scrimMat.dispose();
    },
  };
}

export function mountGallery(canvas: HTMLCanvasElement, opts: Options): GalleryHandle {
  const { items } = opts;
  const n = items.length;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, 0.1, 60);
  const root = new Group();
  scene.add(root);

  // One geometry for every panel; UVs remapped so the face spans 0..1.
  const geo = new ExtrudeGeometry(rect(W, H), { depth: DEPTH, bevelEnabled: false, curveSegments: 8 });
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + W / 2) / W, (pos.getY(i) + H / 2) / H);
  uv.needsUpdate = true;
  geo.translate(0, 0, -DEPTH);

  const shadowCanvas = document.createElement("canvas");
  shadowCanvas.width = shadowCanvas.height = 128;
  drawShadow(shadowCanvas);
  const shadowTex = new CanvasTexture(shadowCanvas);
  const shadowGeo = new PlaneGeometry(W * 1.3, 0.9);
  const shadowMat = new MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });

  const shadow = new Mesh(shadowGeo, shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0, -H / 2 - 0.06, 0.1);
  scene.add(shadow);

  const scrimGeo = new ShapeGeometry(rect(W, H), 1);
  {
    const sp = scrimGeo.attributes.position, su = scrimGeo.attributes.uv;
    for (let i = 0; i < su.count; i++) su.setXY(i, (sp.getX(i) + W / 2) / W, (sp.getY(i) + H / 2) / H);
    su.needsUpdate = true;
  }
  const scrimTex = scrimTexture();
  const accentOf = (i: number) => readBrand()[items[i].accent ?? "tomato"];
  let fontsReady = false;

  const edgeMat = new MeshBasicMaterial({ color: new Color(palette().edge) });
  const loader = new TextureLoader();
  loader.setCrossOrigin("anonymous");

  const panels = items.map((item, i) => {
    const titleCanvas = document.createElement("canvas");
    titleCanvas.width = 800;
    titleCanvas.height = 500;
    drawTitle(titleCanvas, item.title);
    const titleTex = new CanvasTexture(titleCanvas);
    titleTex.colorSpace = SRGBColorSpace;
    const face = new MeshBasicMaterial({ map: titleTex, color: new Color(1, 1, 1) });
    const mesh = new Mesh(geo, [face, edgeMat]);
    mesh.userData.index = i;
    const g = new Group();
    g.add(mesh);
    root.add(g);
    const panel = { g, mesh, face, titleCanvas, titleTex, photo: null as Texture | null, headline: null as Headline | null, reveal: 0 };
    if (item.image) {
      loader.load(
        item.image,
        (tex) => {
          if (disposed) return tex.dispose();
          tex.colorSpace = SRGBColorSpace;
          tex.anisotropy = aniso;
          cover(tex);
          panel.photo = tex;
          face.map = tex;
          face.needsUpdate = true;
          kick();
        },
        undefined,
        () => {}, // keep the title card
      );
    }
    return panel;
  });

  /* ---------- layout ---------- */

  let current = Math.max(0, Math.min(n - 1, opts.start));
  let target = current;
  let reported = Math.round(current);
  let spread = 1; // horizontal spacing, set from the aspect ratio
  const hover = { x: 0, y: 0, tx: 0, ty: 0 };

  function layout() {
    panels.forEach((p, i) => {
      const d = i - current;
      const near = Math.max(-1, Math.min(1, d));
      const far = d - near;
      const ad = Math.abs(d);
      p.g.position.set(near * W * 0.78 * spread + far * W * 0.32 * spread, 0, -Math.abs(near) * 1.5 - Math.abs(far) * 0.5);
      p.g.rotation.y = -near * 0.62;
      const front = Math.max(0, 1 - ad);
      p.mesh.rotation.x = hover.y * 0.12 * front;
      p.mesh.rotation.y = hover.x * 0.16 * front;
      const shade = 1 - Math.min(ad, 2.5) * 0.16;
      p.face.color.setScalar(shade);
      p.g.visible = ad < 3.5;

      const h = p.headline;
      if (!h) return;
      h.scrimMat.opacity = ease(Math.min(1, p.reveal * 1.6));
      h.scrim.visible = p.reveal > 0.001;
      const r = p.reveal;
      // amber rule draws first, letters rise one after another, then the project type
      h.rule.scale.x = Math.max(0.0001, ease(Math.min(1, r * 2.2)));
      const m = h.glyphs.length;
      h.glyphs.forEach(({ mesh, mat }, j) => {
        const t = Math.min(1, Math.max(0, r * 1.8 - 0.15 - (j / Math.max(1, m)) * 0.45));
        const e = ease(t);
        mesh.visible = t > 0.001;
        mat.opacity = e;
        mesh.position.y = -(1 - e) * 0.05;
        mesh.rotation.x = -(1 - e) * 0.35;
      });
      if (h.sub) {
        const e = ease(Math.min(1, Math.max(0, r * 2 - 1)));
        h.sub.mat.opacity = e * 0.78;
        h.sub.mesh.visible = e > 0.001;
        h.sub.mesh.position.y = -0.045 - (1 - e) * 0.02;
      }
      // a touch of parallax against the card on hover
      h.group.rotation.y = hover.x * 0.06;
      h.group.rotation.x = hover.y * 0.05;
    });
  }

  /** Reveal the front panel's headline once it has settled; hide the others. */
  function stepHeadlines(): boolean {
    let busy = false;
    const front = Math.round(target);
    panels.forEach((p, i) => {
      const want = i === front && Math.abs(i - current) < 0.3 && !dragging ? 1 : 0;
      if (want && !p.headline) {
        if (!fontsReady) return;
        p.headline = buildHeadline(items[i].title, scrimGeo, scrimTex, accentOf(i));
        p.mesh.add(p.headline.scrim, p.headline.group);
      }
      if (opts.still) p.reveal = want;
      else if (want > p.reveal) p.reveal = Math.min(1, p.reveal + 1 / 50);
      else if (want < p.reveal) p.reveal = Math.max(0, p.reveal - 1 / 10);
      if (p.reveal !== want) busy = true;
    });
    return busy;
  }

  function fit() {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    const aspect = w / h;
    camera.aspect = aspect;
    // The front panel takes about 82% of the width on a phone and 46% on a wide screen.
    const share = w < 640 ? 0.78 : w < 1024 ? 0.56 : 0.48;
    spread = w < 640 ? 0.92 : 1;
    const vfov = (camera.fov * Math.PI) / 180;
    const viewW = W / share;
    const distW = viewW / (2 * Math.tan(vfov / 2) * aspect);
    const distH = (H * 1.3) / (2 * Math.tan(vfov / 2));
    const dist = Math.max(distW, distH);
    camera.position.set(0, 0.35, dist);
    camera.lookAt(0, -0.05, 0);
    camera.updateProjectionMatrix();
  }

  /* ---------- loop ---------- */

  let raf = 0;
  let disposed = false;
  let dragging = false;

  function frame() {
    raf = 0;
    if (disposed) return;
    const k = opts.still ? 1 : 0.14;
    current += (target - current) * k;
    hover.x += (hover.tx - hover.x) * 0.1;
    hover.y += (hover.ty - hover.y) * 0.1;
    const idx = Math.round(current);
    if (idx !== reported) {
      reported = idx;
      opts.onActive(idx);
    }
    const revealing = stepHeadlines();
    layout();
    renderer.render(scene, camera);
    const moving =
      revealing ||
      Math.abs(target - current) > 0.0005 || Math.abs(hover.tx - hover.x) > 0.001 || Math.abs(hover.ty - hover.y) > 0.001;
    if (moving || dragging) kick();
    else current = target;
  }
  function kick() {
    if (!raf && !disposed) raf = requestAnimationFrame(frame);
  }

  /* ---------- input ---------- */

  const ray = new Raycaster();
  const ndc = new Vector2();
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  function pick(e: PointerEvent): number | null {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(panels.map((p) => p.mesh), false)[0];
    return hit ? (hit.object.userData.index as number) : null;
  }

  let downX = 0, downTarget = 0, moved = 0, lastX = 0, lastT = 0, vel = 0, pid = -1;
  const pxPerCard = () => canvas.clientWidth * 0.45;

  function onDown(e: PointerEvent) {
    if (e.button !== 0) return;
    pid = e.pointerId;
    downX = lastX = e.clientX;
    lastT = performance.now();
    downTarget = target;
    moved = 0;
    vel = 0;
  }
  function onMove(e: PointerEvent) {
    if (pid === e.pointerId) {
      const dx = e.clientX - downX;
      moved = Math.max(moved, Math.abs(dx));
      if (moved > 6) {
        if (!dragging) {
          dragging = true;
          canvas.setPointerCapture(pid);
          canvas.style.cursor = "grabbing";
        }
        const now = performance.now();
        vel = (e.clientX - lastX) / Math.max(1, now - lastT);
        lastX = e.clientX;
        lastT = now;
        target = Math.max(-0.35, Math.min(n - 0.65, downTarget - dx / pxPerCard()));
        kick();
      }
      return;
    }
    if (!fine) return;
    const r = canvas.getBoundingClientRect();
    hover.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
    hover.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
    canvas.style.cursor = pick(e) !== null ? "pointer" : "grab";
    kick();
  }
  function onUp(e: PointerEvent) {
    if (pid !== e.pointerId) return;
    pid = -1;
    if (dragging) {
      dragging = false;
      canvas.style.cursor = "grab";
      const flick = Math.abs(vel) > 0.4 ? -Math.sign(vel) : 0;
      const base = Math.abs(target - downTarget) < 0.5 && flick ? Math.round(downTarget) + flick : Math.round(target);
      target = Math.max(0, Math.min(n - 1, base));
      kick();
      return;
    }
    const hit = pick(e);
    if (hit === null) return;
    if (hit === Math.round(target)) opts.onSelect(hit);
    else {
      target = hit;
      kick();
    }
  }
  function onCancel(e: PointerEvent) {
    if (pid !== e.pointerId) return;
    pid = -1;
    dragging = false;
    target = Math.max(0, Math.min(n - 1, Math.round(target)));
    kick();
  }
  function onLeave() {
    hover.tx = hover.ty = 0;
    kick();
  }

  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onCancel);
  canvas.addEventListener("pointerleave", onLeave);
  canvas.style.cursor = "grab";

  fit();
  layout();
  renderer.render(scene, camera);
  // Redraw title cards once the web font is in
  const fontsDone = () => {
    fontsReady = true;
    kick();
  };
  if (document.fonts) {
    // make sure the medium face is loaded before letters are cut from it
    Promise.all([document.fonts.load(`600 160px ${FONT}`), document.fonts.load(`400 48px ${FONT_MONO}`)]).then(fontsDone, fontsDone);
  } else fontsDone();
  document.fonts?.ready.then(() => {
    if (disposed) return;
    panels.forEach((p, i) => {
      drawTitle(p.titleCanvas, items[i].title);
      p.titleTex.needsUpdate = true;
    });
    kick();
  });

  return {
    goTo(i) {
      target = Math.max(0, Math.min(n - 1, i));
      kick();
    },
    resize() {
      fit();
      kick();
    },
    refreshTheme() {
      edgeMat.color.set(palette().edge);
      drawShadow(shadowCanvas);
      shadowTex.needsUpdate = true;
      panels.forEach((p, i) => {
        drawTitle(p.titleCanvas, items[i].title);
        p.titleTex.needsUpdate = true;
      });
      kick();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onCancel);
      canvas.removeEventListener("pointerleave", onLeave);
      panels.forEach((p) => {
        p.face.dispose();
        p.titleTex.dispose();
        p.photo?.dispose();
        p.headline?.dispose();
      });
      scrimGeo.dispose();
      scrimTex.dispose();
      geo.dispose();
      edgeMat.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      renderer.dispose();
    },
  };
}
