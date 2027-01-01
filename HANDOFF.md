# Koi Pond: handoff

Current: **build 0.50, 2026-12-29** (shown on screen 2 s after the opening zoom ends, for 6 s).
0.23-0.33 were published together at Marco's request on 2026-12-29: **public is 0.50** (0.34-0.37, 0.38-0.41, 0.42-0.47, 0.48, then 0.49-0.50).
Private test link: https://claude.ai/artifact/3T6CVCTLRmurVdiYRXWHnW

## Working rules (from Mark)
- Source app `markdmackenzie/skyclock` is read only: never change or push to it.
- A single self-contained `index.html`; no libraries, no network calls.
- Must work on iPhone/iPad Safari and Windows Chrome.
- Don't add features or redesign unless asked.
- Put a build number and date where they can be checked without cluttering the pond.
- Give a test link with each build. Don't publish publicly unless asked.
- Never use his computer without explicit permission.
- Keep this file current.

## Layout
| Path | What |
|---|---|
| `index.html` | built app (don't edit by hand) |
| `src/template.html` | page, rendering, fish meshes, lilies, frogs, dragonflies, garden, camera, input |
| `src/sim.js` | 2D swim, feed, splash and flake code taken from Sky Clock 10.39 (`ClockStyles` `id:'koi'`), patched so feeding fish allow for their avoidance nudge; goes where `/*SIM*/` is |
| `build.py` | builds `index.html` and `version.json` |
| `changes.json` | what changed in each build, newest first. Add an entry with every build. Deliberately not shown in the app (no What's new or history button) |
| `flat/index.html` | the earlier flat (not 3D) build 0.3, kept for comparison |
| `tools/*.js` | headless Chromium checks (need Node and Playwright): `overlap`, `vis` (on screen), `resize` (frogs stay on leaves), `far` (feeding at the pond's far parts) |

Bump the build label (`#build` in the template) with every build.

## What's in it
- 23 koi (18 until 0.31) at varied depths; they surface to feed, then disperse. `apart()` keeps them out of each other and the lily stems; `VIEW` keeps them in the overhead view.
- Lily pads, flowers and stems (stems fade out a short way below the leaf, sooner in tilted views); two frogs; visiting dragonflies.
- Overhead is all water. Tilting toward 30 degrees widens the lens, lifts the gaze and pulls back (`camera()`) to show the shore, garden, trees, horizon and sun (`buildScene()`, `BACK_FS`).
- One fixed daytime look. No shadows (removed on request; lighting may be revisited).
- Frame rate: up to 60 while dragging or tilting, 30 while busy, 20 when calm.

## Changed from the original brief
The brief asked for a faithful flat copy with a round, rimmed pond. Later requests replaced that with the 3D pond and garden.

## Open
- Runs on iPhone; smoothness not yet reported. About 210k triangles in the tilted views; thin the trees first if it stutters.
- Trees softened with leaf sprays (`LEAF_VS`/`LEAF_FS`, `spray()`); Mark approved them. 0.22 is public.
- Fins and tails can still brush between fish.
- Public at https://markdmackenzie.github.io/koipond/ (GitHub Pages, main, root; repo is public). Pushing `index.html` to main publishes it: keep new builds on the private test link until Mark says to publish.
- Sky Clock's slow drift and keep-awake were not carried over (undecided).

## Icon
0.17 adds a favicon and Home Screen icon (gold and white koi, whole body; approved by Marco), inlined as data URIs in the head of `src/template.html`. Source SVG: `icon/favicon.svg`. 0.22 is public.

## 0.18 (public)
Landscape distortion on iPhone: the canvas is now re-checked against its on-screen size every frame (`fit()`), not only on `resize`. Published at Marco's request.

## 0.19 (public): tea garden music
`src/music.js` (inlined by build.py at `/*MUSIC*/`), Web Audio only, randomized so it never repeats. Koto (Karplus-Strong), shakuhachi-style flute, rare bell, sparse water drops, very faint echo. No rushing water (Marco's wish). Rests between koto phrases 9-14 s, every 3-6 phrases 16.5-20 s with a flute fading in and out. Speaker button top right, off at start. Published at Marco's request.

## 0.20 (public)
Music rises while there is food in the water: `stir()` in `src/music.js` adds a light rippling koto figure, a flute swell and a few extra drops, then slows and fades. Published at Marco's request.

## 0.21-0.22 (0.22 is public)
Water sounds: `splash()` in `src/music.js` sounds only for thrashing tails (6th argument of `Pond.splash`, set in sim.js), not for gulps (Marco's wish; a gulp smack might come later). `plop()` when a frog jumps in. Sets `navigator.audioSession.type = 'playback'` while sound is on, so the iPhone silent switch does not mute it (on its own this did not work on Marco's iPhone via the test link). 0.22 also loops a silent `<audio>` element while sound is on; awaiting Marco's check. 0.22 also adds `Pond.hop`: a small splash as a frog jumps up to its pad. Published at Marco's request.

## 0.23 (public)
Two music styles in `STYLES` (`src/music.js`), one picked at random per page load and named after the build label: traditional tuning (hirajoshi, notes by chance) and shaped melody (yo scale, call-and-answer phrases). Both use the improved koto (pick attack, body resonance, bends, tremolo). Marco may want a music menu later.

## 0.24 (public): Zen clock
`src/zen.js`: Sky Clock's Zen face (id 'pure'), drawn on an overlay canvas, projected onto the water plane so it tilts with the pond. Sweeping second dot, device local time, always on.

## 0.25-0.26 (public): clock interactivity
Marco's decisions: the clock is flat and upright on the screen (never tilts with the ground); tilting pulls it up into the woods; a tap that feeds shows no handles. It has one remembered spot per view (overhead, tilted) and slides between them; dragging edits the nearer one. One size for both views. Place, size and colour are kept in localStorage; it always loads open. Drag to move; pinch, corner squares or Ctrl+wheel to resize; top-right X folds it into a button left of the speaker; tap hands for white + 8 colours. Handles come with a drag, long press, pinch or hand tap.

Name: **Koi Pond** (Marco, 2026-12-29: drop the "3D"; "for now").

## 0.27 (public)
Tap on the clock face (away from the hands) shows the handles and does not feed; tap on the hands changes colour and shows none; taps outside the clock feed. Face filled white at 15%.

## 0.28 (public): the clock is a lily pad
Marco's new direction, replacing the floating clock of 0.24-0.27 (no drag, resize, close, handles or white disc). One pad (`p.clock`, radius `CLOCK_PAD`) carries the Zen hands plus a sweeping needle second hand (Marco: the dot did not read), projected onto it in `src/zen.js`; frogs and dragonflies leave it alone. Tap it to cycle colours "for now": Marco will likely pick one and drop the cycling. Colour is remembered. The old floating version is in git history (commit "Build 0.27").

## 0.29 (public)
Pad clock: 20% bigger, centred in the upper left quarter of the overhead screen, always white, disc on the second hand's tip. New: once the sun is wholly on screen with 20px above it (14px on the way back), the clock snaps onto the sun as a flat screen dial (`sunDial` in `src/zen.js`); tap it there to cycle `SUN_COLOURS`. Marco is choosing the sun colour.

## 0.30 (public)
Clock pad's notch fixed at 12 o'clock (no rotational sway). Both clocks: one outline round the combined three-hand shape. Sun clock: soft yellow `#ffec99` by default with a light grey 50% rim; tap still cycles.

## 0.31 (public)
Second hand ends at the hub; sun clock rim much fainter. Five more koi. Dragonflies: four (max three at once), away 15-55s, and they sit on the heart of a bloom (`bloomSeat`) as well as on bare leaves.
Fixed an older bug: a departing dragonfly aimed at 1.7×HW but was only retired past 3.5×HW, so it parked off screen and never came back.

## 0.32 (public)
Sun clock rim a bit stronger (0.38 alpha). A dragonfly on a bloom stays 5s to 2min, weighted to the short end (`bloomStay`); bare leaves still 3-7s.

## 0.33 (public)
Dragonfly flight made more lifelike (`wing`, `newLeg`): pivot while hovering, then a brief surge; some short hops slip sideways; longer flights often curve; irregular hover jitter replaces the regular bob.

## 0.34 (published with 0.41): speed
Koi meshes are indexed and fins sampled once per point (JS per frame about a third of before on a headless test); steady refresh-locked pacing (60 fps when anything moves quickly, else 30); at most ~2.6 million canvas pixels (only large tablets and screens are affected); splash texture 1100px. Awaiting Marco's check on iPad.

## 0.35 (published with 0.41): a window onto a bigger pond
Both 2026-12-29 to-dos. 45 koi (a second set of cousins spliced in before TOP). The koi's water (`POOL`) is larger than the overhead window, with long loops, so fish leave the screen and return; the pond itself is PA/PB = 2.2x/1.7x the window. A tap brings only the 22 nearest. Fish off screen are not meshed and small ones are meshed coarser (`seen`, `fine`). Passing fish jostle the pads (`jostle`; limits on travel and turn are in `floatPads`/`jostle`). Headless JS per frame: 0.33 ~34ms, 0.34 ~10ms, 0.35 ~15ms. Awaiting Marco's check on iPad and laptop.

## 0.36 (published with 0.37)
Up to six food piles at once (was a 90-flake cap, which held only about one and a half piles of 45-koi feeding).

## 0.37 (public)
A dense fringe of pads round the bank (`edgePads`), outside the overhead window; static, baked into one mesh per texture, so no simulation cost.
Also `edgePlants`: cattails, irises (purple and yellow) and soft rush growing from the shallows, lower on the near side.

## 0.38 (published with 0.41)
Opening animation (`playIntro`): 0.75 s held at the lowest view that keeps the clock on its pad, then 4 s swoop to overhead (`HOLD`, `SWOOP`). A swipe or wheel cancels it.

## 0.39 (published with 0.41)
Opening slower at Marco's request: hold 1.5 s, swoop 7 s.

## 0.40 (published with 0.41)
Swoop lengthened to 12 s (hold stays 1.5 s).

## 0.41 (published with 0.41)
The hint and build label stay hidden until the opening ends, fade in 2 s later and leave after 6 s (`endIntro`).

## 0.42 (published with 0.47)
Occasional bursts (`bursts`, `dart`, `Pond.chase`): every 40-80 s one koi on screen darts and coasts; about one time in four a neighbour chases it for 3-4.5 s. Not while feeding.

## 0.43 (published with 0.47)
Bursts every 15-80 s. Secret: triple tap the clock's centre for one at once (`burstNow`, tap handling at the end of zen.js; a tap there drops no food). Koi are squeezed below the pads (`under`/`UNDER`) so they can't come through a leaf.

## 0.44 (published with 0.47)
A burst only picks a koi that is on screen and stays on screen through the dash (`onScreen`).

## 0.45 (published with 0.47)
New fins after Marco's reference pictures: per-fish fin texture (`finSkin(f, n)`, fan half and tail half) with forked rays and notched pale edges, longer forked tail, wide pectoral fans, and `soft` in the body shader so fins keep their colour.

## 0.46 (published with 0.47)
A darting koi folds its paired fins back and lowers its dorsal (`FIN[n].tuck`), then flares them to brake (`brake`), both set in `stir`.

## 0.47 (published with 0.47)
Fixed: the spine's `fwd` pointed toward the tail, so paired, dorsal and tail-tip fins swept forward (and the nose cap and lips sat inside the head). It now points toward the nose.

## 0.48 (published)
One burst in eight is a long chase of 5-10 s: the leader is steered between points in view (`waypoint`, the `flee` branch in sim.js) in spurts and glides, with a second koi after it.

## 0.49 (published with 0.50)
Update check as in Sky Clock (Marco's request, wanted at least during development, may be removed later; the one exception to "no network calls"): `version.json` is written by `build.py` and MUST be committed with every publish. 5 s after the opening or a return, and every 10 min, an open pond on another build asks Update / Later.

## 0.50 (published with 0.50)
After an update (stored `koipond.lastBuild` differs) an UPDATED card with only OK shows 2 s after the opening. Marco does not want Sky Clock's What's new / Full history path for now; keep `changes.json` current in case.

## Build 0.51 (published as part of 0.52)
- Marco wants the koi to be the most colourful thing in the scene. In the body shader, when `under > 0` (koi only): neutral/warm light instead of the blue cast, saturation x1.45, depth fade 0.010/unit capped at 0.72, no depth transparency.

## Build 0.52 (published; public is 0.52)
- Restores the underwater look on top of 0.51's colour: vertex sway for koi (body VS, `under > 0`), ripple dappling and highlights, mild cool filter and water mix growing with depth. Keep saturation; Marco likes it.
- The stray `test-0.18` branch was deleted by Marco; `main` is the only branch on GitHub.

## Build 0.53 (published as part of 0.54)
- `jostle()` sets `p.hit = [x, z]` when a koi really brushes a pad (strength > 0.08); a sitting frog then jumps at once, facing away from the fish.

## Build 0.54 (published; public is 0.54)
- `eyeSkin()` + `orb()` replace the plain dark eye balls; Marco sent a close-up photo of a koi eye as reference. He also asked us to keep an eye on whether 0.53 makes the frogs too jumpy.

## Build 0.55 (published as part of 0.56)
- Third frog (`big: true`, `size: 1.8`): first visit 40-70 s after opening, then 5-10 min after leaving; sits 150-300 s; ignores `pad.hit`; needs a pad with r >= 9.5.

## Build 0.56 (published; public is 0.56)
- Open mouth rebuilt (Marco saw detached pink rings): skin-textured funnel from q=0.05 to the lips, thin rim, dark `maw` disc; the nose cap is skipped while the mouth is open.

## Build 0.57 (published as part of 0.59)
- Marco asked for 1/3 fewer fish: FISH filtered from 45 to 30 after it is built (every third removed, plus one; `TOP` kept). Feeding still calls the 22 nearest.

## Build 0.58 (published as part of 0.59)
- `FISH[0]` (length 52) is all white, at Marco's request; the count stays 30.

## Build 0.59 (published; public is 0.59)
- The white koi (`n === 0`) uses `tex.eyeBlue` = `eyeSkin(true)`: baby blue iris, dark blue centre.

## Build 0.60 (published as part of 0.63)
- `hunt()`: 12-35 s into each big-frog visit a dragonfly (`prey`) hovers in front of him, the tongue strikes, the fly dodges. Always a miss (Marco's choice).

## Build 0.61 (published as part of 0.63)
- `padEdge()`: rounded lip plus flared rust-olive wall on every pad (notch included), wall broader away from the light. No cast shadows (Marco asked for none earlier).

## Build 0.62 (published as part of 0.63)
- Marco rejected 0.61's raised lip as fake: the top must be at or just above water level and the thickness mostly under water. `PAD_Y` 0.4, `UNDER` 0.15, less bob; `padEdge()` is now a waterline sliver plus two translucent submerged bands.

## Build 0.63 (published; public is 0.63)
- Marco found 0.62's edge too uniform and dark. `padEdge()` now varies round each leaf: lifted bronze slivers, awash translucent leaf, faint submerged shade. Keep the edge subtle and irregular.

## Build 0.64 (went public with 0.80)
- Bubbles: `blow()` / `bubbleMesh()`, a group every 6-16 s, about half from a koi's nose, rising, lingering at the surface, sometimes leaving a small ring.

## Build 0.65 (went public with 0.80)
- Marco: 0.64's bubbles were uniform and unrealistic. Now `bubbleDraws()`: haze-to-sharp with depth, dome on breaking the surface, pop ring and droplets.
- 0.65 also holds a screen wake lock, only when launched standalone (home screen). Needs iPadOS/iOS 18.4+ there.
- 0.66 (went public with 0.80): bubble groups every 1.8–4.5 s; frogs swim in at depth DIVE, hover, breathe() a string of bubbles, then climb slowly so the bubbles break first.
- 0.66 also: SEEPS = three constant streams of tiny bubbles (tiny:true, no droplets, don't force 60 fps); bubble quads batched by kind+alpha.
- 0.67 (went public with 0.80): gulps()/mouthful() single-fish bubbles, deep fish every 6–14 s, risers 20% with 8 s cooldown.
- 0.68 (went public with 0.80): two SEEPS (every 0.35–0.6 s and 0.7–1.15 s). Fish bubbles bigger, `mouth:true` keeps them sharp when deep; deep fish every 2.5–5 s, risers 45% with 3 s cooldown.
- 0.69 (went public with 0.80): BLOOM_LIFT, sepals, shade part (tex.shade), petal rows tinted; frogs alpha by depth (m.a, 0 at -78); fixed belly draw that had been commented out since 0.55.
- 0.70 (went public with 0.80): FORMS + bloomOf(p) (seeded by ph; p.form cycles for pond pads) drive padMesh flowers and bloomSeat.
- 0.71 (went public with 0.80): removed the flower shade. Marco doesn't want cast shadows added (else they'd be needed everywhere).
- 0.72 (went public with 0.80): tree() rebuilt: open crowns with per-vertex light (lit), branches, boughed pines. Items 4–6 of the tree realism list (leaf shapes, forest variety, breeze) not done.
- 0.73 (went public with 0.80): cattail stands vary by age/height, lighter colours, thinner heads.
- 0.74 (went public with 0.80): leaf cards no longer pitch with the camera (LEAF_UP fixed at 35°), to stop patches popping in front of/behind firs during tilt. Awaiting Marco's confirmation.
- 0.75 (went public with 0.80): spray atlas of 8 cells (leaf index), kindAt() groves and ragged far firs, breeze in LEAF_VS (foliage only).
- 0.76 (went public with 0.80): breeze about 3× stronger and quicker (0.75's was invisible to Marco). Landscape is seeded, so the same every load for a given screen shape.
- 0.77 (went public with 0.80): GARDEN random seed per load (shrubs, beds, trees, forest, groves). Stones, pond planting and the seven framing trees' places and kinds stay fixed.
- 0.78 (went public with 0.80): willow drift cut to about a fifth; cattail bins prefixed '~' get body-shader `rustle`.
- 0.79 (went public with 0.80): GUST() envelope shared by foliage and cattails: still spells between gusts.
- 0.80 (went public with 0.80): geese (newFlock/gooseMeshes), 7–12, every 90–120 s while sky shows (first one ~3 s after), anchored above the horizon at SKEIN_FAR.
- 0.80 published 2026-12-31: public is now 0.80.
- 0.81 (went public as 0.81): what is in the air is cut out of the clock sheet (`aloft`, `cutOut` in zen.js); the dark band under each pad is removed. Marco wants NO shadows anywhere.
- 0.82 (went public with 0.83): BARK colours and per-tree trunk shapes; side limbs removed, branches leafy; geese V is horizontal (SLANT, F.yaw).
- 0.83 (went public with 0.83): goose tints muted + SKY_HAZE; per-flock distance D (1150-3250) and height, bounded by the sky at elev 30.
- 0.84 (went public with 0.86): `mirrorGeese` projects the flock's mirror image onto the water canvas; lid shader ripples it (`mirror`, `shine`). Distance now 900-3600.
- 0.85 (went public with 0.86): nothing is selectable (CSS on *, selectstart/contextmenu/dragstart cancelled).
- 0.86 (went public with 0.86): `stirred(t)` feeds rings and feeding fish to the lid shader (`stir[24]`) to disturb the reflection.
- 0.87 (test link only; public is 0.86): fins by state: `FIN.row` (per-side stroke) and `FIN.drive` (tail/body effort) in `stir`.
