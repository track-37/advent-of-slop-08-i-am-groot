// Teen Groot, drawn procedurally at pixel scale.
//
// Built from the research: a humanoid understructure (head/chest/pelvis + spine)
// converted to wood. Big eyes set below the head's midline, tiny mouth, no nose,
// jagged twig crown, root feet flaring like bell-bottoms, bark grain that flows
// along the limbs — sparse, so he reads as a teenager and not a scarecrow.
// Per the MPC rule, grain stays rugged on the sides of the face and recedes on
// the front: the face front is the lighter brown, the sides stay dark.
// Canon props: headphones around the neck, handheld game console in hand.

export const GROOT_X = 250; // feet centre, internal px
export const GROOT_Y = 252;
// Closer camera: Groot is drawn at 1.5x the old pixel scale so he fills the frame.
const S = 1.5;

export type Mood = 'idle' | 'speaking' | 'annoyed' | 'shocked';

const BASE = '#8a5a33';
const DARK = '#6e4526';
const GRAIN = '#7a4e2b';
const LIGHT = '#a9743f';
const KNOT = '#4a2d15';
const SOCKET = '#241608';
const GLINT = '#e8f2d8';
const TWIG = '#5c3a1e';
const LEAF = '#5f9f4f';
const PHONE = '#3a72c8';
const CUP = '#2a2f3a';
const CONSOLE = '#9aa4ad';
const SCREEN = '#7ee0a3';
const RIM = '#8fb4d0'; // cool key from the portholes
const WARM = '#c07a3c'; // bounce from the open fridge

interface Grain {
  x: number;
  y0: number;
  y1: number;
  c: string;
}

// Bark grain, computed once: short vertical runs with jitter, sparse on purpose.
function buildGrain(): Grain[] {
  const out: Grain[] = [];
  let seed = 99;
  const rnd = (): number => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const run = (x: number, y0: number, y1: number): void => {
    let cx = x;
    let cy = y0;
    while (cy < y1 - 2) {
      const step = 3 + Math.floor(rnd() * 4);
      out.push({ x: cx, y0: cy, y1: Math.min(cy + step, y1), c: rnd() > 0.5 ? DARK : GRAIN });
      cy += step + 1 + Math.floor(rnd() * 3);
      cx += rnd() > 0.6 ? (rnd() > 0.5 ? 1 : -1) : 0;
    }
  };
  // torso: four sparse columns
  for (const x of [-5, -2, 1, 4]) run(x, -55, -32);
  // legs: one column each
  run(-7, -28, -8);
  run(5, -28, -8);
  // head: rugged on the sides only (the MPC rule)
  run(-8, -77, -61);
  run(7, -77, -61);
  return out;
}

const GRAIN_SEGS = buildGrain();
const KNOTS: Array<[number, number]> = [
  [-3, -47],
  [4, -36],
  [6, -66],
];

export function drawGroot(
  ctx: CanvasRenderingContext2D,
  t: number,
  mood: Mood,
  blink: boolean,
): void {
  const ox = GROOT_X;
  const oy = GROOT_Y;
  // Idle bob: one pixel, slow. Speaking: faster, smaller. Shocked: frozen stiff.
  const bob =
    mood === 'shocked'
      ? 0
      : mood === 'speaking'
        ? Math.round(Math.sin(t * 9))
        : Math.round(Math.sin(t * 1.7) * 0.7);
  const lean = mood === 'annoyed' ? 1 : 0;

  const R = (x: number, y: number, w: number, h: number, c: string): void => {
    ctx.fillStyle = c;
    ctx.fillRect(
      Math.round(ox + x * S),
      Math.round(oy + y * S),
      Math.max(1, Math.round(w * S)),
      Math.max(1, Math.round(h * S)),
    );
  };

  // cast shadow, thrown right by the porthole key light
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(ox + 8 * S, oy + 1 * S, 17 * S, 4 * S, 0, 0, Math.PI * 2);
  ctx.fill();

  // --- root feet, flaring outward like bell-bottom cuffs ---
  R(-12, -5, 11, 5, BASE);
  R(-14, -3, 3, 2, DARK);
  R(-5, -3, 3, 2, DARK);
  R(1, -5, 11, 5, BASE);
  R(2, -3, 3, 2, DARK);
  R(11, -3, 3, 2, DARK);

  // --- legs ---
  R(-9, -30, 6, 26, BASE);
  R(-9, -30, 1, 26, DARK);
  R(3, -30, 6, 26, BASE);
  R(8, -30, 1, 26, DARK);

  // --- torso, tapering to the waist ---
  R(-10, -58 + bob, 20, 7, BASE); // shoulders
  R(-9, -51 + bob, 18, 8, BASE);
  R(-8, -43 + bob, 16, 8, BASE);
  R(-7, -35 + bob, 14, 7, BASE);
  R(-10, -58 + bob, 20, 1, DARK);
  R(-10, -58 + bob, 1, 7, DARK);
  R(9, -58 + bob, 1, 7, DARK);

  // --- bark grain + knots ---
  for (const g of GRAIN_SEGS) {
    const yOff = g.y0 < -28 ? bob : 0; // torso grain rides the bob, legs don't
    R(g.x, g.y0 + yOff, 1, g.y1 - g.y0, g.c);
  }
  for (const [kx, ky] of KNOTS) {
    const yOff = ky < -28 ? bob : 0;
    R(kx, ky + yOff, 2, 2, KNOT);
  }

  // --- left arm, hanging ---
  R(-13, -57 + bob, 4, 11, BASE);
  R(-14, -46 + bob, 4, 10, BASE);
  R(-14, -36 + bob, 5, 3, DARK); // branch hand

  // --- right arm, bent up, holding the console ---
  R(9, -57 + bob, 4, 10, BASE);
  R(6, -49 + bob, 5, 4, BASE);
  R(4, -51 + bob, 10, 8, CONSOLE);
  const screenOn = mood === 'speaking' ? Math.sin(t * 12) > -0.4 : Math.sin(t * 2.2) > -0.7;
  R(5, -50 + bob, 6, 5, screenOn ? SCREEN : '#3f5a4a');
  R(12, -49 + bob, 1, 2, DARK);

  // --- head ---
  const hy = bob;
  R(-9, -80 + hy + lean, 18, 4, BASE); // crown block
  R(-7, -82 + hy + lean, 14, 2, BASE);
  R(-9, -76 + hy + lean, 18, 16, BASE); // face block
  R(-7, -60 + hy + lean, 14, 3, BASE); // jaw
  // face front recedes (lighter), sides stay rugged (darker)
  R(-6, -76 + hy + lean, 12, 17, LIGHT);
  R(-9, -76 + hy + lean, 3, 19, DARK);
  R(6, -76 + hy + lean, 3, 19, DARK);

  // twigs on the crown — longer when shocked
  const twigBoost = mood === 'shocked' ? 2 : 0;
  R(-6, -87 + hy + lean - twigBoost, 1, 5 + twigBoost, TWIG);
  R(-2, -89 + hy + lean - twigBoost, 1, 7 + twigBoost, TWIG);
  R(2, -86 + hy + lean - twigBoost, 1, 6 + twigBoost, TWIG);
  R(6, -84 + hy + lean - twigBoost, 1, 4 + twigBoost, TWIG);
  R(-2, -90 + hy + lean - twigBoost, 2, 2, LEAF); // one young leaf

  // --- face ---
  const eyeY = -74 + hy + lean;
  if (blink && mood !== 'shocked') {
    R(-7, eyeY + 3, 5, 2, DARK); // lids closed
    R(2, eyeY + 3, 5, 2, DARK);
  } else {
    R(-7, eyeY, 5, 6, SOCKET);
    R(2, eyeY, 5, 6, SOCKET);
    const g = mood === 'shocked' ? 2 : 1;
    R(-4, eyeY + 1, g + 1, g + 1, GLINT);
    R(5, eyeY + 1, g + 1, g + 1, GLINT);
  }
  // brow ridges carry the mood — the mouth barely moves
  if (mood === 'annoyed') {
    R(-8, eyeY - 2, 4, 2, DARK);
    R(-4, eyeY - 1, 3, 2, DARK); // inner end dropped
    R(4, eyeY - 2, 4, 2, DARK);
    R(1, eyeY - 1, 3, 2, DARK);
  } else if (mood === 'shocked') {
    R(-8, eyeY - 3, 6, 2, DARK);
    R(2, eyeY - 3, 6, 2, DARK);
  } else {
    R(-8, eyeY - 2, 6, 2, DARK);
    R(2, eyeY - 2, 6, 2, DARK);
  }
  // mouth: a tiny slash; open while speaking
  if (mood === 'speaking' && Math.sin(t * 11) > 0) {
    R(-2, -64 + hy + lean, 4, 3, SOCKET);
  } else {
    R(-2, -64 + hy + lean, 4, 1, SOCKET);
  }

  // --- headphones around the neck, not on the ears ---
  R(-10, -59 + hy, 20, 2, PHONE);
  R(-13, -62 + hy, 4, 7, CUP);
  R(9, -62 + hy, 4, 7, CUP);
  R(-13, -62 + hy, 4, 1, PHONE);
  R(9, -62 + hy, 4, 1, PHONE);

  // --- light response: cool rim from the portholes (left), warm bounce (right) ---
  ctx.globalAlpha = 0.5;
  R(-10, -58 + bob, 1, 7, RIM);
  R(-9, -30, 1, 26, RIM);
  R(-9, -80 + hy + lean, 1, 19, RIM);
  R(-13, -57 + bob, 1, 11, RIM);
  ctx.globalAlpha = 0.35;
  R(9, -58 + bob, 1, 7, WARM);
  R(8, -30, 1, 26, WARM);
  R(6, -76 + hy + lean, 1, 16, WARM);
  ctx.globalAlpha = 1;
  // console screen glow climbing his chin
  if (screenOn) {
    ctx.globalAlpha = 0.16;
    R(-4, -62 + hy + lean, 9, 4, SCREEN);
    ctx.globalAlpha = 1;
  }
}