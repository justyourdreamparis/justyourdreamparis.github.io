/* Transition entre Just Your Dream et Just Your Wedding.
   Départ : trois bandes balaient l'écran, puis un rideau à la couleur de la page d'arrivée avec son logo.
   Arrivée : le rideau s'ouvre vers la droite. */
(function () {
  "use strict";
  var page = document.body.getAttribute("data-page"); // "jyd" ou "jyw"
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var EASE = "cubic-bezier(.7,0,.3,1)";
  var css =
    ".pt{position:fixed;inset:0;z-index:9999;pointer-events:none;overflow:hidden}" +
    ".pt .s{position:absolute;left:-20%;width:140%;height:34%;transform:translateX(-115%) skewX(-18deg)}" +
    ".pt .s1{top:0}.pt .s2{top:33%}.pt .s3{top:66%}" +
    ".pt-jyw .s1{background:#F0A33A}.pt-jyw .s2{background:#E2672A}.pt-jyw .s3{background:#C23A2B}" +
    ".pt-jyd .s1{background:#CDB083}.pt-jyd .s2{background:#D9A9A0}.pt-jyd .s3{background:#9AA58C}" +
    ".pt .panel{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:20px;clip-path:inset(0 100% 0 0)}" +
    ".pt-jyw .panel{background:#F4EEE3;color:#2A201B}.pt-jyd .panel{background:#0E1219;color:#EEE6D3}" +
    ".pt .lg{width:min(440px,72vw);height:auto;aspect-ratio:880/99;opacity:0;transform:translateX(-40px)}" +
    ".pt-jyd .lg{aspect-ratio:815/99}" +
    ".pt .sub{opacity:0;transform:translateY(8px)}" +
    ".pt-jyw .sub{font-family:'JYD Fraunces','Fraunces',Georgia,serif;font-style:italic;font-size:26px;color:#8E7349;font-variation-settings:'WONK' 0,'SOFT' 50}" +
    ".pt-jyd .sub{font-family:'JYD Mono','DM Mono',monospace;font-size:12px;letter-spacing:.24em;color:#F0A33A}" +
    ".pt-jyd .bars{display:grid;gap:5px;width:150px;opacity:0}.pt-jyd .bars i{height:7px;transform:skewX(-30deg)}" +
    ".pt-jyd .bars i:nth-child(1){background:#F0A33A}.pt-jyd .bars i:nth-child(2){background:#E2672A}.pt-jyd .bars i:nth-child(3){background:#C23A2B}" +
    ".pt.out .s{transform:translateX(0) skewX(-18deg);transition:transform .5s " + EASE + "}" +
    ".pt.out .s2{transition-delay:.06s}.pt.out .s3{transition-delay:.12s}" +
    ".pt.out .panel{clip-path:inset(0 0 0 0);transition:clip-path .5s " + EASE + " .36s}" +
    ".pt.out .lg,.pt.out .sub,.pt.out .bars{opacity:1;transform:none;transition:opacity .35s .68s,transform .6s cubic-bezier(.2,.7,.2,1) .68s}" +
    ".pt.hold .panel{clip-path:inset(0 0 0 0)}.pt.hold .lg,.pt.hold .sub,.pt.hold .bars{opacity:1;transform:none}" +
    ".pt.hold.in .panel{clip-path:inset(0 0 0 100%);transition:clip-path .75s " + EASE + " .1s}" +
    ".pt.hold.in .lg,.pt.hold.in .sub,.pt.hold.in .bars{opacity:0;transform:translateX(50px);transition:opacity .3s,transform .5s " + EASE + "}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  function build(dest) {
    var o = document.createElement("div");
    o.className = "pt pt-" + dest; o.setAttribute("aria-hidden", "true");
    o.innerHTML = '<i class="s s1"></i><i class="s s2"></i><i class="s s3"></i><div class="panel">' +
      '<svg class="lg"><use href="#logo-' + dest + '"/></svg>' +
      (dest === "jyd" ? '<div class="bars"><i></i><i></i><i></i></div><span class="sub">JUST YOUR DREAM · STUDIO DE PRODUCTION</span>'
                      : '<span class="sub">just your wedding</span>') + "</div>";
    document.body.appendChild(o); return o;
  }

  /* Départ */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === "_blank") return;
    var url; try { url = new URL(a.getAttribute("href"), location.href); } catch (_) { return; }
    if (url.origin !== location.origin || url.pathname === location.pathname) return;
    if (!/(\.html|\/)$/.test(url.pathname)) return; /* vidéos, images : pas une page */
    var dest = /mariages\.html$/.test(url.pathname) ? "jyw" : "jyd";
    if (dest === page) return;
    e.preventDefault();
    try { sessionStorage.setItem("jyd-pt", JSON.stringify({ d: dest, t: Date.now() })); } catch (_) {}
    if (reduce) { location.href = url.href; return; }
    var o = build(dest);
    void o.offsetWidth; o.classList.add("out");
    setTimeout(function () { location.href = url.href; }, 1150);
  });

  /* Arrivée */
  var flag = null;
  try { flag = JSON.parse(sessionStorage.getItem("jyd-pt")); sessionStorage.removeItem("jyd-pt"); } catch (_) {}
  var root = document.documentElement;
  if (flag && flag.d === page && Date.now() - flag.t < 8000 && !reduce) {
    var o = build(page); o.classList.add("hold");
    root.classList.remove("pt-in", "pt-in-jyd", "pt-in-jyw");
    setTimeout(function () { o.classList.add("in"); }, 300);
    setTimeout(function () { o.remove(); }, 1400);
  } else {
    root.classList.remove("pt-in", "pt-in-jyd", "pt-in-jyw");
  }

  /* Retour arrière (cache du navigateur) : on enlève un rideau resté affiché */
  window.addEventListener("pageshow", function (e) {
    if (e.persisted) Array.prototype.forEach.call(document.querySelectorAll(".pt"), function (n) { n.remove(); });
  });
})();
