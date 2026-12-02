# RETEX — refonte L2 « Mode Recherche de Metabase : l'IA explique une hausse, et on partage »

Source : `videos_fr_entreprise/2-intermediaire/26 - Mode Recherche de Metabase - l'IA explique une hausse soudaine.mp4`
(187,13 s, projet `projets/new-in-v65-ai-research-mode/`, jugée parfaite). Livrable : `video.mp4` (≈222 s).
Projet du passage ajouté : `projets/recherche-ia-partager/` (preparer_donnees.py copié de la source, scenes.js,
minutage.json, script_fr.json, config.json, montage.json).

## Remontage
- Vidéo d'origine intacte jusqu'au résumé sauvegardé (« Le résumé est prêt à partager avec l'équipe », 181,2 s) ;
  carte de fin « Merci d'avoir regardé » retirée.
- **Passage ajouté (≈41 s), interface réelle en Metabase 0.65.8**, plein cadre : où la Recherche est enregistrée
  (fil d'Ariane « Collection personnelle de … »), « … » > « Déplacer » > « Nos analyses » > « Déplacer » (toast
  « Déplacé recherche »), la Recherche dans « Nos analyses », graphique « Panier moyen par Date de commande » >
  « … » > « Copier le lien » (« Lien copié »), « Ajouter un commentaire » (texte tapé, envoyé). La phrase d'origine
  « À vous de lancer votre propre recherche ! » (son de la vidéo source) conclut.
- Modalités vérifiées avant d'écrire : `doc_fr/ai/research.html` (« Metabase enregistre chaque Recherche dans votre
  collection personnelle. Pour partager une Recherche, déplacez-la dans une collection… » ; permissions de données
  appliquées à la consultation) et l'écran (menu d'un graphique : « Copier le lien », « Masquer » ; bouton
  « Ajouter un commentaire »). Non montré car absent pour une Recherche dans cette version : ajout à un tableau de
  bord, impression (le menu « Imprimer le document » existe pour les documents seuls).

## Configuration IA : aucune clé, aucun appel
Aucune clé de fournisseur d'IA n'était disponible pour cette session. Le passage ajouté n'en a pas besoin :
la Recherche filmée est créée pendant la mise en place par `POST /api/exploration` avec un plan construit à la main
(équivalent de « Configuration manuelle » : les 3 métriques et leurs 4 dimensions, la chronologie « Événements
commerciaux ») ; Metabase calcule graphiques et scores sans IA (journal : « Query plan … (mechanical) »,
« queries+scoring done »). Même titre que la Recherche de la vidéo d'origine. Instance dédiée (port 3001, base
« Commandes » renommée par preparer_donnees.py) pour ne pas toucher l'instance des autres prises. Aucune page
d'administration de l'IA filmée.

Corps de `POST /api/exploration` (relevé dans le code de l'interface 0.65.8) :
`{name, prompt: null, timeline_ids, collection_id, blocks: [{metrics: [{card_id, dimension_mappings}], dimensions:
[{dimension_id, display_name, effective_type, semantic_type}]}]}` ; métriques et dimensions : `GET /api/exploration/dimensions`.

## Pièges
| Symptôme | Solution |
|---|---|
| « Impossible de copier le lien » | `context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin })` avant la prise |
| Recherches des essais précédents empilées dans « Nos analyses » | suppression de toutes les Recherches au début de la mise en place |
| Arbre de la Recherche replié quand on la rouvre depuis une collection | déplier « Analyse initiale » avant de viser une métrique |
| Champ de commentaire introuvable par placeholder | `getByRole('dialog', { name: 'Ajouter un commentaire' }).getByRole('textbox')` |
| Barre latérale fermée sur la page de collection après le déplacement | bouton « Afficher/masquer la barre latérale » avant « Nos analyses » |
| Toast « Déplacé recherche » (QA) | nœud texte réécrit « Recherche déplacée » dans la page |
| Fil d'Ariane de la Recherche encore « Collection personnelle de … » juste après le déplacement (QA) | données en cache dans le navigateur : rechargement de la page entre deux ancres rapprochées (image figée) |
| Voile gris figé sur la dernière image (QA) | fondu de fin par défaut de `composer.py` au bout du passage : `montage.fondu_fin` repoussé, puis gel de la dernière image nette dans `remonter.py` |
| Fin de « recherche ! » coupée (QA) | extrait de la phrase d'origine allongé de 0,25 s, fondu plus court |

## Chiffres
ElevenLabs : 7 répliques, 533 caractères, une génération chacune ; dernière phrase reprise de la source (0 crédit).
2 prises (la 2ᵉ après la QA : toast, fil d'Ariane, minutage), QA Opus 5.5 `high`.
