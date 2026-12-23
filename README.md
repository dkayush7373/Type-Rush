# Type Rush

A typing race on a sunset highway. Every correct character advances the car four metres. Mistakes cost time and break the streak. Repeated keydown events and pasted text do not earn progress.

## Play

Start Solo Race and choose a distance, text style and rivals. On a touch screen tap the typing box. On a computer, start typing when the Ready prompt appears. Correct the highlighted character to recover from a miss. Backspace moves the cursor back without erasing attempts. Tab restarts, Escape opens the quit card, and leaving the window pauses the race.

Choose the driver helmet to edit the nickname. Garage unlocks vehicles with XP. Paint and style stats do not change performance. The trophy opens the top ten Solo results on this browser.

Select the song title to open Playlist. Use Import my song or drop an audio file on the menu. Music stays on this device. Generated tracks and effects use Web Audio. In the menu, Space toggles playback and M mutes music. Settings contains two separate volume controls and a two-tap local reset.

## Tracks and weather

In Solo Race or Play with Friends, choose **Change** on the track card to see eight illustrated tracks. Pick a track to return to the race setup. The choice is remembered locally. Private races share the host's track. Online pairs use the track of the first driver in the queue. A guest's Solo selection is kept.

Sunset Boulevard has drifting gold flecks, Neon Tokyo has rain, Arctic Rush has snow and an aurora, Desert Storm has blowing sand, Midnight Express has a thunderstorm, Sky Circuit has high clouds, Volcano Run has embers and Mumbai Nights has mist over the sea bridge. The Rain theme in Settings overrides the local weather. Turn off Visual effects or enable Reduced motion to disable animated weather.

## Portable copy

Extract the play archive and run `node play.mjs` with Node.js 24 or later. Open http://localhost:4173 and stop the server with Ctrl+C. Run the portable server on a trusted network because it listens on all interfaces. This version needs no dependency install.

## Multiplayer

Use **Play with Friends** and **Create room**. Copy the six-character code or invitation link. Up to eight drivers can join before the host starts. All players must open the same installation. A room code admits a player into a lobby on that installation. It grants no additional access to a restricted website. For the portable game, use the same trusted Wi-Fi and share the Local network URL printed by the server. If hosting from localhost, use the network URL and room code for guests.

**Online Race** pairs two waiting drivers using temporary aliases. Both modes have a shared start time and passage. Leaving the window pauses Solo. In a multiplayer race, everyone shares a clock that continues while a player is away. Finish order and placement rewards use the server's confirmed time. Only driving progress and error counts are sent during typing. Use a nickname and keep private codes among friends.

A streak of 10, 25, 50, 100 or 200 characters activates a new nitro stage. These effects are cosmetic. Engine audio is controlled by the Sound effects slider and the Engine sounds switch.

## Development

Use Node 24 and run `npm ci`, `npm test`, then `npm run dev`. To bundle the Worker, run `npm run build`. Apply the ordered SQLite migrations in drizzle/ to the DB binding. The standalone play.mjs uses in-memory SQLite and the built Worker. The hosted server uses Cloudflare D1. Lobby updates use a revision check to avoid overwriting simultaneous joins or progress. The server enforces start time and a maximum progression rate. Clients report progress, so this is designed for friendly play, not verified tournament results.

Run `node smoke.cjs` with Playwright and Chromium available. Set CHROMIUM to the executable path if needed. The suite intercepts requests with assets produced by the real build, stores screenshots under /tmp, and uses disposable browser contexts. `node smoke.cjs quick` covers phone and laptop. Run `node multiplayer.cjs` for a private race and matchmaking in two isolated browser contexts against the room API with in-memory SQLite. These checks are separate from the Node test suite. No lint or TypeScript configuration is included.

Records, settings, vehicle, paint, XP and nickname are local to this browser. Imported music is stored in the typerush-music IndexedDB database. Room state includes the chosen friend nickname or assigned matchmaking alias, progress, timing and a temporary per-race session identifier. Inactive rooms are purged when new rooms are created after 20 minutes. No keystroke history is transmitted.

## Research and design notes

- [TypeRacer](https://play.typeracer.com/) pairs competition with passages. Type Rush uses original short driving scenes, and the server selects a single shared text per room.
- [Nitro Type](https://www.nitrotype.com/) connects typing to car racing with friends. Here a clean streak triggers exhaust effects and a chime. Accuracy and placement contribute to XP. Everyone completes the same distance without skipping difficult words.
- [Monkeytype](https://monkeytype.com/about) emphasizes adjustable practice and progress. The game separates lowercase and punctuation courses, race length, and computer pace.
- [Typing.com](https://www.typing.com/blog/what-is-words-per-minute/) explains the five-character convention and separate accuracy. [AOEU](https://typing-speed-test.aoeu.eu/) describes corrected speed and familiar words. Type Rush displays correct characters including spaces divided by five per elapsed minute, plus the fraction of attempts that were correct.
- [W3C reduced motion guidance](https://www.w3.org/WAI/WCAG22/Techniques/css/C39) informed the fixed text panel and preference for a stationary track. A manual override is in Settings.

The menu illustration was generated for Type Rush. The perspective road and sports coupe use projected geometry on Canvas 2D. Other rides and opponent vehicles use layered SVG art. Weather runs on a separate canvas. Web Audio synthesizes effects and seven tracks. The build encodes the full-size background as WebP. Font and icon licenses are included in licenses/.
