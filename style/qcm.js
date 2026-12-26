/* Moteur commun des QCM de Terminale : formules (MathJax), figures, questions tirées au sort, affichage.
   Une page de QCM appelle QCM({chap, serie}) ; voir terminale/<chapitre>/qcm/ pour des exemples. */
window.MathJax={
 tex:{inlineMath:[['$','$']],displayMath:[['$$','$$'],['\\[','\\]']],
  macros:{vect:['\\overrightarrow{#1}',1],R:'\\mathbb{R}',e:'\\mathrm{e}',limn:'\\displaystyle\\lim_{n\\to+\\infty}'}},
 options:{skipHtmlTags:['script','noscript','style','textarea']},
 chtml:{scale:1.02},
 startup:{typeset:false,ready(){MathJax.startup.defaultReady();MathJax.startup.promise.then(()=>{window.mjReady=true;if(window.mjRetype)window.mjRetype()})}}
};
document.head.append(Object.assign(document.createElement('script'),{src:'https://cdn.jsdelivr.net/npm/mathjax@3.2.2/es5/tex-chtml.js',async:true}));
const R = String.raw;
const rint = (a,b) => a + Math.floor(Math.random()*(b-a+1));
const pick = a => a[Math.floor(Math.random()*a.length)];
const nz = (a,b) => { let v; do { v = rint(a,b); } while (v === 0); return v; };
const gcd = (a,b) => { a=Math.abs(a); b=Math.abs(b); while(b){ [a,b]=[b,a%b]; } return a; };
const fr = (n,d) => { if(d<0){ n=-n; d=-d; } const g=gcd(n,d)||1; n/=g; d/=g; if(n===0) return '0'; if(d===1) return `${n}`; return (n<0?'-':'') + R`\dfrac{${Math.abs(n)}}{${d}}`; };
const cx = (k,v='x') => k===1 ? v : k===-1 ? '-'+v : `${k}${v}`;
const sg = n => n===0 ? '' : n>0 ? `+${n}` : `${n}`;
const st = (k,v='x') => k>0 ? '+'+cx(k,v) : cx(k,v);
const lin = (a,b) => cx(a)+sg(b);
const xm = a => a>0 ? `x-${a}` : `x+${-a}`;
const E = s => R`\mathrm{e}^{${s}}`;
const ev = n => n===1 ? R`\mathrm{e}` : R`\mathrm{e}^{${n}}`;
const PINF = R`+\infty`, MINF = R`-\infty`, GE = R`\geqslant`, LE = R`\leqslant`;
const I = (l,r,lc=']',rc='[') => R`\left${lc}${l}\,;${r}\right${rc}`;
const m = s => `$${s}$`;
const RPLUS = I(0,PINF);

/* 1. Limite d'un quotient en un point, d'un côté */
function gLimQuot(){
  const a=nz(-3,4), right=Math.random()<.5, neg=Math.random()<.35, rev=Math.random()<.45;
  const num=E(neg?'-x':'x'), nv=ev(neg?-a:a), den=rev?`${a}-x`:xm(a), pos=right!==rev;
  const cond=right?`x>${a}`:`x<${a}`, z=pos?'0^+':'0^-';
  const res=pos?PINF:MINF, oth=pos?MINF:PINF, lm=R`\lim_{\substack{x\to ${a}\\ \phantom{x}${right?'>':'<'}\phantom{${a}}}}`;
  return { theme:'Limites',
    q:R`<p>Calculer $\displaystyle\lim_{\substack{x\to ${a}\\ \phantom{x}${right?'>':'<'}\phantom{${a}}}} \dfrac{${num}}{${den}}$.</p>`,
    opts:[
      {t:m(res), ok:true},
      {t:m(oth), why:R`Pour $${cond}$, on a $${den}${pos?'>':'<'}0$ : le dénominateur tend vers $${z}$.`},
      {t:m(nv), why:R`On ne peut pas remplacer $x$ par $${a}$ : le dénominateur s'annule.`},
      {t:m('0'), why:R`Un numérateur qui tend vers un réel strictement positif, divisé par un dénominateur qui tend vers $0$, donne une limite infinie.`}],
    hint:R`Cherche la limite du numérateur, puis celle du dénominateur <b>avec son signe</b>.`,
    expl:R`<p>Pour $${cond}$, on a $${den}${pos?'>':'<'}0$.</p>$$\left.\begin{aligned}${lm}\,${num}&=${nv}\\ ${lm}\,${den}&=${z}\end{aligned}\right\}\ \text{Par quotient :}\ \boxed{${lm}\,\dfrac{${num}}{${den}}=${res}}$$<p>La courbe admet une asymptote verticale d'équation $x=${a}$.</p>`};
}

/* 2. Expression du taux d'accroissement en a */
function gTaux(){
  const par = t => /[+-]/.test(t) ? R`\left(${t}\right)` : t;
  const F = { A:[0,0,1,2,3,-1,-2], v:t=>R`\mathrm{e}^{${t}}` };
  const a=pick(F.A), aS = `${a}`, ah = `${a}+h`;
  const fah=F.v(ah), fa=F.v(aS);
  const ok=R`\dfrac{${fah}-${fa}}{h}`;
  return { theme:'Nombre dérivé',
    q:R`<p>Pour tout réel $h\neq0$, quelle est l'expression du taux d'accroissement de la fonction exponentielle en $${a}$ ?</p>`,
    opts:[
      {t:m(ok), ok:true},
      {t:m(R`${fah}-${fa}`), why:`Il manque la division par $h$.`},
      {t:m(R`\dfrac{${fah}-${fa}}{${a===0?ah:a}}`), why:R`Le taux d'accroissement en $a$ est $\dfrac{f(a+h)-f(a)}{h}$ : on divise par $h$.`},
      {t:m(R`\dfrac{${fa}+h-${fa}}{h}`), why:R`$\mathrm{e}^{${a}+h}$ n'est pas égal à $\mathrm{e}^{${a}}+h$ : on calcule l'image de $${a}+h$ par la fonction exponentielle.`}],
    hint:R`Le taux d'accroissement de $f$ en $a$ est $\dfrac{f(a+h)-f(a)}{h}$.`,
    expl:R`Le taux d'accroissement d'une fonction $f$ en $a$ est $\dfrac{f(a+h)-f(a)}{h}$. Ici $f$ est la fonction exponentielle et $a=${a}$ : le taux d'accroissement vaut $${ok}$.`};
}

/* 3. Limite en +inf avec exp(k/x) : continuité */
function gExpCont(){
  const k=rint(1,4), mm=rint(1,4), s=pick(['+','-']), c=nz(-3,3);
  const expr=R`\exp\left(\dfrac{${k}}{x}\right)${s}\dfrac{${mm}}{x}${sg(c)}`;
  return { theme:'Limites',
    q:R`<p>Calculer $\displaystyle\lim_{x\to+\infty} \left(${expr}\right)$.</p>`,
    opts:[
      {t:m(1+c), ok:true},
      {t:m(c), why:R`$\exp\left(\frac{${k}}{x}\right)$ tend vers $\mathrm{e}^0=1$, pas vers $0$.`},
      {t:m(ev(k)+sg(c)), why:R`Quand $x\to+\infty$, $\dfrac{${k}}{x}$ tend vers $0$, pas vers $${k}$.`},
      {t:m(PINF), why:R`Chaque terme a une limite finie : il n'y a pas de forme indéterminée ici.`}],
    hint:R`Cherche la limite de $\dfrac{${k}}{x}$, puis utilise $\mathrm{e}^0=1$.`,
    expl:R`$$\left.\begin{aligned}&\lim_{x\to+\infty}\dfrac{${k}}{x}=0\\ &\lim_{X\to0}\mathrm{e}^{X}=1\end{aligned}\right\}\ \text{Par composition :}\ \lim_{x\to+\infty}\exp\left(\dfrac{${k}}{x}\right)=1$$<p>De plus, $\lim\limits_{x\to+\infty}\dfrac{${mm}}{x}=0$.</p><p>Par somme, $\boxed{\lim\limits_{x\to+\infty}\left(${expr}\right)=${1+c}}$.</p>`};
}

/* 4. Asymptote verticale : exp(x)/(x^2-c^2) */
function gAsymV(){
  const c=rint(1,5), dom=pick(['L','M','R']);
  const p = dom==='L' ? -c : dom==='R' ? c : pick([-c,c]);
  const D = dom==='L' ? I(MINF,-c) : dom==='R' ? I(c,PINF) : I(-c,c);
  const inside = dom==='M', c2=c*c, z=inside?'0^-':'0^+', res=inside?MINF:PINF, oth=inside?PINF:MINF;
  const sgnTxt = inside ? R`$x^2<${c2}$, donc $x^2-${c2}<0$` : R`$x^2>${c2}$, donc $x^2-${c2}>0$`;
  const nv=ev(p), sd = dom==='L' ? '<' : dom==='R' ? '>' : (p<0 ? '>' : '<'), lm=R`\lim_{\substack{x\to ${p}\\ \phantom{x}${sd}\phantom{${p}}}}`;
  return { theme:'Limites',
    q:R`<p>On considère $f$ définie sur $${D}$ par $f(x)=\dfrac{\mathrm{e}^{x}}{x^2-${c2}}$.</p><p>Quelle est la limite de $f$ en $${p}$, et comment l'interpréter ?</p>`,
    opts:[
      {t:R`$${res}$ ; la droite d'équation $x=${p}$ est asymptote verticale à $\mathcal{C}_f$.`, ok:true},
      {t:R`$${oth}$ ; la droite d'équation $x=${p}$ est asymptote verticale à $\mathcal{C}_f$.`, why:R`Sur $${D}$, ${sgnTxt} : le dénominateur tend vers $${z}$.`},
      {t:R`$${res}$ ; la droite d'équation $y=${p}$ est asymptote horizontale à $\mathcal{C}_f$.`, why:R`Une limite infinie quand $x$ tend vers un réel $a$ donne une asymptote <b>verticale</b> d'équation $x=a$.`},
      {t:R`$0$ ; la droite d'équation $y=0$ est asymptote horizontale à $\mathcal{C}_f$.`, why:R`C'est le dénominateur qui tend vers $0$, pas le quotient.`}],
    hint:R`Le signe de $x^2-${c2}$ se lit dans un tableau de signes : racines $-${c}$ et $${c}$, positif à l'extérieur des racines.`,
    expl:R`<p>Tableau de signes du dénominateur (racines $-${c}$ et $${c}$, « signe de $a$ » à l'extérieur des racines) :</p>$$\begin{array}{|c|ccccccc|}\hline x & -\infty & & -${c} & & ${c} & & +\infty\\\hline x^2-${c2} & & + & 0 & - & 0 & + & \\\hline\end{array}$$$$\left.\begin{aligned}${lm}\,\mathrm{e}^{x}&=${nv}\\ ${lm}\,x^2-${c2}&=${z}\end{aligned}\right\}\ \text{Par quotient :}\ \boxed{${lm}\,\dfrac{\mathrm{e}^{x}}{x^2-${c2}}=${res}}$$<p>La courbe $\mathcal{C}_f$ admet une asymptote verticale d'équation $x=${p}$.</p>`};
}

/* 5. Asymptote horizontale */
function gAsymH(){
  const k=rint(1,3), b=rint(1,9), minus=Math.random()<.5;
  const ek = minus ? cx(k) : cx(-k), num=E(ek), dir = minus ? MINF : PINF;
  return { theme:'Limites',
    q:R`<p>On considère $f$ définie sur $\mathbb{R}$ par $f(x)=\dfrac{${num}}{x^2+${b}}$.</p><p>Que vaut $\displaystyle\lim_{x\to ${dir}}f(x)$, et comment l'interpréter ?</p>`,
    opts:[
      {t:R`$0$ ; la droite d'équation $y=0$ est asymptote horizontale à $\mathcal{C}_f$ en $${dir}$.`, ok:true},
      {t:R`$0$ ; la droite d'équation $x=0$ est asymptote verticale à $\mathcal{C}_f$.`, why:R`Une limite finie $\ell$ en $\pm\infty$ donne une asymptote <b>horizontale</b> d'équation $y=\ell$.`},
      {t:m(PINF), why:R`Quand $x\to ${dir}$, c'est $${num}$ qui tend vers $0$, tandis que le dénominateur tend vers $+\infty$.`},
      {t:`On ne peut pas conclure : c'est une forme indéterminée.`, why:R`« $\frac{0}{+\infty}$ » n'est pas une forme indéterminée : le quotient tend vers $0$.`}],
    hint:R`Que vaut $\lim\limits_{x\to ${dir}}${num}$ ? Et $\lim\limits_{x\to ${dir}}\left(x^2+${b}\right)$ ?`,
    expl:R`Quand $x\to ${dir}$, $${ek}\to-\infty$ donc $${num}\to0$, et $x^2+${b}\to+\infty$. Par quotient, la limite vaut $0$ : l'axe des abscisses est asymptote horizontale à $\mathcal{C}_f$ en $${dir}$.`};
}

/* 6. Méthode de la position relative */
function gMethod(){
  return { theme:'Position relative',
    q:R`<p>Pour étudier la position de la courbe $\mathcal{C}_f$ par rapport à une droite $\Delta$ d'équation $y=ax+b$, que faut-il étudier ?</p>`,
    opts:[
      {t:R`Le signe de $f(x)-(ax+b)$.`, ok:true},
      {t:R`Le signe de $f'(x)$.`, why:R`Le signe de $f'$ donne les variations de $f$, pas sa position par rapport à une droite.`},
      {t:R`La limite de $f(x)-(ax+b)$ en $+\infty$.`, why:R`Cette limite dit si $\Delta$ est asymptote, pas la position sur tout l'intervalle.`},
      {t:R`Le signe de $f(x)$.`, why:R`Le signe de $f(x)$ donne seulement la position par rapport à l'axe des abscisses.`}],
    hint:R`$\mathcal{C}_f$ est au-dessus de $\Delta$ quand l'ordonnée du point de la courbe est plus grande que celle du point de la droite.`,
    expl:R`On étudie le signe de la différence $d(x)=f(x)-(ax+b)$ : si $d(x)>0$, $\mathcal{C}_f$ est au-dessus de $\Delta$ ; si $d(x)<0$, elle est en dessous ; si $d(x)=0$, elles se coupent.`};
}

/* 7. Inéquation exponentielle */
function gIneq(){
  const k=nz(-4,4), b=rint(-3,3), rel=pick([GE,LE,'>','<']);
  const flip={[GE]:LE,[LE]:GE,'>':'<','<':'>'};
  const rel2 = k>0 ? rel : flip[rel], bnd=fr(-b,k), u=lin(k,b), bad=fr(1-b,k);
  const big = (rel===GE || rel==='>');
  const note = k<0 ? R` On divise par $${k}<0$ : le sens de l'inégalité change.` : '';
  return { theme:'Position relative',
    q:R`<p>Résoudre dans $\mathbb{R}$ l'inéquation $\mathrm{e}^{${u}}-1${rel}0$.</p>`,
    opts:[
      {t:R`Les solutions sont les réels $x${rel2}${bnd}$.`, ok:true},
      {t:R`Les solutions sont les réels $x${flip[rel2]}${bnd}$.`, why: k>0 ? R`La fonction exponentielle est croissante : elle conserve le sens de l'inégalité, et $${k}>0$ aussi.` : R`Le sens change une seule fois : quand on divise par $${k}<0$.`},
      {t:R`Les solutions sont les réels $x${rel2}${bad}$.`, why:R`$1=\mathrm{e}^{0}$, pas $\mathrm{e}^{1}$ : on doit résoudre $${u}${rel}0$.`},
      {t: big ? `Tous les réels sont solutions, car une exponentielle est strictement positive.` : `Aucun réel n'est solution, car une exponentielle est strictement positive.`, why:R`$\mathrm{e}^{${u}}>0$ ne dit rien sur le signe de $\mathrm{e}^{${u}}-1$.`}],
    hint:R`Écris $1$ sous la forme $\mathrm{e}^{\dots}$.`,
    expl:R`La fonction exponentielle est strictement croissante, donc $\mathrm{e}^{${u}}-1${rel}0\iff\mathrm{e}^{${u}}${rel}\mathrm{e}^{0}\iff ${u}${rel}0\iff x${rel2}${bnd}$.${note} Les solutions sont les réels $x${rel2}${bnd}$.`};
}

/* 8. Position relative complète */
function gPos(){
  const k=nz(-3,3), mm=nz(-3,3), q=rint(-5,5), change=Math.random()<.7, r=change?-1:rint(1,3), p=q+r;
  const kx=cx(k), fT=R`\mathrm{e}^{${kx}}${st(mm)}${sg(p)}`, dT=lin(mm,q);
  const above = k>0 ? I(0,PINF) : I(MINF,0), below = k>0 ? I(MINF,0) : I(0,PINF);
  const d = change ? R`\mathrm{e}^{${kx}}-1` : R`\mathrm{e}^{${kx}}+${r}`;
  const xs = k>0 ? 'x>0' : 'x<0';
  const base = { theme:'Position relative',
    q:R`<p>On considère $f(x)=${fT}$ sur $\mathbb{R}$ et la droite $\Delta$ d'équation $y=${dT}$.</p><p>Quelle est la position de $\mathcal{C}_f$ par rapport à $\Delta$ ?</p>`,
    hint:R`Calcule $f(x)-(${dT})$, puis étudie son signe.` };
  if(change) return { ...base,
    opts:[
      {t:R`$\mathcal{C}_f$ est au-dessus de $\Delta$ sur $${above}$, en dessous sur $${below}$, et elles se coupent au point $(0\,;${q})$.`, ok:true},
      {t:R`$\mathcal{C}_f$ est au-dessus de $\Delta$ sur $${below}$, en dessous sur $${above}$.`, why:R`$\mathrm{e}^{${kx}}>1\iff ${kx}>0\iff ${xs}$.`},
      {t:R`$\mathcal{C}_f$ est toujours au-dessus de $\Delta$, car une exponentielle est strictement positive.`, why:R`La différence vaut $${d}$, pas $\mathrm{e}^{${kx}}$.`},
      {t:R`$\mathcal{C}_f$ est toujours en dessous de $\Delta$.`, why:R`La différence $${d}$ change de signe en $0$.`}],
    expl:R`$f(x)-(${dT})=${d}$. Or $${d}>0\iff\mathrm{e}^{${kx}}>\mathrm{e}^{0}\iff ${kx}>0\iff ${xs}$. Donc $\mathcal{C}_f$ est au-dessus de $\Delta$ sur $${above}$, en dessous sur $${below}$, et elles se coupent en $x=0$, au point $(0\,;${q})$.` };
  return { ...base,
    opts:[
      {t:R`$\mathcal{C}_f$ est toujours strictement au-dessus de $\Delta$ : elles n'ont aucun point commun.`, ok:true},
      {t:R`$\mathcal{C}_f$ est au-dessus de $\Delta$ sur $${above}$, en dessous sur $${below}$.`, why:R`La différence vaut $${d}$ : c'est la somme de deux nombres strictement positifs.`},
      {t:R`$\mathcal{C}_f$ est toujours en dessous de $\Delta$.`, why:R`La différence $${d}$ est strictement positive.`},
      {t:R`$\mathcal{C}_f$ et $\Delta$ se coupent au point d'abscisse $0$.`, why:R`En $0$, la différence vaut $\mathrm{e}^0+${r}=${1+r}\neq0$.`}],
    expl:R`$f(x)-(${dT})=${d}$. Comme $\mathrm{e}^{${kx}}>0$, on a $${d}>${r}>0$ pour tout réel $x$ : $\mathcal{C}_f$ est toujours strictement au-dessus de $\Delta$.` };
}

/* 9. Variations d'une racine */
function gSqrtVar(){
  const linear=Math.random()<.6, b=rint(1,9);
  let u, up, fp, sign, f1, posTxt;
  if(linear){
    const a=rint(2,5); u=R`${a}x+${b}`; up=`${a}`;
    fp = R`\dfrac{${a}}{2\sqrt{${u}}}` + (a%2===0 ? R`=\dfrac{${a/2}}{\sqrt{${u}}}` : '');
    sign='>0'; f1=R`$f(0)=\sqrt{${b}}<f(1)=\sqrt{${a+b}}$, donc $f$ est croissante.`;
    posTxt=R`Le dénominateur est strictement positif, donc $f'(x)>0$ : $f$ est croissante sur $\left[0\,;+\infty\right[$.`;
  } else {
    u=R`x^2+${b}`; up='2x'; fp=R`\dfrac{2x}{2\sqrt{${u}}}=\dfrac{x}{\sqrt{${u}}}`;
    sign=R`\geqslant0`; f1=R`$f(0)=\sqrt{${b}}<f(1)=\sqrt{${1+b}}$, donc $f$ est croissante.`;
    posTxt=R`Pour $x\geqslant0$, le numérateur est positif et le dénominateur strictement positif, donc $f'(x)\geqslant0$ (nul seulement en $0$) : $f$ est croissante sur $\left[0\,;+\infty\right[$.`;
  }
  return { theme:'Variations',
    q:R`<p>On considère $f$ définie sur $\left[0\,;+\infty\right[$ par $f(x)=\sqrt{${u}}$, dérivable sur cet intervalle.</p><p>Quelle rédaction démontre correctement que $f$ est croissante ?</p>`,
    opts:[
      {t:R`Pour $x\geqslant0$, $f'(x)=${fp}${sign}$, donc $f$ est croissante.`, ok:true},
      {t:R`Pour $x\geqslant0$, $f'(x)=\dfrac{1}{2\sqrt{${u}}}>0$, donc $f$ est croissante.`, why:R`La dérivée de $\sqrt{u}$ est $\dfrac{u'}{2\sqrt{u}}$ : ici $u'(x)=${up}$, ce facteur manque. La conclusion est juste, mais le calcul est faux.`},
      {t:R`Pour tout $x\geqslant0$, $f(x)\geqslant0$, donc $f$ est croissante.`, why:R`Une fonction positive n'est pas forcément croissante.`},
      {t:f1, why:R`Comparer deux valeurs ne suffit pas à prouver qu'une fonction est croissante.`}],
    hint:R`$(\sqrt{u})'=\dfrac{u'}{2\sqrt{u}}$. Quel est $u'$ ici ?`,
    expl:R`<p>J'applique la formule du cours $\left(\sqrt{u}\right)'=\dfrac{u'}{2\sqrt{u}}$.</p><p>Pour tout réel $x\geqslant0$ : $f'(x)=${fp}$.</p><p>${posTxt}</p>`};
}

/* 10. Dérivée de exp(u) */
function gDerExp(){
  const k=nz(-3,3);
  const specs=[
    { D:RPLUS, u:R`\sqrt{x}`, up:R`\dfrac{1}{2\sqrt{x}}`, ans:R`\dfrac{\mathrm{e}^{\sqrt{x}}}{2\sqrt{x}}`,
      ds:[[R`\mathrm{e}^{\sqrt{x}}`, R`$(\mathrm{e}^{u})'=u'\,\mathrm{e}^{u}$ : il manque $u'$.`],
          [R`\sqrt{x}\,\mathrm{e}^{\sqrt{x}-1}`, R`Confusion avec la dérivée de $x\mapsto x^n$, qui ne s'applique pas à l'exponentielle.`],
          [R`\mathrm{e}^{\frac{1}{2\sqrt{x}}}`, R`On multiplie par $u'$ ; on ne le met pas dans l'exposant.`]] },
    { D:R`\mathbb{R}`, u:cx(k,'x^2'), up:cx(2*k), ans:R`${cx(2*k)}\,\mathrm{e}^{${cx(k,'x^2')}}`,
      ds:[[E(cx(k,'x^2')), R`$(\mathrm{e}^{u})'=u'\,\mathrm{e}^{u}$ : il manque $u'$.`],
          [R`${cx(k,'x^2')}\,\mathrm{e}^{${cx(k,'x^2')}-1}`, R`Confusion avec la dérivée de $x\mapsto x^n$, qui ne s'applique pas à l'exponentielle.`],
          [E(cx(2*k)), R`On multiplie par $u'$ ; on ne le met pas dans l'exposant.`]] },
    { D:RPLUS, u:R`\frac{1}{x}`, up:R`-\dfrac{1}{x^2}`, ans:R`-\dfrac{\mathrm{e}^{\frac{1}{x}}}{x^2}`,
      ds:[[R`\mathrm{e}^{\frac{1}{x}}`, R`$(\mathrm{e}^{u})'=u'\,\mathrm{e}^{u}$ : il manque $u'$.`],
          [R`\dfrac{\mathrm{e}^{\frac{1}{x}}}{x^2}`, R`Attention au signe : la dérivée de $x\mapsto\dfrac1x$ est $x\mapsto-\dfrac{1}{x^2}$.`],
          [R`\mathrm{e}^{-\frac{1}{x^2}}`, R`On multiplie par $u'$ ; on ne le met pas dans l'exposant.`]] }];
  const s=pick(specs);
  return { theme:'Dérivées',
    q:R`<p>Sur $${s.D}$, quelle est la dérivée de $x\mapsto\mathrm{e}^{${s.u}}$ ?</p>`,
    opts:[{t:m(s.ans), ok:true}, ...s.ds.map(([t,why])=>({t:m(t), why}))],
    hint:R`$(\mathrm{e}^{u})'=u'\,\mathrm{e}^{u}$ avec $u(x)=${s.u}$.`,
    expl:R`Avec $u(x)=${s.u}$, $u'(x)=${s.up}$, donc la dérivée est $u'(x)\,\mathrm{e}^{u(x)}=${s.ans}$.`};
}

/* fonction quotient partagée par les questions 11 et 12 */
function gFun(g){
  const {t,k}=g, kS = k===1 ? '' : `${k}`;
  if(t==='A'){ const u=R`${kS}\sqrt{x}`; return {t,k,kS,u,expo:u,g:R`\dfrac{\mathrm{e}^{${u}}}{\sqrt{x}}`,den:R`\sqrt{x}`}; }
  const kx=cx(k); return {t,k,kS,kx,expo:kx,g:R`\dfrac{\mathrm{e}^{${kx}}}{x}`,den:'x'};
}

/* 11. Dérivée d'un quotient */
function gQuot(ctx){
  const F=gFun(ctx), q=R`<p>On considère $g$ définie sur $\left]0\,;+\infty\right[$ par $g(x)=${F.g}$.</p><p>Quelle est l'expression de $g'(x)$, sous la forme d'une seule fraction avec un numérateur factorisé ?</p>`;
  if(F.t==='A'){ const u=F.u, eu=E(u);
    return { theme:'Dérivées', q,
      opts:[
        {t:R`$g'(x)=\dfrac{${eu}\left(${u}-1\right)}{2x\sqrt{x}}$`, ok:true},
        {t:R`$g'(x)=\dfrac{${eu}\left(${u}+1\right)}{2x\sqrt{x}}$`, why:R`La formule est $\dfrac{u'v-uv'}{v^2}$ : attention au signe moins.`},
        {t:R`$g'(x)=\dfrac{${eu}\left(${u}-1\right)}{2x}$`, why:R`Le numérateur $u'v-uv'$ vaut $\dfrac{${eu}\left(${u}-1\right)}{2\sqrt x}$ : il reste un $\sqrt x$ au dénominateur après la division par $v^2=x$.`},
        F.k===1 ? {t:R`$g'(x)=\mathrm{e}^{\sqrt{x}}$`, why:R`On ne dérive pas un quotient en dérivant séparément le numérateur et le dénominateur.`}
                : {t:R`$g'(x)=\dfrac{${eu}\left(\sqrt{x}-1\right)}{2x\sqrt{x}}$`, why:R`$u'(x)=\dfrac{${F.k}\,${eu}}{2\sqrt x}$ : il manque le facteur $${F.k}$.`}],
      hint:R`$u(x)=${eu}$ et $v(x)=\sqrt x$. Calcule $u'$ avec $(\mathrm{e}^{w})'=w'\,\mathrm{e}^{w}$, puis mets $${eu}$ en facteur.`,
      expl:R`<p>J'applique les formules du cours $\left(\dfrac{u}{v}\right)'=\dfrac{u'v-uv'}{v^2}$, $\left(\mathrm{e}^{u}\right)'=u'\mathrm{e}^{u}$ et $\left(\sqrt{u}\right)'=\dfrac{u'}{2\sqrt{u}}$.</p><p>Pour tout réel $x>0$ :</p>$$\begin{aligned}g'(x)&=\dfrac{\dfrac{${F.kS}${eu}}{2\sqrt{x}}\times\sqrt{x}-${eu}\times\dfrac{1}{2\sqrt{x}}}{\left(\sqrt{x}\right)^2}\\[2mm] &=\dfrac{\dfrac{${eu}\left(${u}-1\right)}{2\sqrt{x}}}{x}\\[2mm] &=\boxed{\dfrac{${eu}\left(${u}-1\right)}{2x\sqrt{x}}}\end{aligned}$$` };
  }
  const kx=F.kx, ek=E(kx);
  return { theme:'Dérivées', q,
    opts:[
      {t:R`$g'(x)=\dfrac{${ek}\left(${kx}-1\right)}{x^2}$`, ok:true},
      {t:R`$g'(x)=\dfrac{${ek}\left(${kx}+1\right)}{x^2}$`, why:R`La formule est $\dfrac{u'v-uv'}{v^2}$ : attention au signe moins.`},
      {t:R`$g'(x)=\dfrac{${ek}\left(${kx}-1\right)}{x}$`, why:R`On divise par $v^2=x^2$, pas par $x$.`},
      {t:R`$g'(x)=${F.kS}${ek}$`, why:R`On ne dérive pas un quotient en dérivant séparément le numérateur et le dénominateur.`}],
    hint:R`$u(x)=${ek}$ et $v(x)=x$. Applique $\left(\dfrac{u}{v}\right)'=\dfrac{u'v-uv'}{v^2}$, puis mets $${ek}$ en facteur.`,
    expl:R`<p>J'applique les formules du cours $\left(\dfrac{u}{v}\right)'=\dfrac{u'v-uv'}{v^2}$ et $\left(\mathrm{e}^{u}\right)'=u'\mathrm{e}^{u}$.</p><p>Pour tout réel $x>0$ :</p>$$g'(x)=\dfrac{${F.kS}${ek}\times x-${ek}\times1}{x^2}=\boxed{\dfrac{${ek}\left(${kx}-1\right)}{x^2}}$$` };
}

/* 12. Limite en 0 du quotient */
function gLim0(ctx){
  const BR=R`\left.\begin{aligned}`, ER=R`\end{aligned}\right\}`, l0=R`\lim_{\substack{x\to 0\\ \phantom{x}>\phantom{0}}}`;
  const F=gFun(ctx);
  return { theme:'Limites',
    q:R`<p>Avec $g(x)=${F.g}$ sur $\left]0\,;+\infty\right[$, quelle est la limite de $g$ en $0$, et comment l'interpréter ?</p>`,
    opts:[
      {t:R`$+\infty$ ; l'axe des ordonnées (droite d'équation $x=0$) est asymptote verticale à $\mathcal{C}_g$.`, ok:true},
      {t:m('1'), why:R`Le numérateur tend vers $\mathrm{e}^0=1$, mais on le divise par $${F.den}$, qui tend vers $0^+$.`},
      {t:m('0'), why:R`C'est le dénominateur qui tend vers $0$ : le quotient devient très grand.`},
      {t:R`$+\infty$ ; la droite d'équation $y=0$ est asymptote horizontale à $\mathcal{C}_g$.`, why:R`Une limite infinie en $0$ donne une asymptote verticale d'équation $x=0$.`}],
    hint:R`Que vaut $\mathrm{e}^{${F.expo}}$ quand $x\to0$ ? Et le signe de $${F.den}$ ?`,
    expl:R`$$${BR}&${l0}\,${F.expo}=0\\ &\lim_{X\to0}\mathrm{e}^{X}=1${ER}\ \text{Par composition :}\ ${l0}\,\mathrm{e}^{${F.expo}}=1$$$$${BR}${l0}\,\mathrm{e}^{${F.expo}}&=1\\ ${l0}\,${F.den}&=0^+${ER}\ \text{Par quotient :}\ \boxed{${l0}\,g(x)=+\infty}$$<p>La courbe $\mathcal{C}_g$ admet une asymptote verticale d'équation $x=0$ (l'axe des ordonnées).</p>`};
}

/* 13. Croissance comparée : on transforme l'expression, puis composition */
function gCroiss(vs){
  const k=rint(1,3), v=pick(vs), kS = k===1 ? '' : `${k}`;
  const brace = (Xx, FX, L, gx) => R`$$\left.\begin{aligned}&\lim_{x\to+\infty} ${Xx} = +\infty\\ &\underset{\text{Par croissance comparée}}{\lim_{X\to+\infty} ${FX} = ${L}}\end{aligned}\right\}\ \text{Par composition :}\ \lim_{x\to+\infty} ${gx} = ${L}$$`;
  let expr, res, expl, hint;
  if(v===1){ expr=R`\dfrac{\mathrm{e}^{${kS}\sqrt{x}}}{\sqrt{x}}`; res=PINF;
    const g=R`\dfrac{\mathrm{e}^{${kS}\sqrt{x}}}{${kS}\sqrt{x}}`;
    hint=R`Fais apparaître $\dfrac{\mathrm{e}^{X}}{X}$ avec $X=${kS}\sqrt{x}$.`;
    expl = (k===1 ? R`<p>On pose $X=\sqrt{x}$.</p>` : R`<p>Je transforme l'expression avant de calculer la limite : pour tout réel $x>0$, $${expr}=${k}\times${g}$.</p>`)
         + brace(R`${kS}\sqrt{x}`, R`\dfrac{\mathrm{e}^{X}}{X}`, PINF, g)
         + (k===1 ? '' : R`<p>Par produit par $${k}>0$, la limite vaut $+\infty$.</p>`); }
  else if(v===2){ expr=R`\sqrt{x}\,\mathrm{e}^{-${kS}\sqrt{x}}`; res='0';
    const g=R`${kS}\sqrt{x}\,\mathrm{e}^{-${kS}\sqrt{x}}`;
    hint=R`Fais apparaître $X\mathrm{e}^{-X}=\dfrac{X}{\mathrm{e}^{X}}$ avec $X=${kS}\sqrt{x}$.`;
    expl = (k===1 ? R`<p>On pose $X=\sqrt{x}$.</p>` : R`<p>Je transforme l'expression avant de calculer la limite : pour tout réel $x>0$, $${expr}=\dfrac{1}{${k}}\times${g}$.</p>`)
         + brace(R`${kS}\sqrt{x}`, R`X\mathrm{e}^{-X}=\lim_{X\to+\infty}\dfrac{X}{\mathrm{e}^{X}}`, '0', g)
         + (k===1 ? '' : R`<p>Par produit par $\dfrac{1}{${k}}$, la limite vaut $0$.</p>`); }
  else if(v===3){ expr=R`\dfrac{\mathrm{e}^{${cx(k)}}}{x^2}`; res=PINF;
    if(k===1){ hint=R`C'est un résultat de croissance comparée du cours.`; expl=R`<p>Par croissance comparée, $\lim\limits_{x\to+\infty}\dfrac{\mathrm{e}^{x}}{x^2}=+\infty$.</p>`; }
    else { const g=R`\dfrac{\mathrm{e}^{${k}x}}{\left(${k}x\right)^2}`;
      hint=R`Fais apparaître $\dfrac{\mathrm{e}^{X}}{X^2}$ avec $X=${k}x$.`;
      expl = R`<p>Je transforme l'expression avant de calculer la limite : pour tout réel $x\neq0$, $${expr}=\dfrac{\mathrm{e}^{${k}x}}{\frac{\left(${k}x\right)^2}{${k*k}}}=${k*k}\times${g}$.</p>`
           + brace(R`${k}x`, R`\dfrac{\mathrm{e}^{X}}{X^2}`, PINF, g)
           + R`<p>Par produit par $${k*k}>0$, la limite vaut $+\infty$.</p>`; } }
  else { expr=R`x^2\,\mathrm{e}^{-${cx(k)}}`; res='0';
    if(k===1){ hint=R`Écris $x^2\mathrm{e}^{-x}=\dfrac{x^2}{\mathrm{e}^{x}}$.`; expl=R`<p>Pour tout réel $x$, $x^2\mathrm{e}^{-x}=\dfrac{x^2}{\mathrm{e}^{x}}$, qui tend vers $0$ par croissance comparée.</p>`; }
    else { const g=R`\left(${k}x\right)^2\mathrm{e}^{-${k}x}`;
      hint=R`Fais apparaître $X^2\mathrm{e}^{-X}=\dfrac{X^2}{\mathrm{e}^{X}}$ avec $X=${k}x$.`;
      expl = R`<p>Je transforme l'expression avant de calculer la limite : pour tout réel $x$, $${expr}=\dfrac{1}{${k*k}}\times${g}$.</p>`
           + brace(R`${k}x`, R`X^2\mathrm{e}^{-X}=\lim_{X\to+\infty}\dfrac{X^2}{\mathrm{e}^{X}}`, '0', g)
           + R`<p>Par produit par $\dfrac{1}{${k*k}}$, la limite vaut $0$.</p>`; } }
  const other = res===PINF ? '0' : PINF;
  return { theme:'Limites',
    q:R`<p>Que vaut $\displaystyle\lim_{x\to+\infty}${expr}$ ?</p>`,
    opts:[
      {t:R`$${res}$, par croissance comparée.`, ok:true},
      {t:m(other), why: res===PINF ? `C'est l'exponentielle qui l'emporte, et elle est au numérateur.` : `C'est l'exponentielle qui l'emporte : son inverse tend vers 0 plus vite que la puissance ne tend vers l'infini.`},
      {t:m('1'), why:R`On a une forme indéterminée : il faut la lever, on ne peut pas conclure ainsi.`},
      {t:`Pas de limite, car c'est une forme indéterminée.`, why:`Une forme indéterminée se lève : ici, en transformant l'expression puis par croissance comparée et composition.`}],
    hint, expl };
}

/* 14. Nombre dérivé */
function gNbDer(){
  const a=rint(-1,3), T=pick([1,1,1,2,2,3]);
  const fa=R`\dfrac{f(${a}+h)-f(${a})}{h}`, D=I(a,PINF,'[','[');
  let rhs, opts, hint, expl;
  const der = v => R`$f$ est dérivable en $${a}$ et $f'(${a})=${v}$.`;
  if(T===1){
    const c=rint(-3,4), s=pick([1,-1]), n=pick([1,2]), hn = n===2?'h^2':'h', Xn = n===2?'X^2':'X';
    const term=R`\dfrac{1}{${hn}}\,\mathrm{e}^{-\frac{1}{h}}`;
    rhs = (c!==0 ? `${c}`+(s>0?'+':'-') : (s>0?'':'-')) + term;
    const vals=[...new Set([c+s,0,c-s,c+2,c-2])].filter(v=>v!==c).slice(0,2);
    opts=[{t:der(c), ok:true},
      ...vals.map(v=>({t:der(v), why:R`Le terme $${term}$ tend vers $0$ : le taux d'accroissement tend vers $${c}$.`})),
      {t:R`$f$ n'est pas dérivable en $${a}$, car $\dfrac{1}{${hn}}\to+\infty$.`, why:R`On a une forme « $\infty\times0$ » : l'exponentielle l'emporte et le produit tend vers $0$.`}];
    hint=R`Pose $X=\dfrac1h$. Que devient $${term}$ quand $h\to0^+$ ?`;
    expl=R`Posons $X=\dfrac1h$ : quand $h\to0^+$, $X\to+\infty$ et $${term}=${Xn}\mathrm{e}^{-X}=\dfrac{${Xn}}{\mathrm{e}^{X}}$, qui tend vers $0$ par croissance comparée. Le taux d'accroissement tend donc vers le réel $${c}$ : $f$ est dérivable en $${a}$ et $f'(${a})=${c}$.`;
  } else if(T===2){
    const c=nz(-3,4);
    rhs=R`\left(h${sg(c)}\right)\mathrm{e}^{h}`;
    opts=[{t:der(c), ok:true},
      {t:der(c+1), why:R`$\mathrm{e}^{h}$ tend vers $\mathrm{e}^{0}=1$ et $h$ tend vers $0$ : le taux tend vers $${c}\times1=${c}$.`},
      {t:der(cx(c,R`\mathrm{e}`)), why:R`$\mathrm{e}^{h}$ tend vers $\mathrm{e}^{0}=1$, pas vers $\mathrm{e}$.`},
      {t:R`$f$ n'est pas dérivable en $${a}$.`, why:R`Le taux d'accroissement a une limite finie : $f$ est dérivable en $${a}$.`}];
    hint=R`Il n'y a pas de forme indéterminée : cherche la limite de chaque facteur quand $h\to0$.`;
    expl=R`Quand $h\to0$, $h${sg(c)}\to ${c}$ et $\mathrm{e}^{h}\to\mathrm{e}^{0}=1$ (continuité de $\exp$). Le taux d'accroissement tend donc vers le réel $${c}$ : $f$ est dérivable en $${a}$ et $f'(${a})=${c}$.`;
  } else {
    const c=rint(-3,4);
    rhs=(c!==0?`${c}+`:'')+R`\dfrac{1}{\sqrt{h}}`;
    opts=[{t:R`$f$ n'est pas dérivable en $${a}$ : le taux d'accroissement tend vers $+\infty$.`, ok:true},
      {t:der(c), why:R`$\dfrac{1}{\sqrt h}$ tend vers $+\infty$ quand $h\to0^+$, pas vers $0$.`},
      {t:der(c+1), why:R`$\dfrac{1}{\sqrt h}$ ne tend pas vers $1$ : il tend vers $+\infty$.`},
      {t:der(PINF), why:R`Un nombre dérivé est un nombre réel : une limite infinie signifie que $f$ n'est pas dérivable.`}];
    hint=R`Un nombre dérivé est la limite <b>finie</b> du taux d'accroissement.`;
    expl=R`Quand $h\to0^+$, $\sqrt h\to0^+$ donc $\dfrac{1}{\sqrt h}\to+\infty$ : le taux d'accroissement tend vers $+\infty$, qui n'est pas un réel. $f$ n'est donc pas dérivable en $${a}$ (la courbe admet une tangente verticale en ce point).`;
  }
  return { theme:'Nombre dérivé',
    q:R`<p>Soit $f$ une fonction définie sur $${D}$. Pour tout réel $h>0$, on donne :</p><p>$$${fa}=${rhs}.$$</p><p>Que peut-on conclure ?</p>`,
    opts, hint, expl };
}

/* racine de 1-e^{-kx} ou de e^{kx}-1, partagée par les questions 15 et 16 */
function gRoot(s){
  const {v,k}=s, kS = k===1 ? '' : `${k}`;
  if(v===1){ const w=cx(-k); return {v,k,kS,w,ew:E(w),u:R`1-\mathrm{e}^{${w}}`,upT:R`${kS}\mathrm{e}^{${w}}`}; }
  const w=cx(k); return {v,k,kS,w,ew:E(w),u:R`\mathrm{e}^{${w}}-1`,upT:R`${kS}\mathrm{e}^{${w}}`};
}

/* 15. Ensemble de définition */
function gDef(s){
  const F=gRoot(s), {w,ew,u}=F, D=R`\left[0\,;+\infty\right[`;
  const opts = F.v===1 ? [
      {t:R`$x\geqslant0\Rightarrow ${w}\leqslant0\Rightarrow ${ew}\leqslant1\Rightarrow ${u}\geqslant0$.`, ok:true},
      {t:R`$${ew}>0$, donc $${u}>0$.`, why:R`$${ew}>0$ donne seulement $${u}<1$.`},
      {t:R`$x\geqslant0\Rightarrow ${ew}\geqslant1\Rightarrow ${u}\geqslant0$.`, why:R`Pour $x\geqslant0$, on a $${ew}\leqslant1$ ; et $${ew}\geqslant1$ donnerait $${u}\leqslant0$.`},
      {t:R`Une racine carrée est toujours définie sur $${D}$.`, why:R`$\sqrt{u}$ est définie quand $u\geqslant0$ : c'est l'expression sous la racine qu'il faut étudier.`}]
    : [
      {t:R`$x\geqslant0\Rightarrow ${w}\geqslant0\Rightarrow ${ew}\geqslant1\Rightarrow ${u}\geqslant0$.`, ok:true},
      {t:R`$${ew}>0$, donc $${u}>0$.`, why:R`$${ew}>0$ donne seulement $${u}>-1$.`},
      {t:R`$x\geqslant0\Rightarrow ${ew}\leqslant1\Rightarrow ${u}\geqslant0$.`, why:R`Pour $x\geqslant0$, on a $${ew}\geqslant1$ ; et $${ew}\leqslant1$ donnerait $${u}\leqslant0$.`},
      {t:R`Une racine carrée est toujours définie sur $${D}$.`, why:R`$\sqrt{u}$ est définie quand $u\geqslant0$ : c'est l'expression sous la racine qu'il faut étudier.`}];
  const expl = F.v===1
    ? R`Si $x\geqslant0$, alors $${w}\leqslant0$, donc $${ew}\leqslant\mathrm{e}^{0}=1$ (exponentielle croissante), d'où $${u}\geqslant0$. La racine est donc bien définie sur $${D}$.`
    : R`Si $x\geqslant0$, alors $${w}\geqslant0$, donc $${ew}\geqslant\mathrm{e}^{0}=1$ (exponentielle croissante), d'où $${u}\geqslant0$. La racine est donc bien définie sur $${D}$.`;
  return { theme:'Ensemble de définition',
    q:R`<p>On considère $f(x)=\sqrt{${u}}$. Quelle justification prouve que $f$ est bien définie sur $${D}$ ?</p>`,
    opts, hint:R`$\sqrt{u(x)}$ existe si et seulement si $u(x)\geqslant0$. Compare $${ew}$ à $1$ quand $x\geqslant0$.`, expl };
}

/* 16. Dérivée de la racine */
function gDerSqrt(s){
  const F=gRoot(s), {u,upT,ew}=F;
  const simp = F.k%2===0 ? R`=\dfrac{${F.k/2===1?'':F.k/2}${ew}}{\sqrt{${u}}}` : '';
  const ans = F.k%2===0 ? R`\dfrac{${F.k/2===1?'':F.k/2}${ew}}{\sqrt{${u}}}` : R`\dfrac{${upT}}{2\sqrt{${u}}}`;
  const signWhy = F.v===1
    ? R`$u'(x)=0-\left(-${upT}\right)=${upT}$ : les deux signes moins se compensent.`
    : R`$u'(x)=${upT}$ est positif : il n'y a pas de signe moins.`;
  return { theme:'Dérivées',
    q:R`<p>Avec $f(x)=\sqrt{${u}}$, quelle est l'expression de $f'(x)$ pour $x>0$ ?</p>`,
    opts:[
      {t:R`$f'(x)=${ans}$`, ok:true},
      {t:R`$f'(x)=\dfrac{-${upT}}{2\sqrt{${u}}}$`, why:signWhy},
      {t:R`$f'(x)=\dfrac{1}{2\sqrt{${u}}}$`, why:R`$(\sqrt u)'=\dfrac{u'}{2\sqrt u}$ : il manque $u'$ au numérateur.`},
      {t:R`$f'(x)=\dfrac{${upT}}{\sqrt{${u}}}$`, why:R`Il manque le facteur $2$ de la formule $\dfrac{u'}{2\sqrt u}$.`}],
    hint:R`Pose $u(x)=${u}$ et calcule $u'(x)$ avec soin.`,
    expl:R`<p>J'applique les formules du cours $\left(\sqrt{u}\right)'=\dfrac{u'}{2\sqrt{u}}$ et $\left(\mathrm{e}^{u}\right)'=u'\mathrm{e}^{u}$.</p><p>Pour tout réel $x>0$ :</p>$$f'(x)=${F.v===1?R`\dfrac{-\left(-${F.k}\right)${ew}}{2\sqrt{${u}}}=`:''}${F.k%2===0?R`\dfrac{${upT}}{2\sqrt{${u}}}=\boxed{${ans}}`:R`\boxed{\dfrac{${upT}}{2\sqrt{${u}}}}`}$$`};
}

/* ===== Questions ajoutées : cours, étude de fonction, lecture graphique ===== */
const poly2 = (a,b,c) => { let s = a===1 ? 'x^2' : a===-1 ? '-x^2' : `${a}x^2`; if(b) s += st(b); if(c) s += sg(c); return s; };

/* C1. Vérification de toutes les formules de dérivation du cours (une ligne par formule) */
const FORMULES = [
  { f:R`(u+v)'`, ok:R`u'+v'`, d:[R`u'v+uv'`, R`u'v'`, R`u'+v`] },
  { f:R`(uv)'`, ok:R`u'v+uv'`, d:[R`u'v'`, R`u'v-uv'`, R`u'+v'`] },
  { f:R`\left(\dfrac{u}{v}\right)'`, ok:R`\dfrac{u'v-uv'}{v^2}`, d:[R`\dfrac{uv'-u'v}{v^2}`, R`\dfrac{u'v+uv'}{v^2}`, R`\dfrac{u'}{v'}`] },
  { f:R`\left(\dfrac{1}{v}\right)'`, ok:R`-\dfrac{v'}{v^2}`, d:[R`\dfrac{1}{v'}`, R`\dfrac{v'}{v^2}`, R`-\dfrac{1}{v^2}`] },
  { f:R`\left(v\circ u\right)'`, ok:R`u'\times v'\circ u`, d:[R`v'\circ u`, R`v'\circ u'`, R`u'\times v\circ u`] },
  { f:R`\left(u^n\right)'`, ok:R`nu'u^{n-1}`, d:[R`nu^{n-1}`, R`n\left(u'\right)^{n-1}`, R`u'u^{n-1}`] },
  { f:R`\left(\mathrm{e}^{u}\right)'`, ok:R`u'\mathrm{e}^{u}`, d:[R`\mathrm{e}^{u}`, R`\mathrm{e}^{u'}`, R`u\,\mathrm{e}^{u-1}`] },
  { f:R`\left(\sqrt{u}\right)'`, ok:R`\dfrac{u'}{2\sqrt{u}}`, d:[R`\dfrac{1}{2\sqrt{u}}`, R`\dfrac{u'}{\sqrt{u}}`, R`\sqrt{u'}`] } ];
function gFormule(){
  return { theme:'Cours',
    q:R`<p>$u$ et $v$ sont deux fonctions dérivables. Pour chaque ligne, choisis la formule du cours, puis valide.</p>`,
    parts: FORMULES.map(F=>({ label:m(F.f+'='), ch:[{t:m(F.ok), ok:true}, ...shuffle(F.d.slice()).slice(0,2).map(t=>({t:m(t)}))] })),
    hint:`Pour chaque formule, pense à un exemple simple dont tu connais la dérivée et vérifie dessus.`,
    expl:`Les formules du cours :</p><p>` + FORMULES.map(F=>m(R`${F.f}=${F.ok}`)).join(' &nbsp;;&nbsp; ') };
}

/* C2. Définition d'une fonction croissante */
function gDefCroiss(){
  return { theme:'Cours',
    q:R`<p>Soit $f$ une fonction définie sur un intervalle $I$. Quelle est la définition de « $f$ est croissante sur $I$ » ?</p>`,
    opts:[
      {t:R`Pour tous réels $a$ et $b$ de $I$, si $a<b$ alors $f(a)\leqslant f(b)$.`, ok:true},
      {t:R`Pour tous réels $a$ et $b$ de $I$, si $a<b$ alors $f(a)\geqslant f(b)$.`, why:`C'est la définition d'une fonction décroissante : elle renverse l'ordre.`},
      {t:R`Il existe deux réels $a<b$ de $I$ tels que $f(a)\leqslant f(b)$.`, why:`Deux valeurs ne suffisent pas : il faut que ce soit vrai pour tous les réels $a<b$ de $I$.`},
      {t:R`Pour tout réel $x$ de $I$, $f'(x)\geqslant0$.`, why:`C'est un théorème du cours, valable seulement si $f$ est dérivable : ce n'est pas la définition.`}],
    hint:`Une fonction croissante conserve l'ordre.`,
    expl:R`$f$ est croissante sur $I$ signifie que, pour tous réels $a$ et $b$ de $I$, si $a<b$ alors $f(a)\leqslant f(b)$ : $f$ conserve l'ordre.`};
}

/* polynôme du second degré à racines entières, partagé par les questions de signe, d'asymptotes et de dérivée */
function gPoly(c){
  const {p,q,s}=c, b=-(p+q), cc=p*q, P=poly2(1,b,cc), ex=E(cx(s));
  return {p,q,s,b,cc,P,ex,f:R`${ex}\left(${P}\right)`};
}

/* C3. Signe de e^{sx}(x^2+bx+c) */
function gSignPoly(c){
  const F=gPoly(c), {p,q,P,ex}=F, d=(q-p)*(q-p);
  return { theme:'Étude de fonction',
    q:R`<p>On considère $f$ définie sur $\mathbb{R}$ par $f(x)=${F.f}$.</p><p>Sur quel ensemble a-t-on $f(x)\geqslant0$ ?</p>`,
    opts:[
      {t:m(R`\left]-\infty\,;${p}\right]\cup\left[${q}\,;+\infty\right[`), ok:true},
      {t:m(R`\left[${p}\,;${q}\right]`), why:`Un trinôme est du signe de $a$ à l'extérieur des racines ; ici $a=1>0$.`},
      {t:m(R`\mathbb{R}`), why:R`$${ex}>0$ ne donne pas le signe du produit : il faut aussi le signe de $${P}$.`},
      {t:m(R`\left]-\infty\,;${-q}\right]\cup\left[${-p}\,;+\infty\right[`), why:R`Les racines de $${P}$ sont $${p}$ et $${q}$ : vérifie en remplaçant $x$ par ces valeurs.`}],
    hint:R`Une exponentielle est strictement positive : $f(x)$ est du signe de $${P}$.`,
    expl:R`Pour tout réel $x$, $${ex}>0$, donc $f(x)$ est du signe de $${P}$. Son discriminant vaut $\Delta=${d}>0$ et ses racines sont $${p}$ et $${q}$. Le trinôme est du signe de $a=1$, donc positif, à l'extérieur des racines : $f(x)\geqslant0$ sur $\left]-\infty\,;${p}\right]\cup\left[${q}\,;+\infty\right[$.`};
}

/* C4. Asymptotes de e^{sx}(x^2+bx+c) */
function gAsymPoly(c){
  const F=gPoly(c), {p,q,s,P,ex}=F;
  const zero = s<0 ? PINF : MINF, inf = s<0 ? MINF : PINF;
  const BR=R`\left.\begin{aligned}`, ER=R`\end{aligned}\right\}`, cf=n=>n===1?'+':n===-1?'-':sg(n);
  const fac=R`1${F.b>0?'+':'-'}\dfrac{${Math.abs(F.b)}}{x}${F.cc>0?'+':'-'}\dfrac{${Math.abs(F.cc)}}{x^2}`;
  const croiss = s<0 ? R`$f(x)=\dfrac{x^2}{\mathrm{e}^{x}}${F.b?R`${sg(F.b)}\dfrac{x}{\mathrm{e}^{x}}`:''}${F.cc?R`${sg(F.cc)}\dfrac{1}{\mathrm{e}^{x}}`:''}$`
                     : R`$f(x)=x^2\mathrm{e}^{x}${F.b?R`${sg(F.b)}x\mathrm{e}^{x}`:''}${F.cc?R`${sg(F.cc)}\mathrm{e}^{x}`:''}$`;
  return { theme:'Étude de fonction',
    q:R`<p>On considère $f$ définie sur $\mathbb{R}$ par $f(x)=${F.f}$.</p><p>Quelles sont les asymptotes à la courbe $\mathcal{C}_f$ ?</p>`,
    opts:[
      {t:R`Une seule : la droite d'équation $y=0$, en $${zero}$.`, ok:true},
      {t:R`La droite d'équation $y=0$, en $-\infty$ et en $+\infty$.`, why:R`En $${inf}$, $${ex}\to+\infty$ et $${P}\to+\infty$ : par produit, $f(x)\to+\infty$.`},
      {t:R`Les droites d'équations $x=${p}$ et $x=${q}$.`, why:R`$f$ est définie et continue sur $\mathbb{R}$ : il n'y a pas d'asymptote verticale. En $${p}$ et $${q}$, $f$ s'annule.`},
      {t:R`Aucune : en $${zero}$, on obtient une forme indéterminée.`, why:`Une forme indéterminée se lève : ici, par croissance comparée.`}],
    hint:R`Cherche les limites en $-\infty$ et en $+\infty$. Une forme indéterminée avec une exponentielle se lève par croissance comparée.`,
    expl:R`<p><b>En $${inf}$.</b> Pour tout réel $x$ non nul, $${P}=x^2\left(${fac}\right)$.</p>$$${BR}\lim_{x\to${inf}}x^2&=+\infty\\ \lim_{x\to${inf}}${fac}&=1${ER}\ \text{Par produit :}\ \lim_{x\to${inf}}${P}=+\infty$$${s<0 ? R`$$${BR}&\lim_{x\to-\infty}-x=+\infty\\ &\lim_{X\to+\infty}\mathrm{e}^{X}=+\infty${ER}\ \text{Par composition :}\ \lim_{x\to-\infty}\mathrm{e}^{-x}=+\infty$$` : R`<p>De plus, $\lim\limits_{x\to+\infty}\mathrm{e}^{x}=+\infty$.</p>`}<p>Par produit, $\lim\limits_{x\to${inf}}f(x)=+\infty$ : pas d'asymptote horizontale en $${inf}$.</p>${s<0
 ? R`<p><b>En $+\infty$.</b> Pour tout réel $x$, $f(x)=\dfrac{x^2}{\mathrm{e}^{x}}${cf(F.b)}\dfrac{x}{\mathrm{e}^{x}}${F.cc>0?'+':'-'}\dfrac{${Math.abs(F.cc)}}{\mathrm{e}^{x}}$.</p><p>D'après les croissances comparées, $\lim\limits_{x\to+\infty}\dfrac{\mathrm{e}^{x}}{x^2}=+\infty$ et $\lim\limits_{x\to+\infty}\dfrac{\mathrm{e}^{x}}{x}=+\infty$, donc par quotient $\lim\limits_{x\to+\infty}\dfrac{x^2}{\mathrm{e}^{x}}=0$ et $\lim\limits_{x\to+\infty}\dfrac{x}{\mathrm{e}^{x}}=0$.</p><p>De plus $\lim\limits_{x\to+\infty}\mathrm{e}^{x}=+\infty$, donc $\lim\limits_{x\to+\infty}\dfrac{${Math.abs(F.cc)}}{\mathrm{e}^{x}}=0$.</p>`
 : R`<p><b>En $-\infty$.</b> Pour tout réel $x$, $f(x)=x^2\mathrm{e}^{x}${cf(F.b)}x\mathrm{e}^{x}${cf(F.cc)}\mathrm{e}^{x}$.</p><p>D'après les croissances comparées, $\lim\limits_{x\to-\infty}x^2\mathrm{e}^{x}=0$ et $\lim\limits_{x\to-\infty}x\mathrm{e}^{x}=0$. De plus $\lim\limits_{x\to-\infty}\mathrm{e}^{x}=0$.</p>`}<p>Par somme, $\lim\limits_{x\to${zero}}f(x)=0$ : la droite d'équation $y=0$ est asymptote horizontale à $\mathcal{C}_f$ en $${zero}$.</p><p>$f$ est définie et continue sur $\mathbb{R}$ : $\mathcal{C}_f$ n'admet pas d'asymptote verticale.</p><p><b>Conclusion :</b> $\mathcal{C}_f$ admet une seule asymptote, la droite d'équation $y=0$, en $${zero}$.</p>`};
}

/* C5. Dérivée de e^{sx}(x^2+bx+c) */
function gDerPoly(c){
  const F=gPoly(c), {s,b,cc,P,ex}=F;
  const ok=poly2(s, s*b+2, s*cc+b), sgnErr=poly2(-s, -s*b+2, -s*cc+b);
  const up = s<0 ? R`-\mathrm{e}^{-x}` : R`\mathrm{e}^{x}`;
  return { theme:'Dérivées',
    q:R`<p>On considère $f$ définie et dérivable sur $\mathbb{R}$ par $f(x)=${F.f}$.</p><p>Quelle est l'expression de $f'(x)$ ?</p>`,
    opts:[
      {t:m(R`f'(x)=\left(${ok}\right)${ex}`), ok:true},
      {t:m(R`f'(x)=\left(${lin(2,b)}\right)${ex}`), why:R`$(uv)'=u'v+uv'$ : il manque le terme $u'v$, avec $u(x)=${ex}$.`},
      s<0 ? {t:m(R`f'(x)=\left(${lin(2*s,s*b)}\right)${ex}`), why:`On ne dérive pas un produit en multipliant les dérivées.`}
          : {t:m(R`f'(x)=\left(${poly2(1,b+2,cc)}\right)${ex}`), why:R`En développant $${ex}\left(${lin(2,b)}\right)$, il ne faut pas oublier le terme constant $${b}${ex}$.`},
      {t:m(R`f'(x)=\left(${sgnErr}\right)${ex}`), why:R`Attention au signe : la dérivée de $x\mapsto${ex}$ est $x\mapsto${up}$.`}],
    hint:R`J'applique la formule du cours $(uv)'=u'v+uv'$ avec $u(x)=${ex}$ et $v(x)=${P}$, puis je factorise par $${ex}$.`,
    expl:R`<p>J'applique les formules du cours $(uv)'=u'v+uv'$ et $\left(\mathrm{e}^{u}\right)'=u'\mathrm{e}^{u}$.</p><p>Pour tout réel $x$ :</p>$$\begin{aligned}f'(x)&=${s<0?'-':''}${ex}\left(${P}\right)+${ex}\left(${lin(2,b)}\right)\\ &=${ex}\left(${s<0?poly2(-1,-b,-cc):P}+2x${sg(b)}\right)\\ &=\boxed{\left(${ok}\right)${ex}}\end{aligned}$$`};
}

/* C6. Dérivée de (ax+b)e^{w(x)}, w du premier ou du second degré */
function gDerLin(){
  const a=rint(1,3), b=nz(-3,3), k=pick([-3,-2,-1,2,3]), mm=rint(-3,3), deg2=Math.random()<.5;
  const co=n=>n===1?'':n===-1?'-':`${n}`, u=lin(a,b);
  const w = deg2 ? poly2(k,0,mm) : lin(k,mm), ex=E(w);
  const wp = deg2 ? cx(2*k) : `${k}`;                         /* w'(x) */
  const vp = deg2 ? R`${cx(2*k)}\,${ex}` : R`${co(k)}${ex}`;     /* v'(x) = w'(x) e^{w(x)} */
  const ok   = deg2 ? poly2(2*k*a, 2*k*b, a) : lin(k*a, a+k*b);
  const prod = deg2 ? R`${cx(2*k*a)}\,${ex}` : R`${co(a*k)}${ex}`;
  const miss = deg2 ? poly2(2*k*a, 2*k*b, 0) : lin(k*a, k*b);
  const dev  = deg2 ? R`\left(${a}${st(2*k*a,'x^2')}${st(2*k*b)}\right)${ex}` : R`\left(${a}${st(k*a)}${sg(k*b)}\right)${ex}`;
  return { theme:'Dérivées',
    q:R`<p>On considère $f$ définie et dérivable sur $\mathbb{R}$ par $f(x)=\left(${u}\right)${ex}$.</p><p>Quelle est l'expression de $f'(x)$ ?</p>`,
    opts:[
      {t:m(R`f'(x)=\left(${ok}\right)${ex}`), ok:true},
      {t:m(R`f'(x)=${prod}`), why:`On ne dérive pas un produit en multipliant les dérivées.`},
      {t:m(R`f'(x)=\left(${miss}\right)${ex}`), why:R`$(uv)'=u'v+uv'$ : il manque le terme $u'v=${co(a)}${ex}$.`},
      {t:m(R`f'(x)=\left(${lin(a,a+b)}\right)${ex}`), why:R`La dérivée de $x\mapsto${ex}$ est $x\mapsto${vp}$ : il ne faut pas oublier le facteur $${wp}$.`}],
    hint:R`J'applique les formules du cours $(uv)'=u'v+uv'$ et $\left(\mathrm{e}^{w}\right)'=w'\mathrm{e}^{w}$.`,
    expl:R`<p>J'applique les formules du cours $(uv)'=u'v+uv'$ et $\left(\mathrm{e}^{u}\right)'=u'\mathrm{e}^{u}$.</p><p>Pour tout réel $x$ :</p>$$\begin{aligned}f'(x)&=${co(a)}${ex}+\left(${u}\right)\times${deg2?R`\left(${cx(2*k)}\,${ex}\right)`:R`\left(${co(k)}${ex}\right)`}\\ &=${dev}\\ &=\boxed{\left(${ok}\right)${ex}}\end{aligned}$$`};
}

/* C7. Variations de a x e^{-kx} */
function gVarXexp(){
  const a=rint(1,4), k=rint(1,3), aS = a===1 ? '' : `${a}`;
  const ex=E(cx(-k)), xm1=fr(1,k);
  const M = a%k===0 ? (a/k===1 ? R`\mathrm{e}^{-1}` : R`${a/k}\mathrm{e}^{-1}`) : R`${fr(a,k)}\mathrm{e}^{-1}`;
  const tab = (inc, v, w) => inc ? R`$f$ est croissante sur $\left[0\,;${xm1}\right]$, décroissante sur $\left[${xm1}\,;+\infty\right[$ ; son maximum vaut $${v}$.`
                                 : R`$f$ est décroissante sur $\left[0\,;${xm1}\right]$, croissante sur $\left[${xm1}\,;+\infty\right[$ ; son minimum vaut $${v}$.`;
  return { theme:'Variations',
    q:R`<p>On considère $f$ définie sur $\left[0\,;+\infty\right[$ par $f(x)=${aS}x\,${ex}$.</p><p>On admet que pour tout réel $x\geqslant0$, $f'(x)=${aS}\left(1${st(-k)}\right)${ex}$. Que peut-on dire des variations de $f$ ?</p>`,
    opts:[
      {t:tab(true, M), ok:true},
      {t:tab(false, M), why:R`Pour $0\leqslant x<${xm1}$, on a $1${st(-k)}>0$, donc $f'(x)>0$ : $f$ commence par croître.`},
      {t:R`$f$ est croissante sur $\left[0\,;+\infty\right[$, car une exponentielle est strictement positive.`, why:R`Le signe de $f'(x)$ dépend aussi du facteur $1${st(-k)}$, qui change de signe.`},
      {t:tab(true, fr(a,k)), why:R`$f\left(${xm1}\right)=${a}\times ${xm1}\times\mathrm{e}^{-1}$ : il ne faut pas oublier l'exponentielle.`}],
    hint:R`$${ex}>0$ et $${a}>0$ : $f'(x)$ est du signe de $1${st(-k)}$.`,
    expl:R`$${ex}>0$ et $${a}>0$, donc $f'(x)$ est du signe de $1${st(-k)}$, positif si et seulement si $x\leqslant ${xm1}$. $f$ est croissante sur $\left[0\,;${xm1}\right]$ et décroissante sur $\left[${xm1}\,;+\infty\right[$. Son maximum vaut $f\left(${xm1}\right)=${M}$. De plus $f(0)=0$ et, par croissance comparée, $\lim\limits_{x\to+\infty}f(x)=0$.`};
}

/* C8. Limite en +inf de la racine */
function gLimRoot(s){
  const BR=R`\left.\begin{aligned}`, ER=R`\end{aligned}\right\}`;
  const F=gRoot(s), {w,ew,u}=F;
  if(F.v===1) return { theme:'Limites',
    q:R`<p>Avec $f(x)=\sqrt{${u}}$ sur $\left[0\,;+\infty\right[$, que vaut $\displaystyle\lim_{x\to+\infty}f(x)$ ?</p>`,
    opts:[
      {t:m('1'), ok:true},
      {t:m('0'), why:R`C'est $${ew}$ qui tend vers $0$ ; $${u}$ tend vers $1$.`},
      {t:m(PINF), why:R`$${w}\to-\infty$, donc $${ew}\to0$ : l'expression sous la racine reste bornée.`},
      {t:`Pas de limite : c'est une forme indéterminée.`, why:`Il n'y a pas de forme indéterminée : chaque étape se fait par composition et somme.`}],
    hint:R`Cherche d'abord la limite de $${ew}$ par composition.`,
    expl:R`$$${BR}&\lim_{x\to+\infty}${w}=-\infty\\ &\lim_{X\to-\infty}\mathrm{e}^{X}=0${ER}\ \text{Par composition :}\ \lim_{x\to+\infty}${ew}=0$$<p>Donc par somme, $\lim\limits_{x\to+\infty}${u}=1$.</p><p>Comme $\lim\limits_{X\to1}\sqrt{X}=1$, par composition $\boxed{\lim\limits_{x\to+\infty}f(x)=1}$.</p>`};
  return { theme:'Limites',
    q:R`<p>Avec $f(x)=\sqrt{${u}}$ sur $\left[0\,;+\infty\right[$, que vaut $\displaystyle\lim_{x\to+\infty}f(x)$ ?</p>`,
    opts:[
      {t:m(PINF), ok:true},
      {t:m('1'), why:R`$${ew}$ tend vers $+\infty$ (pas vers $0$) : l'expression sous la racine aussi.`},
      {t:m('0'), why:R`$${w}\to+\infty$, donc $${ew}\to+\infty$.`},
      {t:`Pas de limite : c'est une forme indéterminée.`, why:`Il n'y a pas de forme indéterminée : chaque étape se fait par composition et somme.`}],
    hint:R`Cherche d'abord la limite de $${ew}$ par composition.`,
    expl:R`$$${BR}&\lim_{x\to+\infty}${w}=+\infty\\ &\lim_{X\to+\infty}\mathrm{e}^{X}=+\infty${ER}\ \text{Par composition :}\ \lim_{x\to+\infty}${ew}=+\infty$$<p>Donc par somme, $\lim\limits_{x\to+\infty}${u}=+\infty$.</p><p>Comme $\lim\limits_{X\to+\infty}\sqrt{X}=+\infty$, par composition $\boxed{\lim\limits_{x\to+\infty}f(x)=+\infty}$.</p>`};
}

/* C9. Lecture graphique : nombre dérivé et tangente */
function gTangRead(){
  const T=pick([1,2,3]);
  if(T===1){
    const a=rint(-2,3), y=nz(-4,5);
    return { theme:'Lecture graphique',
      q:R`<p>La courbe $\mathcal{C}_f$ d'une fonction $f$ dérivable admet une tangente parallèle à l'axe des abscisses au point C$\left(${a}\,;${y}\right)$.</p><p>Que vaut $f'(${a})$ ?</p>`,
      opts:[
        {t:m(R`f'(${a})=0`), ok:true},
        {t:m(R`f'(${a})=${y}`), why:R`$${y}$ est l'ordonnée du point : $f(${a})=${y}$. Le nombre dérivé est le coefficient directeur de la tangente.`},
        {t:m(R`f'(${a})=1`), why:`Une droite parallèle à l'axe des abscisses a un coefficient directeur nul.`},
        {t:`On ne peut pas le savoir sans l'expression de $f$.`, why:`Le nombre dérivé est le coefficient directeur de la tangente, qu'on connaît ici.`}],
      hint:`$f'(a)$ est le coefficient directeur de la tangente à $\\mathcal{C}_f$ au point d'abscisse $a$.`,
      expl:R`$f'(${a})$ est le coefficient directeur de la tangente à $\mathcal{C}_f$ au point d'abscisse $${a}$. Cette tangente est parallèle à l'axe des abscisses : son coefficient directeur est nul, donc $f'(${a})=0$.`};
  }
  if(T===2){
    const n=rint(1,3), en=ev(n);
    return { theme:'Lecture graphique',
      q:R`<p>La tangente à la courbe $\mathcal{C}_f$ au point A$\left(\dfrac12\,;0\right)$ passe par le point B$\left(1\,;${en}\right)$.</p><p>Que vaut $f'\left(\dfrac12\right)$ ?</p>`,
      opts:[
        {t:m(R`2${en}`), ok:true},
        {t:m(R`\dfrac{${en}}{2}`), why:R`On divise par $x_{\mathrm{B}}-x_{\mathrm{A}}=\dfrac12$ : cela revient à multiplier par $2$.`},
        {t:m(en), why:R`$${en}$ est la différence des ordonnées ; il faut la diviser par la différence des abscisses, $\dfrac12$.`},
        {t:m(R`\dfrac{1}{2${en}}`), why:R`Le coefficient directeur est $\dfrac{y_{\mathrm{B}}-y_{\mathrm{A}}}{x_{\mathrm{B}}-x_{\mathrm{A}}}$, pas l'inverse.`}],
      hint:R`$f'\left(\frac12\right)$ est le coefficient directeur de la tangente $(\mathrm{AB})$ : $\dfrac{y_{\mathrm{B}}-y_{\mathrm{A}}}{x_{\mathrm{B}}-x_{\mathrm{A}}}$.`,
      expl:R`$f'\left(\frac12\right)$ est le coefficient directeur de la tangente $(\mathrm{AB})$ : $\dfrac{y_{\mathrm{B}}-y_{\mathrm{A}}}{x_{\mathrm{B}}-x_{\mathrm{A}}}=\dfrac{${en}-0}{1-\frac12}=\dfrac{${en}}{\frac12}=2${en}$.`};
  }
  const xa=rint(-2,2), d=pick([1,2,3,4]), ya=rint(-3,3), dy=nz(-6,6), xb=xa+d, yb=ya+dy;
  return { theme:'Lecture graphique',
    q:R`<p>La tangente à la courbe $\mathcal{C}_f$ au point A$\left(${xa}\,;${ya}\right)$ passe par le point B$\left(${xb}\,;${yb}\right)$.</p><p>Que vaut $f'(${xa})$ ?</p>`,
    opts:[
      {t:m(fr(dy,d)), ok:true},
      {t:m(fr(d,dy)), why:R`Le coefficient directeur est $\dfrac{y_{\mathrm{B}}-y_{\mathrm{A}}}{x_{\mathrm{B}}-x_{\mathrm{A}}}$, pas l'inverse.`},
      {t:m(fr(-dy,d)), why:R`Attention à l'ordre : si on calcule $y_{\mathrm{B}}-y_{\mathrm{A}}$ en haut, il faut $x_{\mathrm{B}}-x_{\mathrm{A}}$ en bas.`},
      {t:m(`${ya}`), why:R`$${ya}$ est l'ordonnée de A, c'est-à-dire $f(${xa})$, pas $f'(${xa})$.`}],
    hint:R`$f'(${xa})$ est le coefficient directeur de la tangente $(\mathrm{AB})$.`,
    expl:R`$f'(${xa})$ est le coefficient directeur de la tangente $(\mathrm{AB})$ : $\dfrac{y_{\mathrm{B}}-y_{\mathrm{A}}}{x_{\mathrm{B}}-x_{\mathrm{A}}}=\dfrac{${yb}-${ya<0?`(${ya})`:ya}}{${xb}-${xa<0?`(${xa})`:xa}}=\dfrac{${dy}}{${d}}=${fr(dy,d)}$.`};
}

/* C10. Courbes de f, f' et f'' */
const FAMS = [
  { f:x=>Math.exp(-x)*(x-1)*(x-2), d1:x=>Math.exp(-x)*(-x*x+5*x-5), d2:x=>Math.exp(-x)*(x*x-7*x+10), xr:[-0.4,6.1], yr:[-0.6,1.15], dx:1, dy:0.5 },
  { f:x=>x*Math.exp(-x), d1:x=>(1-x)*Math.exp(-x), d2:x=>(x-2)*Math.exp(-x), xr:[-0.6,5.1], yr:[-1.2,1.1], dx:1, dy:0.5 },
  { f:x=>x*x*Math.exp(-x), d1:x=>(2*x-x*x)*Math.exp(-x), d2:x=>(x*x-4*x+2)*Math.exp(-x), xr:[-0.6,6.1], yr:[-0.6,1.3], dx:1, dy:0.5 },
  { f:x=>x*x*x/3-x, d1:x=>x*x-1, d2:x=>2*x, xr:[-2.4,2.4], yr:[-2.6,3.2], dx:1, dy:1 } ];
const CSTY = [ {c:'var(--margin)', d:''}, {c:'var(--pen)', d:'8 5'}, {c:'var(--ok)', d:'2 4'} ];
function svgCurves(F, order){
  const W=520, H=330, [x0,x1]=F.xr, [y0,y1]=F.yr;
  const X=x=>((x-x0)/(x1-x0)*W).toFixed(1), Y=y=>(H-(y-y0)/(y1-y0)*H).toFixed(1);
  let g='';
  for(let x=Math.ceil(x0/F.dx)*F.dx; x<=x1; x+=F.dx) g+=`<line x1="${X(x)}" y1="0" x2="${X(x)}" y2="${H}"/>`;
  for(let y=Math.ceil(y0/F.dy)*F.dy; y<=y1+1e-9; y+=F.dy) g+=`<line x1="0" y1="${Y(y)}" x2="${W}" y2="${Y(y)}"/>`;
  let lab='';
  for(let x=Math.ceil(x0/F.dx)*F.dx; x<=x1-0.2; x+=F.dx) if(Math.abs(x)>1e-9) lab+=`<text x="${X(x)}" y="${(+Y(0)+16).toFixed(1)}" text-anchor="middle">${x}</text>`;
  for(let y=Math.ceil(y0/F.dy)*F.dy; y<=y1-0.1; y+=F.dy) if(Math.abs(y)>1e-9) lab+=`<text x="${(+X(0)-6).toFixed(1)}" y="${(+Y(y)+4).toFixed(1)}" text-anchor="end">${String(+y.toFixed(2)).replace('.',',')}</text>`;
  lab+=`<text x="${(+X(0)-6).toFixed(1)}" y="${(+Y(0)+16).toFixed(1)}" text-anchor="end">0</text>`;
  const fns=[F.f,F.d1,F.d2];
  const paths = order.map((fi,ci)=>{ let d=''; for(let i=0;i<=400;i++){ const x=x0+(x1-x0)*i/400, y=Math.max(y0-5,Math.min(y1+5,fns[fi](x))); d+=(i?'L':'M')+X(x)+' '+Y(y); }
    return `<path d="${d}" fill="none" stroke="${CSTY[ci].c}" stroke-width="2.6" ${CSTY[ci].d?`stroke-dasharray="${CSTY[ci].d}"`:''}/>`; }).join('');
  const legend = CSTY.slice(0,order.length).map((s,ci)=>`<span style="display:inline-flex;align-items:center;gap:6px;margin-right:16px"><svg width="34" height="10" aria-hidden="true"><line x1="0" y1="5" x2="34" y2="5" stroke="${s.c}" stroke-width="2.6" ${s.d?`stroke-dasharray="${s.d}"`:''}/></svg>$\\mathcal{C}_${ci+1}$</span>`).join('');
  return `<svg viewBox="-34 -8 ${W+48} ${H+30}" style="width:100%;max-width:560px;display:block;margin:6px 0" role="img" aria-label="Courbes C1 et C2">
    <defs><clipPath id="clipfff"><rect x="0" y="0" width="${W}" height="${H}"/></clipPath>
    <marker id="arrfff" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" fill="var(--ink)"/></marker></defs>
    <g stroke="var(--line)" stroke-width="1">${g}</g>
    <line x1="0" y1="${Y(0)}" x2="${W}" y2="${Y(0)}" stroke="var(--ink)" stroke-width="1.3" marker-end="url(#arrfff)"/>
    <line x1="${X(0)}" y1="${H}" x2="${X(0)}" y2="0" stroke="var(--ink)" stroke-width="1.3" marker-end="url(#arrfff)"/>
    <g fill="var(--muted)" font-size="13" font-family="var(--font-mono)">${lab}</g>
    <g clip-path="url(#clipfff)">${paths}</g></svg><p style="margin:0">${legend}</p>`;
}
function gFFF(){
  const F=pick(FAMS), order=shuffle([0,1]);             /* order[ci] = fonction tracée par la courbe C_{ci+1} (0 : f, 1 : f') */
  const cf=order.indexOf(0)+1, cd=order.indexOf(1)+1;
  return { theme:'Lecture graphique',
    q:R`<p>Les deux courbes représentent une fonction $f$ et sa dérivée $f'$. Quelle association est correcte ?</p>` + svgCurves(F, order),
    opts:[
      {t:R`$f$ : $\mathcal{C}_{${cf}}$ ; $f'$ : $\mathcal{C}_{${cd}}$`, ok:true},
      {t:R`$f$ : $\mathcal{C}_{${cd}}$ ; $f'$ : $\mathcal{C}_{${cf}}$`, why:R`Compare les variations de $\mathcal{C}_{${cd}}$ avec le signe de $\mathcal{C}_{${cf}}$ : ils ne correspondent pas.`}],
    hint:`Une fonction est croissante là où sa dérivée est positive : les extremums de la courbe de $f$ correspondent aux points où la courbe de $f'$ coupe l'axe des abscisses.`,
    expl:R`$\mathcal{C}_{${cf}}$ est croissante exactement là où $\mathcal{C}_{${cd}}$ est au-dessus de l'axe des abscisses, et décroissante là où $\mathcal{C}_{${cd}}$ est en dessous. Ses extremums correspondent aux points où $\mathcal{C}_{${cd}}$ coupe l'axe des abscisses. Donc $f$ : $\mathcal{C}_{${cf}}$ et $f'$ : $\mathcal{C}_{${cd}}$.`};
}

/* C11. Une dérivée simple à calculer (une seule formule du cours) */
function gDerSimple(ts){
  const T=pick(ts);
  const a=rint(2,5), b=nz(-6,6), co=n=>n===1?'':n===-1?'-':`${n}`, u=lin(a,b), bnd=fr(-b,a);
  const Dpos=R`\left]${bnd}\,;+\infty\right[`;
  let D, f, ok, ds, form, expl;
  if(T==='pow'){ const n=rint(2,4); D=R`\mathbb{R}`; f=R`\left(${u}\right)^{${n}}`; form=R`\left(u^n\right)'=nu'u^{n-1}`;
    ok=R`${n*a}\left(${u}\right)^{${n-1===1?'':n-1}}`.replace('^{}','');
    ds=[[R`${n}\left(${u}\right)^{${n-1}}`.replace('^{1}',''), R`Il manque le facteur $u'(x)=${a}$.`],
        [R`${n*a}\left(${u}\right)^{${n}}`, R`L'exposant baisse de $1$ : c'est $u^{n-1}$.`],
        [R`\left(${a}\right)^{${n}}`, R`On ne dérive pas $u^n$ en élevant $u'$ à la puissance $n$.`]];
    expl=R`J'applique la formule du cours $${form}$ avec $u(x)=${u}$ et $u'(x)=${a}$ : $f'(x)=${n}\times${a}\left(${u}\right)^{${n-1}}=${ok}$.`.replace('^{1}',''); }
  else if(T==='sqrt'){ D=Dpos; f=R`\sqrt{${u}}`; form=R`\left(\sqrt{u}\right)'=\dfrac{u'}{2\sqrt{u}}`;
    ok = a%2===0 ? R`\dfrac{${a/2===1?'1':a/2}}{\sqrt{${u}}}` : R`\dfrac{${a}}{2\sqrt{${u}}}`;
    ds=[[R`\dfrac{1}{2\sqrt{${u}}}`, R`Il manque le facteur $u'(x)=${a}$ au numérateur.`],
        [R`\dfrac{${a}}{\sqrt{${u}}}`, `Il manque le facteur $2$ au dénominateur.`],
        [R`\sqrt{${a}}`, `La dérivée d'une racine n'est pas la racine de la dérivée.`]];
    expl=R`J'applique la formule du cours $${form}$ avec $u(x)=${u}$ et $u'(x)=${a}$ : $f'(x)=\dfrac{${a}}{2\sqrt{${u}}}${a%2===0?R`=${ok}`:''}$.`; }
  else if(T==='inv'){ D=Dpos; f=R`\dfrac{1}{${u}}`; form=R`\left(\dfrac{1}{v}\right)'=-\dfrac{v'}{v^2}`;
    ok=R`-\dfrac{${a}}{\left(${u}\right)^2}`;
    ds=[[R`\dfrac{${a}}{\left(${u}\right)^2}`, `Il manque le signe moins.`],
        [R`-\dfrac{1}{\left(${u}\right)^2}`, R`Il manque le facteur $v'(x)=${a}$.`],
        [R`\dfrac{1}{${a}}`, `On ne dérive pas un inverse en inversant la dérivée.`]];
    expl=R`J'applique la formule du cours $${form}$ avec $v(x)=${u}$ et $v'(x)=${a}$ : $f'(x)=${ok}$.`; }
  else if(T==='exp'){ const k=pick([-3,-2,2,3,4]), mm=nz(-3,3), w=lin(k,mm); D=R`\mathbb{R}`; f=R`${a}\,${E(w)}`; form=R`\left(\mathrm{e}^{u}\right)'=u'\mathrm{e}^{u}`;
    ok=R`${a*k}\,${E(w)}`;
    ds=[[R`${a}\,${E(w)}`, R`Il manque le facteur $u'(x)=${k}$.`],
        [R`${a}\,${E(cx(k))}`, R`$\mathrm{e}^{${w}}$ ne se dérive pas en $\mathrm{e}^{${cx(k)}}$ : on garde l'exposant et on multiplie par $u'$.`],
        [R`${a}\left(${w}\right)\mathrm{e}^{${lin(k,mm-1)}}`, R`Confusion avec la dérivée de $x\mapsto x^n$, qui ne s'applique pas à l'exponentielle.`]];
    expl=R`J'applique la formule du cours $${form}$ avec $u(x)=${w}$ et $u'(x)=${k}$ : $f'(x)=${a}\times${k<0?`(${k})`:k}\,${E(w)}=${ok}$.`; }
  else { const p3=nz(-3,3), p2=nz(-5,5), p1=nz(-6,6), p0=nz(-9,9);
    const P = `${cx(p3,'x^3')}${st(p2,'x^2')}${st(p1)}${sg(p0)}`; D=R`\mathbb{R}`; f=P; form=R`\left(u^n\right)'=nu'u^{n-1}`;
    ok=`${cx(3*p3,'x^2')}${st(2*p2)}${sg(p1)}`;
    ds=[[`${cx(3*p3,'x^2')}${st(2*p2)}${sg(p1)}${sg(p0)}`, `La dérivée d'une constante est nulle.`],
        [`${cx(3*p3,'x^2')}${st(p2)}${sg(p1)}`, R`La dérivée de $x\mapsto${cx(p2,'x^2')}$ est $x\mapsto${cx(2*p2)}$ : il manque le facteur $2$.`],
        [`${cx(p3,'x^2')}${st(p2)}${sg(p1)}`, R`La dérivée de $x\mapsto x^n$ est $x\mapsto nx^{n-1}$ : on multiplie par l'exposant $n$.`]];
    expl=R`J'applique la formule du cours $${form}$ terme à terme : $f'(x)=3\times${p3<0?`(${p3})`:p3}x^2+2\times${p2<0?`(${p2})`:p2}x${sg(p1)}=${ok}$.`; }
  return { theme:'Dérivées',
    q:R`<p>On considère la fonction $f$ définie et dérivable sur $${D}$ par $f(x)=${f}$.</p><p>Calculer $f'(x)$.</p>`,
    opts:[{t:m(R`f'(x)=${ok}`), ok:true}, ...ds.map(([t,why])=>({t:m(R`f'(x)=${t}`), why}))],
    hint:R`J'applique la formule du cours $${form}$.`,
    expl};
}

/* C12. Lecture graphique de nombres dérivés (comme l'exercice 3 de l'interrogation) */
function mkTang(){
  for(;;){
    const xA=rint(-1,2), yA=rint(-2,3), [mn,md]=pick([[-3,1],[-2,1],[-3,2],[-1,1],[-1,2],[1,2],[1,1],[3,2],[2,1],[3,1]]);
    const d=pick([-3,-2,-1,1,2,3]), dx=pick([1,1,-1])*md*(md===1?pick([1,2]):1);
    const mv=mn/md, a=mv/(2*d), xC=xA-d, yC=yA-a*d*d, xB=xA+dx, yB=yA+mv*dx;
    if(xB<-4||xB>5||yB<-4||yB>5||yC<-4||yC>5||xC<-4||xC>5||Math.abs(a)<0.25) continue;
    if([[xA,yA],[xB,yB]].some(([x,y])=>(x===1&&y===0)||(x===0&&y===1)||(x===0&&y===0))) continue;   /* ne pas masquer les graduations */
    return {xA,yA,mn,md,mv,a,xC,yC,xB,yB,dx};
  }
}
function svgTang(t){
  const W=440, H=440, x0=-4.5, x1=5.5, y0=-4.5, y1=5.5;
  const X=x=>((x-x0)/(x1-x0)*W).toFixed(1), Y=y=>(H-(y-y0)/(y1-y0)*H).toFixed(1);
  const f=x=>t.a*(x-t.xC)*(x-t.xC)+t.yC, T=x=>t.yA+t.mv*(x-t.xA);
  let g='', d='';
  for(let k=-4;k<=5;k++) g+=`<line x1="${X(k)}" y1="0" x2="${X(k)}" y2="${H}"/><line x1="0" y1="${Y(k)}" x2="${W}" y2="${Y(k)}"/>`;
  for(let i=0;i<=300;i++){ const x=x0+(x1-x0)*i/300, y=Math.max(y0-3,Math.min(y1+3,f(x))); d+=(i?'L':'M')+X(x)+' '+Y(y); }
  const cross=(x,y)=>`<path d="M${+X(x)-5} ${+Y(y)-5}l10 10m0 -10l-10 10" stroke="var(--ink)" stroke-width="2" fill="none"/>`;
  const below=t.a>0, right=below===(t.mv>0);
  const lab=(x,y,n)=>`<text x="${+X(x)+(right?9:-9)}" y="${+Y(y)+(below?18:-8)}" text-anchor="${right?'start':'end'}">${n}</text>`;
  return `<svg viewBox="-6 -6 ${W+12} ${H+12}" style="width:100%;max-width:440px;display:block;margin:6px 0" role="img" aria-label="Courbe de f, tangente en A passant par B, tangente horizontale en C">
    <defs><clipPath id="cliptg"><rect x="0" y="0" width="${W}" height="${H}"/></clipPath>
    <marker id="arrtg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" fill="var(--ink)"/></marker></defs>
    <g stroke="var(--line)" stroke-width="1">${g}</g>
    <line x1="0" y1="${Y(0)}" x2="${W}" y2="${Y(0)}" stroke="var(--ink)" stroke-width="1.3" marker-end="url(#arrtg)"/>
    <line x1="${X(0)}" y1="${H}" x2="${X(0)}" y2="0" stroke="var(--ink)" stroke-width="1.3" marker-end="url(#arrtg)"/>
    <g fill="var(--muted)" font-size="13" font-family="var(--font-mono)"><text x="${X(1)}" y="${+Y(0)+16}" text-anchor="middle">1</text><text x="${+X(0)-7}" y="${+Y(1)+4}" text-anchor="end">1</text><text x="${+X(0)-7}" y="${+Y(0)+16}" text-anchor="end">0</text></g>
    <g clip-path="url(#cliptg)">
      <line x1="${X(x0)}" y1="${Y(T(x0))}" x2="${X(x1)}" y2="${Y(T(x1))}" stroke="var(--ok)" stroke-width="1.8"/>
      <line x1="${X(t.xC-0.9)}" y1="${Y(t.yC)}" x2="${X(t.xC+0.9)}" y2="${Y(t.yC)}" stroke="var(--ok)" stroke-width="1.8" stroke-dasharray="5 4"/>
      <path d="${d}" fill="none" stroke="var(--margin)" stroke-width="2.6"/>
      ${cross(t.xA,t.yA)}${cross(t.xB,t.yB)}${cross(t.xC,t.yC)}
      <g fill="var(--ink)" font-size="16" font-weight="700">${lab(t.xA,t.yA,'A')}${lab(t.xB,t.yB,'B')}<text x="${X(t.xC)}" y="${+Y(t.yC)+(below?20:-10)}" text-anchor="middle">C</text></g>
    </g></svg>`;
}
const tangIntro = t => R`<p>On donne la courbe $\mathcal{C}_f$ d'une fonction $f$ dérivable. La tangente à $\mathcal{C}_f$ au point A passe par le point B, et $\mathcal{C}_f$ admet une tangente parallèle à l'axe des abscisses au point C.</p>` + svgTang(t);
function gTangH(t){
  const ds=[`${t.xC}`,'1','-1','2'].filter(v=>v!=='0').filter((v,i,arr)=>arr.indexOf(v)===i).slice(0,2);
  return { theme:'Lecture graphique',
    q: tangIntro(t) + R`<p>Lire graphiquement $f'(${t.xC})$.</p>`,
    opts:[
      {t:m(R`f'(${t.xC})=0`), ok:true},
      ...ds.map(v=>({t:m(R`f'(${t.xC})=${v}`), why: v===`${t.xC}` ? R`$${t.xC}$ est l'abscisse du point C. Le nombre dérivé est le coefficient directeur de la tangente.` : `Une droite parallèle à l'axe des abscisses a un coefficient directeur nul.`})),
      {t:R`On ne peut pas le savoir sans l'expression de $f$.`, why:`Le nombre dérivé est le coefficient directeur de la tangente, qu'on lit sur le graphique.`}],
    hint:R`$f'(a)$ est le coefficient directeur de la tangente à $\mathcal{C}_f$ au point d'abscisse $a$.`,
    expl:R`$f'(${t.xC})$ est le coefficient directeur de la tangente à $\mathcal{C}_f$ au point C d'abscisse $${t.xC}$. Cette tangente est parallèle à l'axe des abscisses : son coefficient directeur est nul, donc $f'(${t.xC})=0$.`};
}
function gTangS(t){
  const {xA,yA,xB,yB,mn,md,dx}=t, dy=yB-yA, pz=v=>v<0?`(${v})`:`${v}`, ok=fr(mn,md);
  const cand=[[fr(md,mn), R`Le coefficient directeur est $\dfrac{y_{\mathrm{B}}-y_{\mathrm{A}}}{x_{\mathrm{B}}-x_{\mathrm{A}}}$, pas l'inverse.`],
              [fr(-mn,md), `Attention au signe : regarde si la tangente monte ou descend, et garde le même ordre des points en haut et en bas.`],
              [`${yA}`, R`$${yA}$ est l'ordonnée de A, c'est-à-dire $f(${xA})$, pas $f'(${xA})$.`],
              [`${dy}`, R`$${dy}$ est la différence des ordonnées : il faut la diviser par la différence des abscisses.`],
              ['0', `Un nombre dérivé nul correspond à une tangente parallèle à l'axe des abscisses : c'est le cas en C, pas en A.`],
              [fr(2*mn,md), `Relis les coordonnées de A et B sur le quadrillage.`]];
  const seen=new Set([ok]), ds=[]; for(const c of cand){ if(!seen.has(c[0])){ seen.add(c[0]); ds.push(c); } }
  return { theme:'Lecture graphique',
    q: tangIntro(t) + R`<p>Lire graphiquement $f'(${xA})$.</p>`,
    opts:[{t:m(R`f'(${xA})=${ok}`), ok:true}, ...ds.slice(0,3).map(([v,why])=>({t:m(R`f'(${xA})=${v}`), why}))],
    hint:R`$f'(${xA})$ est le coefficient directeur de la tangente $(\mathrm{AB})$. Lis les coordonnées de A et de B.`,
    expl:R`$f'(${xA})$ est le coefficient directeur de la tangente à $\mathcal{C}_f$ en A, qui passe par A$\left(${xA}\,;${yA}\right)$ et B$\left(${xB}\,;${yB}\right)$ : $f'(${xA})=\dfrac{y_{\mathrm{B}}-y_{\mathrm{A}}}{x_{\mathrm{B}}-x_{\mathrm{A}}}=\dfrac{${yB}-${pz(yA)}}{${xB}-${pz(xA)}}=\dfrac{${dy}}{${dx}}=${ok}$.`};
}

/* C13. Dérivée (ou dérivée seconde) de (ax+b)^n, n >= 4 */
function gPow(){
  const a=pick([-0.5,0.5,-1,2,-2,3,-3,4]), b=nz(-5,5), n=(a===-0.5&&b===3)?4:rint(4,7), second=Math.random()<1/3;
  const num=v=>String(+v.toFixed(4)).replace('.','{,}'), cf=v=>v===1?'':v===-1?'-':num(v), pa=v=>v<0?R`\left(${num(v)}\right)`:num(v);
  const u=R`${cf(a)}x${sg(b)}`, pw=(c,e)=>R`${cf(c)}\left(${u}\right)^{${e}}`;
  const form=R`\left(u^n\right)'=nu'u^{n-1}`, head=R`<p>J'applique la formule du cours $${form}$.</p><p>Pour tout réel $x$ :</p>`;
  const q0=R`<p>On considère la fonction $f$ définie sur $\mathbb{R}$ par $f(x)=\left(${u}\right)^{${n}}$. On admet que $f$ est deux fois dérivable sur $\mathbb{R}$.</p>`;
  if(!second) return { theme:'Dérivées',
    q:q0+R`<p>Calculer $f'(x)$.</p>`,
    opts:[
      {t:m(R`f'(x)=${pw(n*a,n-1)}`), ok:true},
      {t:m(R`f'(x)=${pw(n,n-1)}`), why:R`Il manque le facteur $u'$ : ici la dérivée de $x\mapsto${u}$ est $x\mapsto${num(a)}$.`},
      {t:m(R`f'(x)=${pw(n*a,n)}`), why:R`L'exposant baisse de $1$ : c'est $u^{n-1}$.`},
      {t:m(R`f'(x)=${pw(a,n-1)}`), why:R`Il manque le facteur $n=${n}$.`}],
    hint:R`J'applique la formule du cours $${form}$, sans oublier le facteur $u'$.`,
    expl:head+R`$$f'(x)=${n}\times${pa(a)}\times\left(${u}\right)^{${n-1}}=\boxed{${pw(n*a,n-1)}}$$`};
  const c2=n*(n-1)*a*a;
  return { theme:'Dérivées',
    q:q0+R`<p>Calculer $f''(x)$.</p>`,
    opts:[
      {t:m(R`f''(x)=${pw(c2,n-2)}`), ok:true},
      {t:m(R`f''(x)=${pw(n*(n-1),n-2)}`), why:R`Il manque le facteur $u'$ à chaque dérivation : la dérivée de $x\mapsto${u}$ est $x\mapsto${num(a)}$.`},
      {t:m(R`f''(x)=${pw(n*(n-1)*a,n-2)}`), why:R`Le facteur $u'=${num(a)}$ apparaît à chacune des deux dérivations.`},
      {t:m(R`f''(x)=${pw(n*a,n-1)}`), why:R`C'est $f'(x)$ : il faut dériver une deuxième fois.`}],
    hint:R`Calcule d'abord $f'(x)$ avec la formule du cours $${form}$, puis dérive $f'$ de la même façon.`,
    expl:head+R`$$\begin{aligned}f'(x)&=${n}\times${pa(a)}\times\left(${u}\right)^{${n-1}}=${pw(n*a,n-1)}\\ f''(x)&=${num(n*a)}\times${n-1}\times${pa(a)}\times\left(${u}\right)^{${n-2}}=\boxed{${pw(c2,n-2)}}\end{aligned}$$`};
}

const fixMath = str => typeof str!=='string' ? str : str.replace(/\$\$[\s\S]*?\$\$|\$[^$]*\$/g, mm => mm.replace(/</g,'\\lt ').replace(/>/g,'\\gt '));
function fixQ(q){ q.q=fixMath(q.q); q.hint=fixMath(q.hint); q.expl=fixMath(q.expl); q.opts.forEach(o=>{ o.t=fixMath(o.t); if(o.why) o.why=fixMath(o.why); }); return q; }
function safe(gen, ctx){
  for(let t=0;t<40;t++){ const q=gen(ctx); if(q.parts) return q; const ts=q.opts.map(o=>o.t); if(new Set(ts).size===ts.length) return fixQ(q); }
  return fixQ(gen(ctx));
}
function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
/* ---------- tableau de signes / de variations ----------
   x : valeurs de x ; rows : {l, s:[...2n-1]} (signes) ou {l, v:[[valeur,'t'|'b'],...]} (variations) */
let TVID=0;
function tab(spec){
 const n=spec.x.length,P=i=>9+82*i/(n-1);
 const sp=(p,y,t)=>`<span style="left:${p}%;top:${y}%">${t?'$'+t+'$':''}</span>`;
 let h=`<div class="tv"><div class="lb">$x$</div><div class="ct">${spec.x.map((t,i)=>sp(P(i),50,t)).join('')}</div>`;
 spec.rows.forEach(r=>{
  h+=`<div class="lb tb">$${r.l}$</div>`;
  if(r.s){
   let lines='',txt='';
   /* r.s : intervalle, valeur intérieure, intervalle, … (longueur 2n-3) */
   r.s.forEach((t,k)=>{
    if(k%2===1){const i=(k+1)/2;
     lines+=t==='||'?`<line x1="${P(i)-.6}%" x2="${P(i)-.6}%" y1="0" y2="100%" stroke="currentColor"/><line x1="${P(i)+.6}%" x2="${P(i)+.6}%" y1="0" y2="100%" stroke="currentColor"/>`
      :`<line x1="${P(i)}%" x2="${P(i)}%" y1="0" y2="100%" stroke="currentColor" stroke-dasharray="3 3"/>`;
     if(t==='0')txt+=sp(P(i),50,'0');
    }else{const i=k/2;txt+=sp((P(i)+P(i+1))/2,50,t)}
   });
   h+=`<div class="ct tb"><svg aria-hidden="true">${lines}</svg>${txt}</div>`;
  }else{
   const id='tv'+(TVID++);const Y=p=>p==='t'?22:p==='m'?50:78;
   let a='';
   for(let i=0;i<n-1;i++){a+=`<line x1="${P(i)+6}%" y1="${Y(r.v[i][1])}%" x2="${P(i+1)-6}%" y2="${Y(r.v[i+1][1])}%" stroke="currentColor" stroke-width="1.3" marker-end="url(#${id})"/>`}
   h+=`<div class="ct v tb"><svg aria-hidden="true"><defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="currentColor"/></marker></defs>${a}</svg>${r.v.map((c,i)=>sp(P(i),Y(c[1]),c[0])).join('')}</div>`;
  }
 });
 return h+'</div>';
}

/* ---------- graphiques ---------- */
function plot(o,draw){
 const u=o.u||46,W=(o.x1-o.x0)*u,H=(o.y1-o.y0)*u;
 const X=x=>((x-o.x0)*u).toFixed(1),Y=y=>((o.y1-y)*u).toFixed(1);
 let g='';
 for(let i=Math.ceil(o.x0);i<=o.x1;i++)g+=`<line x1="${X(i)}" x2="${X(i)}" y1="0" y2="${H}" class="gr"/>`;
 for(let j=Math.ceil(o.y0);j<=o.y1;j++)g+=`<line y1="${Y(j)}" y2="${Y(j)}" x1="0" x2="${W}" class="gr"/>`;
 g+=`<line x1="0" x2="${W}" y1="${Y(0)}" y2="${Y(0)}" class="ax" marker-end="url(#ax)"/><line y1="${H}" y2="0" x1="${X(0)}" x2="${X(0)}" class="ax" marker-end="url(#ax)"/>`;
 g+=`<text x="${+X(0)-12}" y="${+Y(0)+16}">O</text><text x="${+X(1)-4}" y="${+Y(0)+16}">1</text><text x="${+X(0)-12}" y="${+Y(1)+5}">1</text>`;
 const path=(f,a,b)=>{let d='';for(let k=0;k<=60;k++){const x=a+(b-a)*k/60;d+=(k?'L':'M')+X(x)+','+Y(f(x))}return d};
 return `<svg viewBox="-4 -4 ${W+8} ${H+8}" role="img" aria-label="${o.label}"><defs><marker id="ax" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="currentColor"/></marker></defs><g class="pl">${g}${draw(X,Y,path)}</g></svg>`;
}
const FIG={
 saut:()=>plot({x0:-1.2,x1:3.4,y0:-0.8,y1:3,label:'Courbe de f avec un saut en 1'},(X,Y,path)=>
  `<line x1="${X(1)}" x2="${X(1)}" y1="${Y(0)}" y2="${Y(2)}" class="da"/><line x1="${X(0)}" x2="${X(1)}" y1="${Y(2)}" y2="${Y(2)}" class="da"/>`+
  `<text x="${+X(0)-12}" y="${+Y(2)+5}">2</text>`+
  `<path d="${path(x=>0.5+0.5*x*x,-0.9,1)}" class="cf"/><path d="${path(x=>2+0.3*(x-1)-0.25*(x-1)**2,1.06,3.3)}" class="cf"/>`+
  `<circle cx="${X(1)}" cy="${Y(1)}" r="4.5" class="pf"/><circle cx="${X(1)}" cy="${Y(2)}" r="4.5" class="po"/>`+
  `<text x="${+X(3)}" y="${+Y(1.2)+22}" class="lc">𝒞</text>`),
 tangente:()=>plot({x0:-1,x1:4,y0:-4,y1:3.2,u:40,label:'Courbe de f et sa tangente en A'},(X,Y,path)=>
  `<line x1="${X(-0.4)}" y1="${Y(-3.8)}" x2="${X(3.1)}" y2="${Y(3.2)}" class="tg"/>`+
  `<path d="${path(x=>1+2*(x-2)-0.6*(x-2)**2,0.75,3.9)}" class="cf"/>`+
  `<circle cx="${X(2)}" cy="${Y(1)}" r="4" class="pf"/><circle cx="${X(0)}" cy="${Y(-3)}" r="4" class="pt"/>`+
  `<text x="${+X(2)+8}" y="${+Y(1)+18}" class="lb2">A</text><text x="${+X(0)+8}" y="${+Y(-3)+5}" class="lb2">B</text>`+
  `<text x="${+X(2.9)+6}" y="${+Y(3)+4}" class="lt">T</text><text x="${+X(3.6)}" y="${+Y(0.4)}" class="lc">𝒞</text>`)
};
const cube=(()=>{
const P={A:[150,160],D:[300,160],H:[300,42],E:[150,42],B:[78,222],C:[228,222],G:[228,104],F:[78,104]};
const LAB={A:[-16,-6],D:[8,12],H:[8,-4],E:[-16,-4],B:[-16,14],C:[4,18],G:[7,16],F:[-18,-2]};
return function(k){
 const seg=(a,b,dash)=>`<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" stroke="currentColor" stroke-width="1.4" ${dash?'stroke-dasharray="5 4"':''}/>`;
 let s='';
 [['A','B'],['A','D'],['A','E']].forEach(e=>s+=seg(e[0],e[1],1));
 [['B','C'],['C','D'],['D','H'],['H','E'],['E','F'],['F','B'],['F','G'],['G','C'],['G','H']].forEach(e=>s+=seg(e[0],e[1]));
 const vec=(a,b,c)=>`<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" style="stroke:${c}" stroke-width="2.4" marker-end="url(#ar-${c.replace(/\W/g,'')})"/>`;
 const line=(a,b,c)=>{const [x1,y1]=P[a],[x2,y2]=P[b],dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy),u=34/L;
  return `<line x1="${x1-dx*u}" y1="${y1-dy*u}" x2="${x2+dx*u}" y2="${y2+dy*u}" style="stroke:${c}" stroke-width="2.4"/>`};
 const line2=(a,b,c,dash)=>`<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" style="stroke:${c}" stroke-width="2.2" ${dash?'stroke-dasharray="5 4"':''}/>`;
 const red='var(--red)',blue='var(--blue)';
 let extra='',lab='';
 if(k==='base'){extra=vec('A','B',red)+vec('A','H',red)+vec('A','G',blue)}
 if(k==='abcg'){extra=line('A','B',blue)+line('C','G',red)}
 if(k==='acbf'){extra=line('A','C',blue)+line('B','F',red)}
 if(k==='abhc'){extra=vec('A','B',blue)+vec('H','C',red)}
 if(k==='abde'){extra=[['A','B'],['A','D'],['A','E']].map(e=>line2(e[0],e[1],'var(--red)',1)).join('')+[['B','D'],['D','E'],['E','B']].map(e=>line2(e[0],e[1],'var(--red)',1)).join('')+`<polygon points="${P.B} ${P.D} ${P.E}" style="fill:var(--red);fill-opacity:.12"/>`}
 if(k==='milieu'){extra=`<line x1="${P.F[0]}" y1="${P.F[1]}" x2="${P.G[0]}" y2="${P.G[1]}" style="stroke:var(--red)" stroke-width="2.4"/><circle cx="153" cy="104" r="4" style="fill:var(--red)"/>`;lab=`<text x="147" y="96" style="fill:var(--red)" font-style="italic">I</text>`}
 for(const n in P){lab+=`<text x="${P[n][0]+LAB[n][0]}" y="${P[n][1]+LAB[n][1]}" font-style="italic">${n}</text>`}
 const mk=c=>`<marker id="ar-${c.replace(/\W/g,'')}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:${c}"/></marker>`;
 return `<svg viewBox="40 20 290 225" role="img" aria-label="Cube ABCDEFGH"><defs>${mk(red)}${mk(blue)}</defs><g fill="currentColor" font-size="17" font-family="STIX Two Text,serif">${s}${extra}${lab}</g></svg>`;
}
})();
const sys=(a,b,c,p)=>R`\left\{\begin{array}{l}x=`+a+R`\\ y=`+b+R`\\ z=`+c+R`\end{array}\right.\quad `+(p||R`t\in\R`);
const col=(a,b,c)=>R`\begin{pmatrix}`+a+R`\\ `+b+R`\\ `+c+R`\end{pmatrix}`;
const REP=R`Dans le cube $ABCDEFGH$ d'arête $1$, on se place dans le repère orthonormé $\left(A\,;\vect{AB},\vect{AD},\vect{AE}\right)$.`;

/* ===== Limites de fonctions ===== */
const LX=(d)=>R`\displaystyle\lim_{x\to ${d}}`, FIN='on ne peut pas conclure : c’est une forme indéterminée';
function nDef(){ return { q:R`<p>Dire que $\displaystyle\lim_{x\to+\infty}f(x)=+\infty$ signifie que :</p>`,
  opts:[{t:R`quel que soit le réel $A>0$, il existe un réel $x_0$ tel que, pour tout $x\geqslant x_0$, $f(x)>A$`,ok:true},
   {t:R`il existe un réel $A>0$ et un réel $x_0$ tels que, pour tout $x\geqslant x_0$, $f(x)>A$`,why:R`Il faut dépasser <b>tous</b> les réels $A$, pas un seul.`},
   {t:R`quel que soit le réel $A>0$, il existe un réel $x$ tel que $f(x)>A$`,why:R`Il ne suffit pas de dépasser $A$ une fois : il faut rester au-dessus de $A$ à partir de $x_0$.`},
   {t:R`la fonction $f$ est croissante sur $\mathbb{R}$`,why:R`Une fonction croissante peut avoir une limite finie, par exemple $x\mapsto-\mathrm{e}^{-x}$ en $+\infty$.`}],
  hint:R`Aussi grand que soit $A$, la courbe finit par rester au-dessus de la droite d'équation $y=A$.`,
  expl:R`<p>C'est la définition du cours : quel que soit le réel $A>0$, il existe un réel $x_0$ tel que, pour tout $x\geqslant x_0$, $f(x)>A$.</p><p>Plus $A$ est grand, plus $x_0$ est grand en général.</p>`}; }
function nLire(){ let a,l; do{a=nz(-4,5);l=nz(-4,5)}while(a===l); const s=pick([PINF,MINF]);
  return { q:R`<p>On sait que $\displaystyle\lim_{x\to+\infty}f(x)=${l}$ et que $\displaystyle\lim_{\substack{x\to ${a}\\ \phantom{x}>\phantom{${a}}}}f(x)=${s}$. On en déduit que $\mathcal{C}_f$ admet pour asymptotes :</p>`,
  opts:[{t:R`la droite d'équation $y=${l}$, horizontale, et la droite d'équation $x=${a}$, verticale`,ok:true},
   {t:R`la droite d'équation $x=${l}$, verticale, et la droite d'équation $y=${a}$, horizontale`,why:R`C'est l'inverse : une limite finie en $+\infty$ donne une droite d'équation $y=\ldots$`},
   {t:R`la droite d'équation $y=${l}$, horizontale, seulement`,why:R`Une limite infinie en $${a}$, même d'un seul côté, donne une asymptote verticale.`},
   {t:R`la droite d'équation $x=${a}$, verticale, seulement`,why:R`La limite en $+\infty$ est un réel : il y a aussi une asymptote horizontale.`}],
  hint:R`Limite finie en l'infini : asymptote horizontale. Limite infinie en un réel : asymptote verticale.`,
  expl:R`<p>$\lim\limits_{x\to+\infty}f(x)=${l}$ : la droite d'équation $\boxed{y=${l}}$ est asymptote <b>horizontale</b> à $\mathcal{C}_f$ en $+\infty$.</p><p>La limite de $f$ en $${a}$ est infinie quand $x>${a}$ : la droite d'équation $\boxed{x=${a}}$ est asymptote <b>verticale</b> à $\mathcal{C}_f$.</p>`}; }
function nCoupe(){ const l=nz(-3,5); return { q:R`<p>La droite d'équation $y=${l}$ est asymptote horizontale à $\mathcal{C}_f$ en $+\infty$. Laquelle de ces affirmations est certaine ?</p>`,
  opts:[{t:R`$\displaystyle\lim_{x\to+\infty}f(x)=${l}$`,ok:true},
   {t:R`La courbe $\mathcal{C}_f$ ne coupe jamais cette droite`,why:R`Une courbe peut couper son asymptote horizontale, et même une infinité de fois.`},
   {t:R`La fonction $f$ est croissante`,why:R`$f$ peut se rapprocher de $${l}$ en décroissant, ou en oscillant.`},
   {t:R`$\displaystyle\lim_{x\to-\infty}f(x)=${l}$`,why:R`L'asymptote est donnée en $+\infty$ : on ne sait rien en $-\infty$.`}],
  hint:R`Reviens à la définition d'une asymptote horizontale en $+\infty$.`,
  expl:R`<p>Par définition, la droite d'équation $y=${l}$ est asymptote horizontale à $\mathcal{C}_f$ en $+\infty$ si $\lim\limits_{x\to+\infty}f(x)=${l}$.</p><p><span class="att">Attention :</span> la courbe de $x\mapsto ${l}+\dfrac{\sin x}{x}$ admet cette asymptote en $+\infty$ et la coupe une infinité de fois.</p>`}; }
function nFI(){
  const f=pick([[R`x^2-x^3`,R`\infty-\infty`],[R`\dfrac{\mathrm{e}^{x}}{x}`,R`\dfrac{\infty}{\infty}`],[R`x\,\mathrm{e}^{-x}`,R`\infty\times0`],[R`\dfrac{x^2+1}{3x+2}`,R`\dfrac{\infty}{\infty}`],[R`\mathrm{e}^{x}-x`,R`\infty-\infty`]]);
  const n=shuffle([[R`x^2+\mathrm{e}^{x}`,PINF],[R`\dfrac{\mathrm{e}^{-x}}{x}`,'0'],[R`(x+1)\,\mathrm{e}^{x}`,PINF],[R`-x^2-\sqrt{x}`,MINF],[R`\dfrac1x-\mathrm{e}^{x}`,MINF],[R`\dfrac{x^2}{\mathrm{e}^{-x}}`,PINF]]).slice(0,3);
  return { q:R`<p>Quand $x$ tend vers $+\infty$, laquelle de ces expressions donne une forme indéterminée ?</p>`,
  opts:[{t:m(f[0]),ok:true},...n.map(([t,r])=>({t:m(t),why:R`Les opérations sur les limites donnent directement $${r}$.`}))],
  hint:R`Les quatre formes indéterminées : « $\infty-\infty$ », « $0\times\infty$ », « $\frac{\infty}{\infty}$ » et « $\frac00$ ».`,
  expl:R`<p>$${f[0]}$ est de la forme « $${f[1]}$ » : c'est une forme indéterminée.</p><p>Les autres limites en $+\infty$ s'obtiennent directement par opérations :</p>`+n.map(([t,r])=>R`<p>• $${t}$ a pour limite $${r}$.</p>`).join('')}; }
function nPoly(){ const n=pick([2,3]),a=nz(-4,4),b=Math.sign(a)*rint(1,6),c=nz(-9,9),pos=(n===2)===(a>0),res=pos?PINF:MINF,oth=pos?MINF:PINF;
  const P=`${cx(a,`x^${n}`)}${st(b,n===3?'x^2':'x')}${sg(c)}`, br=R`${a}${b>0?'+':'-'}\dfrac{${Math.abs(b)}}{x}${c>0?'+':'-'}\dfrac{${Math.abs(c)}}{x^${n}}`;
  return { q:R`<p>Calculer $${LX('-\\infty')}\left(${P}\right)$.</p>`,
  opts:[{t:m(res),ok:true},{t:m(oth),why:R`Quand $x\to-\infty$, $x^${n}$ tend vers $${n===2?PINF:MINF}$. Applique ensuite la règle des signes avec $${a}$.`},{t:m('0'),why:R`Deux termes infinis de signes contraires ne se compensent pas forcément.`},{t:FIN,why:`Une forme indéterminée se lève : ici, on factorise par le terme de plus haut degré.`}],
  hint:R`Factorise par $x^${n}$.`,
  expl:R`<p>On a une forme « $\infty-\infty$ ». Je factorise par le terme de plus haut degré. Pour tout réel $x\neq0$ :</p>$$${P}=x^${n}\left(${br}\right)$$$$\left.\begin{aligned}&\lim_{x\to-\infty}x^${n}=${n===2?PINF:MINF}\\ &\lim_{x\to-\infty}\left(${br}\right)=${a}\end{aligned}\right\}\ \text{Par produit :}\ \boxed{\lim_{x\to-\infty}\left(${P}\right)=${res}}$$`}; }
function nQuot(){ let a,c; do{a=nz(-5,6);c=rint(2,5)}while(a===c); const b=nz(-6,6),d=rint(1,9),D=pick([PINF,MINF]),l=fr(a,c),N=`${cx(a,'x^2')}${st(b)}`,De=`${c}x^2+${d}`;
  return { q:R`<p>Que vaut $${LX(D)}\dfrac{${N}}{${De}}$ ?</p>`,
  opts:[{t:m(l),ok:true},{t:m('1'),why:R`« $\frac{\infty}{\infty}$ » ne vaut pas $1$ : c'est une forme indéterminée.`},{t:m('0'),why:R`Le numérateur et le dénominateur ont le même degré : après simplification par $x^2$, il reste $${l}$.`},{t:m(a>0?PINF:MINF),why:R`Le dénominateur tend aussi vers $+\infty$, avec le même degré que le numérateur.`}],
  hint:R`Factorise le numérateur et le dénominateur par $x^2$.`,
  expl:R`<p>On a une forme « $\frac{\infty}{\infty}$ ». Pour tout réel $x\neq0$ :</p>$$\dfrac{${N}}{${De}}=\dfrac{x^2\left(${a}${b>0?'+':'-'}\frac{${Math.abs(b)}}{x}\right)}{x^2\left(${c}+\frac{${d}}{x^2}\right)}=\dfrac{${a}${b>0?'+':'-'}\frac{${Math.abs(b)}}{x}}{${c}+\frac{${d}}{x^2}}$$<p>Quand $x\to ${D}$, par somme, le numérateur tend vers $${a}$ et le dénominateur vers $${c}$. Par quotient, la limite est $\boxed{${l}}$.</p><p>La droite d'équation $y=${l}$ est asymptote horizontale à la courbe en $${D}$.</p>`}; }
function nQuotExp(){ let a,b,c; do{a=rint(2,6);b=nz(-6,6);c=rint(1,4)}while(a*c===b); const p=Math.random()<.5,D=p?PINF:MINF,l=p?`${a}`:fr(b,c),o=p?fr(b,c):`${a}`,F=R`\dfrac{${a}\mathrm{e}^{x}${sg(b)}}{\mathrm{e}^{x}+${c}}`;
  return { q:R`<p>Que vaut $${LX(D)}${F}$ ?</p>`,
  opts:[{t:m(l),ok:true},{t:m(o),why:R`C'est la limite en $${p?MINF:PINF}$. Ici, $\mathrm{e}^{x}$ tend vers $${p?PINF:'0'}$.`},{t:m(p?PINF:MINF),why:p?R`Le dénominateur tend aussi vers $+\infty$ : il faut lever la forme indéterminée.`:R`Le numérateur et le dénominateur ont des limites finies.`},{t:m('0'),why:p?R`Le numérateur et le dénominateur sont du même ordre de grandeur que $\mathrm{e}^{x}$.`:R`$\mathrm{e}^{x}$ tend vers $0$, mais il reste les constantes $${b}$ et $${c}$.`}],
  hint:p?R`Factorise par $\mathrm{e}^{x}$ en haut et en bas.`:R`Que vaut $\lim\limits_{x\to-\infty}\mathrm{e}^{x}$ ?`,
  expl:p?R`<p>On a une forme « $\frac{\infty}{\infty}$ ». Je factorise par $\mathrm{e}^{x}$. Pour tout réel $x$ :</p>$$${F}=\dfrac{\mathrm{e}^{x}\left(${a}${b>0?'+':'-'}\frac{${Math.abs(b)}}{\mathrm{e}^{x}}\right)}{\mathrm{e}^{x}\left(1+\frac{${c}}{\mathrm{e}^{x}}\right)}=\dfrac{${a}${b>0?'+':'-'}\frac{${Math.abs(b)}}{\mathrm{e}^{x}}}{1+\frac{${c}}{\mathrm{e}^{x}}}$$<p>Comme $\lim\limits_{x\to+\infty}\mathrm{e}^{x}=+\infty$, par quotient et somme le numérateur tend vers $${a}$ et le dénominateur vers $1$. Par quotient, la limite est $\boxed{${a}}$.</p>`
   :R`<p>$\lim\limits_{x\to-\infty}\mathrm{e}^{x}=0$ : il n'y a pas de forme indéterminée.</p><p>Par somme, le numérateur tend vers $${b}$ et le dénominateur vers $${c}$. Par quotient, la limite est $\boxed{${l}}$.</p>`}; }
function nEnc(){ const a=rint(1,4),b=rint(2,5),f=`${cx(a)}+${b}\\cos x`;
  return { q:R`<p>On considère $f$ définie sur $\mathbb{R}$ par $f(x)=${f}$. Quelle est la limite de $f$ en $+\infty$ ?</p>`,
  opts:[{t:R`$+\infty$, car pour tout réel $x$, $f(x)\geqslant ${cx(a)}-${b}$`,ok:true},{t:R`$+\infty$, car pour tout réel $x$, $f(x)\leqslant ${cx(a)}+${b}$`,why:R`L'inégalité est vraie, mais elle ne permet pas de conclure : pour montrer que la limite est $+\infty$, il faut <b>minorer</b> $f(x)$.`},{t:R`$f$ n'a pas de limite, car $\cos x$ n'en a pas`,why:R`$\cos x$ reste entre $-1$ et $1$ : on peut encadrer $f(x)$.`},{t:R`$${a}$, d'après le théorème d'encadrement`,why:R`$${cx(a)}$ tend vers $+\infty$ : la limite ne peut pas être finie.`}],
  hint:R`Pour tout réel $x$, $-1\leqslant\cos x\leqslant1$.`,
  expl:R`<p>Pour tout réel $x$, $\cos x\geqslant-1$, donc $${b}\cos x\geqslant-${b}$ et $f(x)\geqslant ${cx(a)}-${b}$.</p><p>Or $\lim\limits_{x\to+\infty}\left(${cx(a)}-${b}\right)=+\infty$.</p><p>D'après le théorème de minoration, $\boxed{\lim\limits_{x\to+\infty}f(x)=+\infty}$.</p>`}; }
function nGend(){ const a=nz(-4,5),f=R`\dfrac{${cx(a)}+\sin x}{x}`;
  return { q:R`<p>On considère $f$ définie sur $\left]0\,;+\infty\right[$ par $f(x)=${f}$. La limite de $f$ en $+\infty$ :</p>`,
  opts:[{t:R`vaut $${a}$`,ok:true},{t:R`vaut $${a+1}$`,why:R`$\dfrac{\sin x}{x}$ tend vers $0$, pas vers $1$, quand $x$ tend vers $+\infty$.`},{t:R`n'existe pas, car $\sin x$ n'a pas de limite`,why:R`$\sin x$ est divisé par $x$, qui tend vers $+\infty$ : on encadre.`},{t:R`vaut $${a>0?PINF:MINF}$`,why:R`Le dénominateur tend aussi vers $+\infty$.`}],
  hint:R`Écris $f(x)=${a}+\dfrac{\sin x}{x}$, puis encadre.`,
  expl:R`<p>Pour tout réel $x>0$, $f(x)=${a}+\dfrac{\sin x}{x}$. De plus $-1\leqslant\sin x\leqslant1$ et $x>0$, donc :</p>$$-\dfrac1x\leqslant\dfrac{\sin x}{x}\leqslant\dfrac1x$$<p>Or $\lim\limits_{x\to+\infty}-\dfrac1x=\lim\limits_{x\to+\infty}\dfrac1x=0$. D'après le théorème d'encadrement, $\lim\limits_{x\to+\infty}\dfrac{\sin x}{x}=0$.</p><p>Par somme, $\boxed{\lim\limits_{x\to+\infty}f(x)=${a}}$.</p>`}; }
function nIneg(){ const u=Math.random()<.5,L=u?PINF:MINF,s=u?LE:GE;
  return { q:R`<p>Pour tout réel $x>0$, $f(x)${s} g(x)$, et $\displaystyle\lim_{x\to+\infty}g(x)=${L}$. Que peut-on en déduire ?</p>`,
  opts:[{t:R`On ne peut pas conclure sur la limite de $f$ en $+\infty$`,ok:true},{t:R`$\displaystyle\lim_{x\to+\infty}f(x)=${L}$, par comparaison`,why:R`L'inégalité est dans le mauvais sens : pour conclure, il faudrait $f(x)${u?GE:LE} g(x)$.`},{t:R`$\displaystyle\lim_{x\to+\infty}f(x)=${u?MINF:PINF}$, par comparaison`,why:R`Rien ne l'impose : $f=g$ convient, et sa limite est $${L}$.`},{t:R`$f$ a une limite finie en $+\infty$`,why:R`Rien ne l'impose : $f=g$ convient, et sa limite est $${L}$.`}],
  hint:R`Cherche des exemples de fonctions $f$ avec $g(x)=${u?'x':'-x'}$.`,
  expl:R`<p>Avec $g(x)=${u?'x':'-x'}$, les fonctions $x\mapsto ${u?'x':'-x'}$, $x\mapsto0$ et $x\mapsto ${u?'-x':'x'}$ vérifient toutes $f(x)${s} g(x)$ pour $x>0$. Leurs limites en $+\infty$ sont $${L}$, $0$ et $${u?MINF:PINF}$.</p><p>À retenir : on <b>minore</b> par une fonction qui tend vers $+\infty$, on <b>majore</b> par une fonction qui tend vers $-\infty$.</p>`}; }
function nSomme(){ const n=rint(1,3),k=rint(2,6),xn=n===1?'x':`x^${n}`,f=R`\mathrm{e}^{x}-${k}${xn}`;
  return { q:R`<p>Que vaut $${LX('+\\infty')}\left(${f}\right)$ ?</p>`,
  opts:[{t:m(PINF),ok:true},{t:m(MINF),why:R`C'est l'exponentielle qui l'emporte sur $${k}${xn}$.`},{t:m('0'),why:R`« $\infty-\infty$ » ne vaut pas $0$ : c'est une forme indéterminée.`},{t:FIN,why:R`Une forme indéterminée se lève : factorise par $${xn}$.`}],
  hint:R`Factorise par $${xn}$ pour faire apparaître $\dfrac{\mathrm{e}^{x}}{${xn}}$.`,
  expl:R`<p>On a une forme « $\infty-\infty$ ». Pour tout réel $x>0$ :</p>$$${f}=${xn}\left(\dfrac{\mathrm{e}^{x}}{${xn}}-${k}\right)$$<p>Par croissance comparée, $\lim\limits_{x\to+\infty}\dfrac{\mathrm{e}^{x}}{${xn}}=+\infty$, donc par somme $\lim\limits_{x\to+\infty}\left(\dfrac{\mathrm{e}^{x}}{${xn}}-${k}\right)=+\infty$.</p><p>De plus, $\lim\limits_{x\to+\infty}${xn}=+\infty$. Par produit, $\boxed{\lim\limits_{x\to+\infty}\left(${f}\right)=+\infty}$.</p>`}; }
function nMoins(){ const a=nz(-4,4),b=nz(-6,6),f=R`\left(${lin(a,b)}\right)\mathrm{e}^{x}`;
  return { q:R`<p>Que vaut $${LX('-\\infty')}${f}$ ?</p>`,
  opts:[{t:m('0'),ok:true},{t:m(a>0?MINF:PINF),why:R`Le facteur $${lin(a,b)}$ a bien cette limite, mais $\mathrm{e}^{x}$ tend vers $0$ et l'emporte.`},{t:m(`${b}`),why:R`$\mathrm{e}^{x}$ tend vers $0$ en $-\infty$, pas vers $1$.`},{t:FIN,why:R`Une forme indéterminée se lève : développe, puis utilise $\lim\limits_{x\to-\infty}x\,\mathrm{e}^{x}=0$.`}],
  hint:R`Développe pour faire apparaître $x\,\mathrm{e}^{x}$.`,
  expl:R`<p>On a une forme « $\infty\times0$ ». Pour tout réel $x$, je développe :</p>$$${f}=${a===1?'':a===-1?'-':a}x\,\mathrm{e}^{x}${b>0?'+':'-'}${Math.abs(b)===1?'':Math.abs(b)}\mathrm{e}^{x}$$<p>Par croissance comparée, $\lim\limits_{x\to-\infty}x\,\mathrm{e}^{x}=0$. De plus $\lim\limits_{x\to-\infty}\mathrm{e}^{x}=0$.</p><p>Par produit et somme, la limite est $\boxed{0}$ : la droite d'équation $y=0$ est asymptote horizontale à la courbe en $-\infty$.</p>`}; }

/* ===== Fonctions composées ===== */
const OUT=[{X:v=>R`\sqrt{${v}}`,P:v=>R`\sqrt{${v}}`},{X:v=>R`\mathrm{e}^{${v}}`,P:v=>R`\mathrm{e}^{${v}}`},{X:v=>v==='X'?'X^3':R`\left(${v}\right)^3`,P:v=>v==='x'?'x^3':R`\left(${v}\right)^3`}];
function nSchema(){ const o=pick(OUT),a=rint(2,5),b=rint(2,9),i=`${a}x^2+${b}`,uv=(u,v)=>R`$u(x)=${u}$ et $v(X)=${v}$`;
  return { q:R`<p>La fonction $f:x\mapsto ${o.P(i)}$ s'écrit $f=v\circ u$, avec :</p>`,
  opts:[{t:uv(i,o.X('X')),ok:true},{t:uv(o.P('x'),`${a}X^2+${b}`),why:R`Les deux fonctions sont dans le mauvais ordre : on applique d'abord $u$, puis $v$.`},{t:uv(`${a}x^2`,`${o.X('X')}+${b}`),why:R`On obtiendrait $x\mapsto ${o.P(a+'x^2')}+${b}$.`},{t:uv(`${a}x^2`,`${b}\\,${o.X('X')}`),why:R`On obtiendrait $x\mapsto ${b}\,${o.P(a+'x^2')}$.`}],
  hint:R`Pour calculer $f(x)$ à partir de $x$, quel calcul fais-tu en premier ?`,
  expl:R`<p>$(v\circ u)(x)=v\left(u(x)\right)$ : on applique d'abord $u$, puis $v$.</p><p>Schéma de composition :</p>$$x\ \overset{u}{\longmapsto}\ ${i}\ \overset{v}{\longmapsto}\ ${o.P(i)}$$<p>Donc $u(x)=${i}$ et $v(X)=${o.X('X')}$.</p>`}; }
function nOrdre(){ const a=rint(2,5),b=nz(-6,6),u=lin(a,b);
  return { q:R`<p>On considère les fonctions $u$ et $v$ définies sur $\mathbb{R}$ par $u(x)=${u}$ et $v(x)=x^2$. Pour tout réel $x$, $(v\circ u)(x)$ est égal à :</p>`,
  opts:[{t:m(R`\left(${u}\right)^2`),ok:true},{t:m(`${a}x^2${sg(b)}`),why:R`C'est $(u\circ v)(x)$ : l'ordre compte.`},{t:m(R`x^2\left(${u}\right)`),why:R`C'est le produit $u(x)\times v(x)$, pas la composée.`},{t:m(`${a*a}x^2+${b*b}`),why:R`$\left(${u}\right)^2$ est une identité remarquable : il manque le double produit.`}],
  hint:R`$(v\circ u)(x)=v\left(u(x)\right)$ : remplace $x$ par $u(x)$ dans $v$.`,
  expl:R`<p>Pour tout réel $x$ :</p>$$(v\circ u)(x)=v\left(u(x)\right)=v\left(${u}\right)=\boxed{\left(${u}\right)^2}$$<p><span class="att">Attention :</span> de façon générale, $v\circ u\neq u\circ v$. Ici, $(u\circ v)(x)=u\left(x^2\right)=${a}x^2${sg(b)}$.</p>`}; }

/* ===== Systèmes écrits en entier, avec des équations numérotées ===== */
const SYN=l=>R`\left\{\begin{array}{ll}${l.map((x,i)=>R`${x}&\quad(${i+1})`).join(R`\\ `)}\end{array}\right.`;
/* k + c1 e1 + c2 e2… où e est une lettre, un nombre ou une expression */
const som=(k,...T)=>{let s=k?`${k}`:'';for(const [c,e] of T){if(!c)continue;s+=c<0?'-':s?'+':'';const a=Math.abs(c);
 s+=typeof e==='number'?(a===1?(s?par(e):e):R`${a}\times${par(e)}`):/^(\\[a-z]+|[a-z])$/.test(e)?(a===1?e:a+e):/^\d+[a-z]$/.test(e)?(a===1?e:R`${a}\times${e}`):R`${a===1?'':a}(${e})`}return s||'0'};
const egal=(e,v)=>e===`${v}`?e:`${e}=${v}`;
const etapes=l=>R`$$\begin{aligned}&${l.map(x=>`{${x}}`).join(R`\\&\iff `)}\end{aligned}$$`;
/* résout p s + q r = c (trois équations) comme dans les corrigés ; n : noms des inconnues ; eq(i,s,r) : écriture de l'équation i.
   Renvoie {s, r, l : équation restant à vérifier, h : texte} ou null si aucune résolution simple n'existe */
function resoudre(p,q,c,n,eq){
 for(const type of [0,1])for(let i=0;i<3;i++)for(let j=0;j<3;j++){ if(i===j)continue; const D=p[i]*q[j]-p[j]*q[i]; if(!D)continue;
  const s=(c[i]*q[j]-c[j]*q[i])/D,r=(p[i]*c[j]-p[j]*c[i])/D; if(!Number.isInteger(s)||!Number.isInteger(r))continue; const l=3-i-j;
  for(const inv of [0,1]){ const [P,Q,S,Z,a,b]=inv?[q,p,r,s,n[1],n[0]]:[p,q,s,r,n[0],n[1]], e=(x,y)=>inv?[y,x]:[x,y]; /* a (valeur S) est l'inconnue isolée dans l'équation i */
   if(type===0){ if(Q[i]||!P[i]||!Q[j])continue;
    const d=eq(i,...e(a,b)),f=`${a}=${S}`,g=eq(j,...e(S,b));
    return {s,r,l,h:`<p>${d===f||d===`${S}=${a}`?R`L'équation (${i+1}) donne $${f}$.`:R`Je résous l'équation (${i+1}) : $${d}\iff ${f}$.`}</p><p>Je remplace $${a}$ par $${S}$ dans l'équation (${j+1}) :</p>`+etapes([g,`${b}=${Z}`])}}
   if(Math.abs(P[i])!==1||!Q[i]||!P[j])continue;
   const k0=c[i]/P[i]+0,k1=-Q[i]/P[i],x=som(k0,[k1,b]),co=P[j]*k1+Q[j],cst=c[j]-P[j]*k0,st2=[eq(j,...e(x,b))];
   if(co!==1)st2.push(`${som(0,[co,b])}=${cst||0}`); st2.push(`${b}=${Z}`);
   return {s,r,l,h:R`<p>Je déduis de l'équation (${i+1}) que $${a}=${x}$.</p><p>Je remplace $${a}$ par $${x}$ dans l'équation (${j+1}) :</p>`+etapes(st2)+`<p>Donc $${a}=${k0||Math.abs(k1)!==1||k1<0||Z<0?`${som(k0,[k1,Z])}=`:''}${S}$.</p>`}; } }
 return null; }
/* coordonnées du point de paramètre t : calcul ligne par ligne */
const coord=(A,u,t,P)=>R`$$\begin{aligned}${['x','y','z'].map((c,i)=>{const e=som(A[i],[u[i],t]);return `${c}&=${u[i]&&e!==`${P[i]}`&&e!==`(${P[i]})`?e+'=':''}${P[i]}`}).join(R`\\ `)}\end{aligned}$$`;

/* ===== Générateurs complémentaires ===== */
const vc=(n,a)=>R`\vec ${n}\,(${a[0]}\,;${a[1]}\,;${a[2]})`, pt=(n,a)=>R`${n}(${a[0]}\,;${a[1]}\,;${a[2]})`;
const dot=(u,v)=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2], add=(a,b,k=1)=>a.map((x,i)=>x+k*b[i]), par=x=>x<0?`(${x})`:`${x}`;
const aff=(a,k,t)=>k===0?`${a}`:a===0?cx(k,t):`${a}${st(k,t)}`;                       /* a + k t */
const para=(A,u,t)=>R`\left\{\begin{array}{l}x=${aff(A[0],u[0],t)}\\ y=${aff(A[1],u[1],t)}\\ z=${aff(A[2],u[2],t)}\end{array}\right.\quad ${t}\in\mathbb{R}`;
const planEq=(n,d)=>{let s='';['x','y','z'].forEach((v,i)=>{if(n[i])s+=s?st(n[i],v):cx(n[i],v)});return s+sg(d)+'=0'};
const pick3=()=>[rint(-3,3),rint(-3,3),rint(-3,3)];

function nTabAs(){ let a,b,c; do{a=nz(-4,3);b=nz(-4,3)}while(a===b); const M=Math.max(a,b)+rint(2,4),x=rint(-2,4);
  return { q:R`<p>Une fonction $f$, définie sur $\mathbb{R}$, a le tableau de variations ci-dessous. La courbe $\mathcal{C}_f$ admet pour asymptotes :</p>`+tab({x:[MINF,`${x}`,PINF],rows:[{l:'f',v:[[`${a}`,'b'],[`${M}`,'t'],[`${b}`,'b']]}]}),
  opts:[{t:R`les droites d'équations $y=${a}$ et $y=${b}$`,ok:true},{t:R`les droites d'équations $x=${a}$ et $x=${b}$`,why:R`Ces limites sont finies en $-\infty$ et en $+\infty$ : les asymptotes sont horizontales, d'équation $y=\ldots$`},{t:R`les droites d'équations $y=${a}$, $y=${M}$ et $y=${b}$`,why:R`$${M}$ est le maximum de $f$, atteint en $${x}$ : ce n'est pas une limite en l'infini.`},{t:R`la droite d'équation $x=${x}$`,why:R`En $${x}$, $f$ a une valeur finie, $f(${x})=${M}$ : il n'y a pas d'asymptote verticale.`}],
  hint:R`Lis les limites de $f$ en $-\infty$ et en $+\infty$.`,
  expl:R`<p>Je lis dans le tableau : $\lim\limits_{x\to-\infty}f(x)=${a}$ et $\lim\limits_{x\to+\infty}f(x)=${b}$.</p><p>La droite d'équation $\boxed{y=${a}}$ est asymptote horizontale en $-\infty$, et la droite d'équation $\boxed{y=${b}}$ est asymptote horizontale en $+\infty$.</p><p>Le nombre $${M}=f(${x})$ est le maximum de $f$ : il ne donne pas d'asymptote.</p>`}; }
function nQuotE(){ const a=nz(-5,5),b=nz(-6,6),n=pick([1,2]),xn=n===1?'x':'x^2',f=R`\dfrac{${cx(a,xn)}${sg(b)}}{\mathrm{e}^{x}}`,k=a===1?'':a===-1?'-':`${a}\\times`;
  return { q:R`<p>Que vaut $${LX('+\\infty')}${f}$ ?</p>`,
  opts:[{t:m('0'),ok:true},{t:m(a>0?PINF:MINF),why:R`Le numérateur a bien cette limite, mais $\mathrm{e}^{x}$ l'emporte au dénominateur.`},{t:m(`${a}`),why:R`$${xn}$ et $\mathrm{e}^{x}$ ne se simplifient pas.`},{t:FIN,why:R`Une forme indéterminée se lève : ici, avec les croissances comparées.`}],
  hint:R`Par croissance comparée, $\lim\limits_{x\to+\infty}\dfrac{\mathrm{e}^{x}}{${xn}}=+\infty$.`,
  expl:R`<p>On a une forme « $\frac{\infty}{\infty}$ ». Pour tout réel $x$ :</p>$$${f}=${k}\dfrac{${xn}}{\mathrm{e}^{x}}${b>0?'+':'-'}\dfrac{${Math.abs(b)}}{\mathrm{e}^{x}}$$<p>Par croissance comparée, $\lim\limits_{x\to+\infty}\dfrac{\mathrm{e}^{x}}{${xn}}=+\infty$, donc par quotient $\lim\limits_{x\to+\infty}\dfrac{${xn}}{\mathrm{e}^{x}}=0$.</p><p>De plus, $\lim\limits_{x\to+\infty}\mathrm{e}^{x}=+\infty$, donc le second terme tend vers $0$.</p><p>Par produit et somme, la limite est $\boxed{0}$.</p>`}; }

/* dérivées sans composée */
const grille=(q,F,hint)=>({ q, parts:F.map(f=>({label:f.lab||m(f.f+'='),ch:[{t:m(f.ok),ok:true},...shuffle(f.d.slice()).slice(0,2).map(t=>({t:m(t)}))]})), hint, expl:'Les formules du cours :</p><p>'+F.map(f=>f.lab?f.lab+' '+m(f.ok):m(R`${f.f}=${f.ok}`)).join(' &nbsp;;&nbsp; ') });
const gOperations=()=>grille(R`<p>$u$ et $v$ sont deux fonctions dérivables, $k$ est un réel et $v$ ne s'annule pas. Pour chaque ligne, choisis la formule du cours, puis valide.</p>`,
  [{f:R`(ku)'`,ok:R`ku'`,d:[R`u'`,R`k'u'`,R`k+u'`]},...FORMULES.slice(0,4)],'Vérifie chaque formule sur un exemple simple dont tu connais la dérivée.');
const gComposees=()=>grille(R`<p>$u$ et $v$ sont deux fonctions dérivables. Pour chaque ligne, choisis la formule du cours, puis valide.</p>`,FORMULES.slice(4),R`Dans chaque formule, on retrouve le facteur $u'$.`);
const US=(f,ok,d)=>({lab:R`$f(x)=${f}$ : $\ f'(x)=$`,ok,d});
const gUsuelles=()=>grille(`<p>Pour chaque fonction de référence, choisis l'expression de sa dérivée, puis valide.</p>`,
  [US(R`ax+b`,'a',['b','ax','a+b']),US(R`x^n\ (n\in\mathbb{N}^*)`,R`nx^{n-1}`,[R`x^{n-1}`,R`nx^{n}`,R`(n-1)x^{n}`]),US(R`\dfrac1x`,R`-\dfrac{1}{x^2}`,[R`\dfrac{1}{x^2}`,R`-\dfrac1x`,'1']),US(R`\sqrt{x}`,R`\dfrac{1}{2\sqrt{x}}`,[R`\dfrac{1}{\sqrt{x}}`,R`2\sqrt{x}`,R`-\dfrac{1}{2\sqrt{x}}`]),US(R`\mathrm{e}^{x}`,R`\mathrm{e}^{x}`,[R`x\,\mathrm{e}^{x-1}`,R`\mathrm{e}^{x-1}`,R`x\,\mathrm{e}^{x}`])],'Relis le tableau des dérivées des fonctions de base.');
function gProd(){ const a=nz(-4,5),b=nz(-6,6),u=lin(a,b),e=R`\mathrm{e}^{x}`;
  return { q:R`<p>On considère $f$ définie et dérivable sur $\mathbb{R}$ par $f(x)=\left(${u}\right)${e}$. Quelle est l'expression de $f'(x)$ ?</p>`,
  opts:[{t:m(R`f'(x)=\left(${lin(a,a+b)}\right)${e}`),ok:true},{t:m(R`f'(x)=${cx(a,e)}`),why:`On ne dérive pas un produit en multipliant les dérivées.`},{t:m(R`f'(x)=\left(${lin(a,b-a)}\right)${e}`),why:R`$(uv)'=u'v+uv'$ : c'est un signe $+$. Le signe $-$ est dans la formule du quotient.`},{t:m(R`f'(x)=\left(${u}\right)${e}`),why:R`Il manque le terme $u'v$, avec $u'(x)=${a}$.`}],
  hint:R`J'applique la formule du cours $(uv)'=u'v+uv'$, puis je factorise par $${e}$.`,
  expl:R`<p>J'applique la formule du cours $(uv)'=u'v+uv'$ avec $u(x)=${u}$ et $v(x)=${e}$. Pour tout réel $x$ :</p>$$\begin{aligned}f'(x)&=${cx(a,e)}+\left(${u}\right)${e}\\ &=\boxed{\left(${lin(a,a+b)}\right)${e}}\end{aligned}$$`}; }
function gQuotAff(){ let a,b,c,d; do{a=nz(-4,5);b=nz(-6,6);c=rint(1,4);d=nz(-6,6)}while(a*d===b*c); const n=a*d-b*c,N=lin(a,b),D=lin(c,d),r=fr(-d,c);
  return { q:R`<p>On considère $f$ définie et dérivable sur $\left]${r}\,;+\infty\right[$ par $f(x)=\dfrac{${N}}{${D}}$. Quelle est l'expression de $f'(x)$ ?</p>`,
  opts:[{t:m(R`f'(x)=\dfrac{${n}}{\left(${D}\right)^2}`),ok:true},{t:m(R`f'(x)=\dfrac{${-n}}{\left(${D}\right)^2}`),why:R`Attention à l'ordre : c'est $u'v-uv'$, pas $uv'-u'v$.`},{t:m(R`f'(x)=${fr(a,c)}`),why:`On ne dérive pas un quotient en divisant les dérivées.`},{t:m(R`f'(x)=\dfrac{${n}}{${D}}`),why:R`On divise par $v^2$, pas par $v$.`}],
  hint:R`J'applique la formule du cours $\left(\dfrac{u}{v}\right)'=\dfrac{u'v-uv'}{v^2}$.`,
  expl:R`<p>J'applique la formule du cours $\left(\dfrac{u}{v}\right)'=\dfrac{u'v-uv'}{v^2}$ avec $u(x)=${N}$ et $v(x)=${D}$. Pour tout réel $x>${r}$ :</p>$$\begin{aligned}f'(x)&=\dfrac{${par(a)}\left(${D}\right)-\left(${N}\right)\times${c}}{\left(${D}\right)^2}\\[2mm] &=\boxed{\dfrac{${n}}{\left(${D}\right)^2}}\end{aligned}$$<p>Le dénominateur est strictement positif : $f'(x)$ est du signe de $${n}$, donc $f$ est strictement ${n>0?'croissante':'décroissante'}.</p>`}; }

/* lecture graphique */
function svgFp(p,q,s){ const r=(q-p)/2,k=s*2/(r*r),f=x=>k*(x-p)*(x-q),W=440,H=300,x0=-5.5,x1=5.5,y0=-3.4,y1=3.4,X=x=>((x-x0)/(x1-x0)*W).toFixed(1),Y=y=>(H-(y-y0)/(y1-y0)*H).toFixed(1);
  let g='',l='',d=''; for(let i=-5;i<=5;i++){g+=`<line x1="${X(i)}" y1="0" x2="${X(i)}" y2="${H}"/>`;if(i)l+=`<text x="${X(i)}" y="${+Y(0)+16}" text-anchor="middle">${i<0?'−'+-i:i}</text>`} for(let j=-3;j<=3;j++)g+=`<line x1="0" y1="${Y(j)}" x2="${W}" y2="${Y(j)}"/>`;
  for(let i=0;i<=300;i++){const x=x0+(x1-x0)*i/300,y=Math.max(-8,Math.min(8,f(x)));d+=(i?'L':'M')+X(x)+' '+Y(y)}
  return `<svg viewBox="-6 -6 ${W+12} ${H+12}" style="width:100%;max-width:440px;display:block;margin:6px 0" role="img" aria-label="Courbe de la dérivée, qui coupe l'axe des abscisses en ${p} et ${q}"><defs><clipPath id="clipfp"><rect width="${W}" height="${H}"/></clipPath><marker id="arrfp" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" fill="var(--ink)"/></marker></defs><g stroke="var(--line)">${g}</g><line x1="0" y1="${Y(0)}" x2="${W}" y2="${Y(0)}" stroke="var(--ink)" stroke-width="1.3" marker-end="url(#arrfp)"/><line x1="${X(0)}" y1="${H}" x2="${X(0)}" y2="0" stroke="var(--ink)" stroke-width="1.3" marker-end="url(#arrfp)"/><g fill="var(--muted)" font-size="13">${l}<text x="${+X(0)-8}" y="${+Y(1)+4}" text-anchor="end">1</text></g><path d="${d}" clip-path="url(#clipfp)" fill="none" stroke="var(--pen)" stroke-width="2.6"/></svg>`; }
function gVarFp(){ const r=pick([1,2]),c=rint(-2,2),p=c-r,q=c+r,s=pick([1,-1]),v=s>0?'décroissante':'croissante',w=s>0?'croissante':'décroissante';
  return { q:R`<p>On a tracé la courbe de la <b>dérivée</b> $f'$ d'une fonction $f$ dérivable sur $\mathbb{R}$.</p>${svgFp(p,q,s)}<p>Laquelle de ces affirmations est vraie ?</p>`,
  opts:[{t:R`$f$ est ${v} sur $\left[${p}\,;${q}\right]$`,ok:true},{t:R`$f$ est ${w} sur $\left[${p}\,;${q}\right]$`,why:R`Sur cet intervalle, $f'(x)$ est ${s>0?'négatif':'positif'}.`},{t:R`$f$ est ${v} sur $\left]-\infty\,;${c}\right]$`,why:R`C'est la fonction $f'$ qui est ${v} sur cet intervalle. Pour les variations de $f$, on lit le <b>signe</b> de $f'$.`},{t:R`$f$ admet un ${s>0?'minimum':'maximum'} en $${c}$`,why:R`C'est $f'$ qui admet un extremum en $${c}$, pas $f$.`}],
  hint:R`Le signe de $f'(x)$ donne les variations de $f$ : regarde où la courbe est au-dessus de l'axe des abscisses.`,
  expl:R`<p>La courbe tracée est celle de $f'$. Elle coupe l'axe des abscisses en $${p}$ et en $${q}$.</p>`+tab({x:[MINF,`${p}`,`${q}`,PINF],rows:[{l:`f'(x)`,s:s>0?['+','0','-','0','+']:['-','0','+','0','-']},{l:'f',v:s>0?[['','b'],['','t'],['','b'],['','t']]:[['','t'],['','b'],['','t'],['','b']]}]})+R`<p>Sur $\left[${p}\,;${q}\right]$, $f'(x)${s>0?'\\leqslant':'\\geqslant'}0$ : $\boxed{f\text{ est ${v}}}$ sur cet intervalle.</p>`}; }
const eqD=(mn,md,pn,pd)=>{const c=mn===md?'':mn===-md?'-':fr(mn,md); return `y=${c}x${pn===0?'':(pn*pd>0?'+':'')+fr(pn,pd)}`};
function gTangEq(){ const t=mkTang(),{xA,yA,mn,md}=t,pn=yA*md-mn*xA,mm=fr(mn,md);
  return { q:tangIntro(t)+R`<p>Quelle est l'équation réduite de la tangente à $\mathcal{C}_f$ au point A ?</p>`,
  opts:[{t:m(eqD(mn,md,pn,md)),ok:true},{t:m(eqD(-mn,md,yA*md+mn*xA,md)),why:R`Regarde si la droite monte ou descend : le signe du coefficient directeur est faux.`},{t:m(eqD(mn,md,yA,1)),why:R`$${yA}$ est l'ordonnée de A, pas l'ordonnée à l'origine. On lit celle-ci en $x=0$, ou on la calcule.`},{t:m(eqD(mn,md,-pn,md)),why:R`Le coefficient directeur est juste, mais A n'appartient pas à cette droite : remplace $x$ par $${xA}$.`}],
  hint:R`Une équation de la tangente en $a$ est $y=f'(a)(x-a)+f(a)$.`,
  expl:R`<p>Le point A a pour coordonnées $(${xA}\,;${yA})$, donc $f(${xA})=${yA}$. La tangente passe par A et par B$(${t.xB}\,;${t.yB})$, donc :</p>$$f'(${xA})=\dfrac{${t.yB}-${par(yA)}}{${t.xB}-${par(xA)}}=${mm}$$<p>D'après le cours, la tangente a pour équation $y=f'(${xA})\left(x-${par(xA)}\right)+f(${xA})$, soit $\boxed{${eqD(mn,md,pn,md)}}$.</p>`}; }

/* convexité */
function gConvPow(pair){ const a=nz(-4,4),b=nz(-6,6),n=pair?pick([4,6]):pick([3,5,7]),u=lin(a,b),r=fr(-b,a),c1=n*a,c2=n*(n-1)*a*a,pu=(c,e)=>e===1?R`${c}\left(${u}\right)`:R`${c}\left(${u}\right)^{${e}}`,G=R`\left]-\infty\,;${r}\right]`,D=R`\left[${r}\,;+\infty\right[`,
    cv=R`$f$ est concave sur $${a>0?G:D}$ et convexe sur $${a>0?D:G}$`,vc_=R`$f$ est convexe sur $${a>0?G:D}$ et concave sur $${a>0?D:G}$`;
  const cal=R`<p>J'applique deux fois la formule du cours $\left(u^n\right)'=nu'u^{n-1}$, avec $u(x)=${u}$ et $u'(x)=${a}$. Pour tout réel $x$ :</p>$$\begin{aligned}f'(x)&=${n}\times${par(a)}\times\left(${u}\right)^{${n-1}}=${pu(c1,n-1)}\\ f''(x)&=${c1}\times${n-1}\times${par(a)}\times\left(${u}\right)${n===3?'':`^{${n-2}}`}=${pu(c2,n-2)}\end{aligned}$$`;
  const Z={ q:R`<p>On considère $f$ définie sur $\mathbb{R}$ par $f(x)=\left(${u}\right)^{${n}}$. On admet que $f$ est deux fois dérivable sur $\mathbb{R}$. Que peut-on dire de sa convexité ?</p>`,hint:R`Calcule $f''(x)$, puis étudie son signe.` };
  if(pair) return {...Z,opts:[{t:R`$f$ est convexe sur $\mathbb{R}$`,ok:true},{t:cv,why:R`$f''$ s'annule en $${r}$, mais sans changer de signe : l'exposant $${n-2}$ est pair.`},{t:vc_,why:R`$f''$ s'annule en $${r}$, mais sans changer de signe : l'exposant $${n-2}$ est pair.`},{t:R`$f$ est concave sur $\mathbb{R}$`,why:R`$f''(x)=${pu(c2,n-2)}$ est positif pour tout réel $x$.`}],
    expl:cal+R`<p>L'exposant $${n-2}$ est pair, donc $\left(${u}\right)^{${n-2}}\geqslant0$ et $f''(x)\geqslant0$ pour tout réel $x$ : $\boxed{f\text{ est convexe sur }\mathbb{R}}$.</p><p><span class="att">Attention :</span> $f''$ s'annule en $${r}$ <b>sans changer de signe</b> : $\mathcal{C}_f$ n'a pas de point d'inflexion.</p>`};
  return {...Z,opts:[{t:cv,ok:true},{t:vc_,why:R`Résous $${u}\geqslant0$${a<0?R` : on divise par $${a}<0$, le sens change`:''}.`},{t:R`$f$ est convexe sur $\mathbb{R}$`,why:R`$${c2}>0$, mais $${n===3?u:R`\left(${u}\right)^{${n-2}}`}$ change de signe : l'exposant est impair.`},{t:R`$f$ est concave sur $\mathbb{R}$`,why:R`$f''(x)$ change de signe en $${r}$.`}],
    expl:cal+R`<p>$${c2}>0$ et l'exposant $${n-2}$ est impair, donc $f''(x)$ est du signe de $${u}$. Or $${u}\geqslant0\iff x${a>0?'\\geqslant':'\\leqslant'}${r}$.</p>`+tab({x:[MINF,r,PINF],rows:[{l:`f''(x)`,s:a>0?['-','0','+']:['+','0','-']}]})+R`<p>Conclusion : ${cv}. $\mathcal{C}_f$ admet un point d'inflexion d'abscisse $${r}$.</p>`}; }
function gInflex(){ const k=nz(-3,3),c=nz(-9,9),d=nz(-9,9),a=-k,P=`x^3${st(3*k,'x^2')}${st(c)}${sg(d)}`;
  return { q:R`<p>On considère $f$ définie sur $\mathbb{R}$ par $f(x)=${P}$. La courbe $\mathcal{C}_f$ :</p>`,
  opts:[{t:R`admet un unique point d'inflexion, d'abscisse $${a}$`,ok:true},{t:R`admet un unique point d'inflexion, d'abscisse $${-a}$`,why:R`$6x${sg(6*k)}=0\iff x=${a}$ : attention au signe.`},{t:R`admet un unique point d'inflexion, d'abscisse $0$`,why:R`$f''(0)=${6*k}\neq0$.`},{t:R`n'admet pas de point d'inflexion`,why:R`$f''$ est une fonction affine non constante : elle s'annule en changeant de signe.`}],
  hint:R`Calcule $f''(x)$ : en quel réel s'annule-t-elle en changeant de signe ?`,
  expl:R`<p>Pour tout réel $x$, $f'(x)=3x^2${st(6*k)}${sg(c)}$ et $f''(x)=6x${sg(6*k)}$.</p><p>$6x${sg(6*k)}\geqslant0\iff x\geqslant${a}$ : $f''$ s'annule <b>en changeant de signe</b> en $${a}$.</p><p>$f$ est concave sur $\left]-\infty\,;${a}\right]$ et convexe sur $\left[${a}\,;+\infty\right[$. $\mathcal{C}_f$ admet un unique point d'inflexion, d'abscisse $\boxed{${a}}$.</p>`}; }

/* convexité : lecture graphique, avec des tangentes qui traversent la courbe ou non.
   f(x) = b + p(x - a) + k(x - a)^3 sur [u ; v] : inflexion en a, tangente de pente p en ce point. */
function mkConv(o={}){
  for(;;){
    const a=rint(-2,2),b=rint(-2,3),k=pick([1,-1])*pick([0.17,0.2,0.25,0.3]),p=o.p??pick([-2,-1,1,2,0]),u=a-pick(p?[3,3,4]:[2,3]),v=a+pick(p?[3,3,4]:[2,3]);
    const t={a,b,k,p,u,v,f:x=>b+p*(x-a)+k*(x-a)**3,d:x=>p+3*k*(x-a)**2};
    if(u<-5||v>5||!a&&!b)continue;
    let ok=true;for(let i=0;i<=60;i++){const y=t.f(u+(v-u)*i/60);if(y<-4.3||y>5.2)ok=false}
    if(ok)return t;
  }
}
/* pts : [{x, n, l}] où n est le nom du point et l la demi-longueur de la tangente tracée (toute la droite si l est absent) */
function svgConv(t,pts){
  const W=440,x0=-5.4,x1=5.4,y0=-4.7,y1=5.6,H=W*(y1-y0)/(x1-x0),X=x=>((x-x0)/(x1-x0)*W).toFixed(1),Y=y=>(H-(y-y0)/(y1-y0)*H).toFixed(1);
  let g='',d='',s='';
  for(let i=-5;i<=5;i++)g+=`<line x1="${X(i)}" y1="0" x2="${X(i)}" y2="${H}"/><line x1="0" y1="${Y(i)}" x2="${W}" y2="${Y(i)}"/>`;
  for(let i=0;i<=200;i++){const x=t.u+(t.v-t.u)*i/200;d+=(i?'L':'M')+X(x)+' '+Y(t.f(x))}
  for(const q of pts){const y=t.f(q.x),c=t.d(q.x),e=q.l?q.l/Math.hypot(1,c):20;s+=`<line x1="${X(q.x-e)}" y1="${Y(y-c*e)}" x2="${X(q.x+e)}" y2="${Y(y+c*e)}" stroke="var(--ok)" stroke-width="2"/>`}
  let l='';
  for(const q of pts){const y=t.f(q.x),c=t.d(q.x),w=t.k*(q.x-t.a),z=w>0?1:-1,n=Math.hypot(1,c),px=+X(q.x)+z*17*c/n,py=+Y(y)+z*17/n+5;   /* le nom, de l'autre côté de la tangente */
    l+=`<circle cx="${X(q.x)}" cy="${Y(y)}" r="4.5" fill="var(--ink)"/><text x="${px.toFixed(1)}" y="${py.toFixed(1)}" text-anchor="middle" stroke="var(--box)" stroke-width="4" paint-order="stroke">${q.n}</text>`}
  const bout=x=>`<circle cx="${X(x)}" cy="${Y(t.f(x))}" r="3.4" fill="var(--margin)"/>`;
  return `<svg viewBox="-6 -6 ${W+12} ${(H+12).toFixed(0)}" style="width:100%;max-width:440px;display:block;margin:6px 0" role="img" aria-label="Courbe de f et tangentes en ${pts.map(q=>q.n).join(', ')}"><defs><clipPath id="clipcv"><rect width="${W}" height="${H}"/></clipPath><marker id="arrcv" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" fill="var(--ink)"/></marker></defs><g stroke="var(--line)">${g}</g><line x1="0" y1="${Y(0)}" x2="${W}" y2="${Y(0)}" stroke="var(--ink)" stroke-width="1.3" marker-end="url(#arrcv)"/><line x1="${X(0)}" y1="${H}" x2="${X(0)}" y2="0" stroke="var(--ink)" stroke-width="1.3" marker-end="url(#arrcv)"/><g fill="var(--muted)" font-size="13"><text x="${X(1)}" y="${+Y(0)+16}" text-anchor="middle">1</text><text x="${+X(0)-7}" y="${+Y(1)+4}" text-anchor="end">1</text><text x="${+X(0)-7}" y="${+Y(0)+16}" text-anchor="end">0</text></g><g clip-path="url(#clipcv)"><path d="${d}" fill="none" stroke="var(--margin)" stroke-width="2.8"/>${s}</g>${bout(t.u)}${bout(t.v)}<g fill="var(--ink)" font-size="17" font-weight="700">${l}</g></svg>`;
}
const introC=(t,x)=>R`<p>On a tracé la courbe $\mathcal{C}_f$ d'une fonction $f$ deux fois dérivable sur $${crochet(t.u,t.v)}$, ${x}.</p>`;
const crochet=(x,y)=>R`\left[${x}\,;${y}\strut\right]`;
/* la courbe traverse-t-elle sa tangente en A ? (trav : oui ou non) */
function gTrav(trav){
  let t,x; do{t=mkConv(trav?{p:pick([-2,-1,1,2,0,0])}:{});x=trav?t.a:t.a+pick([-2,-1,1,2])}while(x<=t.u||x>=t.v);
  const s=t.k*(x-t.a)>0,c=t.d(x),hor=Math.abs(c)<.01,re=t.a-2*(x-t.a),recoupe=!trav&&re>=t.u&&re<=t.v,
    dit=s?'au-dessus':'en dessous';
  const non=R`A n'est pas un point d'inflexion : près de A, $\mathcal{C}_f$ reste du même côté de sa tangente`,oui=R`A est un point d'inflexion : $\mathcal{C}_f$ traverse sa tangente en A`;
  return { q:introC(t,`et sa tangente au point A d'abscisse $${x}$`)+svgConv(t,[{x,n:'A'}])+`<p>Quelle affirmation est vraie ?</p>`,
    opts:trav?[{t:oui,ok:true},{t:non,why:R`Regarde de part et d'autre de A : à gauche, $\mathcal{C}_f$ est ${t.k>0?'en dessous':'au-dessus'} de la tangente ; à droite, elle est ${t.k>0?'au-dessus':'en dessous'}.`},
        {t:hor?R`A n'est pas un point d'inflexion, car la tangente est parallèle à l'axe des abscisses`:R`A n'est pas un point d'inflexion, car $f'(${x})\neq0$`,why:R`La valeur de $f'(${x})$ ne dit rien sur l'inflexion : on regarde si la courbe traverse sa tangente.`},
        {t:R`$f$ est convexe sur $${crochet(t.u,t.v)}$`,why:R`Une fonction convexe a sa courbe au-dessus de toutes ses tangentes. Ici, $\mathcal{C}_f$ passe d'un côté à l'autre de la tangente en A.`}]
      :[{t:non,ok:true},{t:oui,why:R`Près de A, $\mathcal{C}_f$ est ${dit} de la tangente <b>des deux côtés</b> : elle la touche sans la traverser.`},
        recoupe?{t:R`A est un point d'inflexion, car la tangente recoupe $\mathcal{C}_f$ en un autre point`,why:R`Que la tangente recoupe la courbe plus loin ne compte pas : on regarde ce qui se passe <b>en A</b>.`}:{t:R`A est un point d'inflexion, car toute tangente touche $\mathcal{C}_f$ en un seul point`,why:R`Il faut que la courbe <b>traverse</b> la tangente en A, pas seulement qu'elle la touche.`},
        {t:R`$f''(${x})=0$`,why:R`Près de A, $\mathcal{C}_f$ est ${dit} de sa tangente : $f$ y est ${s?'convexe':'concave'}, et la convexité ne change pas en $${x}$.`}],
    hint:R`Suis la courbe de gauche à droite en passant par A : change-t-elle de côté par rapport à la tangente ?`,
    expl:trav?R`<p>À gauche de A, $\mathcal{C}_f$ est ${t.k>0?'en dessous':'au-dessus'} de la tangente ; à droite de A, elle est ${t.k>0?'au-dessus':'en dessous'}. $\mathcal{C}_f$ <b>traverse sa tangente</b> en A : A est un point d'inflexion.</p>${hor?R`<p>La tangente est parallèle à l'axe des abscisses, donc $f'(${x})=0$, mais $f$ n'a pas d'extremum en $${x}$.</p>`:''}`
      :R`<p>Près de A, $\mathcal{C}_f$ est ${dit} de la tangente, à gauche comme à droite : elle ne la traverse pas en A. Donc A n'est pas un point d'inflexion.</p>${recoupe?R`<p><span class="att">Attention :</span> la tangente recoupe $\mathcal{C}_f$ plus loin, mais cela ne concerne pas le point A.</p>`:''}<p>Le point d'inflexion de $\mathcal{C}_f$ a pour abscisse $${t.a}$.</p>` };
}
/* trois tangentes : laquelle est traversée par la courbe ? */
function gTroisT(){
  let t,X; do{t=mkConv();X=[t.a-pick([1.5,2]),t.a,t.a+pick([1.5,2])]}while(t.v-t.u<6||X.some(x=>Math.abs(t.d(x))>3.2)||t.p===0&&Math.random()<.5);
  const N=['A','B','C'],aucun=Math.random()<.2,P=aucun?[t.a-2.2,t.a-1.1,t.a+1.7]:X,n=shuffle(N),pts=P.map((x,i)=>({x,n:n[i],l:x===t.a?2.7:1.8})),i=aucun?-1:1;
  const cote=x=>t.k*(x-t.a)>0?'au-dessus':'en dessous';
  return { q:introC(t,`et ses tangentes aux points A, B et C`)+svgConv(t,pts)+R`<p>En lequel de ces points $\mathcal{C}_f$ traverse-t-elle sa tangente ?</p>`,
    opts:[...pts.map((q,j)=>j===i?{t:`En ${q.n}`,ok:true}:{t:`En ${q.n}`,why:R`Près de ${q.n}, $\mathcal{C}_f$ est ${cote(q.x)} de la tangente des deux côtés.`}),
      aucun?{t:`En aucun de ces trois points`,ok:true}:{t:`En aucun de ces trois points`,why:R`Regarde le point ${pts[1].n} : à gauche, $\mathcal{C}_f$ est ${t.k>0?'en dessous':'au-dessus'} de la tangente, et à droite elle est ${t.k>0?'au-dessus':'en dessous'}.`}],
    hint:R`Pour chaque point, compare la position de la courbe par rapport à la tangente juste avant et juste après le point.`,
    expl:pts.map((q,j)=>j===i?R`<p>En ${q.n}, $\mathcal{C}_f$ passe d'un côté à l'autre de la tangente : elle la <b>traverse</b>. ${q.n} est un point d'inflexion.</p>`:R`<p>Près de ${q.n}, $\mathcal{C}_f$ est ${cote(q.x)} de la tangente : elle ne la traverse pas.</p>`).join('') };
}
/* convexe, concave : intervalles */
function gConvLire(){
  const t=mkConv(),G=crochet(t.u,t.a),D=crochet(t.a,t.v),T=crochet(t.u,t.v),[cv,cc]=t.k>0?[D,G]:[G,D],dir=t.f(t.v)>t.f(t.u);
  return { q:introC(t,`et sa tangente au point A d'abscisse $${t.a}$, qu'elle traverse en A`)+svgConv(t,[{x:t.a,n:'A'}])+`<p>Que peut-on lire sur la convexité de $f$ ?</p>`,
    opts:[{t:R`$f$ est concave sur $${cc}$ et convexe sur $${cv}$`,ok:true},{t:R`$f$ est convexe sur $${cc}$ et concave sur $${cv}$`,why:R`Sur $${cv}$, $\mathcal{C}_f$ est au-dessus de ses tangentes : $f$ y est convexe.`},
      {t:R`$f$ est convexe sur $${T}$`,why:R`$\mathcal{C}_f$ traverse sa tangente en A : la convexité change en $${t.a}$.`},{t:R`$f$ est concave sur $${T}$`,why:R`$\mathcal{C}_f$ traverse sa tangente en A : la convexité change en $${t.a}$.`}],
    hint:R`$f$ est convexe là où $\mathcal{C}_f$ est au-dessus de ses tangentes, et concave là où elle est en dessous.`,
    expl:R`<p>Sur $${cc}$, $\mathcal{C}_f$ est <b>en dessous</b> de ses tangentes : $f$ est concave.</p><p>Sur $${cv}$, $\mathcal{C}_f$ est <b>au-dessus</b> de ses tangentes : $f$ est convexe.</p><p>La convexité change en $${t.a}$ : A est un point d'inflexion, et c'est là que $\mathcal{C}_f$ traverse sa tangente.</p>` };
}
/* plusieurs tangentes, toutes du même côté de la courbe */
function gToutesT(){
  const w=Math.random()<.5,s=w?1:-1,h=pick([0.3,0.4,0.5]),l=h>.45?2:h>.35?3:3,e=pick([0,1,-1]),c0=rint(-1,1),u=c0-l,v=c0+l+(h<.35?1:0),y=w?rint(-3,-1):rint(2,4),
    K={u,v,k:s,a:-99,f:x=>y+s*h*(x-c0)**2,d:x=>2*s*h*(x-c0)},m=(v-u)/4,pts=[u+m*.8,u+m*(2+.25*e),u+m*3.2].map((x,i)=>({x,n:'ABC'[i],l:2.4})),J=crochet(u,v),mot=w?'convexe':'concave',autre=w?'concave':'convexe';
  return { q:introC(K,`et ses tangentes aux points A, B et C`)+svgConv(K,pts)+`<p>Que peut-on lire sur ce graphique ?</p>`,
    opts:[{t:R`$f$ est ${mot} sur $${J}$ : $\mathcal{C}_f$ est ${w?'au-dessus':'en dessous'} de ses tangentes`,ok:true},{t:R`$f$ est ${autre} sur $${J}$ : $\mathcal{C}_f$ est ${w?'au-dessus':'en dessous'} de ses tangentes`,why:R`La position est bien lue, mais une courbe ${w?'au-dessus':'en dessous'} de ses tangentes est celle d'une fonction ${mot}.`},
      {t:R`$f$ est ${autre} sur $${J}$ : $\mathcal{C}_f$ est ${w?'en dessous':'au-dessus'} de ses tangentes`,why:R`Relis la figure : en A, en B et en C, $\mathcal{C}_f$ est ${w?'au-dessus':'en dessous'} de la tangente.`},{t:R`B est un point d'inflexion de $\mathcal{C}_f$`,why:R`En B, $\mathcal{C}_f$ ne traverse pas sa tangente : elle reste ${w?'au-dessus':'en dessous'}.`}],
    hint:R`En A, en B et en C, la courbe est-elle au-dessus ou en dessous de la tangente ?`,
    expl:R`<p>$\mathcal{C}_f$ est ${w?'au-dessus':'en dessous'} de chacune de ses tangentes et n'en traverse aucune : $\boxed{f\text{ est ${mot} sur }${J}}$.</p>` };
}
/* au point d'inflexion : lire f'(a) et f''(a) */
function gInfLire(){
  const t=mkConv({p:pick([-2,-1,1,2])}),{a,b,p}=t,y=[b,-p,3].find(v=>v&&v!==p);
  return { q:introC(t,`et sa tangente au point A$\\left(${a}\\,;${b}\\right)$, qu'elle traverse en A`)+svgConv(t,[{x:a,n:'A'}])+R`<p>Lire graphiquement $f'(${a})$ et $f''(${a})$.</p>`,
    opts:[{t:R`$f'(${a})=${p}$ et $f''(${a})=0$`,ok:true},{t:R`$f'(${a})=0$ et $f''(${a})=${p}$`,why:R`C'est $f'(${a})$ qui est le coefficient directeur de la tangente. L'inflexion donne $f''(${a})=0$.`},
      {t:R`$f'(${a})=${y}$ et $f''(${a})=0$`,why:y===b?R`$${b}$ est l'ordonnée de A, c'est-à-dire $f(${a})$. $f'(${a})$ est le coefficient directeur de la tangente.`:R`Relis le coefficient directeur de la tangente : quand $x$ augmente de $1$, de combien varie $y$ ?`},
      {t:R`$f'(${a})=0$ et $f''(${a})=0$`,why:R`La tangente en A n'est pas parallèle à l'axe des abscisses : $f'(${a})\neq0$.`}],
    hint:R`$f'(${a})$ est le coefficient directeur de la tangente en A. Que vaut $f''$ en un point d'inflexion ?`,
    expl:R`<p>Quand $x$ augmente de $1$, l'ordonnée du point de la tangente ${p>0?'augmente':'diminue'} de $${Math.abs(p)}$ : son coefficient directeur est $${p}$, donc $f'(${a})=${p}$.</p><p>$\mathcal{C}_f$ traverse sa tangente en A : A est un point d'inflexion, donc $f''$ s'annule en changeant de signe en $${a}$, et $f''(${a})=0$.</p>` };
}

/* droites de l'espace */
const ORT=[[[1,2,-1],[1,0,1]],[[1,-1,1],[1,2,1]],[[2,1,0],[1,-2,1]],[[1,1,-2],[1,1,1]],[[0,1,1],[2,1,-1]],[[3,1,1],[1,-2,-1]]],OBL=[[[1,2,-1],[1,1,1]],[[1,0,1],[1,1,0]],[[2,-1,1],[1,0,1]],[[1,1,2],[2,-1,1]],[[1,-2,1],[1,1,-1]]];
function gDroites(type){ const T=type||pick(['perp','ortho','sec']); let u,v,A,B,s,P,e=[1,1,1];
  for(;;){ [u,v]=pick(T==='sec'?OBL:ORT); if(Math.random()<.5)[u,v]=[v,u]; P=pick3(); const t0=nz(-2,2),k0=nz(-2,2);
    A=add(P,u,-t0);B=add(P,v,-k0); if(T==='ortho'){const w=[[1,0,0],[0,1,0],[0,0,1]][rint(0,2)];B=add(B,w,nz(-2,2))}
    if([...A,...B].some(x=>Math.abs(x)>6)) continue;
    s=resoudre(u,mul(-1,v),add(B,A,-1),['t','k'],(i,t,k)=>`${som(A[i],[u[i],t])}=${som(B[i],[v[i],k])}`); if(!s) continue;
    s.g=A[s.l]+s.s*u[s.l];s.h2=B[s.l]+s.r*v[s.l]; if((s.g===s.h2)===(T==='ortho')) continue; break; }
  const R1={perp:'perpendiculaires',ortho:'orthogonales, mais non sécantes',sec:'sécantes, mais pas perpendiculaires',par:'parallèles'},ds=dot(u,v);
  const W={perp:T==='ortho'?R`Des droites perpendiculaires sont orthogonales <b>et sécantes</b> : ici, il n'y a pas de point commun.`:R`$\vec u\cdot\vec v=${ds}\neq0$ : les droites ne sont pas orthogonales.`,ortho:T==='perp'?R`Le système a une solution : les droites ont un point commun.`:R`$\vec u\cdot\vec v=${ds}\neq0$.`,sec:T==='perp'?R`$\vec u\cdot\vec v=0$ : les droites sécantes sont aussi orthogonales.`:R`Le système n'a pas de solution : il n'y a pas de point commun.`,par:R`Les vecteurs directeurs ne sont pas colinéaires.`};
  return { q:R`<p>L'espace est muni d'un repère orthonormé. On considère les droites :</p>$$d:${para(A,u,'t')}$$$$d':${para(B,v,'k')}$$<p>Les droites $d$ et $d'$ sont :</p>`,
  opts:[{t:R1[T],ok:true},...['perp','ortho','sec','par'].filter(x=>x!==T).map(x=>({t:R1[x],why:W[x]}))],
  hint:R`Calcule le produit scalaire des vecteurs directeurs, puis cherche s'il existe un point commun.`,
  expl:R`<p>$d$ est dirigée par $${vc('u',u)}$ et $d'$ par $${vc('v',v)}$, qui ne sont pas colinéaires.</p>$$\vec u\cdot\vec v=${u.map((x,i)=>`${i?par(x):x}\\times${par(v[i])}`).join('+')}=${ds}$$<p>${ds?R`$\vec u\cdot\vec v\neq0$ : les droites ne sont <b>pas orthogonales</b>.`:R`Les droites sont donc <b>orthogonales</b>. Sont-elles sécantes ?`}</p><p>Les droites $d$ et $d'$ sont sécantes si, et seulement si, il existe des réels $t$ et $k$ tels que :</p>$$${SYN([0,1,2].map(i=>`${aff(A[i],u[i],'t')}=${aff(B[i],v[i],'k')}`))}$$${s.h}<p>Je vérifie l'équation (${s.l+1}) avec $t=${s.s}$ et $k=${s.r}$ :</p><p>• d'une part, $${egal(som(A[s.l],[u[s.l],s.s]),s.g)}$ ;<br>• d'autre part, $${egal(som(B[s.l],[v[s.l],s.r]),s.h2)}$.</p>${s.g===s.h2?R`<p>L'équation (${s.l+1}) est vérifiée. Le système admet une solution, $t=${s.s}$ et $k=${s.r}$ : les droites sont sécantes.</p><p>Je remplace $t$ par $${s.s}$ dans la représentation paramétrique de $d$ :</p>${coord(A,u,s.s,P)}<p>Le point d'intersection a pour coordonnées $(${P[0]}\,;${P[1]}\,;${P[2]})$.</p>`:R`<p>$${s.g}\neq${s.h2}$ : l'équation (${s.l+1}) n'est pas vérifiée. Le système n'a pas de solution : les droites ne sont pas sécantes.</p>`}<p>Conclusion : $d$ et $d'$ sont <b>${R1[T]}</b>.</p>`}; }

/* plans et distances */
const N3=[[1,2,2],[2,1,-2],[2,-1,2],[1,-2,2],[2,2,-1],[2,-2,1]];
function gPlan(){ const n=pick([[2,1,-3],[1,-2,1],[3,-1,2],[1,4,-2],[2,-3,1],...N3]); let A,d; do{A=pick3();d=-dot(n,A)}while(!d||A.join()===n.join()||dot(A,A)<3);
  return { q:R`<p>L'espace est muni d'un repère orthonormé. Une équation cartésienne du plan $\mathcal{P}$ passant par $${pt('A',A)}$ et de vecteur normal $${vc('n',n)}$ est :</p>`,
  opts:[{t:m(planEq(n,d)),ok:true},{t:m(planEq(n,-d)),why:R`Les coordonnées de A ne vérifient pas cette équation : attention au signe de $d$.`},{t:m(planEq(A,d)),why:R`Les coefficients de $x$, $y$ et $z$ sont les coordonnées du <b>vecteur normal</b>, pas celles du point.`},{t:m(planEq(n,0)),why:R`Ce plan passe par l'origine du repère, pas par A.`}],
  hint:R`$\mathcal{P}$ a une équation de la forme $ax+by+cz+d=0$, où $a$, $b$ et $c$ sont les coordonnées de $\vec n$.`,
  expl:R`<p>$${vc('n',n)}$ est normal à $\mathcal{P}$, donc $\mathcal{P}$ admet une équation de la forme $${planEq(n,0).replace('=0','')}+d=0$, avec $d\in\mathbb{R}$.</p>$$\begin{aligned}A\in\mathcal{P}&\iff${n.map((x,i)=>`${i?par(x):x}\\times${par(A[i])}`).join('+')}+d=0\\ &\iff d=${d}\end{aligned}$$<p>Une équation cartésienne de $\mathcal{P}$ est $\boxed{${planEq(n,d)}}$.</p>`}; }
function gDistPlan(){ const n=pick(N3); let H,k,M,d; do{H=[rint(-2,3),rint(-2,3),rint(-2,3)];k=pick([1,-1,2,-2]);M=add(H,n,k);d=-dot(n,H)}while(!d);
  const D=3*Math.abs(k),t=-k;
  return { q:R`<p>L'espace est muni d'un repère orthonormé. On considère le plan $\mathcal{P}$ d'équation $${planEq(n,d)}$ et le point $${pt('M',M)}$. La distance du point $M$ au plan $\mathcal{P}$ est égale à :</p>`,
  opts:[{t:m(`${D}`),ok:true},{t:m(`${D*D}`),why:R`C'est $MH^2$ : il ne faut pas oublier la racine carrée.`},{t:m(`${Math.abs(k)}`),why:R`C'est la valeur absolue du paramètre $t$. Il faut encore calculer la distance $MH$.`},{t:m('0'),why:R`Les coordonnées de $M$ ne vérifient pas l'équation de $\mathcal{P}$ : $M\notin\mathcal{P}$.`}],
  hint:R`Cherche le projeté orthogonal $H$ de $M$ sur $\mathcal{P}$ : la distance cherchée est $MH$.`,
  expl:R`<p>La droite $\Delta$ passant par $M$ et orthogonale à $\mathcal{P}$ est dirigée par le vecteur normal $${vc('n',n)}$ :</p>$$\Delta:${para(M,n,'t')}$$<p>Le projeté orthogonal $H$ de $M$ sur $\mathcal{P}$ est le point d'intersection de $\Delta$ et de $\mathcal{P}$. Je résous le système :</p>$$${SYN([...['x','y','z'].map((c,i)=>`${c}=${aff(M[i],n[i],'t')}`),planEq(n,d)])}$$<p>Je remplace $x$, $y$ et $z$ dans l'équation (4) :</p>${etapes([som(0,...n.map((c,i)=>[c,aff(M[i],n[i],'t')]))+sg(d)+'=0',R`9t${sg(9*k)}=0`,`t=${t}`])}<p>Je remplace $t$ par $${t}$ dans les équations (1), (2) et (3) :</p>${coord(M,n,t,H)}<p>Donc $${pt('H',H)}$ et $\overrightarrow{MH}${col(...H.map((h,i)=>`${h}-${par(M[i])}`))}$, soit $\overrightarrow{MH}${col(...[0,1,2].map(i=>t*n[i]))}$.</p>$$MH=\sqrt{${[0,1,2].map(i=>`${par(t*n[i])}^2`).join('+')}}=\sqrt{${D*D}}=${D}$$<p>La distance de $M$ à $\mathcal{P}$ est $\boxed{${D}}$.</p>`}; }

/* volumes */
function gVolO(){ let a,b,c; do{a=rint(1,6);b=rint(1,6);c=rint(1,6)}while(a*b*c%6||a*b*c<12||new Set([a,b,c]).size<3); const V=a*b*c/6;
  return { q:R`<p>L'espace est muni d'un repère orthonormé $\left(O\,;\vec\imath,\vec\jmath,\vec k\right)$. On considère les points $A(${a}\,;0\,;0)$, $B(0\,;${b}\,;0)$ et $C(0\,;0\,;${c})$. Le volume du tétraèdre $OABC$ est égal à :</p>`,
  opts:[{t:m(`${V}`),ok:true},{t:m(`${2*V}`),why:R`L'aire du triangle $OAB$ est $\dfrac{OA\times OB}{2}$ : il manque le $\dfrac12$.`},{t:m(`${3*V}`),why:R`Il manque le facteur $\dfrac13$ de la formule du volume.`},{t:m(`${6*V}`),why:R`C'est le volume du pavé droit de côtés $OA$, $OB$ et $OC$.`}],
  hint:R`Prends pour base le triangle $OAB$, rectangle en $O$.`,
  expl:R`<p>Les droites $(OA)$, $(OB)$ et $(OC)$ sont deux à deux perpendiculaires, car le repère est orthonormé.</p><p>Je prends pour base le triangle $OAB$, rectangle en $O$ : $\mathcal{B}=\dfrac{OA\times OB}{2}=\dfrac{${a}\times${b}}{2}=${fr(a*b,2)}$.</p><p>La droite $(OC)$ est orthogonale au plan $(OAB)$ : la hauteur est $OC=${c}$.</p>$$V=\dfrac13\times\mathcal{B}\times OC=\dfrac13\times${fr(a*b,2)}\times${c}=\boxed{${V}}$$`}; }
function gHaut(){ let S,h; do{S=rint(2,9);h=rint(2,6)}while(S*h%3||S===h||S*h/3===h); const V=S*h/3;
  return { q:R`<p>Un tétraèdre $ABCD$ a pour volume $V=${V}$ et le triangle $BCD$ a pour aire $${S}$. La distance du point $A$ au plan $(BCD)$ est égale à :</p>`,
  opts:[{t:m(`${h}`),ok:true},{t:m(fr(V,S)),why:R`On a $V=\dfrac13\times\mathcal{B}\times h$ : il manque le facteur $3$.`},{t:m(fr(V,3*S)),why:R`On multiplie le volume par $3$, on ne le divise pas.`},{t:m(fr(3*S,V)),why:R`Le quotient est inversé.`}].filter((o,i,t)=>t.findIndex(x=>x.t===o.t)===i),
  hint:R`La distance cherchée est la hauteur $AH$ relative à la base $BCD$.`,
  expl:R`<p>Je note $H$ le projeté orthogonal de $A$ sur le plan $(BCD)$. La distance cherchée est la hauteur $AH$.</p>$$V=\dfrac13\times\text{aire}(BCD)\times AH\iff AH=\dfrac{3V}{\text{aire}(BCD)}=\dfrac{3\times${V}}{${S}}=${h}$$<p>La distance de $A$ au plan $(BCD)$ est $\boxed{${h}}$.</p><p>C'est l'idée à retenir : quand on connaît le volume et l'aire d'une base, on en déduit la distance d'un point à un plan.</p>`}; }
function gPyr(){ const a=pick([2,3,4,6]),q=a**3;
  return { q:R`<p>On considère le cube $ABCDEFGH$ d'arête $${a}$ ci-dessous. Le volume de la pyramide $EABCD$ (de sommet $E$ et de base $ABCD$) est égal à :</p><div class="fig" style="max-width:270px">${cube('')}</div>`,
  opts:[{t:m(fr(q,3)),ok:true},{t:m(fr(q,6)),why:R`La base est le carré $ABCD$, pas un triangle.`},{t:m(fr(q,2)),why:R`Le facteur est $\dfrac13$, pas $\dfrac12$.`},{t:m(`${q}`),why:R`C'est le volume du cube : il manque le facteur $\dfrac13$.`}],
  hint:R`La droite $(EA)$ est orthogonale au plan $(ABC)$.`,
  expl:R`<p>La base est le carré $ABCD$, d'aire $\mathcal{B}=${a}^2=${a*a}$. La droite $(EA)$ est orthogonale au plan $(ABC)$ : la hauteur est $EA=${a}$.</p>$$V=\dfrac13\times\mathcal{B}\times EA=\dfrac13\times${a*a}\times${a}=\boxed{${fr(q,3)}}$$<p>Le volume de la pyramide est le tiers de celui du cube.</p>`}; }

/* ===== Vecteurs de l'espace, produit scalaire ===== */
const mul=(k,a)=>a.map(x=>k*x), CV=a=>col(...a), difs=t=>new Set(t.map(x=>x.join())).size===t.length;
const calc=(u,v)=>u.map((x,i)=>`${i?par(x):x}\\times${par(v[i])}`).join('+');
const VC={A:[0,0,0],B:[1,0,0],C:[1,1,0],D:[0,1,0],E:[0,0,1],F:[1,0,1],G:[1,1,1],H:[0,1,1]};
function gColin(){ const w=pick([[1,-2,3],[2,1,-1],[1,3,-2],[-1,2,4],[3,1,-2],[2,-3,1]]); let p,n; do{p=pick([2,3,-2]);n=pick([-1,1,2,-3,4])}while(p===n||n===-p);
  const u=mul(p,w),v=mul(n,w),k=fr(n,p),kk=n/p<0?R`\left(${k}\right)`:k;
  return { q:R`<p>On considère le vecteur $${vc('u',u)}$. Lequel de ces vecteurs est colinéaire à $\vec u$ ?</p>`,
  opts:[{t:m(vc('v',v)),ok:true},{t:m(vc('v',[v[0],v[1],-v[2]])),why:R`Le coefficient change de signe pour la troisième coordonnée.`},{t:m(vc('v',[v[0],2*v[1],v[2]])),why:R`Le coefficient n'est pas le même pour la deuxième coordonnée.`},{t:m(vc('v',u.map(x=>x+5))),why:R`On a ajouté $5$ à chaque coordonnée : il faut multiplier par un même réel.`}],
  hint:R`Cherche un réel $k$ tel que $\vec v=k\,\vec u$, le même pour les trois coordonnées.`,
  expl:R`<p>$\vec v$ est colinéaire à $\vec u$ si, et seulement si, il existe un réel $k$ tel que $\vec v=k\,\vec u$ : il faut le <b>même</b> coefficient pour les trois coordonnées.</p><p>Pour $${vc('v',v)}$ :</p>$$${v.map((x,i)=>R`${x}=${k}\times${par(u[i])}`).join(R`\ ;\ `)}$$<p>donc $\boxed{\vec v=${n===-p?'-':k}\,\vec u}$.</p>`}; }
function gAlign(){ let A,w,k,C,B,o; do{A=pick3();w=pick([[1,2,-1],[2,-1,1],[1,-1,3],[-1,2,2],[1,1,-2]]);k=pick([2,3,-1,-2]);B=add(A,w);C=add(A,w,k);o=[C[2],k*w[2],B[2]+k*w[2],A[2]-k*w[2]]}while(!A[2]||new Set(o).size<4);
  const AC=[C[0]-A[0],C[1]-A[1]];
  return { q:R`<p>On considère les points $${pt('A',A)}$, $${pt('B',B)}$ et $C(${C[0]}\,;${C[1]}\,;m)$, où $m$ est un réel. Les points $A$, $B$ et $C$ sont alignés pour :</p>`,
  opts:[{t:m(`m=${o[0]}`),ok:true},{t:m(`m=${o[1]}`),why:R`C'est la cote du vecteur $\vect{AC}$, pas celle du point $C$.`},{t:m(`m=${o[2]}`),why:R`On part du point $A$ : c'est $\vect{AC}$ qui est égal à $${cx(k,R`\vect{AB}`)}$, pas $\vect{BC}$.`},{t:m(`m=${o[3]}`),why:R`Il y a une erreur de signe dans la cote de $\vect{AC}$.`}],
  hint:R`Calcule les coordonnées de $\vect{AB}$ et de $\vect{AC}$, puis cherche le coefficient avec les deux premières coordonnées.`,
  expl:R`<p>$A$, $B$ et $C$ sont alignés si, et seulement si, $\vect{AB}$ et $\vect{AC}$ sont colinéaires.</p>$$\vect{AB}${CV(w)}\qquad\vect{AC}${col(AC[0],AC[1],'m'+sg(-A[2]))}$$<p>c'est-à-dire si, et seulement si, il existe un réel $k$ tel que $\vect{AC}=k\,\vect{AB}$ :</p>$$${SYN([`${AC[0]}=${som(0,[w[0],'k'])}`,`${AC[1]}=${som(0,[w[1],'k'])}`,`m${sg(-A[2])}=${som(0,[w[2],'k'])}`])}$$<p>Les équations (1) et (2) donnent toutes les deux $k=${k}$.</p><p>Je remplace $k$ par $${k}$ dans l'équation (3) :</p>${etapes([`m${sg(-A[2])}=${som(0,[w[2],k])}`,R`\boxed{m=${C[2]}}`])}`}; }
function gCopl(){ let a,b,u,v,w,s; do{[u,v]=pick([[[1,2,-1],[1,1,1]],[[1,1,2],[2,-1,1]],[[1,-2,1],[1,1,-1]],[[2,1,-1],[1,-1,3]],[[1,3,1],[2,1,-1]],[[3,1,2],[-1,2,1]]]);a=nz(-3,3);b=nz(-3,3);w=add(mul(a,u),mul(b,v))}while(Math.abs(a)===Math.abs(b)||w.filter(t=>!t).length>1||!(s=resoudre(u,v,w,[R`\alpha`,R`\beta`],(i,x,y)=>`${som(0,[u[i],x],[v[i],y])}=${w[i]}`)));
  const cl=(p,q)=>R`\vec w=${cx(p,R`\vec u`)}${st(q,R`\vec v`)}`;
  return { q:R`<p>On considère les vecteurs $${vc('u',u)}$, $${vc('v',v)}$ et $${vc('w',w)}$. Laquelle de ces affirmations est vraie ?</p>`,
  opts:[{t:R`$${cl(a,b)}$, donc $\vec u$, $\vec v$ et $\vec w$ sont coplanaires`,ok:true},{t:R`$${cl(b,a)}$, donc $\vec u$, $\vec v$ et $\vec w$ sont coplanaires`,why:R`Les deux coefficients sont échangés : vérifie avec les coordonnées.`},{t:R`$${cl(a,-b)}$, donc $\vec u$, $\vec v$ et $\vec w$ sont coplanaires`,why:R`Il y a une erreur de signe devant $\vec v$ : vérifie avec les coordonnées.`},{t:R`$\vec u$, $\vec v$ et $\vec w$ ne sont pas coplanaires`,why:R`Il existe bien deux réels $\alpha$ et $\beta$ tels que $\vec w=\alpha\vec u+\beta\vec v$.`}],
  hint:R`Pour chaque égalité proposée, calcule les trois coordonnées du membre de droite.`,
  expl:R`<p>$\vec u$ et $\vec v$ ne sont pas colinéaires. Les trois vecteurs sont donc coplanaires si, et seulement si, $\vec w$ est une <b>combinaison linéaire</b> de $\vec u$ et $\vec v$.</p><p>Je cherche donc deux réels $\alpha$ et $\beta$ tels que $\vec w=\alpha\vec u+\beta\vec v$ :</p>$$${SYN([0,1,2].map(i=>`${som(0,[u[i],R`\alpha`],[v[i],R`\beta`])}=${w[i]}`))}$$${s.h}<p>Je vérifie l'équation (${s.l+1}) : $${som(0,[u[s.l],a],[v[s.l],b])}=${w[s.l]}$. Elle est vérifiée.</p><p>Conclusion : $\boxed{${cl(a,b)}}$, les vecteurs sont coplanaires.</p>`}; }
function gParal(){ let A,B,C,D,o; do{A=pick3();B=pick3();C=pick3();D=add(add(A,C),B,-1);o=[D,add(add(A,B),C,-1),add(add(B,C),A,-1),add(A,C)];}while(!difs([A,B,C,...o])||(()=>{const a=add(B,A,-1),b=add(C,A,-1);return a[0]*b[1]===a[1]*b[0]&&a[0]*b[2]===a[2]*b[0]&&a[1]*b[2]===a[2]*b[1]})());
  const eq=['x','y','z'].map((t,i)=>R`${C[i]}-${t}=${B[i]-A[i]}`).join(R`\\ `),so=['x','y','z'].map((t,i)=>R`${t}=${D[i]}`).join(R`\\ `);
  return { q:R`<p>On considère les points $${pt('A',A)}$, $${pt('B',B)}$ et $${pt('C',C)}$. Le quadrilatère $ABCD$ est un parallélogramme lorsque :</p>`,
  opts:[{t:m(pt('D',o[0])),ok:true},{t:m(pt('D',o[1])),why:R`Avec ce point, c'est $ADBC$ qui est un parallélogramme : attention à l'ordre des lettres.`},{t:m(pt('D',o[2])),why:R`Avec ce point, $\vect{AB}=\vect{CD}$ : c'est $ABDC$ qui est un parallélogramme.`},{t:m(pt('D',o[3])),why:R`On a oublié de soustraire les coordonnées de $B$.`}],
  hint:R`$ABCD$ est un parallélogramme si, et seulement si, $\vect{AB}=\vect{DC}$.`,
  expl:R`<p>$ABCD$ est un parallélogramme si, et seulement si, $\vect{AB}=\vect{DC}$. Attention à l'ordre des lettres.</p><p>Je note $D(x\,;y\,;z)$. On a $\vect{AB}${CV(add(B,A,-1))}$, donc :</p>$$\left\{\begin{array}{l}${eq}\end{array}\right.\iff\left\{\begin{array}{l}${so}\end{array}\right.$$<p>Conclusion : $\boxed{${pt('D',D)}}$.</p>`}; }
function gDot(){ let u,v; do{u=[nz(-4,4),nz(-4,4),nz(-4,4)];v=[nz(-4,4),nz(-4,4),nz(-4,4)]}while(dot(u,v)===0||new Set([dot(u,v),-dot(u,v),dot(u.map(Math.abs),v.map(Math.abs))]).size<3);
  const p=u.map((x,i)=>x*v[i]),s=dot(u,v);
  return { q:R`<p>L'espace est muni d'un repère orthonormé. On considère $${vc('u',u)}$ et $${vc('v',v)}$. Le produit scalaire $\vec u\cdot\vec v$ est égal à :</p>`,
  opts:[{t:m(`${s}`),ok:true},{t:R`le vecteur $(${p.join(R`\,;`)})$`,why:R`Un produit scalaire est un nombre réel : il faut ajouter les trois produits.`},{t:m(`${dot(u.map(Math.abs),v.map(Math.abs))}`),why:R`Attention aux signes des produits.`},{t:m(`${-s}`),why:R`Attention aux signes des produits.`}],
  hint:R`Dans un repère orthonormé, $\vec u\cdot\vec v=xx'+yy'+zz'$.`,
  expl:R`<p>Dans un repère orthonormé, $\vec u\cdot\vec v=xx'+yy'+zz'$ :</p>$$\begin{aligned}\vec u\cdot\vec v&=${calc(u,v)}\\&=${p.map((x,i)=>i?sg(x):x).join('')}=\boxed{${s}}\end{aligned}$$<p>Le résultat est un <b>nombre réel</b>, jamais un vecteur.</p>`}; }
function gOrthM(){ let a,b,c,d,e,M; do{a=nz(-4,4);b=nz(-4,4);c=nz(-3,3);d=nz(-5,5);e=nz(-3,3);M=-(a*d+b*e)/c}while(!Number.isInteger(M)||M===0||new Set([M,-M,-(a*d-b*e)/c,M*c]).size<3||Math.abs(M)>15);
  const S=a*d+b*e,ds=[{v:-M,why:R`Il y a une erreur de signe dans la résolution de l'équation.`},{v:S+c,why:R`Écris l'équation $\vec u\cdot\vec v=0$, puis isole $m$.`},{v:0,why:R`Pour $m=0$, $\vec u\cdot\vec v=${S}\neq0$.`},{v:-S,why:R`Il reste à diviser par $${c}$.`},{v:M+1,why:R`Vérifie en remplaçant $m$ par cette valeur dans $\vec u\cdot\vec v$.`},{v:M-1,why:R`Vérifie en remplaçant $m$ par cette valeur dans $\vec u\cdot\vec v$.`},{v:M+2,why:R`Vérifie en remplaçant $m$ par cette valeur dans $\vec u\cdot\vec v$.`}].filter((o,i,t)=>o.v!==M&&t.findIndex(x=>x.v===o.v)===i).slice(0,3);
  return { q:R`<p>L'espace est muni d'un repère orthonormé. On considère les vecteurs $\vec u\,(${a}\,;${b}\,;m)$ et $${vc('v',[d,e,c])}$, où $m$ est un réel. Les vecteurs $\vec u$ et $\vec v$ sont orthogonaux pour :</p>`,
  opts:[{t:m(`m=${M}`),ok:true},...ds.map(o=>({t:m(`m=${o.v}`),why:o.why}))],
  hint:R`$\vec u$ et $\vec v$ sont orthogonaux si, et seulement si, $\vec u\cdot\vec v=0$.`,
  expl:R`<p>$\vec u$ et $\vec v$ sont orthogonaux si, et seulement si, $\vec u\cdot\vec v=0$. Le repère est orthonormé, donc :</p>$$\begin{aligned}\vec u\cdot\vec v=0&\iff${a}\times${par(d)}+${par(b)}\times${par(e)}+m\times${par(c)}=0\\&\iff${S?S+st(c,'m'):cx(c,'m')}=0\\&\iff\boxed{m=${M}}\end{aligned}$$`}; }
function gNormS(){ let a,b,c,N; do{a=rint(2,6);b=rint(2,6);c=nz(-10,10);N=a*a+b*b+2*c}while(a===b||Math.abs(c)>=a*b||N<=1||[1,4,9,16,25,36,49,64,81,100].includes(N)||N===a*a+b*b||N===a+b||[8,12,18,20,24,27,28,32,40,44,45,48,50,52,54,56,60,63,68,72,75,76,80,84,88,90,92,96,98,99].includes(N));
  return { q:R`<p>On considère deux vecteurs $\vec u$ et $\vec v$ tels que $\|\vec u\|=${a}$, $\|\vec v\|=${b}$ et $\vec u\cdot\vec v=${c}$. La norme $\|\vec u+\vec v\|$ est égale à :</p>`,
  opts:[{t:m(R`\sqrt{${N}}`),ok:true},{t:m(`${a+b}`),why:R`En général, $\|\vec u+\vec v\|\neq\|\vec u\|+\|\vec v\|$.`},{t:m(`${N}`),why:R`C'est $\|\vec u+\vec v\|^2$ : il manque la racine carrée.`},{t:m(R`\sqrt{${a*a+b*b}}`),why:R`On a oublié le terme $2\,\vec u\cdot\vec v$ : cette réponse conviendrait pour des vecteurs orthogonaux.`}],
  hint:R`Développe $\|\vec u+\vec v\|^2=\left(\vec u+\vec v\right)\cdot\left(\vec u+\vec v\right)$.`,
  expl:R`<p>J'applique la formule du cours :</p>$$\vec u\cdot\vec v=\frac12\left(\|\vec u+\vec v\|^2-\|\vec u\|^2-\|\vec v\|^2\right)$$<p>donc</p>$$\begin{aligned}\|\vec u+\vec v\|^2&=\|\vec u\|^2+\|\vec v\|^2+2\,\vec u\cdot\vec v\\&=${a*a}+${b*b}+2\times${par(c)}=${N}\end{aligned}$$<p>Une norme est positive, donc $\boxed{\|\vec u+\vec v\|=\sqrt{${N}}}$.</p>`}; }
function gCubeDot(){ const [s,t]=pick([['AB','HC'],['AB','AG'],['AC','AG'],['AC','BF'],['AC','BD'],['BC','HA'],['AE','GC'],['AF','AH'],['AG','BC']]),V=x=>add(VC[x[1]],VC[x[0]],-1),u=V(s),v=V(t),d=dot(u,v);
  const no={0:[1,-1,2],1:[0,-1,2],2:[0,1,3],'-1':[1,0,-2]}[d];
  return { q:R`<p>On considère le cube $ABCDEFGH$ d'arête $1$ ci-dessous. Le produit scalaire $\vect{${s}}\cdot\vect{${t}}$ est égal à :</p><div class="fig" style="max-width:270px">${cube('')}</div>`,
  opts:[{t:m(`${d}`),ok:true},...no.map(x=>({t:m(`${x}`),why:x===-d?R`Attention au sens des vecteurs.`:x===0?R`Ces deux vecteurs ne sont pas orthogonaux : calcule leurs coordonnées.`:R`Calcule les coordonnées des deux vecteurs dans le repère $\left(A\,;\vect{AB},\vect{AD},\vect{AE}\right)$.`}))],
  hint:R`Place-toi dans le repère orthonormé $\left(A\,;\vect{AB},\vect{AD},\vect{AE}\right)$.`,
  expl:R`<p>L'arête du cube mesure $1$, donc le repère $\left(A\,;\vect{AB},\vect{AD},\vect{AE}\right)$ est orthonormé.</p><p>${[...new Set((s+t).split(''))].map(x=>m(pt(x,VC[x]))).join(', ')}, donc :</p>$$\vect{${s}}${CV(u)}\qquad\vect{${t}}${CV(v)}$$$$\vect{${s}}\cdot\vect{${t}}=${calc(u,v)}=\boxed{${d}}$$${d===0?R`<p>Les droites $(${s})$ et $(${t})$ sont donc orthogonales.</p>`:R`<p>On peut aussi décomposer les vecteurs avec la relation de Chasles, ou utiliser un projeté orthogonal.</p>`}`}; }

/* ===== Python : bloc de code (les signes < et > sont protégés) ===== */
const py=t=>`<pre><code>${t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}</code></pre>`;
const src=t=>`<p class="src">Question inspirée du bac : ${t}.</p>`;

/* espaces insécables devant ? ! : ; » et après «, hors des formules */
const insec=s=>typeof s!=='string'?s:s.split(/(\$\$[\s\S]*?\$\$|\$[^$]*\$|<[^>]*>)/).map((t,i)=>i%2?t:t.replace(/ ([?!:;»])/g,'\u00a0$1').replace(/« /g,'«\u00a0')).join('');
/* une question peut porter fin (énoncé affiché après la réponse, par exemple la figure complétée) et cl (classe des réponses) */
/* une question fixe {ti, s, o (la 1re est la bonne), c, f} -> le format des questions tirées au sort */
const fixe=x=>({q:(x.f?`<div class="qrow"><div class="stem">${x.s}</div><div class="fig">${FIG[x.f]?FIG[x.f]():cube(x.f)}</div></div>`:`<p>${x.s}</p>`),opts:(x.rep?[x.rep[0],'']:x.o).map((t,i)=>({t,ok:i===0})),expl:x.c});
/* un élément de série : question fixe, [titre, générateur], ou {une:[…]} (une seule parmi plusieurs) */
function mk(el,th){
 while(el.une)el=pick(el.une);
 const q=Array.isArray(el)?safe(el[1]):fixQ(fixe(el));q.th=th;q.ti=Array.isArray(el)?el[0]:el.ti;
 if(el.rep)q.rep=el.rep;for(const k of ['q','fin','hint','expl'])q[k]=insec(q[k]);if(q.opts)q.opts.forEach(o=>{o.t=insec(o.t);o.why=insec(o.why)});return q}
/* série : [[thème, nombre de questions tirées, [éléments]], …] */
let THEMES=[],CHAP='',LIEN='',SERIE=null;
function buildSet(){const s=SERIE();THEMES=s.map(g=>g[0]);
 return s.flatMap(([,n,els],th)=>shuffle(els.map((_,i)=>i)).slice(0,n).sort((a,b)=>a-b).map(i=>mk(els[i],th)))}
/* ---------- état ---------- */
const L='ABCD',$=id=>document.getElementById(id);
let Q=[],N=0,order=[],ans=[],sel=[],aide=[],txt=[],cur=0,view='q',pool=null,serie=0;
function ouvrir(only){
 pool=only||null;
 Q.forEach((q,i)=>{if(!only||only.includes(i)){order[i]=q.parts?q.parts.map(p=>q.fixe?p.ch.map((_,j)=>j):shuffle(p.ch.map((_,j)=>j))):shuffle(q.opts.map((_,j)=>j));sel[i]=q.parts?q.parts.map(()=>null):null;ans[i]=null;aide[i]=false;txt[i]=''}});
 cur=only?only[0]:0;view='q';render();
}
function nouvelle(){Q=buildSet();N=Q.length;serie++;ouvrir()}
const juste=i=>ans[i]!=null&&(Q[i].parts?ans[i].every((c,k)=>Q[i].parts[k].ch[c].ok):!!Q[i].opts[ans[i]].ok);
let mjq=Promise.resolve();
function typeset(el){
 if(!window.mjReady)return;
 mjq=mjq.then(()=>{if(!el.isConnected)return;MathJax.typesetClear([el]);return MathJax.typesetPromise([el])}).catch(e=>console.error(e));
}
window.mjRetype=()=>typeset($('main'));
function nav(){
 let h='';
 THEMES.forEach((t,k)=>{
  h+=`<div class="grp">${THEMES.length>1?`<b>${t}</b>`:''}<div class="dots">`;
  Q.forEach((q,i)=>{if(q.th!==k)return;
   h+=`<button class="dot ${ans[i]==null?'':juste(i)?'ok':'ko'} ${i===cur&&view==='q'?'cur':''}" data-q="${i}" aria-label="Question ${i+1}">${i+1}</button>`});
  h+='</div></div>'});
 $('nav').innerHTML=h;$('serie').textContent=`Série n° ${serie}`;
}
/* réponse numérique à écrire : la question porte num (la valeur), et au besoin tol (tolérance), unite, clavier et err ([[valeur, message], …]).
   On accepte 0,25 ; 0.25 ; 1/4 ; 25 % ; et l'unité écrite après le nombre. */
const nombre=(t,u)=>{t=t.replace(/[\s\u00a0\u202f]/g,'').replace(/,/g,'.').replace(/[−–]/g,'-').toLowerCase();let k=1;
 if(t.endsWith('%')){t=t.slice(0,-1);if(u!=='%')k=.01}else if(u&&t.endsWith(u.toLowerCase()))t=t.slice(0,-u.length);
 const f=t.match(/^(-?\d*\.?\d+|-?\d+\.)(?:\/(\d*\.?\d+))?$/);return !f||(f[2]&&!+f[2])?null:k*f[1]/(f[2]||1)};
const norme=t=>t.toLowerCase().normalize('NFD').replace(/[̀-ͯ\s'"’.;]/g,'');
/* formule à reconstituer : la question porte forme:{ok, et:[étiquettes], sol:[[étiquettes acceptées], …], ord}.
   On choisit une forme, puis on place les étiquettes (clic ou glisser). État : sel[i]={f, s:[…], a:case active}. */
const frac=(a,b)=>`<span class="ff"><span>${a}</span><span>${b}</span></span>`;
const FORMES={a:{n:3,h:s=>frac(`(${s(0)} + ${s(1)}) × ${s(2)}`,'2')},g:{n:4,h:s=>`${s(0)} × `+frac(`1 − ${s(1)}<sup>${s(2)}</sup>`,`1 − ${s(3)}`)},x:{n:3,h:s=>`${s(0)} + ${s(1)} × ${s(2)}`}};
const formule=(k,l)=>`<div class="form">${FORMES[k].h(i=>`<span class="slot ok">${l[i]}</span>`)}</div>`;
const formeOk=(q,e)=>e.f===q.forme.ok&&e.s.every((v,i)=>q.forme.sol[i].includes(v))&&(e.f!=='a'||e.s[0]!==e.s[1]);
const formePlein=e=>!!e&&!!e.f&&[...Array(FORMES[e.f].n).keys()].every(i=>e.s[i]);
function placer(et,i){const e=sel[cur];if(!e||!e.f||ans[cur]!=null)return;
 if(i==null)i=e.a!=null&&!e.s[e.a]?e.a:[...Array(FORMES[e.f].n).keys()].find(k=>!e.s[k]);
 if(i==null)return;e.s[i]=et;e.a=null;render()}
function choixForme(q,done){const e=sel[cur]||{s:[]},F=q.forme;
 const f=F.ord.map(k=>`<button class="fch ${done?(k===F.ok?'good':k===e.f?'bad':''):e.f===k?'sel':''}" data-fo="${k}" aria-pressed="${e.f===k}" ${done?'disabled':''}>${FORMES[k].h(()=>'<span class="vide"></span>')}</button>`).join('');
 let h=`<p class="et1"><b>1.</b> Choisis la forme de la formule.</p><div class="fchs">${f}</div>`;
 if(e.f){h+=`<p class="et1"><b>2.</b> Place les étiquettes. Une étiquette peut servir plusieurs fois, ou pas du tout.</p><div class="form">`+FORMES[e.f].h(i=>{const v=e.s[i],k=done?(e.f===F.ok&&F.sol[i].includes(v)&&!(i===1&&e.f==='a'&&v===e.s[0])?'ok':'ko'):v?'mis':e.a===i?'act':'';
   return `<button class="slot ${k}" data-sl="${i}" ${done?'disabled':''} aria-label="${v?v+', retirer':'case vide'}">${v||'&nbsp;'}</button>`})+'</div>';
  if(!done)h+=`<div class="ets">${F.et.map(t=>`<button class="etq" draggable="true" data-et="${t}">${t}</button>`).join('')}</div>`}
 return h}
function choix(q,done){
 if(q.forme)return choixForme(q,done);
 if(q.rep)return `<form class="rep" id="rep"><input id="txt" type="text" aria-label="Ta réponse" placeholder="Ta réponse" ${q.clavier?`inputmode="${q.clavier}"`:''} autocomplete="off" autocapitalize="off" spellcheck="false" class="${done?(ans[cur]===0?'good':'bad'):''}" ${done?'disabled':''}>${q.unite?`<span>${q.unite}</span>`:''}${done?(ans[cur]===0?'':`<span>Réponse attendue : ${q.num==null?`<code>${q.rep[0]}</code>`:`<b>${q.rep[0]}</b>`}</span>`):'<button class="btn p">Valider</button>'}</form>${done&&ans[cur]!==0&&q.err?(e=>e?`<span class="why">${e[1]}</span>`:'')(q.err.find(e=>Math.abs(e[0]-nombre(txt[cur],q.unite))<1e-6)):''}`;
 if(q.parts){
  const cs=done?ans[cur]:sel[cur];
  return `<div class="parts${q.fixe?' fixe':''}">`+q.parts.map((p,k)=>`<div class="part"><span class="lab">${p.label}</span>`+order[cur][k].map(j=>{
   let c='';if(done)c=p.ch[j].ok?'good':j===cs[k]?'bad':'';else if(cs[k]===j)c='sel';
   return `<button class="pch ${c}" data-p="${k}" data-c="${j}" aria-pressed="${cs[k]===j}" ${done?'disabled':''}>${p.ch[j].t}</button>`}).join('')+'</div>').join('')+'</div>';
 }
 return `<div class="opts${q.cl?' '+q.cl:''}">`+order[cur].map((oi,pos)=>{const o=q.opts[oi],a=ans[cur];
  const c=done?(o.ok?'good':oi===a?'bad':''):'';
  return `<button class="opt ${c}" data-o="${oi}" ${done?'disabled':''}><span class="l">${L[pos]}</span><span class="c">${done&&o.fin||o.t}${done&&oi===a&&!o.ok&&o.why?`<span class="why">${o.why}</span>`:''}</span></button>`}).join('')+'</div>';
}
function render(){
 nav();
 const m=$('main');
 if(view==='end'){m.innerHTML=endHtml();typeset(m);return}
 const q=Q[cur],done=ans[cur]!=null,ok=juste(cur),left=seq().filter(i=>ans[i]==null).length;
 const verd=ok?(q.parts?`Toutes les ${q.mot||'formule'}s sont justes.`:'Bonne réponse.'):q.parts?(n=>`${n} ${q.mot||'formule'}${n>1?'s fausses':' fausse'} sur ${q.parts.length}.`)(ans[cur]?ans[cur].filter((c,k)=>!q.parts[k].ch[c].ok).length:0):'Ce n’est pas la bonne réponse.';
 m.innerHTML=`<section class="box" aria-live="polite">
  <div class="bt"><span class="sq"></span><span class="k">Question ${cur+1}</span><span class="t">(${q.ti})</span></div>
  <div class="stem">${done&&q.fin||q.q}</div>
  ${choix(q,done)}
  ${!done&&aide[cur]&&q.hint?`<div class="aide"><b>Indice.</b> ${q.hint}</div>`:''}
  ${done?`<p class="verdict ${ok?'ok':'ko'}">${verd}</p><div class="cor"><h3>Correction</h3>${/^\s*<p/.test(q.expl)?q.expl:`<p>${q.expl}</p>`}</div>`:''}
  ${done||(!q.parts&&!q.forme&&!q.hint)?'':`<div class="sous">${q.forme?`<button class="btn p" id="val" ${formePlein(sel[cur])?'':'disabled'}>Valider</button>`:''}${q.parts?`<button class="btn p" id="val" ${sel[cur].every(v=>v!=null)?'':'disabled'}>Valider</button>`:''}${aide[cur]||!q.hint?'':'<button class="btn" id="aide">Un indice</button>'}</div>`}
 </section>
 <div class="bar">
  <button class="btn" id="prev" ${prevIdx()==null?'disabled':''}>← Précédente</button>
  ${left===0?`<button class="btn p" id="fin">Voir mon bilan</button>`:`<button class="btn p" id="next" ${nextIdx()==null?'disabled':''}>Suivante →</button>`}
 </div>
 <p class="hint">Réponds avec les touches A, B, C, D ; passe d'une question à l'autre avec les flèches ← et →.</p>`;

 const x=$('txt');if(x){x.value=txt[cur]||'';if(!done&&matchMedia('(pointer:fine)').matches)x.focus({preventScroll:true})}
 typeset(m);
}
function seq(){return pool||Q.map((_,i)=>i)}
function prevIdx(){const s=seq(),k=s.indexOf(cur);return k>0?s[k-1]:null}
function nextIdx(){const s=seq(),k=s.indexOf(cur);return k<s.length-1?s[k+1]:null}
function endHtml(){
 const s=seq(),sc=s.filter(juste).length,wrong=s.filter(i=>!juste(i));
 let th='';
 THEMES.forEach((t,k)=>{const ids=s.filter(i=>Q[i].th===k);if(!ids.length)return;
  const g=ids.filter(juste).length;
  if(THEMES.length>1)th+=`<div class="th"><span>${t}</span><span class="m"><i style="width:${100*g/ids.length}%"></i></span><span>${g} / ${ids.length}</span></div>`});
 const msg=sc===s.length?'Tout est juste : les méthodes du chapitre sont acquises.':sc>=0.75*s.length?'Bon travail. Relis les corrections des questions manquées.':sc>=0.5*s.length?'Des bases solides, mais plusieurs méthodes sont à revoir dans le cours.':`Reprends le cours ${CHAP} puis refais le QCM.`;
 return `<section class="box">
  <div class="bt"><span class="sq"></span><span class="k">Bilan</span>${pool?'<span class="t">(questions revues)</span>':''}</div>
  <p class="score">${sc}<small> / ${s.length}</small></p>
  <p>${msg}</p>
  ${th}
  ${wrong.length?`<p style="margin-top:16px"><b>Questions à revoir :</b></p><ul class="miss">${wrong.map(i=>`<li><a data-go="${i}">Question ${i+1} — ${Q[i].ti}</a></li>`).join('')}</ul>`:''}
  ${LIEN?`<p style="margin-top:16px">Pour revoir la méthode : ${LIEN}</p>`:''}
 </section>
 <div class="bar">
  ${wrong.length?`<button class="btn p" id="redo">Refaire mes erreurs</button>`:''}
  <button class="btn" data-new>Nouvelle série</button>
 </div>`;
}
function answer(oi){if(view!=='q'||ans[cur]!=null||Q[cur].parts||oi==null)return;ans[cur]=oi;render()}
document.addEventListener('click',e=>{
 const t=e.target.closest('button,a');if(!t)return;
 if('new' in t.dataset){nouvelle();window.scrollTo({top:0});return}
 if(t.dataset.q!=null){cur=+t.dataset.q;view='q';if(pool&&!pool.includes(cur))pool=null;render();return}
 if(t.dataset.o!=null){answer(+t.dataset.o);return}
 if(t.dataset.p!=null){sel[cur][+t.dataset.p]=+t.dataset.c;render();return}
 if(t.dataset.go!=null){cur=+t.dataset.go;view='q';pool=null;render();window.scrollTo({top:0});return}
 if(t.dataset.fo!=null){sel[cur]={f:t.dataset.fo,s:[],a:null};render();return}
 if(t.dataset.et!=null){placer(t.dataset.et);return}
 if(t.dataset.sl!=null){const e=sel[cur],i=+t.dataset.sl;e.s[i]=undefined;e.a=i;render();return}
 if(t.id==='val'&&Q[cur].forme){answer(formeOk(Q[cur],sel[cur])?0:1);return}
 if(t.id==='val'){ans[cur]=sel[cur].slice();render()}
 if(t.id==='aide'){aide[cur]=true;render()}
 if(t.id==='prev'){const p=prevIdx();if(p!=null){cur=p;render()}}
 if(t.id==='next'){const n=nextIdx();if(n!=null){cur=n;render();window.scrollTo({top:0})}}
 if(t.id==='fin'){view='end';render();window.scrollTo({top:0})}
 if(t.id==='redo'){ouvrir(seq().filter(i=>!juste(i)))}
});
document.addEventListener('dragstart',e=>{const b=e.target.closest&&e.target.closest('[data-et]');if(b)e.dataTransfer.setData('text/plain',b.dataset.et)});
document.addEventListener('dragover',e=>{if(e.target.closest&&e.target.closest('[data-sl]'))e.preventDefault()});
document.addEventListener('drop',e=>{const b=e.target.closest&&e.target.closest('[data-sl]');if(!b)return;e.preventDefault();const v=e.dataTransfer.getData('text/plain');if(Q[cur].forme&&Q[cur].forme.et.includes(v))placer(v,+b.dataset.sl)});
document.addEventListener('input',e=>{if(e.target.id==='txt')txt[cur]=e.target.value});
document.addEventListener('submit',e=>{e.preventDefault();const q=Q[cur];
 if(q.num!=null){const x=nombre(txt[cur]||'',q.unite);if(x==null){$('txt').select();return}answer(Math.abs(x-q.num)<=(q.tol||1e-9)?0:1);return}
 const v=norme(txt[cur]||'');if(v)answer(Q[cur].rep.some(a=>norme(a)===v)?0:1)});
document.addEventListener('keydown',e=>{
 if(e.target.tagName==='INPUT'&&!e.target.disabled)return;
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 const k=e.key.toUpperCase();
 if(view==='q'&&L.includes(k)&&k.length===1){if(!Q[cur].parts&&!Q[cur].rep&&!Q[cur].forme)answer(order[cur][L.indexOf(k)]);return}
 if(e.key==='ArrowRight'){const n=nextIdx();if(view==='q'&&n!=null){cur=n;render()}}
 if(e.key==='ArrowLeft'){const p=prevIdx();if(view==='q'&&p!=null){cur=p;render()}}
});
function QCM(o){CHAP=o.chap;LIEN=o.lien||'';SERIE=o.serie;nouvelle()}
