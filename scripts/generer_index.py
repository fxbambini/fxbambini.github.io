#!/usr/bin/env python3
"""Génère _site/index.html : la liste de toutes les pages GitHub Pages du compte.

Lancé automatiquement par GitHub Actions (.github/workflows/index.yml).

Classement par niveau : ajouter un « topic » au dépôt de l'animation
(page du dépôt > roue dentée à côté de « About » > Topics) :
    terminale, premiere, seconde, 3e
Un dépôt sans topic de niveau va dans « Autres ».
Topic « masquer » : le dépôt n'apparaît pas dans l'index.

Déroulé de l'année : un bloc par chapitre de terminale/chapitres.json. Pour un autre niveau, créer le même dossier
et l'ajouter à DOSSIERS ci-dessous.
Couleurs et polices : style/commun.css, utilisé par l'accueil et toutes les pages.

Il suffit de déposer un fichier au bon endroit pour que le bouton s'active :
    terminale/<chapitre>/cours.pdf
    terminale/<chapitre>/exercices.pdf
    terminale/<chapitre>/corrections/05.pdf, 01-02-03.pdf… (numéros des exercices)
    terminale/<chapitre>/animations/*.html
    terminale/<chapitre>/qcm/*.html
        (style/qcm.js : moteur commun des QCM de Terminale, questions tirées au sort)
Sujets du bac : bac-2027/<centre>/sujet-1.pdf, corrige-1.pdf, sujet-2.pdf, corrige-2.pdf
Sujets du brevet : brevet-2027/<centre>/sujet.pdf, corrige.pdf
(centres, nombre de sujets et texte d'introduction dans le centres.json de chaque dossier).
Dans chapitres.json, « encarts » décrit les rubriques hors chapitres (rappels, Python) ; « noms » donne le titre affiché d'un fichier. Un QCM commun à deux
chapitres est rangé dans un seul ; l'autre y renvoie avec {"fichier": …, "nom": …}.
"""

import hashlib
import html
import json
import os
import re
import shutil
import sys
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

OWNER = os.environ.get("GITHUB_REPOSITORY_OWNER", "fxbambini")
TOKEN = os.environ.get("GITHUB_TOKEN", "")
SITE = f"https://{OWNER.lower()}.github.io"
INDEX_REPO = f"{OWNER.lower()}.github.io"

TITRE_PAGE = "Mathématiques 3e / Terminale"

# topic GitHub -> titre de section (dans l'ordre d'affichage)
NIVEAUX = {
    "terminale": "Terminale",
    "premiere": "Première",
    "seconde": "Seconde",
    "3e": "Troisième",
    "troisieme": "Troisième",
}
# section -> dossier contenant chapitres.json et les fichiers des chapitres
DOSSIERS = {"Terminale": Path("terminale"), "Troisième": Path("troisieme")}
# sujets d'examen : onglet affiché juste après celui du niveau (voir <dossier>/centres.json)
EXAMENS = {"Terminale": Path("bac-2027"), "Troisième": Path("brevet-2027")}
AUTRES = "Autres"
MASQUER = "masquer"

MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet",
        "août", "septembre", "octobre", "novembre", "décembre"]


def get(url, api=False):
    req = urllib.request.Request(url, headers={"User-Agent": "index-generator"})
    if api:
        req.add_header("Accept", "application/vnd.github+json")
        if TOKEN:
            req.add_header("Authorization", f"Bearer {TOKEN}")
    with urllib.request.urlopen(req, timeout=20) as r:
        return r.read().decode("utf-8", errors="replace")


def liste_depots():
    depots, page = [], 1
    while True:
        lot = json.loads(get(
            f"https://api.github.com/users/{OWNER}/repos"
            f"?per_page=100&page={page}&type=owner", api=True))
        depots += lot
        if len(lot) < 100:
            return depots
        page += 1


def titre_de_la_page(nom):
    """Lit la balise <title> de la page publiée, ou None."""
    try:
        contenu = get(f"{SITE}/{nom}/")
    except Exception as e:  # page absente, erreur réseau…
        print(f"  ! {nom} : page illisible ({e})", file=sys.stderr)
        return None
    m = re.search(r"<title[^>]*>(.*?)</title>", contenu, re.I | re.S)
    if m:
        t = " ".join(html.unescape(m.group(1)).split())
        return t or None
    return None


def joli_nom(nom):
    t = re.sub(r"[-_]+", " ", nom).strip()
    return t[:1].upper() + t[1:]


def date_fr(iso):
    d = datetime.fromisoformat(iso.replace("Z", "+00:00"))
    return f"{d.day} {MOIS[d.month - 1]} {d.year}"


def bouton(libelle, liens, direct=True):
    """Un lien direct (sauf si direct=False : le nom s'affiche d'abord), une liste dépliante s'il y a plusieurs fichiers, ou un bouton grisé."""
    if not liens:
        return f'<span class="b vide">{libelle}</span>'
    if len(liens) == 1 and direct:
        return f'<a class="b" href="{html.escape(liens[0][1])}">{libelle}</a>'
    items = "".join(f'<li><a href="{html.escape(u)}">{html.escape(t)}</a></li>'
                    for t, u in liens)
    nombre = f" <small>({len(liens)})</small>" if len(liens) > 1 else ""
    return (f'<details><summary class="b">{libelle}{nombre}</summary>'
            f'<ul>{items}</ul></details>')


def fichiers(racine, dossier, motif, noms={}):
    """[(titre, adresse relative)] des fichiers déposés dans un chapitre.

    noms : {nom de fichier: titre affiché}, sinon la balise <title> est utilisée."""
    liens = []
    for f in sorted((racine / dossier).glob(motif)):
        titre = noms.get(f.name)
        if not titre and f.suffix == ".html":
            m = re.search(r"<title[^>]*>(.*?)</title>",
                          f.read_text(encoding="utf-8", errors="replace"), re.I | re.S)
            titre = m and " ".join(html.unescape(m.group(1)).split())
        adresse = urllib.parse.quote(f.as_posix())
        liens.append((titre or joli_nom(f.stem), adresse))
    return liens


def corrections(racine, dossier):
    """(bouton « Corrections », panneau) : une pastille par fichier, avec les numéros d'exercice."""
    pastilles, protege = [], False
    for f in sorted((racine / dossier).glob("corrections/*.pdf")):
        protege = protege or b"/Encrypt" in f.read_bytes()
        n = [int(x) for x in re.findall(r"\d+", f.stem)]
        nom = f"{n[0]} à {n[-1]}" if len(n) > 2 else " et ".join(map(str, n)) or joli_nom(f.stem)
        pastilles.append(f'<a href="{html.escape(urllib.parse.quote(f.as_posix()))}" '
                         f'aria-label="Correction exercice {nom}">{nom}</a>')
    if not pastilles:
        return "", ""  # rien à montrer : pas de bouton, pour ne pas surcharger
    ident = f"cor-{dossier}"
    note = '<p>Mot de passe donné en classe.</p>' if protege else ""
    return (f'<button class="b bcor" type="button" aria-expanded="false" '
            f'aria-controls="{ident}">Corrections</button>',
            f'<div class="cor" id="{ident}"><span>Exercice</span>{"".join(pastilles)}{note}</div>')


def encarts(racine, conf):
    """Rubriques hors chapitres (rappels, Python), affichées avant la liste des chapitres."""
    blocs = []
    for e in conf.get("encarts", []):
        for b in e["boutons"]:
            if not (racine / b["fichier"]).exists():
                print(f"  ! {racine / b['fichier']} : fichier introuvable", file=sys.stderr)
        boutons = "".join(
            bouton(html.escape(b["nom"]),
                   [(b["nom"], urllib.parse.quote((racine / b["fichier"]).as_posix()))]
                   if (racine / b["fichier"]).exists() else [])
            for b in e["boutons"])
        blocs.append(f'      <div class="encart"><h3>{html.escape(e["titre"])}</h3>'
                     f'<div class="bs">{boutons}</div></div>')
    return '    <div class="encarts">\n' + "\n".join(blocs) + "\n    </div>\n" if blocs else ""


def deroule(niveau, racine, depots):
    """Section d'un niveau : ses chapitres, les premiers visibles. Copie aussi les fichiers."""
    conf = json.loads((racine / "chapitres.json").read_text(encoding="utf-8"))
    par_nom = {d["nom"]: d for d in depots}
    utilises, blocs = set(), []

    def pages(liste):
        """Pages d'autres dépôts : "depot", ou {"depot": …, "page": …, "nom": …}.

        Ou un fichier du site : {"fichier": "<chapitre>/qcm/x.html", "nom": …}."""
        liens = []
        for q in (x if isinstance(x, dict) else {"depot": x} for x in liste):
            if "fichier" in q:  # fichier d'un autre chapitre du même niveau
                f = racine / q["fichier"]
                if f.exists():
                    liens.append((q["nom"], urllib.parse.quote(f.as_posix())))
                else:
                    print(f"  ! {f} : fichier introuvable", file=sys.stderr)
                continue
            utilises.add(q["depot"])
            d = par_nom.get(q["depot"])
            if d:
                liens.append((q.get("nom") or d["titre"], d["url"] + q.get("page", "")))
        return liens

    for numero, c in enumerate(conf["chapitres"], 1):
        d = c["dossier"]
        bcor, panneau = corrections(racine, d)
        boutons = [
            bouton("Cours", fichiers(racine, d, "cours.pdf")),
            bouton("Exercices", fichiers(racine, d, "exercices.pdf")),
            bcor,
            bouton("QCM", fichiers(racine, d, "qcm/*.html", c.get("noms", {}))
                   + pages(c.get("qcm", [])), False),
            bouton("Animations du cours", pages(c.get("animations", []))
                   + fichiers(racine, d, "animations/*.html", c.get("noms", {})), False),
        ]
        blocs.append(
            f'      <li><span class="n">{numero}</span><div>'
            f'<h3>{html.escape(c["titre"])}</h3>'
            f'<div class="bs">{"".join(boutons)}</div>{panneau}</div></li>')

    for d in depots:
        if d["nom"] not in utilises:
            print(f"  ! {d['nom']} : rattaché à aucun chapitre, non affiché", file=sys.stderr)

    shutil.copytree(racine, Path("_site") / racine, dirs_exist_ok=True,
                    ignore=shutil.ignore_patterns("chapitres.json", ".*"))
    return (f'  <section id="{racine}">\n    <h2>{html.escape(niveau)}</h2>\n'
            f'{encarts(racine, conf)}    <ol class="chapitres">\n' + "\n".join(blocs) + f'\n    </ol>\n  </section>')


def sujets_examen(racine, conf):
    """Section des sujets d'un examen : un bloc par centre, boutons grisés tant que le fichier manque."""
    seul = conf["sujets"] == 1  # un seul sujet par centre : ni numéro affiché, ni dans le nom du fichier

    def lien(libelle, f, nom):
        if not f.exists():
            return bouton(libelle, [])
        return (f'<a class="b" href="{html.escape(urllib.parse.quote(f.as_posix()))}" '
                f'aria-label="{html.escape(nom)}">{libelle}</a>')

    blocs = []
    for c in conf["centres"]:
        paires = "".join(
            '<span class="paire">'
            + lien(f"Sujet{n}", racine / c["dossier"] / f"sujet{t}.pdf", f'{c["titre"]}, sujet{n}')
            + lien("Corrigé", racine / c["dossier"] / f"corrige{t}.pdf", f'{c["titre"]}, corrigé du sujet{n}')
            + "</span>"
            for n, t in ([("", "")] if seul else
                         [(f" {i}", f"-{i}") for i in range(1, conf["sujets"] + 1)]))
        blocs.append(f'      <li><div><h3>{html.escape(c["titre"])}</h3>'
                     f'<div class="bs sujets">{paires}</div></div></li>')
    shutil.copytree(racine, Path("_site") / racine, dirs_exist_ok=True,
                    ignore=shutil.ignore_patterns("*.json", ".*"))
    return (f'  <section id="{racine}">\n    <h2>{html.escape(conf["titre"])}</h2>\n'
            f'    <p class="encart">{html.escape(conf["intro"])}</p>\n'
            f'    <ul class="chapitres">\n' + "\n".join(blocs) + "\n    </ul>\n  </section>")


def versionner_style(sortie):
    """Ajoute ?v=<empreinte> aux liens vers style/ : quand un fichier commun change,
    son adresse change aussi et le navigateur ne peut pas garder l'ancienne version."""
    versions = {f.name: hashlib.sha256(f.read_bytes()).hexdigest()[:8]
                for f in (sortie / "style").iterdir() if f.is_file()}
    motif = re.compile(r'((?:href|src)="[^":]*style/)([\w.-]+)(")')

    def lien(m):
        v = versions.get(m[2])
        return f"{m[1]}{m[2]}?v={v}{m[3]}" if v else m[0]
    for page in sortie.rglob("*.html"):
        texte = page.read_bytes().decode("utf-8")
        nouveau = motif.sub(lien, texte)
        if nouveau != texte:
            page.write_bytes(nouveau.encode("utf-8"))


def main():
    sections = {titre: [] for titre in NIVEAUX.values()}
    sections[AUTRES] = []

    for d in liste_depots():
        nom = d["name"]
        topics = d.get("topics") or []
        if (not d.get("has_pages") or d.get("fork") or d.get("archived")
                or d.get("private") or nom.lower() == INDEX_REPO
                or MASQUER in topics):
            continue
        print(f"- {nom}", file=sys.stderr)
        niveau = next((NIVEAUX[t] for t in NIVEAUX if t in topics), AUTRES)
        sections[niveau].append({
            "nom": nom,
            "titre": titre_de_la_page(nom) or d.get("description") or joli_nom(nom),
            "description": d.get("description") or "",
            "url": f"{SITE}/{nom}/",
            "date": d["pushed_at"],
        })

    blocs = []
    for niveau, items in sections.items():
        racine = DOSSIERS.get(niveau)
        if racine and (racine / "chapitres.json").exists():
            blocs.append(deroule(niveau, racine, items))
            continue
        if not items:
            continue
        items.sort(key=lambda x: x["date"], reverse=True)
        cartes = "\n".join(
            f'      <li><a href="{html.escape(i["url"])}">'
            f'<span class="t">{html.escape(i["titre"])}</span>'
            + (f'<span class="d">{html.escape(i["description"])}</span>'
               if i["description"] and i["description"] != i["titre"] else "")
            + f'<span class="m">Mis à jour le {date_fr(i["date"])}</span></a></li>'
            for i in items)
        blocs.append(
            f'  <section>\n    <h2>{html.escape(niveau)}</h2>\n'
            f'    <ul>\n{cartes}\n    </ul>\n  </section>')

    onglets = []
    for niveau, dossier in DOSSIERS.items():
        onglets.append((niveau, dossier))
        examen = EXAMENS.get(niveau)
        if examen and (examen / "centres.json").exists():
            conf = json.loads((examen / "centres.json").read_text(encoding="utf-8"))
            blocs.append(sujets_examen(examen, conf))
            onglets.append((conf["titre"], examen))

    total = sum(len(v) for v in sections.values())
    page = MODELE.format(
        titre=html.escape(TITRE_PAGE),
        onglets="".join(f'<a href="#{dossier}">{html.escape(niveau)}</a>'
                        for niveau, dossier in onglets),
        sections="\n".join(blocs) or "  <p>Aucune page pour l'instant.</p>",
        maj=date_fr(datetime.now(timezone.utc).isoformat()),
    )
    sortie = Path("_site")
    sortie.mkdir(exist_ok=True)
    shutil.copytree("style", sortie / "style", dirs_exist_ok=True)
    shutil.copy("404.html", sortie / "404.html")  # affichée pour une adresse qui n'existe plus
    (sortie / "index.html").write_text(page, encoding="utf-8")
    # Moteurs de recherche : l'accueil reste lisible pour que « noindex » soit vu,
    # tout le reste (PDF, animations, QCM des autres dépôts) est interdit d'exploration.
    (sortie / "robots.txt").write_text(
        "User-agent: *\nAllow: /$\nDisallow: /\n", encoding="utf-8")
    versionner_style(sortie)
    print(f"index.html : {total} page(s)", file=sys.stderr)


MODELE = """<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow, noarchive">
<title>{titre}</title>
<link rel="stylesheet" href="style/commun.css">
<style>
  :root {{ color-scheme:light dark; --fond:var(--c-fond); --carte:var(--c-carte); --texte:var(--c-texte);
          --doux:var(--c-doux); --accent:var(--c-accent); --bord:var(--c-bord); }}
  * {{ box-sizing:border-box; }}
  body {{ margin:0; background:var(--fond); color:var(--texte);
         font:17px/1.45 var(--c-police); }}
  main {{ max-width:980px; margin:0 auto; padding:.25rem 1.25rem 4rem; }}
  .bandeau {{ background:linear-gradient(100deg, var(--c-bandeau) 35%, var(--c-bandeau-clair)); color:#fff; }}
  .bandeau > div {{ max-width:980px; margin:0 auto; padding:2.4rem 1.25rem 1.6rem; }}
  h1 {{ font-size:2.4rem; line-height:1.15; margin:0; }}
  .bandeau p {{ margin:.35rem 0 1.3rem; font-size:1.05rem; opacity:.85; }}
  .onglets {{ display:inline-flex; gap:.25rem; padding:.25rem; border-radius:10px; background:rgba(255,255,255,.14); }}
  .onglets a {{ padding:.5rem 1.15rem; border-radius:7px; font-weight:600; color:#fff; text-decoration:none; }}
  .onglets a:hover {{ background:rgba(255,255,255,.14); }}
  .onglets a[aria-current] {{ background:#fff; color:var(--c-bandeau); }}
  .onglets a:focus-visible {{ outline:3px solid #fff; outline-offset:2px; }}
  .js section[hidden] {{ display:none; }}
  /* l'onglet indique déjà le niveau : le titre reste pour les lecteurs d'écran */
  .js section[id] > h2 {{ position:absolute; width:1px; height:1px; margin:0; padding:0; border:0; overflow:hidden; clip-path:inset(50%); }}
  .js section[id] {{ margin-top:1.5rem; }}
  h2 {{ font-size:1.25rem; margin:2.25rem 0 .75rem; padding-bottom:.35rem;
       border-bottom:2px solid var(--accent); }}
  section > ul:not(.chapitres) {{ list-style:none; margin:0; padding:0; display:grid; gap:.75rem;
       grid-template-columns:repeat(auto-fill, minmax(260px, 1fr)); }}
  section > ul:not(.chapitres) a {{ display:flex; flex-direction:column; gap:.2rem; height:100%; padding:1rem 1.1rem;
         background:var(--carte); border:1px solid var(--bord); border-radius:12px;
         color:inherit; text-decoration:none; transition:border-color .15s, transform .15s; }}
  section > ul:not(.chapitres) a:hover, section > ul:not(.chapitres) a:focus-visible {{ border-color:var(--accent); transform:translateY(-2px); }}
  .t {{ font-weight:600; color:var(--accent); }}
  .d {{ color:var(--texte); font-size:.95rem; }}
  .m {{ color:var(--doux); font-size:.8rem; margin-top:auto; padding-top:.35rem; }}
  .chapitres {{ list-style:none; margin:0; padding:0; display:grid; gap:.75rem; }}
  .chapitres > li {{ display:flex; gap:1rem; padding:1rem 1.1rem;
         background:var(--carte); border:1px solid var(--bord); border-radius:12px; }}
  .chapitres > li > div {{ flex:1; min-width:0; }}
  /* rubriques hors chapitres : fond teinté, sans bordure ni numéro, boutons pleins */
  .encarts {{ display:grid; gap:.75rem; margin-bottom:.75rem; grid-template-columns:2fr 1fr; }}
  .encart {{ padding:1rem 1.1rem; border-radius:12px; background:var(--c-encart); }}
  .encart .b:not(.vide):not(:hover):not(:focus-visible) {{ background:var(--carte); border-color:transparent; }}
  @media (max-width:640px) {{ .encarts {{ grid-template-columns:1fr; }} }}
  p.encart {{ margin:0 0 .75rem; }}
  .bs.sujets {{ gap:.5rem 1.5rem; }}
  .paire {{ display:flex; gap:.5rem; }}
  .onglets a {{ white-space:nowrap; }}
  /* téléphone : deux par ligne, chaque niveau à côté de son examen */
  @media (max-width:520px) {{ .onglets {{ display:grid; grid-template-columns:1fr 1fr; }} .onglets a {{ text-align:center; padding:.5rem .6rem; }} }}
  .n {{ flex:none; width:1.6rem; font-size:1.25rem; line-height:1.3; font-weight:700;
       text-align:right; color:var(--accent); font-variant-numeric:tabular-nums; }}
  h3 {{ font-size:1.1rem; line-height:1.45; margin:0 0 .6rem; }}
  .bs {{ display:flex; flex-wrap:wrap; gap:.5rem; align-items:flex-start; }}
  .b {{ display:inline-block; padding:.4rem .8rem; border:1px solid var(--accent); border-radius:8px;
       font-size:.92rem; line-height:1.3; text-decoration:none; color:var(--accent); cursor:pointer; }}
  .b:hover, .b:focus-visible, details[open] > .b {{ background:var(--accent); color:var(--carte); }}
  .vide, .vide:hover {{ background:none; border:1px dashed var(--bord); color:var(--doux); cursor:default; }}
  summary {{ list-style:none; }}
  summary::-webkit-details-marker {{ display:none; }}
  details ul {{ margin:.5rem 0 .25rem; padding-left:1.1rem; font-size:.95rem; }}
  details li {{ margin:.3rem 0; }}
  details a {{ color:var(--accent); }}
  button.b {{ font-family:inherit; background:none; }}
  .b[aria-expanded=true] {{ background:var(--accent); color:var(--carte); }}
  .js .cor:not(.ouvert) {{ display:none; }}
  .cor {{ display:flex; flex-wrap:wrap; gap:.4rem; align-items:center; margin-top:.6rem; }}
  .cor span {{ color:var(--doux); font-size:.92rem; margin-right:.2rem; }}
  .cor p {{ flex-basis:100%; margin:.1rem 0 0; color:var(--doux); font-size:.85rem; }}
  .cor a {{ color:var(--accent); min-width:2.4rem; padding:.3rem .6rem; text-align:center; text-decoration:none; font-size:.92rem;
           border:1px solid var(--bord); border-radius:8px; font-variant-numeric:tabular-nums; }}
  .cor a:hover, .cor a:focus-visible {{ border-color:var(--accent); }}
  footer {{ margin-top:3rem; color:var(--doux); font-size:.8rem; }}
</style>
<script>document.documentElement.classList.add("js")</script>
</head>
<body>
<header class="bandeau"><div>
  <h1>Mathématiques</h1>
  <p>Cours, exercices, QCM et animations</p>
  <nav class="onglets" aria-label="Niveau">{onglets}</nav>
</div></header>
<main>
{sections}
  <footer>Index mis à jour le {maj}</footer>
</main>
<script>
  /* Un seul niveau à la fois. L'adresse …/#troisieme ouvre directement la Troisième ;
     sinon, on reprend le dernier niveau choisi sur cet appareil. */
  (function () {{
    var liens = [].slice.call(document.querySelectorAll(".onglets a"));
    var ids = liens.map(function (a) {{ return a.hash.slice(1); }});
    function montrer(id) {{
      ids.forEach(function (x, i) {{
        var s = document.getElementById(x);
        if (s) s.hidden = x !== id;
        if (x === id) liens[i].setAttribute("aria-current", "true"); else liens[i].removeAttribute("aria-current");
      }});
      try {{ localStorage.setItem("niveau", id); }} catch (e) {{}}
    }}
    function choix() {{
      var h = location.hash.slice(1), m = null;
      try {{ m = localStorage.getItem("niveau"); }} catch (e) {{}}
      return ids.indexOf(h) >= 0 ? h : ids.indexOf(m) >= 0 ? m : ids[0];
    }}
    liens.forEach(function (a, i) {{
      a.addEventListener("click", function (e) {{ e.preventDefault(); history.replaceState(null, "", a.hash); montrer(ids[i]); }});
    }});
    window.addEventListener("hashchange", function () {{ montrer(choix()); }});
    montrer(choix());
  }})();
  document.querySelectorAll(".bcor").forEach(function (b) {{
    b.addEventListener("click", function () {{
      var p = document.getElementById(b.getAttribute("aria-controls"));
      b.setAttribute("aria-expanded", p.classList.toggle("ouvert"));
    }});
  }});
</script>
</body>
</html>
"""

if __name__ == "__main__":
    main()
