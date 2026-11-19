# « Click Behavior improves interactivity and usability of your dashboards » (035) — short vertical

Livré : `videos_fr/Le comportement au clic dans les tableaux de bord - FR (doublage Clémence).mp4` (1080×1920, 40,57 s, voix Clémence, sans sous-titres).
Metabase **0.65.6.1** (fr), glossaire `i18n/metabase-v0.65.6.1/`.

## Format (mesuré par l'Analyse, `storyboard.json`)
- Short vertical : fenêtre de navigateur **en portrait**, sans barre d'adresse, 980×1723 px dans le cadre (x 51, y 98) sur fond bleu
  `#4F9CE2` ; face cam plein cadre 0-7,22 s (fondu enchaîné jusqu'à 7,85 s), puis bulle ronde et sous-titres mot à mot incrustés.
- Rejoué avec un viewport **1000×1758 CSS** (même rapport), DPR 1,5, Xvfb **2400×2800** (capture 1500×2636).
- Deux zooms caméra ×1,85, courbe « sortie », point fixe (`zoom_point_fixe`) : 17,83-28,6 s sur la carte puis panoramique vers le
  bord droit (panneau « Comportement au clic ») ; 30,97-33,8 s sur le filtre. Le point fixe du 2ᵉ zoom est à 510 CSS au lieu de 862 :
  « Emplacement » est le 4ᵉ filtre en 0.65, plus à gauche que « Location » dans l'original ; il tombe ainsi au même endroit à l'écran.
- Face cam remplacée par une carte titre (`carte_intro.py` : titre FR + vraie barre de filtres « Emplacement: TX » et carte filtrée,
  image de la prise 1 à 41 s de `raw.mkv`) ; coupe sèche à 38,67 s vers le logo de points sur `#ECF5FA`.

## Données
`preparer_donnees.py` reprend le remaniement de 013/014 (« Aperçu e-commerce », filtres Fournisseur / Période / Catégorie /
Emplacement) et refait l'onglet **« Démographie »** comme l'original : titres « Qui sont nos clients, et où sont-ils ? » et
« Analyse par âge », 8 cartes sur 4 rangées de 2 (rangées de 6, même hauteur que dans l'original), dont « Acheteurs par tranche
d'âge » créée (acheteurs distincts, absente de l'exemple 0.65). Toutes les cartes sont reliées aux 4 filtres (sinon Metabase masque
« Fournisseur » sur l'onglet). `--reset` remet la disposition (positions absolues) et **retire le `click_behavior`** posé pendant la prise.

## Écarts de version / volontaires
- Icône du comportement au clic : 5ᵉ de la barre de la carte en édition (3ᵉ dans l'original) ; en mode « comportement au clic »,
  les autres cartes deviennent des vignettes « Au clic … » (0.65).
- Colonne « State » au lieu de « User → State » : la carte est construite sur la question « Commandes + Personnes ».
- Le panneau 0.65 a un bouton « Terminé » ; on clique directement « Sauvegarder », comme l'original clique « Save ».
- Après le clic sur le Texas, les cartes se rechargent en squelettes gris (l'original montre des roues de chargement).
- Infobulle du Texas « State: Texas / Somme de Total: $108,466.60 » ; montants au format anglais.
- Narratrice anonyme (l'orateur ne se présente plus).

## Rejouer
```bash
Xvfb :99 -screen 0 2400x2800x24 -nolisten tcp &
python3 projets/click-behavior-improves-interactivity-and-usability-of-your-dashboards/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/click-behavior-improves-interactivity-and-usability-of-your-dashboards)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/click-behavior-improves-interactivity-and-usability-of-your-dashboards --record travail/click-behavior/raw.mkv
```
`anchors_reference.json` / `raw_reference.t0` : anchors et t0 de la prise livrée (prise 2).
