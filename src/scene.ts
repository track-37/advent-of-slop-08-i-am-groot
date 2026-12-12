// The Milano's common area, pre-rendered once to an offscreen canvas.
//
// Round-2 art direction: a 3/4 angled room seen from inside, close and dark —
// deep shadows with pools of practical light (fridge glow, LED ribbon, console
// screens, porthole starlight), flat-shaded volumes with speculars on metal,
// the metal-object reference's language: angle, volume, hard key, dark void.
// Everything is drawn into a small buffer; the visible canvas scales it up with
// `image-rendering: pixelated`, so gradients quantise into chunky pixel shading.

export const IW = 480;
export const IH = 270;

// Small deterministic RNG so the stars, shag carpet and grain never move
// between frames or reloads.
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Pt = [number, number];

const poly = (ctx: CanvasRenderingContext2D, pts: Pt[], fill: string | CanvasGradient): void => {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(pts[0]![0], pts[0]![1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i]![0], pts[i]![1]);
  ctx.closePath();
  ctx.fill();
};

const lin = (
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  stops: Array<[number, string]>,
): CanvasGradient => {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
};

const rad = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  stops: Array<[number, string]>,
): CanvasGradient => {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
};

// Room geometry: corner at x=330. Left wall is the long receding plane,
// right wall angles away with the kitchen nook. Floor sweeps toward the camera.
const CORNER = 330;
const WALL_TOP_L = 26; // left wall top at corner
const WALL_TOP_0 = 6; // left wall top at x=0
const WALL_BASE_L = 186; // left wall base at corner
const WALL_BASE_0 = 206; // left wall base at x=0
const WALL_TOP_R = 16; // right wall top at corner
const WALL_BASE_R = 196; // right wall base at corner

const C = {
  wallTop: '#2b3947',
  wallBase: '#3a4b5d',
  wallDark: '#1d2836',
  seam: '#161e28',
  rivet: '#4b5c6e',
  ceiling: '#121922',
  strip: '#bcd6e4',
  space: '#070d20',
  star: '#dfe6f2',
  planet: '#c07a3c',
  planetDark: '#8a5227',
  frame: '#7d8b99',
  frameDark: '#57646f',
  carpetTop: '#241233',
  carpetBase: '#3f2154',
  carpetLit: '#5a3170',
  carpetDark: '#1a0d26',
  wood: '#5d3f28',
  woodLit: '#7a543a',
  woodDark: '#3c2717',
  cushion: '#c99a2e',
  cushionLit: '#e8b23a',
  cushionDark: '#8a661d',
  counter: '#333e4a',
  counterTop: '#4d5b6a',
  fridge: '#7d8892',
  fridgeLit: '#98a9b5',
  fridgeSide: '#525d68',
  fridgeInner: '#2a3644',
  glow: '#ffd98a',
  deck: '#232a33',
  reel: '#0c1015',
  btn: '#d94f3c',
  spec: '#dfe8f0',
  ribbon: '#ff5a3c',
  ribbonAlt: '#ff9d2e',
  pot: '#8a4a2e',
  potDark: '#63341f',
  leaf: '#3f7a3c',
  leafDark: '#2c5a2b',
  sticker: '#5aa84a',
  trollHair: '#c06a26',
  trollFace: '#d0ab84',
  trollBody: '#3a68b0',
};

function porthole(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  skew: number,
  planet: boolean,
  seed: number,
): void {
  const rnd = mulberry32(seed);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(skew, 1);
  // frame
  ctx.fillStyle = C.frameDark;
  ctx.beginPath();
  ctx.arc(0, 0, r + 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C.frame;
  ctx.beginPath();
  ctx.arc(0, 0, r + 1.5, 0, Math.PI * 2);
  ctx.fill();
  // space
  ctx.fillStyle = C.space;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  // stars
  for (let i = 0; i < 22; i++) {
    const a = rnd() * Math.PI * 2;
    const d = rnd() * (r - 2);
    ctx.fillStyle = rnd() > 0.7 ? C.frame : C.star;
    ctx.fillRect(Math.round(Math.cos(a) * d), Math.round(Math.sin(a) * d), 1, 1);
  }
  if (planet) {
    ctx.fillStyle = C.planet;
    ctx.beginPath();
    ctx.arc(r * 0.45, r * 0.35, r * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.planetDark;
    ctx.fillRect(Math.round(r * 0.45 - r * 0.55), Math.round(r * 0.35 - 1), Math.round(r * 1.1), 2);
  }
  // specular arc on the frame, key light from the left
  ctx.strokeStyle = C.spec;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, r + 2, Math.PI * 0.75, Math.PI * 1.25);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.restore();
}

function hangingPlant(ctx: CanvasRenderingContext2D, x: number, y: number, seed: number): void {
  const rnd = mulberry32(seed);
  ctx.fillStyle = C.pot;
  ctx.fillRect(x - 5, y, 10, 6);
  ctx.fillStyle = C.potDark;
  ctx.fillRect(x - 5, y + 4, 10, 2);
  const len = 14 + Math.floor(rnd() * 20);
  let vy = y + 6;
  let vx = x;
  for (let i = 0; i < len; i += 2) {
    vx += Math.floor(rnd() * 3) - 1;
    ctx.fillStyle = i % 4 === 0 ? C.leaf : C.leafDark;
    ctx.fillRect(vx, vy + i, 2, 2);
  }
  ctx.fillStyle = C.leaf;
  ctx.fillRect(vx - 2, vy + len, 3, 2);
}

export function renderScene(): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = IW;
  cv.height = IH;
  const ctx = cv.getContext('2d');
  if (ctx === null) throw new Error('no 2d context');
  const rnd = mulberry32(20261208);

  // --- ceiling ---
  poly(
    ctx,
    [
      [0, 0],
      [IW, 0],
      [IW, WALL_TOP_R],
      [CORNER, WALL_TOP_L],
      [0, WALL_TOP_0],
    ],
    lin(ctx, 0, 0, 0, WALL_TOP_L, [
      [0, '#0c1219'],
      [1, C.ceiling],
    ]),
  );
  // --- left wall: the long receding plane ---
  poly(
    ctx,
    [
      [0, WALL_TOP_0],
      [CORNER, WALL_TOP_L],
      [CORNER, WALL_BASE_L],
      [0, WALL_BASE_0],
    ],
    lin(ctx, 0, 0, 0, WALL_BASE_0, [
      [0, C.wallDark],
      [0.55, C.wallTop],
      [1, C.wallBase],
    ]),
  );
  // panel seams converging toward the corner
  ctx.strokeStyle = C.seam;
  ctx.lineWidth = 1;
  for (const x of [60, 130, 200, 265]) {
    const top = WALL_TOP_0 + ((WALL_TOP_L - WALL_TOP_0) * x) / CORNER;
    const base = WALL_BASE_0 + ((WALL_BASE_L - WALL_BASE_0) * x) / CORNER;
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x, base);
    ctx.stroke();
  }
  // horizontal seam
  ctx.beginPath();
  ctx.moveTo(0, 78);
  ctx.lineTo(CORNER, 84);
  ctx.stroke();
  // rivets
  ctx.fillStyle = C.rivet;
  for (const x of [30, 95, 165, 232, 298]) {
    const y = 70 + ((84 - 70) * x) / CORNER;
    ctx.fillRect(x, y, 1, 1);
    ctx.fillRect(x, 176 - ((176 - 178) * x) / CORNER, 1, 1);
  }

  // --- right wall: angles away, kitchen side ---
  poly(
    ctx,
    [
      [CORNER, WALL_TOP_L],
      [IW, WALL_TOP_R],
      [IW, WALL_BASE_R],
      [CORNER, WALL_BASE_L],
    ],
    lin(ctx, CORNER, 0, IW, 0, [
      [0, C.wallDark],
      [1, '#243040'],
    ]),
  );
  // seams on the right wall so it isn't a flat void
  ctx.strokeStyle = C.seam;
  ctx.lineWidth = 1;
  for (const x of [400, 452]) {
    const top = WALL_TOP_L + ((WALL_TOP_R - WALL_TOP_L) * (x - CORNER)) / (IW - CORNER);
    const base = WALL_BASE_L + ((WALL_BASE_R - WALL_BASE_L) * (x - CORNER)) / (IW - CORNER);
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x, base);
    ctx.stroke();
  }
  // corner seam + ambient occlusion in the corner
  ctx.fillStyle = '#10161e';
  ctx.fillRect(CORNER - 1, WALL_TOP_L, 2, WALL_BASE_L - WALL_TOP_L);
  poly(
    ctx,
    [
      [CORNER - 14, WALL_TOP_L],
      [CORNER + 14, WALL_TOP_L],
      [CORNER + 14, WALL_BASE_L],
      [CORNER - 14, WALL_BASE_L],
    ],
    lin(ctx, CORNER - 14, 0, CORNER + 14, 0, [
      [0, 'rgba(0,0,0,0)'],
      [0.5, 'rgba(0,0,0,0.35)'],
      [1, 'rgba(0,0,0,0)'],
    ]),
  );

  // --- ceiling light strips, drawn after the walls so they sit on the junction ---
  const ceilY = (x: number): number =>
    x <= CORNER
      ? WALL_TOP_0 + ((WALL_TOP_L - WALL_TOP_0) * x) / CORNER
      : WALL_TOP_L + ((WALL_TOP_R - WALL_TOP_L) * (x - CORNER)) / (IW - CORNER);
  for (const [x0, x1] of [
    [196, 288],
    [352, 444],
  ] as Array<[number, number]>) {
    const t0 = ceilY(x0);
    const t1 = ceilY(x1);
    poly(
      ctx,
      [
        [x0, t0 - 3],
        [x1, t1 - 3],
        [x1, t1 + 1],
        [x0, t0 + 1],
      ],
      C.strip,
    );
    poly(
      ctx,
      [
        [x0 - 6, t0 + 1],
        [x1 + 6, t1 + 1],
        [x1 + 12, t1 + 24],
        [x0 - 12, t0 + 24],
      ],
      lin(ctx, 0, t0 + 1, 0, t0 + 24, [
        [0, 'rgba(188,214,228,0.18)'],
        [1, 'rgba(188,214,228,0)'],
      ]),
    );
  }

  // --- portholes on the left wall, skewed by the plane ---
  porthole(ctx, 78, 96, 20, 0.92, false, 11);
  porthole(ctx, 190, 100, 18, 0.86, true, 22);

  // ALF sticker near the corner (easter egg target)
  ctx.fillStyle = C.sticker;
  ctx.fillRect(292, 120, 8, 9);
  ctx.fillStyle = '#10161e';
  ctx.fillRect(294, 123, 1, 2);
  ctx.fillRect(297, 123, 1, 2);
  ctx.fillRect(294, 127, 4, 1);

  // hanging plants over the table
  hangingPlant(ctx, 96, WALL_TOP_0 + 4 + 2, 33);
  hangingPlant(ctx, 150, 12, 44);
  hangingPlant(ctx, 208, 16, 55);

  // --- kitchen nook on the right wall ---
  // counter: angled box
  poly(
    ctx,
    [
      [CORNER + 6, 150],
      [IW, 142],
      [IW, 196],
      [CORNER + 6, 196],
    ],
    C.counter,
  );
  poly(
    ctx,
    [
      [CORNER + 6, 146],
      [IW, 138],
      [IW, 142],
      [CORNER + 6, 150],
    ],
    C.counterTop,
  );
  // fridge: pushed to the far right so the counter stays visible beside it
  poly(
    ctx,
    [
      [CORNER + 94, 96],
      [CORNER + 126, 90],
      [CORNER + 126, 190],
      [CORNER + 94, 190],
    ],
    C.fridge,
  );
  poly(
    ctx,
    [
      [CORNER + 126, 90],
      [IW, 98],
      [IW, 190],
      [CORNER + 126, 190],
    ],
    lin(ctx, 0, 90, 0, 190, [
      [0, C.fridgeSide],
      [1, '#333d47'],
    ]),
  );
  poly(
    ctx,
    [
      [CORNER + 94, 96],
      [CORNER + 126, 90],
      [IW, 98],
      [CORNER + 98, 104],
    ],
    C.fridgeLit,
  );
  // open interior, spilling good light
  poly(
    ctx,
    [
      [CORNER + 98, 104],
      [CORNER + 122, 100],
      [CORNER + 122, 182],
      [CORNER + 98, 182],
    ],
    C.fridgeInner,
  );
  poly(
    ctx,
    [
      [CORNER + 98, 104],
      [CORNER + 122, 100],
      [CORNER + 122, 106],
      [CORNER + 98, 110],
    ],
    C.glow,
  );
  ctx.globalAlpha = 0.3;
  poly(
    ctx,
    [
      [CORNER + 98, 110],
      [CORNER + 122, 106],
      [CORNER + 122, 140],
      [CORNER + 98, 144],
    ],
    C.glow,
  );
  ctx.globalAlpha = 1;
  // shelves + contents
  ctx.fillStyle = C.fridgeSide;
  ctx.fillRect(CORNER + 98, 130, 24, 1);
  ctx.fillRect(CORNER + 98, 156, 24, 1);
  ctx.fillStyle = '#c04a38';
  ctx.fillRect(CORNER + 102, 119, 4, 9);
  ctx.fillStyle = '#6fa2c9';
  ctx.fillRect(CORNER + 110, 120, 3, 8);
  ctx.fillStyle = '#d0ab84';
  ctx.fillRect(CORNER + 116, 121, 5, 7);
  ctx.fillStyle = '#8ac96f';
  ctx.fillRect(CORNER + 104, 146, 4, 9);
  ctx.fillStyle = '#c9b24a';
  ctx.fillRect(CORNER + 112, 148, 6, 7);
  // specular on the fridge's lit edge
  ctx.fillStyle = C.spec;
  ctx.globalAlpha = 0.65;
  ctx.fillRect(CORNER + 94, 98, 1, 90);
  ctx.globalAlpha = 1;

  // cassette deck on the open counter, left of the fridge (easter egg target)
  poly(
    ctx,
    [
      [CORNER + 22, 130],
      [CORNER + 50, 128],
      [CORNER + 50, 144],
      [CORNER + 22, 146],
    ],
    C.deck,
  );
  ctx.fillStyle = C.reel;
  ctx.fillRect(CORNER + 26, 133, 5, 5);
  ctx.fillRect(CORNER + 35, 132, 5, 5);
  ctx.fillStyle = C.btn;
  ctx.fillRect(CORNER + 43, 135, 3, 2);
  ctx.fillStyle = C.spec;
  ctx.globalAlpha = 0.5;
  ctx.fillRect(CORNER + 22, 130, 28, 1);
  ctx.globalAlpha = 1;

  // --- LED ribbon along the left wall base ---
  poly(
    ctx,
    [
      [0, 196],
      [CORNER, 178],
      [CORNER, 182],
      [0, 200],
    ],
    lin(ctx, 0, 0, CORNER, 0, [
      [0, C.ribbon],
      [0.5, C.ribbonAlt],
      [1, C.ribbon],
    ]),
  );
  poly(
    ctx,
    [
      [0, 186],
      [CORNER, 168],
      [CORNER, 178],
      [0, 196],
    ],
    lin(ctx, 0, 0, 0, 1, [
      [0, 'rgba(255,90,60,0)'],
      [1, 'rgba(255,90,60,0.16)'],
    ]),
  );

  // --- floor: shag carpet sweeping toward the camera ---
  poly(
    ctx,
    [
      [0, WALL_BASE_0],
      [CORNER, WALL_BASE_L],
      [IW, WALL_BASE_R],
      [IW, IH],
      [0, IH],
    ],
    lin(ctx, 0, WALL_BASE_0, 0, IH, [
      [0, C.carpetTop],
      [0.45, C.carpetBase],
      [1, C.carpetDark],
    ]),
  );
  // perspective shag: denser and darker toward the back
  for (let i = 0; i < 1400; i++) {
    const x = Math.floor(rnd() * IW);
    const y = Math.floor(WALL_BASE_L + rnd() * (IH - WALL_BASE_L));
    const r = rnd();
    ctx.fillStyle = r > 0.72 ? C.carpetLit : r > 0.4 ? C.carpetBase : C.carpetDark;
    ctx.fillRect(x, y, 1, r > 0.85 ? 2 : 1);
  }
  // rug under the table, angled with the room
  poly(
    ctx,
    [
      [58, 214],
      [238, 202],
      [268, 244],
      [40, 258],
    ],
    C.carpetDark,
  );
  poly(
    ctx,
    [
      [66, 217],
      [232, 206],
      [256, 240],
      [50, 252],
    ],
    C.carpetBase,
  );
  ctx.strokeStyle = C.carpetLit;
  ctx.globalAlpha = 0.6;
  ctx.beginPath();
  ctx.moveTo(66, 217);
  ctx.lineTo(232, 206);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // --- pools of light on the floor ---
  // porthole starlight, cool and angled
  for (const [px, pr] of [
    [78, 34],
    [190, 30],
  ] as Array<[number, number]>) {
    poly(
      ctx,
      [
        [px - pr, 208],
        [px + pr, 202],
        [px + pr + 26, 252],
        [px - pr + 10, 260],
      ],
      rad(ctx, px, 226, pr + 22, [
        [0, 'rgba(140,170,210,0.22)'],
        [1, 'rgba(140,170,210,0)'],
      ]),
    );
  }
  // fridge glow spilling onto the floor
  poly(
    ctx,
    [
      [CORNER + 60, 190],
      [CORNER + 150, 190],
      [CORNER + 160, 246],
      [CORNER + 50, 246],
    ],
    rad(ctx, CORNER + 110, 200, 80, [
      [0, 'rgba(255,217,138,0.22)'],
      [1, 'rgba(255,217,138,0)'],
    ]),
  );
  // LED ribbon wash
  poly(
    ctx,
    [
      [0, 200],
      [CORNER, 182],
      [CORNER, 206],
      [0, 226],
    ],
    lin(ctx, 0, 0, 0, 1, [
      [0, 'rgba(255,120,60,0.14)'],
      [1, 'rgba(255,120,60,0)'],
    ]),
  );

  // --- display table: angled box, middle distance ---
  // cast shadow
  poly(
    ctx,
    [
      [96, 236],
      [216, 226],
      [236, 250],
      [86, 262],
    ],
    'rgba(0,0,0,0.35)',
  );
  // top
  poly(
    ctx,
    [
      [92, 208],
      [212, 198],
      [228, 214],
      [84, 226],
    ],
    lin(ctx, 0, 198, 0, 226, [
      [0, C.woodLit],
      [1, C.wood],
    ]),
  );
  // front face
  poly(
    ctx,
    [
      [84, 226],
      [228, 214],
      [228, 224],
      [84, 236],
    ],
    C.woodDark,
  );
  // legs
  ctx.fillStyle = C.woodDark;
  ctx.fillRect(96, 232, 5, 22);
  ctx.fillRect(210, 220, 5, 20);
  // cushions, angled
  for (const [cx, cy] of [
    [104, 226],
    [176, 218],
  ] as Array<[number, number]>) {
    poly(
      ctx,
      [
        [cx, cy],
        [cx + 26, cy - 3],
        [cx + 26, cy + 8],
        [cx, cy + 11],
      ],
      C.cushion,
    );
    poly(
      ctx,
      [
        [cx, cy],
        [cx + 26, cy - 3],
        [cx + 24, cy - 5],
        [cx - 2, cy - 2],
      ],
      C.cushionLit,
    );
    ctx.fillStyle = C.cushionDark;
    ctx.fillRect(cx + 4, cy + 3, 18, 1);
    ctx.fillRect(cx + 4, cy + 6, 18, 1);
  }
  // troll doll on the table (easter egg target)
  ctx.fillStyle = C.trollHair;
  ctx.fillRect(148, 190, 8, 8);
  ctx.fillStyle = C.trollFace;
  ctx.fillRect(150, 194, 4, 4);
  ctx.fillStyle = '#10161e';
  ctx.fillRect(150, 195, 1, 1);
  ctx.fillRect(153, 195, 1, 1);
  ctx.fillRect(151, 197, 2, 1);
  ctx.fillStyle = C.trollBody;
  ctx.fillRect(149, 198, 6, 8);
  ctx.fillStyle = C.spec;
  ctx.globalAlpha = 0.4;
  ctx.fillRect(148, 190, 8, 1);
  ctx.globalAlpha = 1;

  // --- wall/floor ambient occlusion ---
  poly(
    ctx,
    [
      [0, WALL_BASE_0 - 6],
      [CORNER, WALL_BASE_L - 6],
      [IW, WALL_BASE_R - 6],
      [IW, WALL_BASE_R + 6],
      [CORNER, WALL_BASE_L + 6],
      [0, WALL_BASE_0 + 6],
    ],
    lin(ctx, 0, WALL_BASE_0 - 6, 0, WALL_BASE_0 + 6, [
      [0, 'rgba(0,0,0,0.4)'],
      [1, 'rgba(0,0,0,0)'],
    ]),
  );

  // --- vignette: the void closing in, like the reference ---
  poly(
    ctx,
    [
      [0, 0],
      [IW, 0],
      [IW, IH],
      [0, IH],
    ],
    rad(ctx, IW * 0.48, IH * 0.52, IW * 0.62, [
      [0, 'rgba(0,0,0,0)'],
      [0.62, 'rgba(0,0,0,0)'],
      [1, 'rgba(4,6,10,0.55)'],
    ]),
  );

  return cv;
}