/* VIKI Books and NIS guide: drawn graphics play when they come on screen */
(function () {
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function fmt(v, d) { return v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function count(root) {
    [].forEach.call(root.querySelectorAll("[data-to]"), function (el) {
      var to = +el.dataset.to, d = +(el.dataset.dec || 0), wait = +(el.dataset.wait || 0);
      if (reduce) { el.textContent = fmt(to, d); return; }
      setTimeout(function () {
        var t0 = performance.now();
        (function tick(t) { var p = Math.min(1, (t - t0) / 1400), k = 1 - Math.pow(1 - p, 3); el.textContent = fmt(to * k, d); if (p < 1) requestAnimationFrame(tick); })(t0);
      }, wait);
    });
  }
  var els = [].slice.call(document.querySelectorAll(".bkg"));
  if (reduce || !("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("go"); }); return; }
  els.forEach(function (e) {
    [].forEach.call(e.querySelectorAll("[data-to]"), function (n) { n.textContent = fmt(0, +(n.dataset.dec || 0)); });
  });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (!e.isIntersecting) return; e.target.classList.add("go"); count(e.target); io.unobserve(e.target); });
  }, { threshold: .25 });
  els.forEach(function (e) { io.observe(e); });
})();
