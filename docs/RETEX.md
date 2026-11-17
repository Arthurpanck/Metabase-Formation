# RETEX — « See what Metabase can do in 2 mins » en français

**Demande :** reproduire exactement la vidéo officielle de 2 min, sans la face cam, avec Metabase en français et au même tempo, puis la doubler avec une belle voix féminine française, sans sous-titres.
**Résultat :** [`videos_fr/`](../videos_fr/) contient une version doublée (voix « Clémence », ElevenLabs) et une version sous-titrée (voix anglaise d'origine). Toutes deux durent 1:59.9 en 1920×1080. Chaque action tombe au même moment que dans l'original, d'après une comparaison image par image toutes les 4 s.
**Agent :** Claude Code, session cloud (4 cœurs, sans GPU), modèle de la famille Opus 5.5.

---

## 1. Déroulé chronologique

| Phase | Ce qui a été fait | Temps passé |
|---|---|---|
| Analyse | 60 images (une toutes les 2 s) en planches de 3×3, puis 60 images décalées d'1 s. Transcription Whisper `small.en` avec horodatage par mot. Storyboard d'environ 40 actions. | ~10 min |
| Environnement | dockerd, image Metabase (Docker Hub en 429, donc miroir Google), installation en français, analyse de la base d'exemple, 3 questions et un tableau de bord vide par API, partage public, SMTP factice | ~15 min |
| Scénario | Écriture de `scenes.js` scène par scène et **une quarantaine d'exécutions `--debug`** pour trouver les bons sélecteurs (voir [PIEGES.md](PIEGES.md)) | ~60 min |
| Enregistrement | 6 prises. Échecs : barre du navigateur visible, traduction Chrome, accueil personnalisé, clic visant une infobulle. La 6ᵉ est la bonne. | ~25 min |
| Montage | `compose.py` (OpenCV, image par image, envoyé à ffmpeg) : recalage, fenêtre, zooms, sous-titres. 2 rendus complets de 9 min. Comparaison avec l'original. | ~30 min |
| Doublage | Choix de la voix, compte gratuit bloqué, passage à l'offre Creator, 23 répliques × 2 prises, assemblage calé sur le minutage, vérification par transcription | ~35 min (hors attente utilisateur) |

## 2. Les idées qui ont fait la différence

1. **Rejouer l'interface plutôt que modifier les images.** Effacer et remplacer du texte à l'image donne toujours un rendu approximatif. Rejouer dans un Metabase en français donne une interface réellement traduite, des données cohérentes et une netteté parfaite.
2. **Un scénario minuté sur la vidéo d'origine.** `clickAt(t, cible)` signifie que le curseur *arrive* sur la cible à `t`, l'instant mesuré dans l'original. Les instants viennent des planches d'images et de l'horodatage Whisper.
3. **Les anchors et le recalage au montage.** C'est la clé du tempo. Sous la charge de l'enregistrement, l'application prenait jusqu'à **10 s de retard**. Plutôt que de lutter contre ce retard, chaque action enregistre `[temps visé, temps réel]` et le montage interpole entre ces points. Les chargements sont compressés et chaque clic retombe pile au bon moment. Le moteur n'a pas besoin d'être en temps réel, seulement de noter fidèlement ce qui s'est passé.
4. **Un curseur factice dans la page** (`cursor.js`) : flèche ou main selon le style CSS sous la souris, léger rétrécissement au clic, déplacements en arc avec un mouvement adouci. Le résultat paraît plus « humain » que la vidéo d'origine.
5. **Une capture haute résolution** : facteur d'échelle 1,5 (2400×1350) sur un écran virtuel Xvfb avec ffmpeg `x11grab`. Les zooms ×2 du montage restent nets.
6. **Un compte Metabase neuf par prise et une réinitialisation par API.** C'est la seule façon d'obtenir une interface identique d'une prise à l'autre.
7. **Un doublage réplique par réplique plutôt que le Dubbing automatique.** Chaque phrase est générée séparément, puis posée à l'instant exact de la phrase d'origine. Si elle déborde, elle est accélérée de 12 % au maximum, ce qui reste inaudible. Le décalage mesuré est de 0 à 0,3 s, et 0,94 s au pire. On contrôle aussi le texte : c'est une adaptation, pas une traduction littérale.
8. **Des contrôles visuels à chaque étape.** L'agent regarde lui-même des captures et des planches « original | traduit ». La plupart des bugs ont été repérés de cette façon, pas par des messages d'erreur.

## 3. Chiffres

| | |
|---|---|
| Actions dans le scénario | ~85 (clics, survols, glisser, saisie) dans 10 scènes |
| Points de calage (anchors) | 88 |
| Exécutions `--debug` | ~45 |
| Prises enregistrées | 6 (5 ratées pour des raisons d'environnement ou de sélecteurs) |
| Retard maximal pendant la prise | 10 s, rattrapé au montage |
| Rendu complet | ~9 min pour 2 min de vidéo (CPU, 4 cœurs) |
| Doublage | 23 répliques, ~1 900 caractères, ~4 000 crédits ElevenLabs (2 prises chacune), offre Creator |
| Écart voix / original | médiane 0 s, max 0,94 s ; accélération max ×1,12 |
| Volume de la voix | -16,2 LUFS |

## 4. Ce qui reste imparfait

- **Version de Metabase :** la 0.65 au lieu de la version de la vidéo. Quelques écrans diffèrent : accueil avec « éléments populaires », fenêtre d'enregistrement, connexion automatique du filtre, menu « Nouveau ». Pour être fidèle à l'original, il faudrait épingler l'image Docker à la version de la vidéo.
- **Données :** les dates de l'exemple vont de 2025 à 2029, donc les chiffres diffèrent de l'original.
- **Images par seconde :** 30 au lieu de 60.
- **Vitesse du curseur :** pendant certains chargements, le recalage accélère aussi le curseur, jusqu'à ×3 sur 1 s au moment de l'ajout des cartes au tableau de bord.
- **Prononciation :** le français de Clémence est natif, mais la transcription automatique a entendu « basse de données » une fois. Un **dictionnaire de prononciation** ElevenLabs réglerait ce genre de détail.

## 5. Côté produit et outils

| Outil | Verdict |
|---|---|
| Playwright | Excellent. Le clic natif (`locator.click`) est bien plus fiable que des clics par coordonnées. |
| Xvfb + ffmpeg `x11grab` | Simple et net. Il faut prévoir la place de la barre du navigateur. |
| OpenCV (montage image par image) | Contrôle total : zooms, recalage, coins arrondis. Lent (×4,5 le temps réel), mais parallélisable. |
| faster-whisper | Horodatage par mot fiable. Le modèle `small` suffit, en anglais comme en français. |
| Connecteur MCP ElevenLabs | Très pratique pour choisir une voix et générer. Points faibles : réponses de suivi très verbeuses et restrictions de l'offre gratuite. |
| Docker Metabase | Démarrage en ~1 min. Penser au miroir d'image. |
