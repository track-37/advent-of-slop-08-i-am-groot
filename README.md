# I Am Groot

Day 8 of [Advent of AI Slop](https://advent-of-slop.quesma.com/day/8/): a language lesson for Teen
Groot aboard the Milano. You are his teacher. You type anything you like — but the ship's translation
matrix only knows one sentence, and the ten slots fill with **I am Groot**, in order, no matter what
your fingers actually hit. When the sentence completes, Groot performs it, and the crew — off-screen,
shouting from the edges of the frame — reacts as if he had said something unspeakable. Nothing is ever
stated. The reactions carry it.

- **The hijacked keyboard** — desktop: any key fills the next slot; wrong keys wiggle and the hint
  admits the matrix only knows one sentence. Touch devices: a fake pixel keyboard, same rules.
- **Six lessons, one ramp** — from a calm "no, Groot, that's not how you say it" to a full mutiny of
  overlapping speech bubbles, a rising chaos meter and a hull rumble. After lesson six the ramp stays
  maxed and the lessons cycle.
- **The crew** — Star-Lord, Drax, Rocket, Gamora and Mantis are present but never seen: only speech
  bubbles slide in from the sides, each with its own name plate (✨ Star Lord ✨, brown Drax, silver
  Rocket, green Gamora, flowy-cursive Mantis). Nebula is not present.
- **Teen Groot** — moody gamer per the canon concept art: headphones round his neck, handheld console
  in hand, twig crown, huge low-set eyes, tiny mouth. He idles, blinks, eye-rolls, shrugs, and freezes
  stiff when the crew explodes.
- **The Milano** — the common area in 3/4 view: portholes with starlight pools, hanging plants, the
  display table with yellow cushions, the fridge with its door broken and permanently open spilling
  warm light, the cassette deck, the LED ribbon, shag carpet — dark interior, practical light pools,
  vignette closing into the void.
- **Easter eggs** — the troll doll squeals, the ALF sticker is "a limited edition", and the cassette
  deck plays four bars of chiptune (Mantis loves this song).
- **Sound** — text plus synthesised SFX only (wooden clacks, a woody creak, gasp stings, rumble,
  squeak, chiptune), behind a mute toggle, unlocked on first gesture. No voices, no samples.

## Sources

No external pictures, sounds or fonts are used — the scene is drawn procedurally on a 480×270 canvas
and every sound is synthesised with WebAudio (`src/scene.ts`, `src/groot.ts`, `src/audio.ts`). The
build was grounded in research about the subjects:

- Teen Groot's design, headphones and console: Anthony Francisco's Marvel Studios concept art for
  Baby/Tween/Teen Groot — [ComicBook.com](https://comicbook.com/marvel/news/leaner-baby-teen-groot-concept-art/),
  [ScreenRant](https://screenrant.com/guardians-galaxy-2-teenage-groot-concept-art/); height and
  posture: [dimensions.com](https://www.dimensions.com/element/teenage-groot).
- The bark rule used on his face (rugged at the sides, receding on the front, so he reads young):
  MPC VFX supervisor Nicolas Aithadi — [slashfilm.com](https://www.slashfilm.com/1327885/groot-not-as-old-as-looks-in-guardians-of-the-galaxy/).
- Figure-first construction of a Groot body (humanoid understructure converted to wood, root feet,
  branch fingers): [drawingforall.net](https://www.drawingforall.net/how-to-draw-groot/),
  [superprof.com](https://www.superprof.com/blog/drawing-groot/).
- The Milano's interior: two-level set with flight deck over living quarters, fluorescent/LED practicals —
  [American Cinematographer](https://theasc.com/article/space-cases-guardians-of-the-galaxy/); muscle-car
  chrome, Chuck Yeager test-pilot inspiration, 1980s nostalgia (tape deck, shag carpet, ALF stickers,
  Troll dolls) — [Motion Picture.org](https://www.motionpictures.org/2014/07/space-creators-building-the-guardians-of-the-galaxy/);
  Vol. 2 lower-deck LED relight — [Set Decorators Society](https://www.setdecorators.org/articles/setdecor-film-guardians?legacy=1052164020);
  room-by-room layout including the fridge with its broken, permanently open door —
  [Marvel Fandom](https://marvels-guardians-of-the-galaxy.fandom.com/wiki/Milano); the red/orange-on-black
  80s-arcade screen language — [Territory Studio](https://www.vice.com/en/article/heres-why-star-lords-spaceship-looks-like-an-80s-sports-car/).

`public/preview.png` is a 1200×630 headless-Chrome screenshot of the full-mutiny moment, approved by
the author before shipping.

## How it was made

Built on 2026-12-12 with **OpenCode** as the agent and **Qwen 4** as the model, in four rounds:
core loop on a flat side-on scene (hijacked keyboard, lessons, bubbles) → a full art rework into the
angled 3/4 room with pooled light after the user's reference image → sound, touch keyboard and
easter eggs → preview and README. Plan approved before building; the art direction questions (camera,
renderer, lighting, rework scope) were asked and answered up front.

Tokens used by the build session (from the OpenCode session database, as of its final push):
≈1.21M input / ≈61K output / ≈57K reasoning / ≈8.6M cache-read.

## Commands

```sh
pnpm install
pnpm dev      # http://localhost:5173/
pnpm build    # typecheck + build; must pass before every push
```

Published on every push to `main` at
`https://track-37.github.io/advent-of-slop-08-i-am-groot/`.