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

---

## 6. v2 — chronométrage avec les outils améliorés et des sous-agents

Même vidéo, refaite de bout en bout **à froid** (Metabase arrêté, aucun instantané), sans validation humaine.
Départ 17:53:35, fin 18:14:01.

| Phase | Qui | Durée | v1 |
|---|---|---|---|
| Installation, Metabase neuf, configuration, données, instantané | principal | 1 min 26 | ~15 min |
| Analyse : transcription, zooms, storyboard, script FR, sous-titres | **sous-agent Analyse**, en parallèle | 2 min 10 | ~10 min (manuel) |
| Test à vide du scénario | principal | 1 min 14 | ~45 essais, ~60 min (scénario à écrire) |
| Prise réelle | principal | 2 min 11, **réussie du premier coup** | 6 prises, ~25 min |
| Voix : 22 répliques, assemblage, vérification | **sous-agent Voix**, en parallèle de la prise | 2 min 26 | ~35 min |
| Rendu | `rendu_parallele.py` | 3 min 05 | 9 min |
| **Première version livrable** | | **10 min 20** | ~2 h 50 |
| Contrôle qualité | **sous-agent QA** | ~2 min | manuel |
| Correction : relevé fin sur l'original, 24 instants recalés, test, nouvelle prise, rendu | principal | ~8 min | — |
| **Total, vidéo finale corrigée** | | **20 min 26** | **~2 h 50** |

**Ce qui fait le gain :**
1. **Les outils existent** : installeur, scripts Metabase, moteur, montage.
2. **Le parallélisme** : l'analyse tourne pendant l'installation, la voix pendant l'enregistrement.
3. **Le rendu en parallèle**.
4. **La qualité du moteur** : clic natif, attentes stables, compte neuf. La prise passe du premier coup.

**Honnêtement :** le scénario `scenes.js` existait déjà, et c'est la phase la plus longue d'une nouvelle vidéo (~60 min en v1). Pour une **nouvelle** vidéo de 2 min, il faut compter environ **45 min à 1 h** : 10 min d'analyse et d'environnement, 25 à 40 min de scénario avec `--explore` et des sous-agents par scène, puis 10 min de prise, rendu et QA.

**Qualité v2 par rapport à v1** (sous-agent QA + vérification visuelle) :
- **Zooms** : meilleurs. Ils sont détectés sur l'original (±0,2 s) au lieu de 0,4 à 1,4 s d'avance en v1, avec un centrage automatique et un flou de transition comme l'original.
- **Curseur** : il garde une vitesse naturelle grâce au recalage doux (jusqu'à ×3 en v1).
- **Tempo** : 4 passages étaient en avance de 0,7 à 1,5 s, car les instants de v1 venaient de planches à 2 s. Après un relevé à 0,25 s, ils sont alignés.
- **Voix** : script plus condensé (1 465 caractères au lieu de ~1 900), accélération maximale ×1,07 au lieu de ×1,12, décalage ≤ 0,15 s au lieu de 0,94 s. Une prise A mal prononcée (« T'as fan ») a été remplacée par la prise B, sans nouveau crédit.
- **Crédits ElevenLabs** : 2 930.

**Nouveaux enseignements** (reportés dans PIEGES.md) :
- Le storyboard « complété en vision » avait repris les instants du scénario existant. Pour des actions précises, il faut regarder l'original **toutes les 0,25 s** autour de chaque clic important.
- Couper les silences à -45 dB avec 20 ms de marge peut avaler une consonne d'attaque (« P »). On garde 80 ms à -50 dB et on avance la pose de 60 ms pour compenser.
- Après un `docker commit`, l'instantané garde aussi la session admin : les scripts continuent de fonctionner sans se reconnecter.

## 7. Sécuriser la terminologie (glossaire officiel + écran)

**Question posée :** un sous-agent qui traduit sans voir l'écran peut-il mal nommer un libellé d'interface ?
**Réponse :** oui, c'est un vrai risque. Le script v2 était correct, mais en partie par chance. On a donc ajouté deux sources de vérité :
- **Glossaire officiel**, extrait de l'image Docker filmée (`frontend_client/app/locales/fr.json` et `i18n/fr.edn` dans `metabase.jar`) : 10 149 termes pour la 0.65.5. On le prend dans l'image plutôt que dans le dépôt GitHub de Metabase, pour avoir **exactement** la version à l'écran.
- **Écran réel** : 894 libellés capturés par `--debug --explore` (26 instantanés de l'arbre d'accessibilité).

**Résultats :** le script v2 passe avec 0 blocage (3 reformulations fidèles sont acceptées). Un script volontairement fautif donne 4 blocages, chacun avec le libellé correct proposé.

**Enseignements :**
- Le glossaire **ne suffit pas**. Il donne « Parcourir les bases de données » alors que le menu affiche « Bases de données », et « Show editor » n'existe plus (le bouton s'appelle « Éditeur »). **L'écran fait foi**, le glossaire sert de garde-fou.
- Le contrôle est **bloquant avant la génération de la voix**, pour ne jamais payer des crédits ElevenLabs sur un texte faux.

## 8. Traducteur « voyant » et niveau des modèles

**Changement :** le texte français n'est plus écrit par le sous-agent d'analyse, qui n'avait jamais vu l'écran. Il l'est **après** le test à vide, par un traducteur qui reçoit pour chaque phrase l'écran français réel (`contexte_ecran.py`) :
- 101 captures horodatées, prises après chaque clic et chaque survol ;
- les libellés exacts des éléments cliqués ;
- les nouveaux libellés apparus ;
- une planche d'images ;
- les termes officiels.

Le test à vide avec `--explore` prend 1 min 40 au lieu de 1 min 14.

**Comparatif sur la même consigne** (22 phrases de cette vidéo) :

| | Opus | Sonnet |
|---|---|---|
| Durée | 2 min 29 | 1 min 02 |
| Tokens | 127 k | 104 k |
| Planches regardées | 22/22 | 10/22 |
| Vérificateur (script et sous-titres) | 0 bloquant | 0 bloquant |
| Libellé maladroit « Part » (bouton de partage) | écarté (« Partagez-le ! ») | cité à l'oral (« via « Part » ») |
| « Query builder » | « Éditeur », le bouton réel (le glossaire dit « Constructeur de requêtes », absent de l'écran) | « constructeur de requêtes » |
| Texte d'invite cité comme libellé | non | oui (« via « Sélectionner... » ») |
| Français oral | naturel | parfois télégraphique, une faute (« « Sauvegarder » le graphique dans… ») |

**Conclusion :** le vérificateur automatique ne suffit pas à juger la qualité. Les deux scripts passent à 0 bloquant, mais seul celui d'Opus est livrable tel quel. **Le traducteur doit être sur Opus**, et le gain de temps de Sonnet (1 min 30) ne vaut pas la reprise.

Le script obtenu est dans `projets/metabase-en-2-min/script_fr_v3_voyant.json` (et `sous_titres_fr_v3_voyant.json`). La vidéo v2 livrée garde son script, pour ne pas repayer la voix.

**Note voix :** les « » servent au contrôle. Il faut les retirer du texte envoyé à la synthèse vocale.
