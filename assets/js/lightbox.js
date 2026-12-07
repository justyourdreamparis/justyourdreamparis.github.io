/* Visionneuse partagée : films (data-video) et galeries photo (data-gallery). */
(function () {
  "use strict";
  var MAP = window.JYD_ASSET || {}, PREVIEW = !!window.JYD_PREVIEW;
  var asset = function (p) { return (p && MAP[p]) || p; };
  var lb = document.createElement("div");
  lb.className = "lb"; lb.hidden = true; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", "Visionneuse");
  lb.innerHTML = '<button class="lb-close" type="button" aria-label="Fermer">×</button>' +
    '<button class="lb-nav lb-prev" type="button" aria-label="Photo précédente">‹</button>' +
    '<div class="lb-stage"></div>' +
    '<button class="lb-nav lb-next" type="button" aria-label="Photo suivante">›</button>' +
    '<p class="lb-cap"></p>';
  document.body.appendChild(lb);
  var stage = lb.querySelector(".lb-stage"), cap = lb.querySelector(".lb-cap"), prev = lb.querySelector(".lb-prev"), next = lb.querySelector(".lb-next");
  var items = [], idx = 0, lastFocus = null;

  function clear() { var v = stage.querySelector("video"); if (v) { v.pause(); v.removeAttribute("src"); v.load(); } stage.innerHTML = ""; }
  function open() { lastFocus = document.activeElement; lb.hidden = false; document.documentElement.classList.add("lb-on"); lb.querySelector(".lb-close").focus(); }
  function close() { clear(); lb.hidden = true; document.documentElement.classList.remove("lb-on"); if (lastFocus) lastFocus.focus(); }

  function showFilm(t) {
    items = []; prev.hidden = next.hidden = true; clear();
    var vert = t.hasAttribute("data-vertical");
    stage.className = "lb-stage" + (vert ? " is-vert" : "");
    if (PREVIEW) {
      stage.innerHTML = '<div class="lb-prev-note"><img src="' + asset(t.getAttribute("data-poster")) + '" alt=""><span>La vidéo se lit sur le site en ligne (aperçu sans vidéo).</span></div>';
    } else {
      var v = document.createElement("video");
      v.controls = true; v.autoplay = true; v.playsInline = true; v.preload = "auto";
      v.poster = asset(t.getAttribute("data-poster")); v.src = t.getAttribute("data-video");
      stage.appendChild(v);
    }
    cap.textContent = t.getAttribute("data-title") || "";
    open();
  }
  function showImg(i) {
    idx = (i + items.length) % items.length; var it = items[idx];
    stage.className = "lb-stage is-img"; stage.innerHTML = '<img src="' + asset(it.src) + '" alt="' + (it.alt || "") + '">';
    cap.textContent = (it.alt ? it.alt + " · " : "") + (idx + 1) + " / " + items.length;
  }
  function showGallery(group, start) {
    items = Array.prototype.map.call(document.querySelectorAll('[data-gallery="' + group + '"]'), function (el) {
      return { src: el.getAttribute("data-full"), alt: el.getAttribute("data-alt") || "" };
    });
    if (!items.length) return;
    prev.hidden = next.hidden = items.length < 2; clear(); showImg(start); open();
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-video],[data-gallery-open],[data-gallery]");
    if (!t || lb.contains(t)) return;
    e.preventDefault();
    if (t.hasAttribute("data-video")) return showFilm(t);
    var g = t.getAttribute("data-gallery-open") || t.getAttribute("data-gallery");
    var list = document.querySelectorAll('[data-gallery="' + g + '"]');
    var start = Math.max(0, Array.prototype.indexOf.call(list, t));
    showGallery(g, start);
  });
  lb.querySelector(".lb-close").addEventListener("click", close);
  prev.addEventListener("click", function () { showImg(idx - 1); });
  next.addEventListener("click", function () { showImg(idx + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") close();
    if (items.length > 1 && e.key === "ArrowLeft") showImg(idx - 1);
    if (items.length > 1 && e.key === "ArrowRight") showImg(idx + 1);
    if (e.key === "Tab") { /* garde le focus dans la visionneuse */
      var f = Array.prototype.filter.call(lb.querySelectorAll("button,video"), function (n) { return !n.hidden; });
      if (!f.length) return; var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });
  /* balayage sur mobile */
  var x0 = null;
  stage.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener("touchend", function (e) { if (x0 === null || items.length < 2) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) showImg(idx + (dx < 0 ? 1 : -1)); x0 = null; });
})();
