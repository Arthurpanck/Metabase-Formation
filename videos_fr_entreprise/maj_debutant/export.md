# export — Exporter les données d'un tableau de bord, refait en paysage
Fichier livré : videos_fr_entreprise/1-debutant/21 - Exporter les données d'un tableau de bord Metabase vers Excel ou CSV.mp4  (48,33 s → 47,00 s, 1080×1920 → 1920×1080)

## Ce qui a été fait
- **Nouvelle prise intégrale en paysage** (projet `how-to-download-data-from-metabase-dashboards`). Metabase 0.65.8 (fr),
  `mirror.gcr.io`, compte neuf et `preparer_donnees.py --reset` avant la prise, Xvfb `2400x1488`, viewport 1600×900 CSS, DPR 1,5.
  Les instants sont ceux de la vidéo d'origine, sans compensation manuelle : `composer.py` recale.
- **Données** (`preparer_donnees.py`) : le tableau de bord « Aperçu e-commerce » passe en pleine largeur. Le graphique mixte
  « Chiffre d'affaires et commandes dans le temps » et le tableau croisé « Commandes par source et par trimestre » sont posés
  **côte à côte** sous les titres (`DISPO`) : les deux cartes filmées tiennent à l'écran sans défilement, comme dans l'original.
- **Montage** (`config.json`) :
  - carte de titre `montage.intro` de 0 à 6,6 s (surtitre « Tableaux de bord », titre « Exporter les données vers Excel ou
    CSV »), avec le graphique en direct, dans le style des autres vidéos de la playlist. Rendu final fait **après la fusion
    du commit 9a39e0d** (vrai logo Metabase dans `composer.py`) : le logo de la carte est le bon motif, vérifié à l'image ;
  - deux zooms ×2,1, un par fenêtre « Télécharger les données », menu de la carte compris (14,2 → 26,8 s et 29,3 → 42,5 s) ;
  - ni fondu ni carte de fin : l'image s'arrête 1,1 s après « À bientôt ! ». Le fondu que `composer.py` ajoute par défaut est
    neutralisé.
- **Gestes lisibles (règle 7)** :
  - chaque trajet du curseur dure au moins 0,6 s, et le curseur reste posé 0,5 à 0,75 s sur sa cible avant chaque clic ;
  - un survol par format, au mot prononcé (CSV 18,7 · Excel 19,7 · JSON 20,5 · PNG 21,4 ; puis 33,9 / 34,65 / 35,5 sur le
    tableau croisé), un survol de « Conserver les données formatées » puis de « Garder les données pivotées » sur leur nom ;
  - le survol de barre de l'original (infobulle inutile) est retiré ; le curseur ne traverse plus l'en-tête du tableau croisé
    ni les onglets, qui se surlignent au survol ;
  - « Télécharger » est aussi cliqué pour le tableau croisé, sur « le tableau arrive tel quel » (41,25 s). La fenêtre se ferme
    et le toast « Terminé ! » apparaît avant la conclusion ; le curseur quitte ensuite la cellule surlignée.
- **Voix : reprise de la version précédente, sauf une réplique.**
  - Elle reprend la version précédente, retouche comprise : « Et c'est très pratique : », sans aucune mention de
    version.
  - La piste vient de la vidéo livrée. Elle est replacée sur les instants de l'original : +0,76 s après 28,2 s, la retouche
    ayant resserré la pause.
  - Le volume est ajusté de +0,5 dB pour atteindre −16 LUFS.
  - `script_fr.json` est mis à jour pour refléter la voix réelle (réplique 26.18).
- **Nouvelle réplique** (demande du chef d'orchestre, retrait de l'adjectif « nouvelle ») : « et la case « Garder les données
  pivotées » : le tableau arrive tel quel. Tout le monde est ravi ! » (au lieu de « et la nouvelle case… »).
  - Le mot ne pouvait pas être coupé proprement : « la nouvelle case » est enchaîné, sans aucun silence entre les mots.
  - Une seule génération : Clémence, `eleven_v4`, API REST, 93 caractères. Glossaire à 0 bloquant avant la génération.
  - Prise calée à 37,64 s, au départ de l'ancienne. Gain +5,9 dB pour rejoindre le niveau de parole de la piste, crêtes
    limitées à −3 dBFS.
  - Elle finit à 43,5 s, avant « À bientôt ! » (45,2 s). « Le tableau arrive tel quel » tombe à 40,46 s, avant le clic
    « Télécharger » (41,25 s).

## Contrôles
- **Images** vérifiées (debug `--explore` + vidéo finale) :
  - début (carte de titre, fondu vers le tableau de bord) ;
  - 12 s, curseur près du titre ;
  - menu des trois points et « Télécharger les résultats », chaque format survolé, case, clic « Télécharger » et toast
    « Terminé ! » ;
  - entrées et sorties des deux zooms ;
  - fenêtre du tableau croisé avec « Garder les données pivotées » ;
  - fin, à 44,5 et 46,95 s.
- **Rien de parasite** : aucune barre de navigateur ni bulle de téléchargement Chrome (le téléchargement est neutralisé,
  2 exports comptés).
- **Transcription Whisper** (`small`, fr) de la vidéo livrée : les 10 répliques sont reconnues dans l'ordre, et
  « nouvelle », « nouveauté », « Metabase 51 » et « version » ne sont jamais entendus (« Et la case, garder les données
  pivotées » reconnu à 37,70 s).
- **Format** : 1920×1080, 30 i/s, H.264 yuv420p (`libx264 -preset medium -crf 17`), AAC 48 kHz, **−16,0 LUFS** intégré.
  La voix commence à 0,46 s et la vidéo s'arrête 1,1 s après le dernier mot.
- **Glossaire** : `glossaire.py verifier script_fr.json … --ecran travail/dl/ecran2` donne **0 bloquant**, avec le glossaire
  0.65.6.3 du dépôt et avec celui de la 0.65.8 filmée. Ce dernier a été extrait pour le contrôle, puis retiré : il n'est pas
  committé, et le lien `i18n/actuel` n'est pas modifié.

## Écarts connus
- **Survol légèrement tardif** : le curseur se pose sur « Garder les données pivotées » 0,3 s après le mot (38,9 s pour
  38,58 s), la nouvelle prise étant un peu plus rapide ; la prise n'a pas été refaite.
- **Clic « Télécharger » ajouté** pour le tableau croisé, que l'original ne fait pas (voir plus haut).
- **Disposition différente de l'exemple d'origine** : les deux cartes sont côte à côte et les cartes de chiffres sont sous
  elles (format paysage).
- **Fichiers de l'ancienne version** : `carte_intro.py` et `intro_fr.png` (carte de titre verticale de `videos_fr/`) restent
  dans le projet mais ne servent plus.
- **Chiffres au format anglais** (« 67,863 ») dans les cartes de l'exemple, comme dans la version précédente ; la voix n'en
  cite aucun.

## Pour RETEX
- Pour refaire un short vertical en paysage : garder la voix de la vidéo livrée (piste extraite et replacée sur les instants
  de l'original) suffit quand le texte ne change pas. Seules les répliques modifiées coûtent des crédits ElevenLabs.
- Le tableau de bord d'exemple passe en `"width": "full"`, avec des cartes côte à côte, pour que deux cartes filmées tiennent
  dans 1600×900 sans défilement.
- `composer.py` applique un fondu de fin par défaut à `duree − 2,9 s`. Pour une vidéo sans carte de fin, il faut repousser
  `montage.fondu_fin` au-delà de la durée, sinon on obtient 2 s de fond vide à la fin.
- Fenêtre « Télécharger les données » de la 0.65 : son rôle ARIA est `menu` (« Plus d’options »), pas `dialog`.
