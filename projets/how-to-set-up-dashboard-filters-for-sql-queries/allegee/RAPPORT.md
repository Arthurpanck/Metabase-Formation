# « Relier un filtre de tableau de bord à une question SQL » allégée + regroupement temporel (session C3, 12 décembre 2026)

Rang final proposé : **Avancé 07** (remplace l'Avancé 08 actuelle du même titre). Titre conservé, miniature inchangée.
Livrable : `video.mp4` (habillée, **6:31**, 391,2 s ; avant 6:39) ; `video_non_habillee.mp4` (387,2 s, pour un
rehabillage) ; `fiche.json`.

## Ce qui a changé

| Demande | Fait |
|---|---|
| Raccourcir l'introduction par remontage, rappel d'une ou deux phrases avec renvoi aux deux vidéos précédentes | 0:00-0:58 de la livrée retirés (constructeur de requêtes, « Metabase n'analyse pas le SQL », message de la carte SQL, carte « deux familles »). Remplacés par la carte animée d'origine « Deux types de variables SQL » (source 43,6-55,0, titre tenu) et **deux répliques nouvelles** : « Pour relier un filtre de tableau de bord à une question SQL, il faut une variable dans la requête. » / « Deux types : le filtre de champ et le paramètre simple, vus dans les deux vidéos précédentes. Voyons comment chacun se branche sur le tableau de bord. » Les cartes « Filtres de champ » et « Paramètres SQL simples » apparaissent sur leur nom. Puis directement « D'abord, une question SQL. » (16,1 s de contenu au lieu de 58,4 s) |
| Garder la comparaison filtre de champ / paramètre simple côté tableau de bord et le « quand choisir » | démos d'origine gardées entières (liste complète, sélecteur de date et opérateur « Mois et année », types à déclarer, « Date unique », une seule valeur), avec la carte « Sur de vraies colonnes de la base », le « Bref… » et « Mais parfois… CTE ou union », et le récapitulatif animé |
| Section « Regroupement temporel » (prise neuve, compte neuf, Metabase actuel) | **vérifiée possible dans v0.65.9.4** (interface et API) et filmée : diapositive « Changer l'échelle de temps » (style de la carte animée d'origine) puis tableau de bord « Suivi des commandes » : question SQL `{{periode}}` par mois ; crayon → « Regroupement temporel » → « Connecter à » → « Période » → « Valeur par défaut » « Mois » → « Sauvegarder » → « Trimestre » → « Année ». Syntaxe de la variable non réexpliquée (renvoi « vue dans la vidéo sur les filtres de champ ») |
| Renvoi vers la suivante « Extraits SQL » (08) | réplique finale : « Et pour changer l'échelle de temps : un filtre « Regroupement temporel », relié à une variable du même type, avec une valeur par défaut. Prochaine vidéo : les extraits SQL. » puis « À bientôt ! » d'origine |
| Titre conservé + fiche.json | titre inchangé, `fiche.json` (description refaite : regroupement temporel ajouté, valeur par défaut) |

**Fait nouveau vérifié, montré et dit** (s5) : un filtre de tableau de bord relié mais **vide** envoie une valeur nulle ;
la variable de regroupement temporel rend alors la colonne brute (une ligne par commande : courbe plate à 1 sur des
dates à la minute), et la valeur par défaut « Mois » de la question n'est pas appliquée. Vu à l'écran pendant les essais,
confirmé par l'API (`value: null` → `"orders"."created_at" AS periode` ; sans paramètre → `DATE_TRUNC('month', …)`).
D'où « Je lui donne « Mois » comme valeur par défaut : sans valeur, la carte ne serait plus regroupée du tout. »

**Resserrage** : 7 temps morts où image et son sont figés retirés de la démo (15,9 s ; aucun pixel modifié hors caret,
coupe entre deux images identiques, ≥ 0,6 s de silence gardé de part et d'autre). Quatre blancs de 5 à 6 s hérités,
sur des gestes continus (déjà ralentis par l'audit A5 pour la lisibilité), sont comblés par **quatre répliques courtes**
qui disent ce qu'on voit plutôt que d'accélérer les gestes : « Le voici dans la liste. » (choix du tableau de bord),
« Je sauvegarde, puis j'ouvre le filtre. », « Ce changement déconnecte la carte : je la relie, puis je sauvegarde. »
(comportement réel de 0.65.6.2, visible à l'écran, jusque-là non expliqué), « L'autre carte aussi : je la relie, puis
je sauvegarde. »

## Plan de la vidéo (instants de `video.mp4`, miniature comprise)

| Sortie | Image (source = livrée) | Voix |
|---|---|---|
| 0:00-0:02,5 | miniature (habillage) | — |
| 0:02,5 | carte animée « Deux types de variables SQL » 43,6-55,0 (titre tenu 5 s) | **i1, i2** |
| 0:18,6 | démo filtres de champ 58,4-195,8 (coupe 88,2 → 90,65) | origine + **g4, g1, g2** |
| 2:33 | « Bref » / « Mais parfois » / démo paramètres simples 198,2-352,95 (coupes 244,3 → 246,4, 257,6 → 258,9, 294,1 → 296,9, 331,0 → 333,9, 340,1 → 342,0) | origine + **g3** |
| 4:56,6 | diapositive « Changer l'échelle de temps » (titre, puis carte « Regroupement temporel ») | **s1** |
| 5:02,8 | section filmée (v0.65.9.4), 5 zooms | **s2-s8** |
| 5:41,9 | récapitulatif animé d'origine 355,62-390,9, dernière image tenue | origine (dès 354,52 : `son_avant` 1,1 s) + **e1** |
| 6:28,2 | « À bientôt ! » d'origine (393,9-395,4, même image) | origine |
| 6:29,5 | fin animée commune (habillage) | — |

## Répliques nouvelles (Clémence `i21CEl4V2LyRfaESBSjO`, `eleven_v4`, API REST, une génération chacune)

| id | texte | car. |
|---|---|---|
| i1 | Pour relier un filtre de tableau de bord à une question SQL, il faut une variable dans la requête. | 98 |
| i2 | Deux types : le filtre de champ et le paramètre simple, vus dans les deux vidéos précédentes. Voyons comment chacun se branche sur le tableau de bord. | 150 |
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

**1 187 caractères (plafond 1 200), 15 générations, aucune relance** (test d'abord sur s4). Texte envoyé sans les « »,
soit 1 160 caractères facturés environ. Glossaire : `glossaire.py verifier script_nouveau.json storyboard_nouveau.json
--ecran travail/c3/ecran --glossaire i18n/metabase-v0.65.9.4/fr.json` → **0 bloquant** avant chaque génération
(`glossaire_nouveau.md` ; glossaire extrait de l'image filmée v0.65.9.4, nouveau dossier `i18n/metabase-v0.65.9.4/` ;
le lien `i18n/actuel` est laissé sur v0.65.9.2 pour ne pas entrer en conflit avec les sessions parallèles).
Whisper medium sur chaque clip : texte reconnu ; homophones « Mois / moi », « relie / relis », « Je choisis / J'ai choisi ».

## Contrôles
- Sonie −16,0 LUFS, crête −1,4 dBFS (gain +0,45 dB et limiteur à −1,4 dBFS avant habillage) ; stéréo, 1920×1080, 30 i/s.
- `silencedetect` −40 dB : **aucun blanc ≥ 4 s** (avant les répliques g : 4 blancs de 5,2-6,3 s).
- Whisper medium par fenêtres : tout le texte, dans l'ordre (la transcription d'un seul bloc saute des phrases : artefact).
- Jonctions : planche de 5 images autour de chacune (titre dédoublé à la 1re version corrigé : la démo commence à 58,4,
  après la transition de sortie de la carte d'origine) ; coupes de resserrage entre images identiques (écart moyen < 0,15,
  différences limitées au caret).
- Section : planches à 1 i/s et images zoomées ; cadre identique au pixel près à la prise d'origine (même viewport, dpr,
  fenêtre, fond).
- Habillage : `habiller.py --mode contenu --vignette 147` ; miniature identique à l'actuelle (écart moyen 0,38 niveau de
  gris) ; image figée de fin = récapitulatif complet (voir RETEX : correctif de `habiller.py`).

## QA indépendante
Voir `qa/QA.md` (sous-agent Opus 5.5, effort high, sans mes conclusions) et la section « Suites de la QA » ci-dessous.

## Écarts connus
- Deux versions de Metabase dans la même vidéo : démos d'origine 0.65.6.2 (« Tableau de bord des comptes », base
  SQLite), section 0.65.9.4 (base d'exemple copiée dans PostgreSQL). Même cadre et même thème ; différences visibles
  mineures (barre d'en-tête).
- Démos d'origine sans zoom (audit A5) ; la section nouvelle en a cinq.
- Le récapitulatif animé ne montre que deux cartes : le regroupement temporel n'y est ajouté qu'à la voix.
- Consigne écartée : aucune. Vérifié à l'écran que le branchement « Regroupement temporel » ↔ variable SQL existe bien
  dans v0.65.9.4 (doc time-grouping-parameters).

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
- `outils/enregistrement/moteur.js` : `M.cur` (position connue du curseur) exposé aux scénarios.
- `outils/montage/remonter.py` : correctif couleur de `origin/claude/filtres-types` appliqué tel quel (RETEX §96 de cette branche).

## Rôles
Chef d'orchestre (Opus 5.5) : analyse, texte, prise, montage. QA indépendante : sous-agent Opus 5.5, effort high.
