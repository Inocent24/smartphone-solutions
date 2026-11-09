// The iPhone Duo as geometry, built from code in millimetres. `setPose(pose)` places every part from duo-model.ts.
// Exterior sizes come from the announcement numbers; internals are approximations (P.layout.approx).
// Finish: navy titanium. No logo is drawn anywhere on the phone.
import * as THREE from 'three';
import { P, type Pose } from './duo-model';

export type Tier = 'high' | 'mid' | 'low';

const L = P.layout;
const W = L.halfW;
const H = P.body.open.h;
const ZF = L.z.front;
const ZB = L.z.back;
// the two halves never share the plane x = 0: each stops HX short of it, so the crease is a real gap, not coplanar faces
const HX = 0.25;

// seeded generator: the wallpaper is the same on every load
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ------------------------------------------------------------------------------------------ outlines
type Pt = [number, number];
/**
 * Outline of one half, in the R frame (x from the hinge at x0 to the outer edge x1). Outer corners round (r), hinge
 * corners chamfered (n), which gives the small notches at the crease top and bottom. For half L the x signs flip.
 */
function outline(x0: number, x1: number, yh: number, r: number, n: number, sign: 1 | -1, seg: number): Pt[] {
  const pts: Pt[] = [];
  const arc = (cx: number, cy: number, a0: number, a1: number) => {
    for (let i = 0; i <= seg; i++) {
      const a = a0 + ((a1 - a0) * i) / seg;
      pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
  };
  pts.push([x0, -yh + n]);
  pts.push([x0 + n, -yh]);
  arc(x1 - r, -yh + r, -Math.PI / 2, 0);
  arc(x1 - r, yh - r, 0, Math.PI / 2);
  pts.push([x0 + n, yh]);
  pts.push([x0, yh - n]);
  const out = pts.map(([x, y]) => [x * sign, y] as Pt);
  return sign === 1 ? out : out.reverse();
}
const toShape = (pts: Pt[]) => {
  const s = new THREE.Shape();
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  return s;
};
/** A shape with holes must pass bevelOffset 0: three's negative offset folds the hole contour and the caps fill the hole. */
function extrude(shape: THREE.Shape, z0: number, z1: number, bevel = 0.12, curveSegs = 8, bevelOffset = -bevel) {
  const depth = Math.max(0.02, z1 - z0 - 2 * bevel);
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset, bevelSegments: 2, curveSegments: curveSegs });
  g.translate(0, 0, z0 + bevel);
  return g;
}
function roundedRect(x0: number, y0: number, x1: number, y1: number, r: number) {
  const s = new THREE.Shape();
  s.moveTo(x0 + r, y0);
  s.lineTo(x1 - r, y0);
  s.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x1, y1 - r);
  s.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2, false);
  s.lineTo(x0 + r, y1);
  s.absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x0, y0 + r);
  s.absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}
const cylZ = (r: number, len: number, seg = 40) => {
  const g = new THREE.CylinderGeometry(r, r, len, seg);
  g.rotateX(Math.PI / 2);
  return g;
};

// ------------------------------------------------------------------------------------------ textures
function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}
function tex(c: HTMLCanvasElement, aniso: number) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  return t;
}

/** Procedural dusk dunes and mountains, in the mood of the reference photos. Drawn from scratch with a seeded rng. */
function drawWallpaper(g: CanvasRenderingContext2D, w: number, h: number, seed: number, punch: { x: number; y: number; r: number } | null, crease: boolean) {
  const rand = rng(seed);
  // sky: deep navy at the top to a dusty rose glow at the horizon, in the mood of the photos but brighter
  const sky = g.createLinearGradient(0, 0, 0, h * 0.72);
  sky.addColorStop(0, '#1c2c58');
  sky.addColorStop(0.3, '#34407a');
  sky.addColorStop(0.62, '#7a6a94');
  sky.addColorStop(0.88, '#c698a6');
  sky.addColorStop(1, '#dcaeb0');
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 160; i++) {
    const y = rand() * h * 0.4;
    g.fillStyle = `rgba(255,255,255,${(0.25 + rand() * 0.5) * (1 - y / (h * 0.45))})`;
    g.fillRect(rand() * w, y, 1.6, 1.6);
  }
  // mountains: three ridge layers, jagged by midpoint displacement, lit from the dusk side
  const ridge = (base: number, amp: number, c0: string, c1: string, rough: number) => {
    const n = 64;
    const ys: number[] = new Array(n + 1).fill(0);
    ys[0] = rand() * amp;
    ys[n] = rand() * amp;
    let step = n;
    let a = amp;
    while (step > 1) {
      const half = step / 2;
      for (let i = half; i < n; i += step) ys[i] = (ys[i - half] + ys[i + half]) / 2 + (rand() - 0.5) * a;
      a *= rough;
      step = half;
    }
    const gr = g.createLinearGradient(0, base - amp * 1.6, 0, base + amp * 0.6);
    gr.addColorStop(0, c0);
    gr.addColorStop(1, c1);
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(0, h);
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      const bell = 0.5 + 0.5 * Math.sin(Math.PI * Math.min(1, Math.max(0, k)));
      g.lineTo((i / n) * w, base - ys[i] * bell - amp * 0.5 * bell);
    }
    g.lineTo(w, h);
    g.closePath();
    g.fill();
  };
  ridge(h * 0.69, h * 0.17, '#9a8aa8', '#7a6c8c', 0.72);
  ridge(h * 0.73, h * 0.2, '#6a6578', '#4a4658', 0.7);
  ridge(h * 0.76, h * 0.15, '#4a4856', '#33323f', 0.68);
  // dunes: one big saddle with a smooth tonal gradient and a soft highlight (no fine lines)
  const dune = (y0: number, y1: number, c0: string, c1: string) => {
    const gr = g.createLinearGradient(0, y0, 0, h);
    gr.addColorStop(0, c0);
    gr.addColorStop(1, c1);
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(0, y0 - h * 0.06);
    g.bezierCurveTo(w * 0.22, y0 + h * 0.02, w * 0.3, y1, w * 0.52, y1);
    g.bezierCurveTo(w * 0.74, y1, w * 0.8, y0 + h * 0.03, w, y0 - h * 0.08);
    g.lineTo(w, h);
    g.lineTo(0, h);
    g.closePath();
    g.fill();
  };
  dune(h * 0.72, h * 0.86, '#9b8394', '#4c3d52');
  // soft warm glow on the dune: an elongated radial gradient that fades to nothing well inside its rectangle (no hard edge)
  g.save();
  g.translate(w * 0.62, h * 0.93);
  g.scale(2.4, 1);
  const hl = g.createRadialGradient(0, 0, 0, 0, 0, h * 0.24);
  hl.addColorStop(0, 'rgba(225,190,200,0.38)');
  hl.addColorStop(1, 'rgba(225,190,200,0)');
  g.fillStyle = hl;
  g.fillRect(-w, -h * 0.4, w * 2, h * 0.8);
  g.restore();
  // a whisper of grain breaks up 8-bit gradient steps so no horizontal bands show
  for (let i = 0; i < w * h * 0.02; i++) {
    g.fillStyle = `rgba(${rand() > 0.5 ? '255,255,255' : '0,0,0'},0.035)`;
    g.fillRect(rand() * w, rand() * h, 1, 1);
  }
  if (crease) {
    // the soft crease down the middle of the open display
    const cg = g.createLinearGradient(w / 2 - w * 0.015, 0, w / 2 + w * 0.015, 0);
    cg.addColorStop(0, 'rgba(0,0,0,0)');
    cg.addColorStop(0.5, 'rgba(0,0,0,0.2)');
    cg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = cg;
    g.fillRect(w / 2 - w * 0.015, 0, w * 0.03, h);
    const sg = g.createLinearGradient(w / 2 - w * 0.012, 0, w / 2 + w * 0.012, 0);
    sg.addColorStop(0, 'rgba(255,255,255,0)');
    sg.addColorStop(0.5, 'rgba(255,230,240,0.08)');
    sg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = sg;
    g.fillRect(w / 2 - w * 0.012, 0, w * 0.024, h);
  }
  if (punch) {
    g.fillStyle = '#030406';
    g.beginPath();
    g.arc(punch.x, punch.y, punch.r, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(70,90,130,0.5)';
    g.lineWidth = punch.r * 0.18;
    g.beginPath();
    g.arc(punch.x, punch.y, punch.r * 0.7, 0, Math.PI * 2);
    g.stroke();
  }
}

/** Coated camera glass: concentric rings and two soft reflections. */
function drawLens(g: CanvasRenderingContext2D, s: number) {
  const c = s / 2;
  const rg = g.createRadialGradient(c, c, 0, c, c, c);
  rg.addColorStop(0, '#060a14');
  rg.addColorStop(0.28, '#0b1428');
  rg.addColorStop(0.5, '#0a0f1c');
  rg.addColorStop(0.72, '#16233f');
  rg.addColorStop(0.9, '#070a12');
  rg.addColorStop(1, '#1a2744');
  g.fillStyle = rg;
  g.fillRect(0, 0, s, s);
  g.strokeStyle = 'rgba(160,172,198,0.3)';
  g.lineWidth = s * 0.012;
  for (const f of [0.82, 0.62, 0.4]) {
    g.beginPath();
    g.arc(c, c, c * f, 0, Math.PI * 2);
    g.stroke();
  }
  const am = g.createRadialGradient(c * 0.8, c * 1.1, 0, c * 0.8, c * 1.1, c * 0.35);
  am.addColorStop(0, 'rgba(255,170,70,0.65)');
  am.addColorStop(1, 'rgba(255,170,70,0)');
  g.fillStyle = am;
  g.fillRect(0, 0, s, s);
  const bl = g.createRadialGradient(c * 1.3, c * 0.8, 0, c * 1.3, c * 0.8, c * 0.4);
  bl.addColorStop(0, 'rgba(150,160,190,0.4)');
  bl.addColorStop(1, 'rgba(150,160,190,0)');
  g.fillStyle = bl;
  g.fillRect(0, 0, s, s);
  g.fillStyle = 'rgba(255,255,255,0.35)';
  g.beginPath();
  g.ellipse(c * 0.62, c * 0.5, c * 0.16, c * 0.07, -0.7, 0, Math.PI * 2);
  g.fill();
}

// ------------------------------------------------------------------------------------------ the phone
export type Duo = {
  root: THREE.Group;
  /** groups of one real part each, for the offline still renders */
  parts: Record<'cells' | 'board' | 'plateau' | 'spine' | 'display', THREE.Object3D[]>;
  setPose: (p: Pose) => void;
  dispose: () => void;
};

export function buildDuo(tier: Tier, maxAniso: number): Duo {
  const seg = tier === 'low' ? 5 : 10;
  const aniso = tier === 'low' ? 1 : Math.min(8, maxAniso);
  const root = new THREE.Group(); // yaw + pitch
  const centred = new THREE.Group(); // keeps the folded body centred
  root.add(centred);
  const disposables: { dispose: () => void }[] = [];
  const keep = <T extends { dispose: () => void }>(x: T) => (disposables.push(x), x);

  // materials: roughness >= 0.45 on big surfaces and envMapIntensity around 0.5, per the teardown rules
  const M = {
    rail: keep(new THREE.MeshStandardMaterial({ color: '#566b90', metalness: 0.92, roughness: 0.28, envMapIntensity: 1.25 })),
    railDark: keep(new THREE.MeshStandardMaterial({ color: '#10151f', metalness: 0.6, roughness: 0.5, envMapIntensity: 0.5 })),
    back: keep(new THREE.MeshStandardMaterial({ color: '#232b3c', metalness: 0.05, roughness: 0.6, envMapIntensity: 0.4 })),
    plateau: keep(new THREE.MeshStandardMaterial({ color: '#2a3550', metalness: 0.05, roughness: 0.5, envMapIntensity: 0.5 })),
    // dark panel glass: kept simple (no clear coat) so its back never mirrors the studio as a flat grey slab
    glass: keep(new THREE.MeshStandardMaterial({ color: '#080b12', metalness: 0.1, roughness: 0.38, envMapIntensity: 0.2 })),
    coverGlass: keep(new THREE.MeshStandardMaterial({ color: '#161c2a', metalness: 0.1, roughness: 0.4, envMapIntensity: 0.3 })),
    lensRing: keep(new THREE.MeshStandardMaterial({ color: '#252f45', metalness: 0.9, roughness: 0.32, envMapIntensity: 0.9 })),
    lensRim: keep(new THREE.MeshStandardMaterial({ color: '#7a869e', metalness: 0.95, roughness: 0.35, envMapIntensity: 0.9 })),
    flash: keep(new THREE.MeshStandardMaterial({ color: '#f1ead9', roughness: 0.5, metalness: 0, emissive: '#fff2cc', emissiveIntensity: 0.25 })),
    dark: keep(new THREE.MeshStandardMaterial({ color: '#0a0c10', roughness: 0.4, metalness: 0.2 })),
    cell: keep(new THREE.MeshStandardMaterial({ color: '#c4cedb', metalness: 0.55, roughness: 0.34, envMapIntensity: 0.9 })),
    cellSeal: keep(new THREE.MeshStandardMaterial({ color: '#2a323f', metalness: 0.3, roughness: 0.55, envMapIntensity: 0.5 })),
    tab: keep(new THREE.MeshStandardMaterial({ color: '#c79b62', metalness: 0.7, roughness: 0.45 })),
    pcb: keep(new THREE.MeshStandardMaterial({ color: '#1c5a4c', metalness: 0.15, roughness: 0.5, envMapIntensity: 0.6 })),
    can: keep(new THREE.MeshStandardMaterial({ color: '#b4bcc8', metalness: 0.95, roughness: 0.38, envMapIntensity: 1 })),
    chip: keep(new THREE.MeshStandardMaterial({ color: '#9aa6b6', metalness: 0.9, roughness: 0.4, envMapIntensity: 0.7 })),
    chipBase: keep(new THREE.MeshStandardMaterial({ color: '#323a47', metalness: 0.4, roughness: 0.42, envMapIntensity: 0.8 })),
    pad: keep(new THREE.MeshStandardMaterial({ color: '#c9a45a', metalness: 0.9, roughness: 0.35 })),
    spine: keep(new THREE.MeshStandardMaterial({ color: '#8a99b3', metalness: 0.92, roughness: 0.32, envMapIntensity: 1.1 })),
    button: keep(new THREE.MeshStandardMaterial({ color: '#5a6f95', metalness: 0.92, roughness: 0.3, envMapIntensity: 1.1 })),
  };

  const mesh = (parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, pos: [number, number, number] = [0, 0, 0]) => {
    keep(geo);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(...pos);
    parent.add(m);
    return m;
  };

  // ---- screens
  const innerCanvas = canvas(tier === 'low' ? 1024 : 2048, tier === 'low' ? 736 : 1472);
  const innerW = 2 * (W - L.bezel.hinge - L.bezel.outer + 0); // active width of the open display (mm)
  const innerHh = H - L.bezel.top - L.bezel.bottom;
  {
    const pk = L.innerPunch;
    const pxmm = innerCanvas.width / innerW;
    drawWallpaper(innerCanvas.getContext('2d')!, innerCanvas.width, innerCanvas.height, 7, {
      x: innerCanvas.width / 2 + pk.x * pxmm,
      y: innerCanvas.height / 2 - pk.y * pxmm - 0,
      r: pk.r * pxmm,
    }, true);
  }
  const innerTex = keep(tex(innerCanvas, aniso));
  const coverW = 78;
  const coverH = 112;
  const coverCanvas = canvas(tier === 'low' ? 384 : 768, tier === 'low' ? 552 : 1103);
  {
    const k = coverCanvas.width / coverW;
    drawWallpaper(coverCanvas.getContext('2d')!, coverCanvas.width, coverCanvas.height, 21, { x: coverCanvas.width - 11 * k, y: 9 * k, r: L.coverPunch.r * k }, false);
  }
  const coverTex = keep(tex(coverCanvas, aniso));
  const screenMat = (map: THREE.Texture) =>
    keep(new THREE.MeshStandardMaterial({ color: '#0d0d10', map, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.9, roughness: 0.3, metalness: 0 }));
  const lensTexC = canvas(256, 256);
  drawLens(lensTexC.getContext('2d')!, 256);
  const lensTex = keep(tex(lensTexC, aniso));
  const lensGlass = keep(
    new THREE.MeshStandardMaterial({ color: '#ffffff', map: lensTex, emissive: '#ffffff', emissiveMap: lensTex, emissiveIntensity: 0.18, roughness: 0.12, metalness: 0.3, envMapIntensity: 1.1 }),
  );

  // ---- half builder: sign +1 = R, -1 = L
  type Half = { group: THREE.Group; inner: THREE.Group; layers: Record<'back' | 'cells' | 'board' | 'display', THREE.Group> };
  const makeHalf = (sign: 1 | -1): Half => {
    const group = new THREE.Group();
    const inner = new THREE.Group();
    inner.position.z = -ZF; // children use rest coordinates; the pivot is the hinge line at z = ZF
    group.position.z = ZF;
    group.add(inner);
    const lay = (id: string) => {
      const g = new THREE.Group();
      g.name = id;
      inner.add(g);
      return g;
    };
    const layers = { back: lay('back'), cells: lay('cells'), board: lay('board'), display: lay('display') };

    // frame: three rails and a thin hinge-side rail; ring extruded across the full thickness
    const frame = new THREE.Group();
    inner.add(frame);
    {
      const outer = toShape(outline(HX, W, H / 2, L.cornerOuter, L.notch, sign, seg));
      const hole = new THREE.Path(outline(HX + L.railHinge, W - L.rail, H / 2 - L.rail, L.cornerOuter - L.rail, L.notch * 0.5, sign, seg).map(([x, y]) => new THREE.Vector2(x, y)));
      outer.holes.push(hole);
      mesh(frame, extrude(outer, ZB, ZF, 0.15, seg, 0), M.rail);
      // buttons on the outer edge: volume and action on L, power on R (small bars, 1.2 mm proud)
      const bt = L.buttons;
      const edge: [number, number][] = sign === 1 ? [[bt.power.y, bt.power.len]] : [[bt.action.y, bt.action.len], [bt.volUp.y, bt.volUp.len], [bt.volDn.y, bt.volDn.len]];
      for (const [y, len] of edge) mesh(frame, new THREE.BoxGeometry(1.4, len, 2.4), M.button, [sign * (W + 0.1), y, 0]);
      // two small top-edge keys near the crease, as in the photos
      for (const x of [16, 32]) mesh(frame, new THREE.BoxGeometry(5, 1.2, 1.8), M.button, [sign * (W - x), H / 2 + 0.05, 0]);
    }

    // back glass (+ cover display on R)
    {
      const shape = toShape(outline(HX + 0.3, W - 0.3, H / 2 - 0.3, L.cornerOuter - 0.3, L.notch * 0.7, sign, seg));
      mesh(layers.back, extrude(shape, ZB + 0.2, ZB + 0.2 + L.z.glassT, 0.08, seg), sign === 1 ? M.coverGlass : M.back);
      if (sign === 1) {
        const geo = new THREE.PlaneGeometry(coverW, coverH);
        const m = mesh(layers.back, geo, screenMat(coverTex), [W / 2 + HX / 2, 0, ZB + 0.08]);
        m.rotation.y = Math.PI;
      }
    }

    // cell: a bevelled pouch over a darker seal edge, with two copper tabs. No label.
    {
      const c = L.cell;
      const cx = sign * c.cx;
      mesh(layers.cells, extrude(roundedRect(cx - c.w / 2 - 1, c.cy - c.h / 2 - 1, cx + c.w / 2 + 1, c.cy + c.h / 2 + 1, 3.6), c.z - 0.5, c.z + 0.5, 0.15, seg), M.cellSeal);
      mesh(layers.cells, extrude(roundedRect(cx - c.w / 2, c.cy - c.h / 2, cx + c.w / 2, c.cy + c.h / 2, 3), c.z - c.t / 2, c.z + c.t / 2, 0.7, seg), M.cell);
      // the sealed fold along the top edge: a low ridge of the same film
      mesh(layers.cells, extrude(roundedRect(cx - c.w / 2 + 3, c.cy + c.h / 2 - 8, cx + c.w / 2 - 3, c.cy + c.h / 2 - 3, 1.2), c.z + c.t / 2 - 0.1, c.z + c.t / 2 + 0.35, 0.12, seg), M.cell);
      for (const dx of [4, 11]) mesh(layers.cells, new THREE.BoxGeometry(4, 3.2, 0.3), M.tab, [sign * (c.cx - c.w / 2 + dx + 2), c.cy + c.h / 2 + 1.4, c.z]);
    }

    // logic board: L carries the A20 Pro and shield cans, R a smaller flex board. Chips sit on fixed spots with distinct heights.
    {
      const b = sign === -1 ? L.board : L.boardR;
      const w = b.x1 - b.x0;
      const h = b.y1 - b.y0;
      const cx = (b.x0 + b.x1) / 2;
      const cy = (b.y0 + b.y1) / 2;
      const top = b.z + b.t / 2;
      mesh(layers.board, extrude(roundedRect(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2, 2), b.z - b.t / 2, top - 0.0, 0.1, seg), M.pcb);
      // [x offset from the board's left edge, y offset from its centre, w, h, height, material]
      const parts: [number, number, number, number, number, 'can' | 'chipBase' | 'pad'][] =
        sign === -1
          ? [[5, 6, 12, 9, 0.9, 'can'], [5, -7, 9, 5, 0.5, 'chipBase'], [20, -9, 6, 4, 0.6, 'pad'], [52, 8, 9, 6, 0.8, 'can'], [52, -1, 7, 4.5, 0.5, 'chipBase'], [58, -9, 6, 5, 0.9, 'can'], [31, -9.5, 8, 3.5, 0.45, 'pad']]
          : [[5, 3, 10, 7, 0.9, 'can'], [20, 4, 8, 5, 0.5, 'chipBase'], [32, 3, 6, 6, 0.7, 'pad'], [44, 4, 8, 6, 0.9, 'can'], [12, -5, 7, 4, 0.5, 'chipBase'], [28, -5, 9, 4, 0.6, 'chipBase'], [47, -5, 6, 4, 0.5, 'pad']];
      for (const [dx, dy, pw, ph, pt, mat] of parts) mesh(layers.board, extrude(roundedRect(-pw / 2, -ph / 2, pw / 2, ph / 2, 0.5), 0, pt, 0.12, 4), M[mat], [cx - w / 2 + dx + pw / 2, cy + dy, top]);
      if (sign === -1) {
        const a = L.chipA20;
        mesh(layers.board, extrude(roundedRect(-a.w / 2, -a.h / 2, a.w / 2, a.h / 2, 0.8), 0, a.t, 0.15, 4), M.chipBase, [a.x, a.y, top]);
        mesh(layers.board, extrude(roundedRect(-(a.w - 3) / 2, -(a.h - 3) / 2, (a.w - 3) / 2, (a.h - 3) / 2, 0.5), 0, 0.2, 0.05, 4), M.chip, [a.x, a.y, top + a.t - 0.05]);
      }
    }

    // inner display: black glass plate, active area drawn from the wallpaper (half of it per side)
    {
      const shape = toShape(outline(HX + L.bezel.hinge - 0.4, W - 0.9, H / 2 - 0.9, L.cornerOuter - 0.9, L.notch * 0.5, sign, seg));
      mesh(layers.display, extrude(shape, ZF - L.z.panelT - 0.2, ZF - 0.22, 0.06, seg), M.glass);
      const aw = W - L.bezel.hinge - L.bezel.outer;
      const geo = new THREE.PlaneGeometry(aw, innerHh);
      const uv = geo.attributes.uv as THREE.BufferAttribute;
      for (let i = 0; i < uv.count; i++) {
        const u = uv.getX(i);
        uv.setX(i, sign === -1 ? u * 0.5 : 0.5 + u * 0.5);
      }
      const cx = sign * (HX + L.bezel.hinge + aw / 2);
      mesh(layers.display, geo, screenMat(innerTex), [cx, 0, ZF - 0.12]);
    }
    return { group, inner, layers };
  };

  const halfL = makeHalf(-1);
  const halfR = makeHalf(1);
  centred.add(halfL.group, halfR.group);

  // ---- camera plateau on the back of L (child of L's rest frame, so it leans with the half), lenses, flash, sensor
  const plateauG = new THREE.Group();
  {
    const pl = L.plateau;
    mesh(plateauG, extrude(roundedRect(pl.x0, pl.y0, pl.x1, pl.y1, pl.r), ZB - pl.h, ZB + 0.4, 0.12, seg), M.plateau);
    for (const l of L.lens) {
      const base = ZB - pl.h;
      const ring = new THREE.Shape();
      ring.absarc(l.x, l.y, l.r, 0, Math.PI * 2, false);
      ring.holes.push(new THREE.Path().absarc(l.x, l.y, l.r - 1.2, 0, Math.PI * 2, true));
      mesh(plateauG, extrude(ring, base - pl.lensRise, base + 0.3, 0.1, 40, 0), M.lensRing);
      mesh(plateauG, cylZ(l.r - 1.0, 0.1), M.lensRim, [l.x, l.y, base - pl.lensRise + 0.25]);
      mesh(plateauG, cylZ(l.r - 1.6, 0.08), lensGlass, [l.x, l.y, base - pl.lensRise - 0.1]);
    }
    mesh(plateauG, cylZ(L.flash.r, 0.1, 24), M.flash, [L.flash.x, L.flash.y, ZB - pl.h - 0.12]);
    mesh(plateauG, cylZ(L.sensor.r, 0.1, 16), M.dark, [L.flash.x, L.sensor.y, ZB - pl.h - 0.12]);
  }
  halfL.inner.add(plateauG);

  // ---- hinge spine: one smooth barrel inside the frame (radius under half the thickness) with three raised bands
  const spineG = new THREE.Group();
  {
    const len = H - 2 * L.spine.margin;
    const sx = L.spine.w / 4.4;
    mesh(spineG, new THREE.CylinderGeometry(2.2, 2.2, len, 32), M.spine).scale.x = sx;
    for (const y of [-len * 0.32, 0, len * 0.32]) {
      mesh(spineG, new THREE.CylinderGeometry(2.4, 2.4, 5, 32), M.lensRim, [0, y, 0]).scale.x = sx;
    }
    for (const y of [-len / 2 - 0.4, len / 2 + 0.4]) mesh(spineG, new THREE.CylinderGeometry(1.1, 1.1, 1, 20), M.dark, [0, y, 0]);
  }
  centred.add(spineG);
  spineG.position.z = 0;

  const setPose = (p: Pose) => {
    root.rotation.set(p.pitch, p.yaw, 0, 'YXZ');
    centred.position.set(-p.centre.x, 0, -p.centre.z);
    // the open halves lean toward the viewer about the crease: a shallow valley, from the same pose input as everything else
    halfR.group.rotation.y = p.foldAngle - p.vFold;
    halfL.group.rotation.y = p.vFold;
    for (const h of [halfL, halfR]) {
      h.layers.back.position.z = p.dz.back;
      h.layers.cells.position.z = p.dz.cells;
      h.layers.board.position.z = p.dz.board;
      h.layers.display.position.z = p.dz.display;
    }
    plateauG.position.z = p.dz.plateau;
    spineG.position.z = p.dz.spine;
  };

  return {
    root,
    setPose,
    parts: {
      cells: [halfL.layers.cells],
      board: [halfL.layers.board],
      plateau: [plateauG],
      spine: [spineG],
      display: [halfL.layers.display, halfR.layers.display],
    },
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
