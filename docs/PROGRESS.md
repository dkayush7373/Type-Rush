# TYPE RUSH upgrade progress

## Expansion phase 3 — complete

- Done — Eight tracks with previews, saved Solo choice and shared multiplayer route. Weather follows the route, pauses with the game and respects effects and motion controls. All three requested expansion phases are implemented.
- Tested — 23 Node tests including eight deterministic weather checks. Two Chromium contexts raced together and confirmed placement. All four reference sizes completed races with no browser warnings or errors. In this run the slowest sampled input handler took 1.1 ms. Build assets and room creation were checked through the bundled Worker.
- Next — Release to the existing audience and verify the extracted portable server. Future checks should cover physical phones, actual speaker output and internet latency with a full room.
- Limits — Online Race pairs two real drivers. Invite rooms support eight. The hosted site audience is a separate control from these modes. The test environment has no configured lint script or TypeScript compiler.

## Expansion phase 2 — complete

- Done — Online Race pairs real drivers. Friends supports 2–8 players by invite link and code. Live updates, host handoff and server-confirmed placement use the existing SQLite/D1 room service. The new request supersedes the previous Coming Soon requirement.
- Tested — Two Chromium contexts ran a private race and paired online. All four Solo viewports and all 21 Node tests passed, including an eight-driver API test.
- Next — Add selectable maps, shared scenery and weather.
- Limits — Site access is separate from room access. The portable game can host a group on trusted Wi-Fi. No physical eight-device test or internet latency simulation.

## Expansion phase 1 — complete

- Done — Projected sports car, dynamic chase camera, road reflections, five visual nitro tiers at 10/25/50/100/200, RPM display, revs and shift sounds. Settings has a separate Engine sounds switch. All 21 tests and four Chromium sizes passed.
- Next — Enable the existing room service and verify live private and matched races.
- Limits — Seven other Garage rides retain their SVG models. Engine testing covers the audio graph and mute behavior. Speaker output and physical devices remain unverified.

## Release checkpoint — Gates 0–7 and bonuses B1–B7 complete

- Done — The Solo menu offers a personal-best ghost, Daily Challenge and custom rival pace. Eight badges are in the trophy panel. Settings includes unlockable road themes. Results show a speed chart and up to five missed letters. Corrected WPM now uses net passage progress while accuracy keeps every attempt. Updated the local nickname instructions.
- Verification — All 19 Node tests passed. Four sequential Chromium races finished with no console errors or warnings. At 360×800, 768×1024, 1366×768 and 1920×1080 respectively, 95th-percentile input times were 0.2, 0.3, 0.3 and 0.2 ms. The slowest input was 0.6 ms. All tracked scripts passed syntax checks. The build matched all 14 served assets and the local room API returned HTTP 200.
- Next — Publish this build to the existing private site and verify the portable archive. Physical device checks remain open.
- Known limits — Online and Friends show Coming soon per F7. No GitHub origin, lint script, TypeScript compiler or configuration. Earlier parallel browser runs had timing outliers over 2 ms. Real iOS and Android keyboards, lock-screen behavior, speaker volume and vibration still need on-device checks.

## Gate 7 — complete

- Done — All 15 Node tests passed. Four isolated Playwright sizes had no console errors or warnings. Slowest measured input was 0.8 ms in that run. Verified 13 Worker assets, 504914 bytes in total, a 679231-byte server file and a successful local room request.
- Next — Evaluate optional additions independently, rerun the suite and publish the verified private build.
- Known limits — No lint script, TypeScript compiler or configuration. Syntax checks ran on all source scripts. Headless touch tests cannot verify physical keyboards, phone lock screens or speaker volume. Concurrent test tabs previously produced occasional input outliers.

## Gate 6 — complete

- Done — Single value-delta input, paste rejection, correction history, keyboard shortcuts, pause recovery, fullscreen, and checked switch styling passed Chromium tests at all four sizes.
- Next — Audit data handling, performance, build output and error paths.
- Known limits — Touch emulation does not provide real iOS or Android soft keyboards. Actual rotation, haptics, lock-screen audio and platform fullscreen support remain device checks.

## Gate 5 — complete

- Done — 50 original passages, 1000-draw check, speed and accuracy functions, streaks, race rewards, unlocks, per-mode bests and top ten. Online buttons show availability cards. Server retained behind the data-multiplayer HTML opt-in.
- Next — Unify typing input and implement shortcuts, pause behavior and fullscreen.
- Known limits — Real-device verification remains pending. The laptop chase view retains its perspective road with a horizontal vehicle progress marker.

## Gate 4 — complete

- Done — Lazy settings, independent gain controls, guarded progress and song reset, text size, contrast, motion, optional beat visualization and sound cues. Persistence and reset passed in four viewports.
- Next — Expand passages, implement mode-specific records, XP, results, guidance and local leaderboard.
- Known limits — Headless tests measure audio graph values. They cannot judge perceived volume or vibration.

## Gate 3 — complete

- Done — The seven generated tracks and single media element use separate music and effects gains. Four-size checks covered WAV imports, duplicate names, invalid files, persistence, deletion, gain, simulated visibility and Solo playback.
- Next — Add sound effects, visualizer, settings and two-tap reset.
- Known limits — Cannot verify loudspeaker output or mobile lock-screen behavior in headless Chromium.

## Gate 2 — complete

- Done — Eight SVG vehicles, levels, cosmetic stats, keyboard navigation, paint presets and custom picker. Reload and race verified at four sizes.
- Next — Split music and effects, then add local audio import and playlist controls.
- Known limits — The phone Garage scrolls vertically. Level thresholds change in Gate 5.

## Gate 1 — complete

- Done — Validated legacy profile migration, versioned keys, accessible notifications, pause transitions and responsive road layout. Chromium completed Solo at all four sizes.
- Next — Add the SVG fleet, unlocks and garage colors.
- Known limits — Device keyboards and sound output still need physical testing. No lint or TypeScript configuration.

## Gate 0 — discovery complete

- Baseline inspection completed without application changes.
- Baseline — `main` at `349ffcbe4a25510bbb90631302c2e832043598a8` matches the private Sites origin. No submodules. No GitHub remote is configured.
- Done — Read the game, renderer, UI, styles, sound, persistence, server, build, and tests. Verified the existing Solo flow in headless Chromium.
- Next — Step 1 starts with a small, independently tested storage migration. Then add toasts, responsive layout, pointer and hover rules, and a race state machine. Repeat the viewport checks before Gate 1.
- Known issues — See Conflicts below. The desktop HUD still shows a mobile hint. The current typing handler clears its input, so it cannot handle value-based backspacing.
- Assumption — Preserve existing data, tracks, rival speeds, road rendering, and server code, and isolate the requested coming-soon cards as a reversible UI change at Step 5.

## Discovery Summary

- **Stack** — Plain JavaScript ES modules, HTML, and CSS with no UI framework. Node 24.22.3, npm 11.19.1, esbuild 0.28.2, Lucide 1.94.0. Run `npm run dev` on port 4173 and `npm run build` for the Worker.
- **Screens** — `index.html` contains Home, race, `#keys`, and the mini player. `game.js` owns `solo()`, `panel()`, `radio()`, `prefs`, `game`, and `session`. Styles live in `style.css`.
- **Race** — `begin()` starts a run. Both `keys.oninput` and the document keydown listener call `press()`. `loop()` updates the HUD and rivals. `finish()` scores the run. Solo waits for the first key. Only multiplayer has a timed countdown. There is no explicit pause state.
- **Drawing** — `scene.js` projects 3D geometry onto Canvas 2D through `draw()` and `vehicle()`. `garageView()` previews the same car. The road travels four metres per correct character.
- **Sound** — `audio.js` generates Midnight Run at 110 BPM, Neon Coast, and Last Exit with Web Audio oscillators. `music()` controls `beat()`. Music and `fx()` share a master gain.
- **Storage** — `game.js` reads and writes `rush.v1` in localStorage. It holds name, XP, paint, sound, volume, reduced motion, Solo options, race count, best WPM, and six recent results. Level is derived as `1 + floor(xp / 500)`. No IndexedDB music store exists.
- **Design** — Space Grotesk (`Space`), Barlow Condensed 800 italic (`Bar`), and monospace. Core colors are `#0d081d`, `#ff266a`, `#d6cdec`, and `#aa95ea44`. The sunset uses `#100a31`, `#422078`, `#e64286`, and `#ff9d60`. Typing uses `#70fce0`, `#e13932`, `#fb1e67`, and `#b9b3d0`.
- **Scoring** — `course.js` exports `score()`. WPM is `round(correct × 12000 / elapsedMs)`, zero at zero elapsed time. The HUD hides speed for 850 ms. Accuracy is `round(100 × correct / (correct + errors))`, initially 100%. Cruise runs at 25/40 WPM and Turbo at 60/85.
- **Checks** — `package.json` defines dev, build, and test. `npm test` runs `node race.test.js`. No lint, tsc, or e2e scripts, local TypeScript compiler, or tsconfig exist.
- **Conflicts** — F7 would hide real multiplayer in `game.js` and `rooms.js`. F1/F7 introduce SVG and horizontal movement over a chase camera. F8 changes the keydown behavior tested in `race.test.js`. The storage schema and level formula require migration. Current phone controls can be narrower than 44 px, and `scene.js` reads layout during rendering.

## Original project tree

Two levels from the project root, with Git internals and dependency contents collapsed.

```text
/workspace/sites/type-rush/
├── .git/
├── .gitignore
├── .openai/
│   └── hosting.json
├── README.md
├── audio.js
├── build.mjs
├── course.js
├── dev.mjs
├── dist/
│   ├── .openai/
│   ├── assets.js
│   ├── drizzle/
│   ├── frame1280.png
│   ├── frame390.png
│   ├── frame400.png
│   ├── frame850.png
│   └── server/
├── drizzle/
│   └── 0000_rooms.sql
├── game.js
├── index.html
├── licenses/
│   ├── barlow-condensed.txt
│   ├── lucide.txt
│   └── space-grotesk.txt
├── node_modules/
├── package-lock.json
├── package.json
├── play.mjs
├── public/
│   ├── helmet.svg
│   └── sunset.png
├── race.test.js
├── rooms.js
├── scene.js
├── style.css
├── visual.mjs
└── worker.js
```

## Baseline verification

Playwright 1.62.1 from the environment ran headless Chromium 156 against assets from `build.mjs`. No project dependencies were added. At 360×800, 768×1024, 1366×768, and 1920×1080 the checks covered the Home controls, name edit, dialogs, player toggle, Solo options, Ready screen, three-driver standings, Sprint completion via keyboard events, return to Home, and persistence after reload. No browser console warnings, errors, or page errors were observed.

The one-off smoke check ran in memory to keep Gate 0 free of test code changes. Screenshots are temporary and untracked under `/tmp/type-rush-g0-<width>x<height>-<screen>.png` for home, solo, ready, race, and finish. Add a repeatable project smoke test during the next gate. Physical mobile keyboards, Safari, audible sound output, and live multi-device play remain untested.
