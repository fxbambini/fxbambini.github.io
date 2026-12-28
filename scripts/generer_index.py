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
    terminale/<chapitre>/jeux/*.html
    terminale/<chapitre>/qcm/*.html
        (style/qcm.js : moteur commun des QCM de Terminale, questions tirées au sort)
Sujets du bac : bac-2027/<centre>/sujet-1.pdf, corrige-1.pdf, sujet-2.pdf, corrige-2.pdf
Sujets du brevet : brevet-2027/<centre>/sujet.pdf, corrige.pdf
(centres, nombre de sujets, texte d'introduction et « encarts » comme les fiches de révision dans le centres.json de chaque dossier).
Évaluations : <niveau>/evaluations.json (rubriques, dates, durées, thèmes) et les fichiers
<niveau>/evaluations/<fichier>-sujet.pdf et -corrige.pdf. Sans ce .json, la page est « En construction ».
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
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

OWNER = os.environ.get("GITHUB_REPOSITORY_OWNER", "fxbambini")
TOKEN = os.environ.get("GITHUB_TOKEN", "")
SITE = f"https://{OWNER.lower()}.github.io"
INDEX_REPO = f"{OWNER.lower()}.github.io"

TITRE_PAGE = "Mathématiques au lycée et au collège"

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
# onglets en construction : niveau → [(titre, adresse), …]. Si le dossier <adresse>/ contient
# des images, elles s'affichent en galerie, la plus récente (01-…, 02-…) en premier.
A_VENIR = {"Terminale": [("Grand Oral", "grand-oral"), ("Parcoursup", "parcoursup-2027"),
                         ("Mathmemes", "mathmemes")]}
# page d'accueil : la maison du bouton des niveaux, et le mot de bienvenue
MAISON = ('<a class="maison" href="/" aria-label="Accueil"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" '
          'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 11 12 4l8.5 7M6 9.5V20h4.5v-5.5h3V20H18V9.5"/></svg></a>')
# les deux cahiers : scripts/cahiers.html et style/cahiers.css
ACCUEIL = """  <div class="accueil"><section id="accueil" class="bienvenue">
    <h2>Bienvenue sur mon site personnel</h2>
    <p>Vous trouverez ici mes cours et mes exercices de Terminale et de Troisième, avec des QCM et des animations pour certaines parties du cours.</p>
    <p>En Terminale, de nombreux exercices sont corrigés, et des rubriques sont consacrées à Parcoursup, au bac et au Grand Oral.</p>
  </section>
  """ + Path("scripts/cahiers.html").read_text(encoding="utf-8") + "  </div>"
# ordre des onglets, par adresse (sinon : Cours, Évaluations, examen, puis A_VENIR)
ORDRE = {"Terminale": ["terminale", "terminale-evaluations", "parcoursup-2027", "bac-2027",
                       "grand-oral", "mathmemes"]}
# page « Évaluations » de chaque niveau : texte affiché tant qu'elle est en construction
EVALUATIONS = {
    "Terminale": "Les interrogations, les DST et les bacs blancs seront publiés ici, "
                 "dans l’ordre où ils ont été donnés.",
    "Troisième": "Les interrogations, les DST et les brevets blancs seront publiés ici, "
                 "dans l’ordre où ils ont été donnés.",
}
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


def liste(libelle, liens, ident):
    """(bouton, panneau) des QCM ou des animations d'un chapitre : la liste s'ouvre sous toute la rangée,
    les boutons ne bougent donc pas (sur téléphone, le bouton suivant passait sous la liste)."""
    if not liens:
        return "", ""
    icone = libelle[:libelle.index("</i>") + 4]  # la même que sur le bouton, devant chaque lien
    # le bouton dit déjà « QCM » : « QCM : factoriser » devient « Factoriser »
    courts = [re.sub(r"^QCM\s*:\s*", "", t) for t, _ in liens]
    liens = [(t[:1].upper() + t[1:], u) for t, (_, u) in zip(courts, liens)]
    items = "".join(f'<li><a href="{html.escape(u)}">{icone}<span>{html.escape(t)}</span></a></li>' for t, u in liens)
    return (f'<button class="b blis" type="button" aria-expanded="false" aria-controls="{ident}">{libelle}</button>',
            f'<div class="cor liste" id="{ident}"><ul>{items}</ul></div>')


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
    """(bouton « Corrigés », panneau) : une pastille par fichier, avec les numéros d'exercice."""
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
            f'aria-controls="{ident}"><i class="ic valide"></i>Corrigés</button>',
            f'<div class="cor" id="{ident}">{"".join(pastilles)}{note}</div>')


def encarts(racine, conf):
    """Rubriques hors chapitres (rappels, Python), repliées, avant la liste des chapitres."""
    blocs = []
    for e in conf.get("encarts", []):
        boutons, listes = "", ""
        for b in e["boutons"]:
            if "dossier" in b:  # toutes les pages d'un dossier, en liste dépliante
                bt, panneau = liste(f'<i class="ic coche"></i>{html.escape(b["nom"])}', fichiers(racine, b["dossier"], "*.html", b.get("noms", {})),
                                    "enc-" + b["dossier"].replace("/", "-"))
                boutons += bt
                listes += panneau
                continue
            f = racine / b["fichier"]
            if not f.exists():
                print(f"  ! {f} : fichier introuvable", file=sys.stderr)
            icone = "lire" if f.suffix == ".html" else "crayon" if b["nom"] == "Exercices" else "feuille"
            boutons += bouton(f'<i class="ic {icone}"></i>{html.escape(b["nom"])}',
                              [(b["nom"], urllib.parse.quote(f.as_posix()))] if f.exists() else [])
        blocs.append(f'      <details class="encart rub"{" open" if e.get("ouvert") else ""}><summary><h3>{html.escape(e["titre"])}</h3></summary>'
                     f'<div class="bs">{boutons or "Contenu à venir"}</div>{listes}</details>')
    seul = ' style="grid-template-columns:1fr"' if len(blocs) == 1 else ""  # une seule rubrique : toute la largeur
    return f'    <div class="encarts"{seul}>\n' + "\n".join(blocs) + "\n    </div>\n" if blocs else ""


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
        bqcm, pqcm = liste('<i class="ic coche"></i>QCM', fichiers(racine, d, "qcm/*.html", c.get("noms", {}))
                           + pages(c.get("qcm", [])), f"qcm-{d}")
        banim, panim = liste('<i class="ic lire"></i>Animations', pages(c.get("animations", []))
                             + fichiers(racine, d, "animations/*.html", c.get("noms", {})), f"anim-{d}")
        # un seul jeu dans le chapitre : le bouton y mène directement, comme Cours et Exercices
        jeux, manette = fichiers(racine, d, "jeux/*.html", c.get("noms", {})) + pages(c.get("jeux", [])), '<i class="ic manette"></i>Jeux'
        bjeux, pjeux = (bouton(manette, jeux), "") if len(jeux) == 1 else liste(manette, jeux, f"jeux-{d}")
        panneau += pqcm + panim + pjeux
        boutons = [
            bouton('<i class="ic feuille"></i>Cours', fichiers(racine, d, "cours.pdf")),
            bouton('<i class="ic crayon"></i>Exercices', fichiers(racine, d, "exercices.pdf")),
            bcor,
            bqcm,
            banim,
            bjeux,
        ]
        blocs.append(
            f'      <li><span class="n">{numero}</span><div>'
            f'<h3>{html.escape(c["titre"])}</h3>'
            f'<div class="bs">{"".join(b for b in boutons if b and "b vide" not in b) or "Contenu à venir"}</div>{panneau}</div></li>')  # un bouton n'apparaît que s'il mène quelque part

    for d in depots:
        if d["nom"] not in utilises:
            print(f"  ! {d['nom']} : rattaché à aucun chapitre, non affiché", file=sys.stderr)

    shutil.copytree(racine, Path("_site") / racine, dirs_exist_ok=True,
                    ignore=shutil.ignore_patterns("*.json", ".*"))
    return (f'  <section id="{racine}">\n    <h2>{html.escape(niveau)}</h2>\n'
            f'{encarts(racine, conf)}    <ol class="chapitres">\n' + "\n".join(blocs) + f'\n    </ol>\n  </section>')


def exposants(titre):
    """« 1er trimestre » avec « er » en exposant."""
    return re.sub(r"^(\d)(er|e)\b", r"\1<sup>\2</sup>", html.escape(titre))


def evaluations(niveau, racine, ident):
    """Page « Évaluations » d'un niveau, dans l'ordre de evaluations.json."""
    debut = f'  <section id="{ident}">\n    <h2>{html.escape(niveau)} : évaluations</h2>\n'
    f = racine / "evaluations.json"
    if not f.exists():
        return (debut + '    <div class="encart chantier"><h3>En construction</h3>'
                f'<p>{html.escape(EVALUATIONS[niveau])}</p></div>\n  </section>')
    e = html.escape

    def pdf(libelle, chemin, nom):
        if not chemin.exists():
            return bouton(libelle, [])
        return (f'<a class="b" href="{e(urllib.parse.quote(chemin.as_posix()))}" '
                f'aria-label="{e(nom)}">{libelle}</a>')

    def boutons(fichier, nom):
        base = racine / "evaluations"
        return (pdf('<i class="ic feuille"></i>Sujet', base / f"{fichier}-sujet.pdf", f"{nom} : sujet")
                + pdf('<i class="ic valide"></i>Corrigé', base / f"{fichier}-corrige.pdf", f"{nom} : corrigé"))

    conf = json.loads(f.read_text(encoding="utf-8"))
    groupes = conf.get("groupes", {})  # sans groupes : une seule date et un seul sujet par ligne
    noms = "".join(f"<b>{e(g)}</b>" for g in groupes)
    # le premier tableau précise à qui correspond chaque groupe
    legende = "".join(f"<b>{e(g)}<small>{e(t)}</small></b>" for g, t in groupes.items())
    tableaux = []
    for i, t in enumerate(conf["tableaux"]):
        entete = noms if i else legende
        lignes = []
        for v in t["lignes"]:  # une ligne par évaluation, une colonne par groupe
            commun = v.get("commun")  # même sujet, même jour : une seule cellule sur toute la largeur
            cellules = (
                f'<div class="cel une"><span class="meme">Sujet commun</span>'
                + (f'<div class="bs">{boutons(commun["fichier"], v["titre"])}</div></div>'
                   if (racine / "evaluations" / f'{commun["fichier"]}-sujet.pdf').exists() else f'<span class="quand">{e(commun["date"])}</span></div>') if commun else "".join(
                f'<div class="cel">' + (f'<b class="gr">{e(g)}</b>' if g else "")
                + (f'<div class="bs">{boutons(x["fichier"], f'{v["titre"]} {g}'.strip())}</div></div>'
                   if (racine / "evaluations" / f'{x["fichier"]}-sujet.pdf').exists() else f'<span class="quand">{e(x["date"])}</span></div>')
                for g, x in v.get("groupes", {"": v}).items()))
            themes = f'<p class="th">{e(v["themes"])}</p>' if v.get("themes") and v["themes"] != "Programme à venir" else ""
            lignes.append(f'        <li><div class="int"><h4>{e(v["titre"])}</h4>{themes}</div>{cellules}</li>')
        fin = f'<small>{e(t["fin"])}</small>' if t.get("fin") else ""
        tableaux.append(f'    <div class="tableau{" communs" if t.get("fond") else ""}{"" if groupes else " seul"}">'
                        f'<div class="entete"><h3>{exposants(t["titre"])}{fin}</h3>{entete}</div>\n      <ul>\n'
                        + "\n".join(lignes) + "\n      </ul></div>")
    return debut + "\n".join(tableaux) + "\n  </section>"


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
    return (f'  <section id="{racine}">\n    <h2>{html.escape(conf["titre"])}</h2>\n{encarts(racine, conf)}'
            f'    <p class="encart">{html.escape(conf["intro"])}</p>\n'
            f'    <ul class="chapitres">\n' + "\n".join(blocs) + "\n    </ul>\n  </section>")


def taille(f):
    """(largeur, hauteur) d'une image jpg, png ou gif ; carrée par défaut."""
    b = f.read_bytes()
    if b[:4] == b"\x89PNG":
        return int.from_bytes(b[16:20], "big"), int.from_bytes(b[20:24], "big")
    if b[:3] == b"GIF":
        return int.from_bytes(b[6:8], "little"), int.from_bytes(b[8:10], "little")
    i = 2
    while b[:2] == b"\xff\xd8" and i < len(b) - 9:
        if 0xC0 <= b[i + 1] <= 0xCF and b[i + 1] not in (0xC4, 0xC8, 0xCC):
            return int.from_bytes(b[i + 7:i + 9], "big"), int.from_bytes(b[i + 5:i + 7], "big")
        i += 2 + int.from_bytes(b[i + 2:i + 4], "big")
    return 1, 1


def galerie(dossier):
    """Images d'un dossier, la dernière (46, 45, …) en premier ; chacune s'ouvre en grand.
    legendes.json décrit les images ; 46.mp4 à côté de 46.jpg : l'image annonce la vidéo."""
    images = sorted((f for f in dossier.glob("*") if f.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp", ".gif")),
                    reverse=True)
    if not images:
        return ""
    textes = dossier / "legendes.json"
    textes = json.loads(textes.read_text(encoding="utf-8")) if textes.exists() else {}
    shutil.copytree(dossier, Path("_site") / dossier, dirs_exist_ok=True,
                    ignore=shutil.ignore_patterns("*.json", ".*"))
    vignettes = []
    for f in images:
        l, h = taille(f)
        video = f.with_suffix(".mp4")
        cible = html.escape(urllib.parse.quote((video if video.exists() else f).as_posix()))
        vignettes.append(
            f'<a href="{cible}" style="--r:{l / h:.3f}"{" class=video" if video.exists() else ""}>'
            f'<img src="{html.escape(urllib.parse.quote(f.as_posix()))}" loading="lazy" width="{l}" height="{h}" '
            f'alt="{html.escape(textes.get(f.stem) or joli_nom(f.stem))}"></a>')
    return ('<div class="galerie">' + "".join(vignettes) + "</div>\n"
            '    <dialog class="visionneuse" aria-label="Image en grand">'
            '<button class="vf" aria-label="Fermer">✕</button><button class="vp" aria-label="Image précédente">‹</button>'
            '<div class="vi"></div><button class="vs" aria-label="Image suivante">›</button><p class="vn"></p></dialog>')


def grand_oral(dossier):
    """Page Grand Oral décrite par grand-oral.json : épreuve, jury et grille, idées de questions."""
    source = dossier / "grand-oral.json"
    if not source.exists():
        return ""
    conf = json.loads(source.read_text(encoding="utf-8"))
    shutil.copytree(dossier, Path("_site") / dossier, dirs_exist_ok=True,
                    ignore=shutil.ignore_patterns("*.json", ".*"))

    def e(texte):  # 2^(1/12) devient un exposant
        return re.sub(r"\^\(([^()]*)\)|\^(\w)", lambda m: f"<sup>{m[1] or m[2]}</sup>", html.escape(texte))

    def lien(x, classe=""):
        return f'<a{classe} href="{html.escape(x[1])}" rel="noreferrer">{e(x[0])}</a>'

    def partie(titre, contenu):  # toujours dépliée
        return f'<div class="bloc"><h3>{e(titre)}</h3>{contenu}</div>'

    def rubrique(titre, contenu, ouvert=False):
        return f'<details class="encart rub"{" open" if ouvert else ""}><summary><h3>{titre}</h3></summary><div class="contenu">{contenu}</div></details>'

    def puces(points):
        return "<ul>" + "".join(f"<li>{e(x)}</li>" for x in points) + "</ul>"

    def paires(liste):
        return "<dl>" + "".join(f"<dt>{e(a)}</dt><dd>" + "".join(f'<strong class="rouge">{e(x)}</strong> ' for x in rouge) + f"{e(b)}</dd>"
                                 for a, b, *rouge in liste) + "</dl>"  # un 3e texte s'affiche en rouge, en premier

    bouton = ' class="b"'
    temps = "".join(f"<li><b>{e(a)}</b><h4>{e(b)}</h4><p>{e(c)}</p></li>" for a, b, c in conf["temps"])
    tete = (f'<div class="frise oral"><h3>L’épreuve en bref</h3><ol class="temps">{temps}</ol>'
            f'<div class="puces">{"".join(f"<span>{e(x)}</span>" for x in conf["infos"])}</div></div>')

    deroulement = f'<div class="bloc">{paires(conf["deroulement"])}<div class="bs">{lien(conf["bo"], bouton)}{lien(conf["annexe2"], bouton)}</div></div>'

    jury = ('<div class="parties">' + "".join(f'<div class="bloc"><h4>{e(x["titre"])}</h4>{puces(x["points"])}</div>' for x in conf["jury"])
            + f'</div><div class="bloc"><h4>Les cinq critères</h4>'
            '<table class="grille"><thead><tr><th>Critère</th><th>Ce qui est attendu</th><th>Ce qui pénalise</th></tr></thead><tbody>'
            + "".join(f'<tr><th>{e(a)}</th><td class="plus">{e(b)}</td><td class="moins">{e(c)}</td></tr>' for a, b, c in conf["grille"])
            + f'</tbody></table>'
            f'<div class="bs">{lien(conf["annexe1"], bouton)}</div></div>')

    def marque(avis):
        return f' <span class="avis{" non" if avis == "Très vu" else ""}">{e(avis)}</span>' if avis else ""

    alerte = (f'<div class="alerte" role="note"><h4>{e(conf["alerte"]["titre"])}</h4>'
              + "".join(f"<p>{e(x)}</p>" for x in conf["alerte"]["texte"]) + "</div>")
    # toutes les questions à la suite, sans titre de thème : les notions suffisent
    items = "".join(
        f'<li><h4>{e(x["question"])}{marque(x["avis"])}</h4>'
        f'<ul class="notions" aria-label="Notions">{"".join(f"<li>{e(y)}</li>" for y in x.get("notions", []))}</ul><p>{e(x["texte"])}</p>'
        + ('<p class="ex">' + " · ".join(lien(y) for y in x["liens"]) + "</p>" if x["liens"] else "") + "</li>"
        for t in conf["themes"] for x in t["questions"])
    ressources = '<div class="ecoles">' + "".join(
        f'<a href="{html.escape(x["url"])}" rel="noreferrer"><b>{e(x["nom"])}</b><small>{e(x["info"])}</small></a>' for x in conf["ressources"]) + "</div>"
    pistes = (f'<div class="parties"><div class="bloc"><h4>Une bonne question</h4>{puces(conf["bonne"])}</div>'
              f'<div class="bloc"><h4>Les pièges</h4>{puces(conf["pieges"])}</div></div>{alerte}<div class="bloc"><ul class="idees">{items}</ul></div>'
              + partie("Où chercher des idées", ressources))

    travaux = f'<p class="travaux">{e(conf["travaux"])}</p>' if conf.get("travaux") else ""
    return (travaux + tete + '<div class="rubs">' + rubrique("Déroulement de l’épreuve", deroulement)
            + rubrique("Rôle des examinateurs et grille de notation", jury)
            + rubrique("Idées de questions", pistes, ouvert=True) + "</div>")


def parcoursup(dossier):
    """Page Parcoursup décrite par parcoursup.json : frise des dates, présentations de lycées,
    journées portes ouvertes (regroupées par date) et filières de chaque lycée."""
    source = dossier / "parcoursup.json"
    if not source.exists():
        return ""
    conf = json.loads(source.read_text(encoding="utf-8"))
    shutil.copytree(dossier, Path("_site") / dossier, dirs_exist_ok=True,
                    ignore=shutil.ignore_patterns("*.json", ".*"))
    e = html.escape
    mois = ["", "janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"]
    jours = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"]

    def lien(chemin):
        if not (dossier / chemin).exists():
            print(f"  ! {dossier / chemin} : fichier introuvable", file=sys.stderr)
        return e(urllib.parse.quote((dossier / chemin).as_posix()))

    def jour(iso):
        d = datetime.fromisoformat(iso)
        return ("1<sup>er</sup>" if d.day == 1 else str(d.day)), mois[d.month], jours[d.weekday()]

    # frise : les phases au-dessus, une étape par date
    cal, etapes, phases = conf["calendrier"], [], []
    for d in cal["dates"]:
        if not phases or phases[-1][0] != d["phase"]:
            phases.append([d["phase"], 0])
        phases[-1][1] += 1
        n, m, j = jour(d["date"])
        etapes.append(f'<li data-date="{d["date"]}"><time datetime="{d["date"]}"><small>{j}</small> <b>{n}</b> {m}</time>'
                      f'<div><h4>{e(d["titre"])}</h4><p>{e(d["texte"])}</p></div></li>')
    autres = "".join(f"<li><b>{e(a)}</b> : {e(b)}</li>" for a, b in cal["autres"])
    frise = ('<div class="frise"><h3>Calendrier 2027</h3>\n      <div class="phases" aria-hidden="true">'
             + "".join(f'<span style="grid-column:span {n}">{e(t)}</span>' for t, n in phases) + "</div>\n"
             f'      <ol>{"".join(etapes)}</ol>')

    # présentations : une vignette par lycée (l'image a le même nom que le document)
    cartes = []
    for c in conf["presentations"]:
        video = c["fichier"].endswith(".mp4")
        cartes.append(f'<a href="{lien(c["fichier"])}"{" class=video" if video else ""}>'
                      f'<span class="img"><img src="{lien(str(Path(c["fichier"]).with_suffix(".jpg")))}" alt="" loading="lazy" width="640" height="360"></span>'
                      f'<b>{e(c["lycee"])}</b><span>{e(c["filieres"])}</span>'
                      f'<small>{e(c.get("type") or ("Vidéo" if video else "PDF"))}{" · " + str(c["annee"]) if c.get("annee") else ""}</small></a>')

    # journées portes ouvertes, par date
    dates = {}
    for l in conf["lycees"]:
        for x in l.get("jpo", []):
            dates.setdefault(x["date"], []).append((l, x.get("heure")))
    jpo = []
    for iso in sorted(dates):
        n, m, j = jour(iso)
        colonnes = ""
        for zone, ici in (("Paris", True), ("Île-de-France", False)):
            noms = [f'<li>{e(l["nom"])}' + ("" if ici else f' <small>{e(l["lieu"].split(" (")[0])}</small>')
                    + (f' <small>{e(h)}</small>' if h else "") + "</li>"
                    for l, h in sorted(dates[iso], key=lambda z: z[0]["nom"]) if l["lieu"].startswith("Paris") == ici]
            if noms:
                colonnes += f'<div><h5>{zone}</h5><ul>{"".join(noms)}</ul></div>'
        jpo.append(f'<li data-date="{iso}"><time datetime="{iso}"><small>{j}</small> <b>{n}</b> {m}</time><div class="zones">{colonnes}</div></li>')

    # filières de chaque lycée, avec un filtre
    lignes = []
    for l in conf["lycees"]:
        noms = [f if isinstance(f, str) else f[0] for f in l["filieres"]]
        niv = l.get("selectivite", {})
        puces = ""
        for f in l["filieres"]:
            nom, detail = (f, "") if isinstance(f, str) else (f[0], f' <small>maths {e(f[1].replace("; ", " · "))}</small>')
            k = conf["niveaux"].index(niv[nom][0]) + 1 if nom in niv else 0
            puces += (f'<span data-n="{k}" data-f="{e(nom)}" title="{e(niv[nom][0])}"><i aria-hidden="true"></i>{e(nom)}{detail} <b>{niv[nom][2]} %</b>'
                      f'<em class="cache"> ({e(niv[nom][0].lower())})</em></span>' if k else f"<span>{e(nom)}{detail}</span>")
        quand = ", ".join("{} {}".format(*jour(x["date"])) for x in l.get("jpo", []))
        lignes.append(f'<li data-f="{e(" ".join(noms))}"><div><b>{e(l["nom"])}</b> <small>{e(l["lieu"])}</small></div>'
                      f'<div class="puces">{puces}</div><div class="po">{"<small>JPO</small> " + quand if quand else ""}</div></li>')
    boutons = "".join(f'<button class="b" type="button" aria-pressed="false" data-g="{i}" data-f="{e(f)}">{e(f)}</button>'
                      for i, (_, filieres) in enumerate(conf["familles"]) for f in filieres)
    familles = "".join(f'<button type="button" aria-pressed="{"false" if i else "true"}" data-g="{i}">{e(nom)}</button>' for i, (nom, _) in enumerate(conf["familles"]))
    niveaux = "".join(f'<button class="b" type="button" aria-pressed="false" data-n="{k}"><i aria-hidden="true"></i>{e(x)}</button>' for k, x in enumerate(conf["niveaux"], 1))

    act, avis = conf["activites"], conf["temoignage"]
    parties = "".join(f'<div><h4>{e(x["titre"])}</h4><ul>{"".join(f"<li>{e(y)}</li>" for y in x["points"])}</ul></div>' for x in act["parties"])
    propos = "".join(f"<dt>{e(a)}</dt><dd>{e(b)}</dd>" for a, b in avis["points"])

    def bloc(titre, contenu, ouvert=False):
        return (f'<details class="bloc rub"{" open" if ouvert else ""}><summary><h3>{titre}</h3></summary>'
                f'<div class="dedans">{contenu}</div></details>')

    ing, but = conf["ingenieurs"], conf["but"]

    def points(liste):
        return "<ul>" + "".join(f"<li>{e(x)}</li>" for x in liste) + "</ul>"

    def fiches(liste):
        return " · ".join(f'<a href="{e(u)}" rel="noreferrer">{e(n)}</a>' for n, u in liste)

    def voies(liste):
        return '<ul class="voies">' + "".join(
            f'<li><div><b>{e(x["nom"])}</b>'
            + (f'<div class="puces"><span>{e(x["niveau"])}</span></div>' if x["niveau"] else "") + f'</div><div><p>{e(x["texte"])}</p>'
            + (f'<p class="ex">Sur Parcoursup : {fiches(x["exemples"])}</p>' if x["exemples"] else "")
            + (f'<p class="ex">Site : {fiches(x["sites"])}</p>' if x.get("sites") else "") + "</div></li>" for x in liste) + "</ul>"

    com = conf["commerce"]

    def liens(liste):
        return '<div class="ecoles">' + "".join(f'<a href="{e(x["url"])}" rel="noreferrer"><b>{e(x["nom"])}</b><small>{e(x["info"])}</small></a>' for x in liste) + "</div>"

    def pages(blocs, fin=""):
        return ('<div class="contenu">' + "".join(f'<div class="bloc"><h4>{e(x["titre"])}</h4><p class="source">{e(x["resume"])}</p>{liens(x["ecoles"])}</div>'
                                                  for x in blocs) + fin + "</div>")

    commerce = pages(com["programmes"], f'<div class="bloc"><h4>Les concours communs</h4>{liens(com["concours"])}<p class="note">{e(com["note"])}</p></div>')
    lic, eco = conf["licence"], conf["licence_eco"]
    ingenieurs = (f'<div class="contenu"><p class="note rappel">{e(ing["resume"])}</p>'
                  + "".join(f'<div class="bloc"><h4>{e(x["titre"])}</h4>' + (f'<p class="note rappel">{e(x["resume"])}</p>' if x.get("resume") else "") + voies(x["voies"]) + "</div>" for x in ing["groupes"])
                  + bloc(e(ing["titre_ingenieur"]["titre"]), points(ing["titre_ingenieur"]["points"]))
                  + f'<p class="note rappel">{e(ing["note"])}</p></div>')
    def licence(lic):
        return (f'<div class="contenu"><div class="bloc"><p class="source">{e(lic["resume"])}</p><h4>{e(lic["titre_suite"])}</h4>{points(lic["points"])}'
                f'<p class="ex">En savoir plus : {fiches(lic["liens"])}</p></div>'
                f'<div class="bloc"><h4>{e(lic["titre_liste"])}</h4>{voies(lic["voies"])}<p class="note">{e(lic["note"])}</p></div></div>')

    buts = (f'<div class="contenu"><div class="bloc"><p class="source">{e(but["resume"])}</p><h4>{e(but["suite"]["titre"])}</h4>{points(but["suite"]["points"])}</div>'
            f'<div class="bloc"><h4>{e(but["titre_liste"])}</h4>{voies(but["voies"])}<p class="note">{e(but["note"])}</p></div></div>')

    def onglets(cle, legende, *parties):
        """Des boutons qui montrent une partie à la fois, comme les types de prépa."""
        return (f'<div class="familles pages" role="group" aria-label="{e(legende)}">'
                + "".join(f'<button type="button" aria-pressed="{"false" if i else "true"}" aria-controls="{cle}-{i}">{e(n)}</button>' for i, (n, _) in enumerate(parties)) + "</div>"
                + "".join(f'<div id="{cle}-{i}"{" hidden" if i else ""}>{c}</div>' for i, (_, c) in enumerate(parties)))

    # sous la frise : des boutons, et le contenu du bouton choisi en dessous
    volets = [("dates", "Autres dates", f"<ul class=\"liste-dates\">{autres}</ul>"),
              ("activites", e(act["titre"]), f"""<p>{e(act["intro"])}</p>
      <div class="quatre">{parties}</div>
      <h4>Conseils</h4><ul class="deux">{"".join(f"<li>{e(x)}</li>" for x in act["conseils"])}</ul>
      <p class="note">{e(act["fin"])} <a href="{e(act["lien"][1])}" rel="noreferrer">{e(act["lien"][0])}</a></p>""")]
    frise += ('<div class="bs">' + "".join(f'<button class="b" type="button" aria-expanded="false" aria-controls="volet-{k}">{n}</button>' for k, n, _ in volets)
              + f'<a class="b" href="{lien(cal["pdf"])}">Calendrier officiel (PDF)</a></div>'
              + "".join(f'<div class="volet" id="volet-{k}" hidden><div>{c}</div></div>' for k, _, c in volets) + "</div>")

    return (f"""{frise}
    <div class="rubs">
    <details class="encart rub"><summary><h3>CPGE</h3></summary><div class="contenu">
      {bloc("Les filières et les lycées", f'''<div class="filtres tete"><div class="familles" role="group" aria-label="Type de prépa">{familles}</div></div>
        <div class="filtres filieres" role="group" aria-label="Filtrer par filière">{boutons}</div>
        <div class="filtres niveaux" role="group" aria-label="Filtrer par sélectivité">{niveaux}</div>
        <p class="note">Le pourcentage est le taux de mentions très bien au bac parmi les admis, avec ou sans les félicitations du jury (Parcoursup 2025).</p>
        <p class="note compte" aria-live="polite"></p>
        <ul class="lycees">{"".join(lignes)}</ul>''', True)}
      {bloc("Choisir sa filière", "<dl>" + "".join(f"<dt>{e(a)}</dt><dd>{e(b)}</dd>" for a, b in conf["filieres_prepa"]) + "</dl>")}
      {bloc("Journées portes ouvertes 2027", f'''<ol class="jpo">{"".join(jpo)}</ol>
        <p class="note">Lycées à classes scientifiques, d’après <a href="https://prepas.org/index.php?rubrique=16" rel="noreferrer">prepas.org</a>. Vérifiez la date sur le site du lycée avant de vous déplacer.</p>''')}
      {bloc("Présentations de lycées", f'<div class="cartes">{"".join(cartes)}</div>')}
      {bloc(e(avis["titre"]), f'<p class="source">{e(avis["source"])}</p><dl>{propos}</dl>')}
    </div></details>
    <details class="encart rub"><summary><h3>Écoles post-bac</h3></summary>{onglets("ecoles", "Type d’école", ("Scientifiques", ingenieurs), ("Commerciales", commerce))}</details>
    <details class="encart rub"><summary><h3>Licences</h3></summary>{onglets("licences", "Type de licence", ("Scientifiques", licence(lic)), ("Économie et gestion", licence(eco)))}</details>
    <details class="encart rub"><summary><h3>{e(but["titre"])}</h3></summary>{buts}</details>
    </div>
    <dialog class="visionneuse film" aria-label="Vidéo"><button class="vf" aria-label="Fermer">✕</button><div class="vi"></div></dialog>""")


# moteurs de recherche : False = le site demande à ne pas être référencé (choix du 26 décembre 2026) ;
# True = tout est indexé, sauf les dossiers HORS_MOTEURS (évaluations, documents d'autres auteurs)
REFERENCE = False
ADRESSE = "https://mathsfxb.fr/"
DESCRIPTION = ("Cours, exercices corrigés, QCM et animations de mathématiques pour la Terminale spécialité et la Troisième, "
               "avec des rubriques sur le bac, le brevet, le Grand Oral et Parcoursup.")
# titre et description de la page de chaque niveau, tels qu'ils apparaissent dans les résultats de recherche
PAGES = {
    "Terminale": ("Maths Terminale spécialité : cours et exercices corrigés",
                  "Mathématiques en Terminale spécialité : cours complets, exercices corrigés, QCM et animations par chapitre, sujets de bac, Grand Oral et Parcoursup."),
    "Troisième": ("Maths Troisième : cours, exercices et brevet",
                  "Mathématiques en Troisième : cours, exercices, QCM et animations par chapitre, Scratch et sujets de brevet."),
}
HORS_MOTEURS = ["terminale/evaluations/", "troisieme/evaluations/", "mathmemes/", "parcoursup-2027/", "grand-oral/"]
ROBOTS = re.compile(r'<meta name="robots"[^>]*>\n?')


def referencement(sortie):
    """robots.txt et plan du site : les pages et les PDF ouverts aux moteurs de recherche."""
    if not REFERENCE:
        # les pages HTML restent lisibles par les moteurs, sinon ils ne verraient pas leur consigne « noindex » ;
        # les PDF ne peuvent pas porter cette consigne : leur lecture est bloquée
        (sortie / "robots.txt").write_text(
            "User-agent: *\nDisallow: /*.pdf$\n" + "".join(f"Disallow: /{d}\n" for d in HORS_MOTEURS), encoding="utf-8")
        return
    adresses = [""]
    for f in sorted([*sortie.rglob("*.html"), *sortie.rglob("*.pdf")]):
        chemin = f.relative_to(sortie).as_posix()
        if chemin.endswith("/index.html"):
            chemin = chemin[:-len("index.html")]
        if chemin in ("index.html", "404.html") or chemin.startswith(tuple(HORS_MOTEURS)):
            continue
        if f.suffix == ".html" and "noindex" in f.read_text(encoding="utf-8"):
            continue
        adresses.append(chemin)
    (sortie / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "".join(f"<url><loc>{ADRESSE}{urllib.parse.quote(a)}</loc></url>\n" for a in adresses) + "</urlset>\n", encoding="utf-8")
    (sortie / "robots.txt").write_text(
        "User-agent: *\n" + "".join(f"Disallow: /{d}\n" for d in HORS_MOTEURS)
        + f"\nSitemap: {ADRESSE}sitemap.xml\n", encoding="utf-8")
    print(f"sitemap.xml : {len(adresses)} adresse(s)", file=sys.stderr)


ICONES = """
<link rel="icon" href="/style/favicon.ico" sizes="32x32">
<link rel="icon" href="/style/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/style/apple-touch-icon.png">"""


COMPTEUR = '\n<script src="/style/compteur.js" defer></script>'


def lien_accueil(texte, niveau):
    """Ajoute « ‹ Accueil » en haut d'une page (QCM, animation) : devant son titre, ou seul sur une ligne si elle n'en a pas."""
    if 'class="retour' in texte:
        return texte
    lien = f'<a class="retour" href="/{niveau}/">Accueil</a>'
    corps = re.search(r"<body[^>]*>", texte)
    if not corps:
        return texte
    fin = corps.end()
    script = texte.find("<script", fin)
    titre = texte.find("<h1", fin, script if script > 0 else len(texte))
    if titre > 0:
        return texte[:titre] + lien + texte[titre:]
    return texte[:fin] + lien.replace('"retour"', '"retour seul"') + texte[fin:]


def versionner_style(sortie):
    """Ajoute ?v=<empreinte> aux liens vers style/ : quand un fichier commun change,
    son adresse change aussi et le navigateur ne peut pas garder l'ancienne version."""
    versions = {f.name: hashlib.sha256(f.read_bytes()).hexdigest()[:8]
                for f in (sortie / "style").iterdir() if f.is_file()}
    motif = re.compile(r'((?:href|src|srcset)="[^":]*style/)([\w.-]+)(")')

    def lien(m):
        v = versions.get(m[2])
        return f"{m[1]}{m[2]}?v={v}{m[3]}" if v else m[0]
    for page in sortie.rglob("*.html"):
        texte = page.read_bytes().decode("utf-8")
        nouveau = texte
        if 'rel="icon"' not in nouveau:  # la même icône d'onglet sur toutes les pages
            nouveau = re.sub(r"<head[^>]*>", lambda m: m[0] + ICONES, nouveau, count=1)
        if "compteur.js" not in nouveau:  # nombre de visites, sur toutes les pages
            nouveau = re.sub(r"<head[^>]*>", lambda m: m[0] + COMPTEUR, nouveau, count=1)
        niveau = page.relative_to(sortie).parts[0]
        if niveau in ("terminale", "troisieme") and page.name != "index.html":  # les pages des niveaux ont déjà la maison
            nouveau = lien_accueil(nouveau, niveau)
        nouveau = motif.sub(lien, nouveau)
        if niveau not in ("404.html", "mentions-legales") and not page.relative_to(sortie).as_posix().startswith(tuple(HORS_MOTEURS)):
            nouveau = ROBOTS.sub("", nouveau)  # page ouverte aux moteurs de recherche
        if not REFERENCE:
            nouveau = re.sub(r"<head[^>]*>", lambda m: m[0] + '\n<meta name="robots" content="noindex, nofollow">',
                             ROBOTS.sub("", nouveau), count=1)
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

    blocs, autres = {niveau: [] for niveau in DOSSIERS}, []
    for niveau, items in sections.items():
        racine = DOSSIERS.get(niveau)
        if racine and (racine / "chapitres.json").exists():
            blocs[niveau].append(deroule(niveau, racine, items))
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
        autres.append(
            f'  <section>\n    <h2>{html.escape(niveau)}</h2>\n'
            f'    <ul>\n{cartes}\n    </ul>\n  </section>')

    # navigation : les niveaux, puis les rubriques de chaque niveau (Cours, Évaluations, examen)
    rubriques = {}
    for niveau, dossier in DOSSIERS.items():
        ident = f"{dossier}-evaluations"
        rubriques[niveau] = [("Cours", str(dossier)), ("Évaluations", ident)]
        blocs[niveau].append(evaluations(niveau, dossier, ident))
        examen = EXAMENS.get(niveau)
        if examen and (examen / "centres.json").exists():
            conf = json.loads((examen / "centres.json").read_text(encoding="utf-8"))
            blocs[niveau].append(sujets_examen(examen, conf))
            rubriques[niveau].append((conf["titre"], str(examen)))
        for titre, ident in A_VENIR.get(niveau, []):
            contenu = grand_oral(Path(ident)) or parcoursup(Path(ident)) or galerie(Path(ident)) or '<div class="encart chantier"><h3>Page en cours de construction</h3></div>'
            blocs[niveau].append(f'  <section id="{ident}">\n    <h2>{html.escape(titre)}</h2>\n    {contenu}\n  </section>')
            rubriques[niveau].append((titre, ident))
        if niveau in ORDRE:  # les onglets absents de la liste restent à la fin
            rubriques[niveau].sort(key=lambda r: ORDRE[niveau].index(r[1]) if r[1] in ORDRE[niveau] else 99)

    total = sum(len(v) for v in sections.values())
    annee = json.loads(Path("terminale/chapitres.json").read_text(encoding="utf-8"))["annee"]
    maj = date_fr(datetime.now(timezone.utc).isoformat())
    def rendre(actuel=None):
        """Page d'accueil (actuel=None) ou page d'un niveau."""
        titre, description = PAGES[actuel] if actuel else (TITRE_PAGE, DESCRIPTION)
        r = rubriques.get(actuel, [])
        ici = ' aria-current="page"'
        onglets = "".join(f'<a href="/{DOSSIERS[n]}/"{ici if n == actuel else ""}>{html.escape(n)}</a>' for n in rubriques)
        ligne = (f'<div class="defile"><nav class="rubriques{" nombreux" if len(r) > 3 else ""}" aria-label="{html.escape(actuel)}">'
                 + "".join(f'<a href="#{i}">{html.escape(x)}</a>' for x, i in r) + "</nav>"
                 '<button class="df g" type="button" aria-label="Onglets précédents" hidden>‹</button>'
                 '<button class="df d" type="button" aria-label="Onglets suivants" hidden>›</button></div>') if actuel else ""
        page = MODELE.format(
            titre=html.escape(titre), description=html.escape(description),
            adresse=ADRESSE + (f"{DOSSIERS[actuel]}/" if actuel else ""),
            seul="" if actuel else " seul",
            niveaux=(MAISON if actuel else MAISON.replace("<a ", '<a aria-current="page" ', 1)) + onglets, rubriques=ligne,
            sections="\n".join(blocs[actuel] if actuel else [ACCUEIL.replace("ANNEE", annee)] + autres), annee=annee, maj=maj)
        if not actuel:  # les cahiers ne servent qu'à l'accueil
            commun = '<link rel="stylesheet" href="style/commun.css">'
            page = page.replace(commun, commun + '\n<link rel="stylesheet" href="style/cahiers.css">')
        # les pages des niveaux sont dans un dossier : toutes les adresses partent de la racine du site
        page = re.sub(r'((?:href|src|srcset)=")(?![a-z]+:|/|#|")', r"\g<1>/", page)
        return page.replace("url(style/", "url(/style/")

    sortie = Path("_site")
    sortie.mkdir(exist_ok=True)
    shutil.copytree("style", sortie / "style", dirs_exist_ok=True)
    shutil.copy("style/favicon.ico", sortie / "favicon.ico")  # demandée d'office par les navigateurs, y compris pour les PDF
    shutil.copy("404.html", sortie / "404.html")  # affichée pour une adresse qui n'existe plus
    (sortie / "index.html").write_text(rendre(), encoding="utf-8")
    for niveau, dossier in DOSSIERS.items():
        (sortie / dossier / "index.html").write_text(rendre(niveau), encoding="utf-8")
    shutil.copytree("mentions-legales", sortie / "mentions-legales", dirs_exist_ok=True)
    versionner_style(sortie)
    referencement(sortie)
    # preuve de propriété demandée par la Search Console de Google : ne pas supprimer
    (sortie / "googlefd7dfb5ce45a944e.html").write_text("google-site-verification: googlefd7dfb5ce45a944e.html", encoding="utf-8")
    print(f"index.html : {total} page(s)", file=sys.stderr)


MODELE = """<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{titre}</title>
<meta name="description" content="{description}">
<link rel="canonical" href="{adresse}">
<link rel="stylesheet" href="style/commun.css">
<style>
  :root {{ color-scheme:light dark; --fond:var(--c-fond); --carte:var(--c-carte); --texte:var(--c-texte);
          --doux:var(--c-doux); --accent:var(--c-accent); --bord:var(--c-bord); }}
  * {{ box-sizing:border-box; }}
  html {{ overflow-y:scroll; interpolate-size:allow-keywords; }}
  main > section {{ scroll-margin-top:100vh; }}  /* un lien direct vers un onglet garde l'en-tête visible */
  body {{ margin:0; background:var(--fond); color:var(--texte);
         font:17px/1.45 var(--c-police); }}
  main {{ max-width:1060px; margin:0 auto; padding:.25rem 1.25rem 4rem; }}
  /* bandeau : grands carreaux (réglure Seyès, le titre est posé sur une ligne) et marge rouge */
  .bandeau {{ position:relative; overflow:hidden; color:var(--c-encre); --m:max(8px, calc(50% - 524px));
    background:linear-gradient(90deg, transparent var(--m), var(--c-marge) var(--m), var(--c-marge) calc(var(--m) + 1.5px), transparent calc(var(--m) + 1.5px)),
      linear-gradient(0deg, var(--c-ligne) 1px, transparent 1px) left 0 bottom calc(9px + var(--reste, 0px)) / 100% 32px,
      linear-gradient(0deg, var(--c-interligne) 1px, transparent 1px) left 0 bottom calc(9px + var(--reste, 0px)) / 100% 8px, var(--c-papier);
    box-shadow:inset 0 -2px 0 var(--c-plein); }}
  /* lignes verticales : aucune dans la marge, la première est à un carreau du trait rouge */
  .bandeau::before {{ content:""; position:absolute; top:0; bottom:2px; left:calc(var(--m) + 32px); right:0; pointer-events:none;
    background:repeating-linear-gradient(90deg, var(--c-ligne) 0 1px, transparent 1px 32px); }}
  /* f(x) = b au crayon à papier : après les rubriques sur grand écran, en haut à droite sinon (dessins : style/formule*.webp) */
  .motif {{ position:absolute; top:0; right:0; width:150px; height:126px; pointer-events:none; }} @media (max-width:1020px) {{ .motif {{ width:112px; height:160px; }} }}
  @media (min-width:1021px) {{ .motif {{ right:auto; left:calc(max(0px, 50% - 530px) + 800px); }} .bandeau.seul .motif {{ transform:scale(.82); transform-origin:50% 8%; }} }}
  .bandeau > div {{ position:relative; max-width:1060px; margin:0 auto; padding:.9rem 1.25rem 0; }}
  /* titre en écriture cursive de l'école française (police libre, fournie avec le site) */
  @font-face {{ font-family:"Playwrite FR"; src:url(style/playwrite-fr-trad.woff2) format("woff2"); font-display:swap; }}
  h1 {{ font:400 1.75rem/1.7 "Playwrite FR", cursive; margin:0 0 1rem; }}
  .onglets, .rubriques {{ position:relative; display:flex; width:fit-content; }}
  .onglets a, .rubriques a {{ position:relative; font-weight:600; color:var(--c-encre); text-decoration:none; white-space:nowrap; transition:color .25s; }}
  /* classes : boutons à fin contour, celui de la classe ouverte est plein ; à côté du titre sur ordinateur, dessous sur téléphone */
  .onglets {{ gap:.5rem; }}
  .onglets a {{ padding:.22rem .95rem; font-size:1.12rem; font-weight:500; background:var(--c-papier); border-radius:999px; box-shadow:inset 0 0 0 1px light-dark(rgb(36 53 127/.45), rgb(190 200 255/.4)); }}
  @media (hover:hover) {{ .onglets a:not([aria-current]):hover {{ background:var(--c-accent-fond); }} }}
  .onglets a[aria-current] {{ color:var(--c-sur-plein); font-weight:600; background:var(--c-plein); box-shadow:inset 0 0 0 1px var(--c-plein); }}
  /* rubriques du niveau : des onglets posés sur le trait du bas, celui qui est ouvert est plein */
  .rubriques {{ margin-top:.8rem; }}
  .rubriques[hidden] {{ display:none; }}
  .rubriques a {{ padding:.3rem 1.3rem .36rem; line-height:1.4; border-radius:10px 10px 0 0; }}
  .rubriques a[aria-current] {{ color:var(--c-sur-plein); }}
  /* au survol, l'onglet se dessine à l'encre, vide ; il se remplit au clic. Le trait du bas reste entier */
  .rubriques a {{ isolation:isolate; }}
  .rubriques a::before {{ content:""; position:absolute; z-index:-1; inset:0 0 2px; border-radius:inherit; border:1.5px solid var(--c-plein); border-bottom:0; background:var(--c-papier); opacity:0; transition:opacity .15s; pointer-events:none; }}
  @media (hover:hover) {{ .rubriques a:not([aria-current]):hover::before {{ opacity:1; }} }}
  .onglets a:focus-visible, .rubriques a:focus-visible {{ outline:3px solid var(--c-marge); outline-offset:-3px; }}
  /* fond de l'onglet actif : une seule pièce, qui glisse d'un onglet à l'autre */
  .glisse {{ position:absolute; left:0; background:#fff; border-radius:7px; transition:transform .32s cubic-bezier(.3,.8,.3,1), width .32s cubic-bezier(.3,.8,.3,1); }}
  .onglets .glisse {{ display:none; }}
  /* au clic, rien ne se déplace : le bouton s'enfonce légèrement, puis la couleur change en fondu */
  .onglets a {{ transition:background .2s, color .2s, box-shadow .2s, transform .16s ease-out; -webkit-tap-highlight-color:transparent; touch-action:manipulation; }}
  .onglets a:active {{ transform:scale(.955); transition-duration:.2s, .2s, .2s, .06s; }}
  @media (prefers-reduced-motion:reduce) {{ .onglets a, .onglets a:active {{ transform:none; transition:none; }} }}
  .rubriques .glisse {{ top:0; bottom:0; background:var(--c-plein); border-radius:10px 10px 0 0; }}
  .onglets .maison {{ display:flex; align-items:center; padding-inline:.7rem; }} .maison svg {{ width:1.15rem; height:1.15rem; }}
  .bandeau.seul > div {{ padding-bottom:1.2rem; }}
  @media (min-width:561px) {{ .bandeau > div {{ display:flex; flex-wrap:wrap; align-items:baseline; column-gap:2.8rem; }} .bandeau .defile {{ flex:1 0 100%; min-width:0; }} }}
  .bienvenue.bienvenue {{ max-width:44rem; }} html .bienvenue.bienvenue.bienvenue > h2 {{ display:block; position:static; width:auto; height:auto; overflow:visible; clip:auto; clip-path:none; white-space:normal; text-wrap:balance; margin:0 0 .8rem; padding:0; border:0; font-size:1.6rem; line-height:1.25; color:var(--texte); }}
  .bienvenue > p {{ text-wrap:pretty; margin:0 0 .8rem; font-size:1.08rem; line-height:1.6; }}
  .fixe .glisse {{ transition:none; }}
  @keyframes arrivee {{ from {{ opacity:0; transform:translateY(10px); }} }}
  .anime .rubriques:not([hidden]).entre a {{ animation:arrivee .3s both cubic-bezier(.2,.7,.3,1); }}
  .anime .rubriques.entre a:nth-of-type(2) {{ animation-delay:.05s; }}
  .anime .rubriques.entre a:nth-of-type(3) {{ animation-delay:.1s; }}
  .anime section.entre {{ animation:arrivee .35s both cubic-bezier(.2,.7,.3,1); }}
  @media (prefers-reduced-motion:reduce) {{ .glisse {{ transition:none; }} .anime .entre, .anime .entre a {{ animation:none !important; }} }}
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
  .encarts {{ display:grid; gap:.75rem; margin-bottom:.75rem; grid-template-columns:1fr 1fr; align-items:start; }}
  .encart {{ padding:1rem 1.1rem; border-radius:12px; background:var(--c-encart); }}
  .encarts .cor {{ margin:-.45rem 1.1rem .8rem; }}
  .encarts .b {{ --fb:var(--carte); --cb:var(--texte); border-color:transparent; }}
  @media (max-width:640px) {{ .encarts {{ grid-template-columns:1fr; }} }}
  .rub {{ padding:0; }}
  .rub > summary {{ display:flex; align-items:center; justify-content:space-between; gap:1rem; padding:.8rem 1.1rem; border-radius:12px; cursor:pointer; }}
  .rub > summary h3 {{ margin:0; }}
  .rub > summary::after {{ content:""; flex:none; width:.55rem; height:.55rem; margin:-.25rem .2rem 0 0; border:solid var(--accent); border-width:0 2.5px 2.5px 0; transform:rotate(45deg); transition:transform .3s; }}
  .rub[open] > summary::after {{ transform:translateY(.25rem) rotate(-135deg); }}
  .rub > summary:hover h3 {{ color:var(--accent); }}
  .rub > summary:focus-visible {{ outline:3px solid var(--accent); outline-offset:2px; }}
  .rub > .bs {{ padding:.1rem 1.1rem 1rem; }}
  .rub::details-content {{ height:0; opacity:0; overflow:clip; transition:height .32s cubic-bezier(.3,.8,.3,1), opacity .25s, content-visibility .32s allow-discrete; }}
  .rub[open]::details-content {{ height:auto; opacity:1; }}
  @media (prefers-reduced-motion:reduce) {{ .rub::details-content, .rub > summary::after {{ transition:none; }} }}
  p.encart {{ margin:0 0 .75rem; }}
  .bs.sujets {{ gap:.5rem 1.5rem; }}
  .paire {{ display:flex; gap:.5rem; }}
  /* évaluations : des tableaux (une ligne par évaluation, une colonne par groupe) */
  .tableau {{ padding:1.4rem 1.5rem .5rem; border-radius:12px; background:var(--carte); border:1px solid var(--bord); }}
  .tableau.communs {{ margin-bottom:1.1rem; background:var(--c-encart); border-color:transparent; }}
  .tableau h3 {{ margin:0; font-size:1.25rem; }}
  .tableau ul {{ list-style:none; margin:.9rem 0 0; padding:0; }}
  .entete, .tableau li {{ display:grid; grid-template-columns:1fr 12rem 12rem; column-gap:1.5rem; align-items:center; }}
  .entete {{ align-items:baseline; }} .entete b small {{ display:block; margin-top:.1rem; font-size:.85rem; font-weight:400; line-height:1.3; color:var(--doux); }}
  .tableau li {{ padding:1.15rem 0; border-top:1px solid var(--c-trait); }}
  .int {{ display:grid; grid-template-columns:8.4rem 1fr; column-gap:.75rem; align-items:center; }}
  .tableau h4 {{ margin:0; font-size:1.05rem; font-weight:600; line-height:1.35; }}
  .th {{ margin:0; font-size:.93rem; line-height:1.4; color:var(--doux); }}
  .cel {{ display:flex; align-items:center; justify-content:space-between; gap:.6rem; }}
  .cel .bs {{ flex:none; flex-wrap:nowrap; gap:.45rem; }}
  .cel .b {{ padding:.45rem .7rem; }}
  .quand {{ font-size:.94rem; color:var(--doux); white-space:nowrap; }}
  .communs :is(.quand, .th) {{ color:inherit; opacity:.85; }}
  .communs .cel a.b {{ --fb:var(--carte); }}
  .communs .vide, .communs .vide:hover {{ border-color:var(--doux); opacity:.6; }}
  .gr {{ display:none; }}
  /* par trimestre ; sujet commun fusionné sur les deux colonnes */
  .tableau + .tableau {{ margin-top:1.1rem; }}
  /* pages Évaluations : trimestre et groupes en bleu, pas de traits entre les lignes */
  [id$=evaluations] .tableau :is(.entete h3, .entete b, .gr) {{ color:var(--accent); }} [id$=evaluations] .tableau .entete small {{ color:var(--doux); }}
  [id$=evaluations] .tableau :is(li, ul, .entete) {{ border-color:transparent; }}
  .tableau h3 small {{ margin-left:.7rem; font-size:.93rem; font-weight:400; color:var(--doux); }} .tableau h3 sup {{ font-size:.62em; line-height:0; }}
  .tableau li:last-child {{ margin-bottom:.6rem; }}
  /* évaluations à venir (aucun sujet publié) : toute la ligne est pâle */
  [id$=evaluations] .tableau li:not(:has(a.b)) h4 {{ color:var(--doux); }}
  [id$=evaluations] .cel {{ column-gap:.4rem; }}
  .cel.une {{ grid-column:2 / -1; }} .meme {{ flex:1; text-align:center; font-size:.94rem; color:var(--c-doux); }}
  .seul .entete, .seul li {{ grid-template-columns:1fr 12rem; }}
  .cel {{ justify-content:flex-start; }}
  @media (max-width:1000px) {{
    .tableau {{ padding-inline:1.1rem; }}
    .entete {{ grid-template-columns:1fr; }} .entete b {{ display:none; }} .entete b:has(small) {{ display:block; margin-top:.35rem; font-size:.95rem; }} .entete b small {{ display:inline; margin:0 0 0 .5rem; }}
    .tableau li {{ grid-template-columns:1fr; row-gap:.7rem; padding:1rem 0; }}
    .cel {{ display:grid; grid-template-columns:4.8rem 1fr auto; }}
    .gr {{ display:block; font-size:.95rem; }}
    .cel.une {{ grid-column:1; grid-template-columns:auto 1fr auto; }} .meme {{ text-align:left; }}
    .seul .entete, .seul li {{ grid-template-columns:1fr; }} .seul .cel {{ grid-template-columns:1fr auto; }}
  }}
  @media (max-width:480px) {{ .int {{ display:block; }} .cel {{ grid-template-columns:1fr auto; gap:0 .6rem; line-height:1.3; }} .cel .bs {{ grid-area:1/2/3/3; }} .seul .cel .bs {{ grid-row:1; }} .cel.une {{ grid-template-columns:1fr auto; }} }}
  @media (min-width:1001px) {{ .cel.une {{ display:grid; grid-template-columns:12rem 12rem; column-gap:1.5rem; }} .cel .meme {{ text-align:left; }} }}
  @media (max-width:480px) {{ .cel .bs {{ grid-area:1/2; }} .cel {{ align-items:center; }} .seul .cel {{ display:flex; }} .seul li:not(:has(a.b)) {{ grid-template-columns:1fr auto; }} }}
  .chantier h3 {{ margin:0 0 .25rem; }}
  .chantier p {{ margin:0; }}
  @media (max-width:420px) {{ .rubriques {{ width:100%; }} .rubriques a {{ flex:1 1 auto; text-align:center; padding-inline:.6rem; }} }}
  /* galerie : des rangées de même hauteur, sans couper les images */
  .galerie {{ --h:230px; display:flex; flex-wrap:wrap; gap:.6rem; }}
  .galerie::after {{ content:""; flex:20 1 0; }}
  .galerie a {{ position:relative; flex:var(--r) 1 calc(var(--r) * var(--h)); aspect-ratio:var(--r); max-width:calc(var(--r) * 1.45 * var(--h));
    border-radius:10px; overflow:hidden; border:1px solid var(--bord); background:var(--carte); }}
  .galerie img {{ display:block; width:100%; height:100%; object-fit:cover; transition:transform .25s; }}
  .galerie a:hover img {{ transform:scale(1.03); }}
  .galerie .video::after {{ content:"▶"; position:absolute; inset:0; margin:auto; width:3.2rem; height:3.2rem; display:grid; place-items:center;
    padding-left:.25rem; border-radius:50%; background:rgba(0,0,0,.65); color:#fff; font-size:1.4rem; }}
  .visionneuse {{ width:100vw; height:100dvh; max-width:none; max-height:none; margin:0; padding:0; border:0; background:rgba(10,13,20,.94); color:#fff; overflow:hidden; }}
  .visionneuse::backdrop {{ background:none; }}
  .vi {{ position:absolute; inset:3.6rem 4.5rem 2.6rem; display:grid; place-items:center; }}
  .vi > * {{ position:absolute; inset:0; margin:auto; width:auto; height:auto; max-width:100%; max-height:100%; border-radius:8px; }}
  .vi img {{ min-width:min(100%, 420px); object-fit:contain; }}
  .visionneuse button {{ position:absolute; z-index:1; width:3rem; height:3rem; border:0; border-radius:50%; background:rgba(255,255,255,.14); color:#fff;
    font:400 1.9rem/1 var(--c-police); cursor:pointer; }}
  .visionneuse button:hover {{ background:rgba(255,255,255,.28); }}
  .visionneuse button:focus-visible {{ outline:3px solid #fff; }}
  .visionneuse .vf {{ top:.5rem; right:.7rem; font-size:1.2rem; width:2.7rem; height:2.7rem; }}
  .vp {{ left:.7rem; top:calc(50% - 1.5rem); }} .vs {{ right:.7rem; top:calc(50% - 1.5rem); }}
  .vn {{ position:absolute; bottom:.7rem; left:0; right:0; margin:0; text-align:center; font-size:.9rem; color:rgba(255,255,255,.75); }}
  @media (max-width:560px) {{ .galerie {{ --h:150px; gap:.4rem; }} .vi {{ inset:3.6rem .5rem 4.4rem; }} .vp, .vs {{ top:auto; bottom:.6rem; }} .vn {{ bottom:1.4rem; }} }}
  /* Parcoursup : frise (horizontale sur ordinateur, verticale sur téléphone), puis les rubriques */
  .frise {{ padding:1.3rem 1.5rem 1.3rem; border-radius:12px; background:var(--carte); border:1px solid var(--bord); }}
  .frise h3 {{ font-size:1.25rem; margin:0 0 .9rem; }}
  .volet {{ display:grid; grid-template-rows:1fr; transition:grid-template-rows .3s cubic-bezier(.3,.8,.3,1), opacity .25s; }} .volet[hidden] {{ display:none; }} .volet.ferme {{ grid-template-rows:0fr; opacity:0; }}
  .volet > div {{ overflow:hidden; }} .volet > div::before {{ content:""; display:block; height:1px; margin:1.2rem 0 1.1rem; background:var(--c-trait); }}
  .volet p {{ margin:0; font-size:.98rem; }} .volet a {{ color:var(--accent); }} .volet ul {{ margin:0; padding-left:1.1rem; font-size:.95rem; line-height:1.45; }} .volet li {{ margin:0 0 .4rem; }}
  .frise .volet h4 {{ margin:0 0 .35rem; font-size:1rem; color:var(--accent); }} .frise .volet .quatre + h4 {{ margin-top:1.4rem; }} .volet .note {{ margin-top:1rem; }}
  .quatre {{ display:grid; grid-template-columns:repeat(4, 1fr); gap:1.2rem 1.6rem; margin-top:1.1rem; }} .volet .deux {{ columns:2; column-gap:2rem; }} .volet .deux li {{ break-inside:avoid; margin:0; padding-bottom:.4rem; }}
  @media (max-width:980px) {{ .quatre {{ grid-template-columns:1fr 1fr; }} }} @media (max-width:560px) {{ .quatre {{ grid-template-columns:1fr; }} .volet .deux {{ columns:1; }} }}
  @media (prefers-reduced-motion:reduce) {{ .volet {{ transition:none; }} }}
  .phases, .frise ol {{ display:grid; grid-template-columns:repeat(5, 1fr); gap:0 .5rem; }}
  .phases span {{ padding:.35rem .8rem; border-radius:8px; background:var(--c-encart); font-size:.92rem; font-weight:600; text-align:center; }}
  .frise ol {{ list-style:none; margin:0 0 1.2rem; padding:0; }}
  .frise li[data-date] {{ position:relative; padding:2.7rem .4rem 0; text-align:center; }}
  .frise li[data-date]::before {{ content:""; position:absolute; top:1.6rem; left:-.5rem; right:0; height:3px; background:var(--c-trait); }}
  .frise li[data-date]:first-child::before {{ left:50%; }} .frise li[data-date]:last-child::before {{ right:50%; }}
  .frise li[data-date]::after {{ content:""; position:absolute; top:calc(1.6rem - .5rem + 1.5px); left:calc(50% - .5rem); width:1rem; height:1rem; border-radius:50%; background:var(--accent); box-shadow:0 0 0 4px var(--carte); }}
  .frise .passee {{ opacity:.6; }} .frise .passee::after {{ background:var(--c-trait); }}
  .frise time {{ display:block; line-height:1.25; font-weight:600; color:var(--accent); }}
  .frise time small {{ display:block; font-weight:400; color:var(--doux); }} .frise time b {{ font-size:1.7rem; line-height:1.1; }}
  .frise h4 {{ margin:.5rem 0 .15rem; font-size:1rem; }} .frise li p {{ margin:0; font-size:.88rem; line-height:1.35; color:var(--doux); }}
  .frise sup, .jpo sup, .po sup {{ font-size:.6em; line-height:0; }}
  .rubs {{ display:grid; gap:.75rem; margin-top:.9rem; }}
  .contenu {{ padding:.1rem 1.1rem 1.1rem; }} .contenu > p {{ margin:0; }}
  .bloc {{ padding:1.1rem 1.25rem 1.2rem; border-radius:10px; background:var(--carte); }} .contenu > .bloc + .bloc, .parties + .bloc {{ margin-top:.75rem; }}
  .bloc.rub {{ padding:0; }} .bloc.rub > summary {{ padding:.9rem 1.25rem; }} .bloc.rub > summary h3 {{ font-size:1.05rem; }} .dedans {{ padding:.2rem 1.25rem 1.2rem; }}
  .contenu .voies.voies {{ list-style:none; margin:0; padding:0; }} .contenu .rappel + .voies.voies {{ margin-top:.8rem; }} .dedans > .ex, .bloc > .ex {{ margin:.7rem 0 0; font-size:.95rem; }} .bloc .source + h4 {{ margin-top:0; }} .voies > li {{ display:grid; grid-template-columns:13rem 1fr; gap:.4rem 1rem; margin:0; padding:.85rem 0; border-top:1px solid var(--c-trait); }}
  .voies > li:first-child {{ border-top:0; padding-top:0; }} .voies .puces {{ margin-top:.3rem; }} .voies p {{ margin:0; }} .voies .ex {{ margin-top:.3rem; font-size:.92rem; color:var(--doux); }}
  .contenu .bloc > ul {{ margin:0; padding-left:1.1rem; font-size:.95rem; }}
  .parties {{ display:grid; grid-template-columns:1fr 1fr; gap:.75rem; margin-top:.9rem; }}
  .contenu > .rappel {{ margin:.8rem .15rem 0; color:inherit; opacity:.85; }}
  .source {{ margin:0 0 1rem; padding:.7rem 1rem; border-left:3px solid var(--accent); border-radius:0 8px 8px 0; background:var(--c-accent-fond); font-size:.95rem; }}
  .bloc dl {{ font-size:.95rem; display:grid; grid-template-columns:13rem 1fr; gap:.7rem 1rem; margin:0; }} .bloc dt {{ font-weight:600; }} .bloc dd {{ margin:0; }}
  .bloc h4 {{ margin:0 0 .8rem; font-size:1.1rem; }}
  .note {{ margin:.9rem 0 0; font-size:.87rem; color:var(--doux); }}
  .cartes {{ display:grid; grid-template-columns:repeat(5, 1fr); gap:1.2rem .9rem; }}
  .cartes a {{ display:flex; flex-direction:column; line-height:1.35; color:var(--texte); text-decoration:none; }}
  .cartes .img {{ position:relative; margin-bottom:.5rem; border-radius:8px; overflow:hidden; border:1px solid var(--bord); }}
  .cartes img {{ display:block; width:100%; height:auto; aspect-ratio:16/9; object-fit:cover; }}
  .cartes .video .img::after {{ content:"▶"; position:absolute; inset:0; margin:auto; width:2.6rem; height:2.6rem; display:grid; place-items:center; padding-left:.2rem;
    border-radius:50%; background:rgba(0,0,0,.65); color:#fff; font-size:1.1rem; }}
  .cartes a:hover b, .cartes a:focus-visible b {{ color:var(--accent); }} .cartes small {{ color:var(--doux); font-size:.85rem; }}
  .ecoles {{ display:grid; grid-template-columns:repeat(auto-fill, minmax(270px, 1fr)); gap:.6rem; }}
  .ecoles a {{ padding:.7rem .9rem; border:1px solid var(--bord); border-radius:8px; text-decoration:none; transition:border-color .15s; }}
  .ecoles a:hover, .ecoles a:focus-visible {{ border-color:var(--accent); }} .ecoles b {{ display:block; }} .ecoles small {{ display:block; margin-top:.15rem; line-height:1.35; font-size:.87rem; color:var(--doux); }}
  .jpo, .lycees, .zones ul {{ list-style:none; margin:0; padding:0; }}
  .jpo > li {{ display:grid; grid-template-columns:8.5rem 1fr; gap:.4rem 1rem; margin:0; padding:.85rem 0; border-top:1px solid var(--c-trait); }}
  .jpo > li:first-child {{ border-top:0; padding-top:0; }}
  .jpo time {{ font-weight:600; color:var(--accent); line-height:1.3; }} .jpo time small {{ display:block; font-weight:400; color:var(--doux); }} .jpo time b {{ font-size:1.35rem; }}
  .jpo .passee {{ opacity:.55; }}
  .zones {{ display:grid; grid-template-columns:1fr 1fr; gap:.6rem 1.5rem; }} .zones h5 {{ margin:0 0 .2rem; font-size:.85rem; font-weight:600; color:var(--doux); }}
  .zones li {{ margin:.1rem 0; }} .zones small, .lycees small {{ color:var(--doux); font-size:.86em; }}
  .filtres {{ display:flex; flex-wrap:wrap; gap:.4rem; }} .filtres .b {{ padding:.35rem .75rem; }}
  .encart .filtres .b[aria-pressed=true] {{ background:var(--accent) !important; border-color:var(--accent) !important; color:var(--carte) !important; }}
  /* filtres des lycées : boutons encadrés, peu hauts, qui occupent la largeur sur téléphone */
  .encart .filtres.filtres.filtres.filtres .b.b {{ display:inline-flex; align-items:center; justify-content:center; height:30px; min-width:0; min-height:0; margin:0; padding:0 .8rem; border:1px solid var(--accent) !important; font-size:.9rem; line-height:28px; white-space:nowrap; cursor:pointer; }}
  /* un filtre relâché redevient vide, même si le doigt ou la souris est encore dessus */
  .encart .filtres.filtres.filtres.filtres .b.b[aria-pressed=false] {{ background:var(--carte); color:var(--accent); }}
  .encart .filtres.filtres.filtres.filtres .b.b:focus-visible {{ outline:2px solid var(--accent); outline-offset:2px; }}
  @media (hover:hover) {{ .encart .filtres.filtres.filtres.filtres .b.b[aria-pressed=false]:hover {{ background:var(--c-accent-fond); }} }}
  @media (max-width:699px) {{ .filtres.filieres {{ display:grid; grid-template-columns:repeat(5,auto); }} .filtres.niveaux {{ display:grid; grid-template-columns:1fr 1fr; }} .encart .filtres.filtres.filtres.filtres .b.b {{ padding:0 .3rem; }} }}
  .niveaux, .filieres {{ margin-top:.5rem; }} .filtres[hidden], .encart .filtres.filtres.filtres.filtres.filtres .b[hidden], .filtres.filtres[hidden] {{ display:none; }} .tete {{ align-items:center; margin-bottom:.6rem; }}
  .familles {{ display:flex; gap:.2rem; padding:.2rem; border-radius:10px; background:var(--c-encart); }}
  .familles button {{ padding:.28rem 1.1rem; border:0; border-radius:7px; background:none; font:inherit; font-weight:600; line-height:1.35; color:var(--c-texte, inherit); cursor:pointer; }}
  .familles button:hover {{ background:var(--c-accent-fond); }} .familles button[aria-pressed=true] {{ background:var(--accent); color:var(--carte); }}
  .familles.pages {{ width:max-content; margin:.2rem 1.1rem .8rem; background:var(--carte); }}
  .familles button:focus-visible {{ outline:2px solid var(--accent); outline-offset:2px; }}
  @media (max-width:560px) {{ .familles {{ width:100%; }} .familles.pages {{ width:auto; margin:.2rem .7rem .6rem; }} .familles.pages button {{ white-space:nowrap; }} .familles button {{ flex:1; padding:.28rem .2rem; font-size:.88rem; }} }}
  .niveaux i, .puces i {{ display:inline-block; width:.7rem; height:.7rem; margin-right:.4rem; border-radius:50%; background:var(--n); }}
  .niveaux [aria-pressed=true] i {{ box-shadow:0 0 0 2px var(--carte); }}
  [data-n="1"] {{ --n:light-dark(#7a1fc2, #c58cff); }} [data-n="2"] {{ --n:light-dark(#dc2626, #ff6b6b); }} [data-n="3"] {{ --n:light-dark(#f5b400, #ffd23f); }} [data-n="4"] {{ --n:light-dark(#16935a, #4cd694); }}
  .puces [hidden] {{ display:none; }} .puces b {{ margin-left:.15rem; font-size:.93em; font-weight:600; }}
  .cache {{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }}
  .note.compte {{ margin:.7rem 0 .3rem; }}
  .lycees li {{ display:grid; grid-template-columns:17rem 1fr 7.5rem; gap:.3rem 1rem; align-items:center; margin:0; padding:.5rem 0; border-top:1px solid var(--c-trait); }}
  .lycees li[hidden] {{ display:none; }}
  .lycees li > div:first-child small {{ display:block; line-height:1.25; }}
  .puces {{ display:flex; flex-wrap:wrap; gap:.3rem; }} .puces span {{ padding:.12rem .5rem; border-radius:6px; background:var(--c-accent-fond); font-size:.86rem; }} .puces small {{ font-size:.93em; color:inherit; opacity:.8; }}
  .po {{ font-size:.92rem; text-align:right; }}
  .film .vi {{ inset:3.6rem 1rem 1.5rem; }}
  @media (max-width:820px) {{
    .phases {{ display:none; }} .frise {{ padding-inline:1.1rem; }} .frise ol {{ display:block; margin-bottom:.6rem; }}
    .frise li[data-date] {{ display:grid; grid-template-columns:6.2rem 1fr; gap:.8rem; padding:0 0 1.3rem 1.8rem; text-align:left; }}
    .frise li[data-date]::before, .frise li[data-date]:first-child::before, .frise li[data-date]:last-child::before {{ top:.6rem; bottom:-.6rem; left:.45rem; right:auto; width:3px; height:auto; }}
    .frise li[data-date]:last-child::before {{ display:none; }} .frise li[data-date]::after {{ top:.55rem; left:0; }}
    .frise h4 {{ margin-top:0; }} .frise time b {{ font-size:1.4rem; }}
    .cartes {{ grid-template-columns:1fr 1fr; }} .contenu {{ padding-inline:.6rem; }} .bloc:not(.rub), .bloc.rub > summary, .dedans {{ padding-inline:.9rem; }}
    .parties, .bloc dl, .voies > li {{ grid-template-columns:1fr; }} .voies > li > div:first-child {{ display:flex; flex-wrap:wrap; gap:.2rem .6rem; align-items:center; }} .voies .puces {{ margin:0; }} .bloc dl {{ gap:.1rem; }} .bloc dd {{ margin-bottom:.7rem; }}
    .jpo > li {{ grid-template-columns:1fr; }} .jpo time small {{ display:inline; }}
    .lycees li {{ grid-template-columns:1fr auto; padding:.7rem 0; }} .puces {{ grid-area:2/1/3/3; }}
  }}
  /* onglets trop nombreux pour l'écran (téléphone) : une seule ligne qui défile, avec une flèche */
  .defile {{ position:relative; }}
  .nombreux {{ max-width:100%; overflow-x:auto; overscroll-behavior-x:contain; scrollbar-width:none; }}
  .nombreux::-webkit-scrollbar {{ display:none; }}
  .nombreux.apres {{ -webkit-mask:linear-gradient(to left, transparent 2.4rem, #000 4.6rem); mask:linear-gradient(to left, transparent 2.4rem, #000 4.6rem); }}
  .nombreux.avant {{ -webkit-mask:linear-gradient(to right, transparent 2.4rem, #000 4.6rem); mask:linear-gradient(to right, transparent 2.4rem, #000 4.6rem); }}
  .nombreux.avant.apres {{ -webkit-mask:linear-gradient(to right, transparent 2.4rem, #000 4.6rem calc(100% - 4.6rem), transparent calc(100% - 2.4rem));
    mask:linear-gradient(to right, transparent 2.4rem, #000 4.6rem calc(100% - 4.6rem), transparent calc(100% - 2.4rem)); }}
  .df {{ position:absolute; bottom:0; top:0; width:2.9rem; border:0; padding:0 0 .22rem; display:flex; align-items:center; justify-content:center; background:none; color:var(--c-encre); font:600 1.9rem/1 var(--c-police); cursor:pointer; }}
  .df[hidden] {{ display:none !important; }} .df.g {{ left:-.6rem; }} .df.d {{ right:-.6rem; }}
  .df:focus-visible {{ outline:3px solid var(--c-marge); outline-offset:-3px; border-radius:8px; }}
  @media (max-width:880px) {{ .nombreux.nombreux a {{ flex:none; padding-inline:1rem; }} .defile:has(.nombreux) {{ margin-right:-1.25rem; }} .df.d {{ right:0; }} }}
  @media (max-width:350px) {{ .rubriques a {{ padding-inline:.45rem; font-size:.94rem; }} }}
  .n {{ flex:none; width:1.6rem; font-size:1.25rem; line-height:1.3; font-weight:700;
       text-align:right; color:var(--accent); font-variant-numeric:tabular-nums; }}
  h3 {{ font-size:1.1rem; line-height:1.45; margin:0 0 .6rem; }}
  .bs {{ display:flex; flex-wrap:wrap; gap:.5rem; align-items:flex-start; }}
  .b {{ display:inline-block; padding:.4rem .8rem; border:1px solid var(--bord); border-radius:8px;
       font-size:.92rem; line-height:1.3; text-decoration:none; color:var(--cb, var(--accent)); background:var(--fb, none); cursor:pointer; }}
  /* boutons des chapitres : gris pour les PDF, vert pour les QCM, ambre pour les animations, violet pour les jeux */
  .chapitres .b, .cel a.b {{ --fb:light-dark(#f1f2f7, #232a46); --cb:var(--texte); border-color:transparent; font-weight:400; }}
  .chapitres .vide.vide {{ border-color:var(--c-trait); color:var(--doux); }}
  .b.b:has(> .coche) {{ --fb:light-dark(#e7f1ea, #1c3a2a); --cb:light-dark(#2c6243, #9fd9b5); }}
  .b.b:has(> .lire) {{ --fb:light-dark(#faf0dc, #3d3118); --cb:light-dark(#7a5310, #efcf8f); }}
  .b.b:has(> .manette) {{ --fb:light-dark(#ece9fd, #30295c); --cb:light-dark(#4f3bb0, #c9c0fb); }}
  .b > :is(.feuille, .crayon, .valide) {{ color:var(--accent); }} .b:is(:focus-visible, [aria-expanded=true]) > .ic {{ color:inherit; }}
  .b:focus-visible, details[open] > .b {{ background:var(--accent); color:var(--carte); }}
  @media (hover:hover) {{ .b:hover {{ background:var(--accent); color:var(--carte); }} .b:hover > .ic.ic {{ color:inherit; }}
    /* chapitres : au survol, un simple contour ; seul le bouton ouvert est plein */
    .chapitres .b:not([aria-expanded=true]):hover, .cel a.b.b.b:hover, .encarts .b:not([aria-expanded=true]):hover {{ background:var(--fb); color:var(--cb); border-color:currentColor; }} }}  /* au doigt, le survol resterait affiché */
  /* repères des pages interactives : coche des QCM, triangle des animations, manette des jeux */
  .ic {{ display:inline-block; width:.95em; height:.95em; margin-right:.38em; vertical-align:-.12em; background:currentColor; -webkit-mask:var(--i) center/contain no-repeat; mask:var(--i) center/contain no-repeat; }}
  .feuille {{ --i:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2016%2016%22%3E%3Cpath%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%221.5%22%20stroke-linejoin%3D%22round%22%20stroke-linecap%3D%22round%22%20d%3D%22M3%201.8h7l3%203v9.4H3zM5.6%207.6h4.8M5.6%2010.6h4.8%22/%3E%3C/svg%3E"); }}
  .crayon {{ --i:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2016%2016%22%3E%3Cpath%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%221.5%22%20stroke-linejoin%3D%22round%22%20stroke-linecap%3D%22round%22%20d%3D%22M2.2%2013.8l.8-3.4%207.9-7.9%202.6%202.6-7.9%207.9z%22/%3E%3C/svg%3E"); }}
  .valide {{ --i:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2016%2016%22%3E%3Cpath%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%221.8%22%20stroke-linejoin%3D%22round%22%20stroke-linecap%3D%22round%22%20d%3D%22M3%208.6l3.2%203.4L13%204.4%22/%3E%3C/svg%3E"); }}
  .coche {{ --i:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2016%2016%22%3E%3Cpath%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%221.6%22%20stroke-linejoin%3D%22round%22%20stroke-linecap%3D%22round%22%20d%3D%22M2.2%202.2h11.6v11.6H2.2zM5%208.2l2.2%202.2L11.2%206%22/%3E%3C/svg%3E"); }}
  .lire {{ --i:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2016%2016%22%3E%3Cpath%20d%3D%22M4.5%202.6l8.2%205.4-8.2%205.4z%22/%3E%3C/svg%3E"); }}
  .manette {{ --i:url("data:image/svg+xml,%3Csvg%20xmlns=%22http%3A//www.w3.org/2000/svg%22%20viewBox=%220%200%2016%2016%22%3E%3Cpath%20fill-rule=%22evenodd%22%20d=%22M4.7%203.2h6.6a3.9%203.9%200%200%201%203.8%203l.8%204.3a2%202%200%200%201-3.4%201.8L10.7%2010.6H5.3l-1.8%201.7A2%202%200%200%201%20.1%2010.5l.8-4.3a3.9%203.9%200%200%201%203.8-3zM4.3%205v1.3H3v1.4h1.3V9h1.4V7.7H7V6.3H5.7V5zM10%207a1%201%200%201%200%200%202a1%201%200%201%200%200-2zM12%205a1%201%200%201%200%200%202a1%201%200%201%200%200-2z%22/%3E%3C/svg%3E"); width:1.15em; height:1.15em; vertical-align:-.24em; }}
  .vide, .vide:hover {{ background:none; border:1px dashed var(--bord); color:var(--doux); cursor:default; }}
  summary {{ list-style:none; }}
  summary::-webkit-details-marker {{ display:none; }}
  details ul {{ margin:.5rem 0 .25rem; padding-left:1.1rem; font-size:.95rem; }}
  details li {{ margin:.3rem 0; }}
  details a {{ color:var(--accent); }}
  button.b {{ font-family:inherit; background:var(--fb, none); }}
  .b[aria-expanded=true] {{ background:var(--accent); color:var(--carte); }}
  .js .cor:not(.ouvert) {{ display:none; }}
  .cor {{ display:flex; flex-wrap:wrap; gap:.4rem; align-items:center; margin-top:.6rem; }}
  .cor span {{ color:var(--doux); font-size:.92rem; margin-right:.2rem; }}
  .cor p {{ flex-basis:100%; margin:.1rem 0 0; color:var(--doux); font-size:.85rem; }}
  .cor a {{ color:var(--accent); min-width:2.4rem; padding:.3rem .6rem; text-align:center; text-decoration:none; font-size:.92rem;
           border:1px solid var(--bord); border-radius:8px; font-variant-numeric:tabular-nums; }}
  /* corrigés : le pavé des numéros d'exercices des feuilles, avec la police du site */
  .cor:not(.liste) {{ gap:.4rem; }}
  .cor:not(.liste) a {{ box-sizing:border-box; min-width:1.8rem; height:1.8rem; padding:0 .3rem; border:1px solid light-dark(#a9b2d8, #55639c); border-radius:6px; background:light-dark(#f8f9fe, #1b2342); color:light-dark(#24357f, #c3cefa); font-size:.88rem; font-weight:600; line-height:calc(1.8rem - 2px); }}
  .cor:not(.liste) a:focus-visible {{ background:light-dark(#24357f, #c3cefa); color:light-dark(#fff, #1b2342); }}
  @media (hover:hover) {{ .cor:not(.liste) a:hover {{ background:light-dark(#24357f, #c3cefa); color:light-dark(#fff, #1b2342); }} }}
  /* téléphone : pas d'icône sur les PDF, pour que Cours, Exercices et Corrigés tiennent sur une ligne */
  @media (max-width:480px) {{
    ol.chapitres .bs {{ gap:.45rem; }}
    ol.chapitres .b {{ padding-inline:.6rem; }} .b > :is(.feuille, .crayon, .valide) {{ display:none; }}
  }}
  @media (max-width:370px) {{ ol.chapitres .b {{ padding-inline:.5rem; }} ol.chapitres .bs {{ gap:.35rem; }} }}
  /* listes des QCM et des animations : ni puce ni soulignement (sauf au survol) */
  .liste ul, .bs details ul {{ list-style:none; margin:.1rem 0 0; padding-left:.15rem; font-size:.95rem; }} .liste li, .bs details li {{ margin:0; }}
  .liste.liste a, .bs details li a {{ display:inline-block; min-width:0; padding:.22rem 0; border:0; font-size:inherit; text-align:left; text-decoration:none; }}
  .liste.liste a {{ display:inline-flex; }} .liste .ic {{ flex:none; margin-top:.24em; }} .cor.liste span {{ margin:0; color:inherit; font-size:inherit; }}
  .liste .coche {{ color:light-dark(#2c6243, #9fd9b5); }} .liste .lire {{ color:light-dark(#b27a1c, #efcf8f); }} .liste .manette {{ color:light-dark(#6a54d8, #c9c0fb); margin-top:.16em; }}
  @media (hover:hover) {{ .liste.liste a:hover, .bs details li a:hover {{ text-decoration:underline; text-underline-offset:3px; }} }} .liste.liste a:focus-visible {{ text-decoration:underline; }}
  footer {{ margin-top:3rem; text-align:center; color:var(--doux); font-size:.8rem; }} footer p {{ margin:.2rem 0; }} footer p:first-child {{ margin-bottom:.8rem; }} @font-face {{ font-family:"Source Serif Claude"; src:url(style/source-serif-claude.woff2) format("woff2"); font-weight:500; font-display:swap; }} .cl {{ color:light-dark(#b8552f, #e08a68); font:500 1.12em/1 "Source Serif Claude",Georgia,serif; }} .sig {{ display:inline-block; width:4.1em; height:2.35em; margin:0 .2em -.95em 0; background:currentColor; -webkit-mask:url(style/signature.svg?v=2) center/contain no-repeat; mask:url(style/signature.svg?v=2) center/contain no-repeat; }}
  /* Grand Oral */
  .travaux {{ margin:0 0 1rem; padding:.7rem 1.1rem; border-left:4px solid light-dark(#d98a00, #f0b84a); border-radius:0 8px 8px 0; background:light-dark(#fff6e0, #33290f); font-weight:600; }}
  .frise .temps {{ grid-template-columns:repeat(3, 1fr); gap:.75rem; margin-bottom:1rem; }}
  .temps li {{ padding:.9rem 1.1rem 1rem; border-radius:10px; background:var(--c-encart); }} .temps b {{ font-size:1.5rem; line-height:1.1; color:var(--accent); }}
  .temps h4 {{ margin:.35rem 0 .2rem; }}
  .bloc .bs {{ margin-top:1.1rem; }} .bloc .bs .b {{ border:1px solid var(--bord); }}
  .grille {{ width:100%; margin:0 0 1.2rem; border-collapse:collapse; font-size:.95rem; }} .grille th {{ text-align:left; font-weight:600; }}
  .grille th, .grille td {{ padding:.6rem .7rem; vertical-align:top; border-top:1px solid var(--c-trait); }} .grille thead th {{ border:0; font-size:.88rem; color:var(--doux); }}
  .grille tbody th {{ width:12rem; padding-left:0; }} .grille thead th:first-child {{ padding-left:0; }} .grille .plus {{ color:var(--c-juste); }} .grille .moins {{ color:var(--c-faux); }}
  .alerte {{ margin:.75rem 0; padding:1rem 1.25rem; border:2px solid var(--c-faux); border-radius:10px; background:var(--c-faux-fond); }}
  .alerte h4 {{ margin:0 0 .3rem; font-size:1.15rem; color:var(--c-faux); }} .alerte p {{ margin:.35rem 0 0; }}
  .rouge {{ color:var(--c-faux); }}
  .dedans p.alerte {{ margin:0 0 1rem; padding:.6rem 1rem; border-width:1px; font-size:.95rem; }}
  .contenu > .bloc.rub + .bloc.rub {{ margin-top:.5rem; }} .contenu > p + .bloc {{ margin-top:.9rem; }} .risque > summary h3 {{ color:var(--c-faux); }}
  .contenu > .bloc > h3 {{ margin:0 0 .6rem; font-size:1.15rem; }}
  .contenu .notions.notions {{ list-style:none; display:flex; flex-wrap:wrap; gap:.3rem; margin:.3rem 0 .35rem; padding:0; }} .contenu .notions.notions li {{ margin:0; padding:.08rem .55rem; border:0; border-radius:6px; background:var(--c-encart); font-size:.82rem; }}
  .contenu .idees.idees {{ list-style:none; margin:0; padding:0; }} .idees li {{ margin:0; padding:.8rem 0; border-top:1px solid var(--c-trait); }} .idees li:first-child {{ border:0; padding-top:.2rem; }}
  .idees h4 {{ margin:0 0 .15rem; font-size:1rem; line-height:1.4; }} .idees p {{ margin:0; font-size:.95rem; }} .idees .ex {{ margin-top:.2rem; font-size:.9rem; }}
  .avis {{ display:inline-block; margin-left:.35rem; padding:.05rem .5rem; border-radius:6px; background:var(--c-encart); font-size:.8rem; font-weight:500; white-space:nowrap; }}
  .avis.non {{ background:var(--c-faux-fond); color:var(--c-faux); }}
  .dedans dl + h4 {{ margin:1.2rem 0 .3rem; }} .contenu sup {{ font-size:.7em; line-height:0; }}
  @media (max-width:700px) {{
    .frise .temps {{ display:grid; grid-template-columns:1fr; gap:.5rem; }}
    .grille thead {{ display:none; }} .grille, .grille tbody, .grille tr, .grille th, .grille td {{ display:block; width:auto; }}
    .grille tr {{ padding:.7rem 0; border-top:1px solid var(--c-trait); }} .grille tr:first-child {{ border:0; }} .grille tbody th, .grille td {{ padding:.1rem 0; border:0; }}
    .grille .plus::before {{ content:"+ "; font-weight:700; }} .grille .moins::before {{ content:"− "; font-weight:700; }}
  }}
</style>
<script>document.documentElement.classList.add("js")</script>
</head>
<body>
<header class="bandeau{seul}"><picture><source media="(max-width:1020px) and (prefers-color-scheme:dark)" srcset="style/formule-petit-nuit.webp"><source media="(max-width:1020px)" srcset="style/formule-petit.webp"><source media="(prefers-color-scheme:dark)" srcset="style/formule-nuit.webp"><img class="motif" src="style/formule.webp" alt=""></picture><div>
  <h1>Mathématiques</h1>
  <nav class="onglets" aria-label="Niveau">{niveaux}</nav>
  {rubriques}
</div></header>
<main>
{sections}
  <footer><p><span class="sig" role="img" aria-label="f(x) = b"></span> · {annee} · développé avec <span class="cl">Claude</span></p><p>Cours, exercices et animations : toute réutilisation sans autorisation ou à des fins commerciales est interdite.</p><p>Mis à jour le {maj} · <a href="/mentions-legales/" style="color:inherit">Mentions légales</a></p></footer>
</main>
<script>
    /* réglure calée sur des pixels entiers : on compense la partie décimale de la hauteur du bandeau */
    (() => {{
      const b = document.querySelector(".bandeau"), caler = () => {{ const h = b.getBoundingClientRect().height; b.style.setProperty("--reste", (h - Math.floor(h)).toFixed(3) + "px"); }};
      caler(); if (window.ResizeObserver) new ResizeObserver(caler).observe(b);
    }})();
  /* Rubriques du niveau. L'adresse …/terminale/#bac-2027 ouvre directement la bonne rubrique ;
     sans rien après l'adresse, c'est toujours la première (Cours). */
  (function () {{
    var tous = function (q, r) {{ return [].slice.call((r || document).querySelectorAll(q)); }};
    var niveaux = document.querySelector(".onglets"), navs = tous(".rubriques"), actuel = null;
    var ids = tous(".rubriques a").map(function (a) {{ return a.hash.slice(1); }});
    [niveaux].concat(navs).forEach(function (n) {{
      var g = document.createElement("span"); g.className = "glisse"; n.insertBefore(g, n.firstChild);
    }});
    function marquer(nav, rang) {{
      tous("a", nav).forEach(function (a, i) {{
        if (i === rang) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      }});
    }}
    function placer() {{
      [niveaux].concat(navs).forEach(function (n) {{
        var a = n.querySelector("a[aria-current]"), g = n.querySelector(".glisse");
        if (a && a.offsetWidth) {{ g.style.width = a.offsetWidth + "px"; g.style.transform = "translateX(" + a.offsetLeft + "px)"; }}
      }});
    }}
    /* ligne d'onglets qui défile : flèches visibles seulement s'il reste des onglets de ce côté */
    function fleches() {{
      navs.forEach(function (n) {{
        var reste = n.hidden ? 0 : n.scrollWidth - n.clientWidth, g = reste > 4 && n.scrollLeft > 4, d = reste > 4 && n.scrollLeft < reste - 4;
        n.classList.toggle("avant", g); n.classList.toggle("apres", d);
        n.parentNode.querySelector(".df.g").hidden = !g; n.parentNode.querySelector(".df.d").hidden = !d;
      }});
    }}
    function centrer(doux) {{
      navs.forEach(function (n) {{
        var a = n.querySelector("a[aria-current]");
        if (n.hidden || !a) return;
        n.scrollTo({{ left:a.offsetLeft - (n.clientWidth - a.offsetWidth) / 2, behavior:doux ? "smooth" : "instant" }});
      }});
      fleches();
    }}
    navs.forEach(function (n) {{
      n.addEventListener("scroll", fleches, {{ passive:true }});
      [].forEach.call(n.parentNode.querySelectorAll(".df"), function (b) {{
        b.addEventListener("click", function () {{ n.scrollBy({{ left:(b.classList.contains("d") ? .7 : -.7) * n.clientWidth, behavior:"smooth" }}); }});
      }});
    }});
    function sansGlisser(f) {{
      var c = document.documentElement.classList;
      c.add("fixe"); f(); void document.body.offsetWidth; c.remove("fixe");
    }}
    function rejouer(e) {{ e.classList.remove("entre"); void e.offsetWidth; e.classList.add("entre"); }}
    function montrer(id) {{
      if (id === actuel) return;
      navs.forEach(function (n) {{
        var rang = tous("a", n).map(function (a) {{ return a.hash.slice(1); }}).indexOf(id), change = n.hidden;
        n.hidden = rang < 0;
        if (rang < 0) return;
        marquer(n, rang);
        if (change || !actuel) {{ var g = n.querySelector(".glisse"); g.style.transition = "none"; placer(); void g.offsetWidth; g.style.transition = ""; rejouer(n); }}
      }});
      ids.forEach(function (x) {{
        var s = document.getElementById(x);
        if (s) {{ s.hidden = x !== id; if (x === id) rejouer(s); }}
      }});
      placer(); centrer(!!actuel); actuel = id;
    }}
    function choix() {{
      var h = location.hash.slice(1);
      return ids.indexOf(h) >= 0 ? h : ids[0];
    }}
    tous(".rubriques a").forEach(function (a) {{
      a.addEventListener("click", function (e) {{
        e.preventDefault(); document.documentElement.classList.add("anime");
        history.replaceState(null, "", a.hash.slice(1) === ids[0] ? location.pathname : a.hash); montrer(a.hash.slice(1));
      }});
    }});
    niveaux.addEventListener("touchstart", function () {{}}, {{ passive:true }}); /* active l'effet de pression sur iPhone */
    window.addEventListener("hashchange", function () {{ if (ids.length) montrer(choix()); }});
    window.addEventListener("resize", function () {{ sansGlisser(placer); centrer(); }});
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () {{ sansGlisser(placer); centrer(); }});
    if (ids.length) sansGlisser(function () {{ montrer(choix()); }});
  }})();
  /* corrections, QCM et animations d'un chapitre : une seule liste ouverte à la fois, sous les boutons */
  document.querySelectorAll(".chapitres > li, .encarts > details").forEach(function (li) {{
    var bs = [].slice.call(li.querySelectorAll(".bs > button[aria-controls]")), rangee = li.querySelector(".bs");
    /* la liste s'ouvre sous son bouton ; tout à gauche si les boutons sont sur plusieurs lignes ou si elle est trop large */
    function aligner() {{
      bs.forEach(function (b) {{
        var p = document.getElementById(b.getAttribute("aria-controls")), ul = p.querySelector("ul");
        if (!ul || !p.classList.contains("ouvert")) return;
        p.style.marginLeft = "";
        var x = b.offsetLeft - rangee.offsetLeft + 11, uneLigne = rangee.lastElementChild.offsetTop === rangee.firstElementChild.offsetTop;
        if (uneLigne && x + ul.offsetWidth <= rangee.clientWidth) p.style.marginLeft = x + parseFloat(getComputedStyle(rangee).marginLeft) + "px";
      }});
    }}
    window.addEventListener("resize", aligner);
    bs.forEach(function (b) {{
      b.addEventListener("click", function () {{
        var ouvre = b.getAttribute("aria-expanded") !== "true";
        bs.forEach(function (x) {{
          var oui = x === b && ouvre;
          x.setAttribute("aria-expanded", oui);
          document.getElementById(x.getAttribute("aria-controls")).classList.toggle("ouvert", oui);
        }});
        aligner();
      }});
    }});
  }});
</script>
<script>
  /* galerie : une image s'ouvre en grand ; flèches, clavier ou glissement pour passer à la suivante */
  document.querySelectorAll(".galerie").forEach(function (g) {{
    var liens = [].slice.call(g.querySelectorAll("a")), v = g.nextElementSibling, vue = v.querySelector(".vi"), k = 0, x0 = null;
    if (!v.showModal) return; /* ancien navigateur : le lien ouvre simplement l'image */
    function montre(i) {{
      k = (i + liens.length) % liens.length;
      var a = liens[k], img = a.querySelector("img"), film = a.classList.contains("video"), e = document.createElement(film ? "video" : "img");
      if (film) {{ e.controls = true; e.playsInline = true; e.poster = img.src; e.autoplay = true; }} else e.alt = img.alt;
      e.src = a.href; vue.replaceChildren(e);
      v.querySelector(".vn").textContent = (k + 1) + " / " + liens.length;
      if (!film) new Image().src = liens[(k + 1) % liens.length].querySelector("img").src;
    }}
    liens.forEach(function (a, i) {{ a.addEventListener("click", function (ev) {{
      if (ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
      ev.preventDefault(); montre(i); v.showModal(); document.documentElement.style.overflow = "hidden"; }}); }});
    v.querySelector(".vp").onclick = function () {{ montre(k - 1); }};
    v.querySelector(".vs").onclick = function () {{ montre(k + 1); }};
    v.querySelector(".vf").onclick = function () {{ v.close(); }};
    v.addEventListener("click", function (ev) {{ if (ev.target === v || ev.target === vue) v.close(); }});
    v.addEventListener("close", function () {{ vue.replaceChildren(); document.documentElement.style.overflow = ""; liens[k].focus(); }});
    v.addEventListener("keydown", function (ev) {{ if (ev.key === "ArrowRight") montre(k + 1); if (ev.key === "ArrowLeft") montre(k - 1); }});
    v.addEventListener("touchstart", function (ev) {{ x0 = ev.touches.length === 1 && ev.target.tagName !== "VIDEO" ? ev.touches[0].clientX : null; }}, {{ passive:true }});
    v.addEventListener("touchend", function (ev) {{ if (x0 === null) return; var d = ev.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) montre(k + (d < 0 ? 1 : -1)); x0 = null; }});
  }});
</script>
<script>
  /* Parcoursup : dates passées, filtre des lycées, vidéos en grand */
  (function () {{
    var tous = function (q) {{ return [].slice.call(document.querySelectorAll(q)); }};
    var d = new Date(), auj = d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
    tous("[data-date]").forEach(function (l) {{ if (l.dataset.date < auj) l.classList.add("passee"); }});
    var choix = tous(".filieres [data-f]"), familles = tous(".familles [data-g]"), niveaux = tous(".niveaux [data-n]"), lignes = tous(".lycees li"), compte = document.querySelector(".compte");
    var volets = tous(".frise [aria-controls]");
    volets.forEach(function (b) {{ b.addEventListener("click", function () {{
      var ouvre = b.getAttribute("aria-expanded") !== "true";
      volets.forEach(function (x) {{
        var v = document.getElementById(x.getAttribute("aria-controls")), oui = x === b && ouvre;
        x.setAttribute("aria-expanded", oui);
        if (oui) {{ v.classList.add("ferme"); v.hidden = false; v.offsetHeight; v.classList.remove("ferme"); }}
        else if (!v.hidden) v.hidden = true;
      }});
    }}); }});
    if (!compte) return;
    function actif(l) {{ return l.filter(function (b) {{ return b.getAttribute("aria-pressed") === "true"; }})[0]; }}
    function filtrer() {{
      var g = actif(familles).dataset.g, groupe = choix.filter(function (b) {{ b.hidden = b.dataset.g !== g; if (b.hidden) b.setAttribute("aria-pressed", false); return !b.hidden; }});
      if (groupe[0]) groupe[0].parentNode.hidden = groupe.length < 2;
      var noms = groupe.map(function (b) {{ return b.dataset.f; }}), f = actif(groupe), n = 0, dispo = {{}};
      function puce(s) {{ return f ? s.dataset.f === f.dataset.f : noms.indexOf(s.dataset.f) >= 0; }}
      // seuls les niveaux qui existent pour la filière choisie sont proposés
      lignes.forEach(function (l) {{ [].forEach.call(l.querySelectorAll("[data-n]"), function (s) {{ if (puce(s)) dispo[s.dataset.n] = 1; }}); }});
      niveaux.forEach(function (b) {{ b.hidden = !dispo[b.dataset.n]; if (b.hidden) b.setAttribute("aria-pressed", false); }});
      var k = actif(niveaux);
      lignes.forEach(function (l) {{
        var ok = false;
        [].forEach.call(l.querySelectorAll(".puces span"), function (s) {{
          var bon = puce(s) && (!k || s.dataset.n === k.dataset.n);
          if (bon) ok = true;
          s.hidden = !bon;
        }});
        l.hidden = !ok; if (ok) n++;
      }});
      compte.textContent = n + (n > 1 ? " lycées" : " lycée");
    }}
    [choix, niveaux].forEach(function (groupe) {{ groupe.forEach(function (b) {{ b.addEventListener("click", function () {{
      var oui = b.getAttribute("aria-pressed") !== "true";
      groupe.forEach(function (x) {{ x.setAttribute("aria-pressed", x === b && oui); }}); filtrer();
    }}); }}); }});
    tous(".familles.pages button").forEach(function (b) {{ b.addEventListener("click", function () {{
      [].forEach.call(b.parentNode.children, function (x) {{ x.setAttribute("aria-pressed", x === b); document.getElementById(x.getAttribute("aria-controls")).hidden = x !== b; }});
    }}); }});
    familles.forEach(function (b) {{ b.addEventListener("click", function () {{ familles.forEach(function (x) {{ x.setAttribute("aria-pressed", x === b); }}); filtrer(); }}); }});
    filtrer();
    var film = document.querySelector(".film"), vue = film.querySelector(".vi");
    if (!film.showModal) return;
    tous(".cartes .video").forEach(function (a) {{ a.addEventListener("click", function (ev) {{
      if (ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
      ev.preventDefault();
      var v = document.createElement("video"); v.controls = true; v.playsInline = true; v.autoplay = true; v.poster = a.querySelector("img").src; v.src = a.href;
      vue.replaceChildren(v); film.showModal(); document.documentElement.style.overflow = "hidden";
    }}); }});
    film.querySelector(".vf").onclick = function () {{ film.close(); }};
    film.addEventListener("click", function (ev) {{ if (ev.target === film || ev.target === vue) film.close(); }});
    film.addEventListener("close", function () {{ vue.replaceChildren(); document.documentElement.style.overflow = ""; }});
  }})();
</script>
</body>
</html>
"""

if __name__ == "__main__":
    main()
