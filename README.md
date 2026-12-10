# ChessHop: Play & Learn

Free chess app: play bots (beginner to grandmaster), puzzles (daily, rated, rush), game review with engine analysis,
and the Chess Hop arcade mini-game. Android app built with Capacitor; the web game lives in `app/www/`.

## License
ChessHop is free software: GPL-3.0-or-later (see `LICENSE`).

Third-party parts:
- Stockfish 19 (GPL-3.0): `app/www/chess/sf/`
- Chessground (GPL-3.0) and chess.js (BSD-2), bundled in `app/www/chess/lib.js` (built from `tools/chess/`)
- Puzzles from the Lichess puzzle database (CC0): `app/www/chess/puzzles.json`
- Sound effects and music: see `app/www/audio/CREDITS.txt`
- three.js (MIT)

## Build
- Web: serve `app/www/` with any static server.
- Android: `cd app && npm install && npx cap sync android`, then build with Gradle.
  Release signing reads `app/android/keystore.properties` (not in this repository).
