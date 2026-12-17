# Gameplay validation and fixes

Played the build from this folder in Chrome 159 with Apple Metal WebGPU at native 3840×2160, using a plain local HTTP server with no custom isolation headers.

Reproduced and fixed missing touch dragging, loss of movement outside the canvas, held buttons/keys after focus loss, mismatched CSS/render-pixel mouse deltas, and overlapping modifier release. The pointer bridge now uses primary pointer capture, explicit release/cancel handling, scaled unlocked deltas, and keyboard state tracking. Pointer-lock deltas retain their existing raw units. Touch-to-mouse compatibility events do not double-click.

Played main mode to 27 admissions, purchased the first upgrades and unlocked additional purchases. Played Orbital Gate to 167 admissions in its run. Verified pause/settings, actual touch-input admission, mixed mouse/touch control, Continue after reload, and byte-exact save/settings persistence. Changed Reduce visual effects to On and verified its saved value after reload. Web Audio ran at 48 kHz and produced a measured nonzero signal; this is not an audio-fidelity comparison.

Eleven focused browser input checks pass. Run `python3 diagnostics/input_regression.py /path/to/rari-web` with Python Playwright and desktop Chrome installed. The regression harness isolates the exact shipped input function; the gameplay screenshots and persistence comparison come from separate actual game runs. Desktop touch emulation is not a real-phone compatibility test.

The source archive contains the matching updated `uew_host.js`, its hash manifest and `Tools/browser-input.patch`. WASM game logic and game assets were not edited for these input fixes. `index.html` versions the game.js URL to refresh cached input code.

Full endgame, later rebirths and endings have not been completed or verified. No claim is made that every unsupported instruction/API in the underlying static runtime has been resolved. Remote Pages hosting has not been tested here. No JavaScript exceptions or failed requests occurred during the recorded gameplay runs.

Endgame verification is now recorded in [endgame/README.md](endgame/README.md). Both ending paths and completion persistence passed staged-state tests; the newspaper image has a remaining visual defect.
