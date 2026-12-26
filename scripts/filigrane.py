"""Marquage des cours, des feuilles d'exercices, de leurs corrigés, des évaluations (sujets et corrigés) et des fiches de révision : f(x) = b en filigrane très léger et une ligne en bas de page.

Lancé après generer_index.py, sur la copie publiée (_site) : les PDF déposés dans le dépôt ne sont jamais modifiés.
Pour tout enlever : mettre ACTIF = False ci-dessous. Au dépôt suivant, le site republie les PDF d'origine.
"""
import sys
from pathlib import Path

ACTIF = True
FICHIERS = ("cours.pdf", "exercices.pdf", "corrections/*.pdf", "fiches/*.pdf",
            "evaluations/*.pdf", "evaluations/*/*.pdf")   # seuls ces fichiers sont marqués, dans tous les chapitres, les évaluations et les fiches de révision
LIGNE = "mathsfxb.fr – réutilisation interdite sans autorisation"
INTENSITE = 0.04                            # 0 : invisible ; 0.13 : bien visible
ENCRE = (0x24, 0x35, 0x7F)

# f(x) = b en écriture cursive (police Playwrite France Traditionnelle, licence OFL) : lettres, puis parenthèses
LETTRES = "M37 17Q18 17 9 6Q0 -6 0 -20Q0 -35 9 -46Q18 -58 37 -58Q60 -58 83 -66Q106 -74 128 -89Q150 -104 171 -126Q192 -147 212 -174Q232 -200 250 -231Q274 -273 296 -334Q318 -396 336 -473Q354 -550 369 -639Q384 -728 394 -826Q404 -923 410 -1026Q415 -1129 415 -1232Q415 -1252 428 -1262Q441 -1271 458 -1271Q475 -1271 488 -1262Q501 -1252 501 -1232Q501 -1129 495 -1025Q489 -921 476 -822Q464 -722 446 -630Q429 -537 407 -456Q385 -376 360 -310Q334 -245 305 -198Q282 -161 257 -128Q232 -95 206 -68Q179 -42 151 -23Q123 -4 94 6Q66 17 37 17ZM364 927Q327 927 300 914Q272 900 254 874Q235 848 226 809Q217 770 217 718V-1229Q217 -1324 254 -1376Q292 -1427 364 -1427Q409 -1427 440 -1404Q470 -1382 486 -1339Q501 -1296 501 -1232Q501 -1213 488 -1204Q475 -1195 458 -1195Q441 -1195 428 -1204Q415 -1213 415 -1232Q415 -1271 409 -1296Q403 -1321 392 -1334Q381 -1347 364 -1347Q345 -1347 331 -1334Q317 -1321 310 -1295Q303 -1269 303 -1229V-223Q337 -171 365 -97Q393 -23 417 64Q441 152 460 244Q478 337 490 426Q503 514 510 590Q516 666 516 721Q516 789 498 835Q481 881 447 904Q413 927 364 927ZM364 847Q382 847 394 839Q407 831 414 816Q422 800 426 776Q430 752 430 721Q430 674 426 612Q421 550 413 479Q405 408 393 334Q381 261 367 190Q353 118 337 56Q321 -7 303 -55V718Q303 784 318 816Q333 847 364 847ZM464 -173Q440 -164 408 -156Q377 -149 342 -147Q306 -145 269 -151Q260 -153 256 -164Q252 -175 252 -190Q253 -204 258 -214Q262 -224 269 -223Q295 -218 322 -218Q349 -217 380 -222Q411 -228 449 -240Q461 -244 470 -236Q480 -229 484 -216Q488 -203 484 -191Q479 -179 464 -173ZM1074 17Q1037 17 996 -5Q955 -27 931 -78Q924 -94 928 -105Q931 -116 947 -124Q963 -132 974 -128Q984 -125 989 -115Q999 -100 1010 -87Q1021 -74 1037 -66Q1052 -58 1074 -58Q1096 -58 1114 -72Q1132 -86 1146 -113Q1160 -140 1171 -180Q1182 -221 1189 -274Q1185 -307 1180 -334Q1174 -360 1166 -381Q1157 -402 1146 -416Q1135 -430 1122 -437Q1108 -444 1091 -444Q1064 -444 1046 -426Q1028 -407 1019 -382Q1009 -357 1006 -335Q1004 -322 997 -316Q990 -309 968 -309Q946 -309 941 -320Q935 -331 936 -340Q941 -383 960 -424Q979 -465 1013 -492Q1047 -519 1096 -519Q1135 -519 1165 -504Q1194 -490 1215 -464Q1235 -439 1247 -405Q1261 -442 1282 -467Q1302 -492 1328 -506Q1354 -519 1383 -519Q1416 -519 1441 -506Q1466 -493 1483 -472Q1500 -450 1510 -424Q1520 -399 1523 -374Q1524 -364 1520 -354Q1515 -344 1494 -339Q1482 -336 1470 -340Q1458 -343 1454 -363Q1451 -378 1444 -397Q1436 -416 1422 -430Q1407 -444 1383 -444Q1366 -444 1351 -434Q1335 -425 1322 -405Q1308 -385 1296 -352Q1284 -319 1274 -271Q1277 -229 1284 -195Q1290 -161 1300 -135Q1309 -109 1322 -92Q1335 -74 1352 -65Q1368 -56 1387 -56Q1408 -56 1423 -64Q1437 -73 1448 -86Q1458 -100 1466 -115Q1471 -125 1482 -128Q1493 -131 1509 -123Q1526 -114 1530 -104Q1534 -94 1526 -78Q1510 -44 1486 -23Q1461 -2 1434 8Q1407 17 1382 17Q1338 17 1305 0Q1272 -16 1251 -46Q1230 -75 1218 -114Q1206 -75 1185 -46Q1163 -16 1135 0Q1107 17 1074 17ZM2144 -523Q2133 -523 2126 -533Q2119 -543 2119 -563Q2119 -603 2144 -603H2681Q2692 -603 2699 -593Q2706 -583 2706 -563Q2706 -523 2681 -523ZM2144 -273Q2133 -273 2126 -283Q2119 -293 2119 -313Q2119 -353 2144 -353H2681Q2692 -353 2699 -343Q2706 -333 2706 -313Q2706 -273 2681 -273ZM2993 17Q2974 17 2965 6Q2956 -6 2956 -20Q2956 -35 2965 -46Q2974 -58 2993 -58Q3026 -58 3058 -78Q3089 -97 3119 -134Q3149 -171 3177 -224Q3205 -276 3230 -342Q3255 -408 3277 -486Q3299 -563 3316 -650Q3333 -737 3346 -832Q3358 -927 3364 -1028Q3371 -1129 3371 -1232Q3371 -1251 3384 -1260Q3397 -1269 3414 -1269Q3431 -1269 3444 -1260Q3457 -1251 3457 -1232Q3457 -1122 3450 -1016Q3442 -910 3427 -809Q3412 -708 3391 -615Q3370 -522 3344 -440Q3318 -357 3286 -286Q3255 -216 3221 -160Q3187 -104 3150 -64Q3112 -25 3072 -4Q3033 17 2993 17ZM3358 19Q3319 19 3286 6Q3252 -8 3226 -34Q3201 -61 3187 -101Q3173 -141 3173 -193V-1229Q3173 -1326 3211 -1376Q3249 -1427 3321 -1427Q3366 -1427 3396 -1404Q3427 -1382 3442 -1339Q3457 -1296 3457 -1232Q3457 -1213 3444 -1204Q3431 -1195 3414 -1195Q3397 -1195 3384 -1204Q3371 -1213 3371 -1232Q3371 -1272 3365 -1297Q3359 -1322 3347 -1334Q3335 -1347 3317 -1347Q3297 -1347 3284 -1334Q3271 -1322 3265 -1296Q3259 -1270 3259 -1229V-211Q3259 -169 3266 -140Q3273 -111 3286 -94Q3300 -77 3320 -69Q3341 -61 3368 -61Q3390 -61 3410 -69Q3431 -77 3449 -92Q3467 -108 3480 -132Q3494 -157 3502 -190Q3509 -222 3509 -264Q3509 -285 3506 -306Q3504 -328 3500 -350Q3496 -371 3490 -390Q3460 -406 3443 -422Q3426 -439 3426 -466Q3426 -483 3438 -501Q3449 -519 3479 -519Q3509 -519 3530 -494Q3551 -470 3564 -430Q3578 -390 3584 -344Q3591 -298 3591 -255Q3591 -213 3582 -172Q3573 -132 3554 -98Q3536 -63 3508 -37Q3480 -11 3442 4Q3405 19 3358 19ZM3635 -383Q3601 -383 3571 -392Q3541 -400 3504 -419Q3493 -425 3492 -436Q3491 -446 3496 -456Q3502 -466 3510 -472Q3519 -478 3525 -475Q3547 -463 3575 -456Q3603 -450 3634 -450Q3666 -450 3698 -457Q3729 -464 3754 -476Q3780 -488 3793 -501Q3804 -514 3816 -508Q3829 -503 3834 -490Q3840 -477 3830 -465Q3799 -427 3748 -405Q3697 -383 3635 -383Z"
PARENTHESES = "M769 -811Q516 -251 769 309M1689 -811Q1943 -251 1689 309"


def motif(pymupdf, l, h):
    """Une page l × h qui ne contient que les formules, en quinconce."""
    c = "#" + "".join(f"{round(255 - (255 - v) * INTENSITE):02x}" for v in ENCRE)
    rangs, dessin = max(1, round(h / 150)), ""
    for j in range(rangs):
        n = max(1, round(l / 215)) - j % 2
        for i in range(n):
            x, y = l / 2 + (i - (n - 1) / 2) * 215, h / 2 + (j - (rangs - 1) / 2) * 150
            dessin += (f'<g transform="translate({x:.1f} {y:.1f}) rotate(-14) scale(0.024) translate(-1920 250)">'
                       f'<path d="{LETTRES}" fill="{c}"/>'
                       f'<path d="{PARENTHESES}" fill="none" stroke="{c}" stroke-width="86" stroke-linecap="round"/></g>')
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {l} {h}" width="{l}" height="{h}">{dessin}</svg>'
    return pymupdf.open("pdf", pymupdf.open("svg", svg.encode()).convert_to_pdf())


def libre(page, zone):
    """Vrai si la zone est blanche sur la page d'origine."""
    return min(page.get_pixmap(clip=zone, dpi=72, colorspace="gray").samples) > 250


def marquer(pymupdf, chemin, motifs):
    doc, police = pymupdf.open(chemin), pymupdf.Font("helv")
    large = police.text_length(LIGNE, 7.5)
    for page in doc:
        if page.rotation:                                          # page en paysage
            page.remove_rotation()
        page.wrap_contents()
        l, h = page.rect.width, page.rect.height
        for x in (l - 28.35 - large, 28.35, (l - large) / 2):      # à droite, sinon à gauche, sinon au milieu, sinon rien
            if libre(page, pymupdf.Rect(x - 6, h - 27, x + large + 6, h - 11)):
                texte = pymupdf.TextWriter(page.rect, color=(.45, .48, .58))
                texte.append((x, h - 17), LIGNE, font=police, fontsize=7.5)
                texte.write_text(page)
                break
        cle = (round(l, 1), round(h, 1))
        if cle not in motifs:
            motifs[cle] = motif(pymupdf, *cle)
        page.show_pdf_page(page.rect, motifs[cle], 0, overlay=False)
    neuf = chemin.with_suffix(".neuf")
    doc.save(neuf, garbage=3, deflate=True)
    doc.close()
    neuf.replace(chemin)


def main(site):
    if not ACTIF:
        return print("filigrane : désactivé")
    import pymupdf
    motifs, n = {}, 0
    for chemin in sorted({p for nom in FICHIERS for p in Path(site).rglob(nom)}):
        try:
            marquer(pymupdf, chemin, motifs)
            n += 1
        except Exception as e:                                     # le PDF d'origine reste publié
            print(f"filigrane : {chemin} non marqué ({e})")
    print(f"filigrane : {n} PDF marqués")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "_site")
