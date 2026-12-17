(() => {
  const query = new URLSearchParams(location.search);
  const sizes = { performance: 960, chromebook: 1024, balanced: 1280, sharp: 1920, ultra: 3840 };
  const choice = (query.get("quality") || "auto").toLowerCase();
  const fixed = Object.prototype.hasOwnProperty.call(sizes, choice);
  const n = navigator;
  const chromeOS = /\bCrOS\b/i.test(n.userAgent || "") || /chrome.?os|cros/i.test(n.userAgentData?.platform || "");
  const constrained = chromeOS || (n.deviceMemory > 0 && n.deviceMemory <= 4) ||
    (n.hardwareConcurrency > 0 && n.hardwareConcurrency <= 4);
  const initialWidth = fixed ? sizes[choice] : constrained ? sizes.chromebook : sizes.balanced;
  const M = Module;
  M.uewHostOptions = Object.assign({}, M.uewHostOptions, { targetfps: 60, framepacing: 1 });
  const set = (width, initial) => {
    const height = Math.round(width * 9 / 16);
    M.canvas.width = width;
    M.canvas.height = height;
    if (initial) for (const [name, value] of [["-screen-width", width], ["-screen-height", height]]) {
      const i = M.arguments.indexOf(name);
      if (i >= 0) M.arguments[i + 1] = String(value);
    }
    else M.uewInput.push([7, width, height, 0, 0]);
    M.uewRenderQuality = { preset: fixed ? choice : "auto", width, height, chromeOS };
    console.log("[quality] " + M.uewRenderQuality.preset + ": " + width + "x" + height);
  };
  set(initialWidth, true);
  if (!fixed) addEventListener("game-ready", () => {
    // Only downshift after sustained poor frame delivery, never mid-drag or while loading assets.
    const available = [1280, 1152, 1024, 960, 896];
    let then = performance.now(), last = M.uewPresents || 0, slow = 0;
    let quietUntil = then + 5000, pressed = false;
    M.canvas.addEventListener("pointerdown", () => { pressed = true; });
    addEventListener("pointerup", () => { pressed = false; });
    addEventListener("pointercancel", () => { pressed = false; });
    addEventListener("blur", () => { pressed = false; });
    const timer = setInterval(() => {
      const now = performance.now(), frames = M.uewPresents || 0, delta = now - then;
      const fps = (frames - last) * 1000 / Math.max(1, delta);
      then = now; last = frames;
      if (now < quietUntil || delta > 6000 || document.hidden || !document.hasFocus() || pressed || !M.uewInput ||
          M.uewFiles?.pending?.size || fps <= 0) { slow = 0; return; }
      slow = fps < 28 ? slow + 1 : 0;
      if (slow < 2) return;
      const next = available.find(w => w < M.canvas.width);
      if (!next) { clearInterval(timer); return; }
      set(next, false);
      slow = 0;
      quietUntil = now + 5500;
    }, 2500);
  }, { once: true });
})();

