#!/usr/bin/env python3
"""Génère _site/index.html : la liste de toutes les pages GitHub Pages du compte.

Lancé automatiquement par GitHub Actions (.github/workflows/index.yml).

Classement par niveau : ajouter un « topic » au dépôt de l'animation
(page du dépôt > roue dentée à côté de « About » > Topics) :
    terminale, premiere, seconde, 3e
Un dépôt sans topic de niveau va dans « Autres ».
Topic « masquer » : le dépôt n'apparaît pas dans l'index.
"""

import html
import json
import os
import re
import sys
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

OWNER = os.environ.get("GITHUB_REPOSITORY_OWNER", "fxbambini")
TOKEN = os.environ.get("GITHUB_TOKEN", "")
SITE = f"https://{OWNER.lower()}.github.io"
INDEX_REPO = f"{OWNER.lower()}.github.io"

TITRE_PAGE = "Animations de mathématiques"

# topic GitHub -> titre de section (dans l'ordre d'affichage)
NIVEAUX = {
    "terminale": "Terminale",
    "premiere": "Première",
    "seconde": "Seconde",
    "3e": "Troisième",
    "troisieme": "Troisième",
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
            "titre": titre_de_la_page(nom) or d.get("description") or joli_nom(nom),
            "description": d.get("description") or "",
            "url": f"{SITE}/{nom}/",
            "date": d["pushed_at"],
        })

    blocs = []
    for niveau, items in sections.items():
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

    total = sum(len(v) for v in sections.values())
    page = MODELE.format(
        titre=html.escape(TITRE_PAGE),
        sections="\n".join(blocs) or "  <p>Aucune page pour l'instant.</p>",
        total=total,
        maj=date_fr(datetime.now(timezone.utc).isoformat()),
    )
    sortie = Path("_site")
    sortie.mkdir(exist_ok=True)
    (sortie / "index.html").write_text(page, encoding="utf-8")
    print(f"index.html : {total} page(s)", file=sys.stderr)


MODELE = """<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{titre}</title>
<style>
  :root {{ --fond:#f6f7f9; --carte:#fff; --texte:#1d2330; --doux:#5f6b7a;
          --accent:#2457c5; --bord:#e1e5eb; }}
  @media (prefers-color-scheme: dark) {{
    :root {{ --fond:#14171c; --carte:#1d2128; --texte:#e8ebf0; --doux:#9aa4b2;
            --accent:#7ea6ff; --bord:#2c323c; }}
  }}
  * {{ box-sizing:border-box; }}
  body {{ margin:0; background:var(--fond); color:var(--texte);
         font:17px/1.45 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }}
  main {{ max-width:980px; margin:0 auto; padding:2.5rem 1.25rem 4rem; }}
  h1 {{ font-size:2rem; margin:0 0 1.25rem; }}
  #recherche {{ width:100%; font:inherit; padding:.7rem 1rem; border:1px solid var(--bord);
               border-radius:10px; background:var(--carte); color:var(--texte); }}
  #recherche:focus {{ outline:2px solid var(--accent); outline-offset:1px; }}
  h2 {{ font-size:1.25rem; margin:2.25rem 0 .75rem; padding-bottom:.35rem;
       border-bottom:2px solid var(--accent); }}
  ul {{ list-style:none; margin:0; padding:0; display:grid; gap:.75rem;
       grid-template-columns:repeat(auto-fill, minmax(260px, 1fr)); }}
  li a {{ display:flex; flex-direction:column; gap:.2rem; height:100%; padding:1rem 1.1rem;
         background:var(--carte); border:1px solid var(--bord); border-radius:12px;
         color:inherit; text-decoration:none; transition:border-color .15s, transform .15s; }}
  li a:hover, li a:focus-visible {{ border-color:var(--accent); transform:translateY(-2px); }}
  .t {{ font-weight:600; color:var(--accent); }}
  .d {{ color:var(--texte); font-size:.95rem; }}
  .m {{ color:var(--doux); font-size:.8rem; margin-top:auto; padding-top:.35rem; }}
  footer {{ margin-top:3rem; color:var(--doux); font-size:.8rem; }}
  .vide {{ display:none; color:var(--doux); margin-top:1.5rem; }}
</style>
</head>
<body>
<main>
  <h1>{titre}</h1>
  <input id="recherche" type="search" placeholder="Rechercher une animation…" aria-label="Rechercher">
{sections}
  <p class="vide" id="vide">Aucun résultat.</p>
  <footer>{total} page(s) · index mis à jour le {maj}</footer>
</main>
<script>
  const sans = s => s.normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").toLowerCase();
  document.getElementById("recherche").addEventListener("input", e => {{
    const q = sans(e.target.value.trim());
    let n = 0;
    document.querySelectorAll("section").forEach(sec => {{
      let vus = 0;
      sec.querySelectorAll("li").forEach(li => {{
        const ok = sans(li.textContent).includes(q);
        li.hidden = !ok; if (ok) vus++;
      }});
      sec.hidden = vus === 0; n += vus;
    }});
    document.getElementById("vide").style.display = n ? "none" : "block";
  }});
</script>
</body>
</html>
"""

if __name__ == "__main__":
    main()
