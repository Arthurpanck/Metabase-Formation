# Vidéos FR, version « formation en entreprise »

Copie de `videos_fr/`, retouchée pour un public qui veut **apprendre Metabase**, sans les éléments propres à une
chaîne YouTube ou à un lancement de version. **Les originaux de `videos_fr/` ne sont pas modifiés.**

Les explications sur les fonctions **Pro / Enterprise** sont gardées à dessein dans la playlist Intermédiaire (mentions
« avec Metabase Pro »). Les playlists **Débutant** et **Avancé** n'en contiennent plus (voir ci-dessous : Bibliothèque,
Studio de données et transformations en Python retirés de l'Avancé le 2 décembre 2026).

## Mise à jour de la playlist Débutant (décembre 2026)

Après visionnage, la playlist Débutant passe de 25 à **21 vidéos** (détail par vidéo et rapports des sessions :
[maj_debutant/](maj_debutant/), consigne : [maj_debutant/CONSIGNE.md](maj_debutant/CONSIGNE.md)) :

- **Ouverture** : « Metabase en 2 minutes » et « Démo Metabase en 5 minutes » fusionnées en une seule vidéo,
  « Metabase en 3 minutes : des données au tableau de bord partagé » (nouvelle prise, nouvelle voix).
- **Supprimées** : « Graphique en barres épuré » (doublon de « Graphique en barres »), « Filtre booléen sur un tableau de
  bord », « Lien public ».
- **Refaites** : « Trouver ses données » (version communautaire, sans Pro / Enterprise, déplacée en fin de playlist),
  « Graphique en anneau » et « Exporter les données » (en horizontal 1920×1080), « Concepts clés » et « Cartes
  d'indicateurs » (gestes plus lents), « Enregistrer une question dans un tableau de bord » et « Regroupement temporel »
  (nouveau script).
- **Retouchées** : fins coupées après le dernier message, passages trop rapides ralentis (mesure du curseur sur toutes les
  vidéos), « Est » prononcé comme le verbe, plus de mention des expressions personnalisées dans « Poser une question »,
  SSO retiré de « Abonnement », accroche de « Choisir le bon graphique ».
- **Logo** : le motif de points des cartes était inventé ; il est remplacé partout par le vrai logo Metabase.
- **Carte de fin** « Merci d'avoir regardé ! » (logo Metabase) à la fin de chaque vidéo, 1 s après le dernier mot
  (`outils/montage/carte_fin/`).

## Refonte de décembre 2026 (playlist Intermédiaire, puis intégration des trois playlists)

Après visionnage de la playlist Intermédiaire, ses retours vidéo par vidéo ([REFONTE_2026-12.md](REFONTE_2026-12.md) §2)
ont été traités par des sessions de refonte, puis audités ; l'intégration a assemblé les trois playlists (plan :
[_refontes/PLAN_INTEGRATION.md](_refontes/PLAN_INTEGRATION.md), rapport : [integration/RAPPORT.md](integration/RAPPORT.md),
contrôles : [integration/controles.md](integration/controles.md)) :

- **Refaites** : Expressions personnalisées (fusion des anciennes 02 et 03), Modèles (refonte didactique), Tableaux de bord
  interactifs (reprend « Comportement au clic », supprimée), Événements ; **créée** : Personnaliser un graphique (Débutant).
- **Passées en Débutant** : Documents (refaite), Mode Recherche de l'IA (partage ajouté), Importer un fichier Excel ou CSV
  (sans administration) ; **passée en Avancé** : De Power BI à Metabase, en bonus de fin.
- **Remontées ou retouchées** : Fonction if et case (raccourci montré), Graphiques trompeurs (passage dans l'interface),
  Éditeur de colonne calculée (renommée), Comprendre ce qu'est une jointure (renommée, réplique refaite), fins coupées de
  Réutiliser ses agrégations, Jointure sur une expression, Métriques, Combiner des graphiques ; ordre Infobulles, Mettre en
  valeur une barre, Année sur l'autre, Figer.
- **Habillage commun** : chaque vidéo s'ouvre sur sa miniature (titre, pastille de sa playlist ; PNG 1280×720 dans
  [miniatures/](miniatures/)) et finissait sur la même carte « Merci d'avoir regardé ! » (remplacée le 3 décembre par la
  fin animée, voir ci-dessous).
- **Son** : toutes les vidéos sont en stéréo, à −16 LUFS.
- Détail par vidéo (fiche, audit, RETEX) : section « Refonte de décembre 2026 » de [RETOUCHES.md](RETOUCHES.md).

## Fusion du 3 décembre 2026 (refonte de l'Avancé, fin animée)

Deux sessions avaient refait les playlists en parallèle, à partir de deux états différents : la refonte ci-dessus, et une
session « Édition » partie de l'état du 24 novembre (branche `claude/bold-curie-xuhtul`), qui avait traité les retours
sur l'Avancé. La fusion garde la refonte (vidéos auditées et vérifiées) et y apporte le travail de l'Édition
(script : [integration/fusion_edition.py](integration/fusion_edition.py), RETEX §81-86) :

- **Avancé, 12 vidéos** : « Comment Metabase interroge votre base » refondue (blancs coupés, intonations reprises,
  nouvelle partie modèles ou transformations) ; **créée** : « Requêtes SQL : ordre des clauses, CTE, découpage » (n° 03) ;
  **fusionnées** : « Metabot et SQL » (anciennes Metabot + Générer du SQL, sans administration) et « Transformations »
  (anciennes 14 + 15, mode clair, sans Python ni fonction payante) ; **supprimées** : Connecter une base de données,
  Groupes et autorisations, Studio de données, Bibliothèque ; De Power BI à Metabase reste le bonus de fin (n° 12).
- **Débutant, 26 vidéos** : **créée** « Metabot dans Metabase : l'assistant IA qui prend le relais », juste après le mode
  Recherche de l'IA.
- **Intermédiaire** : inchangée (20 vidéos).
- **Fin animée** : toutes les vidéos finissent maintenant sur l'animation du logo Metabase (3,2 s, tirée de la fin de
  « Paramètres SQL » : fond uni puis logo en points), à la place de la carte « Merci d'avoir regardé ! »
  (`outils/montage/ajouter_fin.py --depuis-carte`) ; la miniature d'ouverture est gardée.
- **QA approfondie** des 4 vidéos Avancé apportées (01, 03, 10, 11), une session par vidéo : gestes ralentis, voix
  recalée, 1 bloquant corrigé (01), aucun crédit ElevenLabs ; rapports et écarts restants dans
  [qa-fusion-2026-12/](qa-fusion-2026-12/).
- **Logo** : le faux motif de points restait sur 4 cartes des vidéos apportées (titre et résumé de « Transformations »,
  résumés de « Metabot et SQL » et de Metabot Débutant) : remplacé par le vrai logo (`outils/montage/remplacer_logo.py`).

## Mises à jour du 9 décembre 2026 (fusionnées le 10 décembre)

Cinq sessions ont travaillé en parallèle à partir du même état ; leurs branches sont réunies par
[`integration/fusion_2026-12-10.py`](integration/fusion_2026-12-10.py) (chaque vidéo, miniature et description vient de
la branche qui l'a changée ; ordre, renvois « (Débutant, n° …) », `pourquoi.json` et `renommages.json` recalculés).

- **Débutant 06 (nouvelle place)** : « Importer un fichier Excel ou CSV dans Metabase : préparer ses données » (6:30),
  refaite et avancée de la fin de playlist à juste après « Résumer des données » — [RETEX §91](../docs/RETEX.md).
- **Débutant 16** « Filtres de tableau de bord Metabase : créer, relier et configurer » (5:45 → 7:04) : l'ancienne vidéo
  « Regroupement temporel » y devient une section (tour des 7 types de filtres, puis le filtre « Regroupement
  temporel ») et est **supprimée** — [maj_debutant/filtres-regroupement.md](maj_debutant/filtres-regroupement.md), RETEX §90.
- **Débutant 17** « Filtres Metabase à 3 niveaux : tableau de bord, section, question » (3:27) remplace « Filtres sur les
  cartes et les titres » (1:07) — [projet](../projets/filtres-tableau-section-question/README.md), RETEX §89.
- **Intermédiaire 01** « Expressions personnalisées » (7:13 → 7:18) : « trois types d'expressions personnalisées, trois
  endroits dans l'éditeur » (voix et diapositive) —
  [rapport](_refontes/expressions-personnalisees/retouche_trois_types.md), RETEX §87.
- **Intermédiaire 05** « Comprendre ce qu'est une jointure » (3:30 → 5:38) : section « types de jointure » (motion
  design + démo Metabase) — [rapport](_refontes/types-de-jointures/RAPPORT.md), RETEX §88.
- Débutant : 26 → **25 vidéos** ; les autres vidéos ne changent que de numéro.

## Déplacement du 14 décembre 2026 : le mode Recherche passe en Intermédiaire

Relecture de l'enchaînement des 57 vidéos : « Mode Recherche de Metabase : l'IA explique une hausse, et on partage »
s'appuyait sur deux notions vues seulement en Intermédiaire (les métriques, n° 08, et les événements, n° 20), et
l'événement « Nouvelle grille tarifaire » qu'elle superpose est celui que la vidéo Événements crée. Elle passe de
**Débutant 22 à Intermédiaire 21**, juste après Événements :
[`integration/deplacer_recherche_2026-12-14.py`](integration/deplacer_recherche_2026-12-14.py).

- Ouverture de la vidéo (2,5 premières secondes) et miniature refaites avec la pastille « Intermédiaire » (2 points) ;
  le reste de l'image est réencodé à l'identique (PSNR moyen 63,7 dB), le son est copié tel quel.
- « À voir avant » : Métriques (Intermédiaire 08) et Événements (Intermédiaire 20).
- Débutant : 25 → **24 vidéos** (Metabot, Trouver ses données, Raccourcis : 23 → 25 deviennent 22 → 24) ;
  Intermédiaire : 20 → **21 vidéos**.
- Fiches retouchées le même jour, vidéos inchangées ([`integration/retouches_fiches_2026-12-14.py`](integration/retouches_fiches_2026-12-14.py)) :
  lien vers l'article Metabase sur Markdown (Débutant 14, qui montre une carte de texte en Markdown) ; « Empiler les séries » distingué des barres empilées (Intermédiaire 13) ;
  « À voir avant » corrigés pour Intermédiaire 17 (Personnaliser un graphique), Avancé 11 (Metabase et votre base,
  Requêtes SQL) et Avancé 12 (+ Tableaux de bord interactifs) ; renvoi « Vous venez de Power BI ? » dans Débutant 01 et 02.
  Reste ouvert : Débutant 07 annonce un PDF à télécharger, sans lien dans la fiche.
- Transcriptions de l'audio livré des 57 vidéos : [`integration/transcriptions_2026-12-14/`](integration/transcriptions_2026-12-14/).
  Écart repéré : **Intermédiaire 06** contient encore la démo de la constante « 1 = 1 », retirée du projet 048 le
  10 décembre (RETEX §93) mais pas reportée dans cette playlist.

## Playlists

Les 57 vidéos sont rangées en **trois playlists YouTube**, dans l'ordre d'apprentissage, et renommées
`NN - Titre YouTube.mp4` (NN = rang dans la playlist). Le classement, les titres et les descriptions prêtes à coller
sont dans [PLAYLISTS.md](PLAYLISTS.md) et [playlists.json](playlists.json).

| Dossier | Playlist | Vidéos | Durée |
| --- | --- | --- | --- |
| [1-debutant/](1-debutant/) | Débutant | 24 | 87:20 |
| [2-intermediaire/](2-intermediaire/) | Intermédiaire | 21 | 82:15 |
| [3-avance/](3-avance/) | Avancé | 12 | 53:53 |

Les anciens noms (`… - FR (doublage Clémence).mp4`) figurent dans le tableau de PLAYLISTS.md ; [RETOUCHES.md](RETOUCHES.md)
renvoie chaque vidéo retouchée vers son fichier actuel.

## Ce qui a été retiré

- **Versions et nouveautés** : « Nouveautés de Metabase 54 », « Depuis Metabase 56 », « Une pépite, arrivée avec Metabase 51 »,
  « Désormais… », cartes de titre « Nouveau dans Metabase 53 / 56 », « Nouveautés de Metabase 55 ».
- **Appels à l'action YouTube** : « un pouce », « abonnez-vous », « en commentaire », « lien en description »,
  « à bientôt dans la prochaine vidéo », écrans de fin « Abonnez-vous ».
- **Voix de l'éditeur** : « Chez Metabase, nous sommes ravis… », « Nous avons hâte de voir… », « faites-nous part de vos retours ».
- **Offre Metabase Cloud** : bonus Google Sheets (réservé au Cloud) de la vidéo CSV, « avec une offre Metabase Cloud… ».
- **Renvoi vers une vidéo qui n'existe pas** : « Intégrer : une vidéo y sera consacrée ».

## Comment

Retouche légère des vidéos déjà rendues, avec `outils/montage/retoucher.py`, sans refaire la prise :

- **couper** : le passage est retiré (image et son) quand l'image ne bouge pas ; sinon seule la voix est retirée et
  l'image reste, avec un court silence ;
- **remplacer** : nouvelle réplique de Clémence (ElevenLabs `eleven_v4`, même voix), calée au même instant et au même
  volume ; si elle est nettement plus courte et que l'image est fixe, l'excédent est retiré ;
- **masquer / incruster** : texte « Abonnez-vous » effacé des écrans de fin, cartes de titre et de section
  régénérées avec le même code et les mêmes polices, sans version ; les 9 écrans de fin au gabarit YouTube (rond et
  cadres vides) remplacés par une carte « Merci d'avoir regardé ! » avec le logo.

## Vidéos retouchées

67 vidéos : **31 retouchées**, 36 copiées à l'identique depuis `videos_fr/`. Le détail (passage, opération, nouvelle
réplique, durée avant → après) est dans [RETOUCHES.md](RETOUCHES.md) ; la liste des retouches demandées dans
[retouches.json](retouches.json).

Six vidéos ont été **renommées** lors de la retouche (titre sans version), puis toutes ont pris leur titre de playlist :

| Avant (`videos_fr/`) | Après (retouche) | Fichier actuel |
| --- | --- | --- |
| Nouveautés de Metabase 54 - éditeur d'expressions et nouvelles fonctions | L'éditeur d'expressions et ses fonctions | [02 - Éditeur de colonne calculée Metabase - fonctions et autocomplétion](2-intermediaire/02%20-%20%C3%89diteur%20de%20colonne%20calcul%C3%A9e%20Metabase%20-%20fonctions%20et%20autocompl%C3%A9tion.mp4) |
| Nouveautés de Metabase 55 - de nouvelles façons de visualiser | Modifier et combiner les graphiques d'un tableau de bord | [18 - Combiner des graphiques dans un tableau de bord Metabase](2-intermediaire/18%20-%20Combiner%20des%20graphiques%20dans%20un%20tableau%20de%20bord%20Metabase.mp4) |
| Nouveautés de Metabase 56 - filtres sur les cartes et les titres | Filtres sur les cartes et les titres | [17 - Filtres Metabase à 3 niveaux - tableau de bord, section, question](1-debutant/17%20-%20Filtres%20Metabase%20%C3%A0%203%20niveaux%20-%20tableau%20de%20bord,%20section,%20question.mp4) |
| Nouveautés de Metabase 51 - regroupement temporel dans les tableaux de bord | Regroupement temporel dans les tableaux de bord | [16 - Filtres de tableau de bord Metabase - créer, relier et configurer](1-debutant/16%20-%20Filtres%20de%20tableau%20de%20bord%20Metabase%20-%20cr%C3%A9er,%20relier%20et%20configurer.mp4) |
| Nouveautés de Metabase 53 - enregistrer des questions dans les tableaux de bord | Enregistrer des questions dans les tableaux de bord | [15 - Enregistrer une question dans un tableau de bord Metabase](1-debutant/15%20-%20Enregistrer%20une%20question%20dans%20un%20tableau%20de%20bord%20Metabase.mp4) |
| Améliorations des visualisations | Figer les lignes et séparer les séries | [13 - Figer lignes et colonnes, séparer les séries dans Metabase](2-intermediaire/13%20-%20Figer%20lignes%20et%20colonnes,%20s%C3%A9parer%20les%20s%C3%A9ries%20dans%20Metabase.mp4) |

## Contrôles faits

- Transcription Whisper de chaque passage retouché dans la vidéo finale : aucun des mots visés (version, nouveauté,
  abonnez-vous, pouce, commentaire, description, Metabase Cloud…) n'est plus entendu, et chaque nouvelle réplique est reconnue.
- Volume : −16 LUFS sur toutes les vidéos, comme avant ; chaque nouvelle réplique est calée au niveau de la phrase qu'elle remplace.
- Images vérifiées aux points de coupe, sur les cartes de titre et de section corrigées et sur les écrans de fin.
- Glossaire : les phrases réécrites n'ajoutent aucun avertissement (`glossaire.py verifier`).

## Écarts connus

- Là où l'image bougeait, la voix est retirée mais l'image reste : court silence de 0,7 à 3 s (001, 007, 027, 033, 036,
  054, 077, 082).
- Les mentions « Pro / Enterprise » sont volontairement conservées dans les playlists Intermédiaire et Avancé ; la playlist
  Débutant n'en contient plus aucune (mise à jour de décembre 2026).
