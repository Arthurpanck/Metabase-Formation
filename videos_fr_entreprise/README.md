# Vidéos FR, version « formation en entreprise »

Copie de `videos_fr/`, retouchée pour un public qui veut **apprendre Metabase**, sans les éléments propres à une
chaîne YouTube ou à un lancement de version. **Les originaux de `videos_fr/` ne sont pas modifiés.**

Playlist Avancé (décembre 2026) : seules les fonctions disponibles dans notre Metabase sont montrées, sans mention
d'édition (Community, Pro, Enterprise, Cloud).

## Playlists

Les 63 vidéos sont rangées en **trois playlists YouTube**, dans l'ordre d'apprentissage, et renommées
`NN - Titre YouTube.mp4` (NN = rang dans la playlist). Le classement, les titres et les descriptions prêtes à coller
sont dans [PLAYLISTS.md](PLAYLISTS.md) et [playlists.json](playlists.json).

| Dossier | Playlist | Vidéos | Durée |
| --- | --- | --- | --- |
| [1-debutant/](1-debutant/) | Débutant | 26 | 70:55 |
| [2-intermediaire/](2-intermediaire/) | Intermédiaire | 26 | 77:35 |
| [3-avance/](3-avance/) | Avancé | 11 | 43:17 |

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

## Refonte de décembre 2026

À la demande de l'utilisateur, 4 sessions parallèles (une par chantier), intégrées ensuite ici (RETEX §78-82) :

| Vidéo | Ce qui a changé |
| --- | --- |
| Avancé 01 « Comment Metabase interroge votre base » | blancs resserrés (74 s retirées, 7:12 → 6:45), répliques à l'intonation étrange refaites, **nouvelle partie modèles vs transformations** sur le schéma, avec démonstration filmée |
| Avancé 03 « Requêtes SQL dans Metabase : ordre des clauses, CTE, découpage » | **création** (6:30) : ordre d'écriture et d'exécution, requête pas à pas, CTE face aux sous-requêtes, méthode de découpage |
| Débutant 25 « Metabot dans Metabase : l'assistant IA qui prend le relais » | **création** (2:45), tournage avec Metabot réel : découvrir Metabase, regroupement et filtre dans l'éditeur graphique, colonne personnalisée, graphique |
| Avancé 10 « Metabot et SQL dans Metabase » | fusion des anciennes 09 (partie SQL) et 10, **sans la partie admin** ni mention d'édition, refilmée en mode clair (3:01) |
| Avancé 11 « Transformations Metabase » | fusion des anciennes 14 (jusqu'à 2:15) et 15, **refilmée en mode clair** (3:02), sans Python ni fonctions payantes |
| Retirées | Connecter une base de données, Groupes et autorisations, Studio de données, Bibliothèque |
| Toutes | animation de fin commune (logo en points) à la place des longs silences de fin |

Écarts connus de ces vidéos : fiche `LIVRAISON.md` de chaque projet (`projets/how-metabase-works-with-your-database/refonte/`,
`projets/sql-ordre-cte-decoupage/`, `projets/metabot-debutant/`, `projets/metabot-sql-avance/`, `projets/transformations-avance/`).

## Fin commune (animation du logo)

Toutes les vidéos se terminent par la même animation de 3,2 s, tirée de « Paramètres SQL » (7:10,6 → 7:13,8) :
fond uni `#ECF5FA`, puis logo Metabase en points. Elle remplace les longs silences de fin (jusqu'à 11 s).
Outil : `outils/montage/ajouter_fin.py` (coupe ~0,9 s après la dernière parole, fondu de 0,4 s ; `--coupe` /
`--image` quand une ancienne carte de fin apparaissait sous ou après la dernière phrase : Débutant 12, 18, 20 ;
Intermédiaire 04, 07 — carte « Abonnez-vous » oubliée —, 21). Jonctions contrôlées à l'image sur les 58 vidéos.

## Vidéos retouchées

67 vidéos : **31 retouchées**, 36 copiées à l'identique depuis `videos_fr/`. Le détail (passage, opération, nouvelle
réplique, durée avant → après) est dans [RETOUCHES.md](RETOUCHES.md) ; la liste des retouches demandées dans
[retouches.json](retouches.json).

Six vidéos ont été **renommées** lors de la retouche (titre sans version), puis toutes ont pris leur titre de playlist :

| Avant (`videos_fr/`) | Après (retouche) | Fichier actuel |
| --- | --- | --- |
| Nouveautés de Metabase 54 - éditeur d'expressions et nouvelles fonctions | L'éditeur d'expressions et ses fonctions | [04 - Éditeur d'expressions Metabase - formatage, fonctions, autocomplétion](2-intermediaire/04%20-%20Éditeur%20d'expressions%20Metabase%20-%20formatage,%20fonctions,%20autocomplétion.mp4) |
| Nouveautés de Metabase 55 - de nouvelles façons de visualiser | Modifier et combiner les graphiques d'un tableau de bord | [21 - Combiner des graphiques dans un tableau de bord Metabase](2-intermediaire/21%20-%20Combiner%20des%20graphiques%20dans%20un%20tableau%20de%20bord%20Metabase.mp4) |
| Nouveautés de Metabase 56 - filtres sur les cartes et les titres | Filtres sur les cartes et les titres | [20 - Filtres sur les cartes et les titres d'un tableau de bord Metabase](1-debutant/20%20-%20Filtres%20sur%20les%20cartes%20et%20les%20titres%20d'un%20tableau%20de%20bord%20Metabase.mp4) |
| Nouveautés de Metabase 51 - regroupement temporel dans les tableaux de bord | Regroupement temporel dans les tableaux de bord | [19 - Regroupement temporel - un tableau de bord Metabase par mois ou année](1-debutant/19%20-%20Regroupement%20temporel%20-%20un%20tableau%20de%20bord%20Metabase%20par%20mois%20ou%20année.mp4) |
| Nouveautés de Metabase 53 - enregistrer des questions dans les tableaux de bord | Enregistrer des questions dans les tableaux de bord | [16 - Enregistrer une question dans un tableau de bord Metabase](1-debutant/16%20-%20Enregistrer%20une%20question%20dans%20un%20tableau%20de%20bord%20Metabase.mp4) |
| Améliorations des visualisations | Figer les lignes et séparer les séries | [17 - Figer lignes et colonnes, séparer les séries dans Metabase](2-intermediaire/17%20-%20Figer%20lignes%20et%20colonnes,%20séparer%20les%20séries%20dans%20Metabase.mp4) |

## Contrôles faits

- Transcription Whisper de chaque passage retouché dans la vidéo finale : aucun des mots visés (version, nouveauté,
  abonnez-vous, pouce, commentaire, description, Metabase Cloud…) n'est plus entendu, et chaque nouvelle réplique est reconnue.
- Volume : −16 LUFS sur toutes les vidéos, comme avant ; chaque nouvelle réplique est calée au niveau de la phrase qu'elle remplace.
- Images vérifiées aux points de coupe, sur les cartes de titre et de section corrigées et sur les écrans de fin.
- Glossaire : les phrases réécrites n'ajoutent aucun avertissement (`glossaire.py verifier`).

## Écarts connus

- Là où l'image bougeait, la voix est retirée mais l'image reste : court silence de 0,7 à 3 s (001, 007, 027, 033, 036,
  054, 077, 082).
- Les mentions « Pro / Enterprise » sont volontairement conservées.
