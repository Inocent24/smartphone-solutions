// iPhone Duo (foldable): the math. No three.js in here.
//
// ONE input `s` poses the whole machine, 0..2:
//   s 0..1  unfold: folded (back glass toward the viewer) swings open to the flat 7.6-inch layout
//   s 1..2  teardown: the open phone separates along depth, layer by layer
// The page feeds s = introEase(time) + scrollT, so the load animation and the scroll teardown are one function and
// every part's position is derived from it. Nothing is keyframed by hand: the layer table in P.layers holds
// distances and windows, `poseAt(s)` evaluates them.
//
// Units: millimetres. Frame: +X right, +Y up, +Z out of the open inner screen. The back glass is at -Z.
// The hinge is the vertical line x = 0. Half "L" is x < 0 (it carries the camera plateau on its back glass),
// half "R" is x > 0 (its back carries the 5.4-inch cover display).

const NUM = 'reported by 9to5Mac, BGR and PC Guide from Apple\'s announcement';

export const P = {
  // ---- numbers from the announcement coverage (not measured by us)
  body: {
    src: NUM,
    open: { w: 164.6, h: 117.8, d: 5.2 },
    folded: { w: 84.1, h: 117.8, d: 11.3 },
    mass_g: 254,
    innerDisplayIn: 7.6,
    coverDisplayIn: 5.4,
    chip: 'A20 Pro',
    frame: 'titanium',
  },
  // ---- everything below is an approximation of ours: plausible shapes, not measurements
  layout: {
    approx: true,
    // z levels of an open half (mm): the half is `open.d` thick and centred on z = 0
    z: { front: 2.6, back: -2.6, glassT: 0.5, panelT: 0.6 },
    halfW: 82.3,
    rail: 1.0,
    railHinge: 0.4,
    cornerOuter: 13,
    cornerHinge: 1.2,
    notch: 2.4, // chamfer of the hinge-side corners: the small notches at the crease top and bottom
    bezel: { outer: 2.6, hinge: 1.6, top: 2.6, bottom: 2.6 },
    // camera plateau on the back of half L. Folded depth 11.3 = 2 x 5.2 + plateau 0.9
    plateau: { x0: -62, x1: -4, y0: 30, y1: 55, h: 0.5, lensRise: 0.4, r: 9 },
    lens: [
      { x: -19, y: 42.5, r: 9.4 },
      { x: -42, y: 42.5, r: 9.4 },
    ],
    flash: { x: -54.5, y: 36.5, r: 2.2 },
    sensor: { x: -54.5, y: 47.5, r: 1.1 },
    coverPunch: { x: 63.5, y: 49, r: 2.9 }, // seen from the cover side, in R's local frame
    innerPunch: { x: 30, y: 50.8, r: 2.9 },
    hingeW: 1.8,
    spine: { w: 3.6, margin: 5 },
    cell: { w: 68, h: 74, t: 2.4, cx: 41, cy: -12, z: -0.8 },
    board: { x0: -76, x1: -10, y0: 28, y1: 55, t: 0.8, z: 0.3 }, // on half L
    boardR: { x0: 12, x1: 72, y0: 34, y1: 54, t: 0.8, z: 0.3 }, // flex/modem board on half R
    chipA20: { x: -34, y: 42, w: 14, h: 14, t: 0.7 },
    buttons: { action: { y: 36, len: 9 }, volUp: { y: 20, len: 13 }, volDn: { y: 3, len: 13 }, power: { y: 12, len: 20 } },
  },
  // teardown layers, back to front. dz: depth reached at t = 1 (mm). [a, b]: the slice of t each owns.
  layers: {
    approx: true,
    plateau: { dz: -82, a: 0.0, b: 0.38 },
    back: { dz: -66, a: 0.0, b: 0.4 },
    cells: { dz: -46, a: 0.16, b: 0.54 },
    board: { dz: -28, a: 0.32, b: 0.68 },
    spine: { dz: -14, a: 0.5, b: 0.84 },
    display: { dz: 36, a: 0.64, b: 1.0 },
  },
  // time length of the unfold at page load, seconds, and the view
  // vFold: the open halves lean a few degrees toward the viewer about the crease (a shallow V, as in the photos).
  // yawEnd: by the end of the teardown the phone has turned to show its back, so the camera plateau and both lenses face the viewer.
  view: { yawOpen: -0.2, pitchOpen: 0.1, yawFolded: 2.72, yawEnd: 2.45, pitchApart: 0.1, tiltYaw: 0.12, tiltPitch: 0.08, vFold: 0.07, spanOpen: 90, spanApart: 124 },
  introSeconds: 1.7,
} as const;

// ---- hand checks (the numbers in P agree with each other)
// open width: 2 x 82.3 = 164.6                                  = P.body.open.w
// folded width: one half 82.3 + hinge 1.8 = 84.1                = P.body.folded.w (the folded body includes the hinge width)
// open depth 5.2 = front 2.6 - back (-2.6)
// folded depth: 2 x 5.2 = 10.4, plus camera plateau 0.5 and lens rise 0.4 = 11.3   = P.body.folded.d
// cover display 5.4in: a 78 x 112 mm active area has a diagonal of hypot(78,112) = 136.5 mm = 5.37 in
// inner display 7.6in: 7.6 x 25.4 = 193.0 mm diagonal; a 160.2 x 112 mm area gives hypot = 195.5 mm = 7.7 in (close, approximate)
export const CHECK = {
  openW: 2 * P.layout.halfW,
  foldedW: P.layout.halfW + P.layout.hingeW,
  openD: P.layout.z.front - P.layout.z.back,
  foldedD: 2 * (P.layout.z.front - P.layout.z.back) + P.layout.plateau.h + P.layout.plateau.lensRise,
};

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** quintic smootherstep */
export const smooth = (x: number) => {
  const u = clamp01(x);
  return u * u * u * (u * (u * 6 - 15) + 10);
};
const win = (t: number, a: number, b: number) => smooth((t - a) / (b - a));

export type LayerId = keyof typeof P.layers extends infer K ? Exclude<K, 'approx'> : never;

export type Pose = {
  /** 0 folded .. 1 open */
  open: number;
  /** rotation of half R about the hinge, radians (0 open, -PI folded) */
  foldAngle: number;
  /** z offsets in mm for each teardown layer */
  dz: Record<LayerId, number>;
  /** view yaw / pitch of the whole phone, radians */
  yaw: number;
  pitch: number;
  /** where to put the phone's centre so the folded body stays centred: mm */
  centre: { x: number; z: number };
  teardown: number;
  /** each half leans this much about the crease when open, radians */
  vFold: number;
  /** half the width (mm) the camera must frame at this pose */
  span: number;
  /** camera framing: half height (mm) and the y the camera looks at, which follow the fanned-out layers */
  halfH: number;
  lookY: number;
};

/** Eased time for the load unfold: 0 -> 1 over P.introSeconds. Cubic-bezier-like entrance (ease-out quint). */
export const introEase = (seconds: number) => {
  const u = clamp01(seconds / P.introSeconds);
  return 1 - Math.pow(1 - u, 5);
};

export function poseAt(s: number): Pose {
  const sc = Math.min(2, Math.max(0, s));
  const open = smooth(Math.min(1, sc));
  const t = Math.max(0, sc - 1);
  const L = P.layout;
  const foldAngle = -Math.PI * (1 - open);
  const dz = {} as Record<LayerId, number>;
  (Object.keys(P.layers) as string[]).forEach((k) => {
    if (k === 'approx') return;
    const l = P.layers[k as LayerId];
    dz[k as LayerId] = l.dz * win(t, l.a, l.b);
  });
  // the average of the two halves' centres: L stays, R swings about (0, zFront)
  const xR = (L.halfW / 2) * Math.cos(foldAngle);
  const zR = L.z.front * (1 - Math.cos(foldAngle)); // centre of R: pivot z + (0 - pivot z) * cos
  const centre = { x: (-L.halfW / 2 + xR) / 2, z: zR / 2 };
  const V = P.view;
  return {
    open,
    foldAngle,
    dz,
    // the phone turns to show its back as it comes apart, so the plateau and lenses end up facing the viewer
    yaw: V.yawOpen + (V.yawFolded - V.yawOpen) * (1 - open) + (V.yawEnd - V.yawOpen) * win(t, 0.04, 0.78),
    pitch: V.pitchOpen + V.pitchApart * win(t, 0.04, 0.78),
    centre,
    teardown: t,
    vFold: V.vFold * open,
    span: V.spanOpen + (V.spanApart - V.spanOpen) * win(t, 0.04, 0.78),
    halfH: 74 + 12 * win(t, 0.04, 0.78),
    lookY: -2 + 12 * win(t, 0.04, 0.78),
  };
}
