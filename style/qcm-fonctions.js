/* QCM fonctions de Troisième : figures et dessins. S'ajoute à qcm.js, qui affiche les questions comme dans les autres QCM.
   Chaque page contient ses parties (PARTIES) et ses questions (QUESTIONS), puis appelle QCMF(chapitre). */
const QCMF = (() => {
"use strict";
const T = String.raw;
const nb = n => String(n).replace("-", "\u2212");
const tex = s => s;   /* les formules sont écrites par MathJax, dans qcm.js */

/* ---------- Dessin ---------- */
// Courbe lisse passant exactement par les points, sans les dépasser
function chemin(pts, X, Y) {
  const n = pts.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d[i] = (pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0]);
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
  let s = `M${X(pts[0][0])} ${Y(pts[0][1])}`;
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], h = (x1 - x0) / 3;
    s += `C${X(x0 + h)} ${Y(y0 + m[i] * h)} ${X(x1 - h)} ${Y(y1 - m[i + 1] * h)} ${X(x1)} ${Y(y1)}`;
  }
  return s;
}
const COURBES = {
  courbe: { xmin: -5.6, xmax: 4.9, ymin: -3.8, ymax: 4.5, ux: 44, uy: 44, px: 1, py: 1, lx: [1], ly: [1], nom: ["f", 3.1, 2.6],
    pts: [[-5,0],[-4,2],[-3,3],[-2,2],[-1,0],[0,-2],[1,-3],[2,-2],[3,0],[4,2]],
    texte: T`On a représenté ci-dessous une fonction $f$ pour $x$ compris entre $-5$ et $4$.`,
    alt: "Courbe d'une fonction f sur un quadrillage, pour x compris entre −5 et 4. Elle passe par les points (−5 ; 0), (−4 ; 2), (−3 ; 3), (−2 ; 2), (−1 ; 0), (0 ; −2), (1 ; −3), (2 ; −2), (3 ; 0) et (4 ; 2)." },
  drone: { xmin: -2.2, xmax: 18.8, ymin: -5, ymax: 44, ux: 22, uy: 8, px: 2, py: 5, lx: [4,8,12,16], ly: [10,20,30,40], nom: ["h", 10.4, 27], quadrant: true,
    pts: [[0,10],[2,20],[4,30],[6,35],[8,30],[10,20],[12,10],[14,5],[16,0]], titres: ["Temps (en s)", "Hauteur (en m)"],
    texte: T`Un drone décolle d'un balcon. On note $h(t)$ sa hauteur (en m) au bout de $t$ secondes. <strong>Attention aux graduations !</strong>`,
    alt: "Courbe de la hauteur h d'un drone en fonction du temps. Elle passe par les points (0 ; 10), (2 ; 20), (4 ; 30), (6 ; 35), (8 ; 30), (10 ; 20), (12 ; 10), (14 ; 5) et (16 ; 0)." },
};
let nClip = 0;
function repere(c, dedans) {
  const bas = c.titres ? 26 : 0, haut = c.titres ? 4 : 0;
  const W = (c.xmax - c.xmin) * c.ux, H = (c.ymax - c.ymin) * c.uy + bas + haut;
  const X = x => +((x - c.xmin) * c.ux).toFixed(2), Y = y => +((c.ymax - y) * c.uy + haut).toFixed(2);
  const x0 = c.quadrant ? 0 : Math.ceil(c.xmin / c.px) * c.px, y0 = c.quadrant ? 0 : Math.ceil(c.ymin / c.py) * c.py;
  const gx0 = c.quadrant ? X(0) : 0, gy0 = c.quadrant ? Y(0) : H, gy1 = c.quadrant ? Y(40) : 0, gx1 = c.quadrant ? X(18) : W;
  let g = "";
  for (let x = x0; x <= c.xmax; x += c.px) if (X(x) <= gx1 + 1) g += `<line class="grille" x1="${X(x)}" x2="${X(x)}" y1="${gy1}" y2="${gy0}"/>`;
  for (let y = y0; y <= c.ymax; y += c.py) if (Y(y) >= gy1 - 1) g += `<line class="grille" y1="${Y(y)}" y2="${Y(y)}" x1="${gx0}" x2="${gx1}"/>`;
  const f = 6, ox = X(0), oy = Y(0), axg = c.quadrant ? ox : 0, axb = c.quadrant ? oy : H;
  g += `<path class="axe" d="M${axg} ${oy}H${W - 1}m${-f} ${-f / 1.6}l${f} ${f / 1.6}l${-f} ${f / 1.6}M${ox} ${axb}V1m${-f / 1.6} ${f}l${f / 1.6} ${-f}l${f / 1.6} ${f}"/>`;
  const t = c.t || 15;
  g += `<text x="${ox - 5}" y="${oy + t}" font-size="${t}" text-anchor="end">0</text>`;
  for (const x of c.lx) g += `<text x="${X(x)}" y="${oy + t + 1}" font-size="${t}" text-anchor="middle">${x}</text>`;
  for (const y of c.ly) g += `<text x="${ox - 6}" y="${Y(y) + t * .33}" font-size="${t}" text-anchor="end">${y}</text>`;
  if (c.titres) g += `<text x="${W - 2}" y="${H - 5}" font-size="15" text-anchor="end">${c.titres[0]}</text><text x="${ox + 9}" y="13" font-size="15">${c.titres[1]}</text>`;
  g += dedans ? dedans(X, Y, W, H) : "";
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${c.alt}">${g}</svg>`;
}
const pt = (x, y, cls = "pt", r = 4.5) => `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}"/>`;
const val = (x, y, s, a = "middle") => `<text class="val" x="${x}" y="${y}" font-size="19" text-anchor="${a}">${nb(s)}</text>`;
function traits(c, l, X, Y, W) {
  const ox = X(0), oy = Y(0); let g = "";
  const etiqX = x => { const k = c.pts.findIndex(p => p[0] === x), y = c.pts[k][1];
    if (y === 0) { const monte = c.pts[k + 1] && c.pts[k + 1][1] > 0; return val(X(x) + (monte ? 12 : -12), oy + 22, x); } return val(X(x) + (x === 0 ? 12 : 0), y > 0 || c.quadrant ? oy + 20 : oy - 9, x); };
  const etiqY = (y, x) => val(ox + (c.quadrant ? -5 : x > 0 ? -9 : 9), Y(y) + (y === 0 ? -9 : 6), y, x > 0 || c.quadrant ? "end" : "start");
  if ("image" in l) {
    const x = l.image, y = c.pts.find(p => p[0] === x)[1];
    g += `<path class="trait" d="M${X(x)} ${oy}V${Y(y)}H${ox}"/>` + pt(X(x), Y(y), "ptl", 6) + etiqX(x) + etiqY(y, x);
  } else {
    const y = l.antecedents, xs = c.pts.filter(p => p[1] === y).map(p => p[0]);
    if (!xs.length) g += `<path class="trait" d="M0 ${Y(y)}H${W}"/>`;
    else {
      const a = Math.min(0, ...xs), b = Math.max(0, ...xs);
      if (y !== 0) g += `<path class="trait" d="M${X(a)} ${Y(y)}H${X(b)}"/>`;
      for (const x of xs) g += (y !== 0 && x !== 0 ? `<path class="trait" d="M${X(x)} ${Y(y)}V${oy}"/>` : "") + pt(X(x), Y(y), "ptl", 6) + etiqX(x);
    }
    if (y !== 0) g += etiqY(y, xs.length && Math.min(...xs) >= 0 ? 1 : -1);
  }
  return `<g class="fondu">${g}</g>`;
}
function figure(nom, lecture) {
  if (nom === "tableau") {
    const xs = [-3,-2,-1,0,1,2,3], ys = [2,0,-1,3,2,-2,1], lu = x => lecture && lecture.colonnes.includes(x) ? ' class="lu"' : "";
    return `<p>Voici un tableau de valeurs d'une fonction ${tex("$f$")}.</p><table class="val"><tr><th scope="row">${tex("$x$")}</th>${xs.map(x => `<td${lu(x)}>${tex(`$${x}$`)}</td>`).join("")}</tr><tr><th scope="row">${tex("$f(x)$")}</th>${ys.map((y, i) => `<td${lu(xs[i])}>${tex(`$${y}$`)}</td>`).join("")}</tr></table>`;
  }
  const c = COURBES[nom];
  return `<p>${tex(c.texte)}</p>` + repere(c, (X, Y, W) => {
    const [n, nx, ny] = c.nom, a = c.pts[0], b = c.pts[c.pts.length - 1];
    return `<path class="trace" d="${chemin(c.pts, X, Y)}"/>` + pt(X(a[0]), Y(a[1])) + pt(X(b[0]), Y(b[1]))
      + `<text class="c" x="${X(nx)}" y="${Y(ny)}" font-size="23">C</text><text class="i" x="${X(nx) + 13}" y="${Y(ny) + 6}" font-size="16">${n}</text>`
      + (lecture ? traits(c, lecture, X, Y, W) : "");
  });
}
const MINIS = {
  "x2-1": { f: x => x * x - 1, alt: "Parabole ouverte vers le haut, de sommet (0 ; −1)", points: [[0, -1]] },
  "x2+1": { f: x => x * x + 1, alt: "Parabole ouverte vers le haut, de sommet (0 ; 1)" },
  "1-x2": { f: x => 1 - x * x, alt: "Parabole ouverte vers le bas, de sommet (0 ; 1)" },
  "(x-1)2": { f: x => (x - 1) ** 2, alt: "Parabole ouverte vers le haut, de sommet (1 ; 0)" },
  constante: { f: () => 2, alt: "Droite horizontale passant par (0 ; 2)" },
  v: { f: x => Math.abs(x) - 1, alt: "Courbe en forme de V, de pointe (0 ; −1)" },
  vague: { pts: [[-3,-1],[-2,0],[-1,1],[0,0],[1,-1],[2,0],[3,1]], alt: "Courbe qui monte, descend, puis remonte" },
  couchee: { g: y => y * y - 2, alt: "Parabole couchée, ouverte vers la droite", points: [[0, Math.SQRT2], [0, -Math.SQRT2]], vert: true }
};
function mini(nom, montrer) {
  const m = MINIS[nom], id = "k" + ++nClip;
  return repere({ xmin: -2.8, xmax: 2.8, ymin: -2.7, ymax: 2.7, ux: 40, uy: 40, px: 1, py: 1, lx: [1], ly: [1], t: 17, alt: m.alt }, (X, Y, W, H) => {
    let d = "";
    if (m.pts) d = chemin(m.pts, X, Y);
    else for (let i = 0; i <= 120; i++) { const u = -3 + i / 20; d += (i ? "L" : "M") + (m.f ? `${X(u)} ${Y(m.f(u))}` : `${X(m.g(u))} ${Y(u)}`); }
    return `<clipPath id="${id}"><rect width="${W}" height="${H}"/></clipPath><path class="trace" style="stroke-width:3.2" clip-path="url(#${id})" d="${d}"/>`
      + (montrer && m.points ? `<g class="fondu">${m.vert ? `<path class="trait" d="M${X(0)} 0V${H}"/>` : ""}${m.points.map(p => pt(X(p[0]), Y(p[1]), "ptl", 6.5)).join("")}</g>` : "");
  });
}


/* ---------- Procédés : un départ, une flèche, une arrivée ---------- */
const TETE = `<svg class="pc-tete" viewBox="0 0 40 44" aria-hidden="true"><path d="M2 43C2 20 38 20 38 43Z"/><circle cx="20" cy="13" r="10.5"/></svg>`;
const OBJETS = {
  personne: t => `<span class="pc-pers">${TETE}<span class="pc-bulle">${t}</span></span>`,
  date: t => `<span class="pc-date"><i></i><span>${t}</span></span>`,
  ticket: t => `<span class="pc-ticket"><i>TICKET</i><span>${t}</span></span>`
};
const VIDE = `<b class="pc-vide">?</b>`;
/* p : [lettre, phrase, [objet, texte] au départ, [objet, texte] à l'arrivée] ; l'arrivée est vide tant que l'élève n'a pas répondu */
const procede = (p, fini) => `<div class="pc"><p><b>Procédé ${p[0]} :</b> ${p[1]}</p><div class="pc-l">${OBJETS[p[2][0]](p[2][1])}<span class="pc-f">procédé ${p[0]}<svg viewBox="0 0 80 10" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><path d="M-200 5H78M71 1L78 5L71 9"/></svg></span>${OBJETS[p[3][0]](fini ? `<b class="pc-rep">${p[3][1]}</b>` : VIDE)}</div></div>`;
const lignes = (L, x1, x2, x, y, h) => L.map((l, k) => `<path class="tab" d="M${x} ${y + h * (k + 1)}H${x + x2}"/>` + l.map((t, j) => `<text x="${x + (j ? x1 + (x2 - x1) / 2 : 10)}" y="${y + h * k + h * .69}" ${j ? 'text-anchor="middle"' : ""} ${k ? "" : 'class="gras"'}>${t}</text>`).join("")).join("") + `<path class="tab" d="M${x} ${y}H${x + x2}V${y + h * L.length}H${x}ZM${x + x1} ${y}V${y + h * L.length}"/>`;
const DESSINS = {
  classe: `<svg class="dessin" viewBox="0 0 270 172" role="img" aria-label="Registre d'une classe. Inès : 12 mars 2012. Adam : 5 mai 2012. Léo : 12 mars 2012. Zoé : 28 juin 2012."><rect class="f1" x="8" y="6" width="254" height="160" rx="8"/><text class="titre" x="135" y="26" text-anchor="middle">UNE CLASSE DE 3ᵉ</text><rect class="f0" x="20" y="36" width="230" height="120"/>${lignes([["Prénom", "Date de naissance"], ["Inès", "12 mars 2012"], ["Adam", "5 mai 2012"], ["Léo", "12 mars 2012"], ["Zoé", "28 juin 2012"]], 80, 230, 20, 36, 24)}</svg>`,
  parking: `<svg class="dessin" viewBox="0 0 270 196" role="img" aria-label="Tarifs d'un parking. De 1 à 60 min : 2 €. De 61 à 120 min : 4 €. Plus de 120 min : 7 €."><rect class="plein" x="118" y="3" width="34" height="34" rx="7"/><text class="grandp" x="135" y="28" text-anchor="middle">P</text><rect class="f1" x="8" y="42" width="254" height="26" rx="3"/><text class="titre" x="135" y="60" text-anchor="middle">PARKING</text><rect class="f1" x="18" y="68" width="16" height="116"/><rect class="f1" x="236" y="68" width="16" height="116"/><rect class="f1" x="4" y="184" width="262" height="8"/>${lignes([["Durée", "Prix"], ["de 1 à 60 min", "2 €"], ["de 61 à 120 min", "4 €"], ["plus de 120 min", "7 €"]], 124, 178, 46, 78, 24)}</svg>`
};

/* ---------- Une question de la page -> le format de qcm.js ---------- */
const enonce = (q, fini) => {
  if (q.procedes) return `<div class="qrow"><div class="stem"><p>${q.intro}</p>${q.procedes.map(p => procede(p, fini)).join("")}<p>${q.q}</p></div><div class="fig">${DESSINS[q.dessin]}</div></div>`;
  if (q.fig === "tableau") return figure(q.fig, fini && q.lecture) + `<p>${q.q}</p>`;
  if (q.fig) { const [, t, g] = figure(q.fig, fini && q.lecture).match(/^(<p>[^]*?<\/p>)([^]*)$/); return `<div class="qrow"><div class="stem">${t}<p>${q.q}</p></div><div class="fig courbe">${g}</div></div>`; }
  return `<p>${q.q}</p>`;
};
const rep = (r, fini) => r.mini ? mini(r.mini, fini) : r;
const question = q => ({
  q: enonce(q), fin: q.fig || q.procedes ? enonce(q, true) : "", hint: q.h, expl: /^<p/.test(q.e) ? q.e : `<p>${q.e}</p>`, cl: q.r[0].mini ? "graphes" : "",
  opts: q.r.map((r, k) => k ? { t: rep(r[0]), why: r[1] } : { t: rep(r), ok: true, fin: r.mini ? rep(r, true) : "" })
});
return chap => QCM({ chap,
  lien: `dans la <a href="../exercices.pdf">feuille d'exercices</a>, ` + PARTIES.map(p => `les n<sup>os</sup> ${p.exos}${PARTIES.length > 1 ? ` (${p.nom.toLowerCase()})` : ""}`).join(" ; ") + ".",
  serie: () => PARTIES.map((p, k) => { const L = QUESTIONS.filter(q => q.p === k); return [p.nom, L.length, L.map(q => [q.ti, () => question(q)])]; }) });
})();
