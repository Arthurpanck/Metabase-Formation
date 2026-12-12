# « Relier un filtre de tableau de bord à une question SQL » allégée + regroupement temporel (session C3, 12 décembre 2026)

Rang final proposé : **Avancé 07** (remplace l'Avancé 08 actuelle du même titre). Titre conservé, miniature inchangée.
Livrable : `video.mp4` (habillée, **6:32**, 392,5 s ; avant 6:39) ; `video_non_habillee.mp4` (388,5 s, pour un
rehabillage) ; `fiche.json`.

## Ce qui a changé

| Demande | Fait |
|---|---|
| Raccourcir l'introduction par remontage, rappel d'une ou deux phrases avec renvoi aux deux vidéos précédentes | 0:00-0:58 de la livrée retirés (constructeur de requêtes, « Metabase n'analyse pas le SQL », message de la carte SQL, carte « deux familles »). Remplacés par la carte animée d'origine (source 43,6-55,0), **retitrée « Deux façons de filtrer en SQL »** par incrustation, et deux répliques : « Pour relier un filtre de tableau de bord à une question SQL, il faut une variable dans la requête. » / « Deux façons : le filtre de champ et le paramètre simple, vus dans les deux vidéos précédentes. Voyons comment chacun se branche sur le tableau de bord. » Les cartes apparaissent sur leur nom. Puis directement « D'abord, une question SQL. » (16 s de contenu au lieu de 58) |
| Garder la comparaison filtre de champ / paramètre simple côté tableau de bord et le « quand choisir » | démos d'origine gardées (liste complète, sélecteur de date et opérateur « Mois et année », type à déclarer, « Date unique », une seule valeur), la carte « Sur de vraies colonnes de la base », le « Bref… », « Mais parfois… » et le récapitulatif animé |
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

**Resserrage** : 7 temps morts où image et son sont figés retirés de la démo (15,9 s ; aucun pixel modifié hors caret,
coupe entre deux images identiques). Quatre blancs de 5 à 6 s hérités, sur des gestes continus (ralentis par l'audit A5),
comblés par quatre répliques courtes qui disent ce qu'on voit : « Le voici dans la liste. », « Je sauvegarde, puis
j'ouvre le filtre. », « Ce changement déconnecte la carte : je la relie, puis je sauvegarde. » (comportement réel de
0.65.6.2, visible, jusque-là non expliqué), « L'autre carte aussi : je la relie, puis je sauvegarde. »

## Plan de la vidéo (instants de `video.mp4`)

| Sortie | Image (source = livrée) | Voix |
|---|---|---|
| 0:00 | miniature (habillage) | — |
| 0:02,5 | carte animée d'origine, titre incrusté « Deux façons de filtrer en SQL » (titre seul tenu, puis les deux cartes) | **i1, f1, i2** (sans « Deux types ») |
| 0:18,5 | démo filtres de champ 58,4-195,8 (coupe 88,2 → 90,65) | origine + **g4, g1, g2** |
| 2:33,3 | carte « Sur de vraies colonnes », « Mais parfois », démo paramètres simples 198,2-352,95 (coupes 244,3 → 246,4, 257,6 → 258,9, 294,1 → 296,9, 331,0 → 333,9, 340,1 → 342,0 ; « sur une CTE ou une union » muet) | origine + **g3** |
| 4:57,2 | diapositive « Changer l'échelle de temps » (titre, puis carte « Regroupement temporel ») | **s1** |
| 5:03,4 | section filmée (v0.65.9.4) : 3 zooms et un panoramique | **s2-s8** |
| 5:43,2 | récapitulatif animé d'origine 355,62-390,9 | origine (dès 354,52 : `son_avant`), **f1** à la place de « Deux types de variables » |
| 6:18,5 | carte « Regroupement temporel » en fondu par-dessus le récapitulatif | **e1** |
| 6:29,5 | « À bientôt ! » d'origine, puis fin animée commune (habillage) | origine |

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

**1 200 caractères (plafond 1 200, atteint), 16 générations, aucune relance** (test d'abord sur s4). Les « » ne sont pas
envoyés (≈ 1 170 caractères facturés). Glossaire : `glossaire.py verifier script_nouveau.json storyboard_nouveau.json
--ecran travail/c3/ecran --glossaire i18n/metabase-v0.65.9.4/fr.json` → **0 bloquant** avant chaque génération
(`glossaire_nouveau.md` ; glossaire extrait de l'image filmée v0.65.9.4 dans `i18n/metabase-v0.65.9.4/` ; lien
`i18n/actuel` laissé sur v0.65.9.2 pour ne pas gêner les sessions parallèles).
Whisper medium : texte reconnu ; homophones « Mois / moi », « relie / relis ». f1 isolé est entendu « De façon » par
Whisper medium (« Deux façons » par small) ; en contexte, medium entend « Deux façons » aux deux endroits ; sa voyelle
ressemble le plus (corrélation spectrale 0,84) au « Deux » initial de i2. Une greffe « Deux » (de i2) + « façons »
(de f1) a été essayée et rejetée (entendue « De toute façon »).

## Contrôles (vidéo finale)
- Sonie −16,1 LUFS, crête −1,4 dBFS (gain +0,45 dB et limiteur avant habillage) ; stéréo, 1920×1080, 30 i/s.
- `silencedetect` −40 dB : aucun blanc ≥ 3,7 s (le plus long : 3,67 s, après « par exemple : »).
- Whisper medium par fenêtres : tout le texte, dans l'ordre (la transcription d'un seul bloc saute des phrases).
- Jonctions : planches autour de chacune ; coupes de resserrage entre images identiques (différences limitées au caret).
- Section : cadre identique au pixel près à la prise d'origine (même viewport, dpr, fenêtre, fond).
- Habillage : `habiller.py --mode contenu --vignette 147` ; miniature identique à l'actuelle (écart moyen 0,38 niveau) ;
  image figée de fin = carte « Regroupement temporel » complète.

## QA indépendante (sous-agent Opus 5.5, effort high, sans mes conclusions)
**1ʳᵉ passe** (`qa/QA.md`) : 0 bloquant, 4 à corriger, 9 mineurs.

| Constat | Suite |
|---|---|
| 1. Pas de respiration (0,15 s) avant la partie nouvelle | `geler_apres` 0,7 s sur la dernière démo |
| 2. e1 sur un récapitulatif qui ne montre que deux cartes | carte « Regroupement temporel » en fondu pendant e1, jusqu'à la fin |
| 3. Saut de curseur au début de la section, pendant le fondu | segment `section` : début 0,3 s et 0,3 s d'image tenue |
| 4. ≈ 1 min 50 de création des deux questions SQL, déjà vue en 05 et 06 (« à arbitrer ») | **gardé, délibérément** : ces démos créent les deux questions que la suite relie au tableau de bord (le filtre de champ proposé « parce qu'il est relié à la colonne Plan », le paramètre proposé « parce que je l'ai déclaré en texte », la carte en erreur…) ; les couper exigeait 1 ou 2 répliques nouvelles, au-delà du plafond. La consigne ne visait que l'introduction. Piste pour une prochaine passe : voir ci-dessous |
| 5. Dézoom puis rezoom d'affilée (« Connecter à » → « Valeur par défaut ») | un seul zoom avec panoramique |
| 8. Résultat « Année » visible ≈ 1 s | `geler_apres` 0,7 s sur la section |
| 6, 7, 9-13 (titre seul 8 s, débit des répliques nouvelles, fond vide hérité du récapitulatif, libellés « Colonne à filtrer » / « Connecter à » selon la version, formulation des cartes, infobulle, « je le relie » d'origine 1,6 s avant le geste) | laissés (mineurs ou hérités) |

**2ᵉ passe** sur la vidéo corrigée (`qa/QA2.md`) : 0 bloquant, 2 à corriger, 6 mineurs ; aucune régression, aucune
affirmation contredite par l'écran, incrustation invisible, greffes au même niveau (±1,4 dB).

| Constat | Suite |
|---|---|
| A1. L'ancien titre réapparaît en fantôme pendant le fondu vers la démo (superposition posée après le fondu) | titre incrusté dans un extrait prérendu de la carte (`travail/c3/carte_titre.mp4`, `monter.py extraire`) : plus de superposition |
| A2. Bande de fond de 106 px à droite en fin de panoramique | point d'arrivée du panoramique 1508 → 1290, section rendue à nouveau |
| m. 30 ms de « variables » après « Deux façons : » | silence prolongé jusqu'à 364,45 s |
| m. « De façon » entendu dans 2 passes Whisper sur 4 ; « Par exemple : » suivi de 3,7 s ; « Mois » cliqué 1,5 s après le mot ; titre seul 8 s ; fond vide hérité | laissés (en contexte, Whisper medium et small entendent « Deux façons » aux deux endroits sur la vidéo finale) |

## Écarts connus
- Deux versions de Metabase dans la même vidéo : démos d'origine 0.65.6.2 (« Tableau de bord des comptes », base
  SQLite), section 0.65.9.4 (base d'exemple copiée dans PostgreSQL). Même cadre et même thème.
- Démos d'origine sans zoom (audit A5) ; la section nouvelle en a.
- Création des deux questions SQL gardée (QA 4 ci-dessus). Pour aller plus loin sans nouvelle prise : ne garder de la
  démo 1 qu'un plan de la requête terminée puis « Je sauvegarde la question… » (≈ 59 s de la source), et de la démo 2
  « Mais parfois… » puis « Je la sauvegarde, elle aussi… » (≈ 213 s), avec une réplique du type « Voici la même question,
  avec deux paramètres simples de type texte et date. » (≈ 80 caractères ; gain ≈ 1 min 20).
- « Par exemple : » suivi de 3,6 s de l'UNION montrée sans être nommée (ancienne mention « CTE ou union » retirée).

## Refaire
```bash
cp "videos_fr_entreprise/3-avance/08 - Relier un filtre de tableau de bord à une question SQL Metabase.mp4" travail/c3/livree.mp4
# section : voir regroupement/README.md (prise + rendu -> travail/c3/section.mp4)
A=projets/how-to-set-up-dashboard-filters-for-sql-queries/allegee
python3 $A/diapos.py && python3 $A/monter.py extraire && python3 $A/monter.py specs && python3 $A/monter.py rendre
ffmpeg -i travail/c3/remonte.mp4 -c:v copy -af "volume=0.45dB,alimiter=limit=0.85:level=disabled" -c:a aac -b:a 192k travail/c3/remonte_n.mp4
python3 outils/montage/habiller.py travail/c3/remonte_n.mp4 --titre $'Relier un filtre\nà une question SQL' --playlist Avancé \
        --mode contenu --vignette 147.0 --sortie $A/video.mp4
```

## Outils modifiés (génériques, RETEX §97)
- `outils/montage/habiller.py` : en mode « contenu », l'image figée ne commence pas avant la dernière image qui diffère
  de l'image finale (+ 0,5 s) ; un fondu d'apparition lent échappait à la détection de mouvement.
- `outils/montage/remonter.py` : superposition commençant à 0 opaque dès la 1re image (un fondu d'entrée à un instant
  négatif faisait échouer ffmpeg) ; correctif couleur de `origin/claude/filtres-types` appliqué tel quel (RETEX §96).
- `outils/enregistrement/moteur.js` : `M.cur` (position connue du curseur) exposé aux scénarios.

## Rôles
Chef d'orchestre (Opus 5.5) : analyse, texte, prise, montage. QA indépendante : sous-agent Opus 5.5, effort high (2 passes).
