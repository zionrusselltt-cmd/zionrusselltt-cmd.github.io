/* VIKI Systems: motion for the About, Contact, Trust, Privacy and Terms graphics. */
(function () {
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // graphics play when they come on screen
  var figs = document.querySelectorAll("[data-anim]");
  function start(el) {
    el.classList.add("go");
    if (el.hasAttribute("data-tries")) tries(el);
  }
  if (reduce || !("IntersectionObserver" in window)) {
    [].forEach.call(figs, start);
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { start(e.target); io.unobserve(e.target); } });
    }, { threshold: .3 });
    [].forEach.call(figs, function (el) { io.observe(el); });
  }

  // sign-in graphic: wrong passwords count up to ten, then sign-in locks
  function tries(el) {
    var n = el.querySelector("[data-n]"), bar = el.querySelector(".tbar i"), box = el.querySelector(".lockfig");
    if (!n || !box) return;
    if (reduce) { n.textContent = "10"; bar.style.setProperty("--t", 1); box.classList.add("is-locked"); return; }
    var k = 0;
    (function step() {
      k++; n.textContent = String(k); bar.style.setProperty("--t", k / 10);
      if (k < 10) setTimeout(step, 260); else setTimeout(function () { box.classList.add("is-locked"); }, 350);
    })();
  }

  // privacy and terms: highlight where you are in the "On this page" list
  var toc = document.querySelector(".toc");
  if (toc && "IntersectionObserver" in window) {
    var links = {}; [].forEach.call(toc.querySelectorAll("a"), function (a) { links[a.getAttribute("href").slice(1)] = a; });
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        [].forEach.call(toc.querySelectorAll("a.on"), function (a) { a.classList.remove("on"); });
        if (links[e.target.id]) links[e.target.id].classList.add("on");
      });
    }, { rootMargin: "-20% 0px -70% 0px" });
    [].forEach.call(document.querySelectorAll(".legal .prose h2[id]"), function (h) { spy.observe(h); });
  }
})();
