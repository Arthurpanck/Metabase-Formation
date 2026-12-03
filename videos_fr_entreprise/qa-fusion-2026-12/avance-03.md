# QA fusion — Avancé 03 « Requêtes SQL dans Metabase : ordre des clauses, CTE, découpage »

Fichier : `videos_fr_entreprise/3-avance/03 - Requêtes SQL dans Metabase - ordre des clauses, CTE, découpage.mp4`
(création originale de la session Édition, projet `projets/sql-ordre-cte-decoupage/`). Branche `claude/qa-fusion-avance-03`,
partie de `claude/serene-tesla-vimxdx` (cf60133). Scripts, specs et mesures : [`avance-03/`](avance-03/).

**Verdict : corrigée, avec 2 défauts moyens restants qui demandent une reprise.** 0 bloquant. Corrigés : la fin qui
virait au bleu sous le dernier mot ; les gestes du curseur trop rapides (règle 7 : 18 trajets recomposés, 11 ralentis,
13 gels) ; deux diapositives coupées 0,5-0,7 s après leur dernier élément ; trois zooms d'entrée de 0,13 s. Restent
(moyens, image d'origine absente du rendu, donc reprise Metabase nécessaire, non faite car aucun n'est bloquant) : le
bouton de mise en forme jamais visible (6:06) et le cadrage du panoramique vers « Affichage de 752 lignes » (5:46-5:53).
Aucune génération ElevenLabs (**0 caractère**) ; Metabase lancé seulement pour la vérification terminologique à
l'écran et le contrôle des chiffres SQL.

## Mesures avant / après

| | Avant (livrée par la fusion) | Après |
|---|---|---|
| Durée | 392,57 s (6:32,6) | **417,33 s (6:57,3)**, +24,77 s (passe 1 : +20,80 ; fin : +0,40 ; passe 2 : +0,77 ; passe 3 : +2,80) |
| Format | 1920×1080, 30 i/s, H.264 High yuv420p, AAC LC 48 kHz stéréo | identique |
| Sonie intégrée | −16,4 LUFS | −16,5 LUFS (crête −4,0 dBFS) |
| Miniature d'ouverture | 0-2,5 s, intacte (écart 1,9 niveau à `miniatures/3-avance/03.png`) | inchangée (aucune retouche avant 18 s) |
| Fin de parole → fondu vers le logo | 389,25 → 389,37 s (**+0,12 s**), résumé viré au bleu dès 388,93 s | 413,62 → 414,13 s (**+0,51 s**), résumé net jusqu'au fondu |
| Clip de fin commun | 3,2 dernières secondes, intact après le fondu de 0,4 s | idem : 84 images après le fondu identiques au clip (écart ≤ 1,1 niveau, réencodage) |
| Plus long silence | 4,4 s (5:24) | 4,4 s (5:44), image qui change ; aucun blanc > 5 s |
| Voix (Whisper medium) | 869 mots | 871 mots : mêmes mots, mêmes ordres ; écarts de Whisper seulement (« 4 »/« quatre », « Erreur »/« Error », « clause »/« close », une hallucination « la colonne filtrée » à 3:14) ; audio des passages comparés identique à l'original (`comparer_son.py`, résidu −28 à −34 dB à 48 kHz) |
| Glossaire `--ecran` | — | 0 bloquant (script, sous-titres, texte dit) |
| ElevenLabs | — | 0 caractère |

Chaîne : `spec_ralentis.json` (passe 1, `figer_ralentir.py`) → `fin_sans_bleu.py --propre 12291 --parole 410.06` →
`spec_passe2.json` → `spec_passe3.json` (après la QA indépendante). Correspondance des instants de la passe 1 :
`avance-03/carte_instants.py avance-03/spec_ralentis.json t…` ; passes 2 et 3 : voir leurs `_doc` (+0,77 s après
145,6 s ; +0,27 s après 144,0, +1 s après 241,1 et 248,8, +0,27 s après 296,2 et 380,0 s de la passe 2).

## Méthode

Aucun outil de `outils/` modifié ; scripts propres à cette QA dans `avance-03/` (fichiers intermédiaires dans
`travail/qa03/`, non commités). `playlists.json`, `PLAYLISTS.md`, `README.md`, `RETOUCHES.md`, RETEX et PIÈGES non touchés :
la nouvelle durée (417,33 s, 6:57) est à reporter par le chef d'orchestre.


- **Image** : planches 2 i/s de toute la vidéo (27 planches de 30 images, `planches.py`), bandes 15-30 i/s
  (`bande.sh`) sur chaque coupe animation ↔ Metabase, chaque zoom, chaque panoramique, la miniature et la fin ;
  images pleine résolution sur les passages douteux. Détecteur de logo (`maj_debutant/qa-globale/logos.py`, 2 i/s).
- **Voix** : Whisper `medium` (fr) de toute la vidéo, mots horodatés, relu phrase par phrase contre l'image (chaque
  apparition d'un bloc d'animation, chaque frappe, chaque résultat comparé à l'instant du mot qui l'annonce) ;
  silences > 2,5 s (`silencedetect` −40 dB) ; sonie (ebur128).
- **Terminologie** : Metabase lancé (image du jour **0.65.8.1**, la vidéo a été filmée en 0.65.8), copie PostgreSQL
  de la base d'exemple (`preparer_donnees.py`), compte neuf, `moteur.js --debug --explore` jusqu'à `TERMINÉ` (aucun
  `MOT INTROUVABLE`, 434 libellés captés), puis `glossaire.py verifier … --ecran` avec le glossaire de la version
  filmée (`i18n/metabase-v0.65.8/fr.json`) sur **le script, les sous-titres et le texte réellement dit** (transcription
  Whisper convertie en répliques).
- **Exactitude SQL** : chaque nombre dit ou affiché recalculé dans la copie PostgreSQL (`verifier_sql.sql`), y compris
  l'équivalence sous-requêtes / CTE et l'erreur de l'alias dans WHERE.
- **Lisibilité (règle 7)** : `vitesse_curseur.py --fps 10` sur toute la vidéo ; instants des clics du scénario
  calculés depuis `scenes.js` + `temps.json` (`clics.py`, scenes.js n'a que des `W(id, mot)`, décalés de +2,5 s pour la
  miniature) ; `proposer_ralentis.py --recomposer` avec les vraies transitions de zoom et de panoramique relevées à
  30 i/s ; spec revue à la main (`faire_spec.py`) ; `figer_ralentir.py` ; **chaque trajet recomposé vérifié** sur une
  ligne de 8 vignettes pleine résolution (`vignettes_trajets.py`) et chaque passage retouché en bande 30 i/s.
- **Fin** : écart de chaque image des 4,5 dernières secondes au clip commun `outils/montage/fin/fin_logo_metabase.mp4`
  aligné sur la fin (`fin_mesure.py`).

## Constats

| Instant (avant) | Gravité | Constat | Correction |
|---|---|---|---|
| 6:28,9-6:29,4 | **moyen** | **Le résumé vire au bleu soutenu** (#509EE3, fond de la prise) pendant 13 images, **sous le dernier mot** (« …découpez-la en étapes », fin de parole 389,25 s), puis l'image à moitié bleue est tenue pendant le fondu de 0,4 s vers le logo : un « flash » bleu de 0,8 s juste avant la fin. Hérité de la livraison de l'Édition (sa prise se termine sur le fond bleu, son fondu passait par le bleu) ; `ajouter_fin.py --depuis-carte` l'a gardé. **Aucune image de l'ancienne carte « Merci d'avoir regardé ! »** (vérifié image par image : pas de texte ni de logo de carte, écart au clip nul après le fondu). | `fin_sans_bleu.py` : dernière image propre du résumé tenue jusqu'à parole + 0,52 s, puis fondu 0,4 s vers le clip commun joué en entier (même enchaînement qu'`ajouter_fin.py`) ; son d'origine (muet après la parole), complété de silence. |
| 0:18-0:25 | moyen | Gestes de pointage sur les blocs de l'éditeur graphique trop vifs : 741 px en 0,54 s vers « Orders », **1 413 px en 0,64 s** (pointe 4 600 px/s) vers « Afficher le SQL ». | 2 trajets recomposés (0,87 s et 1,47 s), 2 ralentis ×1,26 et ×1,55. |
| 0:37-0:39 | mineur→corrigé | Pointage des clauses dans le panneau SQL zoomé : 534-596 px en 0,5-0,6 s. | ralentis ×1,26 et ×1,43. |
| 2:20-2:22 | moyen | Après le zoom sur l'éditeur : arrivée sur la ligne 1 (1 236 px en 0,27 s) puis départ vers la droite (1 619 px en 0,17 s). | arrivée : ralenti ×3 (proposé par l'outil ; un essai en trajet recomposé a été rejeté, voir « Pour le RETEX ») et gel 0,3 s ; départ : la remesure montrait encore 1 647 px en 0,43 s → 2ᵉ passe, trajet recomposé de 1,2 s relevé sur la grille des images (`spec_passe2.json`). |
| 2:32-3:28 (pas à pas) | moyen | Le curseur revient de sa position de repos (à droite, près du bouton d'exécution) vers la fin de ligne à éditer, ou y repart, **en 0,1-0,5 s pour 850-1 640 px** (pointes 5 000-10 600 px/s) : 152,8 ; 172,3 ; 185,0 ; 192,4 ; 196,8 ; 198,3 ; 203,2 ; 207,7 s ; clics enchaînés sans arrêt (arrêt < 0,4 s). | 8 trajets recomposés (0,8-1,6 s, `"sprite": "curseur"`), 2 ralentis ×1,3-1,5, 9 gels de 0,22-0,3 s avant les clics. |
| 3:30-3:32 | mineur→corrigé | Parcours du code pendant « Vous l'avez vu : une clause à la fois » : 278-474 px en 0,4 s. | 3 ralentis ×1,3. |
| 4:41-4:42, 5:11, 5:38-5:44, 5:55, 5:59 (découpage, bonus) | moyen | Mêmes allers-retours rapides : parking à droite après le clic dans la nouvelle requête (1 638 px en 0,23 s), **saut** de la ligne 9 à la ligne 11 (303 px en une image), allers vers la fin de ligne ou le bouton de mise en forme (620-1 555 px en 0,34-0,63 s), parking après le clic du bonus (1 614 px en 0,23 s). | 7 trajets recomposés, 1 ralenti ×2,3, 2 gels. Le saut de 5:58,9 (1 005 px en une image) est une **coupe de scène** (question enregistrée → nouvelle requête) : laissé. |

| 3:59,5-4:00,3 (après passe 2) | moyen (QA indépendante) | Diapositive « Question métier » : la 3ᵉ étape « Les clients au-dessus » n'est entière que 0,5 s avant la coupe. | gel 1 s de la dernière image (passe 3) : 1,4 s lisible ; la phrase suivante démarre sur la diapositive suivante. |
| 4:07,3-4:08,0 (après passe 2) | moyen (QA indépendante) | « ×2 Le même calcul écrit deux fois » visible 0,7 s avant la coupe. | gel 1 s (passe 3) : 1,7 s lisible. |
| 2:23,97 ; 4:55,4 ; 6:19,3 (après passe 2) | moyen (QA indépendante ; mineur dans mon premier tri) | Zooms d'entrée sur l'éditeur : l'essentiel du grossissement en 3-4 images (0,13 s), flou de mouvement. | ralenti ×3 des 4 images centrales (images relevées par `ecarts_images.py`) : 0,4 s, comme les autres zooms (0,4-0,47 s). |
| 6:06 (après) | **moyen, non corrigé** | « Le bouton de mise en forme réindente tout » : le bouton (barre d'outils de l'éditeur, en haut à droite) est **hors du cadre zoomé** ×1,6 ; le curseur sort par le coin, le code se réindente sans clic visible. | Impossible sur la vidéo rendue (la zone n'existe pas dans le rendu). **Reprise** : dans `scenes.js`, panoramique `{"pan": …}` vers le bouton (comme pour les compteurs) avant `clickAt(W(38, 'reindente'))`, ou dézoom. |
| 5:46-5:53 (après) | **moyen (QA indépendante), non corrigé** | Panoramique vers « Affichage de 752 lignes » tenu 6,6 s : code coupé en plein mot, seule la colonne « depense » du tableau visible : on croit à un cadrage raté (ajouté par la QA de l'Édition pour rendre le compteur lisible). | Impossible sans les images hors cadre. **Reprise** : panoramique plus court (retour au code ≈ 1,5 s après « 752 ») ou compteur montré par un zoom arrière. |

Aucun autre défaut moyen ou bloquant :

- **Voix** : texte dit = script (42 répliques, aucune coupée) ; aucun « Merci », aucune mention de version, de YouTube,
  d'URL, d'offre Cloud, de Pro / Enterprise. Synchronisation voix ↔ image vérifiée sur chaque apparition : blocs de
  l'ordre d'écriture (SELECT 60,5 / voix 60,8 ; FROM 63,5 / 63,4 ; JOIN 66,0 / 65,9 ; WHERE 69,5 / 69,4 ; GROUP BY
  71,5 / 71,4 ; HAVING 73,5 / 73,5 ; ORDER BY 75,5 / 75,4 ; LIMIT 77,5 / 77,1), réordonnancement (88,6 / 88,6),
  compteurs (18 760 à 95,0 / 94,2 ; 10 525 à 102 / 101,7 ; 4 à 105 / 104 ; 3 à 109 / 107-109,5), flèches de l'alias
  (124 / 121-124 ; 126 / 124,8), frappes, erreur (184,8 / « Erreur » 184,9), résultats (1 746 à 302,5 / 302,6 ; 865,19 à
  312,5 / 312,5 ; 752 à 328,5 / 328,9), `{{#…}}` (362,5 / 361-362,7). Plus long silence : 4,4 s (5:24, frappe de la requête
  finale, l'image change) ; aucun blanc > 5 s, ni avant ni après correction.
  Écarts de Whisper sans défaut de prononciation : « Request SQL » (= « Requête SQL », déjà levé par la session avec
  `large-v3`), « deux tirées » (= tirets), « chiffre à faire » (= `chiffre_affaires`, lu « chiffre-affaires » comme prévu
  par `texte_oral`), « Elles rassemblent » (= « elle rassemble », homophone).
- **Terminologie** : **0 bloquant** sur le script, les sous-titres et le texte dit (`glossaire.py verifier --ecran`).
  Libellés cités tous visibles dans les captures : « Afficher le SQL », « Convertir cette question en SQL »,
  « Nouveau », « Requête SQL », « Dépenses par client ». Le lien `i18n/actuel` pointe sur `metabase-v0.65.8` (version
  filmée) : pas de changement.
- **Exactitude SQL** (copie PostgreSQL) : FROM + JOIN = **18 760** ; WHERE `rating >= 4` = **10 525** ; GROUP BY =
  **4** catégories (Gadget 2 786 / 217 429,43 ; Widget 2 473 / 215 144,25 ; Gizmo 2 811 / 208 215,96 ; Doohickey
  2 455 / 177 373,92 : la somme des commandes fait bien 10 525) ; HAVING `SUM(total) > 200000` = **3** ;
  `WHERE chiffre_affaires > 200000` → `ERROR: column "chiffre_affaires" does not exist` (affichée telle quelle) ;
  étape `depenses` = **1 746** clients ; moyenne = **865,19** ; requête finale = **752** clients, même résultat que la
  version en sous-requêtes de l'animation (752). La question enregistrée « Dépenses par client » appelée par
  `WITH depenses AS ({{#…}})` redonne 865,19. Ordre d'exécution, rôle de WHERE / HAVING, portée des alias, CTE
  temporaires et lisibles par les étapes suivantes : exacts. Simplification acceptable : « Seuls SELECT et FROM sont
  obligatoires » (PostgreSQL accepte `SELECT 1` sans FROM ; vrai pour toute requête qui lit une table).
- **Image** : vrai logo partout (titre animé 0:03-0:15, miniature, clip de fin : motif `..o../xooox/xxoxx/xoxox/xooox/..o..`) ;
  pas de page blanche, de bulle d'URL, de curseur fantôme ni de double image hors flou de mouvement des zooms ;
  miniature intacte (écart à `miniatures/3-avance/03.png` 1,9 niveau de 0 à 2,1 s, fondu 2,1-2,5 s).
- **Technique** (avant) : 1920×1080, 30 i/s, H.264 High yuv420p, AAC LC 48 kHz stéréo, −16,4 LUFS, 392,57 s.

## QA indépendante

Sous-agent QA (Opus, effort `high`), qui n'a vu que la vidéo après passe 2 (6:53,8) et la liste des contrôles : 0 bloquant,
10 moyens, 7 mineurs ; rapport recopié dans [`avance-03/qa_independante.md`](avance-03/qa_independante.md). Traitement :
parking saccadé de 2:25,7 → déjà corrigé par la passe 2 (relevé par ma remesure, en même temps) ; 3 zooms brusques et 2
diapositives trop brèves → passe 3 ; bouton de mise en forme hors cadre et panoramique 752 → moyens non corrigeables
sans reprise ; 2 raccords de scène → laissés mineurs (voir ci-dessous). Il confirme : nombres dits = écran, SQL et
ordre d'exécution justes, vrai logo partout, aucune bulle d'URL ni écran d'administration hors accueil, aucun « Merci »
ni mention interdite, aucun blanc > 5 s, fin propre (ni carte « Merci » ni couleur parasite), format et sonie conformes.

## Écarts restants (mineurs, non corrigés)

- Flou de mouvement des zooms de `composer.py` (image « doublée » 3-4 images, p. ex. 6:12) et bande de fond bleue 0,25 s
  au bord gauche à l'entrée des zooms ; zooms d'entrée désormais en paliers de 0,1 s (ralenti à images répétées).
- Coupes de scène sans geste à l'écran (6:13 requête → « Dépenses par client », 6:21 → nouvelle requête vide, curseur
  replacé) : c'est le raccord de toutes les scènes du projet (navigation hors champ), la voix enchaîne sur le nouvel
  écran ; noté moyen par la QA indépendante, laissé mineur.
- Changements de diapositive par coupe sèche vers le fond vide (4:02, 4:11, 4:21, 4:45) ; diapositive « CTE : une
  étape nommée » presque vide 5 s pendant que la voix définit le terme (4:10-4:16).
- Menu « Nouveau » : « Requête SQL » survolé 0,1 s avant le clic, l'éditeur s'ouvre pendant que la voix dit « Requête
  SQL » (2:21-2:23).
- « Convertir cette question en SQL » seulement survolé (0:44-0:52) : la voix décrit ce que fait le lien.
- `{{#57}}` : le numéro de la question n'est montré nulle part avant (la voix dit « son numéro » ; il est dans l'URL de
  la question).
- Accueil d'un compte administrateur visible 4 s (2:16-2:20 : « Ajoutez vos données », « Collections personnelles des
  autres… »), non dit, non utilisé (même classement qu'en Débutant 22).
- Panoramique vers « Affichage de 1 746 lignes » (5:20-5:24) : cadre surtout blanc (le tableau est hors champ à
  gauche), le nombre dit est lisible.
- Déjà notés par l'Édition : infobulles « Masquer le SQL » et « Auto-format », listes d'autocomplétion brèves pendant
  la frappe, `ORDER BY … DESC` sans changement d'ordre visible (PostgreSQL rend déjà Gadget, Widget, Gizmo), pastilles
  qui mordent sur la 1ʳᵉ ligne de code des animations « sous-requêtes » et « CTE », noms de tables en anglais minuscules,
  message d'erreur PostgreSQL en anglais, faute de traduction officielle « saisissez (Ctrl + entrer) ».
- Les ralentis à images répétées (×1,26 à ×3) rendent ces gestes un peu saccadés (10 à 24 i/s), comme dans les autres
  vidéos retouchées.

## Pour le RETEX

1. **`ajouter_fin.py --depuis-carte` garde ce qui précède le fondu vers la carte** : si le contenu lui-même change
   juste avant (ici, la prise qui finit sur le fond bleu de l'enregistrement, déjà fondue par la session d'origine),
   la « dernière image de contenu tenue » est une image de transition. Contrôle à ajouter : écart image à image sur
   la seconde qui précède la coupe (ici 4 niveaux par image pendant 13 images), et couleur moyenne de l'image tenue
   comparée à celle de 1 s avant. Correction générique : tenir la dernière image **stable** (`fin_sans_bleu.py` en est
   un cas particulier : `--propre` = dernière image avant la dérive).
2. **Création « la voix fait le tempo » + règle 7** : les gestes de `scenes.js` ont des trajets courts (`dur` 0,15-0,6 s)
   et, dans l'éditeur SQL zoomé ×1,6, le curseur se « gare » près du bouton d'exécution entre deux étapes : chaque
   retour vers la ligne à éditer traverse l'écran (850-1 640 px) en 0,1-0,5 s. À la création, prévoir `dur ≥ corde/900`
   en px de sortie (zoom compris) et éviter le parking loin du code. Après coup : 18 trajets recomposés, 14 ralentis, 15 gels
   = +24,4 s sur 6:33 (fin comprise : +24,8 s).
3. **`clics.py`** : pour un projet dont `scenes.js` n'a que des `W(id, 'mot')` / `T(id)` / `F(id)`, les instants des
   clics se calculent en évaluant ces fonctions sur `temps.json` (+ durée de la miniature) ; le fichier `clickAt(t, …)`
   ainsi produit sert tel quel à `proposer_ralentis.py`.
4. **Zones de zoom de `proposer_ralentis.py --zooms`** : prendre les transitions relevées sur la vidéo (bandes 30 i/s),
   pas celles de `config.json` : avec le recalage des ancres, un zoom de 0,5 s en configuration dure 0,17-0,33 s dans la
   vidéo et la zone trop large cachait les « parkings » qui le suivent (281,8 s).
5. **Trajet recomposé juste après un zoom** : relevé à 30 i/s par `vitesse_curseur.py --debut` non aligné sur la grille
   des images (`--debut 141.75` → instants en x,x17 / x,x83, à la demi-image) et curseur encore emporté par la
   caméra : `figer_ralentir.py` avertit « le curseur n'a pas quitté a » et le résultat est un curseur figé 1 s puis un
   saut. Toujours lire ces avertissements et regarder le trajet ; ici remplacé par le ralenti proposé par l'outil.
6. **Un cadre zoomé doit contenir la cible de chaque geste dit par la voix** : ici le bouton de mise en forme était hors
   du zoom ×1,6 sur l'éditeur (le curseur sort par le coin, l'effet arrive sans clic visible). Ni le flou, ni un gel, ni
   un trajet ne le rattrapent sur la vidéo rendue : à contrôler au `--debug` (capture au moment du clic, cadre du zoom
   superposé), et un panoramique trop long sur un compteur (6,6 s) se juge comme un cadrage raté.
7. **Zoom brusque mesurable** : `ecarts_images.py` (écart moyen image à image) isole les 3-4 images où se fait
   l'essentiel d'un zoom ; un ralenti ×3 de ces seules images le ramène à 0,4 s sans toucher à la voix.
8. Pas de mesure « avant / après » possible des trajets avec `vitesse_curseur.py` seul : un trajet recomposé glisse à
   vitesse contrôlée par construction ; le contrôle utile est visuel (une seule flèche ou main, rien d'emporté).
