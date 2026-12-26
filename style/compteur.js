/* Compteur de visites (GoatCounter, sans cookie) : pages vues, documents ouverts, onglets et liens extérieurs.
   Pour ne pas compter ses propres visites : ouvrir https://mathsfxb.fr/#toggle-goatcounter dans son navigateur. */
(function () {
  "use strict";
  var s = document.createElement("script");
  s.async = true;
  s.src = "https://gc.zgo.at/count.js";
  s.setAttribute("data-goatcounter", "https://mathsfxb.goatcounter.com/count");
  document.head.appendChild(s);

  function net(t) { return (t || "").replace(/\s+/g, " ").trim(); }

  // « Terminale, chap. 8 Fonction logarithme népérien : Exercices »
  function titre(a, chemin) {
    var niveau = /^\/terminale/.test(location.pathname) ? "Terminale" : /^\/troisieme/.test(location.pathname) ? "Troisième" : "";
    var bloc = a.closest("li:has(> .n), .encart, details.rub, section"), h = bloc && bloc.querySelector("h3, h2");
    var n = bloc && bloc.querySelector(":scope > .n");
    var ou = (n ? "chap. " + net(n.textContent) + " " : "") + net(h && h.textContent);
    if (ou.indexOf(niveau) === 0) niveau = "";
    var quoi = net(a.getAttribute("aria-label") || a.textContent) || chemin;
    return [niveau, ou].filter(Boolean).join(", ") + " : " + quoi;
  }

  function clic(e) {
    if (e.type === "auxclick" && e.button !== 1) return;
    var a = e.target.closest && e.target.closest("a[href]"), g = window.goatcounter;
    if (!a || !g || !g.count) return;
    var u = new URL(a.href, location.href), nom;
    if (a.closest(".rubriques")) nom = "onglet" + location.pathname + u.hash.slice(1);
    else if (!/^https?:$/.test(u.protocol)) return;
    else if (u.host !== location.host) nom = "lien/" + u.host + u.pathname + u.search;
    else if (/\.(pdf|zip|py|tex|png|jpe?g|webp)$/i.test(u.pathname)) nom = "document" + decodeURIComponent(u.pathname);
    else return;  // une autre page du site : elle se compte elle-même
    g.count({ path: nom, title: (a.closest(".rubriques") ? "Onglet " + net(a.textContent) : titre(a, u.pathname)).slice(0, 200), event: true });
  }
  document.addEventListener("click", clic, true);
  document.addEventListener("auxclick", clic, true);
})();
