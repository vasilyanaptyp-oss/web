(() => {
  // Navigācija telefonā
  const head = document.querySelector(".site-header");
  const tog = document.querySelector(".burger");
  if (head && tog) {
    tog.addEventListener("click", () => {
      const open = head.classList.toggle("open");
      tog.setAttribute("aria-expanded", open ? "true" : "false");
    });
    head.querySelectorAll(".nav a").forEach((a) => a.addEventListener("click", () => {
      head.classList.remove("open");
      tog.setAttribute("aria-expanded", "false");
    }));
  }

  // Punktu tīkls kā bnc.lv fonā (klusāks, apstājas ārpus ekrāna)
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll("canvas.net").forEach((cv) => {
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const dot = cv.dataset.dot || "rgba(167,176,184,.45)";
    const line = cv.dataset.line || "rgba(167,176,184,.16)";
    let w = 0, h = 0, pts = [], raf = 0, vis = false;
    const size = () => {
      const r = cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      cv.width = Math.round(w * d); cv.height = Math.round(h * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
      const n = Math.max(14, Math.min(60, Math.round(w * h / 16000)));
      pts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .18, vy: (Math.random() - .5) * .18 }));
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const lim = Math.min(170, Math.max(110, w / 7));
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j], dx = a.x - b.x, dy = a.y - b.y, dd = Math.hypot(dx, dy);
          if (dd < lim) {
            ctx.globalAlpha = 1 - dd / lim;
            ctx.strokeStyle = line; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1; ctx.fillStyle = dot;
      pts.forEach((p) => { ctx.beginPath(); ctx.arc(p.x, p.y, 1.8, 0, 6.283); ctx.fill(); });
    };
    const step = () => {
      pts.forEach((p) => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
      });
      draw();
      raf = vis ? requestAnimationFrame(step) : 0;
    };
    size(); draw();
    let t = 0;
    window.addEventListener("resize", () => { clearTimeout(t); t = setTimeout(() => { size(); draw(); }, 150); });
    if (!still && "IntersectionObserver" in window) {
      new IntersectionObserver((en) => {
        vis = en[0].isIntersecting;
        if (vis && !raf) raf = requestAnimationFrame(step);
      }).observe(cv);
    }
  });

  // Zvana josla telefonā: redzama, kad varoņa pogas un kontakti nav ekrānā
  const bar = document.querySelector(".callbar");
  const watch = [document.querySelector(".hero .btns"), document.querySelector("#kontakti")].filter(Boolean);
  if (bar && watch.length && "IntersectionObserver" in window) {
    const seen = new Map();
    const io = new IntersectionObserver((en) => {
      en.forEach((e) => seen.set(e.target, e.isIntersecting));
      const any = [...seen.values()].some(Boolean);
      bar.classList.toggle("show", !any && window.scrollY > 200);
    });
    watch.forEach((el) => io.observe(el));
  }
})();
