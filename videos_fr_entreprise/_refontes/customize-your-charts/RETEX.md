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

## Reste imparfait (voir `fiche.json > ecarts_connus`)
Voir la fiche.

## Temps et modèles
À compléter en fin de session.
