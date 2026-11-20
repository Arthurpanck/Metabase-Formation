# Partie C (230,0 → 305,83) : les métadonnées d'un modèle — notes du scénario

Fichier : `travail/how-to-use-models-in-metabase/part_c/scenes.js` (6 scènes `c_*`). Instance d'essai : port 3003.
Contrôle de fin : `--reset` + compte neuf, `--debug --explore` → **TERMINÉ deux fois de suite** (`dbg_04`, `dbg_05`),
196 ancres, temps visés croissants. Essai sans `--reset` (modèle et tableau de bord déjà modifiés) : TERMINÉ (`dbg_03`,
la mise en place répare). Essai headless **avec tempo** (sans `--debug`) : TERMINÉ, retards de 0,4 à 2,5 s dans les scènes
(rattrapés par les ancres), dérive surtout aux coupes (mises en place, `recaler`).

## 1. Point clé : la 0.65 ne se comporte pas comme l'original → démonstration adaptée

Mesuré sur 0.65.6.2 (code du front `app-main.js`, fonction de compatibilité colonne ↔ filtre, puis vérifié dans l'interface) :

| Type de filtre 0.65 | colonnes acceptées |
|---|---|
| Texte ou catégorie (`string`) | colonnes **texte** (et non adresse), ou **booléens qui ont une liste de valeurs** (vrais champs de table : Trial Converted…) |
| Booléen | booléens |
| Nombre | nombres non clés |
| Emplacement | texte typé ville / pays / état / code postal |
| ID | clés (PK / FK) |

- Sur la base d'exemple **SQLite**, `case(contains(...), True, False)` renvoie **0/1** : la colonne « Mentionne l'odeur » du modèle
  est un **Integer** (métadonnées d'un modèle enregistré par l'interface = résultats réels). Elle n'est proposée que par
  « Nombre » ; absente de « Texte ou catégorie » **et** de « Booléen ».
- La typer « Catégorie » dans les métadonnées du modèle **ne change rien** (essayé dans l'interface : absente avant et après).
  Même forcée en `type/Boolean` + « Catégorie » par l'API, elle reste absente de « Texte ou catégorie » (pas de liste de
  valeurs pour une colonne calculée) ; elle n'apparaît alors que dans « Booléen », dès le départ, sans aucune métadonnée.
- La démonstration de l'original (colonne absente → « Catégorie » → présente) est donc **impossible** avec « Mentionne l'odeur ».

**Démonstration retenue (même intention, mêmes gestes, mêmes libellés)** : la colonne du modèle **« Accounts → Country »**
(texte, typée « Pays » par la base) est **absente** de « Texte ou catégorie » (0.65 la réserve aux filtres « Emplacement ») ;
dans « Modifier les métadonnées » du modèle, on lui donne une description et le type **« Catégorie »** → elle **apparaît**
dans « Texte ou catégorie » et se connecte à la carte. Vérifié à chaque essai (journal : `colonnes proposées (avant) : 29
Accounts → Country absente` / `(après) : 30 Accounts → Country présente`).
Pourquoi pas « Emplacement » (colonne sans type → type « Pays ») : il faudrait retirer le type de `ACCOUNTS.COUNTRY` dans la
base (contredit la réplique « les tables ont leurs métadonnées »), la liste serait vide (« pas de frappe »), et l'écran
afficherait « Emplacement » / « Pays » au lieu de « Texte ou catégorie » / « Catégorie » que dit l'original.
Écart à assumer par la voix : l'exemple n'est plus une colonne personnalisée (la réplique 32 sur les colonnes ajoutées reste
une généralité vraie) ; la colonne n'est pas « inconnue » de Metabase, elle est décrite comme un pays et non comme une catégorie.

## 2. Ce que fait chaque scène (instants de l'original ; relevés à 4 i/s, 10 i/s autour du menu « … »)

| Scène | Fenêtre | Déroulé 0.65 (clics = t de l'original) |
|---|---|---|
| `c_table` | 230,0 → 242,08 | coupe vers « Bases de données > Sample Database » (barre latérale fermée par `[`), curseur sur « Accounts » ; mise en place API : modèle trouvé (ou créé), métadonnées de « Accounts → Country » remises (type Pays, sans description), tableau de bord vide vidé ; 231,05 clic « Accounts » → table ; 232,0 survol des lignes ; 233,3 en-tête « Plan » → menu ; 234,55 « Filtrer par cette colonne » → fenêtre Basic / Business / Premium (rien coché) ; 235,4-236,1 survols ; 237,0 « Résumer » (2ᵉ clic de secours si le 1ᵉʳ ne fait que fermer la fenêtre) ; 239,05 « Created At » (par mois) → courbe « Nombre par Created At: Mois » ; 239,75-241,7 survols de « Trial Ends At » |
| `c_expression` | 242,08 → 250,25 | coupe vers `/model/<id>/query` défilé jusqu'à « Colonne personnalisée », curseur sur la pastille « Compte à forte valeur » ; 242,9 clic → éditeur d'expression `case([Moyenne de Payment] > 2000, "Forte valeur", "Standard")`, ouvert jusqu'à la coupe |
| `c_enregistrer` | 250,25 → 261,3 | coupe vers la question ad hoc « Nombre par Compte à forte valeur et Mentionne l'odeur » (tableau croisé) ; 254,7 « Sauvegarder » → « Enregistrer une nouvelle question » (nom automatique) ; **0.65** : 255,45 champ « Où souhaitez-vous enregistrer ceci ? » → 256,15 « Superbe tableau de bord » → 256,75 « Sélectionner ce tableau de bord » → 257,4 « Sauvegarder » (= « Select » de l'original) → tableau de bord en édition avec la carte (258,1) ; 260,8 survol de l'entonnoir |
| `c_filtre_absent` | 261,3 → 281,75 | 261,3 entonnoir « Ajouter un filtre ou un paramètre » → menu ; 262,8-269,9 survol « Texte ou catégorie », clic 269,9 → « Paramètres du filtre » + « Colonne à filtrer / Sélectionner... » ; 271,5 « Sélectionner... » → liste (pas de « Accounts → Country ») ; 272,6-274,4 frappe « country » → « Aucun résultat trouvé » ; curseur vivant jusqu'à 281,5 |
| `c_metadonnees` | 281,75 → 295,75 | coupe vers la page du modèle ; 283,75 survol « … » (infobulle « Déplacer, mettre à la corbeille, et plus… ») ; 284,75 clic → menu ; 285,9 survol « Modifier la définition de la requête », 286,55 « Modifier les métadonnées » → éditeur ; **0.65** : 287,35-288,4 défilement horizontal du tableau (la colonne est la dernière) ; 289,3 en-tête « Accounts → Country » ; 290,9 Description, 291,05 texte collé ; 292,2 « Type de colonne » (Pays) → liste ; 292,9 survol « Pays », 293,6 « Catégorie » ; 295,0 « Enregistrer les modifications » (attente de l'enregistrement avant la coupe) |
| `c_filtre_present` | 295,75 → 305,8 | coupe vers « Superbe tableau de bord » (lecture, la carte) ; 296,5 survol « Abonnements » ; 297,1 crayon « Modifier le tableau de bord » ; 298,35 entonnoir ; 299,05 « Texte ou catégorie » ; 300,4 « Sélectionner... » (« Accounts → Country » maintenant dans la liste, 13ᵉ) ; 300,6-301,05 même recherche « country », tapée vite → 1 résultat ; 301,25 survol, 302,3 clic → pastille « Résultats de l'enquête.Accounts → Country » ; 303-305,5 curseur qui redescend ; fin `anchor(305.8)` (tableau de bord laissé en édition, non sauvegardé, comme l'original) |

## 3. Autres écarts 0.65 / données (avec instants)
- 230,0 : 0.65 ouvre la barre latérale sur « Bases de données » : fermée pendant la mise en place (touche `[`).
- 242,08-250 : l'éditeur de modèle 0.65 affiche les **résultats sous le carnet** (l'original : bouton d'aperçu seul) ; l'éditeur
  d'expression est multi-ligne (« case( … ) ») avec « Annuler / Mettre à jour ».
- 250,25 et 258 : le tableau croisé affiche **0 / 1** (booléens SQLite) au lieu de false / true, et d'autres nombres
  (0 : 15 / 529 ; 1 : 1 / 97 ; original false 54 / 503, true 8 / 77).
- 255,45-257,4 : enregistrement **dans** le tableau de bord (pas de « Saved! Add this to a dashboard? / Yes please! ») ;
  le sélecteur s'ouvre sur « Nos analyses » (récents de l'original absents ; repli codé si l'emplacement proposé diffère).
- 261,3 / 298,35 : menu à 7 types (Sélecteur de date, Regroupement temporel, Emplacement, Texte ou catégorie, Nombre,
  **Booléen**, ID) ; l'original en avait 5 (« Text or Category » en dernier). « Booléen » n'est pas montré.
- 271,5 : la liste des colonnes s'ouvre **au-dessus** de « Sélectionner... » (place disponible), sous lui une fois filtrée.
- 284,75 : menu « … » du modèle 0.65 : Modifier la définition de la requête, Modifier les métadonnées (badge « 29% »),
  Revenir à la question enregistrée, Déplacer, Dupliquer, Déplacer vers la corbeille (pas de « Verify this model » ni
  « Usage insights »).
- 287,35-288,4 : défilement horizontal ajouté (étape en plus, rapide) ; 292,2 : la liste « Type de colonne » d'une colonne
  texte est courte (Ligne globale / Commun : Catégorie, Description, Titre / Emplacement : Ville, Pays, État, Code postal…),
  pas de défilement nécessaire : survol de « Pays » puis « Catégorie ».
- 302,5 : pastille « Résultats de l'enquête.Accounts → Country » (original « Survey result → Mentions smell »).

## 4. Libellés FR réellement affichés (citables par la voix)
Bases de données, Sample Database, Accounts, Plan, Filtrer par cette colonne, Distribution, Valeurs distinctes, Combiner des
colonnes, Recherche dans la liste, Tout sélectionner, Basic / Business / Premium, Ajouter un filtre, Résumer, Résumer par,
Nombre, Regrouper par, Created At, par mois, « Nombre par Created At: Mois », Trial Ends At, Terminé ·
Requête, Colonnes, Paramètres, Colonne personnalisée, Compte à forte valeur, Mettre à jour, Annuler ·
« Nombre par Compte à forte valeur et Mentionne l'odeur », Sauvegarder, Enregistrer une nouvelle question, Nom
(« Résultats de l'enquête, Nombre, Regroupé par Compte à forte valeur et Mentionne l'odeur »), Description, Où
souhaitez-vous enregistrer ceci ?, Sélectionner une collection ou un tableau de bord, Nos analyses, Superbe tableau de bord,
Sélectionner ce tableau de bord · Vous êtes en train d'éditer ce tableau de bord., infobulle « Ajouter un filtre ou un
paramètre », Texte ou catégorie, Paramètres du filtre, Libellé (Texte), Type de filtre ou de paramètre, Opérateur de filtre
(Est), Colonne à filtrer, Sélectionner..., Rechercher..., Aucun résultat trouvé · infobulle « Déplacer, mettre à la corbeille,
et plus… », Modifier la définition de la requête, Modifier les métadonnées, Nom d'affichage, Description, Type de colonne,
Pays, Catégorie, Enregistrer les modifications · Abonnements, Modifier le tableau de bord, Accounts → Country.
Noms de données en anglais (Accounts, Plan, Created At, Country…). Ne pas citer « Booléen » (écran non expliqué).

## 5. Points fragiles pour la prise réelle
- 255,45 → 257,4 : quatre clics en 2 s dans deux fenêtres ; chaque étape attend sa cible (sélecteur, bouton
  « Sélectionner ce tableau de bord », champ qui affiche le tableau de bord) : en prise, retard possible, rattrapé par les ancres.
- 237,0 : « Résumer » pendant que la fenêtre du filtre est ouverte : 2ᵉ clic natif si « Résumer par » n'apparaît pas en 1,5 s.
- 271,5 / 300,4 : 2ᵉ clic natif si la liste des colonnes n'apparaît pas.
- 297,1 : l'icône « Ajouter un titre ou du texte » apparaît sous le curseur après le crayon : le curseur repart aussitôt
  vers l'entonnoir ; une infobulle peut clignoter 0,2-0,4 s (à vérifier sur la prise).
- Tableau de bord laissé **en édition non sauvegardée** à 281,75 et à 305,83 : `page.on('dialog', accept)` installé dans
  `c_table` (`P().__dlgOk`) pour accepter un éventuel « Quitter le site ? » (pas vu en headless). La partie D en profite.
- `corrigerTraduction()` installé par `c_table` seulement si `M.__corrige` n'est pas posé : si la partie A l'installe, qu'elle
  pose `M.__corrige = true` (sinon un 2ᵉ gestionnaire de route, sans effet visible).
- Le défilement horizontal de l'éditeur de métadonnées est fait par script (`scrollLeft`, 14 pas entre 287,35 et 288,4) : la
  grille est virtualisée, la colonne n'existe dans le DOM qu'après le défilement.

## 6. Besoins de données / demandes à l'orchestrateur
- **noms.json** (projet) : ajouter les clés utilisées par la partie C (déjà dans `part_c/noms.json`) :
  ```json
  "colonne_filtre": "Accounts → Country",
  "recherche_filtre": "country",
  "description_colonne_filtre": "Pays du compte (code ISO à deux lettres)"
  ```
- **preparer_donnees.py** : rien d'obligatoire. `--reset` supprime déjà le nouveau modèle (nom) et la question enregistrée
  dans le tableau de bord, et recrée « Superbe tableau de bord » vide. La scène `c_table` répare de toute façon (métadonnées
  de « Accounts → Country » du modèle, cartes et filtres du tableau de bord).
- Prérequis de la partie B : le nouveau modèle doit être dans **Nos analyses** (collection racine) avec le nom
  `noms.json > modele` ; `c_table` prend le plus récent. S'il manque (essai seul), il est créé avec les métadonnées d'un
  enregistrement par l'interface (`POST /api/dataset` → `results_metadata`).
- Voix (traducteur) : répliques 34-39 à réécrire autour de « Accounts → Country » (voir §1) ; la réplique 34 (« une colonne
  booléenne Mentionne l'odeur ») ne peut plus être dite telle quelle.
