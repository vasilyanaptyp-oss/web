/* Agorek lisalehed: galerii suurendus ja mobiili kiirnupud */
(function () {
  "use strict";
  var items = [].slice.call(document.querySelectorAll("[data-lb]"));
  var lb = document.getElementById("lb");
  if (lb && items.length) {
    var cap = lb.querySelector("figcaption"), img = document.createElement("img");
    img.alt = "";
    var cur = 0, last = null;
    var show = function (i) {
      cur = (i + items.length) % items.length;
      var b = items[cur];
      img.src = b.getAttribute("data-lb");
      img.alt = b.querySelector("img").alt;
      cap.textContent = b.getAttribute("data-cap") + "  (" + (cur + 1) + " / " + items.length + ")";
    };
    var open = function (i) {
      last = document.activeElement;
      if (!img.parentNode) cap.parentNode.insertBefore(img, cap);
      show(i);
      lb.classList.add("on");
      lb.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      lb.querySelector(".lb__x").focus();
    };
    var close = function () {
      lb.classList.remove("on");
      lb.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (last) last.focus();
    };
    items.forEach(function (b, i) {
      b.addEventListener("click", function () { open(i); });
    });
    lb.querySelector(".lb__x").addEventListener("click", close);
    lb.querySelector(".lb__p").addEventListener("click", function () { show(cur - 1); });
    lb.querySelector(".lb__n").addEventListener("click", function () { show(cur + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("on")) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") show(cur - 1);
      else if (e.key === "ArrowRight") show(cur + 1);
    });
  }
  /* mobiilis: kiirnupud ilmuvad, kui esimese ekraani nupud on läinud, ja peituvad kontaktide juures */
  var bar = document.querySelector(".mbar"), cta = document.querySelector(".hero__cta"), kontakt = document.getElementById("kontakt");
  if (bar && cta && "IntersectionObserver" in window) {
    var ctaGone = false, atContact = false;
    var upd = function () { bar.classList.toggle("on", ctaGone && !atContact); };
    new IntersectionObserver(function (en) { ctaGone = !en[0].isIntersecting && en[0].boundingClientRect.top < 0; upd(); }).observe(cta);
    if (kontakt) new IntersectionObserver(function (en) { atContact = en[0].isIntersecting; upd(); }, { rootMargin: "0px 0px -30% 0px" }).observe(kontakt);
  }
})();
