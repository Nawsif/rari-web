(() => {
  const query = new URLSearchParams(location.search);
  const sizes = { performance: 960, chromebook: 1024, balanced: 1280, sharp: 1920, high: 2560, ultra: 3840 };
  const choice = (query.get("quality") || "auto").toLowerCase();
  const fixed = Object.prototype.hasOwnProperty.call(sizes, choice);
  const n = navigator;
  const chromeOS = /\bCrOS\b/i.test(n.userAgent || "") || /chrome.?os|cros/i.test(n.userAgentData?.platform || "");
  const lowCPU = n.hardwareConcurrency > 0 && n.hardwareConcurrency <= 4;
  const lowRAM = n.deviceMemory > 0 && n.deviceMemory <= 4;
  const weak = lowCPU || lowRAM || (chromeOS && (!n.hardwareConcurrency || !n.deviceMemory));
  const initialWidth = fixed ? sizes[choice] : chromeOS || weak ? sizes.chromebook : sizes.balanced;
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
  };
  set(initialWidth, true);
  const Q = M.rariStartupQuality = {pending: !fixed && !weak, selected: initialWidth, trials: [], reason: fixed ? "manual" : weak ? "low-spec" : "testing"};
  if (Q.pending) {
    const tiers = [initialWidth, sizes.sharp, sizes.high, sizes.ultra];
    let probe = null, selected = initialWidth, start = 0, closing = 0, reason = "";
    const percentile90 = a => a.sort((x, y) => x - y)[Math.ceil(a.length * .9) - 1];
    function release() {
      clearInterval(timer);
      delete M.rariRecordFrame;
      Q.pending = false; Q.selected = selected; Q.reason = reason;
      console.log("[quality] auto selected " + selected + "x" + Math.round(selected * 9 / 16) + " (" + reason + ")");
    }
    function stop(why, now) {
      reason = why;
      delete M.rariRecordFrame;
      if (M.canvas.width === selected || !M.uewInput || document.hidden) {
        if (M.canvas.width !== selected && M.uewInput) set(selected, false);
        release();
      } else {
        set(selected, false);
        // Allow the engine to present the restored resolution before fading the intro.
        closing = now + 380;
      }
    }
    function begin(i, now) {
      const width = tiers[i];
      if (width > (M.uewg?.device?.limits?.maxTextureDimension2D || 0)) return stop("device-limit", now);
      if (M.canvas.width !== width) set(width, false);
      probe = { i, width, now, frames: [] };
      Q.active = width;
    }
    M.rariRecordFrame = (time, gpuMs, width, height) => {
      const a = probe;
      if (!a || time < a.now + 400 || width !== a.width || height !== Math.round(a.width * 9 / 16)) return;
      a.frames.push([time, gpuMs]);
    };
    const timer = setInterval(() => {
      const now = performance.now(), frames = M.uewPresents || 0;
      if (closing) { if (now >= closing || document.hidden) release(); return; }
      if (window.__portLoadError || M.uewg?.lost) { stop("graphics-error", now); return; }
      if (frames < 61) return;
      if (!start) start = now;
      if (document.hidden || now - start > 6500) { stop(document.hidden ? "background" : "time-budget", now); return; }
      if (!probe) {
        if (frames < 85 || !M.uewInput || M.uewFiles?.pending?.size || !M.uewg?.device) return;
        begin(0, now); return;
      }
      const a = probe.frames;
      const duration = a.length > 1 ? a[a.length - 1][0] - a[0][0] : 0;
      if (duration < 620 && now - probe.now < 1550) return;
      const fps = duration ? (a.length - 1) * 1000 / duration : 0;
      const gaps = a.slice(1).map((v, i) => v[0] - a[i][0]);
      const p90 = gaps.length ? percentile90(gaps) : Infinity;
      const gpuP90 = a.length ? percentile90(a.map(v => v[1])) : Infinity;
      const passed = a.length >= 31 && duration >= 620 && fps >= 54 && p90 <= 26 && gpuP90 <= 34;
      Q.trials.push({ width: probe.width, frames: a.length, fps, p90, gpuP90, passed });
      if (!passed) {
        if (probe.i === 0 && fps < 35 && !chromeOS) selected = sizes.chromebook;
        stop("measured-fallback", now); return;
      }
      selected = probe.width;
      if (probe.i + 1 === tiers.length) stop("measured-4k", now);
      else begin(probe.i + 1, now);
    }, 90);
  }

  if (!fixed) addEventListener("game-ready", () => {
    const available = [3840, 3200, 2560, 1920, 1600, 1280, 1152, 1024, 960, 896];
    let then = performance.now(), last = M.uewPresents || 0, slow = 0;
    let quietUntil = then + 5000, pressed = false;
    M.canvas.addEventListener("pointerdown", () => { pressed = true; });
    M.canvas.addEventListener("lostpointercapture", () => { pressed = false; });
    addEventListener("pointerup", () => { pressed = false; });
    addEventListener("pointercancel", () => { pressed = false; });
    addEventListener("blur", () => { pressed = false; });
    const timer = setInterval(() => {
      const now = performance.now(), frames = M.uewPresents || 0, delta = now - then;
      const fps = (frames - last) * 1000 / Math.max(1, delta);
      then = now; last = frames;
      if (now < quietUntil || delta > 6000 || document.hidden || !document.hasFocus() || pressed || !M.uewInput ||
          M.uewFiles?.pending?.size || fps <= 0) { slow = 0; return; }
      slow = fps < (M.canvas.width >= 1920 ? 45 : 28) ? slow + 1 : 0;
      if (slow < 2) return;
      const next = available.find(w => w < M.canvas.width);
      if (!next) { clearInterval(timer); return; }
      set(next, false);
      slow = 0;
      quietUntil = now + 5500;
    }, 2500);
  }, { once: true });
})();

