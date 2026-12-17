(function () {
  'use strict';
  var style = document.createElement('style');
  style.textContent = "  #loading-screen{position:fixed;inset:0;z-index:10;display:grid;place-items:center;background:#111;transition:opacity 650ms ease,visibility 650ms ease}\n  #loading-screen.is-finished{opacity:0;visibility:hidden;pointer-events:none}\n  #loading-screen[hidden]{display:none}\n  .loading-intro{perspective:700px;text-align:center;animation:intro-enter 1.1s cubic-bezier(.16,1,.3,1) both}\n  #loading-credit{--tilt-x:0deg;--tilt-y:0deg;--glow-x:50%;--glow-y:50%;position:relative;display:inline-block;padding:20px 8px;color:#eee;font-size:clamp(28px,6vw,64px);letter-spacing:-.055em;text-decoration:none;transform:rotateX(var(--tilt-x)) rotateY(var(--tilt-y));transition:transform 180ms ease;isolation:isolate}\n  #loading-credit::before{content:\"\";position:absolute;inset:-45px -60px;z-index:-1;pointer-events:none;background:radial-gradient(ellipse at var(--glow-x) var(--glow-y),#8eafff30,transparent 65%);filter:blur(20px);opacity:.5;transition:opacity 300ms}\n  #loading-credit:hover::before{opacity:1}\n  #loading-credit::after{content:\"\";position:absolute;left:8px;right:8px;bottom:10px;height:2px;background:linear-gradient(90deg,#9dbaff,#fff,#c7adff);transform:scaleX(0);transform-origin:center;transition:transform 300ms cubic-bezier(.16,1,.3,1)}\n  #loading-credit:hover::after,#loading-credit:focus-visible::after{transform:scaleX(1)}\n  #loading-credit:focus-visible{outline:2px solid #b6c9ff;outline-offset:12px;border-radius:4px}\n  .credit-letter{display:inline-block;white-space:pre;animation:letter-drift 3.8s ease-in-out infinite;animation-delay:calc(var(--i) * -140ms)}\n  .credit-ink{display:inline-block;background:linear-gradient(110deg,#a1a7bb 10%,#fff 30%,#b9cdff 45%,#d8bfff 55%,#fff 65%,#a1a7bb 90%);background-size:250% 100%;background-clip:text;-webkit-background-clip:text;color:transparent;animation:credit-shimmer 5s ease-in-out infinite;animation-delay:calc(var(--i) * -140ms)}\n  @keyframes intro-enter{from{opacity:0;transform:translateY(20px);filter:blur(8px)}to{opacity:1;transform:translateY(0);filter:blur(0)}}\n  @keyframes letter-drift{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-5px) rotate(-2deg)}}\n  @keyframes credit-shimmer{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}\n  @media(prefers-reduced-motion:reduce){#loading-screen,#loading-credit,#loading-credit::after{transition:none}.loading-intro,.credit-letter,.credit-ink{animation:none}#loading-credit{transform:none}}\n";
  document.head.appendChild(style);
  var host = document.createElement('div');
  host.innerHTML = "<div id=\"loading-screen\" aria-label=\"Game loading\">\n  <div class=\"loading-intro\">\n  <a id=\"loading-credit\" href=\"http://zaddy.ftp.sh\" target=\"_blank\" rel=\"noopener noreferrer\">port by zaddy</a>\n  </div>\n</div>\n";
  var screen = host.firstElementChild;
  document.body.appendChild(screen);
  var loadingScreen = document.getElementById('loading-screen');
  var credit = document.getElementById('loading-credit');
  credit.setAttribute('aria-label', credit.textContent);
  Array.from(credit.textContent).forEach(function (letter, i) {
    var outer = document.createElement('span');
    outer.className = 'credit-letter';
    outer.style.setProperty('--i', i);
    outer.setAttribute('aria-hidden', 'true');
    var ink = document.createElement('span');
    ink.className = 'credit-ink';
    ink.textContent = letter;
    outer.appendChild(ink);
    if (i === 0) credit.textContent = '';
    credit.appendChild(outer);
  });
  loadingScreen.addEventListener('pointermove', function (event) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var rect = credit.getBoundingClientRect();
    var x = Math.max(-1, Math.min(1, (event.clientX - rect.left - rect.width / 2) / (rect.width / 2)));
    var y = Math.max(-1, Math.min(1, (event.clientY - rect.top - rect.height / 2) / 160));
    credit.style.setProperty('--tilt-x', (-y * 8) + 'deg');
    credit.style.setProperty('--tilt-y', (x * 12) + 'deg');
    credit.style.setProperty('--glow-x', (50 + x * 40) + '%');
    credit.style.setProperty('--glow-y', (50 + y * 35) + '%');
  });
  loadingScreen.addEventListener('pointerleave', function () {
    credit.style.setProperty('--tilt-x', '0deg');
    credit.style.setProperty('--tilt-y', '0deg');
    credit.style.setProperty('--glow-x', '50%');
    credit.style.setProperty('--glow-y', '50%');
  });
  var introStarted = Date.now(), introFinishing = false;
  function finishIntro() {
    if (introFinishing) return;
    introFinishing = true;
    setTimeout(function () {
      loadingScreen.classList.add('is-finished');
      setTimeout(function () { loadingScreen.remove(); }, 650);
    }, Math.max(0, 1800 - (Date.now() - introStarted)));
  }

  window.addEventListener('game-ready', finishIntro, { once: true });
  window.addEventListener('game-load-error', function () { screen.style.opacity = '1'; }, { once: true });
  var readyPoll = setInterval(function () {
    if (!screen.isConnected) { clearInterval(readyPoll); return; }
    var M = window.Module, frames = 0;
    try {
      if (M && M.uewPresents) frames = M.uewPresents;
      else if (M && M._unibridge_frames) frames = M._unibridge_frames();
      else if (M && M._arecomp_frame_count) frames = M._arecomp_frame_count();
    } catch (e) { return; }
    if (frames > 60 && !M?.rariStartupQuality?.pending && !window.__portLoadError) { clearInterval(readyPoll); finishIntro(); }
  }, 150);
})();
(function(){
  // ---- loading text, bottom centre: preparing -> downloading (MB and %) -> starting -> gone once frames are drawn
  (function () {
    var el = document.createElement("div"), bar = document.createElement("div"), fill = document.createElement("div"), txt = document.createElement("div");
    el.id = "game-loader";
    el.setAttribute("role", "status");
    el.style.cssText = "width:min(340px,78vw);margin:22px auto 0;pointer-events:none;color:#b5bdd3;" +
      "font:400 11px/1.6 ui-monospace,monospace;text-align:center;letter-spacing:.08em;transition:opacity .6s";
    bar.style.cssText = "margin-top:14px;height:2px;border-radius:2px;background:rgba(185,205,255,.13);overflow:hidden";
    fill.style.cssText = "height:100%;width:0;background:linear-gradient(90deg,#9dbaff,#eef3ff,#c7adff);box-shadow:0 0 12px #b9cdff80;border-radius:2px;transition:width .3s ease";
    bar.appendChild(fill); el.appendChild(txt); el.appendChild(bar); txt.textContent = "Loading\u2026";
    function mountLoader() {
      var intro = document.querySelector(".loading-intro");
      if (intro) intro.appendChild(el);
      else (document.body || document.documentElement).appendChild(el);
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountLoader, { once: true });
    else mountLoader();
    var gone = false, frames = 0;
    function mb(n) { return (n / 1048576).toFixed(0); }
    setInterval(function () {
      if (window.__portLoadError) { txt.textContent = window.__portLoadError; el.setAttribute("role", "alert"); fill.style.width = "100%"; return; }
      if (gone) return;
      var M = window.Module, fc = 0; try { fc = M && M.uewPresents ? M.uewPresents : M && M._unibridge_frames ? M._unibridge_frames() : (M && M._arecomp_frame_count ? M._arecomp_frame_count() : 0); } catch (e) {}
      if (fc > 60 && M?.rariStartupQuality?.pending) {
        txt.textContent = "Checking graphics performance…";
        fill.style.width = "96%";
        return;
      }
      if (fc > 60) { window.dispatchEvent(new Event("game-ready")); gone = true; el.style.opacity = "0"; setTimeout(function () { el.remove(); }, 900); return; }
      var p = window.__portProgress;
      if (window.__ubWaitReload) { txt.textContent = "Preparing\u2026"; fill.style.width = "5%"; }
      else if (p && p.done < p.total) { var pc = p.done / p.total * 100; txt.textContent = "Downloading game code\u2026 " + mb(p.done) + " / " + mb(p.total) + " MB (" + pc.toFixed(0) + "%)"; fill.style.width = pc + "%"; }
      else {   // files are here; the engine still unpacks data and compiles shaders: creep the bar, say so honestly
        if (!window.__ubT0) window.__ubT0 = Date.now();
        var t = (Date.now() - window.__ubT0) / 1000;
        txt.textContent = document.getElementById("status").textContent || (fc > 0 ? "Starting the game\u2026" : "Loading game data\u2026");
        fill.style.width = (fc > 0 ? 96 : 40 + 54 * (1 - Math.exp(-t / 9))) + "%";
      }
    }, 150);
  })();

})();
