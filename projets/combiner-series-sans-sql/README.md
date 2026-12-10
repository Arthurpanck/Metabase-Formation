# Répartition et total sur un même graphique Metabase, sans SQL (création, Intermédiaire)

Barres empilées d'un indicateur réparti par catégorie **et** courbe d'un autre indicateur global, sur l'axe de droite,
sans SQL. Metabase **v0.65.9.2** FR, plein cadre 1600×900 CSS. Statut : **prototype sous-titré, sans voix**
(`apercu/combiner-series-prototype-sous-titre.mp4`). Choix, plan, points à valider : [CONCEPTION.md](CONCEPTION.md).
Recherche des méthodes (A visualiseur, B ancienne série, C SumIf, D SQL) : [recherche/RECHERCHE.md](recherche/RECHERCHE.md).

| Fichier | Rôle |
|---|---|
| `ecrire_script.py` | **source unique du texte** (39 répliques) → `storyboard.json`, `script_fr.json`, `sous_titres_fr.json` ; tempo estimé (15 car./s) tant qu'il n'y a pas de voix |
| `preparer_donnees.py` | collection « Ventes », questions « Chiffre d'affaires par catégorie » (2 regroupements, empilée) et « Clients par mois », tableau de bord « Suivi des ventes 2026 » ; champs francisés ; `--reset` avant chaque prise |
| `scenes.js` | 5 scènes : `besoin`, `blocage` (éditeur), `methode1` (Visualiser autrement), `methode2` (SumIf), `conclusion` ; `W(n, /mot/)` = mot de la réplique (mots.json de la voix, sinon estimé par sa position dans le texte) |
| `config.json` | viewport, compte filmé (Claire Moreau), `montage.duree` écrite par `ecrire_script.py` |
| `recherche/` | scripts d'exploration Playwright, `creer_objets.py` (`--supprimer` avant une prise), captures |
| `apercu/` | prototype sous-titré |

## Refaire le prototype
```bash
P=projets/combiner-series-sans-sql
python3 $P/ecrire_script.py
python3 $P/recherche/creer_objets.py --supprimer          # si la recherche a été rejouée sur la même instance
python3 $P/preparer_donnees.py                            # une fois -> ids.json ; puis avant chaque prise :
python3 $P/preparer_donnees.py --reset && (cd outils/metabase && python3 nouvel_utilisateur.py ../../$P)
node outils/enregistrement/moteur.js $P --debug --explore --dbg travail/combiner-series/ecran2      # TERMINÉ
python3 outils/i18n/glossaire.py verifier $P/script_fr.json $P/storyboard.json --ecran travail/combiner-series/ecran2      # 0 bloquant
python3 outils/i18n/glossaire.py verifier $P/sous_titres_fr.json $P/storyboard.json --ecran travail/combiner-series/ecran2 # 0 bloquant
Xvfb :99 -screen 0 2400x1500x24 -nolisten tcp &
python3 $P/preparer_donnees.py --reset && (cd outils/metabase && python3 nouvel_utilisateur.py ../../$P)
DISPLAY=:99 node outils/enregistrement/moteur.js $P --record travail/combiner-series/raw.mkv
python3 -c "print(float(open('travail/combiner-series/raw.mkv.t0').read())+0.2)" > travail/combiner-series/raw.t0plus
python3 outils/montage/sous_titres.py $P/sous_titres_fr.json travail/combiner-series/st.ass travail/combiner-series/st.srt
python3 outils/montage/rendu_parallele.py --projet $P --raw travail/combiner-series/raw.mkv --t0 travail/combiner-series/raw.t0plus \
  --ass travail/combiner-series/st.ass --sortie $P/apercu/combiner-series-prototype-sous-titre.mp4
```

## Écarts connus
- Pas de voix : le tempo est estimé ; les gestes tombent sur la position estimée de leur mot dans la réplique.
- Le visualiseur réattribue les couleurs des catégories (elles diffèrent de la question d'origine).
- Libellés de la base d'exemple restés en anglais (« Sample Database », « Orders », questions d'exemple).
