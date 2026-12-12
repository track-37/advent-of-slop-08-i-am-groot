// I Am Groot — Day 8.
//
// The gag: the player types anything they like, but the ten slots only ever
// fill with "I am Groot", in order, no matter what was typed. When the sentence
// completes, Teen Groot performs it — and the off-screen crew reacts as if he
// had said something unforgivable. Nothing is ever stated.

import './style.css';
import { renderScene, IW, IH } from './scene';
import { drawGroot, GROOT_X, GROOT_Y, type Mood } from './groot';
import { LESSONS, SPEAKER_NAMES, BUBBLE_TOPS, type Lesson, type SpeakerId } from './lessons';
import { clack, creak, gasp, rumble, squeak, buzz, jingle, setMuted } from './audio';

const app = document.querySelector<HTMLElement>('#app');
if (app === null) throw new Error('Missing #app in index.html');

// --- DOM -------------------------------------------------------------------

app.innerHTML = `
  <div id="stage">
    <canvas id="scene" width="${IW}" height="${IH}"></canvas>
    <div id="topbar">
      <p id="lesson-title"></p>
      <p id="lesson-prompt"></p>
    </div>
    <div id="hud">
      <span id="chaos-label">chaos</span>
      <div id="chaos-track"><div id="chaos-fill"></div></div>
      <button id="mute" type="button" aria-pressed="false">sound: on</button>
    </div>
    <div id="bubbles"></div>
  </div>
  <div id="dock">
    <div id="kbd" aria-label="keyboard"></div>
    <div id="slots" aria-label="the sentence"></div>
    <p id="hint">type anything — the matrix will only allow <em>one sentence</em></p>
  </div>
`;

const stage = app.querySelector<HTMLElement>('#stage');
const canvas = app.querySelector<HTMLCanvasElement>('#scene');
const bubblesEl = app.querySelector<HTMLElement>('#bubbles');
const titleEl = app.querySelector<HTMLElement>('#lesson-title');
const promptEl = app.querySelector<HTMLElement>('#lesson-prompt');
const hintEl = app.querySelector<HTMLElement>('#hint');
const slotsEl = app.querySelector<HTMLElement>('#slots');
const chaosFill = app.querySelector<HTMLElement>('#chaos-fill');
const muteBtn = app.querySelector<HTMLButtonElement>('#mute');
if (
  stage === null ||
  canvas === null ||
  bubblesEl === null ||
  titleEl === null ||
  promptEl === null ||
  hintEl === null ||
  slotsEl === null ||
  chaosFill === null ||
  muteBtn === null
) {
  throw new Error('Missing page elements');
}

const ctx0 = canvas.getContext('2d');
if (ctx0 === null) throw new Error('no 2d context');
ctx0.imageSmoothingEnabled = false;

// TS v7 does not carry null-narrowing of a const into closures: alias them here.
const stageEl: HTMLElement = stage;
const canvasEl: HTMLCanvasElement = canvas;
const bubblesEl2: HTMLElement = bubblesEl;
const chaosBar: HTMLElement = chaosFill;
const hintEl2: HTMLElement = hintEl;
const titleEl2: HTMLElement = titleEl;
const promptEl2: HTMLElement = promptEl;
const muteBtn2: HTMLButtonElement = muteBtn;
const ctx: CanvasRenderingContext2D = ctx0;

const scene = renderScene();

// The sentence: I, ␣, a, m, ␣, G, r, o, o, t — the only sentence allowed.
const SENTENCE = ['I', ' ', 'a', 'm', ' ', 'G', 'r', 'o', 'o', 't'];
const slotEls: HTMLDivElement[] = SENTENCE.map((ch, i) => {
  const el = document.createElement('div');
  el.className = 'slot' + (ch === ' ' ? ' space' : '');
  el.textContent = ch === ' ' ? '␣' : ch;
  el.setAttribute('aria-label', `character ${i + 1}`);
  slotsEl.append(el);
  return el;
});

// Fake keyboard on touch devices only; desktop keeps the real keyboard.
const kbdEl = app.querySelector<HTMLElement>('#kbd');
if (kbdEl === null) throw new Error('Missing #kbd');
const kbdHost: HTMLElement = kbdEl;
if (window.matchMedia('(pointer: coarse)').matches) {
  document.body.classList.add('coarse');
  for (const row of ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM']) {
    const rowEl = document.createElement('div');
    rowEl.className = 'krow';
    for (const ch of row) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = ch;
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        advance(true);
      });
      rowEl.append(b);
    }
    kbdHost.append(rowEl);
  }
  const lastRow = document.createElement('div');
  lastRow.className = 'krow';
  const wide = document.createElement('button');
  wide.type = 'button';
  wide.textContent = '···';
  wide.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    advance(true);
  });
  lastRow.append(wide);
  kbdHost.append(lastRow);
}

// --- state ------------------------------------------------------------------

let phase: 'typing' | 'speaking' | 'reacting' = 'typing';
let filled = 0;
let lessonIdx = 0;
let chaos = 0;
let muted = false; // explicit boolean, never derived from aria-pressed
let mood: Mood = 'idle';
let nextBlink = 2.5;
let blinkUntil = -1;
let lastKeyAt = 0;
let pending: number[] = [];
let grootSay: HTMLElement | null = null;

const lesson = (): Lesson => LESSONS[lessonIdx % LESSONS.length] as Lesson;

function setLessonUi(): void {
  const l = lesson();
  titleEl2.textContent = `Lesson ${(lessonIdx % LESSONS.length) + 1} of ${LESSONS.length} — ${l.title}`;
  promptEl2.textContent = l.prompt;
}

function resetSlots(): void {
  filled = 0;
  for (const el of slotEls) el.classList.remove('filled');
}

function schedule(fn: () => void, ms: number): void {
  pending.push(window.setTimeout(fn, ms));
}

function clearPending(): void {
  for (const id of pending) window.clearTimeout(id);
  pending = [];
}

// --- the hijacked keyboard ---------------------------------------------------

function refuse(): void {
  buzz();
  hintEl2.classList.add('refuse');
  hintEl2.innerHTML = 'the matrix only knows <em>one sentence</em>';
  schedule(() => {
    hintEl2.classList.remove('refuse');
    hintEl2.innerHTML = 'type anything — the matrix will only allow <em>one sentence</em>';
  }, 1200);
}

function advance(force = false): void {
  const now = performance.now();
  // The throttle absorbs held-key repeats; discrete presses and taps are always real.
  if (!force && now - lastKeyAt < 110) return; // typewriter throttle, keeps the slots readable
  lastKeyAt = now;
  if (phase !== 'typing') {
    refuse();
    return;
  }
  const el = slotEls[filled];
  if (el === undefined) return;
  el.classList.add('filled');
  filled++;
  clack();
  if (filled === SENTENCE.length) speak();
}

window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key.length > 1 && e.key !== 'Enter') return;
  e.preventDefault();
  advance(!e.repeat);
});

// --- performing ---------------------------------------------------------------

function mapToStage(ix: number, iy: number): { x: number; y: number } {
  const sr = stageEl.getBoundingClientRect();
  const cr = canvasEl.getBoundingClientRect();
  // object-fit: contain letterboxes the drawing inside the element box
  const scale = Math.min(cr.width / IW, cr.height / IH);
  const ox = (cr.width - IW * scale) / 2;
  const oy = (cr.height - IH * scale) / 2;
  return { x: cr.left - sr.left + ox + ix * scale, y: cr.top - sr.top + oy + iy * scale };
}

function speak(): void {
  phase = 'speaking';
  mood = 'speaking';
  creak();
  const l = lesson();
  const p = mapToStage(GROOT_X, GROOT_Y - 140);
  grootSay = document.createElement('div');
  grootSay.className = 'groot-say';
  grootSay.textContent = l.grootLine;
  grootSay.style.left = `${p.x}px`;
  grootSay.style.top = `${p.y}px`;
  bubblesEl2.append(grootSay);
  schedule(react, 1600);
}

function spawnBubble(speaker: SpeakerId, text: string, side: 'left' | 'right', index: number): HTMLElement {
  const el = document.createElement('div');
  el.className = `bubble ${side}`;
  el.style.top = `${BUBBLE_TOPS[index % BUBBLE_TOPS.length]}%`;
  const name = document.createElement('span');
  name.className = `name n-${speaker}`;
  name.textContent = SPEAKER_NAMES[speaker];
  const body = document.createElement('span');
  body.className = 'text';
  body.textContent = text;
  el.append(name, body);
  bubblesEl2.append(el);
  return el;
}

let lastBad = false;
function flashMood(m: Mood, ms: number): void {
  mood = m;
  schedule(() => {
    mood = phase === 'reacting' ? (lastBad ? 'shocked' : 'annoyed') : 'idle';
  }, ms);
}

function react(): void {
  phase = 'reacting';
  if (grootSay !== null) {
    grootSay.remove();
    grootSay = null;
  }
  const l = lesson();
  chaos = Math.min(1, chaos + l.chaos);
  lastBad = l.chaos >= 0.15;
  mood = lastBad ? 'shocked' : 'annoyed';
  if (l.chaos >= 0.2) rumble();
  l.bubbles.forEach((b, i) => {
    schedule(() => {
      spawnBubble(b.speaker, b.text, b.side, i);
      gasp();
    }, 250 + i * 650);
  });
  const done = 250 + l.bubbles.length * 650 + 1500;
  schedule(endLesson, done);
}

function endLesson(): void {
  clearPending();
  bubblesEl2.replaceChildren();
  grootSay = null;
  mood = 'idle';
  phase = 'typing';
  resetSlots();
  lessonIdx++;
  setLessonUi();
}

// --- chrome ---------------------------------------------------------------------

muteBtn2.addEventListener('click', () => {
  muted = !muted;
  setMuted(muted);
  muteBtn2.textContent = muted ? 'sound: off' : 'sound: on';
  muteBtn2.setAttribute('aria-pressed', String(muted));
});

// --- easter eggs: the set dressing is clickable ---
const EGGS: Array<{ x0: number; y0: number; x1: number; y1: number; hit: () => void }> = [
  {
    // troll doll on the table
    x0: 146,
    y0: 188,
    x1: 158,
    y1: 208,
    hit: () => {
      squeak();
      flashMood('annoyed', 1600);
    },
  },
  {
    // ALF sticker by the corner
    x0: 290,
    y0: 118,
    x1: 302,
    y1: 131,
    hit: () => {
      const el = spawnBubble('star', 'Hey. That is a limited edition.', 'left', 0);
      schedule(() => el.remove(), 2600);
    },
  },
  {
    // cassette deck on the counter
    x0: 350,
    y0: 126,
    x1: 382,
    y1: 148,
    hit: () => {
      const dur = jingle();
      const el = spawnBubble('mantis', 'I love this song!!', 'right', 0);
      schedule(() => el.remove(), (dur + 1.6) * 1000);
    },
  },
];
canvasEl.addEventListener('pointerdown', (e) => {
  const r = canvasEl.getBoundingClientRect();
  const scale = Math.min(r.width / IW, r.height / IH);
  const ox = (r.width - IW * scale) / 2;
  const oy = (r.height - IH * scale) / 2;
  const ix = (e.clientX - r.left - ox) / scale;
  const iy = (e.clientY - r.top - oy) / scale;
  for (const egg of EGGS) {
    if (ix >= egg.x0 && ix <= egg.x1 && iy >= egg.y0 && iy <= egg.y1) {
      egg.hit();
      return;
    }
  }
});

// --- loop ------------------------------------------------------------------------

let last = performance.now();
function frame(now: number): void {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;

  // chaos decays slowly between offenses
  chaos = Math.max(0, chaos - dt * 0.02);
  chaosBar.style.width = `${Math.round(chaos * 100)}%`;

  // blinking
  if (t > nextBlink) {
    blinkUntil = t + 0.13;
    nextBlink = t + 2.2 + Math.random() * 3;
  }
  const blinking = t < blinkUntil;

  ctx.drawImage(scene, 0, 0);
  drawGroot(ctx, t, mood, blinking);

  requestAnimationFrame(frame);
}

setLessonUi();
requestAnimationFrame(frame);

// Debug handle for headless tests.
(window as unknown as Record<string, unknown>).grootlab = {
  advance,
  state: () => ({ phase, filled, lessonIdx, chaos }),
  setLesson: (i: number): void => {
    clearPending();
    bubblesEl2.replaceChildren();
    grootSay = null;
    mood = 'idle';
    phase = 'typing';
    lessonIdx = i;
    resetSlots();
    setLessonUi();
  },
};