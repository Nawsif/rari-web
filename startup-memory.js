(() => {
  'use strict';
  const fail = reason => {
    const message = 'Could not start the game: ' + String(reason);
    window.__portLoadError = message;
    const status = document.getElementById('status');
    if (status) {
      status.hidden = false;
      status.style.cssText = 'display:block;position:fixed;left:10%;right:10%;bottom:12%;padding:16px;background:#191919;color:#fff;z-index:30;text-align:center;font:14px/1.6 system-ui;white-space:pre-wrap';
      status.textContent = message;
    }
    window.dispatchEvent(new Event('game-load-error'));
  };
  // This address was identified in this build's active Wasm data segment and
  // confirmed as the sole GUEST_MEM_MB load in rt_main. Guard adjacent image
  // bounds as well: never modify an unknown or newly rebuilt module layout.
  Module.preRun = [].concat(Module.preRun || [], () => {
    const at = 388608 / 4;
    if (HEAPU32[at] !== 3584 || HEAPU32[at + 1] !== 0 ||
        HEAPU32[at - 4] !== 4194304 || HEAPU32[at - 3] !== 0 ||
        HEAPU32[at - 2] !== 155975680 || HEAPU32[at - 1] !== 0) {
      const error = new Error('Memory configuration does not match this game build. Reload the complete updated folder.');
      fail(error.message); throw error;
    }
    HEAPU32[at] = 2048;
    Module.uewGuestMemoryMB = 2048;
  });
  for (const name of ['print', 'printErr']) {
    const previous = Module[name];
    Module[name] = text => {
      if (previous) previous(text);
      if (/couldn't reserve .*guest memory|out of memory|Aborted\(/i.test(String(text))) fail(text);
    };
  }
  Module.onAbort = fail;
  Module.onExit = code => { if (code && !(Module.uewPresents > 0)) fail('Runtime exited with code ' + code); };
})();
