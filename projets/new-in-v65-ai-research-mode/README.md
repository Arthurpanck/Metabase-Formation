# New in v65: AI Research mode (066) → « Le mode Recherche de l'IA »

Livrée : `videos_fr/Le mode Recherche de l'IA - FR (doublage Clémence).mp4` (187,13 s = original, 1080p, Metabase 0.65.6.3 FR,
édition libre, voix Clémence, sans sous-titres). Détail : `docs/RETEX.md` §75.

**La Recherche est rejouée réellement** : fournisseur Anthropic (clé de l'utilisateur, posée hors caméra), modèle
`claude-haiku-5-5`, plan et graphiques produits par l'IA pendant la prise. Le plan et l'ordre des graphiques varient d'une prise à l'autre.

## Transposition
L'original interroge un jeu « saison des citrouilles » (« Why did lost sales spike last week? », métriques *Lost sales…*,
chronologie *Hub events*). Sur Sample Database, le chiffre d'affaires bondit réellement en **janvier 2027** (+56 % sur
décembre) parce que le panier moyen passe de 56 $ à 81 $ dans toutes les catégories (+42 %), alors que le nombre de
commandes ne progresse que de 9 %. D'où :
- 3 métriques sur Commandes, sans filtre de date : « Chiffre d'affaires », « Nombre de commandes », « Panier moyen »
  (dimensions : Date de commande, Produit → Catégorie, Client → Source, Client → État) ; « Remises accordées » est créée
  puis mise à la corbeille (avec elle, le plan retenait tantôt 3, tantôt 4 métriques) ;
- chronologie « Événements commerciaux » : Black Friday, Campagne de fin d'année, **Nouvelle grille tarifaire (1er janvier 2027)**, Soldes d'hiver ;
- consigne figée, collée d'un coup : « Pourquoi le chiffre d'affaires a-t-il bondi en janvier 2027 ? Plus de commandes ou un panier moyen plus élevé ? » ;
- tableau de bord « Suivi des ventes » (indicateurs de janvier 2027, courbe hebdomadaire qui bondit, anneau) pour l'introduction ;
- tables et colonnes utiles renommées en français (les dimensions et titres des graphiques de la Recherche les reprennent).

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original (33 phrases, 82 actions relevées à 4 i/s, 5 zooms mesurés par ORB, motion design décrit) |
| `preparer_donnees.py` | données ci-dessus ; `--reset` = Recherches et comptes des prises précédentes supprimés |
| `scenes.js` | tableau de bord → « Nouveau » → « Exploration IA » → « Recherche » → consigne → « Créer le plan » → chip de la chronologie → dimensions → « Démarrer la recherche » → graphiques par date + chronologie superposée → étoile, « Ajouter au résumé » ×3 → « Résumé » → texte → « Sauvegarder » |
| `config.json` | plein cadre (page 1600×900, barre du navigateur non reproduite), 5 zooms, 148 cartes |
| `cartes.py`, `cartes_fr.json`, `cartes/` | motion design 0-34,4 s refait en français (pic entouré, « Que s'est-il passé ? », branches, cartes, maquette « Chat IA », « Mode Recherche » et ses 4 cartes), pastille d'étape (4 étapes, masquée pendant les zooms), carte de fin « Merci d'avoir regardé ! » / « À bientôt ! » |
| `script_fr.json` (31 répliques), `sous_titres_fr.json` (52) | texte FR écrit en voyant l'écran (0 bloquant au vérificateur) |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise utilisée (prise 5) |

## Clé d'API : jamais dans le dépôt
Passée une fois, par une variable de shell, à `PUT /api/setting/llm-anthropic-api-key` du Metabase local (réponse non
affichée) ; elle reste ensuite dans la base de Metabase. La page d'administration de l'IA n'est jamais filmée.
`preparer_donnees.py` la reprend de `ANTHROPIC_KEY` si la variable existe. Avant chaque commit : `git grep -n "sk-an[t]"` vide.
`demarrer_metabase.sh` monte le truststore de l'hôte (passerelle de sortie, PIÈGES v65).

## Refaire une prise
```bash
python3 projets/new-in-v65-ai-research-mode/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/new-in-v65-ai-research-mode)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/new-in-v65-ai-research-mode --record travail/new-in-v65-ai-research-mode/raw.mkv
```
- `SANS_IA=1` : s'arrête avant « Créer le plan » (aucun appel d'IA) ; `ARRET_PLAN=1` : s'arrête au plan (un appel) ;
  `RECHERCHE=<id>` : rejoue seulement les scènes de résultats sur une Recherche existante (aucun appel d'IA).
- **Le navigateur filmé perd parfois la fin du flux de l'agent** (plan construit côté serveur, panneau vide à l'écran :
  3 prises sur 5) : relancer la prise (boucle `reset → compte neuf → --record` jusqu'à `TERMINÉ`).
- Vérifier sur chaque prise : 3 métriques dans le plan, graphiques « … par Date de commande » tracés, infobulles.
