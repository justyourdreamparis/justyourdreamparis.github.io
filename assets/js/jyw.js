(function () {
  "use strict";
  var MAIL = "justyourdreamparis@gmail.com";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var loop = document.getElementById("heroLoop");
  if (loop && reduce) { loop.removeAttribute("autoplay"); loop.pause(); }

  var top = document.querySelector(".top");
  var onScroll = function () { top.classList.toggle("scrolled", window.scrollY > 10); };
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  var burger = document.getElementById("burger"), nav = document.getElementById("nav");
  burger.addEventListener("click", function () {
    var open = burger.getAttribute("aria-expanded") !== "true";
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    nav.classList.toggle("open", open);
  });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) { burger.setAttribute("aria-expanded", "false"); nav.classList.remove("open"); } });

  /* Formules : choisir directement depuis la carte, synchronisé avec le formulaire */
  var offers = document.querySelector(".offers"), cards = document.querySelectorAll(".offer[data-formule]");
  var radios = document.querySelectorAll('input[name="formule"]'), choice = document.querySelector(".choice");
  function mark(name, animate) {
    var found = false;
    Array.prototype.forEach.call(cards, function (c) {
      var on = c.getAttribute("data-formule") === name; c.classList.toggle("is-chosen", on);
      var btn = c.querySelector(".o-choose"); if (btn) btn.setAttribute("aria-pressed", on ? "true" : "false");
      if (on) { found = true; if (animate && !reduce) { c.classList.remove("pop"); void c.offsetWidth; c.classList.add("pop"); } }
    });
    offers.classList.toggle("has-choice", found);
  }
  function choose(name) {
    Array.prototype.forEach.call(radios, function (r) { r.checked = r.value === name; });
    mark(name, true);
    setTimeout(function () {
      document.getElementById("date").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      if (!reduce) { choice.classList.remove("flash"); void choice.offsetWidth; choice.classList.add("flash"); }
      setTimeout(function () { document.getElementById("w-noms").focus({ preventScroll: true }); }, reduce ? 0 : 700);
    }, reduce ? 0 : 380);
  }
  Array.prototype.forEach.call(cards, function (c) {
    c.addEventListener("click", function (e) { e.preventDefault(); choose(c.getAttribute("data-formule")); });
  });
  Array.prototype.forEach.call(radios, function (r) { r.addEventListener("change", function () { mark(r.value, false); }); });
  if (offers) offers.classList.remove("has-choice");

  /* Copier l'email */
  var copy = document.getElementById("copy"), addr = document.getElementById("addr");
  copy.addEventListener("click", function () {
    var done = function () { copy.textContent = "Copié"; setTimeout(function () { copy.textContent = "Copier"; }, 1800); };
    var fallback = function () { var r = document.createRange(); r.selectNodeContents(addr); var s = getSelection(); s.removeAllRanges(); s.addRange(r); copy.textContent = "Sélectionné"; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(MAIL).then(done, fallback); else fallback();
  });

  /* Formulaire : envoi via Formspree (data-endpoint) */
  var form = document.getElementById("form"), note = document.getElementById("note");
  form.addEventListener("submit", function (e) {
    e.preventDefault(); note.className = "form-note";
    if (!form.checkValidity()) { note.textContent = "Merci d'indiquer vos prénoms et un email valide."; note.classList.add("err"); return; }
    var url = form.dataset.endpoint;
    if (!url) { note.textContent = "Le formulaire n'est pas encore relié à notre boîte mail. Écrivez-nous à " + MAIL + "."; return; }
    note.textContent = "Envoi en cours…";
    fetch(url, { method: "POST", body: new URLSearchParams(new FormData(form)).toString(), headers: { Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded" } })
      .then(function (r) { if (!r.ok) throw 0; form.reset(); note.textContent = "Merci ! On revient vers vous très vite au sujet de votre date."; note.classList.add("ok"); })
      .catch(function () { note.textContent = "L'envoi n'a pas fonctionné. Écrivez-nous directement à " + MAIL + "."; note.classList.add("err"); });
  });
})();
