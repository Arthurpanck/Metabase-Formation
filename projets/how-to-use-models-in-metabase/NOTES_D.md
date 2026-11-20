# Partie D (305,83 → 362,72 s) — notes du sous-agent « Scénario par scène »

Metabase 0.65.6.2 en français, instance de test http://localhost:3004. Scénario : `part_d/scenes.js` (4 scènes `d_modele`,
`d_visualiser`, `d_persistance`, `d_recap`). Contrôle de fin : voir la dernière section.

## Instants relevés sur l'original (4 i/s puis 10 i/s, `-ss T` image par image)
| Instant | Événement de l'original | Dans le scénario |
|---|---|---|
| 305,83 | coupe : page du modèle « Survey results » (table) ; curseur invisible jusqu'à 308,5 | `K.coupe(305.83, /model/<id>)`, curseur hors cadre |
| 308,45-309,05 | la main entre par le haut (au-dessus de Search), arrive sur « + New » | `hoverAt(309.05, Nouveau, dur 0.6)` |
| 309,2 | clic « + New » (menu ouvert à 309,3) | `clickAt(309.2)` |
| 309,7-309,9 | descend sur « Question » (sans clic) | `hoverAt(309.92, Question)` |
| 310,07 | saut : carnet « Average of Payment by Date Received: Month » (Invoices), curseur sur Visualize | coupe `/question/notebook#…` |
| 313,05 | clic « Visualize » (le carnet disparaît à 313,2 ; courbe à 313,75) | `clickAt(313.05)`, ancre 313,75 au rendu |
| 315,4-316,0 | le curseur glisse au milieu du graphique (0,559 × 0,597 de la fenêtre) | `hoverAt(316.0, xy)` (sous la courbe : pas d'infobulle) |
| 317,45 | coupe : retour au carnet, curseur sur Visualize | coupe (même URL) |
| 320,45 | coupe : la courbe revient, curseur au milieu (raccord de deux prises) | clic réel sur « Visualiser » entre deux ancres de la grille, curseur posé au milieu |
| 325,0-325,9 | la main monte vers l'engrenage (infobulle « Settings » 325,9) | `hoverAt(325.9, Paramètres)` |
| 326,15 | clic engrenage (menu à 326,2) | `clickAt(326.15)` |
| 326,7-327,0 / 327,3 | descend sur « Admin settings », clic (admin à 327,4) | « Admin », `clickAt(327.3)` |
| 327,9-328,5 / 328,62 | onglet « Performance », clic (page à 328,7) | « Performances », `clicLien(328.62)` |
| 328,9-329,5 / 329,62 | « Model persistence », clic (page à 329,7) | « Persistance des modèles » (barre latérale), `clicLien(329.62)` |
| 329,9-330,6 / 330,85 | interrupteur « Disabled », clic → « Enabled » à 330,9, toast « Saved » 331,0-335,75 | `clickAt(330.85, piste)` |
| 334,0-334,4 / 334,62 | liste « Refresh models every… » ouverte à 334,7 (6 hours sélectionné) | `clickAt(334.62)` |
| 336,22 | liste refermée (fermée à 336,3) sans changement | clic sur le champ (Échap de secours) |
| 336,75-344,5 | curseur **invisible** (immobile, masqué par l'enregistreur de l'original) | curseur visible : s'écarte de la liste puis dérive lentement (337,4 ; 341,5) |
| 344,95-345,55 | la main monte vers « Exit admin » | vers le bouton de l'application (grille) |
| 345,55-346,15 | « Exit admin » survolé puis enfoncé | 0.65 : clic grille 345,65 → menu → « Appli principale » survolé 346,15 |
| 346,25 | page « Models » (aucun curseur jusqu'à 351,5) | ancre de coupe AVANT le clic réel sur « Appli principale », `goto /browse/models`, curseur hors cadre |
| 351,5 | récap : éditeur du modèle (Summarize en haut), curseur sur « Average of Payment » | coupe `/model/<id>/query`, carnet défilé (« Résumer » en haut) |
| 353,83 | modale « Pick your starting data » (Recents : Survey results), curseur en haut à droite | coupe : `/question/notebook` → « Parcourir tout » → « Nos analyses » |
| 353,95-354,6 / 354,92 | vers « Survey results », clic (carnet à 355,0) | `clickAt(354.92, Résultats de l'enquête)` |
| 355,2-355,5 / 355,62 | « Pick the metric », clic (menu à 355,7) | « Choisissez une fonction ou une métrique » |
| 356,2 / 356,42 | « Average of … » surligné, clic (sous-menu à 356,5) | « Moyenne de ... » |
| 356,7 / 356,9 | « Average of Payment » puis « Feedback - Account → Rating » surligné (sans clic) | survols |
| 357,17 | coupe : éditeur de métadonnées, colonne « Mentions smell » (description) | colonne **« Accounts → Country »** (celle de la partie C), description visible |
| 357,3-357,6 / 357,92 | vers « Column type », clic (liste à 358,0) | « Type de colonne » |
| 358,5-359,5 | parcours de la liste (défilement bas puis haut), « Category » surligné à la fin | molette bas 358,75, haut 358,88, survol de « Catégorie » 359,5 |
| 359,58 | coupe : Admin › Performance (Database caching settings), curseur sur l'onglet Performance | coupe `/admin/performance/databases` (persistance désactivée par l'API AVANT le goto) |
| 359,75-360,15 / 360,22 | « Model persistence », clic (page à 360,3) | `clicLien(360.22)` |
| 360,65-361,2 / 361,5 | interrupteur, clic → « Enabled » + « 6 hours » à 361,6 ; **pas de toast** | `clickAt(361.5)`, toast masqué dans le récapitulatif |
| 362,72 | la fenêtre disparaît (écran de fin fait au montage) | `anchor(362.72)` sans changement d'écran, puis persistance désactivée par l'API |

## Ce que fait chaque scène
- **d_modele** (305,83 → 310) : mise en place hors tempo (`miseEnPlace()`, idempotente) : route de correction de la traduction,
  recherche par l'API du NOUVEAU modèle `noms.json > modele` (type model, collection racine, le plus récent) ; s'il manque
  (essai seul), création avec `ids.json > requete_modele` ; colonne « Accounts → Country » réglée (description
  `description_colonne_filtre`, type `type/Category`) si elle ne l'est pas ; persistance désactivée si elle est active. Coupe
  vers la page du modèle, « Nouveau », survol de « Question ».
- **d_visualiser** (310,07 → 325) : carnet ad hoc Invoices « Moyenne de Payment par Date Received: Mois » (courbe),
  « Visualiser », raccord de deux prises de l'original (317,45 / 320,45).
- **d_persistance** (325 → 346,27) : Paramètres → Admin → Performances → Persistance des modèles → Activé ; liste des
  fréquences ouverte puis refermée ; sortie par « Appli principale » et coupe vers « Modèles ».
- **d_recap** (351,5 → 362,72) : les 5 coupes rapides du récapitulatif rejouées réellement en français.
- `ESSAI_SEUL=1` : en `--record`, le tempo démarre au début de la partie (sinon `at(305.8)` attend 305 s). Sans effet en
  `--debug` et dans la prise complète.

## Adaptations 0.65 et écarts (instants de l'original)
- 309,2 : menu « Nouveau » = Question / Requête SQL / Tableau de bord (Collection et Model absents en 0.65 ; IA et Document masqués par `K.nettoyer`).
- 310,07 : le carnet 0.65 n'affiche pas d'étape « Filtre » vide (seulement l'icône de filtre sous « Données »). Titre
  « Moyenne de Payment par Date Received: Mois », sous-titre « Sample Database / Invoices », « Affichage de 132 lignes »,
  axe « janvier 2022 … janvier 2030 » (mêmes années que l'original).
- 313,05 : pas de « Doing science… » visible (requête rapide) ; la courbe apparaît à 313,75 comme l'original.
- 326,15 : l'engrenage est en 0.65 un bouton à **icône de grille** nommé « Paramètres » ; son menu = carte du compte (nom
  « Metabot », e-mail du compte neuf), Appli principale, Admin, Studio de données, Monitor, Embedding hub, Aide, Se déconnecter
  (l'original : Account settings, Admin settings, Help, About Metabase, Sign out). Les libellés « Monitor » et « Embedding hub »
  sont en anglais dans la 0.65.6.2.
- 327,4 : l'administration s'ouvre sur « Général » (l'original : « Getting set up »). Onglet **« IA »** de l'administration
  masqué (fonction d'IA). « Persistance des modèles » est dans la barre latérale de « Performances » (l'original : sous-onglet).
- 329,7 : le texte « This will create a table for each of your models… » reste en anglais dans la 0.65.6.2 : la traduction
  officielle existe mais sa clé porte `$${ 0 }` au lieu de `${ 0 }` → corrigée à l'affichage (`corrigerTraductionD`, route sur
  le document HTML, remplace `K.corrigerTraduction` qu'elle inclut). Texte affiché : « Cela créera une table pour chacun de vos
  modèles dans un schéma dédié. Metabase les actualisera selon un calendrier. Les questions et les requêtes qui utilisent vos
  modèles interrogeront ces tables. » `TRADUCTION_BRUTE=1` : sans correction.
- 331,0 : toast « Saved » non traduit en 0.65.6.2 (la traduction officielle de « Saved » est « Enregistré ») → texte remplacé
  par « Enregistré » dans la page (`nettoyerD`).
- 336,75-344,5 : l'original n'affiche plus le curseur ; ici il reste visible (dérive lente, sans survol d'élément).
- 345,55-346,2 : pas de bouton « Exit admin » en 0.65 : grille → « Appli principale » (clic réel), puis coupe vers « Modèles »
  à 346,25 (l'original arrive directement sur « Models » ; l'accueil chargé entre les deux ancres n'est jamais filmé).
- 346,25 : page « Modèles » 0.65 (bandeau « Créez des modèles pour nettoyer et combiner des tables… », barre latérale ouverte,
  « Modèles » surligné) : **7 modèles** dont le nouveau « Résultats de l'enquête » (l'original en liste 6, sans le nouveau).
- 351,5 : l'éditeur de modèle 0.65 (onglets « Requête / Colonnes / Paramètres », « Annuler », « Enregistrer les modifications »)
  montre l'aperçu des résultats dans sa moitié basse ; les jointures s'affichent « Invoices + Feedback / Accounts ».
- 353,83 : 0.65 n'a pas d'onglet « Recents » visible d'office ; « Éléments récents » d'un compte neuf est vide (« Nous n'avons
  rien trouvé ») → modale « Choisissez vos données de départ » ouverte par « Parcourir tout », colonne « Nos analyses » (Activité
  des utilisateurs, Examples, Pages vues, Prospects qualifiés, Résultats de campagne, Résultats de l'enquête, Tickets
  d'assistance). **À aligner** sur le choix de la partie qui joue 195,6-196,4 (même sélecteur dans les deux plans) si elle a
  pris le petit sélecteur (« Nos analyses » du menu) : remplacer la mise en place de la coupe 353,83 en conséquence.
- 355,62-356,9 : les menus « Fonctions de base » et « Moyenne de ... » s'ouvrent **vers le haut** en 0.65 (placement
  automatique) ; la liste des colonnes contient « Mentionne la couleur / Mentionne l'odeur » (entiers 0/1 sur SQLite).
- 357,17 : colonne « Accounts → Country » au lieu de « Mentions smell » (consigne de l'orchestrateur, cohérent avec la partie
  C) ; le type affiché est « Catégorie » (l'original montrait « No special type », image d'avant le changement). Groupes de la
  liste 0.65 différents de l'original (Ligne globale / Commun / Emplacement / Financier / Numérique / Autre).
- 361,6 : toast « Enregistré » masqué dans le récapitulatif (l'original n'en montre pas).

## Libellés FR réellement affichés (la voix peut les citer)
« Nouveau » (Question, Requête SQL, Tableau de bord) ; « Visualiser » ; « Moyenne de Payment par Date Received: Mois » ;
bouton « Paramètres » (icône grille, pas d'engrenage : dire « le bouton des paramètres », pas « l'engrenage ») ; menu
« Admin », « Appli principale » ; « Admin Metabase » ; onglet « Performances » ; « Mise en cache de la base de données » ;
« Persistance des modèles » ; « Activez la persistance des modèles pour que vos modèles (et les requêtes qui les utilisent) se
chargent plus rapidement. » ; interrupteur « Désactivé » / « Activé » ; « Actualiser les modèles toutes les… » « 6 heures »
(Heure, 2 heures, 3 heures, 6 heures, 12 heures, 24 heures, Personnalisé…) ; toast « Enregistré » ; page « Modèles » ;
éditeur « Requête », « Colonnes », « Paramètres », « Annuler », « Enregistrer les modifications » ; « Choisissez vos données
de départ », « Parcourir tout », « Éléments récents », « Nos analyses » ; « Choisissez une fonction ou une métrique »,
« Fonctions de base », « Moyenne de ... », « Feedback - Account → Rating » ; « Nom d'affichage », « Description »,
« Type de colonne », « Catégorie ». Il n'y a PAS de « Quitter l'administration » ni de « Paramètres d'administration » en 0.65.6.2.

## Points fragiles pour la prise réelle
- Chargements lents (page du modèle : 3,5 s en `--record` sur l'essai ; admin) : toutes les ancres sont posées après l'état final.
- 320,45 : clic réel sur « Visualiser » entre deux ancres, attente du graphique (`svg path` > 10, 30 s max).
- `clicLien()` : les liens de l'administration naviguent sans `href` (vérifié : aucun repli) ; si un jour ce n'est plus le cas,
  le repli remet le `href`, clique, puis le retire (bulle d'URL de Chrome sinon visible : vue sur un essai `--record`).
- 346,25 : l'ancre de coupe doit rester AVANT le clic sur « Appli principale » (sinon une image de l'accueil « Chargement… »).
- 359,58 : la persistance doit être désactivée AVANT le `goto` (les réglages sont lus au chargement du document : sinon la page
  montre déjà « Activé »).
- 357,17 : le tableau des métadonnées est virtualisé : l'en-tête « Accounts → Country » n'existe qu'après défilement horizontal
  (fait par script dans la mise en place de la coupe).
- La partie C laisse `page.on('dialog', accept)` : sans effet ici (aucune fenêtre de confirmation dans la partie D).
- Survols de la courbe (316 ; 320,5-325) : point choisi sous la courbe, aucune infobulle vue sur l'essai `--record`.
- Essai `--record` de la partie seule (écran :94, `raw_test.mkv`, non versionné) : images vérifiées aux instants clés
  (menus, toast, liste des fréquences, transition 346,23 → 346,27, récapitulatif), pas de bulle d'URL après correction.

## Besoins de données / demandes à l'orchestrateur
- `preparer_donnees.py` : rien d'obligatoire. Le `--reset` désactive déjà la persistance (`PUT /setting/persisted-models-enabled
  false`, vérifié : True → False). Le scénario la désactive aussi lui-même : `POST /api/persist/disable` au début si besoin, avant
  la coupe 359,58, et après l'ancre finale (**rien ne reste activé** après la prise).
- Proposé pour `commun.js` (si l'orchestrateur préfère une seule route pour toutes les parties) : dans `corrigerTraduction`,
  ajouter après la boucle des apostrophes :
  ```js
  for (const msgs of Object.values(tr)) for (const [k, v] of Object.entries(msgs)) {
    if (/^This will create a table for each of your models/.test(k) && k.includes('$${ 0 }')) {
      const k2 = k.replace('$${ 0 }', '${ 0 }');
      const v2 = { ...v, msgid: k2, msgstr: (v.msgstr || []).map(x => x.replace('$${ 0 }', '${ 0 }')) };
      msgs[k2] = v2; (tr[''] = tr[''] || {})[k2] = v2;
    }
  }
  ```
  et dans `nettoyer()` : masquer l'onglet « IA » (`a[href|data-href="/admin/metabot"]` → `li` en `display:none`) et remplacer le
  texte « Saved » des toasts (`[aria-label="undo-list"]`) par « Enregistré ». En attendant, `scenes.js` de D le fait seul
  (`corrigerTraductionD`, `nettoyerD`).
- `noms.json` : clés utilisées : modele, colonne_filtre, description_colonne_filtre, forte (copie à jour de celui du projet).

## Contrôle de fin
- Avec le `preparer_donnees.py` à jour (seuil 1000, remappage Account ID retiré) : `--reset` + compte neuf, puis
  `moteur.js part_d --debug --explore` : **TERMINÉ deux fois de suite** (`dbg_10`, `dbg_11`), 116 ancres, temps visés strictement
  croissants (305,804 → 362,72). Persistance des modèles à `false` après chaque essai.
- `--scene d_recap` seul : TERMINÉ (`dbg_recap_seul`).
- Essai `--record` de la partie seule (`ESSAI_SEUL=1`, écran :94, `raw_test.mkv` + `record_test.log`, non versionnés) : TERMINÉ,
  retards ≤ 1,4 s, images contrôlées (avant la bascule vers la colonne Country, le reste du scénario est inchangé depuis).
- Dossiers `dbg_x1`…`dbg_x5` : explorations de l'interface 0.65 ; `dbg_01`…`dbg_09` : essais intermédiaires.
