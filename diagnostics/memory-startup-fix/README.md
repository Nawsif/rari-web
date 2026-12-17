# Startup memory reservation correction

The supplied browser report stopped with `couldn’t reserve 3584 MB of guest memory`. The missing bootplan.txt was a separate optional prefetch-plan request.

`startup-memory.js` changes this specific compiled build’s GUEST_MEM_MB constant from 3584 to 2048 during preRun, before rt_main allocates guest memory. The value lives at linear address 388608; the active data segment and sole i64 load in rt_main were inspected. The initializer verifies both the old value and neighboring IMAGE_LO/IMAGE_HI values before writing, so an incompatible rebuild is rejected explicitly. Because rt_main reads the updated value when setting MEM_SIZE, guest allocator limits and allocation size remain consistent. No Wasm code, game logic, assets or saves were modified. Native recompilation with the desired memory budget is preferable when the matching build sources are available.

An initial 1536 MB trial booted and admitted four visitors, but used much of its guest budget. The final 2048 MB setting provides additional headroom. In actual Chrome the total Wasm heap was 2,467,102,720 bytes, rather than just the guest allocation; runtime data needs extra space. The final budget remains subject to device/browser memory availability.

The default 3840×2160 setting and synchronous newspaper-camera shaders are preserved. Tested main menu, New Game, door dragging, admissions (4 before reload, then 7 after Continue), save reload and Continue with no JavaScript exceptions or failed requests. Sound produced a nonzero output peak. This startup regression does not repeat the earlier staged endgame tests or certify every browser/device. Tests used a temporary browser profile, preserving the user’s existing browser saves.

An empty bootplan.txt enables the existing normal prefetch-learning fallback without a 404. Memory/abort errors now produce visible feedback rather than a permanent loading message. A Node fixture verifies the exact-layout guard, memory update and failure feedback.

Deploy the updated index.html, loader.js, startup-memory.js and bootplan.txt together; all game.wasm parts and data files remain required. Startup and loader URLs are versioned for cache refresh. Hard-refresh the deployed page after updating.
