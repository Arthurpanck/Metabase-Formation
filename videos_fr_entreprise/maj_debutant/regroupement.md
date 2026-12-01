# regroupement — Regroupement temporel : explication au début, avant / après
Fichier livré : videos_fr_entreprise/1-debutant/19 - Regroupement temporel - un tableau de bord Metabase par mois ou année.mp4  (35,9 s → 61,4 s, 1920×1080, 30 i/s, H.264 yuv420p crf 17, AAC 48 kHz, −16,5 LUFS)

## Ce qui a été fait
Vidéo **entièrement refilmée** (Metabase 0.65.8 en français, compte neuf + `--reset`), parce que les plans ajoutés au début
devaient avoir le même rendu que la suite. Nouvelle voix Clémence pour toute la vidéo (`eleven_v4`, API REST, 11 générations,
≈ 840 caractères ; 2 clips découpés à leurs silences sans nouveau crédit → 14 répliques). Le déroulé de la démonstration
d'origine est gardé (changer d'unité, puis ajouter le filtre), mais les gestes sont ralentis (règle 7 : trajets ≥ 0,6 s,
pause de 0,4 s sur la cible avant chaque clic, chaque unité tombe sur le mot qui la nomme).

| Passage | Image (nouvelle prise) | Réplique, mot pour mot |
|---|---|---|
| 0,1-6,2 s : sujet | tableau de bord « Aperçu e-commerce » **sans** filtre | « Changer la période de tout un tableau de bord, d'un seul clic : c'est le rôle du filtre « Regroupement temporel ». » |
| 6,7-11,5 s : **avant** | survol d'une barre : l'infobulle affiche « août 2027 » | « Sans lui, chaque carte reste figée sur son regroupement : ici, par mois. » |
| 12,2-18,5 s : **avant** | coupe vers la collection « Ventes » : « Chiffre d'affaires par année / mois / semaine / trimestre », survolées une à une | « Pour voir le trimestre ou l'année, il faudrait dupliquer chaque question, ou ajouter des colonnes personnalisées. » |
| 19,4-24,2 s : **après** | coupe vers le même tableau de bord **avec** le filtre « Regroupement temporel: Mois » ; survol du filtre | « Avec ce filtre, plus besoin de copies : il regroupe les dates de toutes les cartes à la fois. » |
| 25,5-30,8 s | menu ouvert, survol Jour, Semaine, Mois, Trimestre, Année au rythme de la voix | « Les regroupements sont déjà prêts : jour, semaine, mois, trimestre, année… » |
| 31,2-34,2 s | clic « Trimestre », toutes les cartes passent en trimestres | « Je choisis « Trimestre » : toutes les cartes suivent. » |
| 34,8-42,3 s | « Année », puis « Semaine », défilement jusqu'au tableau croisé et retour | « Puis « Année », » / « ou « Semaine » : » / « barres, courbes, tableaux croisés, tout change d'un coup. » (une génération découpée en 3) |
| 43,2-48,8 s : **comment** | coupe vers le tableau de bord sans filtre : crayon, entonnoir, « Regroupement temporel » | « Pour l'ajouter, modifiez le tableau de bord, puis ajoutez un filtre « Regroupement temporel ». » |
| 49,2-54,2 s | « Sélectionner… » → « Created At: Mois », puis « Connexion automatique » | « Choisissez la date d'une carte : » / « « Connexion automatique » relie les autres. » (une génération découpée en 2) |
| 54,5-56,7 s | « Sauvegarder » | « Sauvegardez : le filtre est prêt. » |
| 56,9-60,1 s : conclusion | Trimestre puis Année sur le tableau de bord qu'on vient d'équiper ; fin à 61,4 s (≈ 1,3 s après le dernier mot, sans carte ni fondu de fin) | « Une seule question par indicateur, quelle que soit la période. » |

Retiré : « Une fonction bien pratique ! », « Vos tableaux de bord découpent tout par mois ou par trimestre ? », « un filtre de
temps fait basculer… » (formulations floues), « À bientôt ! ». Le filtre du tableau de bord « après » s'appelle désormais
« Regroupement temporel » (avant : « Intervalle de temps ») : un seul nom dans toute la vidéo, celui que la partie
« comment » crée. « Colonnes calculées » est dit « colonnes personnalisées », le nom Metabase (« Colonne personnalisée »).

Fichiers de projet modifiés (`projets/new-in-metabase-51-add-time-grouping-to-your-dashboards/`) : `scenes.js` (réécrit,
instants dans le tableau `T`), `script_fr.json`, `sous_titres_fr.json` (contrôle, non incrustés), `config.json` (départ sur le
tableau de bord B, durée 61,4 s, `sans_bulle_url`, pas de fondu de fin), `preparer_donnees.py` (filtre de A renommé,
collection « Ventes » avec 4 copies), `anchors_reference.json`, `raw_reference.t0`, `README.md`. `outils/` non modifié.
`videos_fr/` non modifié (sa version 37,5 s reste celle de l'original).

## Contrôles
- Test à vide `--debug --explore` TERMINÉ deux fois ; prise 2 TERMINÉ (prise 1 : bulle d'URL de Chrome au survol des
  questions et chargement visible à une coupe → `sans_bulle_url`, pause de 0,6 s après chaque chargement de coupe).
- Images vérifiées : planches à ≈ 30 instants (début, chaque coupe à ±0,1 s, chaque survol / clic, menus, connexion,
  sauvegarde, fin) ; infobulle « août 2027 » lisible, liste « Ventes » lisible, menu Minute → Année, « Connexion automatique »
  et confirmation, dernière image = tableau de bord en vue Année.
- Transcription Whisper `small` de la vidéo livrée : les 14 répliques reconnues dans l'ordre, aucun mot de l'ancienne voix
  (« pépite », « bien pratique », « Désormais », « bientôt »).
- Volume : −16,5 LUFS intégré (`ebur128`). Format : 1920×1080, 30 i/s, H.264 yuv420p, AAC 48 kHz, 61,40 s.
- Glossaire (glossaire Metabase **v0.65.8**, extrait dans cette session) : `glossaire.py verifier … --ecran` à **0 bloquant**
  sur `script_fr.json` et sur `sous_titres_fr.json`, avant la génération de la voix.
- Voix : réplique 1 générée et transcrite seule avant les 10 autres ; aucune génération relancée.

## Écarts connus
- Une image (33 ms) de chargement aux coupes de 19,05 s et 42,95 s (page encore vide) : limite du recalage
  (`composer.py` ignore deux ancres à moins de 0,05 s ; le chargement est comprimé sur 0,052 s).
- Squelettes gris ≈ 0,6 s après chaque changement d'unité (comme l'original), et au dernier changement (60,1-60,7 s).
- « Puis « Année », ou « Semaine » » : le clic sur « Semaine » arrive ≈ 0,4 s après le mot (il faut rouvrir le menu entre les deux).
- Metabase **0.65.8** (les autres vidéos de la playlist sont en 0.65.6.x) : pas d’écart constaté sur ces écrans par rapport à la version précédente de la vidéo.
- Glossaire `i18n/metabase-v0.65.8/fr.json` extrait ici et committé (comme les autres versions) ; le lien partagé
  `i18n/actuel` n'est pas modifié (il pointe toujours vers la version précédente).
- Durée nettement plus longue (61,4 s au lieu de 35,9 s) : à reporter dans `PLAYLISTS.md` / `playlists.json` à l'intégration.

## Pour RETEX
- `composer.py` ignore une ancre à moins de `ecart_ancres_min` (0,05 s) de la précédente : la paire `anchor(t-0.04)` /
  `anchor(t)` autour d'un `goto` (PIÈGES v25, v66) **étire le chargement** jusqu'à l'ancre suivante (page blanche filmée).
  Écart d'au moins 0,052 s, plus une pause de 0,6 s après le rendu avant `anchor(t)` (retard de capture).
- Refonte d'un début obscur : annoncer le sujet (nom du filtre) dès la 1ʳᵉ phrase, puis avant (copies de la question dans
  une collection, faciles à créer par l'API) / après (même tableau de bord avec le filtre) / comment.
- Une génération qui énumère des valeurs cliquées (« Puis Année, ou Semaine : … ») se découpe à ses silences
  (`silencedetect -40 dB, 0,12 s`) pour que chaque mot tombe sur son clic, sans crédit.

## Proposition de titre / description YouTube
Titre (66 caractères) : **Regroupement temporel Metabase : un filtre pour changer de période**

```text
Un seul filtre « Regroupement temporel » fait passer tout un tableau de bord Metabase au jour, à la semaine, au mois, au trimestre ou à l'année.

Dans cette vidéo :
• Avant : des cartes figées par mois, des questions copiées pour chaque période
• Après : un filtre « Regroupement temporel », des regroupements de dates déjà prêts
• Barres, courbes, tableaux croisés : toutes les cartes changent d'un coup
• Ajouter le filtre : modifier le tableau de bord, choisir la date, « Connexion automatique »
• Une seule question par indicateur, sans colonne personnalisée en plus

À voir avant : « Filtres de tableau de bord Metabase : créer, relier et configurer » (Débutant, n° 17)
Vidéo suivante conseillée : « Filtres sur les cartes et les titres d'un tableau de bord Metabase » (Débutant, n° 20)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/dashboards/filters

#Metabase #TableauDeBord #Filtres
```
