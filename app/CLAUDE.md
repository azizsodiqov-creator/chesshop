# Chess Hop — Claude Code guide

Jump Jump-style 3D hopper: hold to charge, release to hop a chess piece onto the next tile.
Center landing = more points, edge = 1 point; overhang beyond the base makes the piece teeter and fall.
UI languages: Uzbek, Russian, English. Audience 13+.

## Layout
- `www/` — main game source (shared by web/artifact and Capacitor mobile builds)
  - `index.html` (~90 KB): whole game. Script is `window.__main=()=>{...}` + a boot script that
    either runs `__main` directly, or (when `window.PG`) calls `bridge.initialize()`, preloads
    `bridge.storage.get(KEYS)` into `window.__pg`, then runs `__main`.
    Key functions: store, t/L/L2 (i18n), Ads, Shop, AUD/MF/sfx/playBuf, reset/newBlock/makeMesh,
    press/release/land/teeter/gameOver, sky/setDeco, frame→frameInner, setPaused, worldPreview/renderWorlds,
    checkDaily, recordRun, LB/FB (leaderboards), start/again/toMenu, reportErr (#errbar).
  - `worlds.js` — `CHWorlds(T,BH,home)` → {list,get,season,decorate,mesh,land}. 8 worlds:
    classic 0, fruits 20, numbers 20, countries 40, piano 40, uzbek 60, space 80 (gravity 1.35), holiday 0 (seasonal).
    Tiles are CanvasTexture-based.
  - `flags.js` — 47 flags drawn on canvas. `music.js` — WebAudio procedural fallback (NOT allowed on Playgama).
  - `three.min.js` — three.js r128 (local). `audio/` — CC0 sfx + music + `manifest.json` + `CREDITS.txt`.
  - `privacy.html` (3 languages).
- `build_playgama.py` — builds `playgama/` + `../chess-hop-playgama-{VER}.zip` from `www/`
  (adds Bridge SDK CDN script + `window.PG=true`, local Rubik font, strips Firebase and three CDN fallback).
  Bump `VER` (it appears in two places in the script). Run: `python3 build_playgama.py`.
- `playgama/` — generated output, do not edit by hand.
- Mobile: `package.json`, `capacitor.config.json` (Capacitor, AdMob test IDs, cordova-plugin-purchase),
  `firebase/firestore.rules` (anonymous auth + Firestore REST leaderboard; `const FIREBASE=null` placeholder in index.html).
- `store/` — listing texts, data-safety, IAP setup, icons, feature graphic, screenshots.
- `covers/` — Playgama covers and screenshots.
- `eco.js`, `patch_main.py`, `patch_pg.py` — old one-off patch helpers (history, safe to ignore).

## Rendering notes
Orthographic iso camera, offset (-420,560,420) + LIFT (0,70,0). DirectionalLight shadows on a ShadowMaterial ground.
Pieces: LatheGeometry (knight = ExtrudeGeometry). Player rig: root→tiltG→yawG→squashG→spinG→holder.
Edge physics: `edgeInfo()` overhang; R_BASE=22.
Mobile perf: pixel ratio cap 1.5, adaptive resolution `adapt()`, shadow map 1024 PCF, pooled dots/rings,
no per-frame allocations, no CSS blur.

## Playgama rules learned (keep these)
- No synthesized/procedural audio (rule 3.3.2) — use recorded files only.
- No localStorage in the PG build — use `bridge.storage` (cached in `window.__pg`, debounced flush).
- Language from `bridge.platform.language`; send `game_ready`; handle pause/audio-state events.
- Interstitial only at natural pauses, no own timer; rewarded granted only on state `'rewarded'`;
  banner only on idle screens. Payments: `getPurchases` at every launch.
- Game must unpause after every ad (`adOpen`/`afterAd`, plus failsafes in start() and stage tap).

## Known open bug (priority)
On iPhone (Safari/WebKit), in the **Uzbekistan** and **Space** worlds: sometimes no tiles appear, or the
piece does not charge. Fixed a stuck-pause cause in 1.0.4, but an iPhone screenshot on 1.0.4 still showed
no tiles in Uzbekistan. 1.0.5 wraps makeMesh/decorate/reset/frame in try/catch, falls back to the classic
world, and prints the error in the on-screen `#errbar`. Root cause not yet found — likely candidates:
CanvasTexture size/drawing in worlds.js for those worlds (canvas size limits, fonts, emoji, ctx features on iOS),
or geometry/material creation there. Test in real WebKit (`npx playwright install webkit`) or on device.

## IDs / state
- Playgama app id: `cmwz8rn7j0e11n50hrc60mwm7`; latest archive 1.0.5: `cmwzhu8zz0qvnn50h53icn4ys` (passed checks).
  Sandbox page runs 1.0.4. In-app products `remove_ads`, `all_worlds` not yet created on Playgama.
- Claude artifact slug: `1919ccf4-3f8b-4757-9be5-6f4ebd601f25`.

## TODO before stores
- Real AdMob IDs and `TESTING=false`; Firebase config; privacy page contact placeholders.
- Playgama: create IAP products, update sandbox to latest build.

## Testing
Serve `www/` (e.g. `npx serve www`) and test with Playwright. For the PG build, the Bridge SDK is
on npm as `@playgama/bridge`, the font as `@fontsource/rubik`.

## 1.2 state (Dec 2026)
- Online races: `www/online.js` (CHOnline) + `www/fb.js` (Firebase bundle, built in tools/fb with esbuild). Wired into index.html by
  `tools/patch_online.py` (already applied). Hidden in the Playgama build. RTDB rules: `firebase/database.rules.json`.
  Local test backend: `node tools/mock/server.js 8799` + `index.html?mock=ws://localhost:8799` (only when TESTING).
- Elo rating (`ch_elo`, start 1000, K=32, bots weight 0.5, leaving mid-race = loss) → RTDB `trophies/{uid}.t`.
- Firebase project `chess-hop` (config in FIREBASE const). Firestore leaderboard verified live.
- AdMob: app `ca-app-pub-1433212675409820~4566294210`; real unit IDs in AD_IDS.android; TESTING=true uses Google test IDs.
  Ads are preloaded (Ads.load/showK). IAP buttons hidden on native until Play products exist.
- Release: `tools/build_release.sh` (TESTING=false, signed bundle → out/ChessHop-<ver>.aab). Upload key: /home/user/chess-hop/keys
  (keystore.properties in android/, not to be committed). Privacy: azizsodiqov-creator.github.io/chess-hop/privacy.html; app-ads.txt at site root.
- Store assets for 1.2: `store/v12/`. Play Console answers: out/PlayConsole_ChessHop_javoblar.md.

## ChessHop: Play & Learn hub (1.6, Dec 2026)
- `www/index.html` is now the chess hub (the arcade moved to `www/hop.html`). Logic: `www/chess/app.js`
  (modules Game, Puz, Rush, Rev, Online, Learn, Ach, Ads, Exit). Texts: `chess/i18n.js` + `chess/i18n2.js`
  (en ru es pt hi uz). Lessons data + their texts: `chess/learn.js` (12 lessons, steps `[fen, goal, solution]`).
- Engine: `chess/engine.js` (one Stockfish worker, queued; each request times out after 30 s and the worker restarts).
  Bots fall back to `fallbackMove()` if the engine fails, so a bot never freezes.
- Promotion picker `askPromo()` is used by bot games, analysis, online and lessons (puzzles auto-pick the expected piece).
- Online (Firebase RTDB): `users/`, `queue/{tc}/{uid}`, `games/{gid}` (fr:1 = friendly, unrated), `friends/{code}` rooms.
  Rules: `firebase/database.rules.json` — must be pasted into the Firebase console after changes.
  Local test: `firebase emulators:start --only database,auth --project chess-hop` + `index.html?emu=127.0.0.1`.

## 1.6.1 (Dec 2026): daily tasks, Mistake Gym, Adventure
- Texts: `chess/i18n3.js`. Logic in `chess/app.js` (modules Tasks, Gym, Adv, before the home section).
- Tasks: 3 per day (`cx_tasks`), picked from pools; `Tasks.bump(kind)` is called from Puz.win, Game.end, Rush.finish,
  Rev.review, Adv.done, Gym.solved. All 3 done → streak `cx_tstreak` (also raises S.dmax for the streak achievements).
- Gym (`cx_gym` {it,q,f}): finished bot/online games with 16+ plies are queued (`Gym.push`), scanned with the engine when the
  gym screen opens (depth 10), or harvested from a finished review. A user move that loses ≥14 win% becomes an item
  {fen before opponent's move, mv:[opp, best], pl, pu, a}. Trained in the puzzle screen (mode 'gym'); another move is
  accepted if the engine keeps it within 6 win% of the best.
- Adventure (`cx_adv` id→stars): chapter 1 = 6 puzzle stops (3 themed puzzles each, stars by mistakes) + boss game vs Omar
  (Game.start(...,adv) flag; a win sets 3 stars). Map is `#advMap` (absolutely positioned nodes over an SVG path).

## 1.6.1 part 2 (Dec 2026): coach, 2 players, progress, adventure ch2, reminders, feedback
- Texts: `chess/i18n4.js`. `Game.start(bot,color,{pgn,tc,clk,adv,fen,local})`; `Game.rematch()`.
- Coach (`cx_coach`, default on; chip on the bots screen + profile): untimed bot games from the start position. On the user's turn
  `coachPre()` evaluates (depth 11); after the move `coachCheck()` (depth 10) flags a drop of ≥18 win% → info dialog with take-back.
- `info()` buttons may carry `esc:1`: that button's callback runs when Android back closes the dialog.
- Pass-and-play: `Game.start(null,'w',{local:1})` (LOCAL pseudo-bot), board flips each move (`cx_ppflip`).
- History `Hist` (`cx_hist`, last 30 games as UCI lists; bot, online, local), puzzle-rating history `cx_prh` (one point per day).
  Progress screen `s-prog` (`Prog.render`), tap a game → `Rev.review`.
- Adventure: ADV entries have `ch` (1|2). Chapter 2 (Endgame Castle): theme stops + practice stops (`prac`, `fen`, `st` = move
  thresholds for 3/2 stars, played as `Game.start(bot,'w',{adv,fen})`) + boss2 vs Mei. Chapters unlock in order (prev stop done).
- Reminders: `@capacitor/local-notifications`, `Remind.plan()` schedules up to 3 inexact 19:00 notifications (ids 1-3) on start,
  on app hide and when the daily tasks are done; permission asked after the first finished day (`cx_remAsked`). Toggle `cx_rem`.
  SCHEDULE_EXACT_ALARM / USE_EXACT_ALARM are removed in AndroidManifest (tools:node="remove"). Icon: res/drawable/ic_stat_notify.xml.
- Feedback: home footer link + About dialog → mailto azizsodiqov32@gmail.com with version/language.

## 1.6.2 UI pass (Dec 2026)
- Logo: `store/logo-master-2048.png` → `www/img/logo.webp` (home, About, arcade), launcher mipmaps, splash.
- Home: the online card (`#onlCard`: quick match `goQuick`, friend room `goFriend`, live counters) is first; `goTwo` = 2 players.
- `body::before/::after` cover the status bar and the nav bar + banner area. Banner height comes from AdMob `bannerAdSizeChanged`
  (`--adh`, default 64px). `.sticky` uses bottom:-10px (Chrome already subtracts the screen padding).
- Do not add class `prog` to cards: `.prog` is the 8px progress bar style.
- Puzzle hub `s-ph` (`Hub`, texts `chess/i18n5.js`): difficulty offset `cx_pdiff`, 35 themes (mode 'theme', unrated, solved counts `cx_thp`).
  Packs `chess/pz/{4..29}.txt` (269k puzzles, line = id|fen without counters|moves|rating|theme indexes; `pz/index.json` has themes and counts),
  loaded on demand by `Packs`. `puzzles.json` (23k) stays the core set for daily, adventure and fallback. Built by `tools/mkpz.py` from the Lichess CSV.
