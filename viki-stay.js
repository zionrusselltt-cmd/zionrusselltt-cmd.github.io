/* VIKI Bookings + Pricing pages: graphics that play when seen, and the firm price calculator */
(function () {
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function fmt(v, d) { return v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function countUp(root) {
    [].forEach.call(root.querySelectorAll("[data-cnt]"), function (el) {
      var to = +el.dataset.cnt, d = +(el.dataset.dec || 0);
      if (reduce) { el.textContent = fmt(to, d); return; }
      var t0 = performance.now();
      (function tick(t) { var p = Math.min(1, (t - t0) / 1500), k = 1 - Math.pow(1 - p, 3); el.textContent = fmt(to * k, d); if (p < 1) requestAnimationFrame(tick); })(t0);
    });
  }

  // the travelling dot on the setup track needs the track's width
  function sizeTrack() {
    [].forEach.call(document.querySelectorAll(".track__line"), function (l) { l.style.setProperty("--tw", Math.max(0, l.clientWidth - 10) + "px"); });
  }
  sizeTrack(); addEventListener("resize", sizeTrack);

  // play each graphic when it comes on screen; replay the short stories while they stay on screen
  var LOOP = { dbk: 9000, "tile--pay": 0, "tile--cash": 9000, chat: 10000, "tile--owe": 0, "tile--bill": 0 };
  function loopFor(el) { for (var k in LOOP) if (el.classList.contains(k)) return LOOP[k]; return 0; }
  function play(el) {
    el.classList.remove("go"); void el.offsetWidth; el.classList.add("go"); countUp(el);
  }
  var els = document.querySelectorAll("[data-go]");
  if (reduce || !("IntersectionObserver" in window)) {
    [].forEach.call(els, function (el) { el.classList.add("go"); countUp(el); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var el = e.target, ms = loopFor(el);
        if (e.isIntersecting) {
          if (!el._seen) { el._seen = true; play(el); }
          if (ms && !el._t) el._t = setInterval(function () { play(el); }, ms);
        } else if (el._t) { clearInterval(el._t); el._t = null; }
      });
    }, { threshold: .35 });
    [].forEach.call(els, function (el) { io.observe(el); });
  }

  // firm price calculator: clients x TT$79, plus TT$59 for each client that wants Read receipts
  [].forEach.call(document.querySelectorAll("[data-calc]"), function (f) {
    var n = f.elements.n, r = f.elements.r, dots = f.querySelector(".calc__dots");
    var out = function (k) { return f.querySelector('[data-o="' + k + '"]'); };
    var nOut = f.querySelector("#calc-n-out"), rOut = f.querySelector("#calc-r-out");
    function money(v) { return "TT$" + v.toLocaleString("en-US"); }
    function fill(inp) { var p = (inp.value - inp.min) / ((inp.max - inp.min) || 1) * 100; inp.style.setProperty("--p", p + "%"); }
    var shown = 0;
    function update() {
      var nv = Math.max(1, Math.min(60, Math.round(+n.value)));
      r.max = nv;
      var rv = Math.max(0, Math.min(nv, Math.round(+r.value)));
      n.value = nv; r.value = rv;
      var base = nv * 79, rr = rv * 59, total = base + rr;
      nOut.textContent = nv; rOut.textContent = rv;
      out("n").textContent = nv; out("r").textContent = rv;
      out("base").textContent = money(base); out("rr").textContent = money(rr); out("total").textContent = money(total);
      n.setAttribute("aria-valuetext", nv + " clients"); r.setAttribute("aria-valuetext", rv + " clients with Read receipts");
      fill(n); fill(r);
      // one square per client, a gold dot for each client with Read receipts
      while (shown < nv) { dots.appendChild(document.createElement("i")); shown++; }
      while (shown > nv) { dots.removeChild(dots.lastChild); shown--; }
      [].forEach.call(dots.children, function (d, i) { d.classList.toggle("rr", i < rv); });
    }
    n.addEventListener("input", update); r.addEventListener("input", update);
    [].forEach.call(f.querySelectorAll("[data-step]"), function (b) {
      b.addEventListener("click", function () {
        var p = b.dataset.step.split(":"), inp = p[0] === "n" ? n : r;
        inp.value = +inp.value + +p[1]; update();
      });
    });
    update();
  });
})();
