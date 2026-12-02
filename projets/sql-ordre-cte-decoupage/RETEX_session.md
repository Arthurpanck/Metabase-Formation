# Retour d'expérience : création « Comprendre une requête SQL : ordre des clauses, CTE, découpage »

Session parallèle (une des 4) de la mise à jour de la playlist Avancé de `videos_fr_entreprise/`. Livrée :
`videos_fr_entreprise/_livraisons/avance-sql-ordre-cte-decoupage.mp4` (6:30) + fiche `.md`. Metabase **0.65.8** (miroir
`mirror.gcr.io`, latest du jour), FR, mode clair. Branche `claude/creation-avance-sql`.

## Contenu
42 répliques, ≈ 6 min 26 de voix + fin commune. Alternance de motion design (une page `anim/anim.html` filmée dans la même
prise, plein cadre au montage par un zoom ×1,2) et de prises réelles :
1. titre animé (3 pastilles : ordre des clauses, CTE, découper) ;
2. éditeur graphique (question préparée : Orders, Product → Rating ≥ 4, Somme de Total par Product → Category, tri) →
   « Afficher le SQL » : chaque bloc pointé sur sa clause dans le panneau ; « Convertir cette question en SQL » survolé ;
3. animation : ordre d'écriture (rôle, obligatoire / facultative), puis les mêmes blocs qui **se réordonnent** en ordre
   d'exécution avec les **compteurs réels** de la requête (18 760 → 10 525 commandes → 4 → 3 catégories), puis l'alias né
   dans SELECT (flèche barrée vers WHERE, validée vers ORDER BY) et WHERE (lignes) / HAVING (groupes) ;
4. éditeur SQL pas à pas, exécution à chaque étape : `SELECT * … LIMIT 10` → JOIN → WHERE → GROUP BY → alias dans WHERE
   (**vraie erreur** `column "chiffre_affaires" does not exist`) → HAVING → ORDER BY ;
5. animation : question métier, sous-requêtes imbriquées (cadres de l'intérieur vers l'extérieur, calcul ×2), gabarit
   `WITH nom AS (…)`, requête en 3 CTE (étapes, lectures, réutilisation, temporaires), méthode en 4 temps ;
6. éditeur SQL : découpage réel (commentaire `--`, étape depenses testée par `SELECT * FROM depenses` = 1 746, étape moyenne
   testée = 865,19, requête finale = 752 clients), astuce de débogage, bouton de mise en forme ;
7. bonus : question enregistrée « Dépenses par client » réutilisée par `WITH depenses AS ({{#id}})` (865,19) ;
8. résumé animé, fin commune `ajouter_fin.py`.

## Ce qui est nouveau (méthode)
- **La voix fait le tempo, gestes calés sur des mots.** Pas d'original : le texte est écrit (rédacteur voyant) après le
  test à vide, les clips générés, puis `outils_projet/temps.py` enchaîne les répliques (écart 0,4 s, 0,8 s au changement de
  scène, respirations choisies, durée mini quand les actions sont plus longues que la parole) et horodate chaque **mot**
  (Whisper medium sur chaque clip rogné comme le fait `assembler_voix.py`). `scenes.js` n'a aucun instant en dur : `W(id,
  'motif', k, décalage)` donne l'instant du mot ; avant la voix, estimation par position dans le texte. Après la voix, un
  `--debug` liste les `MOT INTROUVABLE` (Whisper écrit « 4 » au lieu de « quatre », « des penses », « Request », « tirées ») ;
  corriger les motifs, pas la voix. Les zooms (`outils_projet/montage.py`) et les sous-titres sont calculés de la même façon.
  Gain : ajouter 3 répliques après coup (durée trop courte : 5:54) n'a demandé que la renumérotation et un recalcul.
- **Copie PostgreSQL de la base d'exemple** (`preparer_donnees.py`, repris du projet 043) **indispensable pour une vidéo
  sur le SQL** : SQLite (base d'exemple 0.65) accepte un alias du SELECT dans WHERE (pas d'erreur à montrer) et le bouton
  « Auto-format » n'y fait rien ; sur PostgreSQL, l'erreur standard s'affiche et la mise en forme fonctionne.
- **Animation de réordonnancement** : chaque clause est un bloc positionné en absolu ; l'ordre d'exécution ne change que
  `top` (transition CSS 0,9 s). Même scène pour l'écriture, l'exécution et les conséquences : le spectateur suit les blocs.
- **Prononciation testée sur une réplique dédiée** (213 caractères) : SELECT, FROM, JOIN, WHERE, GROUP BY, HAVING, ORDER BY,
  LIMIT, WITH, CTE, « Common Table Expression » sont lus correctement **tels quels** par Clémence (Whisper fr et en les
  reconnaissent) ; l'orthographe phonétique (« ouère »…) est inutile en `eleven_v4`. `texte_oral` gardé pour les nombres
  longs, « SELECT étoile », « Contrôle Entrée », « chiffre-affaires ».
- **Whisper `large-v3` est disponible** dans le conteneur : à utiliser pour lever un doute (« Request SQL » de medium = « Requêtes SQL »).

## Pièges rencontrés (à reporter dans PIÈGES par le chef d'orchestre)
| Symptôme | Cause | Solution |
|---|---|---|
| Ligne insérée au mauvais endroit, « orders.total » devenu « orders.subtotal » | la liste d'autocomplétion de CodeMirror, ouverte ~200 ms après la frappe, couvre la ligne visée : le clic « fin de ligne » choisit une suggestion | `fermerListe()` (attente 250 ms + Échap tant qu'une `listbox` est visible) avant chaque clic, Entrée et exécution |
| Chaque exécution attend 30 s en `--debug` | `locator.textContent()` attend l'élément (« Nombre de lignes » absent avant la 1ʳᵉ exécution ou pendant le chargement) | lecture par `page.evaluate` sur `[aria-label="Nombre de lignes"]` |
| `glossaire.py verifier` : `KeyError: 't'` | répliques ajoutées sans champ `t` | toujours écrire `t` ; **et** ne pas enchaîner la génération après une commande `… | tail` (le code de retour du tube masque l'échec : 3 clips générés avant le contrôle, 0 bloquant ensuite) |
| `faster_whisper` : `open() got an unexpected keyword argument 'metadata_errors'` | version d'`av` installée | passer un tableau numpy 16 kHz (comme `transcrire.py`), jamais un chemin |
| Flash d'une image (fenêtre non zoomée / image fantôme) à chaque coupe animation ↔ Metabase (QA) | bascule du zoom une image avant la coupe | ancres de coupe sur la grille 30 i/s (`grille(t)`, comme 042) et bascule du zoom entre les deux images (`k/30 − 0,015`) |
| Compteurs « 1 746 lignes » / « 752 lignes » hors cadre (QA) | zoom ×1,6 sur le code ; compteur aligné à droite (x ≈ 1 350 CSS) une fois le panneau de référence fermé | panoramique `{"pan": …}` vers le coin bas droit (point fixe (1200, 682), limites sans bande à ×1,6) au mot, puis retour au code ; vérifié par `composer.py --debut/--fin` avant le rendu complet |
| Survol du fil d'Ariane au lieu du bloc « Orders » | `getByText('Orders').first()` = fil d'Ariane | `.last()` |
| Panneau de référence des données visible 5 images | il s'ouvre puis se ferme entre deux ancres éloignées | ancre juste après le clic « Requête SQL » et juste après la fermeture (0,04 s) |
| ORDER BY sans effet visible | PostgreSQL rend déjà Gadget, Widget, Gizmo dans cet ordre | laissé (écart connu) ; choisir un tri qui change l'ordre si la démonstration du tri compte |
| `i18n/actuel` modifié par `extraire_i18n.sh` | lien partagé vers le glossaire de la version filmée | commité (0.65.8) : à arbitrer à la fusion avec les sessions sœurs |

## Temps par phase (horloge murale, 02/12/2026, départ ≈ 16:47 UTC)
| Phase | Qui (modèle, effort) | Durée |
|---|---|---|
| Lecture des consignes, installation, Metabase 0.65.8, configuration FR | principal (Opus 5.5, effort de la session) | ≈ 15 min |
| Requêtes testées (SQLite puis PostgreSQL), copie PostgreSQL, 2 sondes de l'interface | principal | ≈ 15 min |
| Storyboard, `anim.html` (3 aperçus), `scenes.js`, 2 `--debug` (TERMINÉ au 2ᵉ), `--explore`, contexte | principal | ≈ 40 min |
| Rédaction voyante : 39 répliques, sous-titres, 0 bloquant | **Rédacteur voyant** (Opus 5.5, `high`) | 4 min |
| Test de prononciation, voix (39 + 3 clips), `temps.py`, prise 1, rendu v1 (≈ 11 min) | principal | ≈ 45 min |
| Contrôle qualité : 0 bloquant, 6 à corriger, 9 mineurs | **QA** (Opus 5.5, `high`) | 14 min |
| Corrections (coupes, panoramiques, frappes, survols), prise 2, rendu v2, livraison | principal | ≈ 40 min |

Sous-agents lancés avec les paramètres `model` et `effort` de l'outil Agent (`general-purpose`). Pas de sous-agent Analyse
(pas d'original) ni Voix : la génération (`generer_voix_api.py`, clé injectée par le proxy) a été lancée par le principal,
une réplique de test puis le reste ; aucune régénération. Tokens : rédacteur 165 k, QA 313 k.
ElevenLabs : test de prononciation 213 car. + 39 répliques + 3 ajoutées ≈ **5 300 caractères**.

## Reste imparfait
Bandes de fond 0,25-0,3 s pendant les entrées/sorties de zoom ×1,6 ; infobulles « Masquer le SQL » et « Auto-format »
(chaîne officielle non traduite) ; listes d'autocomplétion brèves pendant la frappe ; ORDER BY sans changement d'ordre visible ;
blancs de voix de 2,5 à 4 s pendant certaines frappes ; pastilles des cadres qui chevauchent légèrement le code dans les
animations « sous-requêtes » et « CTE » ; noms de tables et colonnes en anglais et en minuscules (copie PostgreSQL).

## Outils communs
Aucun outil de `outils/` modifié. `i18n/metabase-v0.65.8/` ajouté par `extraire_i18n.sh` (glossaire de la version filmée).
