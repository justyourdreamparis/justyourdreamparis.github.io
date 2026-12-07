(function () {
  "use strict";
  var MAP = window.JYD_ASSET || {}, PREVIEW = !!window.JYD_PREVIEW;
  var asset = function (p) { return MAP[p] || p; };
  var poster = function (n) { return asset("assets/img/poster/" + n + ".jpg"); };
  var clip = function (n) { return "assets/video/" + n + ".mp4"; }; /* boucles légères : aussi dans l'aperçu */
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (id) { return document.getElementById(id); };
  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };

  /* En-tête : bordure au scroll + menu mobile */
  var top = document.querySelector(".top");
  var onScroll = function () { top.classList.toggle("scrolled", window.scrollY > 10); };
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  var burger = $("burger"), nav = $("nav");
  burger.addEventListener("click", function () {
    var open = burger.getAttribute("aria-expanded") !== "true";
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    nav.classList.toggle("open", open);
  });
  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) { burger.setAttribute("aria-expanded", "false"); nav.classList.remove("open"); }
  });

  /* Timecode */
  var tc = $("tc");
  if (tc) {
    var t0 = performance.now(), pad = function (n) { return String(n).padStart(2, "0"); };
    setInterval(function () {
      var f = Math.floor((performance.now() - t0) / (1000 / 24)), s = Math.floor(f / 24);
      tc.textContent = pad(Math.floor(s / 3600)) + ":" + pad(Math.floor(s / 60) % 60) + ":" + pad(s % 60) + ":" + pad(f % 24);
    }, 1000 / 24);
  }

  /* Hero de l'accueil : triptyque qui change de projet */
  var A = $("heroA"), B = $("heroB");
  if (A && B) {
    var slides = [
      { a: "boucle-a", b: "boucle-b", n: "N°03", t: "La Boucle de l'Étoile", s: "Documentaire · Désert", alt: ["Extrait : coureur dans le désert", "Extrait : coucher de soleil dans le désert"] },
      { a: "werenoi-a", b: "werenoi-b", n: "N°07", t: "Werenoi", s: "Concert · Accor Arena", alt: ["Extrait : Werenoi sur scène", "Extrait : le public de l'Accor Arena"] },
      { a: "porsche-a", b: "porsche-b", n: "N°05", t: "Porsche GT4", s: "Film auto · Drone", alt: ["Extrait : la Porsche sur un pont, vue du drone", "Extrait : la Porsche sur une route de forêt"] },
      { a: "annabelle-a", b: "annabelle-b", n: "N°06", t: "Annabelle Walt", s: "Clip · When the Sun Goes Down", alt: ["Extrait : Annabelle Walt à moto devant le soleil", "Extrait : silhouette à moto dans la lumière rose"] },
      { a: "douze-a", b: "douze-b", n: "N°04", t: "Douze Paris", s: "Day in the life · Joaillerie", alt: ["Extrait : la créatrice à la loupe", "Extrait : la créatrice à l'atelier"] }
    ];
    var wipe = $("wipe"), fN = $("fN"), fT = $("fT"), fS = $("fS"), dots = $("dots"), cur = 0, timer = null;
    var live = function () { [A, B].forEach(function (el) { el.parentNode.classList.remove("live"); void el.offsetWidth; el.parentNode.classList.add("live"); }); };
    var apply = function (i) {
      var s = slides[i];
      [[A, s.a, s.alt[0]], [B, s.b, s.alt[1]]].forEach(function (x) {
        var v = x[0]; v.poster = poster(x[1]); v.setAttribute("aria-label", x[2]);
        var c = clip(x[1]); if (c) { v.src = c; var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } else { v.removeAttribute("src"); v.load(); }
      });
      fN.textContent = s.n; fT.textContent = s.t; fS.textContent = s.s;
      each(dots.children, function (d, k) { d.setAttribute("aria-selected", k === i ? "true" : "false"); });
      live();
    };
    var go = function (i, user) {
      if (i === cur) return; cur = i;
      if (reduce) apply(i);
      else { wipe.classList.remove("run"); void wipe.offsetWidth; wipe.classList.add("run"); setTimeout(function () { apply(i); }, 420); }
      if (user) restart();
    };
    var restart = function () { clearInterval(timer); if (!reduce) timer = setInterval(function () { go((cur + 1) % slides.length); }, 5200); };
    slides.forEach(function (s, i) {
      var im = new Image(); im.src = poster(s.a); var im2 = new Image(); im2.src = poster(s.b);
      var b = document.createElement("button"); b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("aria-label", s.t);
      b.setAttribute("aria-selected", i === 0 ? "true" : "false"); b.addEventListener("click", function () { go(i, true); }); dots.appendChild(b);
    });
    live(); restart();
    if (reduce) [A, B].forEach(function (v) { v.removeAttribute("autoplay"); v.pause(); });
  }
  /* Boucle vidéo des pages services */
  each(document.querySelectorAll(".sv-loop"), function (v) { if (reduce) { v.removeAttribute("autoplay"); v.pause(); } });

  /* Équipe : rangée de vignettes qui défile */
  each(document.querySelectorAll(".t-row"), function (row) {
    var sc = row.querySelector(".t-scroll"), prev = row.querySelector(".t-prev"), next = row.querySelector(".t-next");
    var step = function () { var c = sc.querySelector(".t-card"); return c ? c.getBoundingClientRect().width + 12 : 260; };
    var update = function () {
      var max = sc.scrollWidth - sc.clientWidth - 2;
      prev.disabled = sc.scrollLeft <= 2; next.disabled = sc.scrollLeft >= max;
      sc.classList.toggle("at-end", sc.scrollLeft >= max);
      row.querySelector(".t-nav").hidden = max <= 0;
    };
    prev.addEventListener("click", function () { sc.scrollBy({ left: -step(), behavior: reduce ? "auto" : "smooth" }); });
    next.addEventListener("click", function () { sc.scrollBy({ left: step(), behavior: reduce ? "auto" : "smooth" }); });
    sc.addEventListener("scroll", update, { passive: true }); window.addEventListener("resize", update); update();
  });

  /* Filtres des travaux */
  var chips = document.querySelectorAll(".chip"), works = document.querySelectorAll(".work"), empty = $("empty");
  each(chips, function (c) {
    c.addEventListener("click", function () {
      each(chips, function (x) { x.classList.toggle("is-on", x === c); x.setAttribute("aria-pressed", x === c ? "true" : "false"); });
      var f = c.dataset.f, shown = 0;
      each(works, function (w) { var ok = f === "all" || (w.dataset.cat || "").split(" ").indexOf(f) > -1; w.classList.toggle("hide", !ok); if (ok) shown++; });
      if (empty) empty.hidden = shown > 0;
    });
  });
  /* Cartes projet : la boucle vidéo démarre au survol (souris uniquement) */
  var canHover = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (canHover && !reduce) {
    each(works, function (w) {
      var v = w.querySelector(".w-loop"); if (!v) return;
      w.addEventListener("mouseenter", function () {
        if (!v.src) v.src = v.getAttribute("data-src");
        var pr = v.play(); if (pr && pr.then) pr.then(function () { w.classList.add("playing"); }).catch(function () {});
      });
      w.addEventListener("mouseleave", function () { w.classList.remove("playing"); v.pause(); });
    });
  }

  /* Formulaire de contact (accueil) */
  var form = $("form"), note = $("formNote");
  if (form) {
    /* type de projet présélectionné depuis une page service : index.html?type=...#contact */
    var type = new URLSearchParams(location.search).get("type"), sel = $("f-type");
    if (type && sel) each(sel.options, function (o) { if (o.value === type) sel.value = type; });
    form.addEventListener("submit", function (e) {
      e.preventDefault(); note.className = "form-note";
      if (!form.checkValidity()) { note.textContent = "Merci de remplir votre nom, un email valide et quelques mots sur le projet."; note.classList.add("err"); return; }
      var url = form.dataset.endpoint;
      if (!url) { note.textContent = "Le formulaire n'est pas encore relié à une boîte mail. En attendant, appelez-nous au 06 72 76 91 93 ou écrivez à justyourdreamparis@gmail.com."; return; }
      note.textContent = "Envoi en cours…";
      fetch(url, { method: "POST", body: new URLSearchParams(new FormData(form)).toString(), headers: { Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded" } })
        .then(function (r) { if (!r.ok) throw 0; form.reset(); note.textContent = "Merci, votre demande est bien envoyée. On revient vers vous très vite."; note.classList.add("ok"); })
        .catch(function () { note.textContent = "L'envoi n'a pas fonctionné. Appelez-nous au 06 72 76 91 93 ou écrivez à justyourdreamparis@gmail.com."; note.classList.add("err"); });
    });
  }
})();
