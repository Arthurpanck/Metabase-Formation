# Habillage commun des vidéos : miniature d'ouverture et carte de fin unique

Session F1 (finition) de la refonte de décembre 2026 (`REFONTE_2026-12.md`, règle 7). Chaque vidéo s'ouvre maintenant sur
une miniature plein cadre portant son titre et sa playlist, et se termine sur la **même** carte « Merci d'avoir regardé ! »
officielle (`outils/montage/carte_fin/carte_fin.png` : logo officiel Metabase, points + « Metabase »), **au plus 2 s après
la dernière parole**. La miniature porte le même logo officiel.

Fait : les **21 vidéos Débutant** (playlist refaite, fusionnée depuis `claude/clever-brahmagupta-epk2hx`), les **16 Avancé** et
**9 Intermédiaire** (01, 12 à 19), soit **46 vidéos**, modifiées en place (même nom de fichier), chacune habillée **une seule
fois** à partir de sa version non habillée (commit `95cb418` pour Avancé et Intermédiaire, branche parente pour Débutant).
Non touchées : Intermédiaire 02-11 et 20-26 (refaites ou retouchées par d'autres sessions ; la 09 « Modèles » aussi) :
l'habillage leur sera appliqué ensuite avec le même outil (commandes ci-dessous). Rien n'a été renuméroté.

## Mode d'emploi de `outils/montage/habiller.py`

Tout est documenté en tête du fichier. En résumé :

```bash
# une vidéo (remplacée en place si --sortie est absent)
python3 outils/montage/habiller.py "videos_fr_entreprise/2-intermediaire/05 - ….mp4" \
        --titre "La fonction if" --playlist Intermédiaire --mode remplacer \
        --png videos_fr_entreprise/miniatures/2-intermediaire/05.png --planche /tmp/planche.png
# d'abord sans encoder : analyse de la fin + miniature PNG
python3 outils/montage/habiller.py "…" --titre "…" --playlist … --essai --png /tmp/mini.png
# par lot (ce qui a été fait ici)
python3 outils/montage/habiller.py --lot videos_fr_entreprise/_refontes/titres_miniatures.json -j 2 \
        --miniatures videos_fr_entreprise/miniatures --planches /tmp/planches \
        --rapport videos_fr_entreprise/_refontes/habillage.json [--seulement 2-intermediaire/05 …]
```

- **Entrée** : une vidéo déjà rendue (1920×1080, 30 i/s). Rien d'autre (ni `raw.mkv`, ni Metabase).
- **Garde-fou** : une vidéo qui commence déjà par une miniature est refusée (pas de double habillage) ; `--force` pour
  passer outre. Pour rehabiller, repartir de la version non habillée (`git show <commit>:<fichier>`).
- **Titre** : `titre_miniature` de `titres_miniatures.json` (2 lignes au plus, `\n` force la coupure ; la taille du texte
  s'ajuste, coupure équilibrée sinon). Les 67 vidéos y ont un titre court, y compris celles à habiller plus tard.
- **Vignette** de la miniature : image réelle de la vidéo, choisie automatiquement (image claire la plus riche en détails
  entre 25 % et 75 % de la durée, marges unies retirées) ; `vignette` (en s) pour l'imposer.
- **Fin** (`fin` dans le lot, `--mode` en ligne de commande) : à choisir en regardant la dernière image et le texte dit
  dessus (l'essai affiche les derniers mots) :
  - `remplacer` : la fin d'origine est une carte, un écran YouTube vide, un logo, un écran vide ou un fondu au noir.
    La nouvelle carte la remplace dès son début (0,15 s avant, ou avant un dézoom qui suit la dernière parole).
  - `garder` : carte **récapitulative** utile pendant la voix (« À suivre », « Voir aussi », liste de notions) : son image
    finale reste, **fixe**, son titre « Merci de votre attention ! » effacé (`effacer` = rectangle du titre), jusqu'à la
    dernière parole + 0,5 s, puis la carte commune.
  - `contenu` : la vidéo finit sur du contenu (graphique, tableau de bord) : dernière image figée jusqu'à parole + 0,5 s.
- **Son** : jamais coupé avant la dernière parole. Là où l'image est fixe (carte, image figée), un silence de plus de
  1,5 s avant la dernière réplique est ramené à 1 s. La miniature est muette. Sonie inchangée (−16 LUFS).
- **Sorties** : la vidéo, la miniature PNG 1280×720, une planche de contrôle (miniature, 1re image utile, dernière image
  utile, carte de fin) et une entrée du rapport : durées, dernière parole, coupe, fin retirée, silences resserrés,
  contrôle Whisper avant / après, LUFS avant / après.
- **Durée de calcul** : ≈ 1× le temps réel par vidéo avec 2 à 3 vidéos en parallèle sur 4 cœurs (46 vidéos,
  ≈ 2 h 20 de vidéo : ≈ 1 h 20 d'encodage).

### Habiller une livraison de refonte `_refontes/<slug>/video.mp4`

Les refontes sont livrées sans miniature ni carte de fin et finissent 0,5 s après la dernière réplique (REFONTE règle 7) :
mode `contenu`. Titre et playlist viennent de leur `fiche.json`. Depuis la racine du dépôt :

```bash
SLUG=<slug>; DEST="videos_fr_entreprise/<dossier playlist>/<NN> - <titre de fichier>.mp4"; NN=<NN>; DOSSIER=<dossier playlist>
F=videos_fr_entreprise/_refontes/$SLUG/fiche.json
python3 outils/montage/habiller.py videos_fr_entreprise/_refontes/$SLUG/video.mp4 \
  --titre "$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["titre_miniature"])' $F)" \
  --playlist "$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["playlist"])' $F)" \
  --mode contenu --sortie "$DEST" \
  --png videos_fr_entreprise/miniatures/$DOSSIER/$NN.png --planche /tmp/planche_$SLUG.png
```

- `--sortie` : la livraison `video.mp4` n'est pas modifiée ; la vidéo habillée est écrite au nom final.
- Vérifier ensuite la planche (`/tmp/planche_$SLUG.png`) et la ligne « contrôle Whisper » affichée (même fin de texte
  avant / après, fin ≤ 2 s). Si la vidéo finit malgré tout sur une carte ou un écran vide : `--mode remplacer` ; si elle
  finit sur une carte récapitulative à garder : `--mode garder --effacer x0,y0,x1,y1` (rectangle de son titre).
- Pour une vidéo déjà dans une playlist (fichier non habillé, remplacé en place) : ajouter son entrée dans
  `titres_miniatures.json` (`habiller` à `true`, `fin`, `vignette` si besoin) puis
  `python3 outils/montage/habiller.py --lot videos_fr_entreprise/_refontes/titres_miniatures.json --seulement 2-intermediaire/05 \
   --miniatures videos_fr_entreprise/miniatures --planches /tmp/planches --rapport videos_fr_entreprise/_refontes/habillage.json`
  (le rapport existant est complété, pas écrasé).
- Le titre d'une miniature ne doit pas dépasser 2 lignes ; au-delà de ~22 caractères par ligne la police rapetisse :
  préférer un titre plus court ou forcer la coupure avec `\n`.

## Résultat : 46 vidéos

Durées en secondes. « Fin retirée » = ce qui suivait la coupe dans la version d'origine (ancienne carte, écran YouTube, temps mort).
« Silences resserrés » = silences > 1,5 s ramenés à 1 s sur image fixe, avant la dernière réplique. « Fin » = du dernier son de
parole à la fin du fichier (mesure sur l'enveloppe du son, contrôle global). La miniature ajoute 2,5 s au début.

| Vidéo | Mode | Durée avant → après | Fin retirée | Silences resserrés | Fin | LUFS | Whisper (fin du texte) |
|---|---|---|---|---|---|---|---|
| 1-debutant/01 Metabase en 3 minutes | remplacer | 184.27 → 184.80 | 3.23 | 0.00 | 1.70 | -16.0 | 1.00 |
| 1-debutant/02 Les concepts clés de Metabase | remplacer | 342.02 → 342.53 | 3.35 | 0.00 | 1.68 | -16.3 | 1.00 |
| 1-debutant/03 Poser une question | remplacer | 241.97 → 242.40 | 3.30 | 0.00 | 1.72 | -16.6 | 1.00 |
| 1-debutant/04 Filtrer des données | remplacer | 322.07 → 322.53 | 3.23 | 0.00 | 1.70 | -16.5 | 1.00 |
| 1-debutant/05 Résumer des données | remplacer | 263.97 → 264.43 | 3.23 | 0.00 | 1.68 | -16.4 | 1.00 |
| 1-debutant/06 Choisir le bon graphique | remplacer | 284.23 → 284.80 | 3.27 | 0.00 | 1.74 | -16.4 | 1.00 |
| 1-debutant/07 Le graphique en barres | remplacer | 305.70 → 306.50 | 3.23 | 0.00 | 1.74 | -16.2 | 1.00 |
| 1-debutant/08 Le graphique en anneau | remplacer | 43.38 → 43.93 | 3.25 | 0.00 | 1.68 | -16.4 | 0.98 |
| 1-debutant/09 Un camembert lisible | remplacer | 127.00 → 127.50 | 3.27 | 0.00 | 1.72 | -16.1 | 1.00 |
| 1-debutant/10 Le tableau croisé dynamique | remplacer | 149.40 → 149.90 | 3.26 | 0.00 | 1.70 | -16.3 | 1.00 |
| 1-debutant/11 Les cartes d'indicateurs | remplacer | 107.47 → 108.00 | 3.23 | 0.00 | 1.70 | -16.2 | 0.88 |
| 1-debutant/12 Créer un tableau de bord | remplacer | 359.93 → 360.83 | 3.37 | 0.00 | 1.68 | -16.5 | 1.00 |
| 1-debutant/13 Enregistrer dans un tableau de bord | remplacer | 91.94 → 92.50 | 3.24 | 0.00 | 1.72 | -16.4 | 1.00 |
| 1-debutant/14 Les filtres de tableau de bord | remplacer | 342.10 → 342.53 | 3.27 | 0.00 | 1.70 | -16.2 | 1.00 |
| 1-debutant/15 Regroupement temporel | remplacer | 64.33 → 64.83 | 3.53 | 0.00 | 1.66 | -16.5 | 1.00 |
| 1-debutant/16 Filtrer cartes et titres | remplacer | 64.10 → 64.70 | 3.23 | 0.00 | 1.72 | -16.7 | 1.00 |
| 1-debutant/17 Exporter vers Excel ou CSV | remplacer | 47.02 → 47.70 | 3.25 | 0.00 | 1.70 | -16.0 | 1.00 |
| 1-debutant/18 S'abonner à un tableau de bord | remplacer | 57.18 → 57.73 | 3.28 | 0.00 | 1.68 | -16.4 | 1.00 |
| 1-debutant/19 Créer une alerte | remplacer | 77.97 → 78.53 | 3.23 | 0.00 | 1.70 | -16.4 | 1.00 |
| 1-debutant/20 Trouver ses données | remplacer | 278.50 → 279.03 | 3.23 | 0.00 | 1.70 | -15.9 | 1.00 |
| 1-debutant/21 Les raccourcis clavier | remplacer | 40.85 → 41.60 | 3.25 | 0.00 | 1.70 | -16.7 | 1.00 |
| 2-intermediaire/01 De Power BI à Metabase | remplacer | 445.43 → 439.30 | 18.57 | 1.23 | 1.68 | -16.4 | 1.00 |
| 2-intermediaire/12 Regroupements multiples par date | contenu | 57.98 → 61.33 | 0.34 | 0.00 | 1.68 | -16.6 | 1.00 |
| 2-intermediaire/13 Les cartes géographiques | contenu | 186.05 → 185.00 | 0.75 | 4.00 | 1.70 | -16.4 | 1.00 |
| 2-intermediaire/14 Mettre en valeur une barre | remplacer | 219.00 → 212.13 | 10.57 | 0.00 | 1.68 | -16.3 | 1.00 |
| 2-intermediaire/15 D'une année sur l'autre | remplacer | 265.30 → 262.60 | 6.57 | 0.00 | 1.70 | -16.3 | 1.00 |
| 2-intermediaire/16 Les infobulles personnalisées | contenu | 188.57 → 187.90 | 1.67 | 2.73 | 1.74 | -16.1 | 1.00 |
| 2-intermediaire/17 Figer les lignes, séparer les séries | remplacer | 58.77 → 58.90 | 5.53 | 0.00 | 1.70 | -16.3 | 1.00 |
| 2-intermediaire/18 Le diagramme de Sankey | remplacer | 220.80 → 222.83 | 3.13 | 0.00 | 1.70 | -16.0 | 1.00 |
| 2-intermediaire/19 La boîte à moustaches | remplacer | 79.00 → 73.20 | 9.53 | 0.00 | 1.72 | -16.4 | 1.00 |
| 3-avance/01 Comment Metabase interroge votre base | remplacer | 431.91 → 426.40 | 9.64 | 0.00 | 1.66 | -16.2 | 1.00 |
| 3-avance/02 L'éditeur SQL | garder | 60.00 → 62.63 | 1.07 | 0.00 | 1.70 | -16.7 | 1.00 |
| 3-avance/03 Les paramètres SQL | remplacer | 434.40 → 431.73 | 6.37 | 0.00 | 1.70 | -16.3 | 1.00 |
| 3-avance/04 Variable SQL à plusieurs valeurs | remplacer | 74.00 → 66.83 | 10.87 | 0.00 | 1.70 | -16.4 | 1.00 |
| 3-avance/05 Les filtres de champ | remplacer | 418.00 → 414.73 | 6.97 | 0.00 | 1.70 | -16.4 | 1.00 |
| 3-avance/06 Regroupement temporel en SQL | remplacer | 67.83 → 61.00 | 10.57 | 0.00 | 1.72 | -16.4 | 1.00 |
| 3-avance/07 Relier un filtre à une question SQL | remplacer | 362.33 → 364.43 | 3.67 | 0.00 | 1.66 | -16.2 | 0.92 |
| 3-avance/08 Extraits SQL avec paramètres | remplacer | 48.10 → 41.70 | 10.17 | 0.00 | 1.72 | -16.1 | 1.00 |
| 3-avance/09 Metabot, l'assistant IA | remplacer | 197.79 → 193.93 | 9.66 | 7.17 | 1.70 | -16.5 | 1.00 |
| 3-avance/10 Générer du SQL avec l'IA | remplacer | 98.37 → 92.80 | 10.33 | 0.00 | 1.72 | -16.2 | 0.97 |
| 3-avance/11 Connecter une base de données | remplacer | 160.00 → 160.60 | 3.33 | 0.00 | 1.66 | -16.5 | 1.00 |
| 3-avance/12 Groupes et autorisations | garder | 75.00 → 77.30 | 1.40 | 0.00 | 1.68 | -16.4 | 1.00 |
| 3-avance/13 Le Studio de données | remplacer | 315.23 → 312.60 | 6.37 | 0.00 | 1.72 | -16.3 | 1.00 |
| 3-avance/14 Les transformations | remplacer | 144.90 → 140.53 | 8.30 | 0.00 | 1.68 | -16.2 | 1.00 |
| 3-avance/15 Transformations : index et réexécution | remplacer | 150.30 → 146.30 | 10.03 | 7.37 | 1.68 | -16.5 | 1.00 |
| 3-avance/16 La Bibliothèque | remplacer | 105.17 → 99.30 | 10.13 | 0.00 | 1.74 | -16.3 | 1.00 |

Les durées nouvelles sont dans `habillage.json` (`duree_apres`, par fichier), pour mettre à jour `playlists.json` à l'intégration.

## Contrôles faits

- **Planche par vidéo** (miniature, 1re image utile, dernière image utile, carte de fin), regardée pour les 46.
- **Whisper** (`small`, fr) sur les ≈ 6 dernières secondes de parole avant / après : même fin de texte partout (ressemblance
  des lettres ≥ 0,88 ; le seul score < 0,9, Débutant 11, est une variante de transcription d'un mot plus tôt dans la fenêtre :
  « …se lancer valeur » / « …selon ses valeurs »).
- **Fin mesurée** : 1,66 à 1,74 s entre la fin du dernier son de parole (seuil −40 dB) et la fin du fichier, pour les 46.
- **Pas de double carte** : juste avant la coupe, l'image est toujours loin de la carte officielle (écart moyen ≥ 12 niveaux) ;
  la dernière image est la carte officielle (écart 0,75, dû à l'encodage).
- **Format** : 1920×1080, 30 i/s, H.264 `-crf 17`, AAC ; miniature muette (−133 à −180 dBFS) ; sonie −15,9 à −16,7 LUFS,
  identique à l'entrée à ±0,1.
- Sous-agent QA (Opus, effort élevé) : lancé sur la première version (carte à logo de points), arrêté au recadrage ;
  son lancement sur la version finale a été interrompu par l'utilisateur et n'a pas été repris. Les contrôles ci-dessus
  (mesurés et visuels) le remplacent.

## Cas particuliers

- **Cartes récapitulatives gardées** (mode `garder`, titre « Merci de votre attention ! » effacé) : Avancé 02 (« À suivre :
  Paramètres et filtres SQL ») et Avancé 12 (« Pour aller plus loin »). Les Débutant refaites finissent toutes sur la carte
  officielle et sont en mode `remplacer` (la carte est simplement rapprochée de la dernière parole).
  Les renvois « À suivre » visibles et dits (Débutant 11 → « Créer un tableau de bord », Avancé 02 → « Paramètres et filtres
  SQL ») sont à revérifier après la renumérotation.
- **Débutant 19** finit sur sa carte « À retenir » (livrée ainsi) pendant la dernière réplique, puis la carte officielle.
- **Contenu figé jusqu'à la fin de la parole** (mode `contenu`) : Intermédiaire 12, 13 et 16 ; longue conclusion dite sur
  la dernière image (silences resserrés : 13 → 4,0 s, 16 → 2,7 s).
- **Longs silences resserrés** sur la nouvelle carte : Avancé 09 (8,5 s entre « Merci de votre attention ! » et
  « À bientôt ! » → 1 s), Avancé 15 (7,4 s → 1 s).
- **Avancé 15** finit par un fondu au noir après sa carte « Merci de votre attention ! » : la carte d'origine est repérée
  malgré le noir final (référence = dernière image non noire).
- **Sortie animée** (dézoom vers l'ancienne carte qui démarre juste après la parole, cas de l'ancienne version de
  « Raccourcis clavier ») : la coupe se fait avant ce mouvement.
- **Avancé 14** dit encore « Dites-nous ce que vous en pensez. » (appel à réagir, hors habillage) ; la carte « Et bien plus
  encore… Dites-nous ce que vous en pensez ! » qui suivait la parole est retirée avec la fin. À retoucher si l'on veut
  supprimer aussi la phrase.
- **Vignettes** de miniature imposées : Intermédiaire 01 (180 s : écran Metabase plutôt que la caméra et Power BI).
- **Intermédiaire 01** (Power BI) porte « Avancé » sur sa miniature (elle part en fin de playlist Avancé).

## Ce qui a été appris (à reporter dans docs/RETEX.md)

1. **Ne pas dater la fin de la parole avec Whisper.** Un « ! » final est souvent horodaté 0,5 à 0,7 s après la fin réelle du
   son : la fin tombait à 2,4 s au lieu de 1,7. La fin se mesure sur l'enveloppe du son (−38 dB sous le niveau de parole),
   Whisper sert à contrôler le texte.
2. **Masquer un titre image par image sur une carte animée laisse des fantômes** : un fondu, un volet et un titre qui
   apparaît après le reste ne suivent pas le même modèle ; le masque « éclaircissait » la partie de l'image d'avant (avatar,
   texte en blanc). Solution robuste : remplacer l'animation par l'image finale FIXE de la carte, titre effacé, avec un
   fondu depuis le contenu.
3. **Repérer le début d'une ancienne fin** : distance de chaque image à la dernière image, puis remonter tant que l'image
   s'éloigne encore de la fin dans la demi-seconde qui précède (le seul seuil « l'image change » s'arrêtait au milieu
   d'un fondu lent). Ignorer un fondu au noir final (référence = dernière image non noire). Analyse à 10 i/s : couper 0,15 s
   avant, et avant tout mouvement qui démarre après la dernière parole (dézoom de sortie).
4. **Une vidéo sans aucun mouvement dans la fenêtre d'analyse est figée depuis le début de la fenêtre**, pas « nulle part » :
   sinon ses silences finaux ne sont pas resserrés.
5. **Vignette de miniature** : exiger une image claire ET fixe (comparée à l'image 0,4 s plus tard) ; sinon on tombe sur
   une image floue de zoom.
6. **Une coupe sur image fixe est sans risque** : tant que l'image ne bouge pas (carte, image figée), on peut retirer du
   silence sans désynchroniser quoi que ce soit ; ailleurs, ne jamais toucher au rythme.
7. Les fichiers de travail `.habillage_*` (écriture puis renommage atomique) sont dans `.gitignore` ; les miniatures PNG
   sont écrites avant l'encodage.
