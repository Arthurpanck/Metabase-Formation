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

Le tableau détaillé (passage, opération, nouvelle réplique) est dans [RETOUCHES.md](RETOUCHES.md). Les autres vidéos
sont des copies exactes de `videos_fr/`.
