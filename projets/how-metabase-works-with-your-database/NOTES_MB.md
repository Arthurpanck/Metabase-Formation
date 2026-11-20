# 062 — passages Metabase (scenes_mb.js), notes du sous-agent scénario

Metabase 0.65.6.2 FR, édition libre, base d'exemple « Sample Database » (SQLite). Viewport 1518×844 (fenêtre de l'original
mesurée : x 201..1718, y 118..961 du cadre, échelle 1:1 ; CSS = px − (201, 118)). Instants relevés à 4 i/s
(`travail/how-metabase-works-with-your-database/mb_releves/`), zooms remesurés par SIFT image à image.

## Scènes (coupes franches par `commun.js > coupe`, mise en place dans `pret`)
| scène | début | contenu FR | mise en place |
|---|---|---|---|
| m02 | 62,80 | Accueil → « Nouveau » → « Requête SQL » ; frappe 64,25-66,0 ; survol ANALYTIC_EVENTS / PRODUCTS ; ▶ (infobulle « Exécuter la requête (Ctrl + entrée) ») 68,4 ; mascotte 72,83 | curseur sur « Nouveau » |
| m04 | 84,10 | même éditeur, requête exécutée, mascotte ; rien n'est cliqué (zooms) | URL `/question#` native, bord de l'éditeur tiré à 304 px, exécution, mascotte, curseur caché |
| m06 | 101,43 | « Nouveau » → « Question » → « Sample Database » → « Orders » ; icône « Joindre des données » → « Sample Database » → « Products » ; « Ajoutez des filtres pour affiner votre réponse » → « Created At » → « 12 derniers mois » ; « Choisissez une fonction ou une métrique » → « Nombre de lignes » ; « Choisissez une colonne pour regrouper par » → section « Products » → « Category » | curseur sur « Nouveau » |
| m08 | 118,60 | « Visualiser » (tableau) ; clic sur la valeur de Doohickey → « Voir ces enregistrements » | URL du carnet de m06, affichage tableau verrouillé |
| i1 | 128,87 | pastille « Created At est mars 2 – avr. 1, 2026 » → calendrier « Entre » (Mars / Avril 2026) ; clic 2 mars, clic 26 mars ; survol « Mettre à jour le filtre » (non cliqué, comme l'original) | URL du carnet, filtre `between` |
| m10 | 135,80 | « Choisissez une fonction ou une métrique » → « Nombre de lignes » ; « Choisissez une colonne pour regrouper par » → « Category » ; « Visualiser » → barres « Nombre par Category » | URL du carnet Products + filtre, bouton « Résumer » cliqué (étape vide) |
| i2 | 148,47 | interrupteur « Afficher le SQL » → panneau « SQL pour cette question » (lien « Convertir cette question en SQL ») | URL de la question m10, « Éditeur » cliqué (en-tête « Visualisation », « Sauvegarder ») |
| m12 | 183,80 | « Bases de données » → carte « Sample Database » → table « Accounts » → icône livre « En savoir plus sur cette table » → page « Détails » → « Champs de cette table » → « Champs dans Accounts » | `/browse/databases` |
| i3 | 197,07 | « Nombre par Created At: Mois » (Orders) ; pastille « Product → Category est Gadget » → « Tout sélectionner », Gadget ✓, Doohickey, Gizmo → coche « Gizmo » ; « Mettre à jour le filtre » non cliqué | URL `/question#` (courbe) |
| m14 | 373,77 | barre latérale « DONNÉES » → « Modèles » → « Orders + People » → bouton « Éditeur » → « Filtre » → « Created At » → « 12 derniers mois » | accueil, curseur sous « Corbeille » |

Zooms : `zooms_mb.json` (format montage, CSS, point fixe), recalés sur la mise en page FR par simulation
(`simzoom` : capture --debug posée dans le cadre 1920×1080, comparée à l'image de l'original) puis vérifiés sur une prise de
test rendue par `composer.py` (copie du projet, Xvfb :97).

## Écarts de version (à reporter dans videos_fr/README.md)
- Requête : `'2027-01-01'` au lieu de `'2024-01-01'` (base d'exemple décalée de +3 ans : mêmes résultats 12 / 21 / 21 / 17) ;
  en-tête `count(*)` en minuscules (SQLite).
- Mascotte de 72,83 (effet de montage de l'original) : SVG dessiné d'après l'image de l'original, injecté dans la page,
  245×181 px au lieu de 227×168 (le code français est un peu plus large).
- Menu « Nouveau » : Question / Requête SQL / Tableau de bord (« Exploration IA » et « Document » masqués).
- « Pick your starting data » / « Pick data to join » (fenêtres) → petit sélecteur 0.65 : un clic de plus sur « Sample Database ».
- Pastille de filtre : « Created At est dans le/la 12 mois précédents » (traduction officielle) ; raccourci cliqué « 12 derniers mois ».
- m08 : la 0.65 afficherait des barres après « Visualiser » ; affichage tableau verrouillé dans l'URL (comme l'original) ;
  Doohickey = 713 (1 251 dans l'original : données différentes) ; « See these Orders » → « Voir ces enregistrements ».
- i1 / i2 / i3 : l'original incruste un recadrage de la fenêtre sur la face cam ; ici coupe vers la fenêtre complète + zoom.
  i1 : mars-avril 2026 (2025 dans l'original). i2 : bouton texte « View SQL » → interrupteur à icône « Afficher le SQL »,
  SQL généré propre à SQLite (`DATETIME(…)`).
- m12 : même chemin que l'original (pages de référence toujours présentes en 0.65) ; la page de la table s'intitule
  « Détails » (« Accounts » dans l'original), « Voir ce/cette table » / « Modifier » ; types de données SQL
  (BIGINT, CHARACTER VARYING…) au lieu de type/… ; plusieurs champs « Aucun type de champ ».
- i3 : « Product → Category is Gadget » (« is » non traduit en 0.65.6.2) corrigé à l'affichage en « est ».
- m14 : bouton « Éditeur » (texte) au lieu de l'icône ; bannière « Créez des modèles… » de la page Modèles fermée pour le compte
  de la prise (réglage utilisateur).
- Masqués partout : bouton Metabot de l'en-tête, « Demander à Metabot » de l'éditeur SQL, aide IA de l'éditeur vide,
  infobulle « Ctrl+clic… », bulles d'URL de Chrome (href retirés, remis au clic).

## Objets / réglages
Aucun objet Metabase créé ; `preparer_donnees.py` inchangé. Pendant la prise : `PUT /api/setting/dismissed-browse-models-banner`
(réglage du compte neuf). Les identifiants de tables / champs sont lus dans `/api/database/:id/metadata` au premier passage.

## Pièges rencontrés (nouveaux)
- Fenêtre de l'original : `fenetre_ref` du storyboard (155, 97, 1610, 933) comprenait l'ombre ; fenêtre réelle 1518×844 en (201, 118).
- Décalage constant ≈ 0,27 s entre l'instant DOM (ancres) et l'image dans raw.mkv (curseur compris) : corrigé globalement au
  montage (`--t0`) par l'orchestrateur ; `vu(t)` ancre les apparitions de contenu après deux images seulement.
- Carnet ouvert par URL : ligne « Joindre des données » centrée (flex en colonne, `align-items: center`, classe posée après le
  rendu par un changement d'attribut que l'observateur `childList` ne voit pas) ; le même carnet construit au clic est aligné à
  gauche → `align-items: flex-start` reposé toutes les 150 ms (`setInterval` dans `nettoyer`).
- Question SQL ouverte par URL (`/question#` native) : non exécutée, et éditeur haut de 256 px (304 px pour « Nouveau → Requête
  SQL ») ; la poignée (8 px) n'a pas de sélecteur stable (`.drag-handle` absent après exécution) → glisser le bord bas
  (bas − 3 px) avant l'exécution.
- Carnet ouvert par URL sans agrégation : pas d'étape « Résumer » vide → cliquer le bouton « Résumer » dans la mise en place.
- Pastille de filtre : carnet = `button "… close icon"`, question = `data-testid="filter-pill"`.
- Infobulle « Masquer le SQL » maintenue par le focus après le clic → `document.activeElement.blur()`.
- Jours du calendrier : `button` nommé « 2 mars 2026 » ; les jours hors du mois existent en double, cachés → `filter({visible: true})`.
- `goto` vers le même chemin avec un autre `#` ne recharge pas (scène essayée seule) → `reload()` dans la mise en place.
- Prise de test d'un sous-agent : `moteur.js --record` écrit `anchors.json` dans le dossier du projet → enregistrer sur une
  COPIE du projet (`travail/…/mb/copie`) pour ne pas écraser la prise de l'orchestrateur.

## Validation
- `--debug` TERMINÉ deux fois de suite (compte neuf + `--reset`) : `travail/…/dbg_mb_ok1`, `dbg_mb_ok2` ; puis
  `--debug --explore` TERMINÉ : `travail/how-metabase-works-with-your-database/ecran_mb` (captures du traducteur).
- Prise de test réelle (Xvfb :97, copie du projet) rendue par `composer.py` avec `--t0` = raw.mkv.t0 + 0,27 :
  actions au même instant que l'original (±0,1 s) sur m02-m04, m06-i2, m12-i3, m14 ; zooms conformes.
- Zooms m02/m04 : point fixe y = 20 (et non 38/53 de l'original) pour garder hors champ l'en-tête des résultats, la mise en
  page FR étant ~15 px plus basse ; zoom des résultats m04 en y = 802 (la mascotte reste hors champ).
