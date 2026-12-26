/* Cadre commun des animations de Troisième : bandeau (titre, étapes) et barre Précédent / Suivant.
   Etapes({ n, parties, noms, pas, dessine, fin })
     n        nombre d'étapes
     parties  [[nom, nombre d'étapes], …] : un bouton par partie dans le bandeau ; « Suivant » reste dans la partie
     noms     i => nom de l'étape i, quand chaque étape est une partie (sans parties ni noms : une seule animation, aucun bouton)
     pas      i => nombre de pas à l'intérieur de l'étape i (par défaut 1)
     dessine  (i, s, avant) => affiche le pas s de l'étape i ; avant vaut true si l'on vient de faire « Suivant »
     fin      { texte, action } : bouton proposé à la fin de la dernière partie
   maths('2x^2 - {7/3}') écrit une expression : lettres en italique, ^ pour l'exposant, {a/b} pour une fraction, * pour ×. */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasard = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const melange = t => { t = [...t]; for (let i = t.length - 1; i > 0; i--) { const j = hasard(0, i); [t[i], t[j]] = [t[j], t[i]]; } return t; };

function maths(s) {
  const simple = t => t.split(/(<[^>]+>|\{[^{}]*\})/).map(p => {
    if (p[0] === '<') return p;
    if (p[0] === '{') { const k = p.lastIndexOf('/'); return `<span class="frac"><span>${simple(p.slice(1, k))}</span><span>${simple(p.slice(k + 1, -1))}</span></span>`; }
    return p.replace(/-/g, '−').replace(/\*/g, '×').replace(/[A-Za-z]/g, '<i>$&</i>').replace(/\^(\d+)/g, '<sup>$1</sup>');
  }).join('');
  return `<span class="mt">${simple(s)}</span>`;
}

/* anime(durée en s, f) appelle f(t) avec t de 0 à 1 ; une nouvelle animation arrête la précédente */
let _image = 0;
function anime(duree, f) {
  cancelAnimationFrame(_image);
  if (calme || !duree) return f(1);
  const t0 = performance.now();
  const pas = t => { const u = Math.min(1, Math.max(0, (t - t0) / 1000 / duree)); f(u); if (u < 1) _image = requestAnimationFrame(pas); };
  f(0); _image = requestAnimationFrame(pas);
}
const doux = t => t * t * (3 - 2 * t);
const borne = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

function Etapes({ n, parties, noms, pas = () => 1, dessine, fin }) {
  let i = 0, s = 0;
  const P = parties || (noms ? Array.from({ length: n }, () => ['', 1]) : [['', n]]), debut = [0];
  P.forEach((p, k) => debut.push(debut[k] + p[1]));
  const partie = () => debut.findIndex((d, k) => i < debut[k + 1]);
  document.body.insertAdjacentHTML('afterbegin', `<header class="top"><h1>${document.title}</h1><nav class="steps" aria-label="Parties"></nav></header>`);
  const retour = document.querySelector('.retour');  // lien « Accueil » posé par le générateur : il passe devant le titre
  if (retour) { retour.classList.remove('seul'); document.querySelector('.top').prepend(retour); }
  document.body.insertAdjacentHTML('beforeend', '<footer class="nav"><button class="btn" id="prec" type="button">← Précédent</button><button class="btn go" id="suiv" type="button">Suivant →</button></footer>');
  const boutons = P.length < 2 ? [] : P.map((_, k) => {
    const b = document.createElement('button');
    b.type = 'button'; b.onclick = () => va(debut[k]); $('.steps').append(b);
    return b;
  });
  const bout = () => i === debut[partie() + 1] - 1 && s === pas(i) - 1, dernier = () => fin && i === n - 1 && bout();
  function va(k, p = 0, avant = false) {
    i = k; s = p;
    boutons.forEach((b, j) => { b.innerHTML = noms ? noms(j) : P[j][0]; j === partie() ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); });
    $('#prec').disabled = i === debut[partie()] && !s;
    $('#suiv').disabled = $('#prec').disabled && bout() && !dernier();
    $('#suiv').textContent = dernier() ? fin.texte : bout() && !$('#suiv').disabled ? 'Recommencer' : 'Suivant →';
    dessine(i, s, avant);
  }
  const suivant = () => { if (s < pas(i) - 1) va(i, s + 1, true); else { scrollTo(0, 0); va(i + 1, 0, true); } };
  const precedent = () => s ? va(i, s - 1) : i > debut[partie()] && va(i - 1, pas(i - 1) - 1);
  $('#suiv').onclick = () => dernier() ? fin.action() : bout() ? va(debut[partie()]) : suivant(); $('#prec').onclick = precedent;
  addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('input')) return;
    if (e.key === 'ArrowRight' && !bout()) suivant(); if (e.key === 'ArrowLeft') precedent();
  });
  return { va, refait: () => va(i, s), ou: () => [i, s] };
}
