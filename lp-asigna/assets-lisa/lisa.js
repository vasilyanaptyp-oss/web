/* Asigna lisalehed: elektrikaared (nagu asigna.ee kangelases), päis, kleepuv nupp, juhe, kaart, vahelehed. */
(function () {
  "use strict";
  var d = document, w = window;
  d.documentElement.className += " js";
  var reduce = w.matchMedia && w.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- elektrikaared ---------- */
  function Arcs(cv) {
    var ctx = cv.getContext("2d"); if (!ctx) return;
    var W = 0, H = 0, dpr = 1, bolts = [], dots = [], last = 0, running = false, visible = true, raf = 0;
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function path(x1, y1, x2, y2, disp, depth, out) {
      if (depth === 0) { out.push([x2, y2]); return; }
      var mx = (x1 + x2) / 2 + rnd(-.5, .5) * disp, my = (y1 + y2) / 2 + rnd(-.5, .5) * disp * .25;
      path(x1, y1, mx, my, disp / 2, depth - 1, out); path(mx, my, x2, y2, disp / 2, depth - 1, out);
    }
    function make(side) {
      var m = W < 700 ? .035 : .075, x0 = side < 0 ? W * m : W * (1 - m), amp = W < 700 ? W * .16 : W * .11;
      var pts = [[x0 + rnd(-amp, amp) * .4, -20]];
      path(pts[0][0], -20, x0 + rnd(-amp, amp) * .5, H + 20, amp * 1.6, 8, pts);
      var br = [], n = W < 700 ? 3 : 6;
      for (var i = 0; i < n; i++) {
        var s = pts[Math.floor(rnd(.1, .9) * pts.length)], len = rnd(60, 180), dir = side < 0 ? 1 : -1;
        var b = [[s[0], s[1]]]; path(s[0], s[1], s[0] + dir * len * rnd(.4, 1), s[1] + rnd(-len, len) * .7, len * .5, 4, b); br.push(b);
      }
      return { side: side, pts: pts, br: br, born: performance.now(), life: rnd(2600, 5200) };
    }
    function size() {
      dpr = Math.min(2, w.devicePixelRatio || 1);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bolts = [make(-1), make(1)];
      dots = []; var nd = Math.round(W * H / 52000);
      for (var i = 0; i < nd; i++) dots.push({ x: rnd(0, W), y: rnd(0, H), r: rnd(1.2, 3.2), vx: rnd(-.12, .12), vy: rnd(-.18, -.04), a: rnd(.25, .8) });
    }
    function stroke(p, j) {
      ctx.beginPath();
      for (var i = 0; i < p.length; i++) { var x = p[i][0] + (j ? rnd(-j, j) : 0), y = p[i][1] + (j ? rnd(-j, j) : 0); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
      ctx.stroke();
    }
    function draw(t) {
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter"; ctx.lineJoin = "round"; ctx.lineCap = "round";
      for (var k = 0; k < bolts.length; k++) {
        var b = bolts[k], age = (t - b.born) / b.life;
        if (age > 1 && !reduce) { bolts[k] = make(b.side); b = bolts[k]; age = 0; }
        var fl = reduce ? 1 : Math.min(1, age * 6) * (age > .85 ? (1 - age) / .15 : 1) * (.82 + Math.random() * .18);
        var j = reduce ? 0 : 1.6;
        ctx.strokeStyle = "rgba(55,148,207," + (.14 * fl) + ")"; ctx.lineWidth = 18; stroke(b.pts, 0);
        ctx.shadowColor = "rgba(59,175,235,.9)"; ctx.shadowBlur = 14;
        ctx.strokeStyle = "rgba(59,175,235," + (.62 * fl) + ")"; ctx.lineWidth = 3.4; stroke(b.pts, j);
        ctx.shadowBlur = 0;
        ctx.strokeStyle = "rgba(236,196,206," + (.6 * fl) + ")"; ctx.lineWidth = 1.5; stroke(b.pts, j * .6);
        for (var i = 0; i < b.br.length; i++) { ctx.strokeStyle = "rgba(59,175,235," + (.42 * fl) + ")"; ctx.lineWidth = 1.8; stroke(b.br[i], j); }
      }
      ctx.globalCompositeOperation = "source-over";
      for (var q = 0; q < dots.length; q++) {
        var o = dots[q];
        if (!reduce) { o.x += o.vx; o.y += o.vy; if (o.y < -6) { o.y = H + 6; o.x = rnd(0, W); } }
        ctx.fillStyle = "rgba(59,175,235," + o.a + ")"; ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, 6.283); ctx.fill();
      }
    }
    function loop(t) {
      raf = 0; if (!running) return;
      if (t - last > 55) { last = t; draw(t); }
      raf = w.requestAnimationFrame(loop);
    }
    function start() { if (running || reduce || !visible || d.hidden) return; running = true; raf = w.requestAnimationFrame(loop); }
    function stop() { running = false; if (raf) { w.cancelAnimationFrame(raf); raf = 0; } }
    size(); draw(performance.now());
    var rt; w.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { var ow = W; if (Math.abs(cv.clientWidth - ow) > 2 || Math.abs(cv.clientHeight - H) > 120) { size(); draw(performance.now()); } }, 150); });
    if ("IntersectionObserver" in w) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; visible ? start() : stop(); }).observe(cv);
    d.addEventListener("visibilitychange", function () { d.hidden ? stop() : start(); });
    start();
  }
  var cv = d.querySelector(".hero canvas"); if (cv) Arcs(cv);

  /* ---------- päis ---------- */
  var hdr = d.querySelector(".hdr");
  function onScroll() { if (hdr) hdr.classList.toggle("solid", w.scrollY > 40); wire(); }
  w.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- kleepuv nupp mobiilis ---------- */
  var mbar = d.querySelector(".mbar"), heroCta = d.querySelector(".hero .ctas"), contact = d.querySelector("#kontakt"), band = d.querySelector(".band");
  if (mbar && "IntersectionObserver" in w) {
    var st = { hero: true, end: false };
    var upd = function () { mbar.classList.toggle("show", !st.hero && !st.end); };
    new IntersectionObserver(function (e) { st.hero = e[0].isIntersecting || e[0].boundingClientRect.top > 0; upd(); }).observe(heroCta);
    var ends = [contact, band].filter(Boolean), seen = new Map();
    var io2 = new IntersectionObserver(function (es) { es.forEach(function (x) { seen.set(x.target, x.isIntersecting); }); st.end = Array.from(seen.values()).some(Boolean); upd(); });
    ends.forEach(function (el) { io2.observe(el); });
  }

  /* ---------- juhe (lk 1) ---------- */
  var wl = d.querySelector(".wire"), fill = wl && wl.querySelector(".fill"), items = wl ? wl.querySelectorAll("li") : [];
  function wire() {
    if (!wl) return;
    var r = wl.getBoundingClientRect(), vh = w.innerHeight, mark = vh * .62;
    var p = Math.max(0, Math.min(1, (mark - r.top - 10) / Math.max(1, r.height - 20)));
    fill.style.height = (p * (r.height - 20)) + "px";
    for (var i = 0; i < items.length; i++) { var ir = items[i].getBoundingClientRect(); items[i].classList.toggle("on", ir.top + 14 < mark); }
  }
  if (wl && reduce) { fill.style.height = "calc(100% - 20px)"; for (var z = 0; z < items.length; z++) items[z].classList.add("on"); wire = function () {}; }
  w.addEventListener("resize", wire);

  /* ---------- kaart (lk 1) ---------- */
  var map = d.querySelector(".map-box svg");
  if (map) {
    var info = d.querySelector(".info"), btns = d.querySelectorAll(".dlist button");
    var pick = function (id) {
      var b = d.querySelector('.dlist button[data-d="' + id + '"]'); if (!b) return;
      map.querySelectorAll(".on").forEach(function (e) { e.classList.remove("on"); });
      map.querySelectorAll('[data-d="' + id + '"]').forEach(function (e) { e.classList.add("on"); });
      btns.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      info.querySelector(".nm").textContent = b.getAttribute("data-nm");
      info.querySelector(".dist").textContent = b.getAttribute("data-nums");
      info.querySelector(".fact").textContent = b.getAttribute("data-fact");
    };
    btns.forEach(function (b) { b.addEventListener("click", function () { pick(b.getAttribute("data-d")); }); });
    map.querySelectorAll(".d").forEach(function (p) { p.addEventListener("click", function () { pick(p.getAttribute("data-d")); }); });
  }

  /* ---------- vahelehed (lk 1) ---------- */
  var tabs = d.querySelectorAll(".mode-tab");
  function sel(t, focus) {
    tabs.forEach(function (x) { var on = x === t; x.setAttribute("aria-selected", on ? "true" : "false"); x.tabIndex = on ? 0 : -1; d.getElementById(x.getAttribute("aria-controls")).hidden = !on; });
    if (focus) t.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { sel(t); });
    t.addEventListener("keydown", function (e) {
      var k = e.key, n = tabs.length, j = k === "ArrowRight" || k === "ArrowDown" ? (i + 1) % n : k === "ArrowLeft" || k === "ArrowUp" ? (i - 1 + n) % n : k === "Home" ? 0 : k === "End" ? n - 1 : -1;
      if (j > -1) { e.preventDefault(); sel(tabs[j], true); }
    });
  });

  /* ---------- ilmumine ---------- */
  var rv = d.querySelectorAll(".rv");
  if ("IntersectionObserver" in w && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    rv.forEach(function (e) { io.observe(e); });
  } else rv.forEach(function (e) { e.classList.add("in"); });

  onScroll();
})();
