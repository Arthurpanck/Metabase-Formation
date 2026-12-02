# RETEX — refonte R3 « Événements Metabase : expliquer un pic ou un creux sur vos graphiques » (`events-and-timelines`)

Livrée : `video.mp4`, 251,8 s (4 min 12), 1920×1080, 30 i/s, −16,2 LUFS, sans miniature ni carte de fin (commence sur le
tableau de bord, finit 0,5 s après la dernière réplique sur la carte « En résumé »). Metabase **0.65.8** (image
`mirror.gcr.io/metabase/metabase:latest` du 2 décembre 2026 ; glossaire extrait dans `i18n/metabase-v0.65.8/`).
Voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy). Projet : `projets/events-and-timelines/`.

## Pourquoi l'ancienne vidéo n'était pas comprise
56 s, dont 28 s de tableau de bord immobile sous des phrases abstraites (« on veut comprendre les pics, les variations
des données ») ; fenêtre non zoomée, marqueurs minuscules ; ni ce qu'est un événement, ni où il est rangé, ni comment on
le crée : seul le menu « … » > « Événements » était montré. La refonte part d'un problème concret (le chiffre d'affaires
bondit de 56 % en janvier 2027, que s'est-il passé ?), explique le concept par un schéma, puis montre chaque geste.

## Ce qui est montré (vérifié dans la 0.65.8, d'après `doc_fr/exploration-and-organization/events-and-timelines.html`)
- Question : icône calendrier en bas à droite → panneau « Événements entre … » → « Créer un événement » (nom, date,
  description Markdown, icône parmi 9) ; marqueur sous l'axe, ligne verticale et infobulle au survol. **Créer un
  événement coche la chronologie et rend la question « modifiée »** (titre ad hoc « Somme de Total par Date de commande:
  Mois », bouton « Sauvegarder ») : il faut « Remplacer la question d’origine » pour que le tableau de bord l'affiche.
- Collection : icône calendrier en haut à droite → fenêtre de la chronologie (du plus récent au plus ancien) ; menu de
  l'événement (« Modifier l’événement », « Déplacer l’événement », « Archiver l’événement ») ; menu de la chronologie
  (« Nouvelle timeline », « Modifier les détails de la timeline », « Afficher les événements archivés »…). Une seule
  chronologie dans la collection : pas de sélecteur de chronologie dans « Nouvel événement ». Sans chronologie,
  Metabase en crée une nommée « Événements <collection> ».
- Tableau de bord : menu « … » de l'en-tête > « Événements » (cases à tiret si seulement certaines cartes affichent),
  menu « … » d'une carte (« Plus d’options ») > « Événements ». Choix de session seulement.
- L'interface mélange « chronologie » et « timeline » : la voix dit « chronologie » et le signale une fois.

## Méthode (création sans original : la voix donne le tempo)
1. Sondes Playwright (`travail/<slug>/sondes/s.js`, une liste d'étapes → capture + arbre d'accessibilité) : 10 sondes
   en ≈ 15 min, scénario provisoire TERMINÉ au 6ᵉ passage `--debug`.
2. Rédacteur voyant (Opus `high`) sur `contexte_ecran.py` ; **mots d'ancrage** imposés par réplique (le scénario
   déclenche chaque action sur un mot) ; 0 bloquant au premier rendu.
3. Voix générée **avant** de figer le tempo ; `caler.py` (nouveau, dans le projet) : silences coupés, horodatage des mots
   par Whisper `medium`, répliques posées à la suite avec des pauses par réplique. `scenes.js` : `T(i, 'mot', dt)` =
   début de la réplique + instant du mot (préfixe de 4 lettres : Whisper écrit « tirer » pour « tiret »).
   `faire_config.py` pose aussi chaque calque de carte et chaque zoom sur son mot. Assemblage : 0 décalage, 0 accélération.
4. Cartes (sous-agent Opus `high`, `cartes.py`) : 34 calques, 11 vues, fond clair de la série, Lato.
5. QA (Opus `high`) sur la v1 : 1 bloquant, 12 à corriger, 12 mineurs → corrigés en une prise (v2).

## Pièges nouveaux
| Symptôme | Cause | Solution |
|---|---|---|
| Whisper « oublie » le début d'un clip (réplique 29) | `initial_prompt` = texte attendu | ne pas passer d'`initial_prompt` pour horodater un clip |
| Infobulle de janvier jamais visible | survol de décembre juste avant : son infobulle reste et couvre le point suivant | aller directement au point, abordé par le bas |
| `getByText(/Remplacer la question d'origine/)` introuvable | apostrophe typographique « d’origine » à l'écran | regex `d.origine` |
| Événement archivé introuvable par `getByRole('link')` | dans « Événements archivés », le nom n'est plus un lien | `getByRole('dialog').getByText(nom)` |
| Événements toujours affichés sur une question après `--reset` | sélection enregistrée avec la question | supprimer puis recréer la chronologie (nouvel identifiant) : la question revient « sans événements » |
| `assembler_voix.py` accélère la dernière réplique (×1,12) | fin prévue = `--duree` − 1,5 s | passer `--duree` ≥ fin de la dernière réplique + 1,6 s ; le rendu coupe à `montage.duree` |
| Cartes « muettes » 2 s (section 3) | carte posée à la fin de la réplique, alors que l'enregistrement de la question se termine plus tard | début de carte = max(fin de réplique, clic + 0,9 s) ; pauses raccourcies |

## Crédits et coûts
- ElevenLabs : 40 générations (39 répliques + 1 régénération volontaire de la réplique 22, réécrite après la QA pour
  expliquer le titre « modifié » de la question) ; ≈ 3 610 caractères envoyés (texte lu). Le compteur du compte est partagé avec les sessions sœurs
  (92 373 au début, 102 387 à la fin, sur 131 000) : il ne mesure pas cette seule session.
- Sous-agents : Rédacteur voyant Opus 5.5 `high` (179 k tokens), Cartes Opus 5.5 `high` (142 k), QA Opus 5.5 `high`
  (294 k). Pas de sous-agent Analyse (création sans original : l'analyse de l'ancienne vidéo tenait en une planche).
- Outils de `outils/` : **aucun modifié**. Évolutions propres au projet : `caler.py`, `faire_config.py`, `T()` de
  `scenes.js` (à généraliser si d'autres créations les reprennent).

## Reste imparfait
Formats de date de la traduction officielle (« janvier 1, 2027 ») ; auteurs « Metabot Demo » / « Camille Durand » mêlés
dans les listes ; brefs « Chargement… » d'une image dans les fenêtres ; le calendrier saute pendant la frappe d'une date ;
le tableau de bord rétrécit à l'ouverture du panneau « Événements » (comportement réel).
