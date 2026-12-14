# Intermédiaire 17 recentrée : « Filtrage croisé et filtres liés dans un tableau de bord Metabase » (11 décembre 2026)

**Demande** : l'Intermédiaire 17 « Explorer et filtrer un tableau de bord Metabase : clic et filtres liés » (5:30) mélangeait
deux publics : l'exploration au clic (celui qui consulte, doublon de la playlist Débutant) et les réglages d'interactivité
(celui qui construit). Recentrage sur le **filtrage croisé**, les **filtres liés** et le bonus **« Appliquer »**, avec une
ouverture en motion design qui dit pourquoi c'est utile, un léger remontage, un nouveau titre et une nouvelle miniature.
**Aucune nouvelle prise** ; rang 17 de la playlist Intermédiaire inchangé.

## Livrables (ce dossier)

| Fichier | Contenu |
|---|---|
| `Filtrage croisé et filtres liés dans un tableau de bord Metabase.mp4` | vidéo habillée : miniature 2,5 s, contenu, fin animée commune ; **272,1 s (4:32)**, 1920×1080, 30 i/s, **−16,0 LUFS**, crête −2,3 dBFS |
| `video_non_habillee.mp4` | la remontée avant habillage, 266,5 s, −16,0 LUFS (pour un rehabillage, HABILLAGE.md) |
| `Filtrage croisé et filtres liés dans un tableau de bord Metabase - miniature.png` | miniature 1280×720 : « Filtrage croisé / et filtres liés », pastille Intermédiaire, vignette = démo des filtres liés (liste des villes filtrée sur « État: TX », 175,45 s de la version non habillée) |
| `fiche.json` | entrée prête pour `playlists.json` / `PLAYLISTS.md` (titre, titre de miniature, rang 17, description, À voir avant, vidéo suivante, hashtags, documentation, prérequis, pourquoi_ici, durée) |
| `ouverture.mp4` | l'ouverture seule, muette (31,33 s) |
| `anim/anim.html`, `anim/rendu.js`, `anim/timeline.json`, `anim/donnees.json` | animation SVG pilotée image par image, minutage tiré des mots de la voix, chiffres réels de la démo |
| `monter.py`, `montage.json`, `diapos.py`, `diapos/` | remontage (`outils/montage/remonter.py`) et diapositives renumérotées |
| `script_nouveau.json`, `storyboard_nouveau.json`, `glossaire_verif.md` | répliques nouvelles, intentions anglaises, contrôle terminologique (**0 bloquant**) |
| `voix/*.mp3`, `voix/mots.json` | 5 clips ElevenLabs payés, mots horodatés (Whisper medium) |
| `verif/` | vérification des arguments dans l'interface (script, captures, résultat) |
| `qa/QA.md` | rapport de la QA indépendante |
| `planche_habillage.png` | planche de `habiller.py` |

## Titre

**« Filtrage croisé et filtres liés dans un tableau de bord Metabase »** (64 caractères comptés par Python), plutôt que
« Tableau de bord interactif Metabase : filtrage croisé et filtres liés » (69) :
- la vidéo ne parle plus que de ces deux fonctions : elles sont les mots-clés, et ils sont en tête (ce que l'on cherche :
  « filtrage croisé Metabase », « filtres liés Metabase ») ; « tableau de bord interactif » est générique et recouvre aussi
  la n° 18 (navigation) et l'ancienne vidéo coupée en deux, qui portait ce titre ;
- même construction que ses voisines (« Combiner des graphiques dans un tableau de bord Metabase », « Naviguer entre
  tableaux de bord Metabase : … »), plus court (moins tronqué sur mobile), sans deux-points.
Titre de miniature : « Filtrage croisé / et filtres liés » (2 lignes, taille pleine).

## Ouverture en motion design (31,3 s)

Sur-titre « Pourquoi rendre un tableau de bord interactif ? », un titre par étape et le fil 1-2-+ des diapositives en haut
à droite. Le tableau de bord dessiné est celui de la démo (« Pilotage commercial », mêmes cartes, **chiffres réels** :
`anim/donnees.json`, requêtes sur la base d'exemple, 12 mois précédents).

| # | Réplique (Clémence `i21CEl4V2LyRfaESBSjO`, `eleven_v4`) | Car. | À l'image |
|---|---|---|---|
| o1 | Le filtrage croisé fait d'un graphique un sélecteur : un clic sur une barre ou un État filtre toute la page, sans chercher le bon filtre. | 137 | le graphique par catégorie s'entoure (« Sélecteur ») ; la main clique sur la barre Gizmo → « Catégorie: Gizmo », toutes les cartes clignotent et passent à 43 597 / 783 / 55,68 ; clic sur le Texas → « État: TX », 2 468 / 39 / 63,28 ; « Toute la page se met à jour », « Sans chercher le bon filtre » |
| o2 | Les filtres liés ne proposent que des choix cohérents : les villes de l'État choisi, sans liste interminable ni combinaison vide. | 129 | le tableau de bord passe en fond ; à droite « Ville, filtre lié à [État: TX] » : Abilene, Agua Dulce, Alpine… « 160 villes, toutes au Texas », « Que des choix cohérents » ; à gauche « Ville, sans lien » : la liste défile jusqu'à « 1 966 villes, tous États confondus », Abbeville choisie → « État: TX · Ville: Abbeville » → « Aucun résultat » ; « Liste interminable, combinaison vide » |
| o3 | Ils se règlent une fois, en mode édition, par celui qui construit le tableau de bord, pour tous ceux qui le consultent. | 119 | le tableau de bord rapetisse à gauche, bandeau « Vous êtes en train d'éditer ce tableau de bord. », « Comportement au clic » et « Filtres liés » cochés, « Celui qui construit », « Une fois » ; cinq lecteurs reçoivent un tableau de bord qui répond au clic : « Ceux qui le consultent » |
| o4 | En bonus, sur un gros tableau de bord : régler plusieurs filtres, puis tout appliquer d'un coup. | 96 | tableau de bord sans filtre ; réglage « Appliquer automatiquement les filtres » qui se désactive ; « Catégorie: Widget » puis « État: TX » : « Rien ne se recharge encore », bandeau « 1 filtre modifié » → « 2 filtres modifiés / Appliquer / Annuler » ; clic sur « Appliquer » → tout se recharge d'un coup (4 077 / 67 / 60,85) |

L'ouverture remplace le plan « Explorer et filtrer… » et la réplique d'ouverture d'origine. Pas de fondu interne :
`remonter.py` enchaîne en fondu (0,4 s) vers la diapositive « FONCTION 1 ».

### Arguments vérifiés (avant l'écriture du texte)

Metabase **v0.65.9.3** (FR), données de la démo recréées (`../preparer_donnees.py`), et documentation :

| Argument | Vérification | Source |
|---|---|---|
| Un clic sur une barre ou un État filtre toute la page (o1) | réglage « Comportement au clic » → « Mettre à jour un filtre de tableau de bord » ; après le clic sur Gizmo, toutes les cartes reliées au filtre se mettent à jour (le graphique sélecteur reste complet, il n'est pas relié au filtre) | doc *interactive* : « send the value of the clicked bar to the filter, and update cards across the dashboard. We call this functionality cross-filtering », « a chart behave as a kind of navigation question » ; `verif/captures/ecran_031…gizmo.png`, démo |
| Seulement les villes de l'État choisi (o2) | 160 villes au Texas, 1 966 en tout (requête sur PEOPLE) ; liste filtrée Abilene, Agua Dulce, Alpine, Alto, Amarillo (captures, et démo) | doc *linked-filters* : « if someone selects a state, they'll only be able to select cities in that state » ; `verif/captures/ecran_037…villes_toutes.png`, `…048…villes_texas.png` |
| Combinaison vide (o2) | Abbeville n'existe qu'en Géorgie : État TX + Ville Abbeville ne renvoie rien | requête sur PEOPLE (`Abbeville | GA`) |
| En mode édition (o3) | comportement au clic : crayon → icône de la carte ; filtres liés : crayon → clic sur le filtre → onglet « Filtres liés » | doc *interactive* : « click on the pencil icon to enter dashboard edit mode » ; doc *linked-filters* : « Edit the dashboard by clicking on the pencil icon… switch to Linked filters tab » ; captures `ecran_022…panneau.png`, `ecran_041…onglet_lies.png` |
| Bonus : régler plusieurs filtres puis tout appliquer (o4) | « Appliquer automatiquement les filtres » désactivé : deux filtres changés → bandeau réel **« 2 filtres modifiés / Appliquer / Annuler »**, cartes inchangées tant qu'on n'a pas cliqué | `verif/appliquer.js` → `verif/captures/2_deux_filtres.png`, `verif/captures/resultat.json` ; doc *filters* (« Auto-apply filters ») |

**Nuance gardée dans le texte** : le réglage du bonus **ne se fait pas en mode édition** (doc *filters* : « View the
dashboard (not in edit mode) and click the three-dot menu … Select Edit settings », panneau « Paramètres du tableau de
bord » ; c'est aussi ce que montre la démo). L'ouverture dit donc « en mode édition » pour les deux réglages principaux
(o3, avant le bonus) et montre le bonus avec le réglage « Appliquer automatiquement les filtres » seul, sans bandeau
d'édition.

## Remontage

Remonté **depuis la source** (`git show 8205e4c^:videos_fr_entreprise/_refontes/interactive-dashboards-in-depth/video.mp4`,
476,76 s, livraison A1 non habillée), avec les **mêmes plages de démo** que `../en_deux/monter.py` (DEMOS). Vérifié
avant : les fichiers de `../en_deux` (commit 6b96f7f) régénèrent exactement `montage_1.json` (325,40 s), et
`video_1.mp4` = vidéo intégrée « 17 - Explorer et filtrer… » (branche intégrée, 330,43 s) à 0,08/255 près après
décalage de 2,5 s (la vidéo intégrée a en plus la fin animée commune). `remonter.py` avec la correction YUV/BGR de
`claude/filtres-types` (plus d'assombrissement de 2 niveaux au prérendu).

| Sortie (non habillée) | Image | Voix |
|---|---|---|
| 0,00-31,33 | ouverture (`ouverture.mp4`) | **nouvelles** o1-o4 (0,90 / 9,70 / 17,54 / 24,46 s), gain ×1,06 |
| 30,93-45,70 | diapositives `f_p1` (FONCTION 1, Filtrage croisé, fil 1-2-+) | « Première fonction, » (source 23,00-24,12, tête de l'ancienne fonction 1) + « le filtrage croisé… Le filtre doit déjà exister. » (106,64-118,70) |
| 45,70-114,13 | démo filtrage croisé 124,15-186,45 (son dès 123,80) | son d'origine |
| | bon à savoir 2 : image 186,45 figée + bandeau (voix 0,6 s après la fin de la démo) | 118,70-123,65 |
| 114,13-120,47 | carte des États 187,00-189,10 (+0,5 s figée) puis 189,95-193,60 | réplique de `../en_deux` réutilisée (`v1_etats`, aucune génération) |
| 120,47-134,00 | diapositives `f_p2` (FONCTION 2, Filtres liés) | « Deuxième fonction, » (105,45-106,64, tête de l'ancienne fonction 2) + « les filtres liés… combinaisons vides. » (195,67-206,40) |
| 134,00-199,50 | démo filtres liés 212,55-271,60 (son dès 212,25) + bon à savoir 3 | son d'origine ; 206,40-212,00 |
| 199,50-214,37 | diapositives `f_bonus` (BONUS, avec « Où : Menu … › Modifier les paramètres › Appliquer automatiquement ») | `v1_bonus` de `../en_deux` (« Pour finir, un bonus : ») + 416,25-420,90 + 420,90-427,40 |
| 214,37-246,00 | démo bonus 432,35-458,70 (son dès 432,10) + bon à savoir 6 | son d'origine ; 427,45-431,90 |
| 246,00-266,53 | résumé `f_resume` (Filtrage croisé, Filtres liés, + Bouton « Appliquer », « À suivre : naviguer entre tableaux de bord ») | « En résumé. » (459,40-460,59) + « le filtrage croisé et les filtres liés, pour » (461,75-464,67, **sans « L'exploration, »**) + « piloter la page. » (465,48-466,75, **sans « comprendre et »**) + « …et Appliquer pour les gros tableaux de bord. » (469,95-472,70) + **nouvelle** `suite` + « À vous de jouer… » (472,70-476,45) |

Coupes nouvelles calées au minimum d'énergie (fenêtres de 10 ms, ± 0,12 s) dans les pauses relevées par Whisper (0,28 à
0,48 s) : les greffes « Première fonction, | le filtrage croisé » et « Deuxième fonction, | les filtres liés » tombent
sur la pause naturelle après « fonction, » (même voix, même prise) : **renumérotation sans aucun crédit**.

**Retirés** : plan « Explorer et filtrer » et réplique d'ouverture `v1_ouverture` ; diapositives de la fonction 1 et sa
voix (22,95-35,10, sauf « Première fonction, ») ; démo d'exploration (41,25-104,70) et son « Bon à savoir » (35,20-40,75) ;
« Troisième fonction, » (194,40-195,67) ; « L'exploration, » (460,59-461,75) et « comprendre et » (464,67-465,48) du résumé ; ligne « Explorer un graphique »
du résumé. Rien n'est recyclé ailleurs.

## Répliques nouvelles et crédits

| id | texte | car. |
|---|---|---|
| o1-o4 | voir l'ouverture | 137 + 129 + 119 + 96 |
| suite | Le même panneau de comportement au clic sert aussi à naviguer entre tableaux de bord : c'est la vidéo suivante. | 111 |

**592 caractères envoyés, 5 générations, aucune relance** (test sur o4 d'abord ; plafond 700). Compteur du compte
partagé : 127 878 / 131 000 avant, 128 138 à la fin (+260 seulement : le compteur se met à jour en différé et une autre
session puise dans le même compte ; compter les caractères envoyés, RETEX §103). Répliques de `../en_deux` réutilisées
sans génération : `v1_etats`, `v1_bonus`.

Glossaire : `glossaire.py verifier script_nouveau.json storyboard_nouveau.json --ecran travail/filtrage/ecran` →
**0 bloquant** (écran capté par `moteur.js --debug --explore` sur v0.65.9.3, 1 656 libellés). Premier passage : 1 bloquant
sur « « Comportement au clic » » cité entre guillemets (l'écran affiche « Comportement au clic pour … ») : réécrit sans
guillemets, comme nom commun (« le même panneau de comportement au clic »).

Contrôle de chaque clip (Whisper medium, 1 s de silence devant) : premiers mots reconnus (« Le filtrage », « Les filtres »,
« Il(s) se règle(nt) », « En bonus », « Le même ») ; aucune réplique n'ouvre sur un nom propre à plosive ; pas de
claquement en fin de fichier (fin de parole par fenêtres de 10 ms, bruits < 40 ms ignorés, fondu de 20 ms).

## Contrôles

- **Whisper medium** sur la vidéo finale habillée : tout le texte, dans l'ordre, de « Le filtrage croisé fait d'un
  graphique un sélecteur » à « Rendez vos tableaux de bord interactifs » ; greffes entendues « Première fonction, le
  filtrage croisé. » et « Deuxième fonction, les filtres liés. ».
- **Greffes à l'oreille** (enveloppe, fenêtres de 10 ms, seuil −45 dB) : pause de 0,38 s (greffe 1) et 0,43 s (greffe 2),
  contre 0,36-0,40 s après « Deuxième / Troisième fonction, » dans la source ; écart de niveau entre les 300 ms avant et
  après : −2,4 dB (greffe 1 ; −3,0 dans la source pour « Première fonction, | sans réglage ») et −7,7 dB (greffe 2 ;
  −7,7 dans la source pour « Deuxième fonction, | le filtrage », la même fin de mot). Pause silencieuse, sans respiration
  rapportée ; même prise, même intonation de virgule.
- **Sonie** : −16,0 LUFS (habillée et non habillée), crête −2,3 dBFS. Par réplique : nouvelles −16,5 à −17,0 LUFS (après
  gain ×1,06 ; −17,1 à −17,5 au calage automatique de `remonter.py`), voix reprise −16,2 à −17,5.
- **Respirations** aux jonctions : ouverture → fonction 1 : 1,52 s ; fonction 1 → démo 0,94 ; bon à savoir → carte des
  États 1,29 ; États → fonction 2 1,30 ; fonction 2 → démo 0,98 ; bon à savoir → bonus 1,50 ; bonus → démo 1,00 ;
  bon à savoir → résumé 1,60 ; démo → « Bon à savoir » du filtrage croisé 0,90 ; entre répliques de l'ouverture 0,60-0,63. **Aucun blanc de plus de 4 s** (max 3,2 s,
  dans la démo des filtres liés, hérité).
- **Planches** aux 8 raccords (avant / pendant / après le fondu) et images de l'ouverture : pas de saut.
- **Fin** : dernière parole 268,8 s, carte puis fin animée commune (`habiller.py --mode contenu`, puis
  `ajouter_fin.py --depuis-carte`, même chaîne que la vidéo intégrée).

## QA indépendante (sous-agent Opus 5.5, effort high, sans connaître mes conclusions) : `qa/QA.md`

Verdict « NON en l'état » : **0 bloquant, 2 à corriger, 11 mineurs** ; chiffres de l'ouverture recontrôlés par elle sur le
Metabase local (exacts). Corrigé ensuite **sans nouvelle synthèse vocale**, en un seul rendu (l'animation n'est pas
re-rendue : `timeline.json` inchangé) :

| Constat | Correction |
|---|---|
| C1 — résumé : « pour **comprendre** et piloter la page » renvoyait à l'exploration retirée | « comprendre et » coupé dans la voix d'origine (464,665-465,475 s, deux occlusions de plosive à −55 dB) : « …les filtres liés pour piloter la page » |
| C2 — petit claquement (≈ −28 dBFS, 4 ms) à la fin de o3 et de « suite » | cause : `-t` placé après `-i` dans `extraire()`, le fondu de sortie (`areverse`) tombait à la fin du fichier mp3, pas du clip ; `-t` passé avant `-i`, clip fini à fin de parole + 25 ms : dernière milliseconde ≤ 0,0002, décroissance continue dans le mixage |
| M1 — attaque de « Première » rognée | `f1num` commence à 23,00 s (0 numérique avant) |
| M2 — « …d'un coup » étouffé (15-20 dB sous la phrase dans la génération) | +9 dB sur la fin de `n_o4` à partir du silence d'occlusion du /k/ (5,395 s) |
| M3 — 0,65 s seulement avant le « Bon à savoir » du filtrage croisé | voix 0,6 s après la fin de la démo : 0,90 s |
| M7 — pas de « Où » sur la diapositive bonus | `f_bonus_ou.png` ajoutée quand la voix dit « désactivez-la » : « Menu … › Modifier les paramètres » lève l'ambiguïté avec le mode édition |
| M11 — fiche : slug « …explorer… », un seul lien de doc dans la description | slug `interactive-dashboards-filtrage-croise`, lien *linked-filters* ajouté ; numéros « À voir avant » signalés à revérifier |

Laissés : M4 ouverture de 31,3 s (gain possible ≈ 0,7 s, pas jugé utile) ; M5 « Ils se règlent » (pronom un peu loin
de son antécédent, pas de correction sans synthèse) ; M6 pause de 3,2 s héritée au milieu de « Pour l'instant, dans
Ville, je tape A » ; M8 « toute la page » (simplification : le graphique sélecteur n'est pas relié au filtre, ce que la
démo dit) ; M9 interrupteur dessiné dans l'en-tête du tableau de bord (stylisation ; la démo et le nouveau « Où »
montrent l'emplacement réel) ; M10 claquements de fin de parole hérités dans la voix des démos (générique, à traiter
pour toute la série).

Contrôles refaits après correction : Whisper medium sur la vidéo finale (tout le texte, dans l'ordre ; « En résumé, le
filtrage croisé et les filtres liés pour piloter la page »), respirations 0,90-1,60 s aux jonctions, aucun blanc > 4 s
(max 3,2 s hérité), −16,0 LUFS, fins de réplique sans pic.

## Durée

5:30 → **4:32** (272,1 s) : −64 s d'exploration et de plan, +31 s d'ouverture.

## Écarts connus

- Ouverture de 31,3 s, un peu au-dessus de « environ 20-30 s » : quatre idées (dont le bonus) et la phrase sur celui qui
  construit ; rien d'ajouté pour remplir.
- Le tableau de bord de l'animation est un dessin (carte des États en tuiles, cartes simplifiées), pas une capture ;
  chiffres et libellés réels (« Catégorie: Gizmo », « 2 filtres modifiés », « Vous êtes en train d'éditer ce tableau de
  bord. », « Appliquer automatiquement les filtres »).
- Hérités de la source (non refilmée, v0.65.8) : réglage de la carte des États dit, pas montré ; « Bon à savoir » sur
  image figée ; « Une condition : des colonnes reliées dans les données » sur un plan qui ne l'illustre pas ; données
  d'exemple en anglais, abréviation « TX ».
- À l'intégration (hors périmètre) : la description de l'Intermédiaire 18 cite l'ancien titre dans « À voir avant ».

## Refaire

```bash
git show 8205e4c^:videos_fr_entreprise/_refontes/interactive-dashboards-in-depth/video.mp4 > travail/en_deux/livree.mp4
P=projets/interactive-dashboards-in-depth/filtrage_croise
python3 $P/diapos.py && python3 $P/monter.py extraire && python3 $P/monter.py mots && python3 $P/monter.py timeline
node $P/anim/rendu.js $P/anim/timeline.json travail/filtrage/ouverture.mp4      # ou cp $P/ouverture.mp4 travail/filtrage/
python3 $P/monter.py specs && python3 $P/monter.py rendre
ffmpeg -i $P/video_non_habillee_brute.mp4 -c:v copy -af "volume=0.6dB,alimiter=limit=0.84:level=false" -c:a aac -b:a 192k $P/video_non_habillee.mp4
python3 outils/montage/habiller.py $P/video_non_habillee.mp4 --titre $'Filtrage croisé\net filtres liés' --playlist Intermédiaire \
  --mode contenu --vignette 175.18 --sortie travail/filtrage/habillee_carte.mp4 --png "$P/… - miniature.png"
python3 outils/montage/ajouter_fin.py travail/filtrage/habillee_carte.mp4 "$P/Filtrage croisé et filtres liés dans un tableau de bord Metabase.mp4" --depuis-carte
```

## Rôles

Chef d'orchestre (Opus 5.5) : vérifications, texte, animation, montage, contrôles. QA indépendante : sous-agent Opus 5.5,
effort high, sans connaître mes conclusions.
