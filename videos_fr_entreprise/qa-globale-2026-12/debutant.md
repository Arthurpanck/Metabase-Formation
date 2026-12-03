# QA globale Débutant (refonte de décembre 2026) — 25 vidéos

Branche : `claude/qa-globale-debutant` (depuis `claude/clever-brahmagupta-epk2hx`, intégration terminée le 3 décembre).
Objet : les 25 vidéos de `videos_fr_entreprise/1-debutant/`, regardées dans l'ordre final comme un débutant qui enchaîne
la playlist, sur le modèle de [`maj_debutant/qa-globale.md`](../maj_debutant/qa-globale.md). Effort principal sur ce qui
est nouveau : **10 Personnaliser un graphique, 21 Documents, 22 Mode Recherche, 24 Importer un fichier Excel ou CSV**, et
sur les débuts (miniature d'ouverture) et fins (carte officielle) habillés des 25. Numéros = rang final.

Méthode (scripts dans [`debutant/`](debutant/), transcriptions dans [`debutant/transcriptions/`](debutant/transcriptions/)) :
- planches à 1 image / 3 s des 4 nouvelles vidéos en entier (`planches.sh`), puis bandes serrées (2 à 4 images/s) sur
  chaque passage suspect ; bandes début / fin des 25 vidéos (`bornes.sh` : 0,5-6 s et les 5 dernières secondes) ;
- Whisper `small` (fr) complet des 25 vidéos publiées, mots horodatés (`transcrire_tout.sh`) ;
- son : LUFS intégré, canaux, silences > 3,5 s hors miniature et carte (`mesures.py`, seuil −45 dB), tics isolés
  (`clics.py`), enveloppe 5-10 ms aux points suspects (`env.py`) ;
- fins : écart à `outils/montage/carte_fin/carte_fin.png`, dernière parole, tenue de la carte (`mesures.py`, `fin_mse.py`) ;
- logo : détecteur de grilles de points à 2 images/s sur les 25 vidéos (`logos.py`, `logos_tout.sh`, résultats
  `debutant/logos/`) comparé au vrai motif `..o.. / xooox / xxoxx / xoxox / xooox / ..o..` ;
- règle 7 : `outils/analyse/vitesse_curseur.py` (10 i/s) sur les 4 nouvelles vidéos (`curseur_tout.sh`), chaque trajet
  marqué RAPIDE / TRAVERSÉE regardé à 4 images/s ;
- miniatures PNG : planche des 25 `miniatures/1-debutant/NN.png` ;
- mentions interdites, vocabulaire, renvois : recherche dans les 25 transcriptions ; prérequis, « À voir avant » et
  « Vidéo suivante conseillée » de `playlists.json` comparés à l'ordre final ;
- `integration/controles.py` relancé à la fin (copie : [`debutant/controles_apres_qa.md`](debutant/controles_apres_qa.md)).

Gravité : **bloquant** (gênant pour un spectateur, à corriger avant publication), **moyen**, **mineur**.

## Récapitulatif

| N° | Vidéo | Verdict | Corrigé ici | Reste à faire |
|---|---|---|---|---|
| 01 | Metabase en 3 minutes | conforme | — | mineur : pause de 4,6 s au milieu d'une phrase (1:28), déjà notée |
| 02 | Concepts clés | conforme | — | — |
| 03 | Poser une question | conforme | — | — |
| 04 | Filtrer des données | conforme | — | — |
| 05 | Résumer des données | conforme | — | — |
| 06 | Choisir le bon graphique | conforme | — | — |
| 07 | Graphique en barres | conforme | — | mineur : dit « l'engrenage » là où 03, 08, 10 disent « la roue dentée » (aussi en 09) |
| 08 | Graphique en anneau | conforme | — | — |
| 09 | Camembert lisible | conforme | — | mineur : 6 s sans voix (0:25-0:31), déjà notée |
| 10 | **Personnaliser un graphique** (nouvelle) | **corrigé** | **tic** à 0:33,37 (−30 dB, coupe sans fondu) rendu muet ; **5ᵉ puce** du récapitulatif (« Tableaux… », non dite) qui n'apparaissait que 0,7 s pendant le fondu vers la carte : image à 4 puces tenue jusqu'au fondu ; **plage de l'axe** (4:52-5:01, toutes les barres plafonnées à 100 € pendant « Pratique pour comparer deux graphiques ») : passage **refilmé** (compte neuf, Max = 30 000, axe 0-30 000 €), recalé sur la voix existante, **+1,0 s** | mineur : la courbe Commandes (axe de droite) est écrasée tant que la plage est fixe (Metabase applique la même plage aux deux axes) ; plusieurs trajets à 1 000-1 400 px/s (curseur agrandi par les zooms), déjà notés par A2b |
| 11 | Tableau croisé dynamique | conforme | — | — |
| 12 | Cartes d'indicateurs | conforme | — | — |
| 13 | Créer un tableau de bord | conforme | — | mineur : « voyez notre vidéo dédiée » (1:28) vise 03, déjà vue |
| 14 | Enregistrer une question | conforme | — | — |
| 15 | Filtres de tableau de bord | conforme | — | mineur : 10,9 s sans voix à 4:06 (ajout du filtre Titre), déjà notée |
| 16 | Regroupement temporel | conforme | — | — |
| 17 | Filtres sur cartes et titres | conforme | — | mineur : « Les cartes ont un **nouveau** bouton « Ajouter un filtre » » (0:25) ; lu ici comme « un bouton de plus en mode Édition », pas comme une nouveauté de version ; « un nouveau » est dit d'un trait (pas de silence), une coupe s'entendrait |
| 18 | Exporter les données | conforme | — | — |
| 19 | Abonnement PDF | conforme | — | — |
| 20 | Alerte | conforme | — | — |
| 21 | **Documents** (nouvelle) | **corrigé** | **miniature** : titre long en petits caractères (« Les documents Metabase / créer, enrichir, partager ») et vignette = éditeur de question sur voile sombre (rien d'un document) ; refaite : « Les documents / Metabase » à la taille des autres, vignette = le document « Point ventes du trimestre » (texte + graphiques) ; PNG et 2,5 premières secondes de la vidéo remplacés | mineur : éditeur de question 1:44-1:51 (4 clics en 3,7 s, 4,6 s sans voix avant), déjà ralenti par A2b, voix sur le geste |
| 22 | **Mode Recherche** (nouvelle) | conforme | — | mineur : la voix parle des « métriques que nous avons déjà définies » alors que les métriques ne sont vues qu'en Intermédiaire 08 (la description le dit en prérequis) ; quelques gestes vifs dans la partie d'origine (0:37 Nouveau → Exploration IA, 2:08 et 2:30 sauts vers l'arbre), décrits par la voix ; barre latérale d'un administrateur visible 1 s (3:24, « Ajoutez vos données », « Collections personnelles des autres… »), non dite |
| 23 | Trouver ses données | conforme | — | mineur : « si votre admin ne l'a pas désactivé » (0:35), simple précision, pas de passage d'administration |
| 24 | **Importer un fichier Excel ou CSV** (nouvelle) | conforme | — | mineur : « J'importe ce nouveau fichier » dit ≈ 1,5 s avant le clic (déjà noté) ; « upload » dans deux libellés officiels de Metabase |
| 25 | Raccourcis clavier | conforme | — | mineur : « et admin » cite l'onglet « Admin » de la fenêtre des raccourcis (libellé à l'écran) |

**Aucun bloquant.** Aucune génération ElevenLabs (0 caractère). **À reporter par le chef d'orchestre** : durée de la
**10** passée de 457,63 s à **458,63 s** (7:38 → **7:39**, passage refilmé, 2ᵉ passe) dans `playlists.json`, `PLAYLISTS.md`
et `README.md` (playlist Débutant 4 926,84 → **4 927,84 s**, 82:07 → **82:08**) ; miniature PNG
`miniatures/1-debutant/21.png` (et 1ʳᵉ image de la 21). Les autres corrections gardent la durée à l'image près ; aucun
titre modifié.

## Contrôles transverses

### 1. Demandes de l'utilisateur (REFONTE_2026-12.md §2)
| Demande | Vérification | Résultat |
|---|---|---|
| **Documents** (21) : comment on crée | planches 0:48-1:27 ; voix « Cliquez sur Nouveau, puis sur Document… Donnez-lui un titre… écrivez votre texte… tapez une barre oblique, puis Graphique » | conforme (création pas à pas, enregistrement dans une collection) |
| Documents : à quoi ça sert (imprimer ? partager ? abonner ?) | partie 1 « À quoi sert un document ? » (rapport d'exemple), partie 4 : collection, commentaires et mention, impression / PDF ; diapositive « Document ou tableau de bord ? » ; « Et l'abonnement ? On ne s'abonne pas à un document » → abonnement à un tableau de bord ou alerte | conforme, les trois questions ont une réponse explicite |
| Documents : des sections | 4 parties annoncées (« Au programme ») et séparées par des cartes ; dans le document : titres (« Titre 1 » par le menu /), section « Comment paient nos clients ? », commentaire sur une section | conforme |
| **Mode Recherche** (22) : partage et utilisation du résultat à la fin | 3:01-3:54 : résumé enregistré, Recherche déplacée de la collection personnelle vers « Nos analyses », lien d'un graphique copié, commentaire | conforme |
| **CSV** (24) : xlsx → csv avec « Enregistrer sous » | 0:48-1:25 : LibreOffice Calc, Fichier → Enregistrer sous → Texte CSV → Utiliser le format Texte CSV → UTF-8, virgule ; « Dans Excel, c'est le même chemin » | conforme (montré dans Calc, pas dans Excel : écart connu de la fiche) |
| CSV : plus rien sur les autres types de données | transcription et planches : plus de liste des bases de stockage ; reste la puce « Types de données cohérents » (règle de préparation du fichier) | conforme |
| CSV : aucune administration | planches : compte non administrateur, ni page Admin, ni toast « Uploads activés », ni « Ajoutez vos données » ; voix : aucune occurrence | conforme |
| **Personnaliser** (10) : pourcentage, ajout d'une série, devise, couleurs, mise en forme conditionnelle, selon le type de graphique, 7-8 min | 7:38 ; parties : réglages (roue dentée, onglets selon le type), format des nombres (devise euro, décimales, séparateur, **pourcentage** pour un taux), **séries** (ajout du nombre de commandes, second axe, courbe, **couleur**, empilement 100 %), axes et repères, **tableau** (mini-barres, **mise en forme conditionnelle** : couleur unique et plage), camembert et nombre (couleurs conditionnelles) | conforme ; un défaut d'image (plage de l'axe, voir 10) |
| Habillage commun : miniature d'ouverture + même carte de fin, ≤ 2 s de fin | `mesures.py` et bandes début / fin des 25 | conforme : miniature 2,1 s + fondu 0,4 s ; carte pleine ≈ 0,9-1,6 s ; fin 1,70-1,82 s après la dernière parole |

### 2. Débuts et fins habillés (25 vidéos)
- Début : miniature (logo officiel, « Formation », pastille Débutant ●○○, titre court) puis fondu 0,4 s vers la 1ʳᵉ image ;
  regardé à 0,5 / 1,5 / 2,2 / 2,4 / 2,6 / 3 / 4 / 6 s sur les 25. Les cartes de titre d'origine qui suivent (01, 03, 04,
  05, 07, 08, 12, 13, 15, 17, 18, 20, 21, 23) se superposent proprement au fondu. Voix au plus tôt à 2,56 s (12), au plus
  tard à 4,0 s (07, la carte de titre animée parle d'abord à l'image).
- Fin : dernière parole, image de contenu ou récapitulatif figé, fondu 0,3 s, carte officielle « Merci d'avoir regardé ! »
  (même image, écart 0,57-0,59 au contrôle), en silence. Fin 1,70 à 1,82 s après la dernière parole. Plus aucun
  « Merci d'avoir regardé » **dit** (recherche dans les 25 transcriptions : 0), plus aucun logo à points de fondu.
- Dernières phrases : « À vous de jouer » (01, 13), « À bientôt ! » (09, 25), récapitulatifs (10, 21, 24), « À vous de
  lancer votre propre recherche » (22)… ; aucune ne renvoie à YouTube ni ne s'abonne à une chaîne.
- 10 : la 5ᵉ puce du récapitulatif n'apparaissait que pendant le fondu (corrigé, voir détails).

### 3. Miniatures PNG (`miniatures/1-debutant/NN.png`)
Planche des 25 regardée : titres sur 1-2 lignes en Lato Black, lisibles ; vignettes réelles de chaque vidéo. **21** :
seule miniature au titre en petits caractères (titre de trois mots + sous-titre) et à vignette hors sujet (éditeur de
question assombri, déjà signalée par l'intégration) → **refaite**. 09 (vignette en thème sombre) et 14 (fenêtre modale)
sont lisibles et fidèles à leur vidéo : gardées.

### 4. Logo
Détecteur sur les 25 vidéos : toutes les grilles relevées sont le vrai motif (cartes de titre, miniature, carte de fin,
logo de l'en-tête Metabase, maquette « Pilotage des ventes » de la 12 corrigée à la QA précédente). Les motifs incomplets
ou « tout pâles » relevés (01 3:03, 04 0:10, 05 0:06, 03 2:44, 12 0:02, 13 5:59, 18 0:08, 21 0:02-0:17) ont été regardés
à l'image : fondus, ou points pâles non détectés sur fond pâle ; le dessin est le bon.

### 5. Son
- 25 × AAC 48 kHz **stéréo** (deux canaux identiques : voix mono dupliquée), −16,7 à −15,9 LUFS intégré.
- Tics : `clics.py` sur les 25 → un seul, **10 à 0:33,37** (bouffée de 20 ms à −30 dBFS juste avant un silence numérique,
  au milieu de « Où sont les réglages ? ») → rendu muet. Plus aucun ensuite.
- Silences > 4,5 s (hors miniature et carte) : 01 (4,6 s, pause notée), 02 (4,5-5,8 s, recalés à la QA précédente), 09
  (6,1 s, noté), 11 (5,0-6,0 s, recalés à la QA précédente, gestes de glisser), 15 (10,9 s, noté), 21 1:44 (4,6 s,
  éditeur de question), 22 3:22 (5,0 s, déplacement vers la collection puis barre latérale) et 3:51 (5,1 s, saisie du
  commentaire puis envoi). Chacun regardé : l'image montre un geste ; aucun écran vide.

### 6. Règle 7 (lisibilité des gestes) — nouvelles vidéos
| Vidéo | Mesure | Décision |
|---|---|---|
| 10 | trajets à 1 000-1 400 px/s sur 0,4-0,6 s, surtout pendant les zooms (curseur agrandi) | déjà relevés et laissés par A2b ; regardés : chaque clic suit un arrêt visible ; gardé |
| 21 | 6 RAPIDE / 8 TRAVERSÉE ; le plus serré : éditeur de question 1:47-1:51 (Moyenne de → Montant d'achat → regrouper par → Moyen de paiement, un clic toutes les 0,8-1 s) | déjà ralenti par A2b (×1,5 à ×2,6), voix « Montant moyen par moyen de paiement » sur les clics ; gardé, mineur |
| 22 | 34 RAPIDE dans la partie d'origine (0:37-2:52) : souvent des sauts de zoom ; vrais gestes vifs à 0:37-0:38 (Nouveau → Exploration IA), 2:08 et 2:30 (curseur qui saute vers l'arbre) | partie jugée « parfaite » par l'utilisateur, gestes dits par la voix au même moment ; gardée, mineur. Partie ajoutée (3:01-3:54) : 1 000-1 300 px/s sur 0,6-1,4 s après les ralentis d'A3b, lisible |
| 24 | 10 RAPIDE : LibreOffice (1:14-1:19, menus du tableur) et retour à la collection / import (2:39-2:45) | regardés à 3 images/s : un geste toutes les 0,6-1 s ; gardé |

### 7. Mentions interdites, vocabulaire, renvois
- Recherche dans les 25 transcriptions : aucune version, aucun « depuis Metabase… », aucune URL dite, aucun YouTube,
  aucune offre Cloud, aucune mention Pro / Enterprise. « Nouveau » = bouton « + Nouveau » ou objet créé, sauf 17 (voir
  tableau). « Désormais » (02, 09) = « à partir de maintenant ». « Administration » (06) = un service de l'entreprise
  dans l'exemple ; « administrateur » (02, collection personnelle), « admin » (23, 25) : simples mentions, aucun passage
  d'administration montré dans la playlist Débutant (sauf 1 s de barre latérale en 22).
- Vocabulaire d'une vidéo à l'autre : « tableau de bord », « question », « collection », « modèle », « Résumer »,
  « regrouper par », « Visualiser » constants ; « roue dentée » (03, 08, 10) / « engrenage » (07, 09) pour le même
  bouton : mineur, gardé (une génération par phrase n'apporte rien) ; « palette de commandes » (23) cohérent avec 25 ;
  « barre oblique » / menu « / » (21) cohérent avec l'écran ; « Recherche » / « mode Recherche » (22) cohérent.
- Glossaire : aucun texte FR nouveau dans cette QA (aucune génération) ; libellés cités par la voix des 4 nouvelles
  vidéos comparés à l'écran sur les planches (« Nouveau », « Document », « Enregistrer et utiliser », « Mise en forme »,
  « Plage automatique de l'axe des ordonnées », « Mise en forme conditionnelle », « Exploration IA », « Recherche »,
  « Créer le plan », « Démarrer la recherche », « Déplacer », « Ajouter à un modèle », « Enregistrer sous »,
  « Texte CSV ») : conformes. Écart déjà connu : 21 dit « Documents » au pluriel, le menu affiche « Document ».
- Renvois dans l'ordre final : 10 → « Camembert lisible » (09, juste avant) ; 12 → « Créer un tableau de bord » (13,
  la suivante) ; 13 → vidéo « dédiée » à la question (03, avant) et filtres « dans une autre vidéo » (15, après) ; 20 →
  « les abonnements » (19, juste avant). Tous justes.
- `playlists.json` (lu, non modifié) : prérequis et « À voir avant » visent tous une vidéo antérieure, « Vidéo suivante
  conseillée » = n+1 pour 01-24, 25 → Intermédiaire 01. 22 : « Prérequis : le mode Recherche activé… et au moins une
  métrique définie » (bonne précision pour un débutant). 24 : « les imports de fichiers activés » (sans détail d'administration).

### 8. Format et contrôles automatiques
25 × 1920×1080, 30 i/s, H.264 yuv420p, AAC 48 kHz stéréo ; durée totale **4 927,84 s (82:08)** après la 2ᵉ passe (10 : +1,0 s).
`controles.py` relancé après les corrections de la 1ʳᵉ passe : voir [`debutant/controles_apres_qa.md`](debutant/controles_apres_qa.md)
(résultat dans la section suivante).

**Résultat de `controles.py` (après les corrections) : 0 écart** sur les 62 vidéos (fichiers, doublons, titres, format,
sonie, miniature, carte de fin, fin, liens, prérequis, renvois : OK). Débutant : 25/25/25 (fichiers / entrées JSON /
miniatures) ; −16,7 à −15,9 LUFS ; fin 1,70-1,82 s après la dernière parole ; image à 1 s = miniature PNG (21 : écart
1,40 avec la nouvelle miniature) ; dernière image = carte officielle (écart 0,58-0,59). Les fichiers
`integration/controles.md` et `controles.json` réécrits par le script ont été restaurés (hors périmètre) ; la copie est
dans `debutant/controles_apres_qa.*` (ses liens relatifs visent `integration/`).

---

# Détails par vidéo corrigée

## 10 — Personnaliser un graphique (457,63 → 458,63 s)
- **Tic à 0:33,37** : bouffée de 20 ms à −30 dBFS (33,365-33,385) entre deux silences numériques, au milieu de « Où sont
  les réglages ? » (jonction de deux répliques sans fondu). Intervalle 33,350-33,395 rendu muet (`muet.py` : son seul
  réencodé AAC 192k stéréo, image copiée). `clics.py` : 0 ensuite ; −16,2 LUFS inchangé.
- **Fin** : le récapitulatif « En résumé » ajoute sa 5ᵉ puce (« Tableaux : mini barres et mise en forme conditionnelle »,
  non dite par la voix) à 455,75 s ; elle n'était pleine que 0,43 s avant le fondu vers la carte (456,43-456,77) : un
  éclair illisible. Image à 4 puces (455,70) tenue jusqu'au fondu, fondu refait depuis cette image vers la carte
  officielle, mêmes instants (`geler_avant_carte.py`, son copié). Contrôle : images identiques avant 455,69 s et sur la
  carte (écart 0,01), durée 457,63 s.
  (Instants de la 1ʳᵉ passe ; après la 2ᵉ passe, tout ce qui suit 4:55 est décalé de +1,0 s.)
- **Plage de l'axe Y, 2ᵉ passe (demande du chef d'orchestre) : passage refilmé.** Avant : 4:52-5:01, la voix dit « Sans la
  plage automatique, vous fixez vous-même le minimum et le maximum. Pratique pour comparer deux graphiques. » pendant
  que les deux axes passent à 0-100 et que **toutes les barres plafonnent** (≈ 5,7 s) : un graphique cassé pour un
  débutant (piège 5 du RETEX R4 : la prise montrait les champs Min / Max sans y toucher).
  - **Scénario** (`projets/customize-your-charts/scenes.js`, partie « axes ») : après l'interrupteur, survol de Min sur
    « minimum », clic dans Max et saisie de **30000** sur « maximum » (au-dessus du meilleur mois, ≈ 23 000 €), validation
    à la perte du focus (sans Tab, qui sélectionnait « Linéaire »), puis retour à la plage automatique sur
    « graphiques », comme avant (la question est sauvegardée en plage automatique : le tableau de bord final ne change
    pas). Instants relatifs à l'interrupteur (0 ; +2,3 ; +3,2 ; +5,7 s), calés sur la voix de la vidéo publiée.
  - **Prise** : Metabase **v0.65.8.1** (`mirror.gcr.io/metabase/metabase:latest`, R4 : 0.65.8, même interface),
    `configurer_metabase.py`, `preparer_donnees.py --reset`, **compte neuf** (`nouvel_utilisateur.py`), test `--debug`
    puis `--record` des scènes attente → axes (le passage dépend des réglages faits en parties 1 à 4), Xvfb 2400×1488 ;
    rendu `composer.py --debut 266 --fin 281` avec le zoom du projet (×1,4, même cadrage).
  - **Raccord** (`remplacer_plage.py`) : images 8847-9017 de la vidéo publiée (294,90-300,60 s) remplacées par les images
    186-353 de la nouvelle prise ; à l'image d'entrée, prise et vidéo publiée sont identiques (écart moyen 0,08 / 255) ;
    à la sortie, le curseur est au même endroit (sur l'interrupteur) que dans la vidéo publiée juste avant le retour à
    l'automatique. L'image « axe 0-30 000 € » (prise 326) est tenue 1,1 s de plus : le nouvel axe reste lisible
    **≈ 2,6 s** (299,0-301,6 s) au lieu de 1,6 s ; 1,0 s de silence insérée à 301,60 s, dans la pause entre
    « graphiques. » et « Sauvegarder. » (silence numérique). Après le raccord, image = vidéo publiée décalée d'exactement
    30 images (écart 0,08 à la bonne image, 1,5-5,8 aux voisines) : voix et image restent synchrones.
  - **Contrôles** : planche à 2 images/s 294-302,5 s (interrupteur 294,9 ; Min 297,0 ; saisie 298,2-298,5 ; nouvel axe
    299,0 ; retour à l'automatique 301,6 ; dézoom) ; trajets courts et calmes (0,5-0,6 s, arrêt avant chaque clic) ;
    −16,2 LUFS, stéréo, 0 tic ; 458,63 s (image) / 458,64 s (son) ; fin 1,76 s après la dernière parole, carte officielle
    inchangée ; logo : seul le vrai motif ; plus long blanc de voix à cet endroit 4,1 s (301,0-305,1 s : retour à
    l'automatique, dézoom, trajet vers « Sauvegarder », visibles).
  - **Écart (mineur)** : tant que la plage est fixe, Metabase applique la même plage (0-30 000) aux **deux** axes : la
    courbe Commandes (axe de droite, ≤ 400) est écrasée en bas, ses étiquettes restent lisibles. Pas de réglage séparé
    pour l'axe de droite dans cette version. Entre l'interrupteur et la saisie (≈ 4 s), les barres sont à 0-100 : c'est
    l'état réel de Metabase avant de taper une borne, pendant « vous fixez vous-même le minimum et le maximum ».

## 21 — Documents (217,70 s, inchangée)
- **Miniature** refaite avec le dessin de `habiller.py` (`changer_miniature.py`, qui importe `miniature()` de
  `outils/montage/habiller.py`) : titre « Les documents / Metabase » (au lieu de « Les documents Metabase / créer,
  enrichir, partager », dessiné en petits caractères pour tenir sur deux lignes), vignette = image publiée à 132,3 s (le
  document « Point ventes du trimestre » : titre, texte, graphique « Achats par catégorie », section « Comment paient
  nos clients ? ») au lieu de l'éditeur de question assombri. PNG 1280×720 remplacé ; dans la vidéo, 0-2,5 s refaits
  (miniature 2,1 s + fondu 0,4 s vers la 1ʳᵉ image, comme `habiller.py`), la suite ré-encodée `-crf 17` à l'identique
  (écart d'image 0,00-0,02 après 2,55 s), son copié.
- À reporter si besoin par le chef d'orchestre : `titre_miniature` de `_refontes/documents-metabase-debutant/fiche.json`
  et `_refontes/titres_miniatures.json` (« Les documents\nMetabase », vignette 129,8 s de la vidéo non habillée) —
  non modifiés ici (hors périmètre).

# Ce qui a été vérifié sans changement
- 01-09, 11-20, 22-25 : transcription complète, début et fin habillés, logo, son ; planches complètes de 22 et 24.
- Les constats de la QA précédente ([`maj_debutant/qa-globale.md`](../maj_debutant/qa-globale.md)) restent valables :
  rien de nouveau dans les 21 vidéos d'origine hors habillage (le corps des vidéos n'a pas changé depuis).

## Pour RETEX (à fusionner par le chef d'orchestre)
- Refilmer un passage d'une vidéo déjà retouchée (ralentis, habillage) sans tout refaire : prise des scènes nécessaires
  (`--scene`), rendu partiel `composer.py --debut/--fin`, raccord à l'image près sur un état identique (écart < 0,1) puis
  décalage de la suite d'un nombre entier d'images, avec le même nombre d'images de silence inséré dans une pause de
  voix ; compter les images des deux côtés (une erreur de 3 images = 0,1 s de désynchronisation).
- Metabase 0.65 : « Plage automatique de l'axe des ordonnées » désactivée → Min / Max 0-100 appliqués aux deux axes ;
  pour montrer le réglage, taper une vraie borne.
- Après habillage, relancer `clics.py` : un tic de jonction (−30 dB, 20 ms) restait dans une livraison de refonte (10).
- Un récapitulatif qui révèle sa dernière puce au moment de la coupe : la puce n'est visible que pendant le fondu ;
  vérifier la dernière image avant le fondu de la carte (`fin_mse.py`), pas seulement la carte.
- Miniature : un `titre_miniature` long (titre + sous-titre) est dessiné en petits caractères par `habiller.py` (taille
  ajustée à la largeur) et détonne dans la playlist ; garder 2-4 mots. `changer_miniature.py` remplace une miniature
  d'une vidéo déjà habillée sans tout refaire.
