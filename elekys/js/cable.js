/* ELEKYS v2: jeden kábel cez celú stránku (ART_DIRECTION 4).
   Trasa sa počíta z reálnych pozícií prvkov (svorky, štítky krokov, vypínač, číslo), prepočíta sa pri zmene
   rozmerov a po načítaní písma, takže nesedí „na jednu šírku“. Kreslí sa posúvaním: hlava drží 62 % výšky okna,
   pohyb je vyhladený (lerp 0,12 v rAF, rAF beží len počas posúvania), späť sa nemaže. Odbočky žíl, kontakty
   a úvod „Zapnuté“ idú v čase (GSAP). Po nakreslenej trase beží raz za 7 s (telefón 9 s) krátky impulz prúdu.
   Bez GSAP alebo pri prefers-reduced-motion: všetko nakreslené naraz, bez pohybu. */
(function () {
  'use strict';
  var doc = document, win = window, root = doc.documentElement;
  var host = doc.querySelector('.circuit');
  var svg = host && host.querySelector('svg');
  if (!host || !svg) return;
  var G = win.gsap;
  var NS = 'http://www.w3.org/2000/svg';
  var still = win.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var anim = !!G && !still;
  var HEAD = 0.62;

  /* ---------- geometria: pravouhlá trasa s polomermi ---------- */
  function P(x, y) { return { x: x, y: y }; }
  function clean(pts) {
    var out = [];
    pts.forEach(function (p) {
      var l = out[out.length - 1];
      if (l && Math.abs(l.x - p.x) < 0.01 && Math.abs(l.y - p.y) < 0.01) return;
      out.push(p);
    });
    for (var i = out.length - 2; i > 0; i--) {
      var a = out[i - 1], b = out[i], c = out[i + 1];
      if ((Math.abs(a.x - b.x) < 0.01 && Math.abs(b.x - c.x) < 0.01) || (Math.abs(a.y - b.y) < 0.01 && Math.abs(b.y - c.y) < 0.01)) out.splice(i, 1);
    }
    return out;
  }
  function pushL(out, a, b) {
    var l = Math.hypot(b.x - a.x, b.y - a.y);
    if (l > 0.01) out.push({ t: 'L', a: a, b: b, len: l });
  }
  function pieces(pts, R) {
    pts = clean(pts);
    var n = pts.length, d = [], seg = [], out = [], r = [0], i;
    for (i = 0; i < n - 1; i++) {
      var dx = pts[i + 1].x - pts[i].x, dy = pts[i + 1].y - pts[i].y, l = Math.hypot(dx, dy);
      d.push({ x: dx / l, y: dy / l });
      seg.push(l);
    }
    for (i = 1; i < n - 1; i++) r[i] = Math.max(0, Math.min(R, seg[i - 1] * (i === 1 ? 1 : 0.5), seg[i] * (i === n - 2 ? 1 : 0.5)));
    var cur = pts[0];
    for (i = 1; i < n - 1; i++) {
      var a = P(pts[i].x - d[i - 1].x * r[i], pts[i].y - d[i - 1].y * r[i]);
      var b = P(pts[i].x + d[i].x * r[i], pts[i].y + d[i].y * r[i]);
      pushL(out, cur, a);
      if (r[i] > 0.01) {
        var cw = d[i - 1].x * d[i].y - d[i - 1].y * d[i].x > 0;
        var nx = cw ? -d[i - 1].y : d[i - 1].y, ny = cw ? d[i - 1].x : -d[i - 1].x;
        var c = P(a.x + nx * r[i], a.y + ny * r[i]);
        out.push({ t: 'A', a: a, b: b, c: c, r: r[i], cw: cw, a0: Math.atan2(a.y - c.y, a.x - c.x), len: Math.PI / 2 * r[i] });
      }
      cur = b;
    }
    pushL(out, cur, pts[n - 1]);
    return out;
  }
  function track(pcs) {
    var cum = [0], L = 0;
    pcs.forEach(function (p) { L += p.len; cum.push(L); });
    return { pcs: pcs, cum: cum, len: L };
  }
  function ptOn(p, u) {
    if (p.t === 'L') {
      var k = p.len ? u / p.len : 0;
      return { x: p.a.x + (p.b.x - p.a.x) * k, y: p.a.y + (p.b.y - p.a.y) * k };
    }
    var th = p.a0 + (p.cw ? 1 : -1) * u / p.r;
    return { x: p.c.x + p.r * Math.cos(th), y: p.c.y + p.r * Math.sin(th) };
  }
  function f(n) { return Math.round(n * 100) / 100; }
  /* reťazec cesty pre úsek [s0, s1] */
  function dOf(tr, s0, s1) {
    var out = '', started = false;
    s0 = Math.max(0, s0); s1 = Math.min(tr.len, s1);
    if (s1 - s0 < 0.01) return 'M0 0';
    for (var i = 0; i < tr.pcs.length; i++) {
      var p = tr.pcs[i], c0 = tr.cum[i], c1 = tr.cum[i + 1];
      if (c1 <= s0 || c0 >= s1) continue;
      var u0 = Math.max(0, s0 - c0), u1 = Math.min(p.len, s1 - c0);
      var A = ptOn(p, u0), B = ptOn(p, u1);
      if (!started) { out += 'M' + f(A.x) + ' ' + f(A.y); started = true; }
      if (p.t === 'L') out += 'L' + f(B.x) + ' ' + f(B.y);
      else out += 'A' + f(p.r) + ' ' + f(p.r) + ' 0 0 ' + (p.cw ? 1 : 0) + ' ' + f(B.x) + ' ' + f(B.y);
    }
    return out || 'M0 0';
  }
  function cut(tr, s0, s1) {
    var pcs = [];
    for (var i = 0; i < tr.pcs.length; i++) {
      var p = tr.pcs[i], c0 = tr.cum[i], c1 = tr.cum[i + 1];
      if (c1 <= s0 || c0 >= s1) continue;
      var u0 = Math.max(0, s0 - c0), u1 = Math.min(p.len, s1 - c0);
      if (u1 - u0 < 0.01) continue;
      if (p.t === 'L') pushL(pcs, ptOn(p, u0), ptOn(p, u1));
      else {
        var q = { t: 'A', c: p.c, r: p.r, cw: p.cw, a: ptOn(p, u0), b: ptOn(p, u1), len: u1 - u0 };
        q.a0 = p.a0 + (p.cw ? 1 : -1) * u0 / p.r;
        pcs.push(q);
      }
    }
    return track(pcs);
  }
  /* dĺžka trasy (smerom dole) nakreslená, keď je hlava vo výške y */
  function lenAtY(tr, y) {
    var s = 0;
    for (var i = 0; i < tr.pcs.length; i++) {
      var p = tr.pcs[i], ya = p.a.y, yb = p.b.y;
      var lo = Math.min(ya, yb), hi = Math.max(ya, yb);
      if (y >= hi) { s += p.len; continue; }
      if (y <= lo) return s;
      return s + p.len * (yb > ya ? (y - ya) / (yb - ya) : 1);
    }
    return s;
  }
  function pointAt(tr, s) {
    s = Math.max(0, Math.min(tr.len, s));
    for (var i = 0; i < tr.pcs.length; i++) {
      if (s <= tr.cum[i + 1] || i === tr.pcs.length - 1) return ptOn(tr.pcs[i], s - tr.cum[i]);
    }
    return P(0, 0);
  }

  /* ---------- SVG ---------- */
  function mk(tag, attrs, parent) {
    var el = doc.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    (parent || layer || svg).appendChild(el);
    return el;
  }
  /* žila: základná čiara + odlesk (+ žlté pruhy PE); kreslí sa cez stroke-dashoffset */
  function Wire(tr, cls, opt) {
    opt = opt || {};
    this.tr = tr; this.drawn = -1; this.dash = []; this.stripe = null;
    var d = dOf(tr, 0, tr.len);
    var base = mk('path', { d: d, 'class': cls });
    this.dash.push(base);
    if (opt.hi) this.dash.push(mk('path', { d: d, 'class': opt.hi, transform: opt.hiT || 'translate(-0.75 -0.75)' }));
    if (opt.stripe) this.stripe = mk('path', { d: 'M0 0', 'class': opt.stripe });
    var L = tr.len;
    this.dash.forEach(function (el) { el.style.strokeDasharray = f(L) + ' ' + f(L + 20); el.style.strokeDashoffset = f(L); el.classList.add('c-hidden'); });
  }
  Wire.prototype.set = function (s) {
    s = Math.max(0, Math.min(this.tr.len, s));
    if (Math.abs(s - this.drawn) < 0.05) return;
    this.drawn = s;
    var off = f(this.tr.len - s), hide = s < 0.05;
    this.dash.forEach(function (el) { el.style.strokeDashoffset = off; el.classList.toggle('c-hidden', hide); });
    if (this.stripe) this.stripe.setAttribute('d', hide ? 'M0 0' : dOf(this.tr, 0, s));
  };
  function wireCls(id) {
    var c = 'c-' + id;
    return { base: 'c-w ' + c, opt: { hi: 'c-w c-hi ' + c, stripe: id === 'pe' ? 'c-pe-y' : null } };
  }

  /* ---------- stav (prežije prepočet trasy) ---------- */
  var st = { head: 0, target: 0, raf: 0, heroP: 0, fired: {}, br: {}, cu: {}, sw: false, built: false };
  var M = null;
  var hostTopDoc = 0;

  function bx(el, hr) {
    var r = el.getBoundingClientRect();
    return { l: r.left - hr.left, t: r.top - hr.top, r: r.right - hr.left, b: r.bottom - hr.top, w: r.width, h: r.height, cx: (r.left + r.right) / 2 - hr.left, cy: (r.top + r.bottom) / 2 - hr.top };
  }
  /* bod na fotke (u, v v podieloch zdroja) pri object-fit: cover a object-position v percentách */
  function photoPt(img, u, v, hr) {
    var b = bx(img, hr);
    var nw = +img.getAttribute('width'), nh = +img.getAttribute('height');
    var s = Math.max(b.w / nw, b.h / nh), dw = nw * s, dh = nh * s;
    var op = getComputedStyle(img).objectPosition.split(' ');
    var ox = (parseFloat(op[0]) || 50) / 100, oy = (parseFloat(op[1]) || 50) / 100;
    return P(b.l + (b.w - dw) * ox + u * dw, b.t + (b.h - dh) * oy + v * dh);
  }

  var layer = null;   /* nové prvky idú najprv do fragmentu, do SVG sa vložia naraz na konci build() */
  function build() {
    var hr = host.getBoundingClientRect();
    hostTopDoc = hr.top + win.scrollY;
    var W = host.clientWidth, H = host.clientHeight;
    layer = doc.createDocumentFragment();

    var cs = getComputedStyle(root);
    var railDx = parseFloat(cs.getPropertyValue('--rail-dx')) || -26;
    var pitch = parseFloat(cs.getPropertyValue('--pitch')) || 3;
    var R = parseFloat(cs.getPropertyValue('--bend')) || 12;
    var desk = win.innerWidth >= 960;
    var wrap = doc.querySelector('#sluzby .wrap');
    var cl = bx(wrap, hr).l + parseFloat(getComputedStyle(wrap).paddingLeft);
    var rail = Math.round(cl + railDx) + 0.5;
    var lane = function (k) { return rail + (k - 2) * pitch; };   /* 0 L1 (najviac vľavo), 1 L3, 2 N, 3 PE, 4 L2 */
    var LANE = { l1: 0, l3: 1, n: 2, pe: 3, l2: 4 };
    var l1x = lane(0);
    var m = { wires: [], events: [], runs: [], dots: [], levers: [] };

    /* --- úvod: kotva na fotke vypínača (spodná hrana rámčeka, stred) --- */
    var img = doc.querySelector('.hero-photo img');
    var plate = photoPt(img, 0.744, 0.697, hr);
    var h1 = bx(doc.querySelector('.hero h1'), hr);
    var yW;
    if (desk) yW = (bx(doc.querySelector('.hero .place'), hr).b + bx(doc.querySelector('#hero-cta .btn'), hr).t) / 2;
    else yW = Math.min((plate.y + h1.t) / 2, h1.t - 16);
    yW = Math.round(yW) + 0.5;
    var px = Math.round(plate.x) + 0.5;
    var heroTr = track(pieces([P(rail + 3.5, yW), P(px, yW), P(px, plate.y + 8)], R));
    var heroCu = track(pieces([P(px, plate.y + 8), P(px, plate.y + 1)], 0));
    m.headMin = win.innerHeight + 60;

    /* --- hlavná trasa L1: kmeň (v plášti) dole, pri službách vyjde z plášťa, ide až k číslu v kontakte --- */
    var svcH2 = bx(doc.getElementById('svc-h'), hr);
    var ySE = Math.round(svcH2.t) + 0.5;
    var callTerm = bx(doc.querySelector('.term--call'), hr);
    var yEnd = Math.round(callTerm.cy) + 0.5;
    var main = track(pieces([P(rail, 0), P(rail, ySE + 2), P(l1x, ySE + 2), P(l1x, yEnd), P(callTerm.l - 8, yEnd)], R));
    var mainCuTr = track(pieces([P(callTerm.l - 8, yEnd), P(callTerm.l + 1, yEnd)], 0));
    var LSE = lenAtY(main, ySE);
    m.main = main;

    /* medzery: fotka rozvádzača (kábel „ide do steny“), kontakty krokov, vypínač */
    var gaps = [];
    var band = bx(doc.querySelector('.band'), hr);
    if (band.h > 1) gaps.push([lenAtY(main, band.t), lenAtY(main, band.b), 'wall']);
    var steps = Array.prototype.slice.call(doc.querySelectorAll('.step'));
    var stepC = steps.map(function (s) { return Math.round(bx(s.querySelector('.tag'), hr).cy) + 0.5; });
    stepC.forEach(function (y) { gaps.push([lenAtY(main, y - 7), lenAtY(main, y + 7), 'contact']); });
    var sw = doc.getElementById('vypinac');
    var lev = bx(sw.querySelector('.switch-lever'), hr);
    var ySw = Math.round(lev.t) - 12;
    gaps.push([lenAtY(main, ySw), lenAtY(main, ySw + 24), 'switch']);
    m.swGap = [gaps[gaps.length - 1][0], gaps[gaps.length - 1][1]];
    host.setAttribute('data-sw-dx', f(lev.l - l1x));   /* kontrola pre QA: páčka vypínača sedí na žile (0) */
    gaps.sort(function (a, b) { return a[0] - b[0]; });

    /* --- vrstvy (poradie = poradie kreslenia) --- */
    /* plášť kmeňa */
    var sheathTr = cut(main, 0, LSE);
    m.sheath = new Wire(sheathTr, 'c-sheath', { hi: 'c-sheath-sh', hiT: 'translate(3 0)' });
    m.sheathHl = new Wire(sheathTr, 'c-sheath-hl', { });
    m.sheathHl.dash[0].setAttribute('transform', 'translate(-3 0)');
    m.cap = mk('rect', { x: rail - 3.5, y: ySE - 3, width: 7, height: 4, rx: 1, 'class': 'c-cap c-hidden' });

    /* žily k službám (okrem L1, tá je hlavná trasa) */
    var rows = Array.prototype.slice.call(doc.querySelectorAll('.svc-item'));
    m.cond = {};
    rows.forEach(function (row, i) {
      var id = row.getAttribute('data-wire');
      var term = bx(row.querySelector('.term'), hr);
      var y = Math.round(term.cy) + 0.5;
      var xT = term.l;
      if (id === 'l1') {
        var tap = track(pieces([P(l1x, y), P(xT - 8, y)], 0));
        var cuT = track(pieces([P(xT - 8, y), P(xT + 1, y)], 0));
        m.cond.l1 = { key: 'l1', tr: tap, split: 0, row: row, y: y, node: P(l1x, y), cuTr: cuT };
      } else {
        var k = LANE[id], x = lane(k), inS = rail + (k - 2) * 1.2;
        var tr = track(pieces([P(inS, ySE), P(inS, ySE + 6), P(x, ySE + 6), P(x, y), P(xT - 8, y)], R));
        var split = lenAtY(tr, y - R);
        var cu = track(pieces([P(xT - 8, y), P(xT + 1, y)], 0));
        m.cond[id] = { key: id, tr: tr, split: split, row: row, y: y, cuTr: cu };
      }
    });
    ['l3', 'n', 'pe', 'l2'].forEach(function (id) {
      var c = m.cond[id]; if (!c) return;
      var w = wireCls(id);
      c.wire = new Wire(c.tr, w.base, w.opt);
      c.cu = new Wire(c.cuTr, 'c-cu');
    });

    /* hlavná L1 po úsekoch medzi medzerami */
    var w1 = wireCls('l1');
    var s = LSE;
    gaps.forEach(function (g) {
      if (g[0] > s + 0.5) m.runs.push({ s0: s, w: new Wire(cut(main, s, g[0]), w1.base, w1.opt) });
      s = Math.max(s, g[1]);
    });
    if (main.len > s + 0.5) m.runs.push({ s0: s, w: new Wire(cut(main, s, main.len), w1.base, w1.opt) });
    m.mainCu = new Wire(mainCuTr, 'c-cu');

    /* odbočka L1 k prvej službe (kreslí sa navrchu, kríži ostatné žily) */
    var c1 = m.cond.l1;
    if (c1) {
      c1.wire = new Wire(c1.tr, w1.base, w1.opt);
      c1.cu = new Wire(c1.cuTr, 'c-cu');
      c1.dot = mk('circle', { cx: c1.node.x, cy: c1.node.y, r: 3, 'class': 'c-node--l1 c-hidden' });
    }

    /* úvod: žila L1 z kmeňa do vypínača na fotke */
    m.hero = new Wire(heroTr, w1.base, w1.opt);
    m.heroCu = new Wire(heroCu, 'c-cu');
    m.heroDot = mk('circle', { cx: rail, cy: yW, r: 3, 'class': 'c-node--l1' });
    m.heroLen = heroTr.len + heroCu.len;

    /* body „do steny“ pri fotke rozvádzača */
    (band.h > 1 ? [band.t, band.b] : []).forEach(function (y, i) {
      m.dots.push({ y: y + (i ? 0 : 0), el: mk('circle', { cx: l1x, cy: y, r: 4, 'class': 'c-wall c-hidden' }) });
    });

    /* kontakty krokov: medzera 14 px, páčka 18 px pod 30° (otvorená), po príchode prúdu sa zaklapne */
    stepC.forEach(function (y, i) {
      var y0 = y - 7;
      var hg = [mk('circle', { cx: l1x, cy: y0, r: 2.2, 'class': 'c-hinge' }), mk('circle', { cx: l1x, cy: y + 7, r: 2.2, 'class': 'c-hinge' })];
      (m.hinges = m.hinges || []).push(hg);
      var ln = mk('line', { x1: l1x, y1: y0, x2: l1x, y2: y0 + 18, 'class': 'c-lever' });
      ln.style.transformOrigin = f(l1x) + 'px ' + f(y0) + 'px';
      ln.style.transform = st.fired['step' + i] ? 'rotate(0deg)' : 'rotate(-30deg)';
      m.levers.push(ln);
    });

    /* impulz prúdu */
    m.pulseH = mk('path', { d: 'M0 0', 'class': 'c-pulse-h c-hidden' });
    m.pulse = mk('path', { d: 'M0 0', 'class': 'c-pulse c-hidden' });

    /* --- udalosti podľa výšky hlavy --- */
    m.events.push({ key: 'cap', y: ySE });
    rows.forEach(function (row) {
      var id = row.getAttribute('data-wire'), c = m.cond[id];
      if (c) m.events.push({ key: 'row-' + id, y: c.y, id: id });
    });
    stepC.forEach(function (y, i) { m.events.push({ key: 'step' + i, y: y, i: i }); });
    m.events.push({ key: 'sw', y: ySw });
    m.steps = steps; m.sw = sw; m.yEnd = yEnd;
    /* zápis do DOM naraz: staré vrstvy preč, nové dnu */
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.appendChild(layer);
    layer = null;
    M = m;
    st.built = true;
  }

  /* ---------- udalosti ---------- */
  function flash(el, cls) {
    cls = cls || 'is-hot';
    el.classList.add(cls);
    setTimeout(function () { el.classList.remove(cls); }, 90);
  }
  function fire(e, instant) {
    if (e.key === 'cap') return;
    if (e.id) {
      var id = e.id, c = M.cond[id];
      var done = function () {
        c.row.classList.add('is-live');
        if (!instant) flash(c.row.querySelector('.term'));
      };
      if (instant || !anim) { st.br[id] = 1; st.cu[id] = 1; done(); render(); return; }
      G.to(st.br, { [id]: 1, duration: 0.42, ease: 'power2.inOut', onUpdate: render, onComplete: function () {
        G.to(st.cu, { [id]: 1, duration: 0.1, ease: 'none', onUpdate: render, onComplete: done });
      } });
      return;
    }
    if (e.key.indexOf('step') === 0) {
      var ln = M.levers[e.i];
      if (ln) ln.style.transform = 'rotate(0deg)';
      if (M.steps[e.i]) M.steps[e.i].classList.add('is-live');
      if (!instant && anim && M.hinges[e.i]) setTimeout(function () { M.hinges[e.i].forEach(function (c) { flash(c); }); }, 180);
      return;
    }
    if (e.key === 'sw') {
      M.sw.classList.add('is-armed');
      /* prúd došiel k vypínaču: cvak a svetlo (raz); ak ho návštevník už prepol sám, nechávame jeho voľbu */
      var touched = win.elekysLightTouched && win.elekysLightTouched();
      if (!touched && win.elekysLight && M.sw.getAttribute('aria-checked') !== 'true') win.elekysLight(true, instant || !anim ? 'restore' : 'current');
    }
  }

  /* ---------- kreslenie ---------- */
  function render() {
    if (!M) return;
    var h = st.head, Lh = lenAtY(M.main, h);
    M.sheath.set(Lh);
    M.sheathHl.set(Lh);
    M.cap.classList.toggle('c-hidden', !st.fired.cap);
    ['l3', 'n', 'pe', 'l2'].forEach(function (id) {
      var c = M.cond[id]; if (!c) return;
      var b = st.br[id] || 0;
      c.wire.set(b > 0 ? c.split + b * (c.tr.len - c.split) : Math.min(lenAtY(c.tr, h), c.split));
      c.cu.set((st.cu[id] || 0) * c.cuTr.len);
    });
    M.runs.forEach(function (r) { r.w.set(Lh - r.s0); });
    M.mainCu.set(Lh >= M.main.len - 0.5 ? M.mainCu.tr.len : 0);
    var c1 = M.cond.l1;
    if (c1) {
      var b1 = st.br.l1 || 0;
      c1.wire.set(b1 * c1.tr.len);
      c1.cu.set((st.cu.l1 || 0) * c1.cuTr.len);
      c1.dot.classList.toggle('c-hidden', !(b1 > 0));
    }
    var hl = st.heroP * M.heroLen;
    M.hero.set(hl);
    M.heroCu.set(hl - M.hero.tr.len);
    M.dots.forEach(function (d) { d.el.classList.toggle('c-hidden', h < d.y); });
    /* udalosti, ktoré hlava práve prešla */
    for (var i = 0; i < M.events.length; i++) {
      var e = M.events[i];
      if (!st.fired[e.key] && h >= e.y) { st.fired[e.key] = true; fire(e, false); if (e.key === 'cap') M.cap.classList.remove('c-hidden'); }
    }
  }
  function headTarget() { return Math.max(M ? M.headMin : 0, win.scrollY + win.innerHeight * HEAD - hostTopDoc); }
  function tick() {
    st.raf = 0;
    var d = st.target - st.head;
    if (d <= 0.5) st.head = Math.max(st.head, st.target);
    /* lerp 0,12; pri rýchlom švihu prstom hlava nezaostane o viac ako 15 % výšky okna (text sa neodkrýva neskoro) */
    else st.head = Math.max(st.head + d * 0.12, st.target - win.innerHeight * 0.15);
    render();
    if (st.target - st.head > 0.5) st.raf = requestAnimationFrame(tick);
  }
  function onScroll() {
    var t = headTarget();
    if (t > st.target) st.target = t;
    if (!st.raf && st.target - st.head > 0.5) st.raf = requestAnimationFrame(tick);
  }
  /* stav po prepočte: čo už bolo, ostáva nakreslené */
  function restore() {
    M.events.forEach(function (e) { if (st.fired[e.key]) fire(e, true); });
    if (st.sw) setSwitchWire(true);
    render();
  }

  /* ---------- impulz prúdu ---------- */
  var pulseT = 0, pulsing = null;
  function runPulse(a, b, onEnd) {
    if (!M || !anim) return;
    if (pulsing) pulsing.kill();
    var tr = M.main, p = { s: a };
    var draw = function () {
      var s0 = Math.max(a, p.s - 28), d = dOf(tr, s0, p.s);
      M.pulse.setAttribute('d', d); M.pulseH.setAttribute('d', d);
    };
    M.pulse.classList.remove('c-hidden'); M.pulseH.classList.remove('c-hidden');
    pulsing = G.to(p, { s: b, duration: Math.max(0.2, (b - a) / 900), ease: 'none', onUpdate: draw, onComplete: function () {
      M.pulse.classList.add('c-hidden'); M.pulseH.classList.add('c-hidden'); pulsing = null;
      if (onEnd) onEnd();
    } });
  }
  function pulseLoop() {
    clearTimeout(pulseT);
    pulseT = setTimeout(pulseLoop, win.innerWidth < 720 ? 9000 : 7000);
    if (doc.hidden || !M || pulsing) return;
    var y0 = win.scrollY - hostTopDoc + 60, y1 = win.scrollY - hostTopDoc + win.innerHeight;
    var Lh = lenAtY(M.main, st.head);
    var a = lenAtY(M.main, y0), b = Math.min(Lh, lenAtY(M.main, y1));
    if (!st.sw) b = Math.min(b, M.swGap[0]);
    if (b - a < 140) return;
    var toEnd = st.sw && b >= M.main.len - 1;
    runPulse(a, b, toEnd ? function () { flash(doc.querySelector('.big-tel')); } : null);
  }
  function setSwitchWire(on) {
    st.sw = on;
  }
  doc.addEventListener('elekys:light', function (e) {
    var on = e.detail && e.detail.on;
    setSwitchWire(on);
    if (on && M && anim) {
      /* obvod uzavretý: prúd prebehne od vypínača k číslu a krúžok krátko blikne */
      st.target = Math.max(st.target, M.yEnd + 2);
      onScroll();
      runPulse(M.swGap[1], M.main.len, function () { flash(doc.querySelector('.big-tel')); });
    }
  });

  /* ---------- úvod „Zapnuté“ ---------- */
  function intro() {
    var off = root.classList.contains('is-off') && win.scrollY < 40;
    var dark = doc.querySelector('.hero-dark');
    var on = function () {
      root.classList.remove('is-off');
      if (dark) dark.style.opacity = '';
      try { sessionStorage.setItem('elekys-on', '1'); } catch (e) {}
    };
    if (!anim || !off) { st.heroP = 1; on(); render(); return; }
    var mob = win.innerWidth < 720;
    var tl = G.timeline();
    tl.to(st, { heroP: 1, duration: mob ? 0.6 : 0.8, ease: 'power2.inOut', onUpdate: render }, 0.2);
    var tClick = mob ? 0.8 : 1.0;
    tl.add(function () { if (dark) dark.style.opacity = '0.3'; }, tClick);
    tl.add(function () { if (dark) dark.style.opacity = '0.62'; }, tClick + 0.06);
    tl.add(on, tClick + 0.1);
  }

  /* ---------- prepočet pri zmene rozmerov ---------- */
  var rbT = 0, sig = '';
  function layoutSig() {
    var mn = doc.querySelector('main');
    return mn.offsetWidth + 'x' + mn.offsetHeight + ':' + doc.querySelector('.hero h1').offsetHeight + ':' + win.innerHeight;
  }
  function rebuild() {
    clearTimeout(rbT);
    rbT = setTimeout(function () {
      var s2 = layoutSig();
      if (s2 === sig) return;            /* nič sa nepohlo: netreba prepočítať (šetrí prácu pri štarte) */
      sig = s2;
      build();
      st.target = Math.max(st.target, headTarget());
      if (!anim) st.head = st.target = 1e9;
      restore();
      onScroll();
    }, 150);
  }

  /* ---------- štart ---------- */
  build();
  sig = layoutSig();
  st.sw = M.sw.getAttribute('aria-checked') === 'true';
  if (!anim) {
    st.head = st.target = 1e9;
    st.heroP = 1;
    M.events.forEach(function (e) { st.fired[e.key] = true; });
    restore();
    root.classList.remove('is-off');
  } else {
    st.target = headTarget();
    if (win.scrollY > 40) {
      /* stránka sa otvorila nižšie (návrat, kotva): čo je nad hlavou, je hotové hneď */
      st.head = st.target;
      M.events.forEach(function (e) { if (st.head >= e.y) st.fired[e.key] = true; });
      restore();
    } else {
      st.head = st.target;
      render();
    }
    root.classList.add('motion');
    win.addEventListener('scroll', onScroll, { passive: true });
    pulseT = setTimeout(pulseLoop, 2600);
    /* hover na službe (myš): krátky impulz po odbočke a záblesk svorky */
    if (win.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      doc.querySelectorAll('.svc-item').forEach(function (row) {
        row.addEventListener('mouseenter', function () {
          if (!row.classList.contains('is-live')) return;
          flash(row.querySelector('.term'));
        });
      });
    }
  }
  root.classList.add('cable-on');
  intro();
  if ('ResizeObserver' in win) new ResizeObserver(rebuild).observe(doc.querySelector('main'));
  else win.addEventListener('resize', rebuild);
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(rebuild);
  win.addEventListener('load', rebuild);
  /* pre QA */
  win.elekysCable = { state: st, model: function () { return M; }, lenAtY: lenAtY };
})();
