/* VIKI Systems website motion (shared by every page) */
(function () {
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function fmt(v, d) { return v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function countUp(root) {
    [].forEach.call(root.querySelectorAll("[data-count]"), function (el) {
      var to = +el.dataset.count, d = +(el.dataset.dec || 0);
      if (reduce) { el.textContent = fmt(to, d); return; }
      var t0 = performance.now();
      (function tick(t) { var p = Math.min(1, (t - t0) / 1500), k = 1 - Math.pow(1 - p, 3); el.textContent = fmt(to * k, d); if (p < 1) requestAnimationFrame(tick); })(t0);
    });
  }
  // tabs: auto-advance every 6.5 s until the visitor clicks one
  [].forEach.call(document.querySelectorAll("[data-tabs]"), function (tb) {
    var tabs = [].slice.call(tb.querySelectorAll(".tab")), panes = [].slice.call(tb.querySelectorAll(".pane")), i = 0, timer = null, started = false;
    function go(n) {
      i = n;
      tabs.forEach(function (b, k) { b.classList.toggle("on", k === n); b.setAttribute("aria-selected", k === n ? "true" : "false"); });
      panes.forEach(function (p, k) {
        if (k === n) { p.classList.remove("on"); void p.offsetWidth; p.classList.add("on"); countUp(p); } else p.classList.remove("on");
      });
      clearTimeout(timer);
      if (!reduce && !tb.hasAttribute("data-stop")) timer = setTimeout(function () { go((i + 1) % tabs.length); }, 6500);
    }
    tabs.forEach(function (b, k) { b.addEventListener("click", function () { tb.setAttribute("data-stop", ""); go(k); }); });
    tabs[0].classList.add("on"); panes[0].classList.add("on");
    new IntersectionObserver(function (es) { if (es[0].isIntersecting && !started) { started = true; go(0); } }, { threshold: .35 }).observe(tb);
  });
  // moving customer names: repeat the list until it is wider than the strip, then copy it once for a seamless loop
  (function () {
    var m = document.getElementById("marquee"); if (!m) return;
    var track = m.querySelector(".marquee__track"), group = m.querySelector(".marquee__group"), names = group.innerHTML;
    function build() {
      group.innerHTML = names; [].slice.call(track.children, 1).forEach(function (c) { c.remove(); });
      var guard = 0; while (group.scrollWidth < m.clientWidth && guard++ < 20) group.insertAdjacentHTML("beforeend", names);
      var copy = group.cloneNode(true); copy.setAttribute("aria-hidden", "true"); track.appendChild(copy);
      track.style.setProperty("--dur", Math.max(22, group.scrollWidth / 55) + "s");
    }
    build(); var t; addEventListener("resize", function () { clearTimeout(t); t = setTimeout(build, 200); });
  })();
  // entrances
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; e.target.classList.add("in"); io.unobserve(e.target); }); }, { threshold: .15 });
  [].forEach.call(document.querySelectorAll(".rise"), function (el) { io.observe(el); });
  // small cards replay their change while on screen
  var io2 = new IntersectionObserver(function (es) { es.forEach(function (e) { var u = e.target;
    if (e.isIntersecting && !u.classList.contains("live")) u.classList.add("live");
    else if (!e.isIntersecting) u.classList.remove("live"); }); }, { threshold: .5 });
  [].forEach.call(document.querySelectorAll(".ui.live"), function (el) { el.classList.remove("live"); io2.observe(el); });
})();

/* Silky ribbon drawn from many fine lines, in VIKI's island colours. */
(function () {
  var cv = document.getElementById("ribbon"); if (!cv) return;
  var Q = .5, ctx = cv.getContext("2d", { alpha: true }), reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, W, H;
  var TOP = [[0,"#CFE6FF"],[.16,"#8EC5FF"],[.32,"#2F6BEA"],[.48,"#1FA3B8"],[.62,"#3FD0C9"],[.8,"#FFC14D"],[1,"#FF9A6B"]];
  var BOT = [[0,"#5B8DEF"],[.25,"#1FA3B8"],[.45,"#0F7B6C"],[.62,"#3FD0C9"],[.82,"#FF7A59"],[1,"#FFC14D"]];
  function hex(h) { return [parseInt(h.substr(1,2),16), parseInt(h.substr(3,2),16), parseInt(h.substr(5,2),16)]; }
  TOP.forEach(function (a) { a[1] = hex(a[1]); }); BOT.forEach(function (a) { a[1] = hex(a[1]); });
  function mix(st, t) { for (var i = 1; i < st.length; i++) if (t <= st[i][0]) { var a = st[i-1], b = st[i], k = (t - a[0]) / (b[0] - a[0]);
      return "rgb(" + [0,1,2].map(function (j) { return Math.round(a[1][j] + (b[1][j] - a[1][j]) * k); }).join(",") + ")"; } return "rgb(" + st[st.length-1][1].join(",") + ")"; }
  var G = [], N;
  function size() { var d = Q; W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    N = W < 760 ? 56 : 84; G = [];
    for (var i = 0; i < N; i++) { var t = i / (N - 1), g = ctx.createLinearGradient(0, -30, 0, H + 30);
      g.addColorStop(0, mix(TOP, t)); g.addColorStop(.5, mix(TOP, t)); g.addColorStop(1, mix(BOT, t)); G.push(g); } }
  function curve(t, s) {
    var sway = Math.sin(s * .9) * .022, fold = Math.sin(s * .6 + t * 1.3) * .055, wv = Math.sin(s * 1.25 + t * 2.1) * .032, L = W < 760 ? .5 : .38;
    return [W * (L + .46 * t + sway), -30,
            W * (L - .1 + .8 * t + wv + sway * .5), H * (.3 + fold * .6),
            W * (1.05 - .1 * t - wv * .6), H * (.5 + .14 * t - fold * .5),
            W * (.98 + .06 * t + sway * .3), H + 30];
  }
  function line(c) { ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.bezierCurveTo(c[2], c[3], c[4], c[5], c[6], c[7]); ctx.stroke(); }
  function draw(time) {
    var s = time * .00034, crease = .56 + Math.sin(s * .8) * .12;
    ctx.clearRect(0, 0, W, H); ctx.lineCap = "round"; ctx.globalAlpha = .55; ctx.lineWidth = W / N * 2.6;
    for (var i = 0; i < N; i++) { ctx.strokeStyle = G[i]; line(curve(i / (N - 1), s)); }
    ctx.strokeStyle = "#fff"; ctx.lineWidth = .8;
    for (var j = 0; j < N; j += 2) { var u = j / (N - 1), dd = u - crease;
      ctx.globalAlpha = .05 + .38 * Math.exp(-dd * dd / .006); line(curve(u + .002, s)); }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "destination-out"; ctx.fillStyle = fade; ctx.fillRect(0, H * .68, W, H * .32); ctx.globalCompositeOperation = "source-over";
  }
  var fade; function mkFade() { fade = ctx.createLinearGradient(0, H * .68, 0, H * .98); fade.addColorStop(0, "rgba(0,0,0,0)"); fade.addColorStop(1, "rgba(0,0,0,1)"); }
  var on = false, start = performance.now(), last = 0;
  var prev = 0; /* the ribbon moves slowly, so 30 redraws a second look the same and leave room for smooth scrolling */
  function loop(t) { if (!on) return; if (t - prev > 30) { prev = t; draw(t - start); last = t - start; } requestAnimationFrame(loop); }
  size(); mkFade(); draw(0);
  addEventListener("resize", function () { size(); mkFade(); draw(last); });
  if (!reduce) new IntersectionObserver(function (e) { var was = on; on = e[0].isIntersecting; if (on && !was) requestAnimationFrame(loop); }).observe(cv);
})();

/* Ribbon bands further down the page: the same silky ribbon, sweeping across. */
(function () {
  var bands = document.querySelectorAll(".rband canvas"); if (!bands.length) return;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, Q = .5;
  function hex(h) { return [parseInt(h.substr(1,2),16), parseInt(h.substr(3,2),16), parseInt(h.substr(5,2),16)]; }
  function st(a) { return a.map(function (x) { return [x[0], hex(x[1])]; }); }
  var PAL = {
    all: [st([[0,"#CFE6FF"],[.18,"#8EC5FF"],[.36,"#2F6BEA"],[.52,"#1FA3B8"],[.66,"#3FD0C9"],[.82,"#FFC14D"],[1,"#FF9A6B"]]), st([[0,"#5B8DEF"],[.3,"#1FA3B8"],[.5,"#0F7B6C"],[.66,"#3FD0C9"],[.84,"#FF7A59"],[1,"#FFC14D"]])],
    books: [st([[0,"#D6EAFF"],[.25,"#8EC5FF"],[.5,"#2F6BEA"],[.7,"#5B8DEF"],[.86,"#FFC14D"],[1,"#FFE0A3"]]), st([[0,"#2F6BEA"],[.45,"#8EC5FF"],[.75,"#FFC14D"],[1,"#FF9A6B"]])],
    stay: [st([[0,"#C9F3EA"],[.25,"#3FD0C9"],[.5,"#0F7B6C"],[.68,"#19A39A"],[.85,"#FF7A59"],[1,"#FFD3C4"]]), st([[0,"#0F7B6C"],[.45,"#3FD0C9"],[.75,"#FF7A59"],[1,"#FFC14D"]])]
  };
  function mix(s, t) { for (var i = 1; i < s.length; i++) if (t <= s[i][0]) { var a = s[i-1], b = s[i], k = (t - a[0]) / (b[0] - a[0]);
      return "rgb(" + [0,1,2].map(function (j) { return Math.round(a[1][j] + (b[1][j] - a[1][j]) * k); }).join(",") + ")"; } return "rgb(" + s[s.length-1][1].join(",") + ")"; }
  var bc = document.body.className, def = /pg-books/.test(bc) ? "books" : /pg-stay/.test(bc) ? "stay" : "all";
  [].forEach.call(bands, function (cv, n) {
    var box = cv.parentNode, ctx = cv.getContext("2d", { alpha: true }), W, H, on = false, last = 0;
    var pal = PAL[box.getAttribute("data-pal") || def] || PAL.all, flip = box.getAttribute("data-dir") === "l", ph = n * 1.7;
    var G = [], N;
    function size() { W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.max(1, W * Q); cv.height = Math.max(1, H * Q);
      if (flip) ctx.setTransform(-Q, 0, 0, Q, W * Q, 0); else ctx.setTransform(Q, 0, 0, Q, 0, 0);
      N = W < 760 ? 44 : 70; G = [];
      for (var i = 0; i < N; i++) { var t = i / (N - 1), g = ctx.createLinearGradient(0, 0, W, 0);
        g.addColorStop(0, mix(pal[0], t)); g.addColorStop(.55, mix(pal[0], 1 - t * .6)); g.addColorStop(1, mix(pal[1], t)); G.push(g); } }
    function curve(t, s) {
      var d = t - .5, m = H * .5, sp = H * .36;
      return [-40, m + d * sp * 1.1 + H * Math.sin(s * .7 + t * 1.4 + ph) * .05,
              W * .3, m + d * sp * 2.0 + H * Math.sin(s * .9 + ph) * .14,
              W * .68, m + d * sp * .45 + H * Math.sin(s * .8 + 1 + ph) * .14,
              W + 40, m + d * sp * 1.5 + H * Math.sin(s * .5 + 2 + t + ph) * .06];
    }
    function line(c) { ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.bezierCurveTo(c[2], c[3], c[4], c[5], c[6], c[7]); ctx.stroke(); }
    function draw(time) {
      var s = time * .00034, crease = .5 + Math.sin(s * .8 + ph) * .14;
      ctx.clearRect(-W, 0, W * 3, H); ctx.lineCap = "round"; ctx.globalAlpha = .55; ctx.lineWidth = H * .72 / N * 2.4;
      for (var i = 0; i < N; i++) { ctx.strokeStyle = G[i]; line(curve(i / (N - 1), s)); }
      ctx.strokeStyle = "#fff"; ctx.lineWidth = .8;
      for (var j = 0; j < N; j += 2) { var u = j / (N - 1), dd = u - crease;
        ctx.globalAlpha = .05 + .38 * Math.exp(-dd * dd / .006); line(curve(u + .002, s)); }
      ctx.globalAlpha = 1;
    }
    var prev = 0;
    function loop(t) { if (!on) return; if (t - prev > 30) { prev = t; last = t; draw(t); } requestAnimationFrame(loop); }
    size(); draw(ph * 1000);
    addEventListener("resize", function () { size(); draw(last || ph * 1000); });
    if (!reduce) new IntersectionObserver(function (e) { var was = on; on = e[0].isIntersecting; if (on && !was) requestAnimationFrame(loop); }).observe(cv);
  });
})();

/* Contact forms: open an email (or WhatsApp) with the message filled in, then show a real thank-you. */
(function () {
  var EMAIL = "info@vikisystems.live", WA = "18687877871";
  function val(f, n) { var el = f.elements[n]; return el ? String(el.value || "").trim() : ""; }
  function text(f) {
    var lines = [];
    if (val(f, "topic")) lines.push("About: " + val(f, "topic"));
    lines.push("Name: " + val(f, "name"));
    if (val(f, "business")) lines.push("Business: " + val(f, "business"));
    if (val(f, "product")) lines.push("Interested in: " + val(f, "product"));
    if (val(f, "phone")) lines.push("Phone: " + val(f, "phone"));
    lines.push("", val(f, "message"));
    return lines.join("\n");
  }
  [].forEach.call(document.querySelectorAll("[data-mailform]"), function (f) {
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!f.reportValidity()) return;
      var subj = (val(f, "topic") || "Website message") + ": " + (val(f, "name") || "a visitor");
      location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(text(f));
      f.classList.add("sent");
    });
    var wa = f.querySelector("[data-wa]");
    if (wa) wa.addEventListener("click", function () {
      if (!f.reportValidity()) return;
      window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(text(f)), "_blank", "noopener");
      f.classList.add("sent");
    });
    var again = f.querySelector("[data-again]");
    if (again) again.addEventListener("click", function () { f.reset(); f.classList.remove("sent"); });
  });
})();
/* Phone menu */
(function () {
  var nav = document.querySelector(".nav"), btn = nav && nav.querySelector(".menu-btn"); if (!btn) return;
  btn.addEventListener("click", function () { var o = nav.classList.toggle("open"); btn.setAttribute("aria-expanded", o ? "true" : "false"); });
  [].forEach.call(nav.querySelectorAll(".nav__links a"), function (a) { a.addEventListener("click", function () { nav.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); }); });
})();

/* Drawn screens outside the tabs play when they come on screen */
(function () {
  var els = document.querySelectorAll(".pane--still"); if (!els.length) return;
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); } }); }, { threshold: .3 });
  [].forEach.call(els, function (el) { io.observe(el); });
})();
