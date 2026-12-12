# « Relier un filtre de tableau de bord à une question SQL » allégée + regroupement temporel (session C3, 12 décembre 2026)

Rang final proposé : **Avancé 07** (remplace l'Avancé 08 actuelle du même titre). Titre conservé, miniature inchangée.
Livrable : `video.mp4` (habillée, **5:17**, 317,9 s ; avant 6:39) ; `video_non_habillee.mp4` (313,9 s, pour un
rehabillage) ; `fiche.json`.

## Ce qui a changé

| Demande | Fait |
|---|---|
| Raccourcir l'introduction par remontage, rappel d'une ou deux phrases avec renvoi aux deux vidéos précédentes | 0:00-0:58 de la livrée retirés (constructeur de requêtes, « Metabase n'analyse pas le SQL », message de la carte SQL, carte « deux familles »). Remplacés par la carte animée d'origine (source 43,6-55,0), **retitrée « Deux façons de filtrer en SQL »** par incrustation, et deux répliques : « Pour relier un filtre de tableau de bord à une question SQL, il faut une variable dans la requête. » / « Deux façons : le filtre de champ et le paramètre simple, vus dans les deux vidéos précédentes. Voyons comment chacun se branche sur le tableau de bord. » Les cartes apparaissent sur leur nom. Puis directement la requête terminée et r1 (16 s de contenu au lieu de 58) |
| Garder la comparaison filtre de champ / paramètre simple côté tableau de bord et le « quand choisir » | réglages côté tableau de bord gardés (filtres proposés, liste complète, sélecteur de date et opérateur « Mois et année », « Date unique », une seule valeur, cartes déconnectées et reliées), la carte « Sur de vraies colonnes de la base », le « Bref… », « Mais parfois… » et le récapitulatif animé. **Écriture des deux requêtes et réglage de leurs variables coupés** (≈ 1 min 30, déjà vus en 05 et 06 ; demande de la session parente après la 1ʳᵉ livraison) : chaque requête est montrée terminée, image tenue pendant un raccord (r1 « D'abord, une question SQL à deux filtres de champ, reliés à leurs colonnes. » ; r2 « Puis la même avec deux paramètres simples : plan en texte, created en date. »), puis son enregistrement dans le tableau de bord |
| Section « Regroupement temporel » (prise neuve, compte neuf, Metabase actuel) | **vérifiée possible dans v0.65.9.4** (interface et API) et filmée : diapositive « Changer l'échelle de temps » (style de la carte animée d'origine) puis tableau de bord « Suivi des commandes » : question SQL `{{periode}}` par mois ; crayon → « Regroupement temporel » → « Connecter à » → « Période » → « Valeur par défaut » « Mois » → « Sauvegarder » → « Trimestre » → « Année ». Syntaxe de la variable non réexpliquée (renvoi « vue dans la vidéo sur les filtres de champ ») |
| Renvoi vers la suivante « Extraits SQL » (08) | réplique finale sur la carte « Regroupement temporel » : « Et pour changer l'échelle de temps : un filtre « Regroupement temporel », relié à une variable du même type, avec une valeur par défaut. Prochaine vidéo : les extraits SQL. » puis « À bientôt ! » d'origine |
| Titre conservé + fiche.json | titre inchangé, `fiche.json` (description refaite : regroupement temporel, valeur par défaut) |

**Fait nouveau vérifié, montré et dit** (s5) : un filtre de tableau de bord relié mais **vide** envoie une valeur nulle ;
la variable de regroupement temporel rend alors la colonne brute (une ligne par commande : courbe plate à 1 sur des
dates à la minute), et la valeur par défaut « Mois » de la question n'est pas appliquée. Vu à l'écran pendant les essais,
confirmé par l'API (`value: null` → `"orders"."created_at" AS periode` ; sans paramètre → `DATE_TRUNC('month', …)`).

**Cohérence avec les sessions parallèles** (messages de C1 et C2) :
- « Deux types de variables SQL » était faux (Metabase a aussi Texte, Nombre, Date, Booléen, Regroupement temporel,
  Table, et la vidéo montre elle-même le regroupement temporel) : titre de la carte d'ouverture incrusté « Deux façons de
  filtrer en SQL » (même feuille de style, fond compensé de 1,7 niveau) ; « Deux façons : » (13 caractères, une
  génération) greffé à la place de « Deux types : » (intro) et de « Deux types de variables. » (récapitulatif d'origine).
- Un filtre de champ fonctionne aussi dans une CTE (« Alias de table et de champ », vidéo 05) : « sur une CTE ou une
  union » retiré de la voix d'origine ; il reste « Mais parfois, impossible de relier le filtre à une colonne précise,
  par exemple : » sur l'image d'origine d'une UNION de questions enregistrées (valeurs calculées, pas de vraie colonne),
  puis « Place alors aux paramètres SQL simples » (avancée de 0,4 s pour ne pas laisser 4 s de blanc).

**Resserrage** : en plus de l'écriture des requêtes, 5 temps morts où image et son sont figés retirés (aucun pixel
modifié hors caret, coupe entre deux images identiques). Quatre blancs de 5 à 6 s hérités, sur des gestes continus (ralentis par l'audit A5),
comblés par quatre répliques courtes qui disent ce qu'on voit : « Le voici dans la liste. », « Je sauvegarde, puis
j'ouvre le filtre. », « Ce changement déconnecte la carte : je la relie, puis je sauvegarde. » (comportement réel de
0.65.6.2, visible, jusque-là non expliqué), « L'autre carte aussi : je la relie, puis je sauvegarde. »

## Plan de la vidéo (instants de `video.mp4`)

| Sortie | Image (source = livrée) | Voix |
|---|---|---|
| 0:00 | miniature (habillage) | — |
| 0:02,5 | carte animée d'origine, titre incrusté « Deux façons de filtrer en SQL » | **i1, f1, i2** |
| 0:18,5 | requête 1 terminée (source 101,55, tenue 5,4 s) puis enregistrement et filtres de champ au tableau de bord, jusqu'à 195,8 | **r1**, origine + **g4, g1, g2** |
| 1:58,0 | carte « Sur de vraies colonnes », « Mais parfois… par exemple : » (UNION), 198,2-210,6 ; « sur une CTE ou une union » muet | origine (« Place alors… » avancée de 0,4 s) |
| 2:10,1 | requête 2 terminée (source 259,5, tenue) puis paramètres simples au tableau de bord, 259,5-352,95 (coupes 294,1 → 296,9, 331,0 → 333,9, 340,1 → 342,0) | **r2**, origine + **g3** |
| 3:40,7 | diapositive « Changer l'échelle de temps » (titre, puis carte « Regroupement temporel ») | **s1** |
| 3:46,8 | section filmée (v0.65.9.4) : 3 zooms et un panoramique | **s2-s8** |
| 4:26,6 | récapitulatif animé d'origine 355,62-390,9 | origine (dès 354,52), **f1** à la place de « Deux types de variables » |
| 5:02,0 | carte « Regroupement temporel » en fondu par-dessus le récapitulatif | **e1** |
| 5:13,0 | « À bientôt ! » d'origine, puis fin animée commune (habillage) | origine |

## Répliques nouvelles (Clémence `i21CEl4V2LyRfaESBSjO`, `eleven_v4`, API REST, une génération chacune)

| id | texte | car. |
|---|---|---|
| i1 | Pour relier un filtre de tableau de bord à une question SQL, il faut une variable dans la requête. | 98 |
| i2 | Deux types : le filtre de champ et le paramètre simple, vus dans les deux vidéos précédentes. Voyons comment chacun se branche sur le tableau de bord. (« Deux types : » non utilisé, remplacé par f1) | 150 |
| s1 | Une variable peut aussi changer l'échelle de temps d'une carte : c'est le regroupement temporel. | 96 |
| s2 | Sur ce tableau de bord, une question SQL compte les commandes par mois, grâce à une variable de regroupement temporel, vue dans la vidéo sur les filtres de champ. | 162 |
| s3 | En mode édition, j'ajoute un filtre « Regroupement temporel ». | 62 |
| s4 | Sur la carte SQL, je le connecte à la variable « Période ». | 59 |
| s5 | Je lui donne « Mois » comme valeur par défaut : sans valeur, la carte ne serait plus regroupée du tout. | 103 |
| s6 | Je sauvegarde. | 14 |
| s7 | Je choisis « Trimestre » : la carte regroupe les commandes par trimestre. | 73 |
| s8 | Puis « Année ». | 15 |
| e1 | Et pour changer l'échelle de temps : un filtre « Regroupement temporel », relié à une variable du même type, avec une valeur par défaut. Prochaine vidéo : les extraits SQL. | 172 |
| g1 | Je sauvegarde, puis j'ouvre le filtre. | 38 |
| g2 | Ce changement déconnecte la carte : je la relie, puis je sauvegarde. | 68 |
| g3 | L'autre carte aussi : je la relie, puis je sauvegarde. | 54 |
| g4 | Le voici dans la liste. | 23 |
| f1 | Deux façons : | 13 |
| r1 | D'abord, une question SQL à deux filtres de champ, reliés à leurs colonnes. | 75 |
| r2 | Puis la même avec deux paramètres simples : plan en texte, created en date. | 75 |

**1 350 caractères (plafond 1 200, relevé à 1 350 par la session parente pour r1 et r2), 18 générations, aucune
relance** (test d'abord sur s4). Les « » ne sont pas envoyés (≈ 1 320 caractères facturés). Glossaire : `glossaire.py verifier script_nouveau.json storyboard_nouveau.json
--ecran travail/c3/ecran --glossaire i18n/metabase-v0.65.9.4/fr.json` → **0 bloquant** avant chaque génération
(`glossaire_nouveau.md` ; glossaire extrait de l'image filmée v0.65.9.4 dans `i18n/metabase-v0.65.9.4/` ; lien
`i18n/actuel` laissé sur v0.65.9.2 pour ne pas gêner les sessions parallèles).
Whisper medium : texte reconnu ; homophones « Mois / moi », « relie / relis ». f1 isolé est entendu « De façon » par
Whisper medium (« Deux façons » par small) ; en contexte, medium entend « Deux façons » aux deux endroits ; sa voyelle
ressemble le plus (corrélation spectrale 0,84) au « Deux » initial de i2. Une greffe « Deux » (de i2) + « façons »
(de f1) a été essayée et rejetée (entendue « De toute façon »).

## Contrôles (vidéo finale)
- Sonie −16,1 LUFS, crête −1,4 dBFS (vidéo de 5:17) (gain +0,45 dB et limiteur avant habillage) ; stéréo, 1920×1080, 30 i/s.
- `silencedetect` −40 dB : aucun blanc ≥ 3,7 s.
- Whisper medium par fenêtres : tout le texte, dans l'ordre (la transcription d'un seul bloc saute des phrases).
- Jonctions : planches autour de chacune ; coupes de resserrage entre images identiques (différences limitées au caret).
- Section : cadre identique au pixel près à la prise d'origine (même viewport, dpr, fenêtre, fond).
- Habillage : `habiller.py --mode contenu --vignette 111.5` ; miniature identique à l'actuelle (écart moyen 0,38 niveau) ;
  image figée de fin = carte « Regroupement temporel » complète.

## QA indépendante (sous-agent Opus 5.5, effort high, sans mes conclusions)
**1ʳᵉ passe** (`qa/QA.md`) : 0 bloquant, 4 à corriger, 9 mineurs.

| Constat | Suite |
|---|---|
| 1. Pas de respiration (0,15 s) avant la partie nouvelle | `geler_apres` 0,7 s sur la dernière démo |
| 2. e1 sur un récapitulatif qui ne montre que deux cartes | carte « Regroupement temporel » en fondu pendant e1, jusqu'à la fin |
| 3. Saut de curseur au début de la section, pendant le fondu | segment `section` : début 0,3 s et 0,3 s d'image tenue |
| 4. ≈ 1 min 50 de création des deux questions SQL, déjà vue en 05 et 06 (« à arbitrer ») | d'abord gardé (plafond atteint), puis **coupé** à la demande de la session parente (plafond relevé de 150 caractères) : requêtes montrées terminées, raccords r1 et r2 qui rappellent ce que la suite utilise (filtres de champ reliés aux colonnes ; plan déclaré en texte) |
| 5. Dézoom puis rezoom d'affilée (« Connecter à » → « Valeur par défaut ») | un seul zoom avec panoramique |
| 8. Résultat « Année » visible ≈ 1 s | `geler_apres` 0,7 s sur la section |
| 6, 7, 9-13 (titre seul 8 s, débit des répliques nouvelles, fond vide hérité du récapitulatif, libellés « Colonne à filtrer » / « Connecter à » selon la version, formulation des cartes, infobulle, « je le relie » d'origine 1,6 s avant le geste) | laissés (mineurs ou hérités) |

**2ᵉ passe** sur la vidéo corrigée (`qa/QA2.md`, avant la coupe des requêtes) : 0 bloquant, 2 à corriger, 6 mineurs ; aucune régression, aucune
affirmation contredite par l'écran, incrustation invisible, greffes au même niveau (±1,4 dB).

| Constat | Suite |
|---|---|
| A1. L'ancien titre réapparaît en fantôme pendant le fondu vers la démo (superposition posée après le fondu) | titre incrusté dans un extrait prérendu de la carte (`travail/c3/carte_titre.mp4`, `monter.py extraire`) : plus de superposition |
| A2. Bande de fond de 106 px à droite en fin de panoramique | point d'arrivée du panoramique 1508 → 1290, section rendue à nouveau |
| m. 30 ms de « variables » après « Deux façons : » | silence prolongé jusqu'à 364,45 s |
| m. « De façon » entendu dans 2 passes Whisper sur 4 ; « Par exemple : » suivi de 3,7 s ; « Mois » cliqué 1,5 s après le mot ; titre seul 8 s ; fond vide hérité | laissés (en contexte, Whisper medium et small entendent « Deux façons » aux deux endroits sur la vidéo finale) |

**3ᵉ passe**, ciblée sur les jonctions après la coupe des requêtes (`qa/QA3.md`) : livrable, 0 bloquant, 1 à corriger,
6 mineurs. Corrigé : au raccord r2, le curseur partait vers « Sauvegarder » et la fenêtre s'ouvrait pendant la réplique
→ image tenue jusqu'à la fin de r2 (reprise 2,5 s après, le geste part 0,25 s après la réplique). Mineurs laissés :
« paramètres simples » deux fois en 4 s, type de « plan » lisible seulement par l'icône, fondu du gros plan sur l'UNION.
La suite reste compréhensible sans les passages coupés (« colonne Plan », « déclaré en texte » préparés par r1 et r2).

## Écarts connus
- Deux versions de Metabase dans la même vidéo : démos d'origine 0.65.6.2 (« Tableau de bord des comptes », base
  SQLite), section 0.65.9.4 (base d'exemple copiée dans PostgreSQL). Même cadre et même thème.
- Démos d'origine sans zoom (audit A5) ; la section nouvelle en a.
- Images tenues 5,4 et 6,5 s sur les requêtes terminées pendant r1 et r2 (le curseur reprend ensuite vers
  « Sauvegarder » ; pour r2, après la fin de la réplique).
- « Par exemple : » suivi de 3,6 s de l'UNION montrée sans être nommée (ancienne mention « CTE ou union » retirée).

## Refaire
```bash
cp "videos_fr_entreprise/3-avance/08 - Relier un filtre de tableau de bord à une question SQL Metabase.mp4" travail/c3/livree.mp4
# section : voir regroupement/README.md (prise + rendu -> travail/c3/section.mp4)
A=projets/how-to-set-up-dashboard-filters-for-sql-queries/allegee
python3 $A/diapos.py && python3 $A/monter.py extraire && python3 $A/monter.py specs && python3 $A/monter.py rendre
ffmpeg -i travail/c3/remonte.mp4 -c:v copy -af "volume=0.45dB,alimiter=limit=0.85:level=disabled" -c:a aac -b:a 192k travail/c3/remonte_n.mp4
python3 outils/montage/habiller.py travail/c3/remonte_n.mp4 --titre $'Relier un filtre\nà une question SQL' --playlist Avancé \
        --mode contenu --vignette 111.5 --sortie $A/video.mp4
```

## Outils modifiés (génériques, RETEX §113)
- `outils/montage/habiller.py` : en mode « contenu », l'image figée ne commence pas avant la dernière image qui diffère
  de l'image finale (+ 0,5 s) ; un fondu d'apparition lent échappait à la détection de mouvement.
- `outils/montage/remonter.py` : superposition commençant à 0 opaque dès la 1re image (un fondu d'entrée à un instant
  négatif faisait échouer ffmpeg) ; correctif couleur de `origin/claude/filtres-types` appliqué tel quel (RETEX §104).
- `outils/enregistrement/moteur.js` : `M.cur` (position connue du curseur) exposé aux scénarios.

## Rôles
Chef d'orchestre (Opus 5.5) : analyse, texte, prise, montage. QA indépendante : sous-agent Opus 5.5, effort high (2 passes).
