# Intermédiaire 05 : section « types de jointure » (9 décembre 2026)

Vidéo : `videos_fr_entreprise/2-intermediaire/05 - Comprendre ce qu'est une jointure - de RECHERCHEX à la base de données.mp4`
(même nom, même miniature). **Durée : 210,5 s (3:30) → 337,6 s (5:38), +127,1 s.** 1920×1080, 30 i/s, H.264 crf 17,
AAC 48 kHz stéréo, **-16,4 LUFS** (avant : -16,3). Miniature d'ouverture (2,5 s) et animation du logo de fin inchangées.
Sous-projet : `projets/from-xlookup-to-database-joins/types-jointures/` (README : refaire la section et l'insertion).
Metabase **0.65.6.1** en français (même version que la partie déjà filmée), voix Clémence.

> **14 décembre 2026** : section « ne garder que les colonnes utiles » ajoutée à 5:15 (5:38 → 6:15) : voir
> [RAPPORT_colonnes.md](RAPPORT_colonnes.md). Les instants ci-dessous sont ceux de la version de 5:38.

## Demande
« Rajouter une section en motion design sur les types de jointure et l'illustrer concrètement dans Metabase. Environ
1 min 30 à 2 min 30 de plus ; sans ça la vidéo est incomplète. » Trois types en détail (externe gauche, interne,
externe droite), l'externe complète brièvement ; exemple commandes / produits avec une commande sans produit et un
produit jamais commandé ; repère « laquelle choisir » ; démonstration réelle du sélecteur de type.

## Plan de la vidéo après ajout

| Instant | Contenu | Origine |
|---|---|---|
| 0:00-2:58 | miniature, RECHERCHEX, tableurs, schéma, éditeur, SQL | inchangé (version livrée, retouches F2 / A3 comprises) |
| 2:58-3:03 | **transition** sur l'écran SQL : « C'est une jointure externe gauche ; nous verrons les autres ensuite. » | nouvelle réplique (remplace « Il existe d'autres jointures ; celle-ci est une jointure externe gauche. ») |
| 3:03-3:12 | « Comme avec RECHERCHEX, la jointure relie une colonne de chaque table… » | inchangé (silence de fin raccourci de 1,3 s) |
| 3:12-4:26 | **motion design** : feuilles reliées ; commande 11 sans produit (« ? ») ; produits 1, 3, 10 jamais commandés ; gauche, interne, droite, complète (Venn, mot-clé SQL, table résultat qui se construit, cellules vides, nombre de lignes) ; « Quelle jointure choisir ? » | nouveau (`anim/types.html`) |
| 4:26-5:15 | **démo Metabase** : résultat de la jointure externe gauche (11 lignes, commande 11 sans prix ni total) ; « Éditeur » ; icône « Changer le type de jointure » ; menu des 4 types ; « Jointure interne » → 10 lignes ; « Jointure externe droite » → 13 lignes, produits 1, 3, 10 sans commande | nouveau, rejoué (prise 4) |
| 5:15-5:21 | « Au fond, RECHERCHEX se comporte comme une jointure externe gauche » (#N/A sur la commande 11) | nouveau (motion design) |
| 5:21-5:38 | récapitulatif, conclusion, logo de fin | inchangé |

## Choix des données
Base « test » du projet (PostgreSQL) : commandes 1-10, produits 1-10. Les produits **1, 3 et 10** n'ont jamais été
commandés (déjà vrai). Il manquait une commande sans produit : la **commande 11** (produit 11, quantité 4) est ajoutée
**uniquement pour la section** (`types-jointures/preparer_donnees.py`), et **la voix l'introduit** (« Ajoutons une
onzième commande, pour un produit 11 qui n'existe pas » ; dans Metabase : « nous avons ajouté la même commande 11 »).
Les parties déjà montrées (tableurs, éditeur, SQL : 10 commandes) restent donc justes. Résultats réels : externe gauche
11 lignes, interne 10, externe droite 13 (ordre par produit), externe complète 14. Le motion design reprend exactement
ces lignes et l'ordre de Metabase pour la jointure droite.

## Texte de la voix (Clémence, `i21CEl4V2LyRfaESBSjO`, `eleven_v4`, réglages de la voix, API REST)
Transition : « C'est une jointure externe gauche ; nous verrons les autres ensuite. »

| id | partie | texte |
|---|---|---|
| p01 | motion | Mais si une commande ne trouve pas son produit ? Tout dépend du type de jointure. |
| p02 | motion | Ajoutons une onzième commande, pour un produit 11 qui n'existe pas. |
| p03 | motion | À l'inverse, les produits 1, 3 et 10 n'ont jamais été commandés. |
| p04 | motion | La jointure externe gauche, notre LEFT JOIN, garde toute la table de gauche, ici les commandes. |
| p05 | motion | La commande 11 y figure, mais sans nom ni prix : on obtient 11 lignes. |
| p06 | motion | La jointure interne ne garde que ce qui correspond des deux côtés : 10 lignes, sans la commande 11. |
| p07 | motion | La jointure externe droite fait l'inverse : elle garde toute la table de droite, les produits. |
| p08 | motion | Les produits 1, 3 et 10 s'ajoutent, sans commande ; la commande 11 reste exclue : 13 lignes. |
| p09 | motion | Enfin, la jointure externe complète garde tout, des deux côtés : 14 lignes. |
| p10 | motion | Pour choisir : que voulez-vous garder ? Toutes les commandes ? Jointure externe gauche, le type par défaut. |
| p11 | motion | Seulement les lignes complètes ? Jointure interne. Tous les produits ? Jointure externe droite. |
| p12 | motion | Et tout, pour comparer les deux tables ? Jointure externe complète. |
| p13 | Metabase | Dans Metabase, nous avons ajouté la même commande 11. On clique sur « Visualiser ». |
| p14 | Metabase | Jointure externe gauche : 11 lignes. La commande 11 arrive en dernier, sans prix ni total. |
| p15 | Metabase | Revenons à l'éditeur : l'icône entre les deux tables sert à « Changer le type de jointure ». |
| p16 | Metabase | Le menu propose les quatre types, y compris l'externe complète. Choisissons « Jointure interne ». |
| p17 | Metabase | Un clic sur « Visualiser » : 10 lignes, toutes complètes. La commande 11 a disparu. |
| p18 | Metabase | Retour à l'éditeur : on rouvre le menu, et cette fois, on choisit « Jointure externe droite ». |
| p19 | Metabase | Puis « Visualiser » : 13 lignes. Les produits 1, 3 et 10 sont là, sans commande ni total. |
| p20 | motion | Au fond, RECHERCHEX se comporte comme une jointure externe gauche. |

Lu autrement (`texte_oral`) : « left join » (p04), « recherche X » (p20). Mots-clés INNER / RIGHT / FULL JOIN : à
l'écran seulement (pastille sous chaque Venn). ElevenLabs : 1 test (transition) + 20 répliques, une par appel, aucune
régénération, ≈ 1 840 caractères (offre Creator, ≈ 12 100 restaient).

## Écran (l'écran fait foi)
Libellés relevés avec `moteur.js --debug --explore` avant la voix : icône de Venn « Changer le type de jointure »
(infobulle) ; menu « Jointure externe gauche », « Jointure externe droite », « Jointure interne », « Jointure externe
complète » (PostgreSQL : les 4 sont proposés) ; bouton « Éditeur » ; pied « Affichage de N lignes ».
`glossaire.py verifier script_fr.json storyboard.json --ecran travail/tj/ecran` : **0 bloquant** (transition comprise).

## Montage
Insertion dans la vidéo livrée (pas de rendu complet : il aurait perdu les retouches F2 / A3) :
image 0-183,6 + 184,4-193,2 (l'écran SQL est fixe de 178,5 à 184,5 s : coupe invisible) + section (129,23 s) +
194,533-210,5 ; son 0-178,6 + transition (posée à +0,75 s) + 184,4-193,2 + section + 194,40-fin (la conclusion
commence 70 ms avant la coupe d'image d'origine : son pris 0,133 s plus tôt, fin silencieuse rognée d'autant).
Niveaux : section ramenée de -3,01 dB (mono dupliqué en stéréo) et chaque réplique égalisée avant mixage ; transition
+2,4 dB. Encodage x264 crf 17, AAC 160 kb/s.

## Contrôles faits
- **Raccords** : section à sa place à l'image près (PSNR 56,8 dB contre son rendu) ; parties communes identiques à la
  version livrée (0-178 s : 67,1 dB ; fin : 71,2 dB) ; aucune image parasite aux coupes (planches à 30 i/s).
- **Son** : -16,4 LUFS global, -16,7 transition, -16,4 section, -16,3 fin ; crête -2,2 dBFS ; transcription Whisper de
  176 s à la fin : tout le texte, dans l'ordre, sans mot coupé.
- **Règle 7** (`vitesse_curseur.py`, prise 4) : aucun trajet « RAPIDE » ; arrêts avant clic ≥ 0,41 s (le second menu
  mesuré 0,27 s par l'outil, ≈ 0,6 s à l'image : passage flèche → main) ; aucun clic enchaîné ; menus ouverts 1,9 à 7 s.
- **Debug** : `--debug` deux fois TERMINÉ après `--reset` avant chaque prise ; compte neuf à chaque prise.
- **QA indépendante** : voir ci-dessous.

## QA indépendante (Opus 5.5, `high`)
Passe 1 sur la première version (`qa/QA.md`) : **à corriger, 0 bloquant, 3 majeurs**, 11 mineurs.
- M1 diapositive « Quelle jointure choisir ? » revenue 0,37 s avant RECHERCHEX → corrigé (sortie explicite avant la démo).
- M2 badge « N lignes » décalé du tableau et du type → corrigé (un badge par type, à l'instant où la voix dit le nombre).
- M3 trajets trop rapides dans les menus (0,2-0,33 s) → corrigé par une nouvelle prise (trajets 1,2-1,4 s).
- Mineurs corrigés : infobulle « Ctrl+clic… » (point de passage), grands trajets (vitesse bornée), zooms brusques
  (0,8 s), étiquettes de Venn superposées, Venn sur la feuille, réplique p08 plus faible, carte de choix, silence avant la
  section (-1,3 s), zoom sur le résultat interne ajouté, faux positifs du vérificateur (storyboard réaligné).
- Gardés : coupe franche RECHERCHEX → récapitulatif (même langage visuel), surlignage SQL éteint avant la transition
  (vidéo livrée).

Passe 2 sur la version corrigée (`qa/QA_passe2.md`) : **livrable avec réserves, 0 bloquant, 0 majeur, aucune
régression** (parties communes, récapitulatif et logo identiques ; transcription conforme mot pour mot ; synchro voix /
image à ±0,4 s ; arrêts avant clic 0,63-1,1 s ; badge toujours égal au tableau ; répliques entre -15,5 et -16,8 LUFS ;
glossaire 0 bloquant). Réserves mineures gardées :
- r1 : dans le 2ᵉ menu, de l'icône à « Jointure externe droite » (option voisine, ≈ 100 px CSS), mouvement visible
  0,45 s (304,75-305,20 s) : trajet de 1,2 s dont l'accélération et la décélération occupent l'essentiel ; le menu
  reste ouvert ≈ 1,9 s et l'arrêt avant le clic est ≥ 0,6 s.
- r2 : quelques trajets entre 770 et 970 px/s (aucun au-dessus du seuil de 1 000 px/s).
- r3 : coupe franche de la carte de choix vers Metabase (266,37 s), sur « Dans Metabase ».
- r4 : main coupée par le bord bas pendant le zoom sur la jointure interne (296,3-298,4 s) ; tableau de la jointure
  complète à 23 px du bord bas.

## Écarts connus
- Écran réel « On fait de la science… » ≈ 0,5 s après chaque « Visualiser ».
- Titre YouTube sans « Metabase » : choisi à la demande de l'utilisateur lors de la retouche F2 (« Comprendre ce qu'est
  une jointure »), gardé ; la miniature reste valable.
- `vitesse_curseur.py` ne suit pas le curseur dans les menus zoomés : durées relevées à l'image.
- L'ordre de présentation (gauche, interne, droite, complète) diffère de l'ordre du menu (gauche, droite, interne,
  complète) : choix pédagogique (de la plus courante à la plus large).
