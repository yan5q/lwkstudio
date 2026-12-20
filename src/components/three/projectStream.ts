/**
 * The /projects scroll: every project is a stack of flat layers (back sheet lit by the Blinds,
 * an outline in the project's accent, the screenshot in a browser frame, tech tags, the name
 * plate in Unbounded, the kind chip and the maker's tile). Far away the layers lie on top of
 * each other; as a project scrolls into the middle of the screen they pull apart in depth, so
 * you see it in layers, then they close up again and the stack flies past the camera while the
 * next one arrives from the distance.
 *
 * Brand: square corners, 1px lines, Paper/Charcoal/Surface from the CSS tokens, one accent per
 * project, warm Blinds light on the back sheet. Colours are re-read on theme change.
 *
 * The scene knows nothing about scrolling: the page passes a float position (0 = first project
 * in focus, 1 = second, ...) and the scene draws that moment. Frames are drawn only while
 * something moves.
 */
import {
  CanvasTexture,
  Group,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  Scene,
  SRGBColorSpace,
  Vector2,
  WebGLRenderer,
} from "three";
import type { Accent } from "@/data/site";
import { alpha, FONT_DISPLAY, FONT_MONO, inkOn, paintBlinds, readBrand, type Brand3D } from "@/components/projects/brand3d";

export interface StreamItem {
  title: string;
  kind: string;
  image: string | null;
  url: string | null;
  technologies: string[];
  accent: Accent;
  /** Maker's tile: two letters on the person's accent ("DŘ"), or the studio on charcoal. */
  maker: { text: string; accent: Accent | "charcoal" };
}

export interface StreamHandle {
  /** Position in projects; wraps around when `loop` is set. */
  setPosition(p: number, loop: boolean): void;
  resize(): void;
  refreshTheme(): void;
  dispose(): void;
}

interface Options {
  items: StreamItem[];
  onSelect(index: number): void;
}

// Screenshot size in world units (16:10 plus the browser bar)
const W = 3.2;
const BAR = 0.16;
const H = 2 + BAR;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

type Palette = Brand3D;
const palette = readBrand;

/** 1px-looking hairline around a canvas (2 canvas px at our density). */
function hairline(ctx: CanvasRenderingContext2D, c: HTMLCanvasElement, color: string, lw = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.strokeRect(lw / 2, lw / 2, c.width - lw, c.height - lw);
}

/** A canvas with a texture on it, sized in world units at `ppu` pixels per unit. */
function surface(w: number, h: number, ppu: number) {
  const c = document.createElement("canvas");
  c.width = Math.round(w * ppu);
  c.height = Math.round(h * ppu);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return { c, ctx: c.getContext("2d")!, tex, w, h };
}

type Surface = ReturnType<typeof surface>;

interface Layer {
  mesh: Mesh;
  mat: MeshBasicMaterial;
  /** Depth when the stack is fully opened up. */
  z: number;
  /** Small sideways drift while opening, so layers fan out instead of only moving forward. */
  dx: number;
  dy: number;
  /** Rest position on the stack. */
  x: number;
  y: number;
  shadow?: { mesh: Mesh; mat: MeshBasicMaterial };
  draw?(p: Palette): void;
  surface?: Surface;
}

interface Stack {
  group: Group;
  inner: Group;
  layers: Layer[];
  hit: Mesh;
  opacity: number;
  dispose(): void;
}

function shadowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const tex = new CanvasTexture(c);
  const draw = (p: Palette) => {
    const ctx = c.getContext("2d")!;
    ctx.clearRect(0, 0, 128, 128);
    // a soft square blur: stacked inset squares with low alpha
    const ink = alpha(p.charcoal, p.dark ? 0.05 : 0.03);
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = ink;
      ctx.fillRect(6 + i * 2.6, 6 + i * 2.6, 116 - i * 5.2, 116 - i * 5.2);
    }
    tex.needsUpdate = true;
  };
  return { tex, draw };
}

export function mountStream(canvas: HTMLCanvasElement, opts: Options): StreamHandle {
  const { items } = opts;
  const n = items.length;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 80);
  camera.position.set(0, 0, 9);
  const world = new Group();
  scene.add(world);

  let pal = palette();
  const shadow = shadowTexture();
  shadow.draw(pal);
  const ppu = Math.min(window.devicePixelRatio, 2) > 1 ? 420 : 300;
  const disposables: { dispose(): void }[] = [shadow.tex];
  const unit = new PlaneGeometry(1, 1);
  disposables.push(unit);
  let disposed = false;

  function plane(s: Surface | null, w: number, h: number, color?: string) {
    const mat = new MeshBasicMaterial({ transparent: true, depthWrite: false });
    if (s) {
      s.tex.anisotropy = aniso;
      mat.map = s.tex;
    } else if (color) mat.color.set(color);
    const mesh = new Mesh(unit, mat);
    mesh.scale.set(w, h, 1);
    disposables.push(mat);
    if (s) disposables.push(s.tex);
    return { mesh, mat };
  }

  function withShadow(layer: Layer, w: number, h: number, spread = 1.12) {
    const mat = new MeshBasicMaterial({ map: shadow.tex, transparent: true, depthWrite: false });
    const mesh = new Mesh(unit, mat);
    mesh.scale.set(w * spread, h * spread, 1);
    disposables.push(mat);
    layer.shadow = { mesh, mat };
    return layer;
  }

  const stacks: Stack[] = items.map((item, index) => {
    const group = new Group();
    const inner = new Group();
    group.add(inner);
    world.add(group);
    const layers: Layer[] = [];

    /* 0: back sheet with the project number, warm Blinds light falling in from the right */
    {
      const w = W + 0.9, h = H + 0.8;
      const s = surface(w, h, ppu * 0.5);
      const { mesh, mat } = plane(s, w, h);
      const draw = (p: Palette) => {
        const { ctx, c } = s;
        ctx.clearRect(0, 0, c.width, c.height);
        ctx.fillStyle = p.surface;
        ctx.fillRect(0, 0, c.width, c.height);
        paintBlinds(ctx, c.width * 0.42, 0, c.width * 0.58, c.height, p, { bands: 9, fade: "left", strength: p.dark ? 0.55 : 0.75 });
        hairline(ctx, c, p.line);
        ctx.fillStyle = p.muted;
        ctx.font = `400 ${Math.round(c.height * 0.04)}px ${FONT_MONO}`;
        ctx.textBaseline = "top";
        ctx.fillText(String(index + 1).padStart(2, "0") + " / " + String(n).padStart(2, "0"), c.width * 0.035, c.height * 0.035);
        s.tex.needsUpdate = true;
      };
      layers.push({ mesh, mat, z: -1.1, dx: -0.18, dy: 0.1, x: 0.05, y: 0.05, draw, surface: s });
    }

    /* 1: outline in the project's accent */
    {
      const w = W + 0.36, h = H + 0.36;
      const s = surface(w, h, ppu * 0.4);
      const { mesh, mat } = plane(s, w, h);
      const draw = (p: Palette) => {
        const { ctx, c } = s;
        ctx.clearRect(0, 0, c.width, c.height);
        hairline(ctx, c, p[item.accent], Math.max(3, Math.round(c.width * 0.003)));
        s.tex.needsUpdate = true;
      };
      layers.push({ mesh, mat, z: -0.5, dx: -0.08, dy: 0.05, x: 0, y: 0, draw, surface: s });
    }

    /* 2: screenshot in a browser frame */
    let photo: HTMLImageElement | null = null;
    {
      const s = surface(W, H, ppu);
      const { mesh, mat } = plane(s, W, H);
      const host = (() => {
        try {
          return item.url ? new URL(item.url).host.replace(/^www\./, "") : "";
        } catch {
          return "";
        }
      })();
      const draw = (p: Palette) => {
        const { ctx, c } = s;
        const k = c.width / W;
        const bar = BAR * k;
        ctx.clearRect(0, 0, c.width, c.height);
        ctx.fillStyle = p.surface;
        ctx.fillRect(0, 0, c.width, c.height);
        // browser bar: three small squares, the host in mono
        ctx.fillStyle = p.secondary;
        ctx.fillRect(0, 0, c.width, bar);
        ctx.fillStyle = p.line;
        for (let i = 0; i < 3; i++) {
          const sq = bar * 0.24;
          ctx.fillRect(bar * 0.5 + i * bar * 0.42, bar / 2 - sq / 2, sq, sq);
        }
        if (host) {
          ctx.fillStyle = p.muted;
          ctx.font = `400 ${Math.round(bar * 0.36)}px ${FONT_MONO}`;
          ctx.textBaseline = "middle";
          ctx.textAlign = "center";
          ctx.fillText(host.toUpperCase(), c.width / 2, bar / 2 + 1);
          ctx.textAlign = "left";
        }
        ctx.fillStyle = p.line;
        ctx.fillRect(0, bar - 2, c.width, 2);
        const ih = c.height - bar;
        if (photo) {
          // object-fit: cover; object-position: top
          const ia = photo.naturalWidth / photo.naturalHeight, ca = c.width / ih;
          let sw = photo.naturalWidth, sh = photo.naturalHeight, sx = 0;
          if (ia > ca) {
            sw = sh * ca;
            sx = (photo.naturalWidth - sw) / 2;
          } else sh = sw / ca;
          ctx.drawImage(photo, sx, 0, sw, sh, 0, bar, c.width, ih);
        } else {
          // no screenshot: the name set big on Surface, the Blinds behind it
          ctx.fillStyle = p.surface;
          ctx.fillRect(0, bar, c.width, ih);
          paintBlinds(ctx, c.width * 0.35, bar, c.width * 0.65, ih, p, { bands: 7, fade: "left", strength: 0.9 });
          ctx.fillStyle = p.fg;
          ctx.font = `600 ${Math.round(ih * 0.12)}px ${FONT_DISPLAY}`;
          ctx.textBaseline = "top";
          ctx.letterSpacing = `${-Math.round(ih * 0.12) * 0.03}px`;
          ctx.fillText(item.title.split(" - ")[0], c.width * 0.06, bar + ih * 0.09, c.width * 0.86);
          ctx.letterSpacing = "0px";
        }
        hairline(ctx, c, p.line);
        s.tex.needsUpdate = true;
      };
      const layer = withShadow({ mesh, mat, z: 0, dx: 0, dy: 0, x: 0, y: 0, draw, surface: s }, W, H);
      layers.push(layer);
      if (item.image) {
        const img = new Image();
        img.decoding = "async";
        img.crossOrigin = "anonymous";
        img.onload = () => {
          if (disposed) return;
          photo = img;
          layer.draw!(pal);
          kick();
        };
        img.src = item.image;
      }
    }

    /* 3: tech tags, a column hanging off the right edge (square, mono, 1px line) */
    {
      const techs = item.technologies.slice(0, 4);
      techs.forEach((t, i) => {
        const label = t.toUpperCase();
        const h = 0.22;
        const font = `400 ${Math.round(h * ppu * 0.36)}px ${FONT_MONO}`;
        const m = document.createElement("canvas").getContext("2d")!;
        m.font = font;
        const w = Math.min(1.7, m.measureText(label).width / ppu + 0.3);
        const s = surface(w, h, ppu);
        const { mesh, mat } = plane(s, w, h);
        const draw = (p: Palette) => {
          const { ctx, c } = s;
          ctx.clearRect(0, 0, c.width, c.height);
          ctx.fillStyle = p.surface;
          ctx.fillRect(0, 0, c.width, c.height);
          hairline(ctx, c, p.line);
          ctx.fillStyle = p.fg;
          ctx.font = font;
          ctx.textBaseline = "middle";
          ctx.fillText(label, c.height * 0.6, c.height / 2 + 1, c.width - c.height);
          s.tex.needsUpdate = true;
        };
        const x = W / 2 + 0.05 - w / 2 + (i % 2) * 0.16;
        const y = H / 2 - 0.42 - i * 0.32;
        layers.push(withShadow({ mesh, mat, z: 0.55 + i * 0.12, dx: 0.32 + i * 0.05, dy: 0.04, x, y, draw, surface: s }, w, h, 1.3));
      });
    }

    /* 4: name plate in Unbounded, overlapping the bottom-left corner */
    {
      const name = item.title.split(" - ")[0].trim();
      const h = 0.5;
      let px = h * ppu * 0.4;
      const fontOf = (size: number) => `600 ${size}px ${FONT_DISPLAY}`;
      const m = document.createElement("canvas").getContext("2d")!;
      m.font = fontOf(px);
      m.letterSpacing = `${-px * 0.03}px`;
      let tw = m.measureText(name).width;
      const maxW = W * 0.82;
      const padX = h * ppu * 0.4;
      if (tw + padX * 2 > maxW * ppu) {
        px *= (maxW * ppu - padX * 2) / tw;
        tw = maxW * ppu - padX * 2;
      }
      const w = (tw + padX * 2) / ppu;
      const s = surface(w, h, ppu);
      const { mesh, mat } = plane(s, w, h);
      const draw = (p: Palette) => {
        const { ctx, c } = s;
        ctx.clearRect(0, 0, c.width, c.height);
        ctx.fillStyle = p.fg;
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.fillStyle = p.bg;
        ctx.font = fontOf(px);
        ctx.textBaseline = "middle";
        ctx.letterSpacing = `${-px * 0.03}px`;
        ctx.fillText(name, padX, c.height / 2 + px * 0.06);
        ctx.letterSpacing = "0px";
        s.tex.needsUpdate = true;
      };
      const x = -W / 2 + w / 2 - 0.22;
      const y = -H / 2 + 0.06;
      layers.push(withShadow({ mesh, mat, z: 1.05, dx: -0.3, dy: -0.12, x, y, draw, surface: s }, w, h, 1.2));
    }

    /* 5: kind chip in the project's accent, top-left (charcoal tile + mono label) */
    {
      const h = 0.26;
      const label = item.kind.toUpperCase();
      const font = `400 ${Math.round(h * ppu * 0.36)}px ${FONT_MONO}`;
      const m = document.createElement("canvas").getContext("2d")!;
      m.font = font;
      const w = m.measureText(label).width / ppu + h * 1.55;
      const s = surface(w, h, ppu);
      const { mesh, mat } = plane(s, w, h);
      const draw = (p: Palette) => {
        const { ctx, c } = s;
        ctx.clearRect(0, 0, c.width, c.height);
        ctx.fillStyle = p[item.accent];
        ctx.fillRect(0, 0, c.width, c.height);
        const t = c.height * 0.62, o = (c.height - t) / 2;
        ctx.fillStyle = p.charcoal;
        ctx.fillRect(o, o, t, t);
        ctx.fillStyle = p[item.accent];
        const d = t * 0.3;
        ctx.fillRect(o + (t - d) / 2, o + (t - d) / 2, d, d);
        ctx.fillStyle = inkOn(p, item.accent);
        ctx.font = font;
        ctx.textBaseline = "middle";
        ctx.fillText(label, o * 2 + t, c.height / 2 + 1);
        s.tex.needsUpdate = true;
      };
      const x = -W / 2 + w / 2 + 0.12;
      const y = H / 2 + 0.06;
      layers.push(withShadow({ mesh, mat, z: 1.4, dx: -0.12, dy: 0.22, x, y, draw, surface: s }, w, h, 1.3));
    }

    /* 6: maker's tile, a small square in the person's accent at the bottom-right */
    {
      const h = 0.34;
      const s = surface(h, h, ppu);
      const { mesh, mat } = plane(s, h, h);
      const draw = (p: Palette) => {
        const { ctx, c } = s;
        const a = item.maker.accent;
        ctx.clearRect(0, 0, c.width, c.height);
        ctx.fillStyle = a === "charcoal" ? p.charcoal : p[a];
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.fillStyle = a === "charcoal" || a === "cobalt" ? p.paper : p.charcoal;
        ctx.font = `600 ${Math.round(c.height * (item.maker.text.length > 2 ? 0.26 : 0.34))}px ${FONT_DISPLAY}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(item.maker.text, c.width / 2, c.height / 2 + c.height * 0.03);
        ctx.textAlign = "left";
        s.tex.needsUpdate = true;
      };
      const x = W / 2 - h / 2 - 0.1;
      const y = -H / 2 - 0.02;
      layers.push(withShadow({ mesh, mat, z: 0.85, dx: 0.18, dy: -0.16, x, y, draw, surface: s }, h, h, 1.3));
    }

    layers.forEach((l, i) => {
      l.mesh.renderOrder = index * 100 + i * 2 + 1;
      if (l.shadow) {
        l.shadow.mesh.renderOrder = index * 100 + i * 2;
        inner.add(l.shadow.mesh);
      }
      inner.add(l.mesh);
      l.draw?.(pal);
    });

    // invisible hit target over the screenshot
    const hitMat = new MeshBasicMaterial({ visible: false });
    disposables.push(hitMat);
    const hit = new Mesh(unit, hitMat);
    hit.scale.set(W + 0.6, H + 0.6, 1);
    hit.userData.index = index;
    inner.add(hit);

    return { group, inner, layers, hit, opacity: 1, dispose() {} };
  });

  /* ---------- layout ---------- */

  let pos = 0;
  let looping = false;
  let aspect = 1;
  let phone = false;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

  function place() {
    stacks.forEach((s, i) => {
      let d = pos - i;
      if (looping && n > 0) {
        d = ((d % n) + n) % n;
        if (d >= n / 2) d -= n;
      }
      // d < 0: still coming, d > 0: going past
      const ad = Math.abs(d);
      const visible = d > -1.25 && d < 0.95;
      s.group.visible = visible;
      if (!visible) return;

      const open = 1 - smooth(0.06, 0.62, ad); // layers apart
      const opacity = d > 0 ? 1 - smooth(0.3, 0.72, d) : 1 - smooth(0.7, 1.2, -d);
      s.opacity = opacity;

      // path: arrive from deep and slightly left/below, leave up and towards the camera
      const z = d < 0 ? d * 11 : d * 2.2;
      const x = d < 0 ? d * -1.6 : d * -0.5;
      const y = d < 0 ? d * 0.9 : d * 4.6;
      s.group.position.set(x, y, z);
      s.group.userData.z = z;
      // turn: the stack shows its depth at an angle that keeps changing while you scroll
      s.group.rotation.set(
        -0.18 + (d > 0 ? d * 0.9 : d * 0.35) + pointer.y * 0.06,
        0.42 - d * (d > 0 ? 1.05 : 0.55) + pointer.x * 0.1,
        d * -0.12,
      );

      s.layers.forEach((l) => {
        const k = open;
        l.mesh.position.set(l.x + l.dx * k, l.y + l.dy * k, l.z * k * 1.25 + l.z * 0.02);
        l.mat.opacity = opacity;
        if (l.shadow) {
          // the shadow falls on the layer behind: further and softer the higher the layer floats
          const lift = Math.max(0, l.z) * k;
          l.shadow.mesh.position.set(
            l.mesh.position.x + 0.03 + lift * 0.05,
            l.mesh.position.y - 0.05 - lift * 0.07,
            l.mesh.position.z - 0.01 - lift * 0.2,
          );
          l.shadow.mat.opacity = opacity * (0.55 + 0.45 * k) * (l.z <= 0 ? 0.9 : 1);
        }
      });
    });
  }

  /** Far stacks first, so a stack arriving from the distance never draws over the one in front. */
  function order() {
    const vis = stacks.filter((s) => s.group.visible).sort((a, b) => a.group.userData.z - b.group.userData.z);
    vis.forEach((s, rank) =>
      s.layers.forEach((l, i) => {
        l.mesh.renderOrder = rank * 100 + i * 2 + 1;
        if (l.shadow) l.shadow.mesh.renderOrder = rank * 100 + i * 2;
      }),
    );
  }

  /* ---------- render loop ---------- */

  let raf = 0;
  function frame() {
    raf = 0;
    if (disposed) return;
    pointer.x += (pointer.tx - pointer.x) * 0.08;
    pointer.y += (pointer.ty - pointer.y) * 0.08;
    place();
    order();
    renderer.render(scene, camera);
    if (Math.abs(pointer.tx - pointer.x) > 0.001 || Math.abs(pointer.ty - pointer.y) > 0.001) kick();
  }
  function kick() {
    if (!raf && !disposed) raf = requestAnimationFrame(frame);
  }

  function resize() {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    renderer.setSize(r.width, r.height, false);
    aspect = r.width / r.height;
    phone = aspect < 0.9;
    camera.aspect = aspect;
    // Fit about 6.2 units of width (stack plus its fanned-out layers) on any screen.
    const vFov = (camera.fov * Math.PI) / 180;
    const needW = phone ? 5.3 : 10.2;
    const needH = phone ? 8.4 : 5.4;
    const dist = Math.max(needH / 2 / Math.tan(vFov / 2), needW / 2 / (Math.tan(vFov / 2) * aspect));
    camera.position.z = dist;
    // Desktop: stack on the right, text column on the left. Phone: stack in the upper part.
    const halfW = dist * Math.tan(vFov / 2) * aspect;
    world.position.set(phone ? 0.1 : Math.min(2.6, halfW * 0.34), phone ? 1.5 : -0.2, 0);
    camera.updateProjectionMatrix();
    kick();
  }

  /* ---------- input ---------- */

  const ray = new Raycaster();
  const ndc = new Vector2();
  function hitAt(e: PointerEvent | MouseEvent) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const targets = stacks.filter((s) => s.group.visible && s.opacity > 0.6).map((s) => s.hit);
    const hit = ray.intersectObjects(targets, false)[0];
    return hit ? (hit.object.userData.index as number) : -1;
  }
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = canvas.getBoundingClientRect();
    pointer.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
    canvas.style.cursor = hitAt(e) >= 0 ? "pointer" : "";
    kick();
  };
  const onClick = (e: MouseEvent) => {
    const i = hitAt(e);
    if (i >= 0) opts.onSelect(i);
  };
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("click", onClick);

  resize();

  return {
    setPosition(p, loop) {
      pos = p;
      looping = loop;
      kick();
    },
    resize,
    refreshTheme() {
      pal = palette();
      shadow.draw(pal);
      stacks.forEach((s) => s.layers.forEach((l) => l.draw?.(pal)));
      kick();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("click", onClick);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    },
  };
}
