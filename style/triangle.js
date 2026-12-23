/* Dessin d'un triangle rectangle pour les animations de trigonométrie (s'utilise avec etapes.js).
   P : sommet de l'angle étudié, R : sommet de l'angle droit, Q : troisième sommet, en pixels.
   Couleurs de la feuille d'exercices : adjacent en rouge, opposé en vert, hypoténuse en bleu. */
const COULEUR = { adj: 'red', opp: 'green', hyp: 'blue' };
const NOM = { adj: 'côté adjacent', opp: 'côté opposé', hyp: 'hypoténuse' };
const vf = (x, n = 1) => { const s = x.toFixed(n).replace('.', ','); return n === 1 ? s.replace(',0', '') : s; };
const col = k => `var(--${k})`;
/* angle écrit avec un chapeau : chapeau('LAO') */
const chapeau = s => `<span class="chap"><svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M1 19L50 3L99 19"/></svg><i>${s}</i></span>`;
const fraction = (a, b) => `<span class="frac"><span>${a}</span><span>${b}</span></span>`;
const versU = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };

/* o = { noms: [P, R, Q], vif: {adj, opp, hyp : 0 à 1}, texte: {adj…}, angle: texte, marque: vrai si l'angle est marqué,
         regard: ['P' ou 'R', t], droit: vrai pour le codage, fond, clic, taille, opacite } */
function triangle(P, R, Q, o = {}) {
  const S = { P, R, Q }, out = [], f = o.taille || 20, vif = o.vif || {}, texte = o.texte || {};
  const G = [(P[0] + R[0] + Q[0]) / 3, (P[1] + R[1] + Q[1]) / 3];
  const pt = p => p.map(x => x.toFixed(1)).join(' ');
  if (o.fond) out.push(`<path d="M${pt(P)}L${pt(R)}L${pt(Q)}Z" fill="${col(o.fond)}" opacity=".1"/>`);
  if (o.regard) {      /* ce que l'angle « regarde » : le secteur s'ouvre jusqu'au côté d'en face */
    const [k, t] = o.regard, [a, b] = k === 'R' ? [P, Q] : [R, Q], s = S[k], v = x => [s[0] + (x[0] - s[0]) * t, s[1] + (x[1] - s[1]) * t];
    out.push(`<path d="M${pt(s)}L${pt(v(a))}L${pt(v(b))}Z" fill="${col(k === 'R' ? 'blue' : 'green')}" opacity=".2"/>`);
  }
  if (o.marque) {
    const u = versU(P, R), v = versU(P, Q), r = f * 1.7, s = u[0] * v[1] - u[1] * v[0] > 0 ? 1 : 0, b = versU([0, 0], [u[0] + v[0], u[1] + v[1]]), l = r + f * (o.angle && o.angle.length > 1 ? 1.25 : .8);
    out.push(`<path d="M${pt(P)}L${pt([P[0] + r * u[0], P[1] + r * u[1]])}A${r} ${r} 0 0 ${s} ${pt([P[0] + r * v[0], P[1] + r * v[1]])}Z" fill="${col('orange')}" opacity=".85"/>`);
    if (o.angle) out.push(`<text x="${P[0] + l * b[0]}" y="${P[1] + l * b[1]}" text-anchor="middle" dominant-baseline="central" font-size="${f}" font-weight="600" style="fill:${col('orange')}">${o.angle}</text>`);
  }
  if (o.droit !== false) {
    const u = versU(R, P), v = versU(R, Q), q = f * .85, a = [R[0] + q * u[0], R[1] + q * u[1]];
    out.push(`<path d="M${pt(a)}l${pt([q * v[0], q * v[1]])}L${pt([R[0] + q * v[0], R[1] + q * v[1]])}" fill="none" stroke="${col(o.droitVif ? 'orange' : 'ink')}" stroke-width="${o.droitVif ? 4 : 2}"/>`);
  }
  for (const [k, A, B, C] of [['adj', P, R, Q], ['opp', R, Q, P], ['hyp', P, Q, R]]) {
    const t = vif[k] || 0, m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], d = versU(A, B);
    out.push(`<path d="M${pt(A)}L${pt(B)}" stroke="${col('ink')}" stroke-width="2.4" stroke-linecap="round"/>`);
    if (t) { const w = x => [m[0] + (x[0] - m[0]) * t, m[1] + (x[1] - m[1]) * t]; out.push(`<path d="M${pt(w(A))}L${pt(w(B))}" stroke="${col(COULEUR[k])}" stroke-width="6" stroke-linecap="round"/>`); }
    if (texte[k]) {
      let n = [-d[1], d[0]]; if (n[0] * (m[0] - C[0]) + n[1] * (m[1] - C[1]) < 0) n = [-n[0], -n[1]];
      let a = Math.atan2(d[1], d[0]) * 180 / Math.PI; if (a > 90.01) a -= 180; if (a < -89.99) a += 180; if (texte[k] === '?') a = 0;
      const x = m[0] + n[0] * f * 1.05, y = m[1] + n[1] * f * 1.05;
      out.push(`<text x="${x}" y="${y}" transform="rotate(${a} ${x} ${y})" text-anchor="middle" dominant-baseline="central" font-size="${f}" font-weight="600" opacity="${t ? borne(t * 2 - 1) : 1}" style="fill:${col(t ? COULEUR[k] : 'ink')}">${texte[k]}</text>`);
    }
    if (o.clic) out.push(`<path data-cote="${k}" d="M${pt(A)}L${pt(B)}" stroke="transparent" stroke-width="44" stroke-linecap="round" style="cursor:pointer"/>`);
  }
  (o.noms || []).forEach((n, i) => { const p = [P, R, Q][i], d = versU(G, p); out.push(`<text x="${p[0] + d[0] * f * 1.15}" y="${p[1] + d[1] * f * 1.15}" text-anchor="middle" dominant-baseline="central" font-size="${f * 1.2}" font-style="italic" font-weight="600" style="fill:${col('ink')}">${n}</text>`); });
  return `<g opacity="${o.opacite ?? 1}">${out.join('')}</g>`;
}
/* place un triangle (angle a en P, côté [PQ] de longueur h) tourné de r, éventuellement retourné, autour du centre c */
function pose(c, h, a, r = 0, miroir = 1) {
  const t = x => { const X = x[0] - h / 2 * Math.cos(a), Y = -(x[1] - h / 2 * Math.sin(a)) * miroir; return [c[0] + X * Math.cos(r) - Y * Math.sin(r), c[1] + X * Math.sin(r) + Y * Math.cos(r)]; };
  return [t([0, 0]), t([h * Math.cos(a), 0]), t([h * Math.cos(a), h * Math.sin(a)])];
}
