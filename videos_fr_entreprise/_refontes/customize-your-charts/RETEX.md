# RETEX R4 — création originale « Personnaliser un graphique Metabase : formats, séries, axes, couleurs » (`customize-your-charts`)

À fusionner dans `docs/RETEX.md` par le chef d'orchestre (proposition : §78). Projet : `projets/customize-your-charts/`.
Metabase **0.65.8** (`mirror.gcr.io/metabase/metabase:latest`, édition libre, interface en français), 1920×1080, 30 i/s,
voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), sans sous-titres incrustés (`sous_titres_fr.json` prêt).
Livré sans miniature d'ouverture ni carte de fin (§1.7 de la note de refonte) : la vidéo s'ouvre sur la carte « avant / après »
et se termine sur la carte récapitulative, 0,5 s après la dernière réplique.

## Contenu
Vue d'ensemble « où sont les réglages et lesquels changent selon le graphique », sur une **revue mensuelle des ventes**
(base d'exemple) : six parties annoncées par une carte de plan, chacune ouverte par une carte de section.
1. **Où sont les réglages** : roue dentée ; onglets Données / Affichage / Axes d'un graphique en barres ; bouton
   « Visualisation » ; menu « … » d'une série (onglets Style / Mise en forme).
2. **Format des nombres** : Style « Devise », « Unité de devise » Euro, style du libellé (symbole, code, nom), décimales,
   « Style de séparateur », « Multiplier par un nombre », préfixe et suffixe ; rappel « c'est un affichage, pas une
   conversion » ; un taux (0,12) passé en « Pourcentage » (axe 0-15 %).
3. **Séries et couleurs** : ajouter une série = une métrique de plus dans « Résumer » (Nombre de lignes) ; second axe
   automatique ; renommer (« Commandes », « Chiffre d'affaires »), passer en courbe sur l'axe de droite (graphique combiné),
   options d'une courbe, couleur par la pastille, poignée d'ordre ; une ventilation par catégorie en « Empiler - 100% ».
4. **Axes et repères** : « Ligne d’objectif » (20 000, « Objectif mensuel ») et lien avec les alertes, « Courbe de
   tendance », valeurs sur les points (« Certaines »), libellé de l'axe X, réglages des deux axes Y (libellés, séparation,
   plage automatique, échelle).
5. **Tableaux** : onglets Colonnes / Affichage / Mise en forme conditionnelle ; masquer une colonne (œil) ; « Afficher un
   mini diagramme en barres » ; « Titre de colonne » ; règle « Couleur unique » (Note < 3, toute la ligne en rouge) ; règle
   « Plage de couleurs » (Prix) ; ordre des règles (celle du haut l'emporte).
6. **Camembert et nombre** : onglets du camembert, « Sur le graphique », renvoi à « Camembert lisible » ; carte Nombre,
   « Couleurs conditionnelles » (plage 20 000-30 000 en vert) ; puis **les formats par défaut de l'équipe** : menu
   Paramètres → Admin → Localisation → Devise → Euro.
Fin : le tableau de bord « Revue mensuelle des ventes » où chaque carte a gardé ses réglages, carte récapitulative.
Recoupements évités : 09 (créer et empiler des barres), 10 (devise sur l'axe, valeurs, tri), 11-12 (anneau et camembert)
et 14 (Nombre, Tendance, Jauge, Progression) ne sont que rappelés ou renvoyés d'une phrase ; « Figer lignes et colonnes »,
« Empiler les séries », infobulles et « Combiner des graphiques » (Intermédiaire) ne sont pas traités.

## Méthode (nouveautés par rapport aux §64-74)
- **Inventaire réel avant tout texte** : 8 sondes `--debug --explore` d'une minute (projet jetable `travail/<slug>/sondes/p1`,
  même `config.json`) sur six questions préparées, une par famille de graphique. Elles ont fixé ce qui existe dans la 0.65.8 :
  menu « … » de série à deux onglets (Style : nom, type, axe ; Mise en forme : style, séparateur, décimales, multiplier,
  préfixe, suffixe ; options de courbe), styles « Normal / Pourcentage / Scientifique / Devise / Durée », onglets propres au
  tableau, au camembert (« Données / Affichage ») et au Nombre (« Mise en forme / Couleurs conditionnelles »).
- **Modèles aux colonnes renommées** (`preparer_donnees.py`) : dès qu'on modifie une question enregistrée, Metabase affiche
  un titre automatique (« Démarré depuis… », « Somme de Total par Created At: Mois »). Deux modèles « Commandes » et
  « Produits » (noms d'affichage français via `result_metadata`) donnent des titres, axes et légendes lisibles (« Somme de
  Montant par Date de commande: Mois »). La catégorie, colonne jointe, est déclarée en **expression** du modèle : sinon le
  titre automatique dit « Products → Catégorie ».
- **Chronologie pilotée par la voix, gestes accrochés aux mots** (vidéo longue : ~200 gestes). `plan.py` décrit les
  74 répliques (gap, durée minimale pour les gestes, carte) et écrit `storyboard.json` (durées estimées, puis réelles avec
  `--voix`) ; `scenes.js` place chaque geste avec `W(id, 'mot')` : instant du mot dans la voix (`mots.py` : Whisper `medium`
  sur chaque clip découpé, mots horodatés), repli proportionnel avant la voix ou si Whisper écrit autrement (racine du mot,
  plusieurs graphies « 20 » / « vingt »). `montage.py` pose cartes et zooms avec la même fonction. Résultat : texte → voix →
  chronologie → prise, **sans aucun recalage à la main** ; changer une réplique ne demande que `plan.py --voix`, `montage.py`
  et une prise.
- **Rédacteur voyant** (Opus 5.5, `high`) avec la liste des mots-ancres de chaque réplique (`mots_ancres.json`, extraite de
  `scenes.js`) : consigne de les garder, il les a tous gardés et a signalé ceux qu'il rendait autrement à l'oral.
- **Durée** : Clémence parle à ≈ 17-18 car./s ; le premier texte donnait 5 min. Plutôt que ralentir la voix, 10 répliques de
  contenu utile ajoutées (seconde règle et ordre des règles, séparateurs, Titre de colonne, ordre des séries, objectif →
  alerte, Localisation…) et des respirations de 0,4 s (0,7 s autour des cartes de section) pour laisser voir chaque effet.

## Pièges rencontrés (à reporter dans PIÈGES)
1. Fenêtre « Vous pouvez tester des questions enregistrées » (« Commencer à explorer ») à la première ouverture d'une
   question par un compte neuf : à fermer hors tempo dans la coupe.
2. Titre automatique dès la première modification d'une question enregistrée (voir modèles ci-dessus).
3. Caractères de contrôle dans la traduction 0.65.8 (« colonne\u0003… », « concernées\u0000? ») affichés en boîte « ETX » :
   remplacés à l'affichage par un `TreeWalker` dans `nettoyer()` (\u0000 → espace fine insécable, autres supprimés).
4. Règle de mise en forme conditionnelle : la liste des colonnes s'ouvre seule après « Ajouter une règle » (un clic sur le
   champ la referme) et Échap ne la ferme pas (cliquer l'intitulé « Quelles colonnes doivent être concernées ? »). La liste
   garde le nom d'origine de la colonne (« Prix ») même après « Titre de colonne » (« Prix de vente »).
5. Désactiver « Plage automatique de l’axe des ordonnées » sur un graphique à deux axes met **les deux** axes sur 0-100 :
   montré sans le basculer.
6. Menu « … » d'une série : après la palette de couleurs, Échap ne ferme que la palette ; un clic dans le vide du panneau
   ferme les deux. Les noms des boutons de série contiennent l'icône (« grabber icon #509EE3 Nombre ellipsis icon close icon »).
7. Le nom d'une série figure aussi dans le fil d'Ariane (modèle « Commandes ») et en titre d'axe : choisir l'élément de
   légende par sa position.
8. Survoler une carte de tableau de bord ouvre son infobulle : faire passer le curseur par l'en-tête.
9. `assembler_voix.py` garde 1,5 s libre à la fin : sans `--duree` plus long, la dernière réplique est accélérée ×1,12.
10. Boucle d'attente sur « terminé » dans le journal de `rendu_parallele.py` : « segments terminés » arrive avant
    l'assemblage final ; attendre la fin du processus.

11. Bulle d'URL de Chrome malgré `sans_bulle_url` quand un clic navigue et que le routeur redessine un **nouveau** lien
    sous le curseur immobile (aucun `mouseover`) : **outil générique modifié**, `outils/enregistrement/sans_bulle_url.js`
    masque à chaque image, pendant 3 s après chaque clic, tout lien survolé (`a[href]:hover`). Sans effet sur les sélecteurs.
    Cela ne suffit pas : **Chrome ne retire sa bulle qu'au mouvement suivant de la souris**, même quand le `href` a disparu
    (≈ 0,9 s de bulle après le clic sur « Localisation ») : dans le scénario, un déplacement de 2 px juste après le clic.
    À généraliser dans `moteur.js` (`clickAt` sur un lien → micro-déplacement 60 ms après), non fait ici faute de temps
    pour revalider les autres projets.
12. `W('loc1', 'Admin')` accroché à « administrateur » (même racine) : préciser l'occurrence, sinon le geste part 2,6 s
    trop tôt et laisse voir la page Admin > Général (et l'URL du site, masquée à l'affichage : le champ contient « localhost:3000 » sans « http:// », le schéma est dans une liste à part).

## Contrôle qualité
QA (Opus 5.5, `high`, 11 min) sur v2 : 2 bloquants (bulle d'URL, page Général avec l'URL du site), 6 à corriger
(camembert jamais sauvegardé alors que la voix dit « chaque carte garde ses réglages », champs Min / Max annoncés mais
non montrés, survols de l'ordre des règles inversés, « Ses onglets » sans antécédent, titre automatique jamais expliqué,
4 s d'écran fixe pendant un renvoi), 22 mineurs. Tous les bloquants et à-corriger traités, ainsi que 14 mineurs (Tab qui
laisse un champ sélectionné, curseur sur « Terminé » après la roue dentée, infobulles parasites, point du taux survolé,
« Le » → « Activé », € sur la carte Nombre, fin à 0,5 s, easing des zooms, zoom du graphique combiné scindé…) : 5 répliques
réécrites et régénérées seules (528 caractères), prise 3, rendu final, contrôle des passages corrigés image par image.

## Reste imparfait
Voir `fiche.json > ecarts_connus`.

## Temps et modèles (horloge murale, 02/12/2026, départ ≈ 07:25 UTC)

| Phase | Qui (modèle, effort) | Durée |
|---|---|---|
| Lecture des consignes, installation, Metabase 0.65.8 neuf, configuration FR, glossaire 0.65.8 | principal (Opus 5.5, effort de la session) | 15 min |
| Recherche (doc_fr, metabase.com docs + Learn) | sous-agent web (modèle de la session) + principal | 5 min, en parallèle |
| 8 sondes de l'interface, modèles aux colonnes renommées, `plan.py`, `scenes.js` (≈ 200 gestes), 2 TERMINÉ | principal | 45 min |
| Rédaction voyante : 65 répliques, sous-titres, textes des cartes, 0 bloquant | **Rédacteur voyant** (Opus 5.5, `high`, 9 min 30, 214 k jetons) | en parallèle |
| `cartes.py`, `montage.py`, `mots.py`, prise d'essai et rendu d'essai | principal | 25 min |
| Allongement utile (10 répliques), sondes Localisation, 2 TERMINÉ `--explore`, glossaire 0 bloquant | principal | 20 min |
| Voix : 74 répliques, recalage de la chronologie, mots horodatés, prise 1, rendu v1, revue | principal | 35 min |
| Prise 2, rendu v2 | principal | 25 min |
| Contrôle qualité | **QA** (Opus 5.5, `high`, 11 min, 295 k jetons) | 11 min |
| Corrections, 5 répliques régénérées, prise 3, rendu v3, contrôle des passages corrigés (URL encore visible) | principal | ≈ 50 min |
| URL et bulle corrigées, prise 4, rendu final, contrôle image par image, livraison | principal | ≈ 35 min |
| **Total** | | **≈ 3 h 20** (07:25 → 10:45 UTC), dont ≈ 1 h de rendus |

Rôles non utilisés : pas de sous-agent Analyse (pas d'original) ; pas de « scénario par partie » en sous-agents : un seul
Metabase partagé et un état qui se transmet d'une partie à l'autre (la question des ventes est modifiée en parties 2, 3
et 4) rendaient le travail en parallèle plus coûteux que le gain ; les sondes ont rendu l'écriture séquentielle rapide.
Voix générée par le principal (une commande, `generer_voix_api.py`), sans sous-agent Haiku.

ElevenLabs : 1 réplique test + 73 répliques en une prise (5 590 caractères) + 5 réécritures après QA (528 caractères) :
≈ 6 100 caractères envoyés, aucune régénération « pour voir ». Compteur de l'offre (partagé avec les sessions sœurs) :
98 695 → 103 625 / 131 000 (**+4 930** facturés pendant la session, sœurs comprises).
