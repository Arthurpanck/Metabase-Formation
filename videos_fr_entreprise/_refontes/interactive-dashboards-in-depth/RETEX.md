# RETEX — refonte R2 « Tableaux de bord interactifs » (`interactive-dashboards-in-depth`)

Création originale (pas de vidéo d'origine) qui remplace les n° 22 (Comportement au clic, 40 s) et n° 23 (Tableaux de
bord interactifs, 3 min 35) de la playlist Intermédiaire. Livrée : `video.mp4`, 428,3 s (7 min 08), 1920×1080, 30 i/s,
≈ −16 LUFS, voix Clémence (`eleven_v4`, API REST), Metabase **v0.65.8** (édition libre, fr), plein cadre 1600×900 CSS.
Projet : `projets/interactive-dashboards-in-depth/` (README).

## Retour utilisateur traité
« La vidéo survole des fonctionnalités très intéressantes, on ne sent pas le découpage. » → six fonctions, **une partie
chacune**, ouverte par une diapositive explicative (fil d'étapes 1-6, « À quoi ça sert », « Quand l'utiliser », « Où »,
« Bon à savoir ») puis **réglée et testée à l'écran** (l'ancienne n° 23 montrait des réglages déjà faits) ; une histoire
(Claire, responsable commerciale, de la vue d'ensemble à la fiche produit) ; récapitulatif « besoin → fonction ».
La n° 22 est couverte par la partie 2 (le geste complet du filtrage croisé, plus le second clic qui retire le filtre et le
conseil « graphique sélecteur non relié à son propre filtre »).

## Fonctionnalités vérifiées dans la v0.65.8 (sondes Playwright avant le scénario)
- Menu d'exploration d'un point de courbe : « Voir ces enregistrements », « Voir ce mois par semaine », « Ventiler par… »
  (2 niveaux : type « Catégorie / Emplacement », puis table « Client / Produit »), « Insights automatiques… », « Copier la
  valeur », « Filtrer par cette valeur ». Le résultat s'ouvre dans une nouvelle question avec « Retour à <tableau de bord> ».
- Panneau « Comportement au clic » : en ouvrant une carte, TOUTES les cartes affichent leur comportement (« Au clic Ouvrir le
  menu d'exploration détaillée ») : excellent plan d'ensemble à filmer. Tableau : « Comportement au clic pour chaque colonne ».
- Destination « Tableau de bord » : **« Sélectionner un onglet de tableau de bord »** existe (onglet cible), valeurs
  transmises depuis une colonne ou un filtre du tableau de bord courant, « Personnaliser le texte du lien (optionnel) ».
- « Filtres liés » : onglet du panneau d'un filtre, « Limiter les choix de ce filtre », un interrupteur par filtre parent.
- « Appliquer automatiquement les filtres » : menu « … » → « Modifier les paramètres » → panneau « Paramètres du tableau de
  bord ». Désactivé, une barre « 1 filtre modifié » avec « Appliquer » / « Annuler » apparaît en bas.
- Carte de lien : « Ajouter un lien ou une iframe » → « Lien » ; champ de recherche avec « Récemment consultés ».
- Un graphique source relié à son propre filtre se réduit à la valeur cliquée : pour un « sélecteur », ne PAS le relier
  (barres ↔ Catégorie, carte ↔ État) ; le graphique garde toutes ses barres, la valeur cliquée en surbrillance.

## Méthode (nouveau par rapport aux créations §64-74)
- **La voix donne le tempo** (`voix_temps.py plan`) : après génération, le début de chaque réplique = fin de la précédente
  + respiration (0,5 s diapo, 0,7 s démo, 1,2 s entre parties), sans descendre sous 85 % du créneau d'une phrase de démo.
  Le storyboard n'est plus qu'un brouillon de tempo ; `temps.json` (débuts réels) et `mots.json` (Whisper medium, mot à
  mot) pilotent la prise : `W(id, motif, défaut)` pose chaque clic sur le mot qui le décrit, `T(id, d)` met les autres
  décalages à l'échelle du créneau réel. Les diapositives (puces du plan et du récapitulatif) et les zooms sont calés de même
  par `cartes.py --montage`. Résultat QA : 53 gestes sur 54 entre +0,03 et +0,2 s après leur mot.
- **Id stables** pour les phrases : 10 phrases insérées après coup (« Bon à savoir », zoom par semaine, Abilene) sans
  renuméroter le scénario ; clips rangés par id (`clips/id/<id>.mp3`), copiés dans l'ordre pour `assembler_voix.py`.
- `preparer_donnees.py --etat N` : pose les réglages des parties précédentes pour déboguer une scène isolée.
- Contrôle automatique des **ancres non monotones** après chaque `--debug` (6 collisions trouvées quand deux mots-clés
  sont proches, dont une inversion de clics « Équipe commerciale » / « Fiche produit »).

## Pièges rencontrés (à reporter dans PIÈGES)
1. `faster_whisper` + PyAV récent : `transcribe(chemin)` → `TypeError: open() got an unexpected keyword argument
   'metadata_errors'` → passer un tableau numpy (comme `transcrire.py`).
2. Interrupteurs Mantine (`role=switch`) : input invisible → clic forcé (`dx: 0.01` dans `clickAt`).
3. Filtre « Ville » à recherche : après le choix d'une valeur, la liste reste ouverte sur le texte tapé et **masque le bouton
   « Ajouter un filtre »** → `Backspace` pour effacer la lettre, puis clic.
4. Une ville choisie pour la démo doit avoir des données sur la période (Amarillo : 0 commande sur 12 mois → « Aucun
   résultat » partout) : vérifier par `/api/dataset` avant d'écrire ; 1 réplique régénérée (Abilene).
5. `cartesPretes` exigeant 4 visualisations : 30 s d'attente sur l'onglet « Avis » (1 seule carte) → `Math.min(4, n)`.
6. Whisper entend les homophones (« sauvegardé », « modifiez », « Aerodynamique », « Vente ») : motifs larges
   (`/sauvegard/`, `/modifi/`, `/aerodynami/`, `/vente/`) ; « Gizmo » lu « Guizmo » par `texte_oral` reste transcrit « gizmo ».
7. Titre d'axe X imposé sur une question (`graph.x_axis.title_text`) : hérité par la question issue de « Ventiler par… »
   (« Mois » sous des catégories) → laisser le titre automatique.
8. Champ d'une carte de lien : texte indicatif « https://example.com » → masqué (`::placeholder` transparent), aucune URL
   à l'écran. Infobulle « Ajouter un titre ou du texte » à l'entrée en édition → masquée.

## Outils
Aucun outil de `outils/` modifié. Outils propres au projet : `voix_temps.py` (généralisable : « voix d'abord » pour toute
création), `cartes.py --montage` (diapositives + zooms depuis `temps.json` / `mots.json`).

## Rôles et coûts
| Rôle | Modèle, effort | Remarque |
|---|---|---|
| Chef d'orchestre (sondes, données, scénario, diapositives, recalage, montage) | Opus 5.5, effort de la session | le scénario par partie n'a pas été délégué : les sondes de l'interface étaient faites, un sous-agent aurait dû tout réexplorer |
| Analyse (anciennes n° 22/23, doc FR et EN, plan proposé) | Sonnet 5.5, `medium` | 179 k jetons, 3 min |
| Rédacteur voyant (63 répliques, sous-titres, textes des diapositives, 0 bloquant) | Opus 5.5, `high` | 245 k jetons, 9 min |
| Voix | (fait par le chef d'orchestre) | une commande ; test sur la réplique 1 d'abord |
| QA | Opus 5.5, `high` | 274 k jetons, 10 min : 0 bloquant, 4 à corriger (corrigés), 17 mineurs |

ElevenLabs : 73 répliques en une prise + 1 régénération (erreur de fait : Amarillo → Abilene) ; ≈ 5 700 caractères
envoyés. Compteur partagé avec les sessions sœurs : 95 004 → 102 387 pendant la session.
