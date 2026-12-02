# Retour d'expérience de la session « Refonte Metabot » (Débutant + Avancé SQL), 2 décembre 2026

Deux créations originales, tournées en mode clair avec Metabot réellement connecté (Anthropic, `claude-haiku-5-5`),
Metabase **0.65.8** (image `mirror.gcr.io/metabase/metabase:latest` du jour) :
- `projets/metabot-debutant/` → `videos_fr_entreprise/_livraisons/debutant-metabot-assistant.mp4` ;
- `projets/metabot-sql-avance/` → `videos_fr_entreprise/_livraisons/avance-metabot-sql.mp4`.
Les projets d'origine (`metabot-meet-your-new-ai-data-assistant`, `new-in-metabase-59-ai-sql-generation-in-oss`) ne sont pas modifiés.
`projets/metabot-sql-avance/RETEX_session.md` renvoie ici.

## Ce que Metabot sait réellement faire en 0.65.8 (exploré avant d'écrire, avec l'IA)
- **Questions « comment faire » sur Metabase** : refusées (« je n'ai pas de documentation Metabase sous la main »), comme en
  0.65.6.3 (PIÈGES v65). La scène « découvrir Metabase » est donc construite sur ce qu'il fait vraiment : il présente les
  données (« quelles données puis-je explorer ici, et par où commencer ? ») et, à « comment je fais pour voir… ? », il
  **le fait** ; on ouvre ensuite l'« Éditeur » pour apprendre comment. La voix ne promet pas de documentation intégrée.
- **Éditeur graphique** : Metabot repart de la question ouverte (contexte de la page) et produit une nouvelle question
  ad hoc (visualisation) ; l'« Éditeur » montre alors ses étapes (jointure implicite, filtre, regroupement, colonne
  personnalisée). Il n'édite pas le carnet « en place », il le remplace : la vidéo le montre honnêtement (« dans l'éditeur,
  je retrouve… »).
- **Colonne personnalisée** : formule `case(datetimeAdd([Client → Date d'inscription], 1, "year") < [Date de commande], "Fidèle", "Nouveau")`
  ou variante `datetimeDiff(… "day") > 365` selon la prise : lisible en zoom en cliquant sur la colonne dans l'éditeur.
- **Barres empilées** : Metabot répond qu'il ne peut pas régler l'empilement (« activez l'option dans les paramètres ») →
  remplacé par « une courbe par type de client », qu'il fait bien.
- **SQL** : génération inline (Ctrl + Shift + I, mention `@`), modification inline (curseur dans la requête), explication
  dans le chat, transformation en variable (proposée dans l'éditeur avec ✓ / ✗), « Laissez Metabot le corriger » : tout
  fonctionne, réponses en 3-15 s.
- Données : la collection « Exemples » (questions et métriques anglaises) est mise à la corbeille, sinon Metabot réutilise la
  métrique « Revenue » (filtrée sur le trimestre en cours, courbe étrange).

## Pièges rencontrés (et solution)
| Symptôme | Cause | Solution |
|---|---|---|
| Clé Anthropic absente de l'environnement (seuls ElevenLabs et Apify en secrets réseau) | la clé avait été donnée à une session précédente | à la demande de l'utilisateur, retrouvée dans la consigne de la session 066 (`list_events` / `get_event`, recherche de l'événement par un sous-agent qui ne lisait pas le contenu), passée une fois à `PUT /api/setting/llm-anthropic-api-key` par une variable de shell ; jamais écrite dans un fichier ; `git grep -nE "sk-an[t]-"` vide à chaque commit |
| Filtre « l'année dernière » → tous les clients « Nouveau » à la question suivante | 2025 = début des données d'exemple décalées | filtre « plus de 100 $ » à la place |
| Le bouton de la barre de l'éditeur SQL « En savoir plus sur vos données » introuvable par rôle | c'est un `<a>` sans `href` (pas de rôle `link`), et l'en-tête du panneau porte le même `aria-label` | `a[aria-label="…"]` dont `boundingBox().x < 1200` |
| « @Comm » tapé trop tôt part dans l'éditeur SQL (« COMMIT » proposé) | la boîte d'invite prend le focus après son apparition | attendre la boîte + 0,5 s avant de taper ; l'option de mention est un `menuitem` « table icon Commandes Sample Database » |
| Texte de la modification inline tapé dans le code | après Ctrl + Shift + I en fin de requête, le focus reste dans CodeMirror | cliquer le `.ProseMirror` de la boîte avant de taper |
| Variable SQL inutilisable selon la prise (`'{{annee}}-01-01 00:00:00'` entre guillemets → « plus de paramètres que nous ne pouvons en gérer ») | choix de l'IA | consigne plus précise (« comparée à l'année de CREATED_AT ») + `resultatsOK()` qui fait échouer la prise si l'exécution affiche une erreur |
| Liste d'autocomplétion de CodeMirror visible pendant l'erreur | ouverte par le collage de la requête fautive | Échap juste après `insertText` |
| « Give feedback » non traduit sous les réponses du chat | chaîne non traduite 0.65.8 | ajouté à la table de nœuds texte (« Donner un avis », traduction officielle voisine) |
| `nouvel_utilisateur.py` : HTTP 500 juste après `--instantane` | Metabase encore en train de redémarrer | relancer quelques secondes plus tard (aucune violation de clé constatée) |
| QA v1 : 15 blancs > 2 s (questions tapées puis 3-7 s d'attente) | créneaux de la voix écrits avant la voix | **recalage global** : voix générée, puis trous entre répliques ramenés à 1 s ; même fonction affine par morceaux appliquée au script, aux instants de `scenes.js` (décimaux ≥ 25), aux zooms et au `TEMPS` des cartes ; voix réassemblée sans nouvelle génération ; 200 s → 163 s |
| QA v2 : curseur figé à mi-chemin d'une pastille pendant 4 s | l'ancre d'arrivée d'un survol est posée à la fin du mouvement, mais la capture x11grab a 0,1-0,3 s de retard ; l'image tenue jusqu'à l'action suivante (lointaine) est celle d'avant l'arrivée | `hoverAt` local : `sleep(300)` puis `anchor(t + 0.03)` (à généraliser dans `moteur.js`, non fait ici pour ne pas changer le tempo des autres projets) |
| QA v2 : réponses de l'IA « instantanées » (0,15 s) | ancre d'envoi trop proche de l'ancre de réponse après le recalage | ≈ 1 s entre l'envoi et la réponse : les « ••• » se voient |
| « Sample Database » | `PUT /api/database/1 {name}` → 400 (base d'exemple non modifiable) | écart connu |
| QA SQL : la voix dit « dans une nouvelle requête » alors qu'on remplace le texte | texte écrit avant le scénario final | réplique 20 réécrite (« Je remplace la requête ») et régénérée **une fois** ; type de variable réglé sur « Nombre » comme le dit la réponse de Metabot |
| QA v1 : curseur sur le fil d'Ariane au lieu des blocs de l'éditeur | `getByText('Commandes')` trouve d'abord le titre | boutons des étapes par nom accessible : `table icon Commandes`, `Nombre close icon`, `… close icon` |

## Outils
Aucun outil de `outils/` modifié. Le recalage du tempo est un petit script ad hoc (dans la session) ; à généraliser
éventuellement en `outils/montage/recaler_tempo.py` (entrée : script, clips, trou cible ; sortie : script, scènes, zooms, cartes).

## Modèles, effort, coûts
| Rôle | Modèle | Effort |
|---|---|---|
| Chef d'orchestre (exploration, scénarios, prises, montage) | Opus 5.5 | session |
| Recherche de l'événement contenant la clé (pagination seule) | Haiku 5.5 | low |
| Cartes (motion design des deux vidéos) | Opus 5.5 | high |
| Voix ×2 | Haiku 5.5 | low |
| QA ×3 (Débutant v1, Débutant v2, SQL v2) | Opus 5.5 | high |

ElevenLabs : 48 générations (23 + 24 + 1 réplique réécrite), ≈ 4 950 caractères, aucune relance pour « réessayer ».
Anthropic (Metabot, Haiku 5.5) : ≈ 12 essais d'exploration, 5 passages `--debug` Débutant et 5 SQL avec IA, 6 prises (3 + 3) ; livrées : prise 3 de chaque vidéo.
