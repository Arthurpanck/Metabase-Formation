# Mise à jour de la playlist Débutant (`videos_fr_entreprise/1-debutant/`)

Retours de l'utilisateur, vidéo par vidéo, après visionnage de la playlist Débutant. Les **instants cités sont ceux des
fichiers actuels de `videos_fr_entreprise/1-debutant/`** (pas ceux de `script_fr.json`, qui précèdent les retouches).
Le travail est réparti en 8 sessions parallèles ; une session d'intégration (chef d'orchestre) assemble le tout.

## Règles communes à toutes les sessions

1. Lire `CLAUDE.md`, `docs/PROCEDURE.md`, `docs/PIEGES.md`, `docs/ENVIRONNEMENT.md`, `videos_fr_entreprise/README.md`
   et `docs/RETEX.md` §76-77 (retouche légère, `outils/montage/retoucher.py`).
2. **Ne toucher qu'aux fichiers de sa tâche.** Ne pas modifier `PLAYLISTS.md`, `playlists.json`, `README.md`,
   `RETOUCHES.md`, `retouches.json` de `videos_fr_entreprise/`, ni `docs/RETEX.md`, ni renommer/supprimer d'autres
   vidéos : l'intégration s'en charge. Écrire à la place un **rapport** `videos_fr_entreprise/maj_debutant/<tache>.md`
   (format plus bas). Un outil de `outils/` ne peut évoluer que de façon générique (le noter dans le rapport).
3. **Sortie vidéo** : remplacer le fichier concerné **à la même place et sous le même nom** dans
   `videos_fr_entreprise/1-debutant/` (l'intégration renumérote). Format : 1920×1080, 30 i/s, H.264 yuv420p
   (`libx264 -preset medium -crf 17`), AAC 48 kHz, −16 LUFS intégré comme les autres. **Pas de carte de fin** : la vidéo
   s'arrête ≈ 1 s après le dernier mot (l'intégration ajoute ensuite partout la carte « Merci d'avoir regardé ! » avec le
   vrai logo Metabase). Pas de long silence en fin ni de blanc sans voix au début.
4. **Voix** : Clémence, ElevenLabs `eleven_v4`, API REST via le proxy (clé injectée, voir `docs/ENVIRONNEMENT.md` et
   `outils/doublage/`). Une réplique par génération, tester la voix sur une réplique avant d'en lancer plusieurs,
   télécharger immédiatement, **ne jamais relancer une génération pour « réessayer »**. Blocage ElevenLabs (crédits,
   voix désactivée) : s'arrêter et le dire dans le rapport, ne pas contourner.
5. **Terminologie** : tout nouveau texte FR passe `outils/i18n/glossaire.py verifier … --ecran` à **0 bloquant** avant
   la génération de la voix. L'écran fait foi.
6. **Prise Metabase** (si la tâche demande de refilmer) : compte neuf + `preparer_donnees.py --reset` avant chaque prise,
   Xvfb `:99 -screen 0 2400x1488x24`, image `mirror.gcr.io/metabase/metabase` si Docker Hub répond 429. Instants =
   vidéo d'origine (ou nouvelle voix pour une création) ; ne jamais compenser à la main, `composer.py` recale.
7. **Lisibilité des actions** (demande récurrente de l'utilisateur) : un humain doit pouvoir suivre chaque geste. Le
   curseur se déplace calmement (≥ 0,6 s par trajet, pause ≈ 0,4 s avant chaque clic), jamais deux actions sans que la
   voix ou un temps d'arrêt les sépare. Si l'original va trop vite, ralentir l'action et/ou ajouter une phrase qui la
   décrit.
8. **Vérifier visuellement** : images extraites aux points de coupe, au début, à la fin et dans chaque passage refait ;
   transcription Whisper du résultat (aucun mot retiré encore audible, chaque nouvelle réplique reconnue).
9. **Git** : partir de la branche `claude/charming-shannon-pidryf`, travailler et pousser sur la branche indiquée
   dans la consigne de la session (`git push -u origin <branche>`). Ne pas committer `travail/`, `*.mkv`, `debug/`,
   `session.txt`, `fresh_user.txt`, `ids.json`. Les fichiers de projet modifiés (`projets/<slug>/scenes.js`,
   `script_fr.json`, `config.json`…) sont committés. Pas de pull request.

## Format du rapport `videos_fr_entreprise/maj_debutant/<tache>.md`

```
# <tache> — <titre court>
Fichier livré : videos_fr_entreprise/1-debutant/<nom>.mp4  (durée avant → après, résolution)
## Ce qui a été fait            (liste : passage, opération, nouvelle réplique mot pour mot)
## Contrôles                    (images vérifiées, transcription, LUFS, glossaire)
## Écarts connus                (ce qui n'a pas pu être fait et pourquoi)
## Pour RETEX                   (ce qui est nouveau et réutilisable ; 5 lignes max)
## Proposition de titre / description YouTube   (seulement si le sujet ou le contenu change)
```

## Tâches (numéros = rang actuel dans `1-debutant/`)

### S1 `ouverture` — vidéos 01 et 02 → une seule vidéo d'ouverture, particulièrement soignée
01 « Metabase en 2 minutes » (projet `metabase-en-2-min`) et 02 « Démo Metabase en 5 minutes » (projet
`metabase-demo-see-metabase-in-action-in-5-mins`, rendu actuel en **1710×1080**, à corriger) font doublon. L'utilisateur
trouve la 02 plus didactique, mais l'objectif est un **aperçu rapide**, et c'est la toute première vidéo : elle doit
**marquer le coup**. Décision du chef d'orchestre : **une seule vidéo d'ouverture**, qui garde le fil narratif de la 02
(une histoire : la boutique, une question, une carte, un tableau de bord, le partage) mais resserrée à **≈ 3 min
(3 min 30 au plus)**, en reprenant les meilleurs moments de la 01 (changer de visualisation en un clic, graphiques
interactifs : zoom sur une période, clic sur une barre). Retirer ce qui ralentit un débutant (configuration du compte,
détour SQL ou le réduire à une phrase, « Intégrer »). Rythme vif mais lisible (règle 7), 1920×1080, intro et fin nettes.
Livrer sous le nom du fichier 01 (`01 - Metabase en 2 minutes - la visite express de l'outil.mp4` peut être renommé en
`01 - <nouveau titre>.mp4`) et **supprimer le fichier 02** (`git rm`). Proposer titre et description.

### S2 `concepts` — vidéo 03 « Concepts clés » (projet `metabase-concepts`)
Entre **2:30 et 2:50** la souris va beaucoup trop vite, on ne voit pas les actions. Ralentir ce passage (nouvelle prise
de ce passage, ou ralenti propre) et/ou ajouter une ou deux répliques qui décrivent ce qui se passe, pour qu'un humain
suive. Vérifier le reste de la vidéo selon la règle 7 et traiter tout autre passage aussi rapide.

### S3 `anneau` — vidéo 11 « Graphique en anneau en moins de 45 s » (projet `how-to-build-a-donut-chart-in-less-than-45-seconds`)
Actuellement au format court **vertical 1080×1920** : la refaire en **horizontal 1920×1080** comme les autres (nouvelle
prise en paysage, mêmes répliques adaptées si besoin), lisible selon la règle 7.

### S4 `export` — vidéo 21 « Exporter les données d'un tableau de bord » (projet `how-to-download-data-from-metabase-dashboards`)
Format vertical 1080×1920 : **la refaire intégralement en horizontal 1920×1080**. L'explication est bonne : garder le
fond du propos. Lisible selon la règle 7.

### S5 `kpi` — vidéo 14 « Cartes d'indicateurs » (projet `kpi-cards`, création originale)
À remonter légèrement : les clics vont extrêmement vite et ne sont pas toujours lisibles, **surtout à partir de 0:40**
(la souris se déplace beaucoup trop vite). Refaire la prise avec des gestes plus lents (règle 7), recaler sur la voix
(ajouter du temps ou une courte réplique si nécessaire).

### S6 `enregistrer` — vidéo 16 « Enregistrer une question dans un tableau de bord » (projet `new-in-metabase-53-save-questions-in-dashboards`)
Remonter la vidéo **avec un nouveau script** : on ne comprend pas où ça va, on parle de « fonction » sans dire laquelle,
la vidéo ne dit pas à quoi elle sert ; le sens est là mais organisé de façon étrange. Reprendre les éléments qui marchent
le mieux et faire une **nouvelle proposition** : dire d'emblée le problème (des collections encombrées de questions qui
ne servent qu'à un tableau de bord), la solution (enregistrer la question directement dans le tableau de bord), la
montrer pas à pas, puis le rangement automatique d'une collection ; conclusion d'une phrase. Aucune mention de version
ni de « nouveauté ». Nouvelle voix, nouvelle prise calée sur la voix. Proposer titre et description.

### S7 `regroupement` — vidéo 19 « Regroupement temporel » (projet `new-in-metabase-51-add-time-grouping-to-your-dashboards`)
Refaire **partiellement** : au début on ne comprend pas de quoi on parle. Ajouter des explications au début : de quelle
fonctionnalité il s'agit (le filtre « Regroupement temporel » d'un tableau de bord) et ce qu'elle apporte : manipuler
les données de type date de façon précise, avec des regroupements déjà disponibles (jour, semaine, mois, trimestre,
année), **sans se casser la tête avec des colonnes calculées supplémentaires** ni dupliquer les questions. Montrer
l'avant / après si possible. Garder la suite qui fonctionne. Proposer titre et description si le contenu change.

### S8 `retouches` — retouches légères (sans refaire de prise, `retoucher.py`)
- **04 « Trouver ses données »** (`how-to-explore-data-in-metabase`) : de **2:00 à 2:10** la voix parle de Metabase Pro
  (modèles vérifiés) → retirer. À partir de **6:12** et jusqu'à la fin, la voix parle à nouveau de Pro / Enterprise
  (collection officielle, analyses d'utilisation) alors que ce qu'on voit semble accessible en version communautaire :
  vérifier sur l'image ce qui est montré ; reformuler la voix si la fonction affichée est bien communautaire, sinon
  couper le passage. Aucune mention Pro / Enterprise ne doit rester. Garder une conclusion courte. (L'intégration
  déplacera cette vidéo plus loin dans la playlist.)
- **05 « Poser une question »** (`how-to-ask-a-question-in-the-query-builder`) : couper à **4:01** (blanc trop long
  après). Ne plus parler des **expressions personnalisées** (réplique « L'« Expression personnalisée » : pour une autre
  vidéo. » et toute autre mention) : retirer la voix, l'image peut rester.
- **06 « Filtrer des données »** (`how-to-filter-data`) : l'opérateur « Est » est prononcé comme le point cardinal (l'est
  / l'ouest) au lieu du verbe (« il est », [ɛ]). Régénérer dans ElevenLabs les répliques concernées avec une graphie qui
  force [ɛ] (par ex. tester une graphie phonétique sur **une** réplique, vérifier l'absence de [st] final à l'oreille et
  au spectre — sifflante 4-8 kHz — avant les autres). Couper à partir de **5:15** (gros blanc ensuite).
- **08 « Choisir le bon graphique »** (`choose-the-best-chart`) : au début, **5 s sans voix** → faire commencer la voix
  tout de suite (couper l'image fixe ou avancer/ajouter une réplique d'accroche). La réplique « Eh oui, je sais ! On y
  reviendra. » (≈ 0:12) ne fait pas naturel → remplacer par une phrase naturelle ou la retirer. Couper à partir de
  **4:38**.
- **09 « Graphique en barres »** (`creating-bar-charts`) : couper à partir de **4:40**.
- **12 « Camembert lisible »** (`how-to-create-better-pie-charts`) : couper après **1:45**.
- **13 « Tableau croisé dynamique »** (`pivot-tables`) : couper à partir de **1:56**.
- **15 « Créer un tableau de bord »** (`how-to-create-a-dashboard`) : supprimer les **5 dernières secondes**.
- **20 « Filtres sur les cartes et les titres »** : couper à partir de **0:55**.
- **23 « Abonnement… PDF »** (`whats-in-metabase-63-dashboard-subscriptions-get-pdf-attachments`) : supprimer la partie
  sur le **SSO** à partir de **0:48** (garder « À vous d'essayer ! » si elle s'enchaîne proprement).
- **25 « Raccourcis clavier »** (`new-in-metabase-55-keyboard-shortcuts-everywhere`) : retirer **10 s** de vidéo (choisir
  les passages les moins utiles : attente, répétition, fin) sans casser la compréhension.
- Vérifier aussi la fin de **07**, **17** et **24** : couper tout blanc final de plus d'≈ 1 s.

## Intégration (chef d'orchestre, après les 8 sessions)
Suppressions : 02 (fusionnée dans 01), 10 (doublon de 09), 18 (filtre booléen), 22 (lien public). Nouvel ordre :
la 05 devient 03, la 04 « Trouver ses données » part en fin de playlist (avant les raccourcis clavier). Carte de fin
« Merci d'avoir regardé ! » avec le vrai logo Metabase ajoutée à toutes les vidéos ; fins resserrées. Mise à jour de
`PLAYLISTS.md`, `playlists.json`, `README.md`, `RETOUCHES.md`, `docs/RETEX.md`. QA finale.

## Vague 2 (lancée après les premières livraisons)

Mêmes règles communes (1 à 9). Branches `claude/debutant-<tache>`, rapport `videos_fr_entreprise/maj_debutant/<tache>.md`.
Chaque vidéo n'est confiée qu'à une seule session : ne modifier aucune autre vidéo.

**Logo Metabase.** Le vrai logo est le motif `["..o..", "xooox", "xxoxx", "xoxox", "xooox", "..o.."]` **sans damier**
(x = plein : bleu sur fond clair, blanc sur fond bleu ; o = pâle). L'ancien motif inventé (`"ooxoo", "oxooo"…` en
damier) est faux ; il reste dans des vidéos déjà rendues (cartes de titre, cartes de section, logo en fondu de fin, carte
récapitulative). Corrigé dans `composer.py` (`LOGO_METABASE`) et dans les `cartes.py` / `carte_intro.py` des projets
(commit 9a39e0d). Logo officiel complet (points + mot « Metabase ») : `outils/montage/carte_fin/logo_metabase.svg`.
Correction d'une vidéo déjà rendue sans nouvelle prise : incrustation (`retoucher.py`, `incrustations`) d'un patch
redessiné au même endroit, même taille, même fond (ombre et dégradé compris, voir RETEX §76), avec les mêmes fondus.

**Audit de lisibilité** (règle 7) : relever pour chaque vidéo les passages où le curseur traverse l'écran en moins de
≈ 0,5 s, où deux clics s'enchaînent à moins de ≈ 0,8 s sans que la voix les décrive, ou où un menu s'ouvre et se ferme
trop vite pour être lu (relevé à 10 images/s minimum, position du curseur par différence d'images). Corriger **seulement**
les passages réellement trop rapides : nouvelle prise du passage (projet `scenes.js`, recalage `composer.py`), ou image
figée / ralenti propre + courte réplique Clémence qui décrit le geste. Ne pas toucher à ce qui est déjà lisible. Lister
dans le rapport chaque passage relevé, la décision et la mesure avant / après.

- **V2-1 `trouver`** — vidéo 04 « Trouver ses données » (`how-to-explore-data-in-metabase`) : nouvelle prise complète,
  version communautaire, **aucun élément Pro / Enterprise ni à l'image ni dans la voix** (pas de collection « Analyses
  d'utilisation », pas de modèles vérifiés, pas de collection officielle), gestes lisibles. Repartir de la version livrée
  par S8 (voix déjà sans Pro, voir `maj_debutant/retouches.md`). Cette vidéo passera en fin de playlist Débutant (avant
  les raccourcis clavier) : supposer que le spectateur sait déjà poser une question et créer un tableau de bord ; on peut
  resserrer (viser 5 min au plus). Garder la palette de commandes (Ctrl+K) en bonne place.
- **V2-2 `audit-a`** — audit de lisibilité + logos : vidéos 05, 06, 07, 08.
- **V2-3 `audit-b`** — audit de lisibilité + logos : vidéos 09, 12, 13, 15.
- **V2-4 `audit-c`** — audit de lisibilité + logos : vidéos 17, 20, 23, 24, 25 (la 24 finit sur une carte « Merci de
  votre attention ! » à l'ancien logo : la garder si la voix y est dite, mais avec le bon logo ; ou la couper après la
  dernière phrase utile si l'intégration ajoute la carte « Merci d'avoir regardé ! » juste après).
- **V2-5 `qa-a`** — QA indépendante des vidéos déjà refaites 11 (anneau), 19 (regroupement temporel), 21 (export) :
  regarder chaque vidéo en entier (planches à 2 images/s + transcription), vérifier règle 7, logo, voix (naturelle, sans
  mention de version / nouveauté / YouTube, terminologie à l'écran), raccords, début et fin. Corriger soi-même ce qui est
  net et local ; signaler le reste. Le projet et les rapports des sessions S3, S4, S7 sont dans le dépôt.

Vague 3 (à la livraison de 01, 03, 16) : QA indépendante de la vidéo d'ouverture, QA de 03 / 14 / 16, puis QA globale
de la playlist assemblée.
