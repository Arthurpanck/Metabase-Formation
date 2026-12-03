# Vidéos FR, version « formation en entreprise »

Copie de `videos_fr/`, retouchée pour un public qui veut **apprendre Metabase**, sans les éléments propres à une
chaîne YouTube ou à un lancement de version. **Les originaux de `videos_fr/` ne sont pas modifiés.**

Les explications sur les fonctions **Pro / Enterprise** sont gardées à dessein dans les playlists Intermédiaire et Avancé
(Bibliothèque, Studio de données, transformations en Python, mentions « avec Metabase Pro »). La playlist **Débutant**
n'en contient plus aucune (voir ci-dessous).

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
  [miniatures/](miniatures/)) et finit sur la même carte « Merci d'avoir regardé ! », au plus 2 s après la dernière parole.
- **Son** : toutes les vidéos sont en stéréo, à −16 LUFS.
- Détail par vidéo (fiche, audit, RETEX) : section « Refonte de décembre 2026 » de [RETOUCHES.md](RETOUCHES.md).

## Playlists

Les 62 vidéos sont rangées en **trois playlists YouTube**, dans l'ordre d'apprentissage, et renommées
`NN - Titre YouTube.mp4` (NN = rang dans la playlist). Le classement, les titres et les descriptions prêtes à coller
sont dans [PLAYLISTS.md](PLAYLISTS.md) et [playlists.json](playlists.json).

| Dossier | Playlist | Vidéos | Durée |
| --- | --- | --- | --- |
| [1-debutant/](1-debutant/) | Débutant | 25 | 82:07 |
| [2-intermediaire/](2-intermediaire/) | Intermédiaire | 20 | 75:22 |
| [3-avance/](3-avance/) | Avancé | 17 | 61:08 |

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
| Nouveautés de Metabase 56 - filtres sur les cartes et les titres | Filtres sur les cartes et les titres | [17 - Filtres sur les cartes et les titres d'un tableau de bord Metabase](1-debutant/17%20-%20Filtres%20sur%20les%20cartes%20et%20les%20titres%20d'un%20tableau%20de%20bord%20Metabase.mp4) |
| Nouveautés de Metabase 51 - regroupement temporel dans les tableaux de bord | Regroupement temporel dans les tableaux de bord | [16 - Regroupement temporel Metabase - un filtre pour changer de période](1-debutant/16%20-%20Regroupement%20temporel%20Metabase%20-%20un%20filtre%20pour%20changer%20de%20p%C3%A9riode.mp4) |
| Nouveautés de Metabase 53 - enregistrer des questions dans les tableaux de bord | Enregistrer des questions dans les tableaux de bord | [14 - Enregistrer une question dans un tableau de bord Metabase](1-debutant/14%20-%20Enregistrer%20une%20question%20dans%20un%20tableau%20de%20bord%20Metabase.mp4) |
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
