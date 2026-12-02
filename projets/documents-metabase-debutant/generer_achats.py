#!/usr/bin/env python3
"""1 000 achats synthétiques dont les agrégats sont ceux des graphiques de l'original (075, storyboard.document),
avec des libellés français. Déterministe (graine fixe). Usage : python3 generer_achats.py sortie.csv

Contraintes respectées (moyennes affichées à 2 décimales près) :
  - effectifs par tranche d'âge (161, 324, 259, 161, 71, 24) et par catégorie (347, 207, 135, 106, 104, 60, 41) ;
  - montant moyen par saison (96,34 / 84,72 / 66,14 / 116,10) ;
  - montant moyen par moyen de paiement (Espèces 69,16 ; Carte de crédit 100,25 ; PayPal 95,37 lus dans les infobulles ;
    les trois autres ≈ 64,1 / 74,4 / 90,5, libres pour équilibrer le total) ;
  - montant moyen par catégorie × abonné (piles et segments lus ; la 1re pile, Accessoires, est libre de répartition) ;
  - total par État proche des classes de la carte de l'original.
"""
import csv, random, sys
import numpy as np

R = random.Random(75)
N = 1000
AGES = [("18-25", 161, 18, 25), ("26-35", 324, 26, 35), ("36-45", 259, 36, 45), ("46-55", 161, 46, 55),
        ("56-65", 71, 56, 65), ("65+", 24, 66, 74)]
CATS = {"Vêtements": 347, "Chaussures": 207, "Accessoires": 135, "Vêtements d'extérieur": 106,
        "Vêtements de sport": 104, "Maison": 60, "Bijoux": 41}
# (non abonné, abonné) : moyennes lues dans l'original (total de la pile, segment orange « No ») — ordre alphabétique EN
# Accessories 90,92 ; Clothing 153,26 ; Footwear 204,47 ; Home Goods 140,78 ; Jewelry 373,53 ; Outerwear 302,54 ; Sportswear 179,96
PILES = {"Accessoires": (None, 90.92), "Vêtements": (69.84, 153.26), "Chaussures": (92.82, 204.47),
         "Maison": (68.60, 140.78), "Bijoux": (174.74, 373.53), "Vêtements d'extérieur": (139.72, 302.54),
         "Vêtements de sport": (85.52, 179.96)}
PART_ABONNES = 0.5
SAISONS = {"Automne": (255, 96.34), "Printemps": (250, 84.72), "Été": (245, 66.14), "Hiver": (250, 116.10)}
PAIEMENTS = {"Virement bancaire": (50, 64.10, True), "Espèces": (70, 69.16, False), "Carte de crédit": (380, 100.25, False),
             "Carte de débit": (80, 74.40, True), "PayPal": (240, 95.37, False), "Venmo": (180, 90.50, True)}
# classes de la carte : 15,3 k+ (CA, NY), 11,4 k (TX), 8,2-9,1 k (IL, FL), 6,4-7,5 k (WA, GA, MA), 5,0-5,2 k (OR, CO)
ETATS = {"CA": 15.6, "NY": 15.4, "TX": 11.4, "FL": 9.0, "IL": 8.3, "MA": 7.4, "GA": 6.9, "WA": 6.5, "OR": 5.2, "CO": 5.0}


def melange(effectifs):
    l = [k for k, n in effectifs for _ in range(n)]
    R.shuffle(l); return l


tranches = melange([(a[0], a[1]) for a in AGES])
cats = melange(list(CATS.items()))
saisons = melange([(k, v[0]) for k, v in SAISONS.items()])
paiements = melange([(k, v[0]) for k, v in PAIEMENTS.items()])
poids_etat = np.array(list(ETATS.values())); n_etat = np.round(poids_etat / poids_etat.sum() * N).astype(int)
n_etat[0] += N - n_etat.sum()
etats = melange(list(zip(ETATS, n_etat)))
abonne = ["Oui" if R.random() < PART_ABONNES else "Non" for _ in range(N)]

# total visé, fixé par les saisons (toutes affichées)
T = sum(n * m for n, m in SAISONS.values())
# moyennes par (catégorie, abonné) ; Accessoires : répartition libre pour retomber sur T
cible_cs = {}
for c, (no, tot) in PILES.items():
    if no is not None:
        cible_cs[(c, "Non")] = no; cible_cs[(c, "Oui")] = tot - no
cnt = {}
for c, a in zip(cats, abonne): cnt[(c, a)] = cnt.get((c, a), 0) + 1
reste = T - sum(cnt[k] * m for k, m in cible_cs.items())
n_no, n_yes, tot = cnt[("Accessoires", "Non")], cnt[("Accessoires", "Oui")], PILES["Accessoires"][1]
m_no = (reste - n_yes * tot) / (n_no - n_yes)
cible_cs[("Accessoires", "Non")] = m_no; cible_cs[("Accessoires", "Oui")] = tot - m_no
assert 15 < m_no < tot - 15, m_no
# paiements : décalage commun des trois moyennes libres
fixe = sum(n * m for n, m, libre in PAIEMENTS.values() if not libre)
libres = [(k, n, m) for k, (n, m, l) in PAIEMENTS.items() if l]
dec = (T - fixe - sum(n * m for _, n, m in libres)) / sum(n for _, n, _ in libres)
cible_p = {k: (m + dec if PAIEMENTS[k][2] else m) for k, (n, m, l) in PAIEMENTS.items()}
cible_s = {k: m for k, (n, m) in SAISONS.items()}
cible_e = {k: v / poids_etat.sum() * T for k, v in ETATS.items()}   # totaux

groupes = [  # (clé de ligne, cibles, moyenne ?)
    ([(c, a) for c, a in zip(cats, abonne)], cible_cs, True),
    (saisons, cible_s, True), (paiements, cible_p, True), (etats, cible_e, False)]

x = np.array([R.lognormvariate(0, 0.35) for _ in range(N)]) * T / N
idx = [{k: np.array([i for i, v in enumerate(cles) if v == k]) for k in cib} for cles, cib, _ in groupes]
for it in range(400):   # IPF multiplicatif
    for (cles, cib, moy), ix in zip(groupes, idx):
        for k, m in cib.items():
            s = x[ix[k]].sum(); but = m * len(ix[k]) if moy else m
            x[ix[k]] *= but / s
x = np.round(x, 2)
# correction au centime : chaque groupe dans sa tolérance (moyenne arrondie identique)
for it in range(2000):
    ok = True
    for (cles, cib, moy), ix in zip(groupes[:3], idx[:3]):
        for k, m in cib.items():
            n = len(ix[k]); ecart = round((m * n - x[ix[k]].sum()) * 100)
            if abs(ecart) > n * 0.3:
                ok = False
                pas = int(np.sign(ecart)) * min(abs(ecart), n) // n or int(np.sign(ecart))
                for i in R.sample(list(ix[k]), min(n, abs(ecart))):
                    x[i] = round(x[i] + np.sign(ecart) * 0.01, 2)
    if ok: break
assert ok, 'correction au centime non convergente'
assert x.min() > 5, x.min()

ages = {}
for t, n, a0, a1 in AGES: ages[t] = (a0, a1)
lignes = []
for i in range(N):
    a0, a1 = ages[tranches[i]]
    lignes.append([1001 + i, R.randint(a0, a1), tranches[i], cats[i], f"{x[i]:.2f}", etats[i], saisons[i], abonne[i], paiements[i]])

with open(sys.argv[1], 'w', newline='') as f:
    w = csv.writer(f)
    w.writerow(["ID client", "Âge", "Tranche d'âge", "Catégorie", "Montant d'achat", "État", "Saison", "Abonné",
                "Moyen de paiement"])
    w.writerows(lignes)

# contrôle
def moy(cles, k): ix = [i for i, v in enumerate(cles) if v == k]; return x[ix].mean()
print('total', round(x.sum(), 2), 'min', x.min(), 'max', x.max())
print('saisons', {k: round(moy(saisons, k), 2) for k in cible_s})
print('paiements', {k: round(moy(paiements, k), 2) for k in cible_p})
cs = [(c, a) for c, a in zip(cats, abonne)]
print('piles', {c: (round(moy(cs, (c, 'Non')), 2), round(moy(cs, (c, 'Non')) + moy(cs, (c, 'Oui')), 2)) for c in PILES})
print('états', {k: round(x[[i for i, v in enumerate(etats) if v == k]].sum()) for k in ETATS})
