# Pistes d'amélioration, choix du modèle, sous-agents

## 1. Le modèle était-il assez puissant ?

**Oui pour la qualité, avec un coût en itérations.** Les difficultés du premier projet venaient très peu du raisonnement. Elles venaient presque toutes de la friction avec l'environnement : sélecteurs ambigus, animations, processeur saturé, restrictions d'ElevenLabs. Un modèle plus puissant aurait surtout réduit le nombre d'essais (environ 45 exécutions de test, 6 prises).

Là où un modèle de haut niveau est **nécessaire** :
- **lire les planches d'images** (vision) et en tirer un storyboard minuté juste ;
- **diagnostiquer** les échecs subtils, par exemple l'infobulle qui reprend le texte d'un élément, ou le décalage entre jointure explicite et clé étrangère ;
- **concevoir** des mécanismes comme le recalage par anchors, ou décider de rejouer l'interface plutôt que d'effacer le texte à l'image ;
- **adapter** le texte français pour qu'il tienne dans le minutage.

Là où un **modèle plus léger suffit**, maintenant que les outils existent :
- lancer les scripts, sonder ElevenLabs et télécharger les clips ;
- relancer une prise, faire un rendu, comparer les durées ;
- corriger un sélecteur à partir d'une capture d'échec, quand le problème est déjà décrit dans PIEGES.md.

**Recommandation :** un modèle de haut niveau comme chef d'orchestre (analyse, scénario, contrôle qualité), et des sous-agents plus légers pour l'exécution mécanique.

## 2. Ce que des sous-agents apporteraient

| Tâche | Gain | Attention |
|---|---|---|
| **Analyse en parallèle** : un agent lit les planches et écrit le storyboard pendant qu'un autre installe Metabase et les données | ~15 min gagnées | aucun |
| **Une scène par sous-agent** pour trouver les sélecteurs (`--debug --scene X --start /url-de-depart`) | la phase la plus longue (~60 min) divisée par 3 ou 4 | chaque agent a besoin de **son propre compte et de son propre tableau de bord**, sinon ils se marchent dessus. Prévoir un `preparer_donnees.py --prefixe agentN` |
| **Génération et téléchargement de la voix** confiés à un sous-agent | évite les ~25 000 tokens de JSON de suivi dans le contexte principal, **gros gain de contexte** | lui donner `script_fr.json`, la voix et le dossier de sortie |
| **Relecteur QA** : un agent compare original et traduit (planches et transcription) et rend une liste d'écarts | regard neuf, attrape ce que l'auteur ne voit plus | lui donner une grille : tempo, zooms, texte, artefacts |
| **Rendu découpé** : 4 rendus partiels (`--debut/--fin`) en parallèle puis concaténation | rendu ÷ 3 environ | contrôler les raccords (images-clés) |
| **Plusieurs langues** : un sous-agent par langue cible (ES, DE…) sur le même enregistrement | quasi gratuit, l'enregistrement est indépendant de la langue de la voix | non, l'**interface** reste en français ; il faut une prise par langue d'interface |

## 3. Améliorations techniques, par priorité

### Haute priorité
1. **Épingler la version de Metabase** de la vidéo d'origine (tag Docker `metabase/metabase:v0.5x.y`) pour retrouver exactement les écrans. À ajouter dans `config.json` (`"image": ...`).
2. **Environnement cloud persistant** : un script d'installation (Docker, Playwright, faster-whisper, OpenCV, aiosmtpd, Xvfb) pour ne plus rien installer à la main. Garder aussi un instantané de l'image Metabase déjà configurée (`docker commit`) pour démarrer en 10 s au lieu de 3 min.
3. **Storyboard JSON intermédiaire** (`storyboard.json` : t, action, description de la cible, phrase dite), produit par l'analyse et relu par l'humain. `scenes.js` s'écrit alors presque mécaniquement à partir de ce fichier, et le storyboard sert aussi pour la voix et les sous-titres.
4. **Mode exploration automatique** : à chaque étape, sauvegarder l'arbre d'accessibilité (`page.accessibility.snapshot()`) et proposer des sélecteurs candidats. C'est ce que `dump()` fait à la main aujourd'hui.

### Qualité de la vidéo
5. **Recalage plus doux** : ne compresser que les **attentes** (images figées, chargements) et laisser intact le mouvement du curseur, au lieu d'accélérer tout le segment entre deux anchors. Par exemple, poser un anchor au début *et* à la fin de chaque déplacement.
6. **60 images/s** et un facteur d'échelle de 2 avec 8 cœurs, ou capture via CDP `Page.startScreencast` (moins de charge que Xvfb + x11grab).
7. **Détecter automatiquement les zooms** de l'original (variation d'échelle entre images successives, ou flux optique), au lieu de les régler à la main.
8. **Flou de mouvement** sur les transitions de zoom (moyenne de 3 sous-images), comme l'original.
9. **Données d'exemple figées** : redater la base d'exemple pour retrouver les valeurs de l'original, ou au moins des dates passées.

### Qualité de la voix
10. **Vitesse native** : utiliser le réglage `speed` d'ElevenLabs à la génération plutôt que `atempo` après coup, plus naturel au-delà de ×1,08.
11. **Génération avec horodatage** (`/with-timestamps`) pour placer les mots importants (« Visualiser », « Nouveau ») pile sur le clic.
12. **Dictionnaire de prononciation** : Metabase, SQL, Doohickey, Gizmo, « bases de données ».
13. **Musique et ambiance** : si l'original a une musique, la séparer (outil d'isolation audio d'ElevenLabs, ou demucs) et la remixer sous la voix française.
14. **Choix de la voix** : générer la même phrase avec 3 ou 4 voix et faire voter l'utilisateur sur un lien de comparaison, avant de lancer les 23 répliques.

### Industrialisation
15. **Git LFS** pour `videos_en/` et `videos_fr/`. Les vidéos font plus de 10 Mo et grossiront le dépôt.
16. **Fiche par vidéo** (`videos_fr/README.md`) : source, version de Metabase, voix, crédits consommés, écarts connus.
17. **Un « skill » Claude Code** qui encapsule PROCEDURE.md : `/traduire-video videos_en/X.mp4` déroule les étapes avec les contrôles.

## 4. Estimation avec ces améliorations

| | Projet 1 (sans outils) | Avec le dépôt actuel | Avec améliorations + sous-agents |
|---|---|---|---|
| Durée | ~2 h 15 + 35 min de doublage | ~1 h – 1 h 30 | ~40 min |
| Intervention humaine | validation de la voix, paiement | validation du storyboard et de la voix | idem |
