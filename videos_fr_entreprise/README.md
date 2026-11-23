# Vidéos FR, version « formation en entreprise »

Copie de `videos_fr/`, retouchée pour un public qui veut **apprendre Metabase**, sans les éléments propres à une
chaîne YouTube ou à un lancement de version. **Les originaux de `videos_fr/` ne sont pas modifiés.**

Les explications sur les fonctions **Pro / Enterprise** sont gardées à dessein (Bibliothèque, Studio de données,
transformations en Python, mentions « avec Metabase Pro »).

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
  régénérées avec le même code et les mêmes polices, sans version.

## Vidéos retouchées

67 vidéos : **26 retouchées**, 41 copiées à l'identique depuis `videos_fr/`. Le détail (passage, opération, nouvelle
réplique, durée avant → après) est dans [RETOUCHES.md](RETOUCHES.md) ; la liste des retouches demandées dans
[retouches.json](retouches.json).

Six vidéos sont **renommées** (titre sans version) :

| Avant (`videos_fr/`) | Après |
| --- | --- |
| Nouveautés de Metabase 54 - éditeur d'expressions et nouvelles fonctions | L'éditeur d'expressions et ses fonctions |
| Nouveautés de Metabase 55 - de nouvelles façons de visualiser | Modifier et combiner les graphiques d'un tableau de bord |
| Nouveautés de Metabase 56 - filtres sur les cartes et les titres | Filtres sur les cartes et les titres |
| Nouveautés de Metabase 51 - regroupement temporel dans les tableaux de bord | Regroupement temporel dans les tableaux de bord |
| Nouveautés de Metabase 53 - enregistrer des questions dans les tableaux de bord | Enregistrer des questions dans les tableaux de bord |
| Améliorations des visualisations | Figer les lignes et séparer les séries |

## Contrôles faits

- Transcription Whisper de chaque passage retouché dans la vidéo finale : aucun des mots visés (version, nouveauté,
  abonnez-vous, pouce, commentaire, description, Metabase Cloud…) n'est plus entendu, et chaque nouvelle réplique est reconnue.
- Volume : −16 LUFS sur toutes les vidéos, comme avant ; chaque nouvelle réplique est calée au niveau de la phrase qu'elle remplace.
- Images vérifiées aux points de coupe, sur les cartes de titre et de section corrigées et sur les écrans de fin.
- Glossaire : les phrases réécrites n'ajoutent aucun avertissement (`glossaire.py verifier`).

## Écarts connus

- Là où l'image bougeait, la voix est retirée mais l'image reste : court silence de 0,7 à 3 s (001, 007, 027, 033, 036,
  054, 077, 082).
- Neuf écrans de fin gardent le gabarit YouTube (rond et cadres vides), sans texte d'appel : 028, 032, 037, 045, 048,
  049, 054, 055, 057.
- Les mentions « Pro / Enterprise » sont volontairement conservées.
