# Création originale « Metabot, votre assistant pour prendre en main Metabase » (`metabot-debutant`, playlist Débutant)

Livrée : `videos_fr_entreprise/_livraisons/debutant-metabot-assistant.mp4` (fiche à côté). Metabase **0.65.8** FR, thème
clair, plein cadre, voix Clémence (`eleven_v4`), sans sous-titres. **Metabot réellement connecté** (fournisseur Anthropic,
`claude-haiku-5-5`) : toutes les réponses filmées sont de vraies réponses de l'IA, différentes d'une prise à l'autre.
Remplace, côté Débutant, la moitié « questions et graphiques » de l'ancienne Avancé 09 (`metabot-meet-your-new-ai-data-assistant`, non modifié).

| Fichier | Rôle |
|---|---|
| `script_fr.json` (23 répliques), `storyboard.json` | texte FR (référence de tempo) ; `storyboard.json` = intention anglaise pour `glossaire.py` (0 bloquant) |
| `preparer_donnees.py` | tables et colonnes en français (Commandes, Clients, Produits, Avis, Comptes, Factures…), formats, collection « Exemples » à la corbeille (Metabot proposait ses métriques anglaises), Metabot sur Haiku 5.5 ; `--reset` supprime les comptes des prises |
| `scenes.js` | accueil → bouton Metabot → Q1 « quelles données… par où commencer ? » → Q2 « comment je fais pour voir le nombre de commandes par mois ? » → « Éditeur » → Q3 « ajoute un regroupement utile » (source des clients) → Q4 filtre > 100 $ → « Éditeur » → Q5 colonne « Type de client » (condition + dates) → « Éditeur » → clic sur la colonne (formule) → Q6 une courbe par type de client → bandeau « Metabot n'est pas parfait » |
| `config.json` | viewport 1600×900 plein cadre (`fenetre_largeur` 1920), 6 zooms à point fixe, cartes |
| `cartes.py`, `cartes_fr.json`, `cartes/`, `cartes_montage.json` | intro (titre, « Il prend le relais quand vous bloquez », 5 capacités, « Là où vous êtes ») et récapitulatif en 3 étapes ; `TEMPS` recalé sur la voix |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise livrée (prise 3) |

## Refaire une prise
```bash
python3 projets/metabot-debutant/preparer_donnees.py          # une fois ; la clé Anthropic se passe à part (ANTHROPIC_KEY, jamais dans un fichier)
python3 projets/metabot-debutant/preparer_donnees.py --reset && (cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/metabot-debutant)
SANS_IA=1 node outils/enregistrement/moteur.js projets/metabot-debutant --debug     # sans appel à l'IA (s'arrête avant Q1)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/metabot-debutant --record travail/metabot-debutant/raw.mkv
python3 projets/metabot-debutant/cartes.py
python3 outils/doublage/assembler_voix.py projets/metabot-debutant/script_fr.json travail/metabot-debutant/clips travail/metabot-debutant/voix_fr.wav
python3 outils/montage/rendu_parallele.py --projet projets/metabot-debutant --raw travail/metabot-debutant/raw.mkv --audio travail/metabot-debutant/voix_fr.wav --sortie travail/metabot-debutant/rendu.mp4
python3 outils/montage/ajouter_fin.py travail/metabot-debutant/rendu.mp4 videos_fr_entreprise/_livraisons/debutant-metabot-assistant.mp4
```
Chaque passage complet appelle l'IA 6 fois (Haiku 5.5). Contrôler chaque prise : la réponse de l'IA varie (pistes en Q1,
source choisie en Q3, formule en Q5).
