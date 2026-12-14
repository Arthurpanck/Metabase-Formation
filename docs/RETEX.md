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

## 9. Nouvelle vidéo longue : « Metabase concepts » (001, 4 min 55) avec `/traduire-video`

Première vidéo **nouvelle** (scénario à écrire) traitée de bout en bout par sous-agents. Livrée : `videos_fr/Concepts de Metabase - FR (doublage Clémence).mp4`, 295,2 s, 1080p, -16,2 LUFS, voix Clémence (`eleven_v4`), sans sous-titres.

### Temps par phase (horloge murale)

| Phase | Qui (modèle, effort) | Durée |
|---|---|---|
| Récupération de la vidéo (Git LFS), aperçu | principal (Opus 5.5, `high`) | 1 min |
| Installation, Metabase 0.65.5.1 neuf, configuration FR, glossaire | principal | 2 min |
| Analyse : planches, zooms, titres, coupes, inventaire des objets | **Analyse** (Sonnet 5.5, `medium`) | 4 min 40 |
| Déblocage réseau (Whisper : huggingface.co refusé) + transcription + storyboard | principal | 8 min |
| `preparer_donnees.py` (traduction du contenu d'exemple + objets manquants) + contrôle visuel | principal, en parallèle de l'analyse | 11 min |
| Bug H2 après instantané, reconstruction | principal | 4 min |
| Scénario, 3 parties en parallèle, une instance Metabase chacune (ports 3001-3003) | **Scénario A, B, C** (Opus 5.5, `xhigh`) | A ≈ 22 min, C ≈ 27 min, B ≈ 43 min (actif), soit ≈ 45 min de bout en bout. **Interrompus 6 h 40** par la limite mensuelle d'API, puis repris par message |
| Fusion + 2 tests complets `--debug` (TERMINÉ ×2) | principal | 7 min |
| Traduction voyante : 48 répliques, 8 titres, 0 bloquant | **Traducteur voyant** (Opus 5.5, `high`) | 4 min 15 |
| Voix : 48 répliques ×2 prises, assemblage, transcription | **Voix** (Haiku 5.5, `low`) | 30 min, dont ~20 min de blocage (hôte de téléchargement refusé) |
| Prises 1, 2, 3 (5 min chacune) et rendus (≈ 6 min 40 chacun) | principal | 3 × 12 min |
| Contrôle qualité | **QA** (Opus 5.5, `high`) | 6 min |
| Corrections (outils + scénario), vérification ciblée, livraison | principal | 20 min |
| **Total actif** | | **≈ 2 h 30** (hors pause de 6 h 40) |

Le chef d'orchestre est resté sur Opus 5.5 à l'effort de la session (`high` demandé par CLAUDE.md pour une nouvelle vidéo).

### Ce qui a marché
- **Le contenu d'exemple de Metabase** (collection « Examples », tableau de bord « E-commerce Insights ») est celui que filme l'original. On le traduit par API au lieu de tout recréer : 39 questions, 3 onglets, 4 filtres et 11 textes renommés en quelques secondes.
- **Trois sous-agents de scénario en parallèle, chacun sur son instance Metabase** lancée depuis l'instantané (`docker run … -e MB_JETTY_PORT=300X metabase-fr-pret`). Aucune interférence, `--reset` libre, et les trois parties fusionnées par un `scenes.js` de 10 lignes ont passé TERMINÉ du premier coup.
- **Traducteur voyant** : 0 bloquant au premier passage. Il a écarté de lui-même ce que l'écran contredit (« models and metrics » dans une collection qui n'a qu'une métrique) et découpé les phrases longues sur l'instant d'un mot.

### Problèmes nouveaux et corrections génériques (voir PIEGES.md)
1. **Dérive de la capture.** Sous charge, `x11grab` prend les images en retard mais les horodate à l'instant prévu : le contenu était **2,3 s en avance** dès 13 s (291,5 s enregistrées pour 294 s réelles). Correction : `-use_wallclock_as_timestamps 1 -fps_mode passthrough` dans `moteur.js`, et `composer.py` choisit l'image par son pts au lieu de son rang.
2. **Ancres de pause ignorées.** `composer.py` jetait toute ancre dont le temps réel n'avançait pas, si bien que le chargement de la page suivante était étiré sur la pause : coupe en avance et page blanche jusqu'à 3,6 s. Correction : une telle ancre **fige l'image**.
3. **Instantané H2 corrompu.** `docker stop` (10 s) tuait Metabase avant que H2 enregistre ses compteurs, et tout nouvel enregistrement échouait ensuite (« primary key violation »). Correction : `docker stop -t 180` dans `demarrer_metabase.sh`.
4. **`anchor(0)`** : la vidéo commence après une mise en place sans tempo (ici, le tableau de bord déjà en mode édition à t = 0).
5. **Titres de section** de l'original (« Dashboard », « Query builder »…) : `montage.titres` dans `composer.py`, traduits par le traducteur voyant.
6. **Compte neuf** : la fenêtre « Vous pouvez tester des questions enregistrées » est marquée vue par `nouvel_utilisateur.py`, et le nom affiché du compte vient de `config.json > utilisateur`.

### Réseau
L'environnement par défaut refusait huggingface.co (modèles Whisper). Un environnement personnel « metabase-formation » a été créé, puis il a fallu y ajouter, au fil des refus, les CDN de Hugging Face et `elevenlabsusercontent.com`, qui sert les clips générés par MCP. La liste complète est dans ENVIRONNEMENT.md §3.

### Écarts connus de la vidéo livrée
Ils sont listés dans `videos_fr/README.md`. Les principaux :
- pas de face cam, et un fondu sur fond uni au lieu de la carte « Subscribe » ;
- menus et listes de la 0.65 (Nouveau, sélecteur de données, métriques proposées) ;
- bulles d'URL courtes de Chrome au survol des liens. L'URL longue du menu « Question » est raccourcie dans le scénario ;
- la voix est à réécouter aux répliques 20 et 26 : Whisper entend « Sauf gardez », alors que la prise A isolée est correcte.

### Coût
- ElevenLabs : ≈ 8 000 à 8 500 crédits, soit 48 répliques × 2 prises (prises B gardées, aucune utilisée).
- Tokens des sous-agents : Analyse 159 k ; Scénario A 330 k, B 456 k, C 332 k (après reprise) ; Traducteur 179 k ; Voix 320 k ; QA 215 k.

## 10. « How to explore data in Metabase » (002, 7 min 04) avec `/traduire-video`

Deuxième vidéo **nouvelle**, la plus longue à ce jour. Livrée : `videos_fr/Explorer les données dans Metabase - FR (doublage Clémence).mp4`, 424,1 s, 1080p, -16,2 LUFS, voix Clémence (`eleven_v4`), sans sous-titres.

### Temps par phase (horloge murale, UTC, 18/11/2026)

| Phase | Qui (modèle, effort) | Durée |
|---|---|---|
| Récupération de la vidéo (Git LFS), aperçu à 1 image / 8 s | principal (Opus 5.5, `high`) | 3 min |
| Installation, Metabase 0.65.5.1 neuf, configuration FR, glossaire (10 149 termes) | principal | 5 min |
| `preparer_donnees.py` : contenu d'exemple traduit, métadonnées de Orders en FR, collection « Analyses d'utilisation » reconstituée, éléments récents ; écran titre FR (`carte_intro.py`) ; `composer.py` : cartes plein écran ; instantané | principal, en parallèle de l'analyse | 12 min (+ 6 min d'ajustements après l'analyse) |
| Analyse : planches, transcription, zooms, storyboard de 90 actions mesurées à 4 i/s, inventaire des objets | **Analyse** (Sonnet 5.5, `medium`) | 18 min 39 |
| Scénario, 3 parties en parallèle, une instance Metabase chacune (ports 3001-3003) | **Scénario A, B, C** (Opus 5.5, `xhigh`) | B 18 min, A 32 min, C 37 min de travail effectif ; ≈ 44 min de bout en bout hors coupure. **Coupure** de ≈ 20 min (limite d'API) puis reprise par message |
| Fusion + 2 tests complets `--debug --explore` (TERMINÉ ×2, 135 captures) | principal | 5 min |
| Traduction voyante : 64 répliques, écran titre, 0 bloquant, 66/66 planches regardées | **Traducteur voyant** (Opus 5.5, `high`) | 4 min 21 (+ 2 min de relecture) |
| Prise 1 (7 min) + rendu complet (11 min) + diagnostic (début de vidéo) | principal | 22 min |
| Prise 2 | principal | 8 min |
| *Pause : redémarrage du conteneur, connecteur ElevenLabs indisponible, attente de l'utilisateur* | — | *1 h 32 (hors temps actif)* |
| Rendu de la prise 2 | `rendu_parallele.py` | 10 min 42 |
| Voix : test sur la réplique 1, puis 63 répliques par l'API REST, assemblage, transcription | principal (test) puis **Voix** (Haiku 5.5, `low`) | 1 min + 7 min 15 |
| Contrôle qualité | **QA** (Opus 5.5, `high`) | 8 min 35 |
| Corrections (scénario B et C, 3 répliques, carte de fin, zoom), test `--debug`, prise 3 | principal | 19 min |
| Rendu final avec la voix, vérification ciblée (zoom 5 encore coupé : recadré), 2ᵉ rendu final | `rendu_parallele.py` + principal | 2 × 10 min 30 + 3 min |
| Livraison (README, RETEX, commit) | principal | ≈ 5 min |
| **Total actif** | | **≈ 2 h 50** (15:05 → 19:45, hors coupure d'API de 20 min et pause de 1 h 32) |

Modèle et effort réellement utilisés : chef d'orchestre Opus 5.5 à `high` (session) ; Analyse Sonnet 5.5 `medium` ; Scénario A/B/C Opus 5.5 `xhigh` ; Traducteur voyant Opus 5.5 `high` ; Voix Haiku 5.5 `low` ; QA Opus 5.5 `high` (tous fixés explicitement par le paramètre `effort`).

### Ce qui a marché
- **Le même découpage que la vidéo 001** (3 sous-agents de scénario, une instance chacun) : les trois parties fusionnées ont passé TERMINÉ du premier coup ; raccords A→B (page « Modèles ») et B→C (« Questions sur Orders ») sans retouche.
- **Les éléments récents de la palette** sont identiques à l'original aux trois ouvertures (14,9 s, 149,7 s, 289,9 s) : visites réelles pendant la mise en place, et, pour 149,7 s, un **2ᵉ navigateur headless** (même compte) qui visite en arrière-plan pendant la prise, sans rien changer à l'écran.
- **Fonctions Pro/Enterprise** : même intention, geste le plus proche, et une voix qui dit « avec Metabase Pro et Enterprise… » au lieu de prétendre les montrer. La collection « Metabase analytics » est reconstituée en collection ordinaire (8 tableaux de bord vides, 12 modèles) : les pages « Modèles » et « Analyses d'utilisation » ressemblent à l'original.
- **Écran titre et carte de fin** : `montage.cartes` (nouveau, générique) dans `composer.py` ; écran titre recomposé en Lato (police de Metabase, extraite de `metabase.jar`) avec une capture FR de « Bases de données ».
- **Doublage par l'API REST** (`generer_voix_api.py`, jamais testé jusque-là) : 64 clips sans erreur, 1 prise par réplique, aucune accélération, décalage max 0,06 s. Environ 4 000 crédits au total (test, 64 répliques, 3 réécrites après QA).
- **QA utile** : 0 bloquant, mais 3 défauts réels (frappe en rafale, carte de fin manquante, libellé « Importer » au lieu de l'infobulle « Uploader des données ») corrigés en une seule prise supplémentaire.

### Problèmes nouveaux et corrections génériques (voir PIEGES.md, « Ajouts v4 »)
1. **Mise en place longue = horloge du tempo consommée.** 20-35 s de visites avant `anchor(0)` : `at()` rendait la main tout de suite, l'accueil n'était pas filmé et la frappe partait en rafale après l'attente des récents de B. Correction : `M.recaler(t)` dans `moteur.js` (l'horloge du tempo repart de t ; les anchors gardent leur référence).
2. **Récents de la palette** : uniquement des consultations, servies avec ≈ 20 s de cache ; l'API `POST /api/activity/recents` ne crée que des « sélections », que la palette n'affiche pas.
3. **Index de recherche** : « Search Index not found » sur la page Modèles après création par API → `force-reindex`.
4. **Infobulles absentes des captures d'accessibilité** : le vérificateur bloque un libellé pourtant visible ; reformuler sans « ».
5. **Connecteur MCP ElevenLabs** non reconnecté après un redémarrage du conteneur (erreur 400) : l'utilisateur a fourni une clé API, utilisée seulement le temps de la session (fichier hors dépôt) ; à enregistrer comme secret réseau de l'environnement pour la suite (ENVIRONNEMENT.md §4).

### Écarts connus de la vidéo livrée
Listés dans `videos_fr/README.md`. Les principaux : pas de face cam ; édition gratuite (pas de vérification ni de collection officielle, « Analyses d'utilisation » reconstituée) ; palette vide sans « Actions » ; 1 résultat de recherche au lieu de 9 ; épingles en cartes compactes ; « + » au lieu du « … » de COLLECTIONS ; bulles d'URL courtes de Chrome plus fréquentes que dans l'original (curseur garé sur des liens) ; la voix cite « Date de création / Date de dernière modification » ≈ 3 s avant leur survol (74-81 s).

### Coût
- ElevenLabs : ≈ 4 000 crédits (offre Creator).
- Tokens des sous-agents : Analyse 357 k ; Scénario A 398 k, B 345 k, C 431 k ; Traducteur 166 k ; Voix 83 k ; QA 197 k.
## 11. Nouvelle vidéo : « How to filter data » (004, 5 min 23) avec `/traduire-video`

Livrée : `videos_fr/Filtrer des données - FR (doublage Clémence).mp4`, 323,0 s, 1080p, voix Clémence (`eleven_v4`, API REST), sans sous-titres. Metabase **0.65.6** (fr).

### Temps par phase (horloge murale, départ = lecture des consignes)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Consignes, Git LFS, installation, Metabase 0.65.6 neuf, configuration FR, glossaire | principal (Opus 5.5, `high`) | 5 min | 0:05 |
| Analyse : planches, transcription, zooms remesurés par SIFT (le détecteur a échoué, voir plus bas), 95 actions dont 34 relevées à 0,25 s | **Analyse** (Sonnet 5.5, `medium`) | 15 min 43, en parallèle | 0:16 |
| En parallèle de l'analyse : `preparer_donnees.py` (métadonnées FR), exploration de l'interface 0.65.6, police Lato, carte-titre et annotations dans `composer.py` | principal | ~15 min | — |
| Scénario `scenes.js` (9 scènes), 5 essais `--debug` jusqu'à TERMINÉ | principal (`high`) | 5 min | 0:21 |
| 2ᵉ TERMINÉ avec `--explore` + `contexte_ecran.py` | principal | 2 min 30 | 0:24 |
| Traduction voyante : 58 répliques, textes des incrustations, 0 bloquant | **Traducteur voyant** (Opus 5.5, `high`) | 4 min 25, en parallèle de la prise 1 | 0:29 |
| Prise 1 (5 min 20) | principal | 5 min 40 | 0:29 |
| Voix : test sur la réplique 1, 57 répliques, assemblage, transcription | **Voix** (Haiku 5.5, `low`) | 4 min 08, en parallèle des rendus de test | 0:38 |
| Rendu complet (`rendu_parallele.py`, 4 segments) | principal | 10 min 11 | 0:49 |
| Contrôle qualité | **QA** (Opus 5.5, `high`) | 4 min 50 | 0:54 |
| Corrections (infobulle d'en-tête, fondu d'intro, logo de fin, survol du « + »), prises 2 et 3, rendus de test | principal | 17 min | 1:11 |
| Rendu final, livraison, fusion avec la livraison 002 parue entre-temps sur main (conflits `composer.py`, RETEX, PIEGES, README) | principal | ~15 min | **≈ 1 h 27** |

Tokens des sous-agents : Analyse 219 k ; Traducteur 172 k ; Voix 82 k ; QA 215 k.
ElevenLabs : **1 556 crédits** (58 répliques, une seule prise chacune via l'API REST), offre Creator.

### Écarts de version (0.65.6 au lieu de ≈ 0.50) et adaptations
- **Plus de grande fenêtre « Filter Account by »** (colonnes à gauche, options à droite). Le bouton « Filtre » ouvre la **liste des colonnes** ; un clic sur une colonne affiche ses options : raccourcis de date, Vrai/Faux, cases à cocher. Les incrustations de l'original (« Column name », « Date columns »…) pointent ces éléments-là.
- **Filtres combinés** : on les empile avec **« + » (« Ajouter un autre filtre »)**. La requête ne se relance pas et le tableau reste grisé jusqu'à « Appliquer le filtre ». C'est la même idée que « Apply filters » de l'original, et la voix le dit.
- **Dates** : la base d'exemple de la 0.65.6 va de 2020 à 2031, et « 12 derniers mois » ne donnait plus qu'un compte. On filtre donc « Plage de dates relative… » sur les 24 mois précédents (9 comptes, créés en 2025 et 2026), puis on passe à 1 année (8 comptes, créés en 2025). Même récit que l'original.
- **Métadonnées traduites** par l'API, sans toucher aux données : table « Comptes », colonnes « Prénom », « Abonnement actif », « Licences »…, ordre des colonnes de l'original, dates et nombres à la française. La base d'exemple **ne se renomme pas** (HTTP 400) et reste « Sample Database ».
- Booléens affichés **1/0** (H2) au lieu de true/false. Les pastilles mêlent français et anglais (« Abonnement actif is 1 », « Créé le est dans le/la 24 mois précédents »), et il y a des fautes de traduction de Metabase (« N''est pas », « Aujourd''hui », « ${0} minutes »). C'est l'écran réel : rien n'est retouché.

### Nouveautés génériques (outils)
1. **`composer.py`** :
   - `montage.intro` : carte-titre. Texte en Lato à gauche, agrandissement en direct d'une zone de la capture à droite, `gel` pour figer cette zone, fondu enchaîné.
   - `montage.annotations` : étiquettes jaunes, cadres pointillés et accolades, en px CSS (elles suivent zooms et fenêtre) ou en px d'écran.
   - `montage.fin_logo` : logo de points sur le fond à la fin.
   - **Tramage** du fond dégradé (des bandes étaient visibles sur les fonds unis).
2. **Polices Lato** (OFL), extraites de `metabase.jar`, dans `outils/montage/polices/`.
3. **Doublage par l'API REST** (`generer_voix_api.py`), comme pour la 002 : le connecteur MCP ElevenLabs ne se connectait pas. La clé est un *secret réseau* de l'environnement, injecté par le proxy (`ELEVENLABS_API_KEY=proxy-injected`, valeur factice). Résultat : 58 clips, aucune erreur, -16,4 LUFS, décalage max 0,33 s.

### Problèmes nouveaux (reportés dans PIEGES.md)
- **`detecter_zooms.py` a échoué** : un seul faux zoom, de 42 à 323 s, à cause de la face cam et de la fenêtre qui bouge. Le sous-agent Analyse a remesuré les 8 zooms par appariement SIFT image par image.
- **Carte d'en-tête de colonne** (« Aucune description / 2 valeurs distinctes ») : elle reste ouverte tant que le curseur la survole, et elle couvre les premières cellules de la colonne. Le clic natif de Playwright réessayait, faisait défiler le tableau et prenait 1,2 s de retard. Correction : éloigner le curseur bien en dehors de la carte avant de viser une cellule. Il a fallu 2 prises de plus.
- Le popover de valeur de cellule n'a pas le rôle `dialog`. Les menus d'opérateurs sont des `menuitem` (pas des `option`), et le bouton d'opérateur s'appelle « Opérateur de filtre ».

## 12. Nouvelle vidéo : « How to ask a question in the query builder » (003, 4 min 05) avec `/traduire-video`

Livrée : `videos_fr/Poser une question dans l'éditeur - FR (doublage Clémence).mp4`, 245,4 s (original 245,46 s), 1080p, -16,5 LUFS, voix Clémence (`eleven_v4`), sans sous-titres. Metabase **0.65.6** (image `mirror.gcr.io/metabase/metabase:latest` du jour).

### Temps par phase (horloge murale, départ 18:41:19)

| Phase | Qui (modèle, effort) | Durée |
|---|---|---|
| Lecture des consignes, récupération de la vidéo (Git LFS) | principal (Opus 5.5, `high`) | < 1 min |
| Installation, Metabase 0.65.6 neuf, configuration FR, glossaire, `preparer_donnees.py`, instantané (+ test de création) | principal | 4 min 13 |
| Analyse : planches, transcription, zooms, storyboard, 40 actions relevées à 4 i/s | **Analyse** (Sonnet 5.5, `medium`), en parallèle | 7 min 29 |
| Intro animée 0-53,5 s recréée en HTML (relevés à 4 i/s, logo/illustration/police de Metabase, capture de l'éditeur FR) | principal | ~16 min |
| Scénario Metabase 53,4-245,4 s (14 essais `--debug`) + 2 tests `--explore` TERMINÉ | principal | ~18 min |
| Traduction voyante : 42 répliques + textes à l'écran, 0 bloquant ; relecture | **Traducteur voyant** (Opus 5.5, `high`) | 4 min 03 (5 min 53 avec contexte et relecture) |
| Prise d'essai + test de montage (en parallèle de la traduction) | principal | ~6 min |
| Voix : 42 répliques × 2 prises, 4 prises B, assemblage, transcription | **Voix** (Haiku 5.5, `low`), en parallèle des prises | 9 min 40 |
| Prises 1 et 2 (bulle d'URL, incrustation, chargement de la liste corrigés entre les deux) | principal | ~10 min 30 |
| Rendu `rendu_parallele.py` | principal | 6 min 28 |
| **Première version livrable** | | **≈ 1 h 04** |
| Contrôle qualité | **QA** (Opus 5.5, `high`) | 7 min 25 |
| Corrections QA (logo de fin, panneau « Terminé », survol des barres, zoom 2), prise 3, rendu | principal | ~13 min |
| RETEX, README, commit, push | principal | ~4 min |
| **Total** | | **≈ 1 h 30** |

Le chef d'orchestre est resté sur Opus 5.5 à l'effort de la session (`high`, comme demandé pour une nouvelle vidéo). Tokens des sous-agents : Analyse 249 k, Traducteur 156 k, Voix 222 k, QA 185 k. ElevenLabs : 5 594 caractères (84 générations, aucune relance).

### Ce qui a marché
- **Habillage animé rejoué, pas retouché.** Les 53 premières secondes de l'original sont des diapositives animées (pas d'interface). Une page HTML (`projets/<slug>/intro/`) servie sur l'origine de Metabase par `page.route` réutilise la police Lato, le logo et l'illustration de Metabase et une vraie capture de l'éditeur français ; `window.etape()` est appelé aux instants relevés sur l'original, avec une ancre chacun. Au montage, un « zoom » ×(1920 / `fenetre_largeur`) centré met la page en plein écran (`composer.py` supprime alors les coins arrondis). La QA trouve les changements de diapositive à ±0,1 s de l'original.
- **Éléments récents identiques à l'original** : `recents.js` ouvre, avec le compte neuf, les 5 tables de l'original dans l'ordre inverse ; « Éléments récents » affiche alors Products, Feedback, Analytic Events, Invoices, Accounts comme la vidéo anglaise.
- **Traducteur voyant** : 0 bloquant du premier coup ; il a aussi ajusté les textes à l'écran (incrustation de la question = réplique dite, « Colonne personnalisée » = libellé Metabase).
- **Prise d'essai pendant la traduction** : les défauts propres au mode fenêtré (bulle d'URL, ancre ignorée, chargement visible) ont été trouvés avant que la voix soit prête.
- **Voix sans régénération** : deux répliques douteuses pour Whisper `small` étaient correctes avec Whisper `medium` (« Fonctions de base », homophones « barres horizontales »).

### Problèmes nouveaux (reportés dans PIEGES.md « Ajouts v6 »)
1. `typeLines` envoie Échap : il ferme la fenêtre du filtre. Saisie par `page.keyboard.type`.
2. `composer.py` ignore une ancre à moins de 0,05 s de la précédente : la transition intro → accueil montrait encore l'intro. Espacer les ancres de ≥ 0,06 s.
3. La pastille d'une exploration (« Category is Widget ») apparaît avant les lignes : attendre `cell-data`.
4. Logo de la carte de fin 5× trop petit en prise réelle (attributs du SVG + règles `img` de Metabase) : taille forcée en `!important`.
5. La base d'exemple 0.65.6 est en SQLite : SQL natif H2 à proscrire dans les scripts.

### Écarts connus
Listés dans `videos_fr/README.md` et `projets/how-to-ask-a-question-in-the-query-builder/README.md`. Les principaux : intro recréée, pas de face cam ni de carte « Subscribe » ; fenêtre de choix des données sans onglets (0.65) ; barre Widget au lieu de Gadget ; coupe + zoom arrière au lieu d'un fondu à 53,4 s ; brève infobulle « Aucune description » à 163 s.
## 13. « How to summarize data » (005, 4 min 28) avec `/traduire-video`

> **Version non retenue.** Une autre session a traduit la même vidéo en parallèle (§14). Un juge l'a comparée à l'aveugle et a retenu l'autre version. Cette version-ci reste dans l'historique Git (commit `26b38b8`).

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine, en parallèle des livraisons 002 à 004 (autres sessions). Livrée : `videos_fr/Comment résumer des données - FR (doublage Clémence).mp4`, 268,3 s, 1080p, -16,4 LUFS, voix Clémence (`eleven_v4`), sans sous-titres. Metabase 0.65.6 (nouvelle image `latest`, glossaire extrait : `i18n/metabase-v0.65.6/`).

### Temps par phase (horloge murale ; départ 18:47, première version 19:53, livraison ≈ 20:15)

| Phase | Qui (modèle, effort) | Durée |
|---|---|---|
| Lecture des consignes, vidéo (Git LFS), aperçu | principal (Opus 5.5, effort de la session) | 2 min |
| Installation, Metabase 0.65.6 neuf, configuration FR, glossaire, `preparer_donnees.py`, instantané | principal | 7 min, dont ~5 min perdues sur un `pip install` bloqué sans message (tué puis relancé : 1 min) |
| Analyse : planches, transcription, zooms, storyboard (61 actions mesurées à 4 i/s), inventaire | **Analyse** (Sonnet 5.5, `medium`) | 10 min 10 |
| En parallèle : `composer.py` (fondu d'entrée, titres incrustés), 3 instances Metabase (ports 3001-3003) | principal | — |
| Scénario en 3 parties, une instance chacune | **Scénario A, B, C** (Opus 5.5, `xhigh`) | A 12 min, B 20 min, C 26 min 30 (de bout en bout : 27 min) |
| Attente inutile | principal | 10 min : boucle d'attente sur un fichier marqueur que personne n'écrivait. Se fier aux notifications de fin des sous-agents |
| Fusion + 2 tests complets `--debug` (TERMINÉ ×2) | principal | 3 min |
| Traduction voyante : 59 répliques, sous-titres, titres, 59/59 planches, 0 bloquant | **Traducteur voyant** (Opus 5.5, `high`) | 5 min 20 |
| Prise réelle (en parallèle de la traduction), réussie du premier coup, retard max 1,2 s | principal | 4 min 30 |
| Voix : 59 clips (API REST), assemblage, transcription, LUFS | **Voix** (Haiku 5.5, `low`) | 3 min 25 |
| Contrôle des zooms + correction générique (point fixe) | principal | 2 min |
| Rendu 1 (`rendu_parallele.py`, 4 segments) | principal | 6 min 34 |
| Contrôle qualité | **QA** (Opus 5.5, `high`) | 8 min 30 |
| Corrections (questions incrustées, réplique 19 recalée), rendu 2, livraison | principal | ≈ 15 min |
| **Total** | | **≈ 1 h 30** (première version livrable en 1 h 06) |

Le chef d'orchestre est resté sur Opus 5.5 à l'effort de la session (CLAUDE.md demande `high` pour une nouvelle vidéo). Les sous-agents ont reçu explicitement modèle et effort (tableau ci-dessus).

### Ce qui a marché
- **Découpage en 3 parties dès l'analyse** : l'analyse propose les scènes et l'état de fin de chaque partie ; chaque sous-agent de scénario part d'une URL de question ad hoc (`/question#<base64>`) qui reproduit l'état de départ, plus une scène `<x>_amorce` supprimée à la fusion. Fusion du premier coup.
- **Tests chronométrés des sous-agents sur leur propre Xvfb** (`:91`, `:102`, `:103`) : aucune gêne entre eux, et la prise finale a réussi du premier coup (retard max 1,2 s, 196 anchors).
- **Tempo** : QA sur 26 clics, écart entre -0,1 et +0,15 s.
- **Doublage par l'API REST** (`generer_voix_api.py`, testé de bout en bout) : le proxy du conteneur injecte la clé ; une seule prise par réplique, 1 335 crédits pour 3 034 caractères (contre ~2 prises par réplique via MCP). Le connecteur MCP s'est reconnecté, mais l'hôte des fichiers générés (`elevenlabsusercontent.com`) était refusé par le réseau : la voie REST évite ce téléchargement.
- **La voix suit l'écran** : la base d'exemple de 0.65.6 est décalée de +3 ans par rapport à l'original (mêmes valeurs) ; le traducteur dit « début 2027 », « décembre 2026 », etc.

### Problèmes nouveaux et corrections génériques (voir PIEGES.md)
1. **Zooms décentrés** : `detecter_zooms.py` donne un **point fixe** (il ne bouge pas pendant le zoom), alors que `composer.py` amenait ce point au centre de l'écran puis bloquait la fenêtre aux bords. Nouvelle option `montage.zoom_point_fixe: true` (défaut inchangé pour les anciens projets).
2. **Face cam plein cadre et carte de titre** (0-38 s) : `montage.fondu_debut` (fenêtre absente puis fondu) + titres à style individuel (`x`, `taille`, `police`, multiligne).
3. **Questions incrustées sur la fenêtre** (« How many orders have we handled? ») : titres `sur_fenetre` avec `boite` (voile blanc flou). Première version trop petite et trop transparente (relevé par la QA) : 100 px sur 2 lignes, opacité 0,93, comme l'original.
4. `multiline_textbbox` de PIL renvoie des flottants : arrondis (bug corrigé dans `composer.py`).
5. `generer_voix_api.py` : `--seul N` pour tester une réplique, modèle par défaut `eleven_v4`, et les « ... » des libellés cités (« Somme de ... ») sont retirés du texte lu.

### Écarts de version (0.65.6) et choix
Listés dans `videos_fr/README.md` et `projets/how-to-summarize-data/NOTES_*.md`. Points notables : listes « Fonctions de base » et sélecteur de colonne qui restent ouverts après un choix (fermés par Échap, invisible) ; infobulles ECharts qui se referment si le curseur arrive directement d'un autre point (arrivée par-dessous avec un petit arrêt) ; colonnes d'Accounts hors écran (défilement horizontal ajouté) ; booléens 0/1.

### Reste imparfait (QA, mineur, non corrigé pour ne pas refaire la prise)
Infobulles 0,3-0,5 s plus tôt que l'original (instants de survol du storyboard un peu tôt) ; curseur flèche au lieu d'une croix pendant le glisser (`cursor.js` ne gère pas `crosshair`) ; curseur visible et immobile de 7 à 45 s ; « Somme cumulée de » entendu « cumulée 2 » par Whisper (fin de libellé coupée).

### Coût
- ElevenLabs : 1 335 crédits (compteur 23 609 → 24 944), une prise par réplique, aucune régénération.
- Tokens des sous-agents : Analyse 281 k ; Scénario A 257 k, B 303 k, C 335 k ; Traducteur 188 k ; Voix 85 k ; QA 176 k.

## 14. « How to summarize data » (005), seconde traduction en parallèle : version retenue

La même vidéo que le §13 a été traitée **en même temps par une autre session**, de bout en bout et sans validation humaine. Aucune des deux ne savait que l'autre existait. Livrée : `videos_fr/Résumer des données - FR (doublage Clémence).mp4`, 268,3 s, 1080p, -16,3 LUFS, voix Clémence (`eleven_v4`), sans sous-titres. Metabase 0.65.6 (image du jour).

### Temps par phase (horloge murale, depuis la création du projet)

| Phase | Qui (modèle, effort) | Durée |
|---|---|---|
| Lecture des docs, récupération de la vidéo (Git LFS) | principal (Opus 5.5) | ~3 min (avant le chrono) |
| Installation, Metabase 0.65.6 neuf, configuration FR, glossaire 0.65.6, données (rien à créer), instantané testé | principal | 4 min |
| Analyse : planches, transcription, zooms, storyboard (41 actions relevées à 4 i/s, titres, flèches, face cam) | **Analyse** (Sonnet 5.5, `medium`) | 8 min 30, en parallèle de l'installation et de l'exploration de l'interface FR |
| Scénario : 8 scènes, ~10 passages `--debug`, puis `TERMINÉ` ×2 (`--explore`) | principal | 13 min (de 10,8 à 23,9 min) |
| Traduction voyante : 57 répliques, carte de titre et 4 questions, 0 bloquant | **Traducteur voyant** (Opus 5.5, `high`) | 3 min 10, en parallèle de la prise 1 |
| Prise 1 (4 min 22, aucun retard) | principal | 5 min |
| Cartes de montage (titre, questions), test de rendu partiel | principal | 6 min |
| Voix : 57 répliques ×2 prises, assemblage, vérification Whisper | **Voix** (Haiku 5.5, `low`) | 10 min, en parallèle des cartes et du rendu |
| Rendu 1 (`rendu_parallele.py`, 4 segments) + mixage | principal | 7 min 25 |
| **Première version livrable** | | **43 min** |
| Contrôle qualité | **QA** (Opus 5.5, `high`) | 9 min 30 |
| Corrections : clics recalés (10), flèches et ellipse, infobulle France, centres des zooms, voile des questions, découpe d'une réplique, prise 2, rendu partiel de test | principal | 20 min |
| Rendu final, contrôle des images clés | `rendu_parallele.py` | 7 min 30 |
| README, RETEX, commit et push | principal | ~5 min |
| **Total, vidéo finale corrigée** | | **≈ 1 h 15** (≈ 1 h 18 avec la lecture des docs) |
| Doublon découvert au push : comparatif à l'aveugle, fusion de `main` et de `composer.py`, vérification | juge (Opus 5.5, `high`) + principal | ≈ 25 min |

Le chef d'orchestre a tourné sur Opus 5.5 à l'effort de la session : l'agent ne peut pas le régler lui-même ni le lire. CLAUDE.md demande `high` pour une nouvelle vidéo ; c'est à vérifier dans `/effort`. Les quatre sous-agents ont reçu leur modèle et leur effort explicitement (outil `Agent`, paramètres `model` et `effort`).

### Ce qui a marché
- **L'exploration de l'interface pendant l'analyse.** Le principal a trouvé les libellés FR et les pièges du panneau « Résumer » pendant que Sonnet analysait l'original. Le scénario a été écrit en 13 min et la prise 1 est passée du premier coup.
- **Les marqueurs de la courbe comme repères.** Glisser de déc. 2026 à déc. 2027 et survoler les points se fait sur les `path` des marqueurs ECharts : aucune coordonnée en dur, et un filtre identique à l'original (13 mois).
- **Le traducteur voyant** : 0 bloquant au premier passage, en 3 min. Il a repris de lui-même les dates décalées (+3 ans) et rendu la voix anonyme (pas de « je suis Abit »).
- **Une réplique découpée dans son propre clip** (79,3 / 83,6 / 87,7 s), aux silences relevés par Whisper. « choisissons Total » tombe sur le clic sans nouvelle génération ElevenLabs.

### Nouveau dans les outils (générique)
- **`composer.py` : `montage.cartes`**, des images plein cadre posées par-dessus la vidéo, avec fondu et transparence possible. Elles servent à remplacer ce qui ne se rejoue pas : carte de titre, face cam, questions incrustées, flèches et ellipse dessinées, carte de fin. Le projet les fabrique avec son `cartes.py`. La carte de titre utilise une capture réelle de l'interface FR (×3) et la police Lato extraite de l'image Metabase.
- PROCEDURE §6 et PIEGES « Ajouts v8 » sont complétés.

### Ce que la QA a trouvé (et corrigé)
1. **Clics 0,5 à 1,3 s trop tôt.** Le storyboard donnait l'arrivée du curseur, mais l'original marque un temps sur la cible avant de cliquer. Correction : `pointerCliquer(tArrivée, tClic)`, survol puis clic, avec les instants mesurés à 4 i/s. **Enseignement :** l'analyse doit relever séparément l'arrivée et le clic (`t_clic`), et l'effet visible (`t_effet`) sert à vérifier.
2. **Annotations de l'original oubliées** (flèches, ellipse) : refaites en cartes. Pendant un zoom, la position se calcule avec la transformation de la caméra (centre explicite).
3. **Infobulle de la France** : position trouvée en balayant une grille en `--debug` (texte « France » dans le DOM).
4. Mineurs restants : curseur flèche (et non croix) pendant le glissé, bulle d'URL de Chrome vers 211-213 s, courte page « Chargement… » à l'ouverture d'Accounts.

### Coût
- ElevenLabs : 57 répliques × 2 prises, 2 995 caractères, soit **environ 6 000 crédits** (estimation : le compteur du compte n'isole pas la vidéo). Aucune régénération.
- Tokens des sous-agents : Analyse 304 k ; Traducteur 145 k ; Voix 321 k ; QA 231 k.

### Deux versions de la même vidéo : comparatif à l'aveugle
Au moment du push, `main` contenait déjà la version du §13, dans le même dossier `projets/how-to-summarize-data/`. Un juge indépendant (Opus 5.5, `high`, 11 min) a comparé les deux versions sans savoir laquelle venait de quelle session : extraction d'images à 25 instants dans les trois vidéos, transcriptions Whisper, mesure du volume. Rapport complet : `travail/…/comparaison/juge/rapport.md`, non versionné.

| Critère | Cette version (A) | Version du §13 (B) | Gagnant |
|---|---|---|---|
| Tempo, écart moyen sur 25 actions | 0,24 s (max 1 s) | 0,12 s (max 1 s) | B, de peu (précision ± 0,2 s) |
| Fidélité visuelle | questions, flèches, ellipse, carte de titre illustrée, carte de fin avec logo, toutes les infobulles | questions et infobulles, mais ni flèches, ni ellipse, ni logo de fin ; carte de titre en texte seul | **A, net** |
| Voix | juste ; quelques tournures lourdes | juste, plus naturelle ; une répétition | égalité |
| Artefacts | chargements à 211,8, 214 et 238,3 ; infobulle France figée jusqu'à 262 | infobulle de colonne en anglais (44,5) ; curseur visible pendant l'intro | égalité |
| Crédits ElevenLabs | ~6 000 (MCP, 2 prises par réplique) | 1 335 (API REST, 1 prise) | B |

**Version retenue : A.** `projets/how-to-summarize-data/` et `videos_fr/Résumer des données - FR (doublage Clémence).mp4` remplacent la version B (`Comment résumer des données…`, scénario en 3 parties, `NOTES_*`), qui reste dans l'historique (`26b38b8`).

**Fusion des outils :** j'ai repris le `composer.py` de `main` et étendu ses cartes de façon générique : forme courte `[début, fin, image, fondu]`, PNG transparents et cartes superposées. Les cartes en dictionnaire des projets 002 à 004 fonctionnent comme avant. J'ai rendu quatre passages de la 005 avec le composer fusionné : images identiques, sauf pendant les fondus, que `main` adoucit (écart moyen ≤ 3/255).

**Enseignements :**
1. Avant de lancer une vidéo, faire `git fetch` et vérifier `main` : deux sessions sur la même vidéo, c'est environ 1 h de travail en double.
2. La version B a gagné sur le tempo parce qu'elle attend sur la cible avant chaque clic, ce que l'analyse de A ne relevait pas au départ (corrigé en QA). La version A a gagné sur la fidélité, parce que sa QA a relevé les annotations de post-production de l'original.
3. Le doublage par l'API REST, à une prise par réplique, coûte 4 à 5 fois moins cher que le MCP à 2 prises. La prise B n'a servi qu'une fois sur 57.
4. Restent à corriger dans A, à la prochaine reprise : vue tableau 0,7 s trop tôt (197,8), survol de Country 1 s trop tôt (224), écran « Chargement… » à 211,8, et infobulle France à faire disparaître vers 254.

## 15. Vidéo « montage » : « How to choose the best chart for your data » (006, 4 min 42) avec `/traduire-video`

Livrée : `videos_fr/Choisir le bon graphique - FR (doublage Clémence).mp4`, 282,4 s, 1080p, -16,3 LUFS, voix Clémence (`eleven_v4`), sans sous-titres. Metabase 0.65.6.

**Nouveauté : l'original n'est pas une démo d'interface.** C'est un montage : face cam (28 %), diapositives bleues, graphiques Metabase isolés annotés à la main, aide-mémoire PDF, carte de fin YouTube. Aucun clic. On a gardé le principe « rejouer réellement » et rien d'autre :
- **Chaque graphique est recréé** : 21 questions SQL à données littérales (`SELECT … UNION ALL …` sur la base d'exemple H2), avec les chiffres de l'original, les libellés en français et les montants en euros, plus 4 questions d'exemple traduites. Ils sont affichés en **tableaux de bord publics** (`#titled=false`), et chaque **coupe** tombe à l'instant d'origine, à ±0,03 s.
- **Les annotations dessinées** (flèches, ovales, surlignages) deviennent des **survols réels** aux mêmes instants : infobulle et mise en évidence ECharts. Les positions sont calculées sur les étiquettes SVG des graphiques, sur les graduations des axes ou sur la légende : aucune coordonnée n'est écrite en dur.
- **La face cam, les diapositives et l'aide-mémoire** sont remplacés par un tableau de bord public **« Quel graphique choisir ? »** : un onglet par famille, cliqué à l'instant de la diapositive, et un bouton « Télécharger en PDF » survolé quand la voix parle de l'aide-mémoire. Le texte français a été adapté : le PDF est celui de ce tableau de bord, et il n'est plus question d'un « lien ci-dessous ».
- Une voix féminine sur un présentateur masculin filmé aurait été incohérente : c'est une raison de plus pour ne garder aucune image de l'original.

### Temps par phase (horloge murale, départ 19:35:18)

| Phase | Qui (modèle, effort) | Durée |
|---|---|---|
| Récupération LFS, installation, Metabase 0.65.6 neuf en français, glossaire | principal (Opus 5.5, effort de la session) | 2 min 40 |
| Analyse : planches, transcription, zooms (aucun), storyboard, inventaire des données des 16 graphiques | **Analyse** (Sonnet 5.5, `medium`) | 10 min 50 |
| En parallèle : prototype « graphique SQL + page publique », format français des nombres | principal | (inclus) |
| `preparer_donnees.py` (25 questions, 24 pages publiques), 3 itérations de mise en page contrôlées par captures | principal | 9 min |
| `scenes.js` (11 scènes, 24 coupes, ~60 survols), mise au point, `TERMINÉ` ×2 | principal | 13 min 40 |
| Traduction voyante : 53 répliques, 0 bloquant | **Traducteur voyant** (Opus 5.5, `high`) | 5 min 30 |
| Prises 1 (échec : graphique pas encore rendu après un clic d'onglet), 2 et 3 | principal | 16 min |
| Voix : 53 répliques ×2 prises, assemblage, transcription | **Voix** (Haiku 5.5, `low`), en parallèle des prises | 8 min 20 |
| Rendu muet en parallèle de la fin de la voix, puis ajout de l'audio : **première version livrable** | principal | 8 min (livrable à **64 min**) |
| Contrôle qualité : 0 bloquant, 5 gênants, 8 mineurs | **QA** (Opus 5.5, `high`) | 12 min 30 |
| Corrections (outil générique + scénario + données), prise 4, rendu final, livraison | principal | 18 min |
| **Total** | | **≈ 1 h 40** |

Tokens des sous-agents : Analyse 226 k, Traducteur 163 k, Voix 315 k, QA 275 k.

### Ce qui a marché
- **Rendre muet, puis multiplexer.** Le rendu vidéo (6 min 30) ne dépend pas de la voix. On l'a lancé pendant la génération, puis on a ajouté l'audio avec `ffmpeg -c:v copy` en quelques secondes.
- **Les étiquettes SVG comme cibles de survol.** `txt('3 153', {dy: 40})` vise l'intérieur d'une barre, `val(39, 9)` un point d'un nuage, d'après les graduations. Le scénario tient malgré les changements de mise en page.
- **`preparer_donnees.py` rejouable** : il supprime ce que la création précédente a laissé, puis recrée tout. Le scénario relit `ids.json` et ne dépend pas des identifiants.

### Problèmes nouveaux et corrections (voir PIEGES.md, « Ajouts v9 »)
1. **Image blanche avant chaque coupe** (QA, G1). `composer.py` ignorait une ancre placée à moins de 0,05 s de la précédente : le chargement s'étalait sur 2 à 3 images, et la rafale du générique était à moitié vide. Correction **générique** : nouveau réglage `montage.ecart_ancres_min`. Le défaut reste 0,05, donc les anciens projets ne changent pas. Avec 0,02 et `anchor(t-0.034)`, la coupe tient dans une seule image.
2. **Chargement visible après un clic d'onglet.** Correction : attendre le rendu, puis `anchor(t+0.06)`.
3. **Réglages de visualisation migrés** : `pie.percent_visibility: "off"` devient `"inside"` sans `"version": 2`.
4. **Survol d'une part de camembert qui en met une autre en avant.** Il faut donner `pie.rows` dans l'ordre du rendu (valeurs décroissantes).
5. **Captures `--debug` trompeuses pour les survols** : en debug, le curseur saute en 2 pas. Les survols se jugent sur la prise réelle.
6. **Données d'exemple décalées dans le temps** : la base commence au T2 2025. Le filtre « trop de barres » de l'original (T1 2024 à T2 2026) a été pris sur 10 trimestres présents.

### Voix
- Le sous-agent Voix (Haiku) a sauté une réplique puis renommé les fichiers. Le principal a vérifié la correspondance **clip par clip**, en transcrivant chaque clip et en le comparant à sa réplique : les 53 sont en ordre.
- Il a aussi lancé une génération parasite, d'environ 26 crédits.
- À l'avenir, il faut demander ce contrôle clip par clip dans la consigne du sous-agent Voix.
- Whisper entend mal « à jeter », « écarts nets » et « Sankey ». Ce sont probablement des homophones ; les prises B ont le même défaut, et rien n'a été régénéré.

### Écarts connus
Voir `videos_fr/README.md`. Les plus visibles : l'infobulle de l'entonnoir affiche « Step: » (non traduit par Metabase 0.65.6), les trimestres sont notés « Q1 2026 », et le camembert 3D « tableur » de l'original est refait en camembert Metabase.

## 16. « Creating bar charts | Metabase tutorial » (007, 4 min 44) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/Créer des graphiques en barres - FR (doublage Clémence).mp4`, 284,0 s (original 284,0 s), 1080p, -16,2 LUFS, voix Clémence (`eleven_v4`, API REST), sans sous-titres. Metabase **0.65.6** (fr), glossaire `i18n/metabase-v0.65.6/` déjà extrait.

### Temps par phase (horloge murale, 18/11/2026, départ ≈ 20:22 UTC = lecture des consignes)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes, vidéo (Git LFS) | principal (Opus 5.5, effort de la session, non réglé explicitement) | 3 min | 0:03 |
| `installer.sh`, Metabase 0.65.6 neuf, configuration FR, `preparer_donnees.py` (aucun objet à recréer), instantané + test de création, 3 instances de test (ports 3001-3003) | principal | 4 min | 0:07 |
| Analyse : planches, transcription, zooms (2, vérifiés par SIFT), storyboard : 70 phrases, 92 actions relevées à 4 i/s, découpage en 3 parties | **Analyse** (Sonnet 5.5, `medium`) | 11 min 44 | 0:15 |
| En parallèle de l'analyse et des scénarios : config de montage (fenêtre 1380 px, viewport 1440×890 = proportions de l'original), carte titre FR avec capture réelle d'un graphique empilé (`capture_intro.js`, `carte_intro.py`) | principal | ~10 min | — |
| Scénario en 3 parties, une instance et un Xvfb chacune, TERMINÉ ×2 + essai `--record` chacune | **Scénario A, B, C** (Opus 5.5, `xhigh`) | A 35 min, B 32 min, C 28 min (de bout en bout : 36 min 30) | 0:53 |
| Fusion (`scenes.js`), 2 tests `--debug --explore` complets (TERMINÉ ×2), `contexte_ecran.py` | principal | 5 min | 0:58 |
| Traduction voyante : 67 répliques + 73 sous-titres, 70 planches regardées, 0 bloquant ; relecture (1 réplique reformulée) | **Traducteur voyant** (Opus 5.5, `high`) | 6 min 33, en parallèle de la prise | 1:05 |
| Prise réelle, réussie du premier coup (TERMINÉ, retard max 1,41 s) + contrôle des images de `raw.mkv`, test de montage (carte titre, zooms) | principal | 5 min + 3 min | 1:05 |
| Voix : test sur la réplique 1, 66 répliques, assemblage, transcription, LUFS | **Voix** (Haiku 5.5, `low`) | 4 min 06 | 1:10 |
| Rendu 1 (`rendu_parallele.py`, 4 segments) | principal | 7 min 09 | **1:17 (première version livrable)** |
| Contrôle qualité : 46 actions mesurées (écart -0,40 à +0,15 s), zooms, artefacts, voix | **QA** (Opus 5.5, `high`) | 8 min 14 | 1:26 |
| Corrections QA (clip 11 découpé, 2 répliques régénérées, une réplique recalée), réassemblage, **remplacement de la piste audio sans re-rendu** | principal | 3 min | 1:29 |
| README, RETEX, PIÈGES, commit, push sur main | principal | ~6 min | **≈ 1 h 35** |

Tokens des sous-agents : Analyse 351 k ; Scénario A 351 k, B 352 k, C 333 k ; Traducteur 228 k ; Voix 98 k ; QA 209 k.
ElevenLabs : **1 422 crédits** (compteur 37 930 → 39 352, offre Creator) : 67 répliques en une prise + 2 régénérations de texte corrigé après QA.

### Ce qui a marché
- **Découpage en 3 parties dès l'analyse**, avec états de départ/fin précis : fusion du premier coup (les amorces `b_amorce`/`c_amorce` supprimées), prise réelle réussie du premier coup.
- **Viewport aux proportions de la fenêtre de l'original** (1440×890 CSS pour une fenêtre de 1380×853 px) : cadrage identique, zooms en point fixe sans retouche.
- **Données décalées, même histoire** : la base d'exemple 0.65.6 est l'original + 3 ans ; « Cette année » (2026) redonne exactement les chiffres de « previous year » (2023) de l'original. Décision prise par l'orchestrateur après calcul par API, AVANT d'écrire les scénarios, et transmise aux 3 sous-agents et au traducteur.
- **Carte titre** : mise en page de l'original refaite avec un vrai graphique Metabase FR (mêmes totaux 35,1k / 42,4k / 54,5k).
- **Correction QA sans crédit** : la réplique « … Widget 54, et pour Gizmo 51 » disait « Gizmo » 2 s avant le survol ; le clip a été coupé dans un silence (`silencedetect`) et la 2ᵉ moitié posée à l'instant du survol. Seule la piste audio a changé : remultiplexage (`-c:v copy`), pas de re-rendu (7 min gagnées).

### Problèmes nouveaux et corrections génériques (voir PIÈGES « Ajouts v10 »)
1. `moteur.js --record` : **hauteur de capture impaire** (890 × 1,5 = 1335) refusée par libx264 → rien d'enregistré, et le moteur **attendait sans fin** ffmpeg. Dimensions arrondies au pair, et échec franc si ffmpeg s'arrête tôt.
2. URL `/question#…` : sans `displayIsLocked: true`, 0.65 ignore `display: "bar"` et choisit une courbe.
3. Synthèse : « Axes » lu à l'anglaise (« Access »), « Product → Category » lu « Product vers Category ». `generer_voix_api.py` : champ facultatif **`texte_oral`** (ce qui est lu, « texte » restant la référence du vérificateur) et flèche « → » retirée du texte lu.
4. Interrupteurs de réglages (« Afficher les valeurs sur les points de données ») : l'`input` est couvert par la piste, cliquer la piste.

### Reste imparfait (QA, mineur)
Logo de fin fixe (l'original anime ses points) ; curseur visible pendant les temps morts où l'original le masque ; survol de « Tax » au lieu de « Created At » vers 158,6 s ; couleurs des trimestres après l'échange des dimensions différentes de l'original (automatiques).

## 17. Premier short vertical : « How to build a donut chart in less than 45 seconds » (010, 40 s) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout, sans validation humaine. Livrée : `videos_fr/Un graphique en anneau en moins de 45 secondes - FR (doublage Clémence).mp4`, **1080×1920**, 40,05 s (original 40,05 s), -16,4 LUFS, voix Clémence (`eleven_v4`, API REST), sans sous-titres. Metabase **0.65.6.1** (fr), glossaire `i18n/metabase-v0.65.6.1/` extrait pour l'occasion.

### Temps par phase (horloge murale, 19/11/2026, départ = lecture des consignes)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes, vidéo (Git LFS), vérification de doublon sur `main`, aperçu, lancement de `installer.sh` | principal (Opus 5.5, effort de la session, non réglé explicitement) | 1 min 10 | 0:01 |
| Analyse : planches, transcription corrigée, storyboard (20 actions à 4 i/s, 22 plans caméra mesurés à 10 i/s + SIFT, géométrie de la fenêtre portrait) | **Analyse** (Sonnet 5.5, `medium`) | 7 min 27 | 0:09 |
| En parallèle : Metabase 0.65.6.1 neuf, configuration FR, glossaire, `preparer_donnees.py` (modèle SQL « Commandes »), options verticales de `composer.py`, exploration du parcours 0.65 en `--debug --explore` | principal | ~8 min | 0:09 |
| Scénario (`scenes.js`, une seule scène par phrase), TERMINÉ ×2 | principal | 6 min 40 | 0:16 |
| Traduction voyante : 12 répliques + 16 sous-titres, 0 bloquant | **Traducteur voyant** (Opus 5.5, `high`) | 2 min 39 | 0:19 |
| En parallèle : prise 1 (TERMINÉ du premier coup), carte titre (`carte_intro.py`), rendu muet de contrôle (68 s), comparaison | principal | ~4 min | 0:20 |
| Voix : test réplique 1, 11 répliques, contrôle clip par clip, assemblage, LUFS | **Voix** (Haiku 5.5, `low`) | 2 min 02 | 0:22 |
| En parallèle : prises 2 et 3 (infobulle absente, puis tempo perdu après la mise en place, voir plus bas) | principal | ~3 min | 0:23 |
| Rendu 1 avec la voix (`rendu_parallele.py`, 4 segments) | principal | 1 min 10 | **0:24 (première version livrable)** |
| Contrôle qualité : tempo de 20 actions (±0,2 s), zooms, fondus, voix, logo | **QA** (Opus 5.5, `high`) | 5 min 56 | 0:31 |
| Corrections QA (zooms, 4 répliques recalées sans crédit, logo et fondu de fin, `comparer.py`), rendu 2 (69 s) | principal | 1 min 50 | 0:32 |
| README, RETEX, PIÈGES, commit, push sur main | principal | ~4 min | **≈ 0 h 36** |

Tokens des sous-agents : Analyse 199 k ; Traducteur 133 k ; Voix 90 k ; QA 175 k.
ElevenLabs : **188 crédits** (compteur 39 352 → 39 540, offre Creator) : 12 répliques, une prise chacune, aucune régénération. Les 12 textes font 428 caractères : le compteur décompte moins que la longueur brute (non expliqué, à surveiller).

### Ce qui a marché
- **Mesurer la géométrie avant tout.** L'Analyse a vu que la fenêtre de l'original est un navigateur **en portrait** (966×1602 px dans le cadre, rapport 0,60). Viewport 1000×1658 CSS (même rapport), Xvfb 2400×2700 : la mise en page 0.65 se replie comme l'original (pas de légende à côté de l'anneau, panneau de réglages au tiers), et les 5 zooms ×1,66 entrent dans le format `zooms` existant. La caméra par images-clés envisagée au départ n'a pas servi (retirée avant commit).
- **Données recréées en modèle SQL littéral** avec les totaux exacts de l'original (jeu « Superstore » absent de la base d'exemple) : 8 lignes suffisent, puisque seuls les agrégats sont montrés.
- **Exploration en `--debug --explore` pendant l'analyse** : parcours 0.65 complet (sélecteur de données, Résumer, Camembert, format, Affichage) connu avant de lire le storyboard, scénario écrit d'un seul jet.
- **Corrections QA sans crédit** : répliques recalées puis réassemblées, rendu de 69 s.

### Problèmes nouveaux et corrections (voir PIÈGES « Ajouts v11 »)
1. `composer.py` ne savait sortir qu'en 1920×1080 sur fond clair : options génériques **`montage.sortie`** ([1080, 1920]), **`montage.fond`** et **`fin_logo.fond`**, **`fin_logo.motif`** (motif de points de l'original), **`fin_logo.logo_retard` / `logo_fondu`** (fond uni d'abord, logo ensuite), **`montage.zoom_courbe: "sortie"`** (zoom rapide puis ralenti, comme les shorts). Défauts inchangés : les anciens projets rendent à l'identique.
2. `comparer.py` mettait toutes les vignettes en 480×270 : il suit maintenant les proportions de l'original (270×480 pour un short).
3. **Prise 2 sans tempo** : une mise en place lente (≈ 20 s, processeur partagé avec Whisper du sous-agent Voix) a consommé l'horloge ; `at()` rendait la main tout de suite et le survol final (4 s dans l'original) s'est figé sur son arrivée au montage. `M.recaler(0)` avant `anchor(0)` (piège v4, oublié ici) et une durée réelle minimale pour le survol final.
4. **Infobulle absente** (prise 1) : survol posé au bord intérieur de l'anneau (rayon estimé d'après le `svg`, plus grand que l'anneau). Viser 0,75 × le demi-côté du `svg`.
5. `detecter_zooms.py` ne trouve rien sur un short (prévu pour du 16:9) : zooms mesurés par différences d'images à 10 i/s et SIFT par le sous-agent Analyse.

### Reste imparfait (QA, mineur)
« Région » dit ≈ 1 s avant son clic ; curseur qui quitte l'interrupteur ≈ 0,4 s tôt (32,2 s) ; une image « Chargement… » vers 6,5 s (l'original montre aussi un écran vide) ; curseur flèche (et non texte) sur « Nombre de décimales » ; « libellés » prononcé « libellées » ; total « €2 297 201 » (symbole devant le nombre : choix de Metabase).

## 18. « How to create better bar charts in Metabase (readability tips) » (008, 1 min 45) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/Créer de meilleurs graphiques en barres - FR (doublage Clémence).mp4`, 105,47 s (original 105,47 s), 1080p, -16,2 LUFS, voix Clémence (`eleven_v4`, API REST), sans sous-titres. Metabase **0.65.6.1** (fr), glossaire `i18n/metabase-v0.65.6.1/` extrait pour l'occasion. Interface en **thème sombre**, comme l'original.

### Temps par phase (horloge murale, 19/11/2026, départ 08:15 UTC = lecture des consignes)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes, vidéo (pointeur Git LFS : `git lfs pull`), `installer.sh` | principal (Opus 5.5, effort de la session, non réglé explicitement) | 2 min | 0:02 |
| Metabase 0.65.6.1 neuf, configuration FR, glossaire, **thème sombre par utilisateur** (option `theme` de `nouvel_utilisateur.py`, testée), données vérifiées par API (moyennes identiques à l'original), instantané | principal | 2 min | 0:04 |
| Analyse : planches, transcription, storyboard (11 phrases, découpe par mots ; 47 actions à 4 i/s, arrivée ≠ clic), **12 zooms remesurés par SIFT** (`detecter_zooms.py` inutilisable ici) avec panoramiques, fenêtre de l'original | **Analyse** (Sonnet 5.5, `medium`) | 8 min 37 | 0:10 |
| Scénario d'un seul tenant (exploration en 6 essais `--debug --explore`, puis `scenes.js` minuté), TERMINÉ ×2 au premier passage complet, `contexte_ecran.py` | principal | 9 min 23 | 0:19 |
| Traduction voyante : 22 répliques + 23 sous-titres, 0 bloquant, en parallèle des prises | **Traducteur voyant** (Opus 5.5, `high`) | 4 min 37 | 0:25 |
| Prise 1 (TERMINÉ, retard max 1,06 s) → défaut vu sur les images (molette au-dessus du graphique : infobulle parasite) → corrigé, prise 2 (retard max 1,15 s) ; en parallèle : options `fond` et `pan` de `composer.py`, zooms dans `config.json`, carte de fin FR, test de montage 76-90 s | principal | 5 min | 0:24 |
| Voix : test sur la réplique 1, 21 répliques, assemblage (décalage max 0,10 s), transcription, LUFS | **Voix** (Haiku 5.5, `low`) | 1 min 42 | 0:29 |
| Rendu 1 (`rendu_parallele.py`, image seule) + multiplexage de la voix | principal | 2 min 47 | **0:29 (première version livrable)** |
| Contrôle qualité : 22 clics mesurés (±0,3 s), zooms, artefacts, voix (Whisper `medium`) : 0 bloquant, 4 gênants, 10 mineurs | **QA** (Opus 5.5, `high`) | 5 min 26 | 0:35 |
| Corrections QA (1 zoom recentré, 2 clips coupés dans leurs silences, 3 répliques avancées, fondu de la carte de fin) **sans nouvelle génération**, rendu 2 | principal | 3 min + 2 min 34 | 0:39 |
| README, RETEX, PIÈGES, commit, push sur main | principal | ~5 min | **≈ 45 min** |

Tokens des sous-agents : Analyse 257 k ; Traducteur 142 k ; Voix 85 k ; QA 201 k.
ElevenLabs : **488 crédits** (compteur 39 540 → 40 028, offre Creator), 22 répliques en une prise, aucune régénération.

### Ce qui a marché
- **Vidéo courte, scénario d'un seul tenant par l'orchestrateur** : pas de sous-agents Scénario (inutile pour 1 min 45, un seul écran à la fois). Exploration rapide en petits scripts `--debug --explore` (un par groupe d'écrans), puis scénario minuté complet : TERMINÉ du premier coup.
- **Version filmée ≈ version actuelle** : menu « Nouveau » (Exploration IA, Question…), fenêtre « Choisissez vos données de départ », carnet, panneau de réglages et couleur violette de la série sont identiques en 0.65.6.1 : aucune adaptation de parcours.
- **Viewport déduit de la largeur de la barre latérale** (fixe en CSS : 324 px) : 18,5 % de la fenêtre de l'original → 1752×828 CSS, cadrage identique.
- **Corrections de voix sans crédit** : coupe des clips dans leurs silences (`silencedetect`) et recalage des répliques (`clips2/`, 24 clips pour 22 générés).

### Problèmes nouveaux et corrections génériques (voir PIÈGES « Ajouts v12 »)
1. **Thème sombre** : c'est une préférence **par utilisateur** (`color-scheme`), donc perdue avec le compte neuf de chaque prise → `"theme": "dark"` dans `config.json`, appliqué par `nouvel_utilisateur.py` avec une session du compte neuf.
2. **Fond de l'original** bleu uni (pas le beige du montage) → `montage.fond` dans `composer.py` (option ajoutée au même moment par la session de la vidéo 010, sous la même forme `"#RRGGBB"` : une seule implémentation gardée à la fusion).
3. **Caméra qui suit le curseur** (12 zooms ×1,5 avec panoramiques) : `detecter_zooms.py` ne donne qu'un faux zoom ; l'Analyse a remesuré par SIFT. `composer.py` accepte un **panoramique pendant un zoom** (8ᵉ élément `{"pan": [[t1, t2, x, y]]}`).
4. Un point fixe de zoom mal estimé (43,5 s : (1246, 899) px au lieu du bord gauche) a sorti l'engrenage du champ ; vérifier chaque zoom sur une paire d'images avant le rendu complet.
5. Coordonnées du storyboard relevées **dans une image zoomée** (molette à « (640, 465) ») : à convertir, ou mieux, viser un élément (ici le panneau) plutôt qu'un point.
6. Carte plein écran : `fondu_entree` s'applique **avant** `debut` → `debut` = fin du fondu voulu.
7. Xvfb par défaut (2400 px) trop étroit pour une capture 2628 px : `Xvfb :99 -screen 0 2700x1488x24`.

### Reste imparfait (QA, mineur)
Pas de face cam (choix habituel) ; infobulle Gizmo pendant le repos du curseur (58,5-60,5 s, point de repos de l'original tombé sur une barre) ; « Devise » dit 0,3 s avant l'ouverture de la liste ; brève page « Chargement… » vers 12,9 s ; « Category » prononcé à l'anglaise ou francisé selon les répliques ; Whisper entend « Simple Database » et « de vise » (probables homophones).
## 19. « How to create better pie charts in Metabase | readability tips » (011, 1 min 55) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine, en parallèle des sessions 008 et 010. Livrée : `videos_fr/Créer de meilleurs camemberts - FR (doublage Clémence).mp4`, 115,53 s (original 115,54 s), 1080p, -16,1 LUFS, voix Clémence (`eleven_v4`, API REST), sans sous-titres. Metabase **0.65.6.1** (fr), glossaire `i18n/metabase-v0.65.6.1/` extrait pour l'occasion.

**Nouveautés de l'original :** interface filmée en **thème sombre** ; données issues d'un **CSV importé** (« Taco Shop Orders », 10 plats, total 20 600) et non de la base d'exemple ; **13 zooms** ×1,595, dont 3 qui se déplacent pendant le palier ; fond bleu vif autour de la fenêtre ; face cam ; carte de fin « Thanks for watching! ».

### Temps par phase (horloge murale, 19/11/2026, départ 08:16 UTC = lecture des consignes)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes, vidéo (Git LFS), `installer.sh` | principal (Opus 5.5, effort de la session) | 3 min | 0:03 |
| Analyse : planches, transcription, zooms (detecter_zooms faux ici → 13 zooms remesurés par SIFT, panoramiques), storyboard : 20 phrases, 38 actions à 4 i/s, données exactes des parts | **Analyse** (Sonnet 5.5, `medium`) | 8 min 59 | 0:10 |
| En parallèle : Metabase 0.65.6.1 neuf + FR + glossaire, option `color_scheme` du moteur (thème sombre vérifié par capture), conteneur Postgres | principal | ~7 min | — |
| `preparer_donnees.py` (Postgres + base + collection + **import CSV réel**), `scenes.js` (6 scènes) mis au point en 14 passages `--debug --explore`, TERMINÉ ×2 | principal | 12 min | 0:22 |
| `--debug --explore` final, `contexte_ecran.py`, prise 1 (réussie, retard max 1,1 s), zooms dans `config.json`, test de montage, carte de fin FR | principal | ~6 min | 0:28 |
| Traduction voyante : 20 répliques + 20 sous-titres, 0 bloquant | **Traducteur voyant** (Opus 5.5, `high`) | 2 min 58, en parallèle de la prise | 0:27 |
| Voix : test réplique 1, 19 répliques, assemblage, transcription clip par clip, LUFS | **Voix** (Haiku 5.5, `low`) | 4 min 23, en parallèle du rendu | 0:32 |
| Rendu muet (`rendu_parallele.py`, 4 parts) | principal | 4 min 47 | 0:33 |
| Contrôle Whisper `medium` des clips douteux, 2 répliques régénérées (« Fraïze » lu « fraise »), remultiplexage : **première version livrable** | principal | 1 min 30 | **0:34** |
| Contrôle qualité : 1 bloquant, 0 gênant, 7 mineurs ; 30 actions mesurées (écart -0,4 à +0,4 s) | **QA** (Opus 5.5, `high`) | 8 min 34 | 0:43 |
| Corrections (survols, carte de fin, entrée des zooms), test `--debug`, prise 2, test de montage, rendu final (3 min 20), remultiplexage | principal | 8 min 40 | 0:52 |
| README, RETEX, PIÈGES, commit, push sur main | principal | ~5 min | **≈ 57 min** |

Tokens des sous-agents : Analyse 219 k ; Traducteur 135 k ; Voix 86 k ; QA 216 k.
ElevenLabs : **≈ 660 crédits** (compteur 40 028 → 40 574 pour les 20 répliques, puis 2 répliques régénérées après correction du texte lu, ≈ 210 caractères) ; offre Creator.

### Ce qui a marché
- **Thème sombre sans réglage Metabase** : Metabase 0.65 a un réglage `color-scheme` (défaut `auto`) qui suit la préférence système ; le moteur émule `prefers-color-scheme: dark` (`config.color_scheme`). Rendu identique au style de l'original, graphiques compris.
- **Un vrai import CSV** plutôt qu'une question SQL à données littérales : Postgres en conteneur frère, `POST /api/upload/csv` dans la collection « Taco Shop ». Le parcours du sélecteur (« Nos analyses » → « Taco Shop » → « Commandes Taco Shop »), le fil d'Ariane, l'icône de modèle et la colonne `_mb_row_id` sont ceux de l'original. Les en-têtes du CSV en français (« Plat », « Commandes ») donnent directement le titre « Somme de Commandes par Plat ».
- **Mêmes chiffres que l'original** : 48,54 / 33,98 / 5,83 / 2,91 / Autre 8,74 %, puis 49 / 34 / 17 % au seuil 6 ; infobulle « Autre » identique (8 plats, 3 600).
- **Viewport aux proportions de la fenêtre de l'original** (1600×800 pour 1668×834) : les points fixes des zooms mesurés sur l'original se transposent sans retouche (QA : centres à ±10 px).
- Vidéo courte : première version livrable à 34 min, version corrigée à 52 min.

### Problèmes nouveaux et corrections (voir PIÈGES « Ajouts v13 »)
1. **Outils, évolutions génériques — en double avec la session 008, menée en parallèle** : les deux sessions ont ajouté à `composer.py` un fond uni et des panoramiques pendant un zoom, avec la même sémantique. À la fusion, on a gardé la version de `main` (`montage.fond`, 8ᵉ élément `{"pan": [[t0, t1, cx, cy], …]}`, plus `zoom_courbe`) et converti `config.json` de 011 à ce format. Pour le thème sombre, 008 règle le compte (`"theme"`, `nouvel_utilisateur.py`) et 011 émule la préférence du navigateur (`"color_scheme"`, `moteur.js`) : les deux options restent, compatibles. Leçon : avant de modifier un outil, `git fetch` et regarder ce que `main` a reçu depuis le début de la session.
2. **Survol raté sur la prise réelle (QA, bloquant)** : le curseur allait d'une part à l'autre en ligne droite à travers le trou de l'anneau ; l'infobulle de la part précédente, encore affichée, interceptait le survol de « Autre ». En `--debug` (curseur en 2 pas) tout passait. Correction : approcher chaque part **par l'extérieur de l'anneau**, entrer sur sa partie externe, vérifier l'infobulle attendue (« Rolled Tacos ») et réessayer sinon.
3. **Pastilles de couleur nommées par leur couleur** : après le 1ᵉʳ changement, deux pastilles portent `#227FD2` ; la 2ᵉ se choisit à la hauteur du nom de la ligne.
4. **Prononciation** : « Carne Asada Fraïze » est lu « fraise » ; `texte_oral` = « frites carne asada » (le sens exact). « Camembert » et « Données » sont bien prononcés (Whisper `small` les entendait mal, `medium` les entend bien).
5. **Carte de fin** posée 0,6 s trop tôt (QA) : `fondu_entree` s'applique **avant** `debut` dans `composer.py` ; carte à 105,6 avec fondu de 0,15 s.
6. **Entrée des zooms** 0,1 à 0,4 s après l'original (courbe d'easing symétrique de composer.py contre une entrée rapide dans l'original) : entrées avancées de 0,15 s dans `config.json`. `montage.zoom_courbe: "sortie"` (ajouté par la session 010 sur `main`) ferait la même chose sans décaler les instants ; non utilisé ici, la vidéo étant déjà rendue et contrôlée.

### Reste imparfait (QA, mineur)
Pas de face cam ; base « Taco Shop » en plus dans le sélecteur de données ; accueil « Voici quelques explorations de Taco Shop » au lieu des radiographies de la base d'exemple ; curseur main (et non flèche) sur les parts et flèche (et non barre de texte) dans les champs (`cursor.js` ne dessine que flèche et main) ; pas d'ombre portée sous la fenêtre ; pourcentages des infobulles au point décimal (« 48.54 % », Metabase) ; fondu vers le fond bleu au lieu d'un noir de 0,2 s avant la carte de fin.

## 20. « How to create a dashboard | Getting started with Metabase » (012, 5 min 15) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/Créer un tableau de bord - FR (doublage Clémence).mp4`, 315,4 s (original 315,4 s), 1080p, -16,4 LUFS, voix Clémence (`eleven_v4`, API REST), **sans sous-titres** (demande de l'utilisateur : `sous_titres_fr.json` non produit). Metabase **0.65.6.1** (fr), nouveau glossaire extrait (`i18n/metabase-v0.65.6.1/`).

### Temps par phase (horloge murale, 19/11/2026, départ 08:15 UTC = lecture des consignes)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes ; vidéo absente (pointeur Git LFS de 133 octets) → `git lfs pull --include` | principal (Opus 5.5, effort de la session, non réglé explicitement) | 2 min | 0:02 |
| `installer.sh`, Metabase 0.65.6.1 neuf, configuration FR, glossaire 0.65.6.1 (pendant l'analyse) | principal | 5 min | — |
| Analyse : planches, transcription, 5 zooms (vérifiés par SIFT), storyboard : 70 phrases, 165 actions à 4 i/s, objets existants, découpage en 3 parties | **Analyse** (Sonnet 5.5, `medium`) | 18 min 17 | 0:20 |
| `preparer_donnees.py` (exemple traduit + onglet « Données démographiques » recréé + collection de 9 questions et 3 tableaux de bord), contrôle visuel, instantané + test de création, 3 instances (ports 3001-3003, écrans :101-:103), consigne commune `travail/…/CONSIGNE_SCENARIO.md` | principal | 7 min | 0:27 |
| Scénario en 3 parties, une instance et un Xvfb chacune, TERMINÉ ×2 + essai `--record` chacune | **Scénario A, B, C** (Opus 5.5, `xhigh`) | A 35 min, B 62 min, C 76 min (de bout en bout : 76 min) | 1:43 |
| En parallèle des scénarios : carte titre FR (`capture_intro.js`, `carte_intro.py`), config de montage (zooms en point fixe), bogue « Nombre cumulé » (voir PIÈGES v14), fusion A+B testée (TERMINÉ) | principal | ~20 min | — |
| Fusion A+B+C, `--debug --explore` complet (TERMINÉ), `contexte_ecran.py` | principal | 4 min | 1:47 |
| Traduction voyante : 68 répliques, 70 planches regardées, 0 bloquant | **Traducteur voyant** (Opus 5.5, `high`) | 7 min 03 | — |
| En parallèle : 2ᵉ `--debug` complet (TERMINÉ ×2), **prise réelle réussie du premier coup** (TERMINÉ, retard max 1,72 s) ; relecture du script (+1 `texte_oral`) | principal | 9 min | 1:56 |
| Voix : test sur la réplique 1, 67 répliques, assemblage, transcription, LUFS | **Voix** (Haiku 5.5, `low`) | 4 min 35 | — |
| En parallèle : rendu muet (`rendu_parallele.py`, 4 segments) puis voix posée par remultiplexage (`-c:v copy`) → v1 | principal | 8 min 17 | **2:06 (première version livrable)** |
| Contrôle qualité : 84 actions mesurées (écart -0,75 à +0,30 s, 81/84 à ±0,25 s), zooms, artefacts, voix/écran | **QA** (Opus 5.5, `high`) | 14 min 36 | 2:20 |
| Correction QA (clic décalé de 0,75 s dans les anchors de la prise, sans nouvelle prise) + rendu final avec voix | principal | 8 min | 2:28 |
| README, RETEX, PIÈGES, commit, fusion et push sur main | principal | ~8 min | **≈ 2 h 36** |

Tokens des sous-agents : Analyse 445 k ; Scénario A 424 k, B 461 k, C 531 k ; Traducteur 239 k ; Voix 89 k ; QA 287 k.
ElevenLabs : **1 706 crédits** (compteur 40 667 → 42 373, offre Creator) : 68 répliques en une prise, aucune régénération.

### Ce qui a marché
- **Consigne commune écrite une fois** (`CONSIGNE_SCENARIO.md` : données, ids, textes saisis FIXÉS, instance, contrôles, format de NOTES) + une consigne courte par partie : les 3 parties ont fusionné sans retouche, et la prise réelle complète a réussi du premier coup.
- **Textes saisis décidés par l'orchestrateur avant les scénarios** (« Tableau de bord d'exemple », « Analyse des ventes », « # titre 1 », « Saisissez votre titre ici ») : cohérence entre parties, et le traducteur n'a qu'à les citer.
- **Contenu d'exemple remis à la forme de l'original** : le 3ᵉ onglet de l'exemple 0.65 (« Website Analysis ») remplacé par l'onglet « Demographics » de l'original, avec ses cartes existantes (« Chiffre d'affaires par État », par tranche d'âge, par âge), une question « Acheteurs par tranche d'âge » et un filtre « Lieu » relié par nom de colonne (`STATE`) aux cartes construites sur le modèle « Commandes + Personnes » : Lieu = AK donne exactement « 36.2k + ».
- **Sous-agent qui remonte un bogue en cours de route** (partie C → orchestrateur, message) : correction appliquée sur les 4 instances, dans `preparer_donnees.py` et dans l'instantané en une minute.
- **Correction QA sans nouvelle prise** : décaler la paire d'anchors d'un clic (`[128.2, 128.6]` → `[128.95, 129.35]`) suffit à recaler un clic trop tôt ; le scénario est corrigé pour les prises futures.
- **Voix posée sur un rendu muet** : le rendu vidéo n'attend pas la voix ; v1 obtenue en remultiplexant.

### Problèmes nouveaux (voir PIÈGES « Ajouts v14 »)
1. Vidéo d'origine = **pointeur Git LFS** dans un clone neuf (ffprobe : « moov atom not found »).
2. Traduction officielle 0.65.6.1 : « Cumulative count » = « Nombre cumul\u0000e9 » (caractère nul) : axe illisible, et **export PDF du tableau de bord vide** (SVG invalide). `column_title` ne suffit pas : forcer aussi `graph.y_axis.title_text`.
3. 0.65 : les fenêtres de choix de question (case de section, « Remplacer ») s'ouvrent sur la collection courante, pas sur les « Éléments récents », même après `visiterRecents`.
4. 0.65 : une carte graphique n'a plus « Options de visualisation » en édition ; la couleur se change via « Visualiser autrement » → « Paramètres » → « Sauvegarder ».
5. Export PDF : dans le menu de partage (« Exporter l'onglet en PDF ») ; un vrai téléchargement affiche la bulle de téléchargement de Chrome (en anglais) dans la prise : le PDF est capté dans la page, converti par `pdftoppm` et montré dans un aperçu sobre injecté dans la page (`scenes_c.js`).
6. Glisser le titre ou la carte texte en édition : le texte (ou l'aperçu Markdown) capte le geste ; saisir la carte par sa marge (`scenes_b.js`).

### Reste imparfait (QA, mineur)
Bulles d'URL courtes de Chrome au survol de « Dupliquer » / « Déplacer » (265-271 s) ; « Chargement… » 0,1-0,2 s après les deux « Sauvegarder » (133,8 et 248,25 s) ; infobulle « Discuter avec Metabot » 2-3 images à 295 s ; logo de fin ~16 % plus petit que l'original (réglage générique `fin_logo`) ; réplique 25 accélérée ×1,12 ; « Visualiser autrement » dit 1,4 s avant son infobulle (213,8 s) ; un seul filtre visible sur l'onglet 3 (4 dans l'original).

### Idées remontées par les sous-agents (non appliquées, à évaluer)
- `moteur.js` : quand `at()` rend la main immédiatement (prise en retard), `composer.py` fige une image qui peut déjà montrer l'action suivante ; imposer une pause minimale avant l'anchor dans ce cas.
- `.t0` : dans la capture, un changement d'écran semble arriver 0,1 à 0,4 s plus tôt que le recalage ne le prévoit (démarrage de ffmpeg non compté ?) ; à mesurer.

## 21. « How to use dashboard filters | Getting started with Metabase » (013, 4 min 59) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/Utiliser les filtres de tableau de bord - FR (doublage Clémence).mp4`, 299,3 s (original 299,3 s), 1080p, -16,2 LUFS, voix Clémence (`eleven_v4`, API REST), sans sous-titres. Metabase **0.65.6.1** (fr), glossaire `i18n/metabase-v0.65.6.1/` extrait pour l'occasion.

### Temps par phase (horloge murale, 19/11/2026, départ 08:16:33 UTC = première commande)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes, vérification de `main` (pas de doublon), vidéo par Git LFS | principal (Opus 5.5, effort de la session, non réglé explicitement) | < 1 min | 0:01 |
| `installer.sh`, Metabase 0.65.6.1 neuf, configuration FR, `extraire_i18n.sh fr` (en parallèle de l'analyse) | principal | ~7 min | — |
| Analyse : planches, transcription, 17 zooms (dont 6 panoramiques, 1 faux retiré), storyboard : 64 phrases, 111 actions à 4 i/s, 4 scènes proposées | **Analyse** (Sonnet 5.5, `medium`) | 13 min 37 | 0:15 |
| `preparer_donnees.py` (exemple 0.65 remanié comme l'original, « Tableau de bord formidable » à 4 cartes), chiffres de l'original retrouvés par API (T2 2027 = Q2 2024), instantané + test de création, 3 instances (ports 3001-3003), brief commun | principal | 5 min | 0:19 |
| Scénario en 3 parties, une instance et un Xvfb chacune, TERMINÉ ×2 + essai `--record` chacune | **Scénario A, B, C** (Opus 5.5, `xhigh`) | A 28 min, B 41 min, C 87 min (de bout en bout : 87 min 52) | 1:47 |
| En parallèle : zooms à étapes dans `composer.py`, centres FR des zooms, arbitrages de A (période 2026, filtres de l'onglet Démographie) et de B (`ecart_ancres_min`) | principal | ~15 min | — |
| Fusion (`scenes.js` + correction de la traduction), 2 tests `--debug --explore` complets (TERMINÉ ×2), `contexte_ecran.py` | principal | 5 min (+ 4 min en parallèle) | 1:52 |
| Traduction voyante : 62 répliques + sous-titres, 64 planches regardées, 0 bloquant ; relecture | **Traducteur voyant** (Opus 5.5, `high`) | 6 min 07, en parallèle de la prise | 1:58 |
| Prise réelle 1 (TERMINÉ, retard max 5,1 s rattrapé par les ancres) | principal | 5 min 30 | 2:01 |
| Voix : test sur la réplique 1, 61 autres, assemblage, transcription, LUFS | **Voix** (Haiku 5.5, `low`) | 4 min 07 | — |
| Rendu muet (8 min) + contrôle des 17 zooms côte à côte (2 recentrés sur le curseur), rendu avec la voix (7 min 20) | principal | 17 min | **2:18 (première version livrable)** |
| Contrôle qualité : 69 actions mesurées (toutes à ±0,25 s sauf 3 entre +0,5 et +0,95 s), 17 zooms validés, voix transcrite | **QA** (Opus 5.5, `high`) | 9 min 27 | 2:28 |
| Corrections QA (défilement vers la table après « shoes », page blanche à 153,5 s, clic à 169,7 s, logo de fin à 294,3 s), prise 2 (TERMINÉ), rendus partiels de contrôle | principal | 6 min 30 | 2:35 |
| Rendu final (7 min 16), README, RETEX, PIÈGES, commit, push sur main | principal | ~15 min | **≈ 2 h 50** |

Tokens des sous-agents : Analyse 262 k ; Scénario A 384 k, B 410 k, C 550 k ; Traducteur 202 k ; Voix 90 k ; QA 270 k.
ElevenLabs : **1 565 crédits** (compteur 42 373 → 43 938, offre Creator) : 62 répliques en une prise, aucune régénération (les corrections QA n'ont touché que l'image).

### Ce qui a marché
- **Chiffres de l'original retrouvés par API avant les scénarios** : T2 2027 de la base 0.65.6 = Q2 2024 de l'original (1 414 / 615), et « shoes » redonne 70 / 39 ; la valeur par défaut Gizmo redonne 19 et Gadget 35. Ces chiffres ont servi de contrôle aux sous-agents.
- **Remaniement du contenu d'exemple par API** plutôt que de le recréer : traductions reprises de la vidéo 001, filtres réordonnés, filtre « Emplacement » ajouté et relié par la clé étrangère, onglet « Démographie » reconstitué avec les cartes d'exemple existantes (« Chiffre d'affaires par État », « … par tranche d'âge », « … par âge »).
- **État de fin publié tôt par la partie B** (`ETAT_FIN_B.json`) : la partie C, écrite en parallèle, a aligné son amorce dessus ; la fusion a marché du premier coup (TERMINÉ ×2).
- **Zooms à étapes** (nouveau, générique, `composer.py` ; fusionné avec le `{"pan": …}` écrit en parallèle pour la vidéo 008, les deux formes coexistent) : les panoramiques de l'original (la caméra suit un menu pendant un zoom) sont repris des `phases` du storyboard ; contrôle par planches original | FR au milieu de chaque étape, puis recentrage sur le curseur (`"auto"`) de deux étapes dont le contenu FR était ailleurs.
- **Correction QA sans crédit** : seule l'image changeait ; la voix déjà générée a été réutilisée telle quelle.

### Problèmes nouveaux (voir PIÈGES « Ajouts v15 »)
1. L'exemple « E-commerce insights » filmé (cloud 2024) diffère de celui de la 0.65 ; ses questions ont des filtres relatifs au jour : avec la période « +3 ans » toutes les cartes sont vides, d'où une période 2026 (même intention : « à partir de juin, jusqu'à aujourd'hui »).
2. Deux fautes de la traduction Metabase 0.65.6.1 très visibles (« TT 2027 » pendant ≈ 100 s, « Aujourd''hui ») : corrigées à l'affichage par interception du document HTML (`corrigerTraduction`, dans le projet). **Piste** : la déplacer dans `outils/enregistrement/` (option de `config.json`) si d'autres vidéos montrent des trimestres.
3. 0.65 propose la connexion automatique au lieu de la faire ; pas d'engrenage sur les pastilles ; défilement restauré à la 2ᵉ édition ; ligne « Modifié il y a… » après un PUT ; infobulles de boutons qui apparaissent sous le curseur.
4. La partie C (132 s, 3 filtres, 4 réglages) a pris 87 min : découper en **4 parties** quand une partie dépasse ~90 s avec beaucoup de réglages (l'analyse proposait 4 scènes, l'orchestrateur en a fusionné 2).

### Reste imparfait (QA, mineur)
« Sauvegarder » du filtre « Titre » +0,95 s (la table se relie à la main en 0.65) ; voix légèrement en avance à 163-165 s et 218 s ; curseur visible 132,8-145,5 s ; infobulles ECharts furtives à 129,5 et 278,3 s ; légende « Revenue / Orders » en anglais (contenu d'exemple) ; chiffres de « Période » et « 12 derniers mois » qui dépendent du jour de la prise.

## 22. Short vertical « How to download data from Metabase dashboards » (014, 49 s) avec `/traduire-video`

J'ai traité cette nouvelle vidéo de bout en bout, par sous-agents, sans validation humaine. Elle est livrée dans `videos_fr/Télécharger les données d'un tableau de bord - FR (doublage Clémence).mp4` : **1080×1920**, 49,07 s (original 49,06 s), -16,4 LUFS, voix Clémence (`eleven_v4`, API REST), sans sous-titres. Metabase **0.65.6.1** (fr) ; le glossaire `i18n/metabase-v0.65.6.1/` existait déjà.

### Temps par phase (horloge murale, 19/11/2026, départ 13:20:11 UTC = première commande)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes, vérification de `main` (pas de doublon), vidéo par Git LFS, planche d'aperçu, lancement de `installer.sh` | principal (Opus 5.5, effort de la session, non réglé explicitement) | 1 min 18 | 0:01 |
| Analyse : planches, transcription, géométrie (fenêtre 982×1612 sans barre d'adresse), 2 zooms ×2,777 à point fixe avec 3 panoramiques (SIFT à 10 i/s), 15 actions relevées à 4-10 i/s, chiffres de l'original | **Analyse** (Sonnet 5.5, `medium`) | 9 min 26 | 0:11 |
| En parallèle : Metabase 0.65.6.1 neuf, configuration FR, `preparer_donnees.py` (exemple remanié de 013, tableau croisé remonté), exploration en `--debug --explore` (menu, fenêtre de téléchargement, toast), test en prise réelle de la bulle de téléchargement de Chrome et de sa neutralisation, instantané | principal | ~9 min | 0:11 |
| Scénario (`scenes.js`, 5 scènes), zooms recalculés pour la fenêtre 0.65, TERMINÉ ×2 | principal | 5 min 04 | 0:16 |
| Traduction voyante : 10 répliques + 15 sous-titres, 7 planches regardées, 0 bloquant ; relecture (réplique 1 reformulée, revérifiée) | **Traducteur voyant** (Opus 5.5, `high`) | 3 min 56 | 0:20 |
| En parallèle : prise 1 (TERMINÉ, aucun retard notable), carte titre (`carte_intro.py`), rendu muet (91 s), contrôle côte à côte des zooms | principal | ~4 min | 0:20 |
| Voix : test sur la réplique 1, 9 autres, assemblage, transcription, LUFS | **Voix** (Haiku 5.5, `low`) | 1 min 23 | 0:22 |
| Rendu 1 avec la voix (`rendu_parallele.py`, 4 segments) | principal | 1 min 37 | **0:24 (première version livrable)** |
| Contrôle qualité : 15 actions mesurées, 2 zooms et panoramiques, fondus, voix transcrite | **QA** (Opus 5.5, `high`) | 6 min 13 | 0:30 |
| Corrections QA (séries « Revenue / Orders » et colonnes de l'infobulle traduites, survol de l'infobulle recalé, carte titre recadrée), 2 tests `--debug`, prise 2, rendu final (93 s) | principal | ~6 min | 0:36 |
| README, RETEX, PIÈGES, commit, fusion et push sur main | principal | ~3 min | **≈ 0 h 40** |

Tokens des sous-agents : Analyse 235 k ; Traducteur 156 k ; Voix 86 k ; QA 165 k.
ElevenLabs : **254 crédits** (compteur 44 120 → 44 374, offre Creator). 10 répliques, une prise chacune, aucune régénération : les corrections QA n'ont touché que l'image.

### Ce qui a marché
- **Réutiliser le contenu d'exemple remanié de 013** : `preparer_donnees.py` reprend sa partie 1 telle quelle. Seule nouveauté : des **rangées fixes** pour l'onglet 1, avec le tableau croisé remonté sous le graphique mixte. L'original montre tout le tableau de bord sans défiler, la version FR aussi. Les rangées sont absolues, pas décalées à chaque appel, donc `--reset` reste idempotent.
- **Tester le téléchargement réel en prise réelle avant d'écrire le scénario** : en headless, rien de visible. En mode fenêtré, Chrome affiche sa bulle de téléchargement (« Anyone using this device can see downloaded files ») en haut de la page filmée. Neutraliser `HTMLAnchorElement.prototype.click` sur les liens `download`/`blob:` (un `page.evaluate` au début du scénario) supprime la bulle. La requête d'export part quand même et Metabase affiche son toast « Terminé ! ».
- **Zoom recalculé plutôt que recopié** : la fenêtre « Télécharger les données » de 0.65 fait 360 px CSS, contre environ 240 en 0.51. Au facteur ×2,777 de l'original, elle aurait été coupée. J'ai pris ×2,3, avec le point fixe au bord droit comme l'original. Les points fixes sont calculés pour que l'ellipse puis le bouton tombent à la **même hauteur d'écran** que dans l'original : `py = (f·y − y_écran) / (f − 1)`. Les instants des zooms et panoramiques sont gardés à ±0,1 s (QA).
- **Prise sans retard** : l'attente de mise en place (ligne « Modifié il y a… ») est suivie de `M.recaler(0)`. Le survol final tient 8 s réelles avant l'ancre de fin (piège v11).

### Problèmes nouveaux (voir PIÈGES « Ajouts v16 »)
1. Bulle de téléchargement de Chrome sur tout export réel (CSV, XLSX…) en prise fenêtrée : voir ci-dessus.
2. En 0.65, la fenêtre de téléchargement a une **case** « Conserver les données formatées » au lieu des boutons Formatted / Unformatted. La voix dit « Cochez ou non… ». La fenêtre se ferme au clic, environ 0,5 s plus tôt que l'original, et un toast « Terminé ! » apparaît en bas à droite.
3. Le graphique d'exemple « Chiffre d'affaires et commandes dans le temps » affichait sa légende **« Revenue / Orders »** et l'infobulle « Somme de Discount / Nombre ». La QA l'a vu, pas l'orchestrateur. Les titres des séries sont dans `series_settings.*.title`. Les colonnes supplémentaires de l'infobulle (`graph.tooltip_columns`) ignorent `column_settings` : il faut renommer l'**agrégation** (`display-name` dans `dataset_query`).
4. Survol d'une barre pour son infobulle : en partant d'en haut à gauche, le curseur traversait d'autres barres, et l'infobulle apparaissait 0,9 s trop tôt. Il faut arriver par le bord droit au-dessus des barres, puis entrer en 0,45 s. Reste un écart de +0,2 à 0,3 s.

### Reste imparfait (QA, mineur)
- Infobulle du graphique vers 29,6 s au lieu de 29,8 s.
- Menu de la 1ʳᵉ carte ouvert +0,25 s après l'original.
- Toast « Terminé ! » visible environ 26,5-30,5 s.
- Mise en page 0.65 de l'exemple : 3 cartes de chiffres par rangée au lieu de 4, autres cartes.
- Étiquettes de valeurs superposées sur le graphique mixte (rendu 0.65).
- Données 2025-2026 : la voix ne cite aucun chiffre.

## 23. « New in Metabase 53: Conditional expressions with if » (018, 33 s) avec `/traduire-video`

Nouvelle vidéo courte traitée de bout en bout, sans validation humaine. Livrée : `videos_fr/Expressions conditionnelles avec if - FR (doublage Clémence).mp4`, 32,9 s (original 32,9 s), 1080p, -16,8 LUFS, voix Clémence (`eleven_v4`, API REST), **sans sous-titres** (demande de l'utilisateur, `sous_titres_fr.json` non produit). Metabase **0.65.6.1** (fr), glossaire `i18n/metabase-v0.65.6.1/` déjà extrait.

### Temps par phase (horloge murale, 19/11/2026, départ 13:22:04 UTC = première commande)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes, vérification de `main` (pas de doublon), vidéo par Git LFS | principal (Opus 5.5, effort de la session) | < 1 min | 0:01 |
| `installer.sh`, Metabase 0.65.6.1 neuf, configuration FR (en parallèle de l'analyse) | principal | 1 min 51 | — |
| Analyse : planches, transcription, 1 zoom ×1,95 mesuré par SIFT (`detecter_zooms.py` : 0 zoom, face cam plein cadre), storyboard (13 actions à 4 i/s) | **Analyse** (Sonnet 5.5, `medium`) | 3 min 43 | 0:05 |
| En parallèle : essai de l'éditeur d'expressions 0.65 (formule `if` acceptée en MBQL, réaffichée sur 5 lignes), `preparer_donnees.py` (aucun objet : question ad hoc par l'URL) | principal | ~3 min | — |
| Scénario (1 scène) : 12 essais `--debug`, dont 2 × 2 `--explore` TERMINÉ ; `contexte_ecran.py` | principal | 8 min 20 | 0:13 |
| Traduction voyante : 8 répliques, 9 planches regardées, 0 bloquant ; relecture (2 formules d'ouverture retouchées) | **Traducteur voyant** (Opus 5.5, `high`) | 1 min 00 | 0:14 |
| Prise 1 (en parallèle de la traduction), puis prises 2 et 3 (ancres non croissantes en fin de vidéo, voir PIÈGES v17) | principal | 4 min 30 | 0:18 |
| Voix : test sur la réplique 1, 7 autres, assemblage, transcription, LUFS | **Voix** (Haiku 5.5, `low`) | 0 min 56, en parallèle des prises | — |
| « case » lu « kaz » : réplique 7 régénérée **une fois** avec `texte_oral` ; test du zoom (`composer.py --debut/--fin`) ; rendu complet (2 min 18) | principal | 7 min | **0:25 (première version livrable)** |
| Contrôle qualité : tempo au quart de seconde, zoom, voix transcrite, carte de titre ; 0 bloquant, 1 à corriger, 5 mineurs | **QA** (Opus 5.5, `high`) | 2 min 57 | 0:28 |
| Corrections QA : éditeur vide 3-4 images, pastille coupée, curseur qui cache le texte, voix en avance (réplique découpée aux silences, **sans crédit**), zone de l'intro ; prise 4, rendu final (2 min 12) | principal | 9 min | 0:35 |
| README, RETEX, PIÈGES, commit, push sur main | principal | ~6 min | **≈ 0 h 41** |

Tokens des sous-agents : Analyse 157 k ; Traducteur 90 k ; Voix 84 k ; QA 142 k.
ElevenLabs : **768 crédits** (compteur 43 938 → 44 706, offre Creator) : 8 répliques en une prise + 1 régénération corrective (« case »). Le compteur `/v1/user/subscription` lu juste après les générations n'avait pas bougé : il se met à jour avec retard.

### Ce qui a marché
- **Vidéo courte, une seule scène, pas de sous-agent de scénario** : l'orchestrateur a écrit et mis au point `scenes.js` pendant que l'analyse finissait ; 41 min de bout en bout.
- **Formule jamais tapée dans l'original** (l'analyse l'a vu) : la colonne existe au départ, passée dans l'URL de la question ad hoc (`expressions` avec l'opérateur MBQL `if`). Valeurs traduites (« Remise disponible » / « Aucune remise », colonne « Statut de la remise ») ; le champ `[Discount]` reste en anglais comme la base d'exemple.
- **Pointage de mots dans CodeMirror** : `posTexte()` mesure une plage de texte (`document.createRange`) dans `.cm-content` ; le curseur se pose juste à droite de l'extrait (le pointer dessus le cache).
- **Curseur absent 7,5-12,6 s comme l'original** : `visibility` du curseur factice ; défilements par JS (`scrollTop` animé), sans curseur.
- **Correction de la voix sans crédit** : la réplique de 11,8 s (« …avec if et la condition… ») découpée en trois à ses silences (creux d'énergie mesurés), le « if » retombe sur l'ouverture de la formule.
- **Carte de titre** `montage.intro` à la place de la face cam plein cadre (même fondu enchaîné 7,2-7,5 s que l'original).

### Problèmes nouveaux (voir PIÈGES « Ajouts v17 »)
1. Le popover de colonne personnalisée **s'ouvre vers le bas** (et sort du cadre) si la pastille est trop haute : la garder près du bas de la fenêtre (y ≈ 765 CSS sur 808).
2. Défilement lancé en parallèle d'un survol : ancre de fin du défilement (24,2) **après** l'ancre de début du survol suivant (24,15) → ancres non croissantes ; et la cible du survol mesurée pendant le défilement (curseur sur la ligne 9 au lieu de 10). Finir le défilement avant de viser.
3. `page.addStyleTag` refusé par la CSP de Metabase (`style-src` à nonce) : passer par le CSSOM (`element.style`) dans un `MutationObserver`.
4. L'éditeur d'expressions affiche son texte d'aide 3-4 images avant de se remplir.
5. « case » lu « kaz » par la voix française.

### Reste imparfait (QA, mineur)
Défilement final en 0,7 s au lieu de 1,6 s (il doit finir avant le survol de la ligne 5) ; prononciation de « case » (« kéïsse ») entendue « kis » / « k-i » par Whisper, plus proche de l'anglais mais imparfaite ; fondu 7,2-7,5 s chargé (deux échelles d'interface superposées, comme le fondu face cam → écran de l'original) ; bulle face cam non reproduite ; 30 i/s.

## 24. « New in Metabase 54: Custom expression UI and new functions » (017, 1 min 12) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/Nouveautés de Metabase 54 - éditeur d'expressions et nouvelles fonctions - FR (doublage Clémence).mp4`, 71,6 s (original 71,61 s), 1080p, -16,6 LUFS, voix Clémence (`eleven_v4`, API REST), sans sous-titres (`sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.1** (fr), glossaire `i18n/metabase-v0.65.6.1/` déjà présent. Première vidéo « Nouveautés » (une fonction montrée sur une table d'une base PostgreSQL du présentateur).

### Temps par phase (horloge murale, 19/11/2026, départ 13:21:43 UTC = première commande)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes, vérification de `main` (pas de doublon), vidéo par Git LFS | principal (Opus 5.5, effort de la session, non réglé par l'agent) | < 1 min | 0:01 |
| `installer.sh`, Metabase 0.65.6.1 neuf, configuration FR, `preparer_donnees.py` (PostgreSQL frère `supapg`, table « Abonnés »), instantané ; exploration de l'éditeur d'expression FR (`--explore`, 3 essais) | principal, en parallèle de l'analyse | 5 min + 4 min | — |
| Analyse : planches, transcription, 3 zooms ×1,8 remesurés par SIFT (`detecter_zooms.py` : 0), storyboard : 19 phrases, 23 actions à 4 i/s | **Analyse** (Sonnet 5.5, `medium`) | 8 min 10 | 0:09 |
| Scénario (une scène, 6 essais `--debug`, TERMINÉ ×2), `contexte_ecran.py` | principal | 6 min 40 | 0:16 |
| Traduction voyante : 17 répliques + sous-titres, 0 bloquant ; relecture (« instruction case » → « une condition ») | **Traducteur voyant** (Opus 5.5, `high`) | 2 min 40, en parallèle de la prise 1 | 0:19 |
| Prise 1 (TERMINÉ, aucun retard), carte de fin, rendu muet (2 min), contrôle des zooms côte à côte | principal | 4 min | — |
| Voix : test sur la réplique 1, 16 autres, assemblage, transcription, LUFS | **Voix** (Haiku 5.5, `low`) | 1 min 26 | — |
| Correction des survols de la liste et de la dérive du curseur, prise 2, rendu avec la voix | principal | 6 min | **0:27 (première version livrable)** |
| Contrôle qualité : 15 actions mesurées (toutes à ±0,25 s), 3 zooms, voix transcrite | **QA** (Opus 5.5, `high`) | 7 min 23 | 0:34 |
| Corrections QA (étapes de zoom, clip découpé, défilement, fondu au noir, zooms avancés de 0,15 s, curseur), prise 3, rendu final, contrôle | principal | 6 min | 0:40 |
| README, RETEX, PIÈGES, commit, push sur main | principal | ~4 min | **≈ 0 h 45** |

Tokens des sous-agents : Analyse 235 k ; Traducteur 131 k ; Voix 86 k ; QA 186 k.
ElevenLabs : **288 crédits** (compteur 44 374 → 44 662, offre Creator) : 17 répliques en une prise, aucune régénération (la correction QA de la voix a découpé un clip existant).

### Ce qui a marché
- **Exploration de l'interface pendant l'analyse** : dès Metabase prêt, trois passages `--explore` ont montré que l'éditeur 0.65 FR reprend tous les éléments de la 54 (« Combiner des colonnes », « Navigateur de fonctions », aide en ligne, autocomplétion par Tab, erreur « Colonne inconnue : value ») ; le scénario s'est écrit d'un trait sur le storyboard.
- **Base de l'original recréée en PostgreSQL** (comme la 011) : « for Postgres » reste vrai, les conversions `date` / `integer` / `text` existent ; noms affichés traduits par l'API (`display_name`), départ sur `/question/notebook#…` sans aucun clic de mise en place.
- **Frappe au clavier réelle** (`keyboard.type` lettre par lettre aux instants relevés, `Tab`) : listes d'autocomplétion et aides identiques à l'original.
- **Correction de voix sans crédit** : la réplique « … des fonctions de conversion : en date, en entier ou en texte » coupée dans son silence, la 2ᵉ partie posée sur les survols.
- Vidéo courte : pas de sous-agents de scénario ; 45 min de bout en bout, dont 27 min pour la première version livrable.

### Problèmes nouveaux (voir PIÈGES « Ajouts v18 »)
1. Focus perdu par CodeMirror après un clic sur un bouton : `Control+A` sélectionnait la page.
2. Clic en fin de ligne qui place le curseur après la parenthèse fermante (`cm-lineWrapping`).
3. Liste du navigateur de fonctions qui défile au survol d'une ligne coupée (5 conversions en 0.65, fenêtre moins haute).
4. **Zooms à étapes** : des étapes contiguës donnent un saut sec. Écrire les glissements comme des intervalles entre étapes (`_zooms_format` de `config.json` précisé).
5. Deuxième vidéo qui a besoin de corriger les apostrophes doublées de la traduction 0.65.6.1 (`corrigerTraduction`, copiée de la 013). **Piste** : la déplacer dans `outils/enregistrement/` en option de `config.json` (`corriger_traduction: true`).

### Reste imparfait (QA, mineur)
Éditeur visible ≈ 0,25 s après l'original au clic « Colonne personnalisée » ; liste des conversions légèrement défilée (5 entrées au lieu de 3) ; l'aide de `text(value)` masque en partie « Terminé » (mise en page 0.65, comme l'original pour « Done ») ; infobulle « Auto-format » en anglais ; pas de face cam.

## 25. « Custom expressions | Metabase tutorial » (016, 4 min 18) avec `/traduire-video`

Nouvelle vidéo, de bout en bout, sans validation humaine. Livrée : `videos_fr/Expressions personnalisées - FR (doublage Clémence).mp4`, 258,1 s (original 258,1 s), **1920×954 plein cadre comme l'original**, -16,4 LUFS, voix Clémence (`eleven_v4`, API REST), sans sous-titres. Metabase **0.65.6.1** (fr), glossaire `i18n/metabase-v0.65.6.1/` déjà extrait.

### Temps par phase (horloge murale, 19/11/2026, départ 13:20:57 UTC = première commande)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes, vérification de `main` (pas de doublon), vidéo par Git LFS, `installer.sh` (≈ 2 min) | principal (Opus 5.5 ; effort de la session, non réglé explicitement) | 4 min | 0:04 |
| Analyse : planches, transcription, zooms (0 retenu : plan continu), storyboard 38 phrases / 70 actions à 4 i/s, saisies relevées lettre par lettre | **Analyse** (Sonnet 5.5, `medium`) | 8 min 11, en parallèle | 0:10 |
| Metabase neuf + FR, `preparer_donnees.py` (aucun objet à créer), chiffres de l'original retrouvés par API (1 673 lignes, 0,38, 0,40 / 0,36 / 0,45 / 0,31), instantané + test de création | principal | ~4 min, en parallèle de l'analyse | — |
| Exploration de l'interface 0.65 (éditeur CodeMirror, autocomplétion, menu d'en-tête, Style, opérateurs), choix du viewport 1920×954 | principal | ~16 min | 0:20 |
| Écriture de `scenes.js` (3 scènes) et 6 passages `--debug` jusqu'à TERMINÉ ×2 (le second en `--explore`), `contexte_ecran.py` | principal | 10 min 19 | 0:31 |
| Traduction voyante : 38 répliques + sous-titres, 0 bloquant ; relecture (graphies phonétiques des catégories retirées) | **Traducteur voyant** (Opus 5.5, `high`) | 3 min 40, en parallèle de la prise 1 | 0:36 |
| Prise 1 (TERMINÉ, retard max 2,3 s) | principal | 4 min 36 | 0:36 |
| Voix : test sur la réplique 1, 37 autres, assemblage, transcription, LUFS | **Voix** (Haiku 5.5, `low`) | 5 min 11 | 0:42 |
| Rendu v1 avec la voix (`rendu_parallele.py`) | principal | 5 min 33 | **0:47 (première version livrable)** |
| Contrôle qualité : 57 actions mesurées (55 à ±0,3 s, 2 à −0,45/−0,5 s), artefacts, voix | **QA** (Opus 5.5, `high`) | 10 min 54 | 0:59 |
| Corrections (fondu final, 2 clips découpés, survols, ancres monotones dans `moteur.js`), test `--debug`, prise 2 (TERMINÉ, retard max 1,9 s), rendu v2 (5 min 47), contrôle côte à côte des points corrigés | principal | 13 min 33 | 1:12 |
| README, RETEX, PIÈGES, commit, push sur main | principal | ~5 min | **≈ 1 h 18** |

Tokens des sous-agents : Analyse 302 k ; Traducteur 158 k ; Voix 94 k ; QA 229 k. Pas de sous-agent de scénario : vidéo de 4 min, un seul écran (l'éditeur de requête), écrite par le principal.
ElevenLabs : **1 275 crédits** (44 706 → 45 981 caractères, offre Creator), 38 générations, aucune relance ; les deux corrections de voix du QA ont été faites en **découpant les clips déjà payés**.

### Ce qui a marché
- **Plein cadre au lieu de la fenêtre sur fond** : l'original est une capture du navigateur seul (1920×954). `sortie: [1920, 954]`, `fenetre_largeur: 1920`, `fenetre_haut: 0` : `composer.py` supprime coins et ombre dès que la page remplit l'image (rien à changer dans l'outil).
- **Viewport 1920×954 CSS à dpr 1,25** plutôt que 1600×796 à 1,5 : à 796 px de haut, le popover d'expression du résumé sortait de l'écran (champ de nom invisible). La capture reste à 2400 px de large.
- **Saisie fidèle à l'original** : `taper(t0, t1, texte)` (lettres réparties sur l'intervalle mesuré) et `valider(t, 'Discount')` (attend la suggestion surlignée qui contient le nom, puis Tab). Les suggestions sont acceptées au même instant que dans l'original.
- **Écran 0.65 identique à l'original par endroits** : après suppression des deux filtres, la 0.65 affiche la même barre d'étapes « Filtre / Résumer / Joindre des données / … » ; le menu d'en-tête a toujours l'engrenage.
- **Chiffres identiques à l'original** (la colonne Rating et les montants ne dépendent pas de la date) : 1 673 lignes, 38 %, 45 / 40 / 36 / 31 %.
- **Première version livrable en 47 min**, version finale en 1 h 12 (record pour une vidéo de cette longueur, sans scénario existant).

### Problèmes nouveaux (voir PIÈGES « Ajouts v19 »)
1. Ancres **non monotones** quand le `dur` d'un déplacement dépasse l'écart avec l'action précédente : `composer.py` les trie et l'effet du clic précédent apparaît trop tôt (« Terminé » −0,45 s, liste des tables −0,5 s). **Corrigé de façon générique** dans `moteur.js` (`ancreDepart` : l'ancre de début de déplacement n'est posée que si elle suit la dernière ancre) ; prise 2 : 0 ancre non monotone.
2. `Share` accepté par l'autocomplétion arrive avec « () » : retaper « ) » donne `Share(…))` et « Terminé » reste inactif.
3. Tab sans suggestion ouverte insère une tabulation : attendre l'option surlignée qui contient le nom attendu (une autre liste peut être ouverte).
4. `detecter_zooms.py` signale un « fondu » de 22,7 à 258 s sur un plan continu sans zoom : faux, écarté par l'analyse ; le fondu de fin par défaut de `composer.py` (DUR − 2,9 s) doit être neutralisé quand l'original n'en a pas.
5. Voix en avance sur une saisie longue ou sur des survols : découper le clip au silence et poser la 2e partie à l'instant de l'action (méthode v8, ici deux fois).

### Reste imparfait (mineur)
Bandeau rouge de validation de l'éditeur pendant les pauses de frappe (validation réelle de la 0.65, en grande partie sous la liste de suggestions) ; carte « Aucune description » au survol des en-têtes ; barres affichées dès le regroupement (pas de tableau intermédiaire) ; « Category » lu « catégorie », « Barres » entendu « Bar » ; `sous_titres_fr.json` garde 38 répliques (version sous-titrée non rendue).

## 26. « How to create custom columns | Getting started with Metabase » (015, 5 min 38) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/Créer des colonnes personnalisées - FR (doublage Clémence).mp4`, 338,0 s (original 338,0 s), 1080p, -16,2 LUFS, voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), sans sous-titres. Metabase **0.65.6.1** (fr), glossaire `i18n/metabase-v0.65.6.1/` réextrait.

### Temps par phase (horloge murale, 19/11/2026, départ 13:20:34 UTC = première commande)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes, vérification de `main` et des branches distantes (pas de doublon), vidéo par Git LFS, dossiers, `installer.sh` lancé | principal (Opus 5.5, effort de la session, non réglé explicitement) | 0 min 48 | 0:01 |
| Analyse : planches, transcription, `detecter_zooms.py` (0 zoom trouvé) puis 8 zooms relevés à l'œil et mesurés par SIFT, storyboard : 60 phrases, 91 actions à 4 i/s (30 clics, 17 saisies au texte exact), carte de titre et diapositives dans `hors_metabase` | **Analyse** (Sonnet 5.5, `medium`) | 16 min 35 (13:21 → 13:38) | 0:18 |
| En parallèle : Metabase 0.65.6.1 neuf (79 s), configuration FR, `extraire_i18n.sh fr`, exploration de l'éditeur d'expression 0.65 ; **découverte : H2 sans expressions régulières** ; `preparer_donnees.py` (copie Postgres « Sample Database », valeurs vérifiées par API : −406 jours, hôte, chemin) | principal | ~17 min (dans l'analyse) | — |
| Scénario en 4 scènes (un seul agent : 268 s de démo, une seule page), 12 essais `--debug --explore`, puis TERMINÉ ×2 (compte neuf, `--dbg ecran`) ; `contexte_ecran.py` | principal | 19 min 42 (13:39 → 13:59) | 0:38 |
| Traduction voyante : 60 répliques + sous-titres + textes des cartes (`titres_fr.json`), 60 planches regardées, 0 bloquant sur les deux fichiers | **Traducteur voyant** (Opus 5.5, `high`) | 5 min 47, en parallèle de la prise | — |
| Prise 1 (TERMINÉ, retard max 0,56 s) | principal | 6 min (13:59 → 14:05) | 0:45 |
| Voix : test sur la réplique 1, 59 autres en une prise, assemblage (décalage max 0,10 s), transcription, LUFS | **Voix** (Haiku 5.5, `low`) | 4 min 32, en parallèle des cartes | — |
| Cartes FR : capture DPR 3 de l'éditeur FR (`capture_titre.js`), `cartes.py` (titre + 8 états de diapositives sur le fond de l'original), test de montage 66-98 s, rendu v1 complet (11 min 28) | principal | 19 min (14:05 → 14:24) | 1:03 |
| Contrôle qualité de v1 : 30 clics mesurés (26 à ±0,35 s), 8 zooms, cartes, voix | **QA** (Opus 5.5, `high`) | 13 min 23 (14:24 → 14:37) | — |
| En parallèle du QA : prise 2 (chargement visible à 94 s) ; puis corrections QA : zooms 5-8 recentrés, infobulle du « + », flèches de l'autocomplétion à l'instant d'origine, 3 ancres « résultat affiché », coupe nette du titre, réplique 47 coupée dans son clip (aucun crédit) ; prise 3 (TERMINÉ) ; 6 rendus partiels de contrôle | principal | 23 min (14:24 → 14:47) | 1:27 |
| Rendu final (9 min 54), planches de comparaison, LUFS, README, RETEX, PIÈGES, commit, push sur main | principal | ~15 min | **≈ 1 h 45** |

Tokens des sous-agents : Analyse 377 k ; Traducteur 182 k ; Voix 95 k ; QA 238 k.
ElevenLabs : **3 712 caractères envoyés** (≈ autant de crédits ; le compteur de l'offre Creator est passé de 43 938 à 47 616 pendant la session, mais d'autres sessions ont doublé 014, 016, 017 et 018 en parallèle), 60 répliques en une prise, aucune régénération.

### Ce qui a marché
- **Exploration de l'éditeur 0.65 pendant l'analyse** : le refus de `regexExtract` par H2 est apparu dès la 15ᵉ minute, avant d'écrire la moindre scène ; la copie Postgres a gardé exactement les données de l'original (mêmes jours, mêmes semaines, mêmes valeurs dans l'aperçu), donc une démo identique.
- **Saisie vérifiée dans le scénario** : `verifierExpression()` compare le texte de l'éditeur à l'expression attendue et fait échouer le `--debug` ; les deux pièges de l'éditeur (modèles d'arguments, liste `listbox`) ont été trouvés en 3 essais.
- **Un seul agent de scénario** pour 268 s de démo sur une seule page : 20 min, alors que le découpage en sous-agents coûte surtout en fusion pour ce type de vidéo (pas de changement de page, état qui s'accumule).
- **Prise 2 pendant le QA**, puis corrections groupées et prise 3 : le QA a tourné sur v1 sans bloquer la chaîne.
- **Correction de voix sans crédit** : « Voici les semaines » découpée au silence du clip 47 et posée quand la colonne apparaît.

### Problèmes nouveaux (voir PIÈGES « Ajouts v20 »)
1. La base d'exemple H2 de la 0.65 ne prend pas en charge les expressions régulières, donc ni `regexExtract`, ni l'extraction d'hôte ou de chemin. Toute vidéo qui les utilise (019…) devra passer par la copie Postgres. **Piste** : rendre la copie générique dans `outils/metabase/`, avec la liste des tables en paramètre.
2. Éditeur d'expression 0.65 : modèles d'arguments, aide qui s'agrandit au survol, éditeur plus large. Il faut des zooms plus larges que ceux de l'original.
3. `detecter_zooms.py` ne trouve aucun zoom quand les transitions de l'original sont floutées : il a fallu les mesurer à l'œil et par SIFT, comme pour 008, 010 et 011.

### Reste imparfait (QA, mineur)
- Le curseur reste visible de 112 à 125 s, alors que l'original le masque.
- Vers 293 s, c'est la page qui défile, pas l'aperçu.
- Messages rouges brefs pendant la frappe (validation en direct de la 0.65).
- Barre « (vide) » en dernier dans le graphique.
- Chargements de 0,1 à 0,5 s après « Hôte » et « Est Nouveau ».
- D'après Whisper, « régex extract » et « mieux » sont peu nets (répliques 32 et 45) ; ils restent compréhensibles.
## 27. « Pivot tables | Metabase tutorial » (024, 2 min 10) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/Tableaux croisés dynamiques - FR (doublage Clémence).mp4`, 130,3 s (original 130,31 s), 1080p, -16,2 LUFS, voix Clémence (`eleven_v4`, API REST), sans sous-titres (`sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.1** (fr), glossaire `i18n/metabase-v0.65.6.1/` déjà présent. Original filmé en Metabase ~0.38, **page plein cadre** (ni fenêtre, ni zoom, ni fondu, ni face cam).

### Temps par phase (horloge murale, 19/11/2026, départ 14:28:58 UTC = première commande)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes, vérification de `main` (pas de doublon), vidéo par Git LFS, planche d'aperçu | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 1 min | 0:01 |
| `installer.sh`, Metabase 0.65.6.1 neuf, configuration FR, `preparer_donnees.py` (aucun objet), instantané | principal, en parallèle de l'analyse | 2 min | 0:03 |
| Exploration de l'interface FR (`--debug --explore`, 6 essais : éditeur, compartiments, roue des options, « … » du champ, repli, glisser-déposer) | principal, en parallèle de l'analyse | 7 min | — |
| Analyse : planches, transcription, zooms (`detecter_zooms.py` : faux ; aucun zoom réel), storyboard : 17 phrases, 37 actions à 4 i/s | **Analyse** (Sonnet 5.5, `medium`) | 8 min 23 | 0:11 |
| Scénario minuté (5 scènes, 3 essais `--debug`, TERMINÉ ×3), `contexte_ecran.py` | principal | 6 min | 0:17 |
| Traduction voyante : 19 répliques + 32 sous-titres, 0 bloquant | **Traducteur voyant** (Opus 5.5, `high`) | 3 min 36, en parallèle de la prise 1 | 0:21 |
| Prise 1, rendu muet (3 min 35), contrôle côte à côte : coupe de 19,6 s ratée, fenêtre du champ restée ouverte | principal | 7 min | 0:24 |
| Prise 2 ; voix : test sur la réplique 1, 18 autres, assemblage, transcription, LUFS | principal ; **Voix** (Haiku 5.5, `low`, 2 min 13, en parallèle) | 5 min | — |
| Rendu avec la voix | principal | 4 min | **0:33 (première version livrable)** |
| Contrôle qualité : 31 actions mesurées (28 à ±0,5 s), voix transcrite | **QA** (Opus 5.5, `high`) | 9 min 50 | 0:44 |
| Corrections QA : fondu de fin, ancre de coupe, roue des options plus tôt, clip 13 découpé, clip 02 régénéré, nombres FR, infobulle ; prise 3, rendu ; défilements encore vides | principal | 12 min | 0:56 |
| Prise 4, mesure des images vides dans la capture, `geler_vides.py`, rendu final, contrôle | principal | 7 min | 1:03 |
| README, RETEX, PIÈGES, outil `assembler_voix.py`, commit, push sur main | principal | ~6 min | **≈ 1 h 09** |

Tokens des sous-agents : Analyse 227 k ; Traducteur 143 k ; Voix 85 k ; QA 246 k.
ElevenLabs : 19 répliques en une prise (≈ 1 345 caractères, 533 crédits décomptés : 47 616 → 48 149) puis **une régénération** (réplique 2, 74 caractères). Le compteur du compte est passé à 50 801 pendant la session : d'autres travaux l'utilisaient en même temps, le chiffre global n'est pas imputable à cette vidéo seule.

### Ce qui a marché
- **Exploration de l'interface pendant l'analyse** (comme la 017) : en 7 min, tous les sélecteurs du tableau croisé 0.65 étaient connus (`pivot_table icon`, roue de l'icône, `grabber icon <champ>`, `ellipsis icon`, grilles nommées par `aria-label` `pivot-table-top-header` / `pivot-table-body-grid`). Le scénario s'est écrit d'un trait sur le storyboard.
- **Données identiques à l'original** : la base d'exemple 0.65.6.1 donne exactement les montants de 2016-2020 sous les années 2025-2029 (239,23 / 287,75… ; totaux généraux 1 448 188,17).
- **Glisser-déposer dnd-kit** : `mouse.down`, 40 pas minutés, `mouse.up` à l'instant de dépôt de l'original ; viser le **bas** du champ cible pour se placer après, le **haut** pour se placer avant.
- **Coupe de l'original reproduite** (choix de la métrique non filmé) : clics sans tempo entre deux ancres rapprochées (`ecart_ancres_min` 0,02).
- **Correction de voix sans crédit** : « … puis on les réactive » détaché de la réplique 13 dans son silence (6,8 s) et posé sur la réactivation (92,6 s).

### Problèmes nouveaux (voir PIÈGES « Ajouts v21 »)
1. Deux ancres à **exactement** 0,02 s (`ecart_ancres_min` 0,02) : l'arrondi flottant les rend « trop proches », la seconde est ignorée et la coupe montre le menu. Prendre 0,03-0,04.
2. **Fondu de fin par défaut** de `composer.py` (`fondu_fin` = durée − 2,9 s) : l'original n'en a pas ; il faut le repousser explicitement (bloquant QA).
3. `assembler_voix.py` coupait la piste à 119,9 s (durée de la vidéo de référence en dur) : il lit désormais `montage.duree` du `config.json` voisin (outil générique modifié, sortie identique à l'appel avec `--duree`).
4. **Grille virtualisée du tableau croisé vide pendant les défilements** de la prise (cellules de valeurs blanches 0,1-0,3 s à chaque pas, CPU chargé). Attendre le DOM ne suffit pas (la peinture suit plus tard) : mesure de l'encre dans `raw.mkv`, puis `geler_vides.py` fige la dernière image pleine (34 images vides → 1).
5. « tableaux croisés dynamiques » lu « tables croisées » par Clémence (Whisper small et medium d'accord) : reformulé au singulier (« un tableau croisé dynamique »), une régénération.
6. Whisper écrit « Toto » pour « totaux » : prononciation correcte, ne pas régénérer.
7. `glossaire.py --ecran` ne retrouve pas « Totaux généraux » (texte d'accessibilité de la grille fusionné avec les lignes voisines) : le traducteur a reformulé sans « ».

### Reste imparfait (QA, mineur)
Une image vide isolée pendant le défilement (68,6 s) ; défilements par paliers au lieu d'un défilement continu ; retour en haut à 74,25 s au lieu de 74,8 ; tableau croisé moins large que l'écran (« Totaux des lig… » tronqué par Metabase) ; interface plus petite que l'original (1600 px CSS pour 1280 px) ; options du tableau croisé derrière la roue de l'icône (étape en plus) ; noms de colonnes en anglais.

## 28. « From XLOOKUP to database joins » (021, 3 min 46) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/De RECHERCHEX aux jointures - FR (doublage Clémence).mp4`, 226,0 s (original 226,0 s), 1080p, -16,3 LUFS, voix Clémence (`eleven_v4`, API REST), sans sous-titres (`sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.1** (fr). Premier **montage pédagogique** à moitié hors Metabase : face cam, tableurs animés et schéma (≈ 60 % de la durée), puis jointure dans l'éditeur et en SQL.

### Temps par phase (horloge murale, 19/11/2026, départ 14:28:05 UTC = première commande)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes, vérification de `main` (pas de doublon), vidéo par Git LFS, planche d'aperçu | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 2 min | 0:02 |
| `installer.sh`, Metabase 0.65.6.1 neuf, configuration FR, glossaire ; `preparer_donnees.py` (PostgreSQL frère `joinpg`, base « test », ordre des lignes du `LEFT JOIN`) ; premier jet de l'animation HTML des tableurs | principal, en parallèle de l'analyse | 14 min | — |
| Analyse : planches, transcription, zooms (`detecter_zooms.py` : 0 ; 2 zooms ×1,31 mesurés par SIFT), storyboard : 38 phrases, 20 actions à 4 i/s, chronologie complète des animations, SQL exact | **Analyse** (Sonnet 5.5, `medium`) | 13 min 46 | 0:16 |
| Scénario : animation calée sur le storyboard, éditeur, SQL, récapitulatif (5 essais `--debug`, TERMINÉ ×2), `contexte_ecran.py` | principal | 10 min | 0:26 |
| Traduction voyante : 36 répliques + 76 sous-titres + textes de l'animation et de la carte de fin, 0 bloquant | **Traducteur voyant** (Opus 5.5, `high`) | 5 min 04, en parallèle de la prise 1 | 0:31 |
| Prise 1, rendu d'essai du passage Metabase : panneau de référence SQL resté ouvert, curseur dans le zoom | principal | 6 min | 0:37 |
| Voix : test sur la réplique 1, 35 autres, assemblage, transcription, LUFS | **Voix** (Haiku 5.5, `low`) | 3 min 17, en parallèle de la prise 2 | — |
| Carte de fin, prise 3, rendu complet avec la voix (8 min) | principal | 16 min | **0:57 (première version livrable)** |
| Contrôle qualité : 40 instants mesurés à 4 i/s, zooms, voix transcrite | **QA** (Opus 5.5, `high`) | 7 min 25 | 1:05 |
| Corrections QA (ligne 2 des totaux, liaison du balayage, valeur à l'arrivée du trait, traits gardés jusqu'à 92,25 s, zoom des résultats, ancres de coupe sur la grille des images, zoom SQL ×1,4), prise 4, rendu final, contrôle | principal | 16 min | 1:21 |
| README, RETEX, PIÈGES, commit, fusion et push sur main | principal | ~6 min | **≈ 1 h 27** |

Tokens des sous-agents : Analyse 287 k ; Traducteur 179 k ; Voix 86 k ; QA 241 k.
ElevenLabs : 36 répliques en une prise, aucune régénération. Compteur **48 208 → 49 373 (+1 165)**, alors que le texte envoyé fait ≈ 2 690 caractères : compteur probablement en retard, à vérifier sur le tableau de bord.

### Ce qui a marché
- **Rejouer aussi ce qui n'est pas Metabase** : les tableurs, le schéma et les incrustations de la face cam sont une page HTML (`anim/anim.html`) servie sur l'origine de Metabase (comme l'intro de la 003). Chaque étape de l'original (surlignage, cercle, cadre, balayage, liaison tracée, valeur posée) est une fonction `etape()` appelée à l'instant mesuré par l'Analyse ; les textes sont dans `textes_fr.json`, validés par le traducteur.
- **Captures réelles dans l'animation** : les deux pages de table que l'original pose sur le schéma sont capturées dans Metabase FR pendant la mise en place de chaque prise (`page.screenshot({clip})`), donc toujours à jour.
- **Données et SQL en français** : base PostgreSQL « test » avec `commandes` / `produits`, noms affichés traduits, clés primaires sans clé étrangère (la condition de jointure se choisit à la main, comme l'original) ; le SQL utilise des identifiants français non entre guillemets (`Commandes.quantité` est valide en PostgreSQL).
- **Fenêtre plein cadre** (`fenetre_largeur: 1920`, `fenetre_haut: 0`) : l'original filme Metabase sans navigateur, sur toute l'image ; `composer.py` retire alors les coins arrondis.
- Voix : décalage max 0,12 s sans aucun découpage ; une seule réplique accélérée (×1,12).

### Problèmes nouveaux (voir PIÈGES « Ajouts v22 »)
1. Ordre des lignes d'un `LEFT JOIN` sans `ORDER BY` (jointure par hachage) : désactivée au niveau de la base, conteneur redémarré.
2. Tracé SVG calculé sur une marque **en cours de transition** : liaison du balayage une ligne trop haut (QA). Position cible mémorisée.
3. Entrée ignorée par l'autocomplétion CodeMirror juste après son ouverture (`interactionDelay`).
4. Panneau de référence des données qui s'ouvre **après** l'éditeur SQL en prise réelle ; croix sans rôle.
5. Image blanche à une coupe : une image de la grille 30 i/s tombait entre les deux ancres. Ancres calées sur la grille (`grille()`). **Piste** : faire de `coupe()` / `grille()` un outil générique de `moteur.js`.
6. Zoom gardé sur la page suivante : étapes contiguës avec un autre point fixe.

### Reste imparfait (mineur)
Coupe franche à 118,6 s au lieu d'un fondu enchaîné de 0,75 s ; résultat de l'éditeur avec toutes les colonnes ; message « Colonne inconnue : pr » pendant la frappe ; question SQL ouverte sur son titre (pas de bandeau « Started from ») ; en-têtes du résultat SQL en minuscules ; « 165,5 » au lieu de « 165,50 » (comme Metabase) ; pas de face cam ni de bulle ; pas de curseur sur le passage SQL.

## 29. « How to work with CSVs in Metabase | Metabase tutorial » (022, 4 min 28) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/Travailler avec des CSV dans Metabase - FR (doublage Clémence).mp4`, 267,6 s (original 268,0 s, dont 0,37 s de piste de données en fin), 1080p, -16,3 LUFS, voix Clémence (`eleven_v4`, API REST), sans sous-titres (demande de l'utilisateur ; `sous_titres_fr.json` non produit). Metabase **0.65.6.1** (fr). Première vidéo sur **l'import de CSV** de bout en bout : activation des uploads dans l'admin, deux vrais imports par le navigateur, métadonnées, ajout à un modèle, autorisations.

### Temps par phase (horloge murale, 19/11/2026, départ 14:28:29 UTC = première commande)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes, vérification de `main` (pas de doublon), vidéo par Git LFS | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 1 min | 0:01 |
| `installer.sh`, Metabase 0.65.6.1 neuf, configuration FR, glossaire ; exploration des écrans 0.65 (modale d'import, admin « Uploads », autorisations, « Ajouter des données », « Cloud ») ; `preparer_donnees.py` (PostgreSQL frère `csvpg`, collection, groupe, CSV) | principal, en parallèle de l'analyse | ~18 min | — |
| Analyse : planches, transcription, 9 zooms ×2,107 mesurés par SIFT (`detecter_zooms.py` : 0), storyboard : 70 phrases, 102 actions à 4 i/s, contenu des CSV relevé | **Analyse** (Sonnet 5.5, `medium`) | 17 min 20 | 0:18 |
| Réparation du storyboard (`phrases` écrasée par le script de l'agent), scénario (8 scènes, 11 essais `--debug --explore`, TERMINÉ ×2), `contexte_ecran.py` | principal | 21 min | 0:39 |
| Traduction voyante : 47 répliques, 0 bloquant ; relecture (2 répliques retouchées) | **Traducteur voyant** (Opus 5.5, `high`) | 3 min 25, en parallèle des cartes | 0:43 |
| Cartes FR (`cartes.py` : titre, check-list animée, sections 2-6, fin), zooms et cartes dans `config.json`, prise 1 (TERMINÉ) | principal | 8 min | 0:47 |
| Voix : test sur la réplique 1, 46 autres, assemblage, transcription, LUFS | **Voix** (Haiku 5.5, `low`) | 4 min 08, en parallèle du rendu muet (8 min 50) | — |
| Réplique 06 régénérée (« format-ci » mal lu), comparaison côte à côte, cartes agrandies, curseur sous « Affichage de N lignes », prise 2, rendu avec la voix (8 min) | principal | 16 min | 1:12 (première version livrable) |
| Contrôle qualité : 30 clics mesurés (29 à ±0,5 s), 9 zooms, voix transcrite | **QA** (Opus 5.5, `high`) | 9 min 48 | 1:22 |
| Corrections QA (panoramique 181 s, bulles d'URL, survols, cadrage des zooms 2 et 5, choix d'autorisation dans le zoom, fondu du titre), 2 × `--debug`, prise 3, rendu final (8 min) | principal | ~19 min | 1:41 |
| README, RETEX, PIÈGES, commit, push sur main | principal | ~8 min | **≈ 1 h 50** |

Tokens des sous-agents : Analyse 314 k ; Traducteur 139 k ; Voix 97 k ; QA 220 k.
ElevenLabs : **1 378 crédits** (compteur 49 423 → 50 801, offre Creator) : 47 répliques en une prise + 1 régénération (réplique 06, texte changé).

### Ce qui a marché
- **Exploration des écrans 0.65 pendant l'analyse** (script Playwright de 20 lignes, captures + arbre d'accessibilité) : trois écarts de version décisifs vus avant d'écrire le scénario : Google Sheets absent (Cloud uniquement), base d'exemple en SQLite donc absente de la liste des uploads, autorisations à une seule colonne en édition open source.
- **Vrais imports CSV pendant la prise** : le clic sur l'icône d'import ouvre le sélecteur de fichiers ; `page.waitForEvent('filechooser')` l'intercepte (aucune fenêtre système), une fenêtre « Ouvrir » neutre est dessinée dans la page, puis `chooser.setFiles()` envoie le fichier au clic sur « Ouvrir ». Metabase affiche alors sa vraie progression, la table, le modèle, le toast, et la fenêtre « Sélectionner la destination de l'upload » pour le second fichier.
- **État de départ rejouable** : `--reset` désactive les uploads (`PUT /api/setting/uploads-settings` à `null`), supprime les modèles et les tables importés (`DROP TABLE` dans PostgreSQL puis `sync_schema`) et remet les autorisations par `PUT /api/permissions/graph` : chaque prise repart de « Cette collection est vide » et de la modale « Importer des CSV dans Metabase ».
- **Habillage refait en PIL** (`cartes.py`) : couleurs et tailles relevées sur l'original ; la petite télé triste est découpée de l'original sur son fond (alpha calculé), le fond de la carte de fin repris avec « Subscribe » effacé.
- **QA utile** : 1 majeur réel (cadre presque vide pendant 1,3 s à 181 s) et des mineurs concrets (bulles d'URL, flèche sur le texte, éléments coupés dans les zooms), tous corrigés en une prise.

### Problèmes nouveaux (voir PIÈGES « Ajouts v23 »)
1. **Prix importés en texte** : l'import CSV lit les nombres avec les séparateurs de l'instance (`custom-formatting`, virgule décimale) ; « 157.32 » ne passe pas. CSV écrit avec `"157,32"`.
2. **Fenêtre injectée sans style** : la CSP de Metabase refuse les attributs `style=""` d'un `innerHTML` ; construire les éléments et poser `el.style.cssText` (CSSOM).
3. **Bulles d'URL de Chrome** au survol des liens : `href` retiré pendant l'approche puis remis juste avant le clic (les liens de la barre latérale ne naviguent pas sans `href`, et perdent leur rôle « link » : marquer l'élément par un attribut stable).
4. **`assembler_voix.py`** prenait 119,9 s par défaut : la piste de 4 min 28 était tronquée après la réplique 19. Même correction faite en parallèle par la session de la 024 (défaut = `montage.duree` du projet, PIÈGES v21) : version de `main` gardée à la fusion.
5. **Storyboard livré avec `"phrases": 12`** : le script de l'agent Analyse réutilisait le nom `ph` ; reconstruit depuis son brouillon. Contrôler la structure (`len(phrases)`) à la réception.
6. Xvfb 2400×1488 trop bas pour un viewport de 920 px (920 × 1,5 + 130 = 1 510) : `Xvfb :99 -screen 0 2400x1600x24`.
7. `glossaire.py --ecran` ne reconnaît pas « Modifier les métadonnées » (l'arbre d'accessibilité donne « Modifier les métadonnées 33% », badge de complétude) : le traducteur a contourné (« l'option du même nom »). **Piste** : ignorer les pourcentages en fin de libellé dans `verifier`.

### Reste imparfait (QA, mineur)
Pas de face cam (carte titre FR, pas de bulle) ; carte de fin posée d'un bloc (l'original l'anime) ; page « Cloud » statique pendant le bonus Google Sheets (écart de version, la voix décrit la fonction Cloud) ; menu utilisateur avec l'e-mail technique du compte neuf (≈ 0,6 s à 96,5 s) et « Monitor » / « Embedding hub » en anglais ; zone blanche ≈ 0,4 s pendant le chargement de la liste après le 1ᵉʳ import (107,3 s) ; fondus de cartes 0,2-0,3 s en retard ; logos PostgreSQL / MySQL / Redshift / ClickHouse de l'original non incrustés (la voix les cite).

## 30. « Visualizing data with maps | Metabase tutorial » (025, 3 min 11) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/Visualiser des données sur une carte - FR (doublage Clémence).mp4`, 191,2 s (= original), 1920×1080 plein cadre, 30 i/s, -16,3 LUFS, voix Clémence (`eleven_v4`, API REST), sans sous-titres (demande de l'utilisateur). Metabase **0.65.6.1** (fr). Première vidéo sur les **cartes** : carte à épingles avec filtre par rectangle, carte des régions, histogramme de longitude puis carte en grille (chaleur).

### Temps par phase (horloge murale, 19/11/2026, départ 17:30:17 UTC = première commande)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes, vérification de `main` (pas de doublon), vidéo par Git LFS, dossier du projet | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 0 min 30 | 0:00 |
| Analyse : planches, transcription, `detecter_zooms` (0 zoom, confirmé), storyboard : 30 phrases, 114 actions à 4 i/s, valeurs des infobulles | **Analyse** (Sonnet 5.5, `medium`) | 13 min 34 (17:31:17 → 17:44:51) | 0:14 |
| En parallèle : `installer.sh`, Metabase 0.65.6.1 neuf (image tirée du miroir), configuration FR, glossaire ; tuiles OpenStreetMap refusées → hôte ajouté à l'environnement (approbation de l'utilisateur), option `proxy_navigateur` dans `moteur.js` ; exploration des écrans 0.65 (Carte, Options Carte, rectangle, Résumer, tranches) ; `preparer_donnees.py` ; instantané | principal | ~20 min (17:30 → 17:50) | 0:20 |
| Scénario : 8 scènes, `geo.js` (projection lat/lon depuis les tuiles), relevé des 50 États de la carte des régions, 6 essais `--debug`, TERMINÉ ×2 après `--reset` | principal | 9 min 38 (17:50:47 → 18:00:25) | 0:30 |
| Prise 1 (TERMINÉ, mais attente de 20 s et mauvais point survolé) | principal | 3 min 30 (18:00:55 →) | — |
| Traduction voyante : 29 répliques, 0 bloquant ; relecture | **Traducteur voyant** (Opus 5.5, `high`) | 2 min 11, en parallèle de la prise 1 | 0:34 |
| Voix : test sur la réplique 1, 28 autres, assemblage, transcription, LUFS | **Voix** (Haiku 5.5, `low`) | 2 min 42, en parallèle de la prise 2 | — |
| Correction de `geo.js` (niveau de zoom courant), prise 2 (retard max 4 s), contrôle des images de `raw.mkv`, réécoute `medium` des répliques 7, 15, 25 (correctes) | principal | 6 min | 0:40 |
| Rendu avec la voix (`rendu_parallele.py`, 4 segments) | principal | 5 min 14 | 0:45 (première version livrable) |
| Contrôle qualité : 22 clics mesurés (tous à ±0,25 s sauf la carte affichée 1 s tôt), infobulles des épingles / États / barres vérifiées, voix transcrite | **QA** (Opus 5.5, `high`) | 6 min 35 (18:15:32 → 18:22:07) | 0:52 |
| Corrections QA : défilement du panneau jusqu'au « + » de Latitude, repos hors de la carte à 83 s, anchor de la carte à 27,2 s ; réplique 20 réécrite (« Ajouter un regroupement ») et régénérée (1 génération), 2 × `--debug --explore` (TERMINÉ), vérificateur 0 bloquant, prise 3, rendu final (5 min 37), contrôle des images | principal | 17 min 20 (18:22 → 18:39:27) | 1:09 |
| README, RETEX, PIÈGES, commit, push sur main | principal | ~6 min | **≈ 1 h 15** |

ElevenLabs : **922 crédits** au compteur (50 801 → 51 723, offre payante) pour ≈ 2 090 caractères envoyés : 29 répliques en une prise, puis 1 régénération après QA (réplique 20, 79 caractères ; compteur inchangé juste après l'appel, mis à jour en différé).

Tokens des sous-agents : Analyse 252 k ; Traducteur 121 k ; Voix 90 k ; QA 230 k.

### Ce qui a marché
- **Viser une carte par latitude / longitude** (`geo.js`) : la projection Web Mercator se recale sur une tuile de fond affichée (`z/x/y` de son URL et sa position à l'écran). Le rectangle de filtre de l'original se retrace à ses coordonnées exactes (pastille « Latitude inside 40.33 −102.28 36.34 −93.34 » lue sur l'original), et les épingles survolées sont **les mêmes personnes** que dans l'original (ID 2419 Kayden Grady à Abilene, 273 Jesus Bins à Hiawatha…), comme les cases de la grille (30-40° N / 86-85° W = 53).
- **Carte des régions** : index du chemin SVG de chaque État relevé une fois en survolant les 50 chemins (6 s en `--debug`), point intérieur trouvé à l'exécution par `elementFromPoint` : survols Texas 194 → Virginia 49 aux instants de l'original.
- **Même intention, nouveau chemin** : la vue de départ 0.65 de la carte à épingles est centrée sur le Canada (ajustée à l'Alaska) ; les deux « + » de l'original auraient montré du vide. Un glissé vers le Kansas avant les zooms, que la voix d'origine annonçait déjà (« we can pan around »), rend le même cadrage.
- Aucun objet à préparer, aucune carte ni incrustation à refaire : l'original est une prise unique sans montage.

### Problèmes nouveaux (voir PIÈGES « Ajouts v71 »)
1. **Tuiles OpenStreetMap** : hôte refusé par le réseau de l'environnement (ajouté après approbation), Chromium sans proxy, puis sous-domaines `a/b/c.tile` refusés → option générique `proxy_navigateur` dans `moteur.js` (proxy + renvoi des sous-domaines vers `tile.openstreetmap.org`). `map-tile-server-url` n'accepte pas une URL externe que Metabase ne résout pas.
2. **Prise ≠ test** : pendant un zoom, Leaflet garde les tuiles de l'ancien niveau ; `geo.js` en lisait une, d'où un point survolé à ≈ 1° du bon (ID 1970 au lieu de 262). Corrigé : conteneur de z-index maximal.
3. Attente « 97 lignes » expirée en prise (98 : rectangle en px arrondis à dpr 1,5) → 20 s de retard et survols enchaînés sans pause. Motif générique.
4. Molette : −60 px = 1 niveau, −120 = 2 (test et prise).
5. **Libellé d'aria ≠ infobulle** : le « + » d'une ligne de « Regrouper par » s'appelle « Ajouter une dimension » dans l'arbre d'accessibilité mais affiche l'infobulle « Ajouter un regroupement ». Le traducteur a cité l'aria-label (accepté par le vérificateur) ; le QA l'a vu à l'image. Citer l'infobulle, vérifiée par une capture `--explore` **pendant le survol**.
6. **Ligne de « Regrouper par » qui déborde** du panneau au survol (libellé « Regroupement en classes automatique ») : le « + » est hors cadre ; `scrollIntoViewIfNeeded()` sur le bouton après le survol de la ligne.

### Reste imparfait
Pas de barre de navigateur ni d'utilisateur « Greg » ; parcours 0.65 (clic « Visualiser » en plus : tableau à 13,25 s au lieu de 12,5 s, une image « Chargement… » à 9,65 s) ; glissé de la carte ajouté, 2 crans de molette au lieu de 3 sur la carte de chaleur ; aide de Leaflet en anglais pendant le tracé du rectangle ; « Annuler le filtre » 0,5 s après l'original (54,6 s) ; quelques infobulles de passage différentes de l'original (épingle 1970 vers 62 s, South Dakota au lieu de West Virginia vers 99 s, cases voisines vers 141,7 et 154,6 s), la voix ne cite aucun de ces chiffres ; curseur flèche / main de clic sur les cartes au lieu de la main de glissé (`cursor.js` ne dessine pas `grab`) ; « + » de Latitude au bord droit du panneau ; tuiles grises en chargement < 1 s (26-27, 59, 135 s) comme dans l'original.

**Piste** (`cursor.js`) : dessiner la main de glissé quand le style calculé est `grab` / `grabbing` (cartes Leaflet).

## 31. « New in Metabase 51: Add time grouping to your dashboards » (034, 37 s) avec `/traduire-video`

Nouvelle vidéo courte traitée de bout en bout, sans validation humaine. Livrée : `videos_fr/Nouveautés de Metabase 51 - regroupement temporel dans les tableaux de bord - FR (doublage Clémence).mp4`, 37,5 s (= original), 1920×1080, fenêtre 1502×845 sur fond clair comme l'original, 30 i/s, -16,9 LUFS, voix Clémence (`eleven_v4`, API REST), **sans sous-titres** (demande de l'utilisateur ; `sous_titres_fr.json` produit pour le contrôle, non incrusté). Metabase **0.65.6.1** (fr), glossaire déjà extrait. Consigne de l'utilisateur respectée : le texte ne parle ni d'abonnement à une chaîne, ni de tutoriel en description, ni de pouce en l'air (l'original n'en parlait pas non plus).

### Temps par phase (horloge murale, 19/11/2026, départ 19:41:47 UTC = première commande)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes, vérification de `main` (pas de doublon), vidéo par Git LFS, dossier du projet, `installer.sh` lancé | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 0 min 50 | 0:01 |
| Analyse : planches, transcription, `detecter_zooms` (0 zoom, confirmé), storyboard : 7 phrases, 33 actions à 4 i/s, 8 cartes décrites, coupe à 22,9 s | **Analyse** (Sonnet 5.5, `medium`) | 3 min 22 (19:42:38 → 19:46:00) | 0:04 |
| En parallèle : Metabase 0.65.6.1 (image en cache), configuration FR, glossaire ; relevé des données de l'original (base d'exemple = original +3 ans, mesures identifiées par les valeurs) ; `preparer_donnees.py` (8 questions, 2 tableaux de bord) | principal | ~6 min (19:42 → 19:48:32) | 0:07 |
| Scénario : 11 scènes, 8 essais `--debug`, TERMINÉ ×2 (dont `--explore`) ; `contexte_ecran.py` | principal | 5 min 49 (19:48:32 → 19:54:21) | 0:13 |
| Traduction voyante : 7 répliques, 7 planches regardées, 0 bloquant ; relecture (1 réplique reformulée) | **Traducteur voyant** (Opus 5.5, `high`) | 1 min 27, en parallèle de la prise 1 | 0:14 |
| Prise 1, rendu d'essai avec la voix anglaise, comparaison aux mêmes instants : ligne « Modifié il y a… », bulle d'URL, chargements longs → corrections, prise 2 et rendu (67 s) | principal | 7 min (19:54:57 → 20:01:51) | 0:20 |
| Voix : test sur la réplique 1, 6 autres, assemblage, transcription, LUFS | **Voix** (Haiku 5.5, `low`) | 0 min 50, en parallèle des corrections | — |
| Contrôle qualité : 15 clics à 4 i/s (tous à ±0,25 s sauf la connexion automatique, +0,6 s), voix transcrite ; 0 bloquant, 3 à corriger, 5 mineurs | **QA** (Opus 5.5, `high`) | 3 min 35 (20:01:51 → 20:05:26) | 0:24 |
| Corrections QA : réplique 3 découpée dans son silence (**sans crédit**), viewport 1600×900 (marge basse de la fenêtre), ancre sur la confirmation de connexion, curseur au défilement et au repos final ; prise 3, rendu `composer.py` (2 min 44), calage à 37,5 s | principal | 6 min (20:05:26 → 20:11:31) | 0:30 |
| README, RETEX, PIÈGES, commit, push sur main | principal | ~5 min | **≈ 0 h 35** |

Tokens des sous-agents : Analyse 149 k ; Traducteur 101 k ; Voix 81 k ; QA 137 k.
ElevenLabs : 7 générations (une prise par réplique), 438 caractères envoyés. Compteur `/v1/user/subscription` : 51 758 avant et juste après les générations (mise à jour en différé), 54 196 quinze minutes plus tard : l'écart (+2 438) dépasse les caractères envoyés et inclut probablement d'autres usages du compte ; à vérifier sur le tableau de bord ElevenLabs.

### Ce qui a marché
- **Données retrouvées par les valeurs** : la base d'exemple 0.65 est exactement celle de l'original décalée de +3 ans (T3 = 132 631,24, sept. = 43 988,54). Les mesures de chaque carte ont été identifiées en comparant les séries : barres « Number of orders » = somme de Quantity (axe droit), tableau croisé = somme de Subtotal (1 531,78), et chiffres clés limités aux 6 derniers mois (la vue Année de l'original vaut T2 + T3 = 256 520,85, d'où « N/A vs previous year »).
- **Deux tableaux de bord de part et d'autre de la coupe** : A avec le filtre déjà réglé, B sans filtre ; un `goto` entre deux ancres à 22,86 et 22,9 s. Aucun appel d'API pendant la prise.
- **Écrans 0.65 très proches de la 0.51** : mêmes étapes (crayon, entonnoir, « Regroupement temporel », « Connecter à / Sélectionner… », notification « Connexion automatique », « Sauvegarder »), aucun chemin à réinventer.
- **Voix en avance corrigée sans crédit** : la réplique « Désormais, un filtre de temps fait basculer tout le tableau de bord : par mois, par trimestre, par année ou par semaine » coupée à sa pause (3,76 s, `silencedetect`), la 2ᵉ moitié posée à 15,7 s : « trimestre » tombe sur le clic Trimestre (16,4 s).

### Problèmes nouveaux (voir PIÈGES « Ajouts v25 »)
1. La ligne « Modifié il y a quelques secondes par … » réapparaît sous le titre à chaque chargement après un `--reset` (PUT) ; en prise, elle était encore visible après l'attente d'opacité. Masquée par CSSOM dans un `MutationObserver` (`masquerRevision`).
2. Hauteur de viewport prise sur la hauteur visible jusqu'au bas de l'image (1025) alors que la fenêtre de l'original s'arrête à 845 px (marge basse et coins arrondis) : le QA l'a vu. Prendre la hauteur de `fenetre_ref` (storyboard), pas celle du cadre.
3. Effet d'un clic arrivé 0,6 s après l'original en prise (« Connexion automatique » : requêtes de connexion des 5 cartes) : ancre posée sur l'apparition de la confirmation.
4. Chargements après un changement d'unité étirés (3 cartes en squelettes ~1,5 s) : ancre à la fin du chargement (`cartesPretes()` puis `anchor(t + 0,6)`), comme les ≈ 0,6 s de l'original.
5. `rendu_parallele.py` : 1 121 images au lieu de 1 126 (segments) ; `composer.py` seul : 1 123 (fin de `raw.mkv`) → dernière image prolongée (`tpad`) jusqu'à 37,5 s.

### Reste imparfait
Pas de face cam ; infobulle « Sélectionner… » (libellé tronqué) 26,6-27,3 s ; deux notifications brièvement superposées vers 29 s (« Connecter automatiquement… » qui se ferme, « Le filtre a été connecté… » sur 2 lignes) ; chargement en squelettes gris au lieu de roues ; semaine partielle différente ; colonnes du tableau croisé réordonnées en vue Semaine (rendu 0.65) ; défilement initial un peu plus bas que l'original.

## 32. « New in Metabase 56: Filters on dashboard cards and in headings » (032, 1 min 07) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/Nouveautés de Metabase 56 - filtres sur les cartes et les titres - FR (doublage Clémence).mp4`, 66,8 s (= original), 1080p, 30 i/s, -16,4 LUFS, voix Clémence (`eleven_v4`, API REST), **sans sous-titres** (demande de l'utilisateur ; `sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.1** (fr). Consigne particulière : aucune invitation à s'abonner, à regarder un tutoriel en description ni à mettre un pouce en l'air (la voix d'origine n'en contenait pas ; « Subscribe » et sa flèche ont été **effacés** de la carte de fin).

### Temps par phase (horloge murale, 19/11/2026, départ 19:41:14 UTC = première commande)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes, vérification de `main` (pas de doublon), vidéo par Git LFS, dossier du projet | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 0 min 40 | 0:01 |
| Analyse : planches, transcription, `detecter_zooms` (0 zoom : face cam + fond dégradé) → 2 zooms ×1,732 remesurés par SIFT (le 1ᵉʳ à 3 points fixes), storyboard : 6 phrases / 14 sous-segments, 33 actions à 4 i/s | **Analyse** (Sonnet 5.5, `medium`) | 6 min 44 (19:41:50 → 19:48:34) | 0:07 |
| En parallèle : `installer.sh`, Metabase 0.65.6.1 neuf (miroir), configuration FR, glossaire ; `preparer_donnees.py` (tableau de bord, 3 questions, 2 en-têtes, 2 **filtres de carte** par `inline_parameters`), 3 explorations `--debug --explore` (filtre replié en icône, viewport), carte de fin FR | principal | 8 min (19:41:36 → 19:49:15) | 0:08 |
| Scénario : une scène, 11 essais `--debug`, TERMINÉ ×2 après `--reset` + compte neuf ; `contexte_ecran.py` | principal (Opus 5.5) | 11 min 43 (19:49:15 → 20:00:58) | 0:20 |
| Traduction voyante : 13 répliques + 16 sous-titres, 0 bloquant ; relecture (1ʳᵉ réplique reformulée) | **Traducteur voyant** (Opus 5.5, `high`) | 2 min 20, en parallèle des prises 1 et 2 | 0:22 |
| Prise 1 (attente de 30 s sur un texte absent), prise 2 (retard max 2,1 s) | principal | 3 min (20:01:45 → 20:04:33) | — |
| Voix : test sur la réplique 1, 12 autres, assemblage, transcription, LUFS | **Voix** (Haiku 5.5, `low`) | 1 min 04 (20:04:50 → 20:05:54) | 0:25 |
| Rendu partiel 0-31 s (3 min 10), contrôle côte à côte ; réécoute `medium` des répliques 1, 3, 7, 13 ; ancre du rechargement de la carte, prise 3 ; rendu complet avec la voix (`rendu_parallele.py`, 2 min 37) | principal | 9 min (20:05:20 → 20:14:27) | **0:33 (première version livrable)** |
| Contrôle qualité : 18 clics et survols mesurés (tous à ±0,35 s sauf 2 à −0,55 s), 2 zooms, artefacts, voix transcrite, volume | **QA** (Opus 5.5, `high`) | 4 min 29 (20:14:40 → 20:19:09) | 0:38 |
| Corrections QA : surtitre de la carte de titre (blanc, 56 px), cartes plus hautes (`size_y` 8, proportions de l'original), 3ᵉ palier du zoom 1, trajets du curseur hors des graphiques, curseur écarté du widget Date et sorti du cadre en fin ; `--debug` TERMINÉ, prise 4, rendu final, contrôle | principal | 4 min 50 (20:19:39 → 20:24:29) | 0:43 |
| README, RETEX, PIÈGES, commit, push sur main | principal | ~4 min | **≈ 0 h 47** |

Modèle et effort réellement utilisés : principal Opus 5.5 (effort de la session, non réglé par l'agent) ; Analyse **Sonnet 5.5 `medium`** ; Traducteur voyant **Opus 5.5 `high`** ; Voix **Haiku 5.5 `low`** ; QA **Opus 5.5 `high`** (paramètres `model` et `effort` de l'outil Agent, `subagent_type: general-purpose`). Pas de sous-agent de scénario (vidéo courte, une scène).

Tokens des sous-agents : Analyse 191 k ; Traducteur 117 k ; Voix 81 k ; QA 175 k.
ElevenLabs : **1 073 crédits** (compteur 53 123 → 54 196, offre payante) pour 13 répliques en une prise, aucune régénération.

### Ce qui a marché
- **Filtres de carte créés par l'API** : un dashcard 0.65 porte `inline_parameters: [id]` ; le paramètre reste dans `dashboard.parameters` et se relie par `parameter_mappings` comme un filtre ordinaire. Un en-tête est un dashcard virtuel `display: "heading"`. Le filtre d'exclusion « Trimestres » se donne par sa valeur `exclude-quarters-2-3-4`.
- La fonction de la 56 existe telle quelle en 0.65 FR : entonnoir « Ajouter un filtre » au survol des cartes et des en-têtes, menu « Ajouter un filtre ou un paramètre », « Colonne à filtrer » / « Sélectionner… » sur chaque carte, « Déplacer le filtre », « Déconnecter des cartes ». Le scénario a suivi le storyboard sans adaptation de parcours.
- Viewport dérivé de la fenêtre de l'original **par l'échelle de l'interface** (barre du haut 56 px dans l'image ↔ 52 px CSS) : 1380×896 au lieu de 1600 ; les cartes ont alors la même largeur relative et les filtres de carte ne se replient plus.
- Carte de titre FR à la place de la face cam plein cadre (`montage.intro`, comme la 018), carte de fin de l'original effacée et réécrite (`carte_fin.py`).

### Problèmes nouveaux (voir PIÈGES « Ajouts v26 »)
1. **Filtre de carte replié en icône** (« entonnoir 1 ») quand la carte est trop étroite pour le titre + le libellé « Trimestres : Exclure 3 sélections » : viewport plus petit (échelle de l'original) et titre plus court (« Cumul des commandes »).
2. `getByText('Trimestres')`, `'Gizmo'`, `/2 sélections/` → `.first()` vise un élément **caché** (mesure de texte de Metabase) : toujours `.filter({ visible: true })`.
3. Les icônes de la barre d'outils d'une carte en édition sont des `img "filter icon"` (pas de bouton nommé) ; l'infobulle « Ajouter un filtre » n'est pas dans l'arbre d'accessibilité.
4. Valeurs de filtre de carte **mémorisées par utilisateur** : « Catégorie : 2 sélections » au départ de l'essai suivant → compte neuf à chaque essai (`essai.sh` dans `travail/`).
5. Après « Sauvegarder », le bouton « Discuter avec Metabot » apparaît sous le curseur (infobulle) : écarter le curseur dans la marge.
6. Menu de date : « 12 derniers mois » ; le widget affiche ensuite « 12 mois précédents ». « Aujourd''hui » corrigé à l'affichage (`corrigerTraduction`).
7. Whisper `small` hallucine « Merci d'avoir regardé » sur les 10 s de silence de la carte de fin (signal à −91 dB) : ne pas le prendre pour une réplique de trop.
8. Le surtitre de `montage.intro` a la couleur par défaut `#509EE3`, invisible sur un fond `#4F9CE2` : `style.couleur_surtitre`.

### Reste imparfait
Pas de face cam ; collection « Nos analyses » au lieu de la collection personnelle ; montants sans « $ » et séparateurs à l'anglaise (« 180,000 ») ; « Trimestres: » sans espace avant les deux-points (Metabase) ; « Orders.Created At » en anglais (noms de colonnes, comme l'original) ; filtre « Trimestres » sans l'icône de réinitialisation de l'original ; résultat du filtre « Catégorie » 0,55 s avant l'original (Metabase local plus rapide) ; graphiques vides 0,2 s après « Terminé » ; petites infobulles natives (« Catégorie », barre d'outils, « Sélectionner… ») ; curseur visible dans la vignette de la carte de titre ; « titres » (traduction officielle de *headings*) plutôt qu'« en-têtes ».
## 33. « New in Metabase 51: Add more context in your tooltips » (027, 3 min 14) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/Plus de contexte dans les infobulles - FR (doublage Clémence).mp4`, 194,0 s (original 194,03 s), 1920×1080 plein cadre, 30 i/s, -16,1 LUFS, voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), sans sous-titres (demande de l'utilisateur). Metabase **0.65.6.1** (fr). Démo d'une fonction de la 0.51 : choisir les colonnes affichées dans l'infobulle d'un graphique (barres par pays, puis entonnoir hebdomadaire en courbes). Consigne de l'utilisateur respectée : la voix ne parle ni d'abonnement, ni de tutoriel en description, ni de pouce en l'air (l'original n'en parlait pas ; vérifié par le QA sur la transcription).

### Temps par phase (horloge murale, 19/11/2026, départ ≈ 19:39 UTC = lecture des consignes)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes (CLAUDE, PROCÉDURE, PIÈGES, MODÈLES, ENVIRONNEMENT), vérification de `main` (pas de doublon), vidéo par Git LFS, dossier du projet, `installer.sh` lancé | principal (Opus 5.5, effort de la session, non réglé par l'agent) | ~2 min (→ 19:40:42) | 0:02 |
| Analyse : planches, transcription, `detecter_zooms` (0 zoom, confirmé ; `fenetre_ref` corrigé en plein écran), storyboard : 31 phrases, 40 actions à 4 i/s, contenus des infobulles | **Analyse** (Sonnet 5.5, `medium`) | 6 min 38 (19:41 → 19:47) | 0:08 |
| En parallèle : Metabase 0.65.6.1 neuf (miroir), configuration FR, glossaire ; lecture de l'original à pleine résolution ; vérification des chiffres d'Invoices par API (identiques) ; entonnoir recréé dans un Postgres frère (`preparer_donnees.py`) ; exploration des écrans 0.65 (titre, tooltip_columns, réglages, couleurs, formats) | principal | ~12 min (19:41 → 19:52) | 0:13 |
| Scénario : 2 scènes, 5 essais `--debug`, TERMINÉ ×2 (dont un après `--reset` avec compte neuf, captures `--explore` pour le traducteur), instantané | principal | 8 min (19:52:37 → 20:00:40) | 0:21 |
| Traduction voyante : 29 répliques pour 31 phrases, 0 bloquant ; relecture (2 répliques reformulées) | **Traducteur voyant** (Opus 5.5, `high`) | 1 min 20 (20:00:41 → 20:02:01) | 0:23 |
| Prise 1 (TERMINÉ, retard max 0,74 s) ; contrôle des images de `raw.mkv` : survol d'un en-tête du tableau (fiche ouverte) | principal | 3 min 30 (20:00:50 → 20:04:22) | — |
| Voix : test sur la réplique 1, 28 autres en une passe, assemblage (décalage max +0,10 s), transcription, LUFS | **Voix** (Haiku 5.5, `low`) | 2 min 30 (20:02:50 → 20:05:20), en parallèle de la prise 1 | — |
| Réécoute `medium` des répliques signalées (3, 5, 7, 22, 25 : correctes) ; correction de l'index des cellules, prise 2 (retard max 1,0 s), contrôle des images | principal | 5 min (20:04:22 → 20:09:08) | 0:30 |
| Rendu avec la voix (`rendu_parallele.py`) | principal | 5 min 24 (20:09:19 → 20:14:43) | 0:35 (première version livrable) |
| Contrôle qualité : 30 actions mesurées à 4 i/s (toutes à ±0,4 s sauf 2), infobulles vérifiées, voix transcrite `medium` | **QA** (Opus 5.5, `high`) | 7 min 56 (20:15:20 → 20:23:16) | 0:44 |
| Corrections QA : `ecart_ancres_min` 0,02 (coupe de 89 s), coupe à 89,07 s, arrivée sur US à 38,8 s, trajet vers la roue par le haut ; `--debug` de la scène, prise 3 (retard max 0,83 s), rendu final (5 min 20), contrôle de la coupe et des survols à 4-6 i/s | principal | 11 min (20:23:30 → 20:34) | 0:55 |
| README du projet, ligne `videos_fr/README.md`, RETEX, PIÈGES, commit, push sur la branche puis sur `main` | principal | ~6 min | **≈ 1 h** |

ElevenLabs : **1 172 crédits** au compteur (51 951 → 53 123 / 131 000, offre Creator) : 29 répliques en une prise, aucune régénération (les corrections QA ne touchaient que l'image).

Tokens des sous-agents : Analyse 198 k ; Traducteur 110 k ; Voix 90 k ; QA 201 k.

### Ce qui a marché
- **Données identiques sans rien inventer** pour la question 1 : la table Invoices de la base d'exemple 0.65 redonne au centime près les chiffres de l'original (US 769 903,90 $, 1 620 commandes, moyenne 475,25, min 10,8, max 5 254 ; 20 pays dans le même ordre).
- **Jeu de données externe recréé à partir de l'image** : l'entonnoir e-commerce public de l'original (90 400 visiteurs, janvier-avril 2015) n'est pas disponible ; les étiquettes de l'original (visiteurs, ordinateur / mobile une semaine sur deux, % recherche / paiement / confirmation de chaque semaine) suffisent pour le regénérer utilisateur par utilisateur (entonnoir emboîté), avec deux semaines ajustées pour retrouver les variations des infobulles (+94 %, -54 %, +18 %, -2,5 %). Courbes, chute du 1er mars et infobulles finales (3 821 / 2 505 / 1 316) identiques à l'original.
- Réglages de visualisation posés dans l'URL de la question ad hoc (couleurs des séries de l'original, un seul axe Y comme l'original, 1 décimale, `graph.tooltip_columns`) : aucun objet enregistré, `--reset` trivial.
- Scénario court (2 scènes) et prises peu en retard (≤ 1 s) : aucune page lourde, Metabase local.

### Problèmes nouveaux (voir PIÈGES « Ajouts v27 »)
1. **Titre automatique mal traduit** (« métriques 5 par… ») : corrigé dans la page par `corrigerTraduction` (table `msgid → msgstr`).
2. **Liste d'infobulle vide par défaut en 0.65** (l'original 0.51 part avec toutes les métriques) : préremplie dans la question ; elle n'apparaît dans une courbe qu'une fois des séries retirées de l'axe Y.
3. **Clés `column_settings` avec espace** (`json.dumps` par défaut) : ignorées par Metabase.
4. **`cell-data` compte les en-têtes** : le premier survol « ligne 0 » ouvrait la fiche d'un en-tête (vu sur les images de la prise 1, nouvelle prise).
5. **`grille()` + `ecart_ancres_min: 0.03`** (valeur reprise du projet 025) : la 2ᵉ ancre de la coupe ignorée, 1,7 s de page blanche et de « Chargement… » (vu par le QA, corrigé par la configuration seule).
6. Trajets du curseur au travers des barres : infobulles parasites ou trop tôt (QA) ; sortir par le haut du graphique.

### Reste imparfait
Pas de face cam ni de barre du navigateur (voulu) ; voix anonyme (pas de « Thomas ») ; « Colonnes d'infobulle supplémentaires » au lieu de « Additional tooltip metrics » ; question 1 avec la liste préremplie (0.65) ; coupe à 89,07 s directement vers l'éditeur (l'original montre d'abord 2 s de la question 2) ; variations semaine / semaine des infobulles à quelques dixièmes de l'original ; dates au format 0.65 (« avril 26 – mai 2, 2015 ») et nombres au format anglais comme l'original ; noms de colonnes de la base d'exemple en anglais (« Account → Country », « Moyenne de Payment ») ; silences de 6,5 s (18-25 s) et 4 s (55-59 s) sur une image fixe, le texte adapté étant plus court ; infobulle finale gardée jusqu'à 194 s (l'original la perd à 193 s).

**Piste** : `grille()` pourrait vivre dans `moteur.js` (M.grille) et imposer elle-même un écart ≥ `ecart_ancres_min`, ou `composer.py` pourrait accepter une paire d'ancres marquée « coupe » quel que soit l'écart.
## 34. « Highlight one bar in a bar chart | Metabase tutorial » (026, 3 min 39) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/Faire ressortir une seule barre - FR (doublage Clémence).mp4`, 219,0 s (= original), 1920×1080, fenêtre sur fond clair `#EAF3F9`, 30 i/s, -16,3 LUFS, voix Clémence (`eleven_v4`, API REST, même voix que `metabase-en-2-min`), sans sous-titres (demande de l'utilisateur). Metabase **0.65.6.1** (fr). Démo : deux métriques `CountIf` (« Gizmos », « Hors Gizmos »), retrait de la série « Nombre », « Empiler », couleur de chaque série. Consigne de l'utilisateur respectée : aucune mention d'abonnement, de pouce ni de tutoriel en description (l'original n'en avait pas ; vérifié par le QA).

### Temps par phase (horloge murale, 19/11/2026, départ 19:39:53 UTC = première commande)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes, vérification de `main` (pas de doublon), vidéo par Git LFS, dossier du projet | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 0 min 56 | 0:01 |
| Analyse : planches, transcription, 9 zooms remesurés par SIFT (2 faux zooms du détecteur corrigés), storyboard : 28 phrases, 46 actions, données et couleurs | **Analyse** (Sonnet 5.5, `medium`) | 6 min 35 (19:40:49 → 19:47:26) | 0:08 |
| En parallèle : `installer.sh` (≈ 4 min, image tirée du miroir), Metabase 0.65.6.1 neuf, configuration FR, glossaire, `preparer_donnees.py` (question « Gizmos ») | principal | ~8 min (19:40 → 19:48) | — |
| Mesure de la fenêtre de l'original, `config.json` (viewport 1332×776, zooms à point fixe), scénario : 6 scènes, 5 essais `--debug --explore` (séries du panneau : `button` et non `listitem`), palette relevée, TERMINÉ ×2 après `--reset` ; carte de titre FR (`cartes.py`) pendant le 2ᵉ passage | principal | 12 min 15 (19:47:26 → 19:59:41) | 0:20 |
| Prise 1 (TERMINÉ, retard max 0,75 s) | principal | 3 min 40 | — |
| Traduction voyante : 27 répliques, 0 bloquant ; relecture | **Traducteur voyant** (Opus 5.5, `high`) | 1 min 33, en parallèle de la prise 1 | 0:24 |
| Voix : test sur la réplique 1, 26 autres, assemblage, transcription, LUFS | **Voix** (Haiku 5.5, `low`) | 2 min 44, en parallèle du rendu muet (6 min 33) | 0:31 |
| Comparaison côte à côte des zooms (16 instants), point fixe du zoom de l'éditeur recalculé, apostrophes de la traduction corrigées, prise 2, rendu avec la voix (6 min 15) | principal | 13 min 04 (20:11:11 → 20:24:15) | 0:44 (première version livrable) |
| Contrôle qualité : 28 clics mesurés image par image, zooms, artefacts, voix transcrite (`medium`), LUFS | **QA** (Opus 5.5, `high`) | 8 min 01 (20:24:20 → 20:32:21) | 0:53 |
| Corrections QA : `cellule()` (mauvaise ligne), minutage de la saisie de la formule 1 et de 20 clics, 4 sorties de zoom ; répliques 15 et 16 découpées dans leur silence (aucun crédit), 5 répliques régénérées (« Guizmo », « Nouveau, puis Question », nouvelle réplique 16) et vérifiées par Whisper `medium`, `small`, `large-v3` ; `--debug` ; prise 3 ; rendu final | principal | 13 min 40 (20:33:06 → 20:46:46 ; prise 3 et rendu 6 min 07 compris) | 1:07 |
| README, RETEX, PIÈGES, commit, push sur main | principal | ~5 min (contrôle côte à côte de 10 instants corrigés compris) | **≈ 1 h 12** |

Tokens des sous-agents : Analyse 163 k ; Traducteur 111 k ; Voix 88 k ; QA 231 k.
ElevenLabs : **1 279 crédits** au compteur (52 917 → 54 196, offre payante) pour 27 répliques en une prise, puis 5 régénérations après QA (440 caractères envoyés ; compteur 57 494 → 57 688 juste après, mise à jour en différé, et d'autres consommations entre-temps sur le compte : 54 196 → 57 494 sans appel de ce projet).

### Ce qui a marché
- **Scénario quasi direct** : les sélecteurs 0.65 déjà notés (bascules « Basculer vers les données / la visualisation », engrenage du bas, `radio` « Empiler », pastilles nommées par leur couleur, `taper` / `valider` de l'éditeur d'expression) ont servi tels quels ; 5 essais `--debug` seulement.
- **Couleurs à la même place** : la palette 0.65 garde l'ordre de l'original (3 lignes de 9) ; la pastille cliquée par l'original (ligne 2, 7ᵉ ; ligne 3, 6ᵉ) donne `#C7EAEA` et `#ED8535`, utilisées aussi pour la question « Gizmos » préparée.
- **Sélecteur de données 0.65** (mini-menu « Sample Database » → table) : l'onglet « Tables » de l'original devient le clic sur « Sample Database », aux mêmes instants ; plus besoin d'éléments récents.
- **Découper plutôt que régénérer** : les deux répliques qui annonçaient l'action trop tôt (« …je la nomme Gizmos, puis Terminé », « …différente de Gizmo ») ont été coupées dans leur silence (horodatage Whisper des mots) : aucun crédit pour le découpage.
- **QA décisif** : deux défauts majeurs invisibles en `--debug` sans regarder la vidéo (mauvaise ligne survolée pendant que la voix dit « zéro partout sauf… », formule tapée 5 s trop tôt).

### Problèmes nouveaux (voir PIÈGES « Ajouts v28 »)
1. `fenetre_ref` du storyboard faux : fenêtre remesurée à la main (132-1787 × 57-1021 px) avant de convertir les points fixes des zooms.
2. Séries de l'« Axe Y » en `button` (et chevron ajouté après un retrait) ; `listitem` ne trouve rien.
3. `cellule()` prenait les cellules des colonnes voisines (tableau étroit) : y dédoublonnés.
4. Instants de saisie « approx » de l'Analyse faux de 4 à 6 s ; et clics de menu 0,5 à 1,5 s tôt : le QA les a remesurés image par image. **Piste** : demander à l'Analyse le début et la fin de chaque saisie à 4 i/s, comme pour les clics.
5. Fenêtre « Expression personnalisée » 0.65 ouverte sous le « + » : point fixe du zoom recalculé (`P = (f·c − S)/(f − 1)`).
6. « Guizmos » lu « guizmousse » : `texte_oral` « Guizmo » (pluriel muet).

### Reste imparfait
Pas de face cam (carte titre FR, pas de bulle) ; message rouge transitoire « Segment ou colonne… : Cat » ≈ 1 s pendant l'autocomplétion de la formule 1 (103,5 s, l'original affiche sa liste sans erreur) ; interface 0.65 plus petite à l'écran que celle de l'original (même rapport de fenêtre, mais textes et boutons ≈ 15 % plus petits) ; titres automatiques « Nombre par Category » et « métriques 3 par Category » (Metabase 0.65 FR) au lieu de « Count by Category » / « 3 metrics by Category » ; « Category » prononcé « catégorie » par la voix ; écran de fin = logo à points sur fond uni (l'original l'anime).
## 35. « New in Metabase 55: New ways to visualize » (028, 2 min 07) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/Nouveautés de Metabase 55 - de nouvelles façons de visualiser - FR (doublage Clémence).mp4`, 126,63 s (original 126,63 s de flux), 1080p, -16,2 LUFS, voix Clémence (`eleven_v4`, API REST), sans sous-titres (`sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.1** (fr), glossaire `i18n/metabase-v0.65.6.1/` déjà présent. Sujet : le **Visualizer** des cartes de tableau de bord (Metabase 55), en trois démos séparées par des passages face cam plein cadre.

**Consigne de l'utilisateur :** voix Clémence, doublage sans sous-titres, et **aucune mention** de s'abonner à une chaîne, de regarder le tutoriel en description ni de mettre un pouce. La narration d'origine n'en contenait pas ; la carte de fin « Subscribe » de l'original a été refaite sans ce mot ni sa flèche (`carte_fin.py`), et la consigne a été transmise au traducteur et au QA.

### Temps par phase (horloge murale, 19/11/2026, départ 19:40:50 UTC = première commande chronométrée)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes, vérification de `main` (pas de doublon), vidéo par Git LFS, dossier du projet, `installer.sh` lancé | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 1 min | 0:01 |
| Analyse : planches, transcription, zooms (`detecter_zooms.py` : 0, remesurés par SIFT : 3), storyboard : 25 phrases, 52 actions à 4 i/s, 4 passages face cam | **Analyse** (Sonnet 5.5, `medium`) | 18 min 01 (19:41:50 → 19:59:51) | 0:19 |
| En parallèle : Metabase 0.65.6.1 neuf, configuration FR ; exploration du Visualizer FR (`--explore`, 6 essais : ouverture, ajout de données, entonnoir, paramètres, duplication, retrait de colonnes) ; `preparer_donnees.py` (3 tableaux de bord, 7 questions, 39 questions d'exemple renommées) ; carte de fin sans « Subscribe » | principal | ~21 min | — |
| Scénario : 3 scènes, 4 essais `--debug`, TERMINÉ ×2 après `--reset`, `contexte_ecran.py` | principal | 9 min 48 (20:03:49 → 20:13:37) | 0:33 |
| Traduction voyante : 25 répliques + 37 sous-titres + textes des cartes, 0 bloquant ; relecture (3 répliques retouchées, 0 bloquant à nouveau) | **Traducteur voyant** (Opus 5.5, `high`) | 3 min 44, en parallèle de l'instantané et de la prise 1 | 0:38 |
| Prise 1 (échec : clic dans le champ du nom au lieu de la pastille de couleur) | principal | 3 min | — |
| Voix : test sur la réplique 1, 24 autres, assemblage, transcription, LUFS | **Voix** (Haiku 5.5, `low`) | 1 min 52, en parallèle de la prise 2 | — |
| Prise 2 (même échec), correction de la pastille, prise 3 (TERMINÉ), rendu 1 (4 min 01) | principal | 9 min | **0:48 (première version livrable)** |
| Contrôle des images du rendu : titre d'intro sous l'aperçu, ligne hors du zoom 3, infobulle de 14 s → corrections, prise 4, rendu 2 | principal | 9 min | 0:57 |
| Contrôle qualité : comparaison, ~30 actions mesurées à 10 i/s, zooms, voix transcrite (`small` puis `medium` sur 73-80 s) | **QA** (Opus 5.5, `high`) | 8 min 23 (20:38:02 → 20:46:25) | 1:06 |
| Corrections QA (4 ancres, infobulle du crayon, glissé plus tôt), 2 × `--debug` (TERMINÉ), prise 5, rendu final (4 min 07), contrôle des images | principal | 9 min 10 (→ 20:55:35) | 1:15 |
| README, RETEX, PIÈGES, commit, push sur main | principal | ~5 min | **≈ 1 h 20** |

ElevenLabs : **1 902 crédits** au compteur (55 592 → 57 494, offre Creator) pour 1 535 caractères envoyés selon le script : 25 répliques en une prise, aucune régénération (écart de compteur non expliqué, déjà vu en v22).

Tokens des sous-agents : Analyse 318 k ; Traducteur 150 k ; Voix 85 k ; QA 208 k.

### Ce qui a marché
- **Le Visualizer de la 0.65 est celui de la 55** : « Gérer les données », « Ajouter plus de données », barre de 7 types (aria-label des images : « Courbe », « Aire », « Barres », « Combiné », « Nuage de points », « Camembert », « Entonnoir »), « Paramètres », palette 3 × 9 (`color-selector-popover`). L'exploration pendant l'analyse a permis d'écrire le scénario d'un trait.
- **Face cam plein cadre → cartes de titre** : `montage.intro` (aperçu en direct du tableau de bord) puis trois cartes de section PNG générées dans le même style (`cartes/cartes.py`), en coupe franche comme l'original. **Les changements de tableau de bord se font derrière les cartes** : aucune navigation filmée, et le retard de chargement (jusqu'à 10 s en prise) est absorbé.
- Barre d'outils des cartes ciblée par ses icônes (`lineandbar icon` = « Visualiser autrement », `copy icon` = « Dupliquer », `close icon` = suppression) : la 0.65 n'y met pas d'aria-label sur le bouton de suppression.
- Copie de carte placée automatiquement par Metabase à droite puis en dessous, comme dans l'original ; ordre des puces de l'entonnoir changé par glisser (dnd-kit, appui + ~40 pas).

### Problèmes nouveaux (voir PIÈGES « Ajouts v25 »)
1. **Mesure pendant une animation de panneau** : la pastille de couleur d'une série, cherchée par script à côté du champ du nom pendant le glissement du panneau « Paramètres », était le champ lui-même en prise (pas en `--debug`, plus lent entre deux captures). `M.box()` sur le bouton `#RRGGBB` (rang = ordre des séries) attend la stabilité.
2. **Effet d'un clic étiré au montage** : quand l'ancre suivante est loin (83,47 → 85,0) et que la prise ne passe que 0,3 s entre les deux, la latence de Metabase (carte supprimée, toast) est étirée ×5 : +1,25 s au QA. Ancre posée **après** l'effet (`waitForFunction` sur le nombre de cartes), puis `sleep(1500)` réel pour filmer le toast.
3. Même mécanisme, plus faible, après un choix de type (spinner blanc étiré) et une couleur (palette encore ouverte) : ancre après le rendu.
4. Liste « Ajouter des données » **alphabétique** en 0.65 (récente dans l'original) : la ligne visée sort du zoom ; défilement à la molette pendant le zoom, puis survol.
5. Infobulle durable quand le curseur reste sur une icône pendant un repos de 14 s : se poser à côté et rejoindre l'icône au dernier moment.

### Reste imparfait
Pas de face cam (cartes de titre) ni de bulle ; agrandissement de l'entonnoir ≈ 0,4 s après l'original ; « Nombre d'utilisateurs » turquoise par défaut dans le Visualizer (mauve dans l'original), si bien que le choix de la turquoise claire change peu l'écran ; squelette de carte 1-2 images après « Dupliquer » (27,3 et 33,8 s) ; brève infobulle d'une ligne pendant le défilement de la liste (72 s) ; flou de mouvement à l'entrée du zoom 2 ; « Camembert » dit ≈ 0,7 s avant l'anneau ; « METRIC » non traduit et nombres au point (« 37,169 ») comme Metabase les affiche ; données 2025-2029.
## 36. « New in v65: Events on dashboards » (037, 56 s) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/Les événements sur un tableau de bord - FR (doublage Clémence).mp4`, 56,17 s (= original), **1668×1080** (format de l'original), 30 i/s, -16,7 LUFS, voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (demande de l'utilisateur ; `sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.1** (fr). Démo : menu « … » du tableau de bord → « Événements », case de la timeline, marqueurs d'événements sous l'axe de deux graphiques avec leur infobulle. Consignes de l'utilisateur respectées : aucune invitation à s'abonner, à regarder un tutoriel en description ni à mettre un pouce (« Subscribe » effacé de la carte de fin) ; **aucune mention de version ni de « nouveauté »** (« a new feature that we have in 65 » et « now we have introduced events in dashboards, before… in charts » reformulés : « Voyons les événements sur un tableau de bord », « Les événements des graphiques s'affichent aussi sur les tableaux de bord ») ; narratrice anonyme (pas de « I'm Pierina, product advocate »).

### Temps par phase (horloge murale, 19/11/2026, départ 20:44:37 UTC = première commande)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes, vérification de `main` (pas de doublon), vidéo par Git LFS, dossier du projet, `installer.sh` lancé, aperçu de l'original à 4 s | principal (Opus 5.5, effort de la session, non réglé par l'agent) | ~2 min (→ 20:46:30) | 0:02 |
| Analyse : planches, transcription, `detecter_zooms` (faux zoom = carte de fin → 0 zoom), storyboard : 11 phrases, 16 actions à 4 i/s, coupe de montage à 31,4 s, fenêtre 1574×854, fond `#3b9ce8` | **Analyse** (Sonnet 5.5, `medium`) | 5 min 10 (→ 20:51:11) | 0:07 |
| En parallèle : Metabase 0.65.6.1 neuf (miroir), configuration FR, glossaire ; `preparer_donnees.py` (exemple traduit + timeline et 2 événements par l'API) ; 4 explorations `--debug --explore` pour trouver l'entrée « Événements » (menu « … ») ; instantané ; carte de fin FR (3 essais d'effacement) | principal | ~8 min (20:46:30 → 20:54) | 0:09 |
| Scénario : une scène, **TERMINÉ au 1ᵉʳ essai**, 2ᵉ essai après `--reset` + compte neuf avec captures `--explore` ; `contexte_ecran.py` | principal (Opus 5.5) | ~3 min (→ 20:55:04) | 0:10 |
| Traduction voyante : 12 répliques + 15 sous-titres, 0 bloquant ; relecture (2 répliques courtes fusionnées → 11) | **Traducteur voyant** (Opus 5.5, `high`) | 2 min 02 (20:55:04 → 20:57:06) + relecture 1 min | 0:14 |
| En parallèle : prise 1 (coupe de 31,4 animée par le `scroll-behavior: smooth` de Metabase), correction, prise 2 ; rendu partiel de la coupe et de la fin | principal | ~5 min (20:55 → 21:00) | — |
| Voix : test sur la réplique 1, 10 autres, assemblage (décalage max 0,10 s), transcription | **Voix** (Haiku 5.5, `low`) | 1 min 19 (20:58:10 → 20:59:30) | 0:15 |
| Rendu complet (`rendu_parallele.py`, 69 s) | principal | 1 min 10 (→ 21:01:10) | **0:17 (première version livrable)** |
| Contrôle qualité : tempo de 12 actions à ±0,25 s, artefacts, voix transcrite (`medium`), volume, durée | **QA** (Opus 5.5, `high`) | 4 min 40 (21:01:20 → 21:06) | 0:21 |
| Corrections QA : réplique « métriques » écoutée seule (Whisper `medium` : « metrics ») → « indicateurs », 1 régénération ; trajet du curseur sous l'axe (infobulle parasite de la barre Q3 2025) ; coupe avancée à 31,32 ; prise 3, rendu partiel, rendu final | principal | 4 min 20 (21:06 → 21:10:22) | 0:26 |
| README, RETEX, PIÈGES, fusion de `main`, commit, push sur `main` | principal | ~5 min | **≈ 0 h 31** |

Modèle et effort réellement utilisés : principal Opus 5.5 (effort de la session, non réglé par l'agent) ; Analyse **Sonnet 5.5 `medium`** ; Traducteur voyant **Opus 5.5 `high`** ; Voix **Haiku 5.5 `low`** ; QA **Opus 5.5 `high`** (paramètres `model` et `effort` de l'outil Agent, `subagent_type: general-purpose`). Pas de sous-agent de scénario (vidéo courte, une scène).

Tokens des sous-agents : Analyse 158 k ; Traducteur 108 k ; Voix 84 k ; QA 133 k.
ElevenLabs : 11 répliques (535 caractères) + 1 régénération (42 caractères) ; compteur 57 736 → 58 192 (+456, mis à jour en différé, offre Creator).

### Ce qui a marché
- La fonction existe telle quelle en 0.65.6.1 FR (menu « … » → « Événements », panneau « Créer un événement », cases par timeline et par événement, marqueurs sous l'axe avec infobulle) : aucune adaptation de parcours. Le tableau de bord d'exemple de l'original (« E-commerce Insights », mêmes onglets, filtres et chiffres : 67,863, 4,354…) est celui que la 0.65.6.1 installe : il suffit de le traduire.
- Timeline et événements créés par l'API (dates et icônes de l'original, `cake` pour le gâteau) ; `--reset` les recrée, cases décochées.
- Coupe de montage de l'original (page déjà défilée) rejouée par un **saut de défilement entre deux ancres** ; défilements animés par script (`requestAnimationFrame`), plus réguliers que la molette.
- Scénario juste du premier coup grâce à la lecture de l'arbre d'accessibilité (`--explore`) avant d'écrire les sélecteurs.

### Problèmes nouveaux (voir PIÈGES « Ajouts v30 »)
1. Entrée « Événements » cachée dans le menu « … » (pas d'icône dédiée).
2. `scroll-behavior: smooth` du conteneur : le saut de la coupe s'animait sur 0,5 s.
3. Recentrage du tableau de bord à l'ouverture du panneau : mesurer après ~600 ms.
4. Trajet du curseur à travers les barres → infobulle parasite (relevée par le QA).
5. « métriques » lu « metrics » par la synthèse : « indicateurs ».

### Reste imparfait
Pas de face cam ; fondu vers la carte de fin au lieu d'une coupe au noir ; une image du panneau ouvert avant la coupe de 31,4 s ; infobulle « Déplacer, mettre à la corbeille, et plus… » ≈ 1,2 s plus tôt que dans l'original ; curseur de départ à droite du graphique ; dates au format Metabase (« février 18, 2026 ») ; « Metabot Demo a ajouté ceci le novembre 19, 2026 » (compte administrateur) ; pas de « Vérifier ce tableau de bord » (édition libre) ; cartes non réorganisées à l'ouverture du panneau (largeur fixe) ; nombres au format anglais (« 67,863 »).

## 37. Vidéo « montage animé » : « How do charts mislead? Data visualization pitfalls and Simpson's Paradox » (031, 8 min 28) avec `/traduire-video`

Livrée : `videos_fr/Comment les graphiques nous trompent - FR (doublage Clémence).mp4`, 508,0 s (= original), 1920×1080 plein cadre, 30 i/s, voix Clémence (`eleven_v4`, API REST), **sans sous-titres** (demande de l'utilisateur ; `sous_titres_fr.json` prêt). Metabase **0.65.6.1** (fr). Consigne de l'utilisateur respectée : aucune mention d'abonnement, de tutoriel en description ni de pouce levé (la voix d'origine n'en contenait pas ; la carte de fin « Subscribe » n'est pas reprise).

**Nature de l'original : un montage animé, sans aucune interface.** Graphiques au style Metabase qui se construisent et **changent d'échelle** (double axe, axe tronqué, barres empilées), titres de section, diapositive à 3 cartes avec carte en évidence, panneaux « Confounder / Mediator » construits pas à pas, vignette face cam, carte de fin. Même principe que la vidéo 006, poussé plus loin :
- **13 graphiques recréés** en 20 questions SQL à données littérales (chiffres mesurés au pixel par l'Analyse, euros, libellés FR), **32 pages publiques** : chaque état de l'animation est une page, affichée par une coupe au milieu du fondu de l'original (34 coupes).
- **Changements d'échelle = réglages réels de Metabase** : « Détacher de zéro » (courbes qui se superposent, croisement entre T2 et T3), axes à zéro, plage commune 0-15 (le croisement disparaît), plage 3-4 % puis 0-4 % (axe tronqué : la barre Entreprise devient « 9 fois » plus haute, la voix suit l'écran au lieu du « 4 fois » de l'original).
- **Annotations = survols** : pastille qui parcourt les points → infobulles successives ; cercle sur le croisement → curseur calculé à l'intersection des deux segments ; cadres verts/roses → barre mise en évidence ; grisage d'« Organic »/« Referral » → **survol de la légende « Payant »** (Metabase grise lui-même les autres séries, équivalent exact).
- **Titres de section** : carte de texte d'en-tête vide puis remplie (même mise en page, coupe invisible). **Diapositive à 3 cartes** : tableau de bord de cartes de texte ; carte active avec fond, cartes inactives sans fond et en citation (texte gris de Metabase).

### Temps par phase (horloge murale, 19/11/2026, départ 19:40:52 UTC)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes, vérification de `main` (pas de doublon), vidéo par Git LFS, aperçu de l'original, dossier du projet, `installer.sh` | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 1 min 30 | 0:01 |
| Analyse : planches, transcription, `detecter_zooms` (faux zoom rejeté), storyboard : 26 scènes, 13 graphiques mesurés au pixel, 19 annotations et tous les textes à l'écran relevés à 4 i/s | **Analyse** (Sonnet 5.5, `medium`) | 12 min 05 (19:42:23 → 19:54:28) | 0:14 |
| En parallèle : Metabase 0.65.6.1 en français, glossaire, prototypes (double axe, « Détacher de zéro » vs plage commune, axe Y tronqué, ligne d'objectif, cartes de texte) | principal | ~10 min | — |
| `preparer_donnees.py` (20 questions, 32 pages), 2 itérations de mise en page contrôlées par captures ; `scenes.js` (10 scènes, 34 coupes, ~70 survols calculés), 5 essais `--debug`, `TERMINÉ` ×3 dont `--explore` | principal | 15 min (→ 20:09:44) | 0:29 |
| Traduction voyante : 105 répliques (112 phrases, 7 fusions), 5 818 caractères, 0 bloquant ; relecture (3 retouches : « la A gagne » à l'oral, deux formulations) | **Traducteur voyant** (Opus 5.5, `high`) | 7 min (20:10:24 → 20:17:23) | 0:37 |
| Prise 1 (TERMINÉ, retard max 1,5 s), en parallèle de la traduction | principal | 8 min 40 | 0:38 |
| Voix : test réplique 1, 104 autres (une prise chacune), transcription clip par clip, assemblage, LUFS | **Voix** (Haiku 5.5, `low`) | 18 min 50 (20:17:53 → 20:36:45), en parallèle du rendu muet | 0:56 |
| Rendu muet (`rendu_parallele.py`, 4 segments, 17 min 57, en concurrence avec la transcription des clips) puis ajout de la voix (`-c:v copy`) : **première version livrable** | principal | 18 min | **0:57** |
| Contrôle qualité : 34 coupes à l'image près, voix conforme à l'écran ; 2 bloquants, 4 gênants, 11 mineurs | **QA** (Opus 5.5, `high`) | 12 min 18 (20:38:26 → 20:51:15) | 1:10 |
| Corrections (coupes sur la grille 30 i/s, attente du camembert, survols rétablis après coupe, micro-mouvement, récapitulatif estompé, `dy` des infobulles) ; réplique 83 régénérée (« Sur tout » entendu « Surtout ») ; `--debug` TERMINÉ ; prise 2 (retard max 1,7 s) ; rendus partiels de contrôle | principal | 12 min (→ 21:03:15) | 1:22 |
| Rendu final avec la voix (4 segments) | principal | 12 min 27 (21:03:44 → 21:16:12) | 1:35 |
| Contrôle de la vidéo finale (durée, -16,1 LUFS, 13 images), README, RETEX, commit, push sur `main` | principal | ~5 min | **≈ 1 h 40** |

ElevenLabs : **≈ 3 600 crédits** (compteur 54 196 → 57 688 pour les 105 répliques, soit 3 492, puis 1 régénération de 110 caractères), offre Creator, aucune erreur. Décalage max 0,16 s après la régénération (0,88 s avant), -16,1 LUFS.

Tokens des sous-agents : Analyse 348 k ; Traducteur 204 k ; Voix 93 k ; QA 241 k.

### Ce qui a marché
- **Prototyper les réglages d'axe avant d'écrire les données** (5 min) : on sait tout de suite ce que Metabase peut montrer (`unpin_from_zero` par axe, plage min/max commune aux deux axes) et la voix est adaptée en conséquence dès la consigne du traducteur.
- **Survols calculés sur les graduations** (`pt(xLabel, valeur, {droite})`, `graduation(v)`) : aucune coordonnée en dur, y compris pour le point de croisement de deux courbes sur deux axes.
- **Cartes d'en-tête vides puis remplies** : l'apparition d'un titre est une coupe invisible (même mise en page).
- Traduction en parallèle de la prise 1, voix en parallèle du rendu muet : la première version livrable arrive à 57 min pour une vidéo de 8 min 28.

### Problèmes nouveaux (voir PIÈGES « Ajouts v31 »)
1. Graduations de l'autre axe masquées pendant le survol d'une série (double axe) : positions à relever au repos.
2. Coupes hors de la grille 30 i/s : une image blanche avec le pied « Propulsé par Metabase » (10 coupes sur 34). Le calage `(k-1)/30 + 0,004` / `k/30 - 0,002` de la v22 doit devenir la règle dans `coupe()`.
3. Mise en évidence perdue quand on coupe vers la même page avec titre : petit mouvement du curseur après le rendu.
4. Le sous-agent Voix (Haiku `low`) a pris 19 min, surtout pour transcrire 105 clips un à un : prévoir une transcription groupée.

### Reste imparfait
Pas de face cam ni de carte de fin ; transitions en coupes franches au lieu de fondus et d'animations (barres qui poussent, axes qui glissent) ; pas de cote « 0,8 pt », de flèches ni de ligne pointillée (survols à la place) ; l'écart entre les deux extrémités de juin (64 s) est moins net que dans l'original (l'axe droit ne peut pas être réglé seul) ; légende « Région B · Région A » dans l'ordre inverse (barres empilées) ; pourcentages de l'infobulle du camembert au format anglais (« 68.24 % ») ; abscisses T1-T4 légèrement décalées entre les deux panneaux (150 s) ; curseur au repos dans le coin bas droit ; graphiques plus tôt que dans l'original dans les panneaux « Médiateur » (construction en 5 étapes au lieu d'une animation continue).

## 38. « Click Behavior improves interactivity and usability of your dashboards » (035, short vertical, 41 s) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/Le comportement au clic dans les tableaux de bord - FR (doublage Clémence).mp4`, 40,57 s (= original), short vertical 1080×1920, 30 i/s, -17,0 LUFS (true peak -1,5 dBTP), voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (demande de l'utilisateur ; `sous_titres_fr.json` produit pour le contrôle, non incrusté). Metabase **0.65.6.1** (fr), glossaire déjà extrait. Consigne de l'utilisateur respectée : la voix ne parle ni d'abonnement à une chaîne, ni de tutoriel en description, ni de pouce en l'air (l'original n'en parlait pas ; vérifié par le QA sur la transcription). Démo : régler sur la carte « Chiffre d'affaires par État » un comportement au clic « Mettre à jour un filtre de tableau de bord » → « Emplacement » (colonne « State »), sauvegarder, puis cliquer sur le Texas : « Emplacement: TX » filtre tout l'onglet.

### Temps par phase (horloge murale, 19/11/2026, départ 20:42:46 UTC = lecture des consignes)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes (CLAUDE, PROCÉDURE, PIÈGES, MODÈLES, ENVIRONNEMENT), `main` vérifié (pas de doublon), vidéo par Git LFS, aperçu rapide de l'original, `installer.sh` | principal (Opus 5.5, effort de la session, non réglé par l'agent) | ~1 min (→ 20:43:40) | 0:01 |
| Analyse : planches, transcription (`small.en` ratait 23-30 s → `medium.en`), `detecter_zooms` (0 zoom, attendu), SIFT à 10 i/s (2 zooms ×1,85, panoramique), 13 actions relevées à 4-10 i/s (arrivée / clic), fin et logo | **Analyse** (Sonnet 5.5, `medium`) | 13 min 12 (20:43:40 → 20:56:52) | 0:14 |
| En parallèle : fin d'`installer.sh`, Metabase neuf, configuration FR, glossaire ; `preparer_donnees.py` adapté de 014 (onglet « Démographie » aux 8 cartes, « Acheteurs par tranche d'âge » créée, filtres reliés à tout l'onglet) ; 2ᵉ Metabase neuf pour valider le script de bout en bout ; instantané | principal | 5 min 30 (→ 20:48:22) | — |
| En parallèle : exploration du parcours 0.65 (`--explore`) : icône `click icon`, panneau, « Emplacement » → « State », « Sauvegarder » sans « Terminé », chemin SVG du Texas, clic → « Emplacement: TX » | principal | ~8 min (→ 20:56) | — |
| Scénario minuté d'après le storyboard (6 scènes), 4 essais `--debug`, TERMINÉ ×2 (le second avec `--explore` pour le traducteur), `contexte_ecran.py` | principal | 4 min (20:56:52 → 21:00:46) | 0:18 |
| Traduction voyante : 13 répliques pour 11 phrases (2 phrases découpées sur l'instant d'un mot), sous-titres, 0 bloquant ×2 ; relecture | **Traducteur voyant** (Opus 5.5, `high`) | 3 min 40 (21:01:00 → 21:04:40) | 0:22 |
| Prise 1 (retard max 1,7 s), carte titre (`carte_intro.py` de 014, découpe changée), rendu muet et comparaison à 6 instants | principal, en parallèle de la traduction | 3 min 45 (21:01:45 → 21:05:30) | — |
| Voix : test de la réplique 1, 12 autres en une passe, assemblage (décalage max 0,06 s), transcription `medium` (dont la réplique « State » seule), LUFS, crédits | **Voix** (Haiku 5.5, `low`) | 1 min 44 (21:06:15 → 21:08:00) | 0:25 |
| En parallèle de la voix : curseur final rapproché du filtre, prise 2, rendu muet, contrôle | principal | 2 min 30 (→ 21:08:40) | — |
| Rendu avec la voix (`rendu_parallele.py`) | principal | 1 min 16 (21:08:49 → 21:10:05) | 0:27 (première version livrable) |
| Contrôle qualité : actions à 4 i/s (toutes à ±0,25 s), zooms, artefacts, voix transcrite | **QA** (Opus 5.5, `high`) | 4 min 47 (21:10:30 → 21:15:17) | 0:32 |
| Corrections QA : `href` des titres de cartes retiré (bulle d'URL), carte titre `fin` 7,22, curseur qui quitte le Texas dès 30,2 ; `--debug`, prise 3, rendu final, contrôle à 6-10 i/s | principal | 3 min 30 (21:15:20 → 21:18:47) | 0:36 |
| README du projet, ligne `videos_fr/README.md`, RETEX, PIÈGES v32, fusion de `main`, commit, push sur la branche puis sur `main` | principal | ~5 min | **≈ 41 min** |

ElevenLabs : **201 crédits** au compteur (57 973 → 58 174 / 131 000, offre Creator) : 13 répliques en une prise, aucune régénération (les corrections QA ne touchaient que l'image).

Tokens des sous-agents : Analyse 238 k ; Traducteur 152 k ; Voix 81 k ; QA 157 k.

### Ce qui a marché
- **Le short 014 comme gabarit** : même tableau de bord d'exemple remanié, même mise en page portrait, même carte titre et même logo de fin ; seuls l'onglet « Démographie », la fenêtre (980×1723 → viewport 1000×1758) et les zooms ont changé. Scénario écrit et validé en 4 min une fois le parcours exploré pendant l'analyse.
- **Exploration du parcours 0.65 pendant l'analyse** (aucune dépendance au storyboard) : les sélecteurs (`img "click icon"`, « Mettre à jour un filtre », « Emplacement » → « State », « Sauvegarder ») et la vérification par API du `click_behavior` enregistré étaient prêts à l'arrivée du storyboard.
- Zoom 2 recentré par le calcul (même position à l'écran de « Emplacement » que de « Location » dans l'original, malgré l'ordre des filtres différent) : confirmé par le QA.
- Très peu de crédits (201) : texte adapté court, une génération par réplique, aucune relance.

### Problèmes nouveaux (voir PIÈGES « Ajouts v32 »)
1. Filtre masqué sur un onglet sans carte reliée (« Fournisseur ») : tout relier.
2. `click_behavior` persistant entre deux essais : retiré au `--reset`.
3. Infobulle ECharts orpheline sous la position initiale de la souris du moteur.
4. Bulle d'URL de Chrome au passage sur un titre de carte (vu par le QA) : `href` retiré.
5. Carte titre en forme dict : le fondu commence à `fin` (vu par le QA).
6. Xvfb à monter à 2400×2800 pour une fenêtre portrait de 1758 CSS.

### Reste imparfait
Pas de face cam (carte titre) ni de bulle et de sous-titres incrustés (voulu) ; voix anonyme ; icône et colonne 0.65 (« State » sans « User → ») ; rechargement en squelettes gris au lieu de roues ; une infobulle « State: Texas » ≈ 0,1 s vers 30,7 s pendant que le curseur quitte la carte ; montants au format anglais ; -17,0 LUFS (dans la tolérance, un peu sous la cible de -16).

## 39. « New in Metabase 53: Save questions in dashboards » (036, 1 min 20) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/Nouveautés de Metabase 53 - enregistrer des questions dans les tableaux de bord - FR (doublage Clémence).mp4`, 79,53 s (= original), 1080p, 30 i/s, -16,3 LUFS, voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (demande de l'utilisateur ; `sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.1** (fr). Consigne particulière respectée : la voix ne parle ni d'abonnement, ni de tutoriel en description, ni de pouce en l'air (l'original n'en contenait pas, vérifié par le QA sur la transcription `medium`) ; « Subscribe » et sa flèche **effacés** de la carte de fin (`carte_fin.py`).

L'original est un **montage de clips** (8 coupes franches, voix continue, bulle face cam de 0 à 74 s) : enregistrer une question dans un tableau de bord depuis la fenêtre d'enregistrement, l'ajouter depuis le panneau d'édition, l'ajouter à un tableau de bord depuis une collection, puis « Move questions into their dashboards » sur la collection Examples. La fonction existe telle quelle en 0.65 (API `GET /api/collection/:id/dashboard-question-candidates`, `POST …/move-dashboard-question-candidates`).

### Temps par phase (horloge murale, 19/11/2026, départ ≈ 20:43 UTC = lecture des consignes)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes (CLAUDE, PROCÉDURE, PIÈGES, MODÈLES, ENVIRONNEMENT), vérification de `main` (pas de doublon), vidéo par Git LFS, dossier du projet, `installer.sh` lancé | principal (Opus 5.5, effort de la session, non réglé par l'agent) | ~1 min 40 (→ 20:44:40) | 0:02 |
| Analyse : planches, transcription, `detecter_zooms` (4 faux zooms) → 5 zooms ×1,732 remesurés par SIFT, 8 coupes, storyboard : 14 phrases / 38 sous-segments, 69 actions à 4 i/s, échelle d'interface (barre 46 px ↔ 52 px CSS) | **Analyse** (Sonnet 5.5, `medium`) | 12 min 37 (20:44:40 → 20:57:17) | 0:14 |
| En parallèle : Metabase 0.65.6.1 neuf (miroir), configuration FR, glossaire ; `preparer_donnees.py` (12 collections, 4 tableaux de bord, 9 questions, contenu d'exemple traduit, annulation du déplacement par API testée) ; carte de fin ; 8 explorations `--debug` des écrans 0.65 (panneau « Ajouter des questions », fenêtre d'enregistrement, sélecteur, « Ajouter au tableau de bord », menu de collection, traduction « ${ 0 } ») | principal | ~15 min (20:45 → 21:00) | 0:17 |
| Scénario : 9 plans, 5 essais `--debug` (emplacement par défaut instable, « Ajouter au tableau de bord », attente sur « Nos analyses »), TERMINÉ ×2 dont `--explore` après `--reset` + compte neuf ; `contexte_ecran.py` | principal | 13 min 35 (21:00 → 21:13:35) | 0:30 |
| Traduction voyante : 15 répliques + 20 sous-titres, 0 bloquant ; relecture (aucune retouche) | **Traducteur voyant** (Opus 5.5, `high`) | 2 min 13 (21:13:44 → 21:15:57) | 0:32 |
| En parallèle : viewport 1698×954 à dpr 1,4, zooms dans `config.json`, 2 essais `--debug` (second clic sur le champ d'emplacement) | principal | 3 min (→ 21:19:14) | 0:35 |
| Voix : test sur la réplique 1, 14 autres en une passe, assemblage (décalage max +0,10 s), transcription, LUFS | **Voix** (Haiku 5.5, `low`) | 1 min 14 (21:19:20 → 21:20:34), en parallèle de la prise 1 | — |
| Prises 1 à 3 : retard de 70 s (mises en place des coupes hors tempo → `M.recaler` après chaque coupe), attente de 30 s sur un texte de pagination, prise 3 (retard max 4 s) ; rendu (2 min 24) | principal | 12 min (21:19:32 → 21:31:30) | **0:48 (première version livrable)** |
| Contrôle qualité : 24 clics et 8 coupes mesurés à 30 i/s (tous à ±0,35 s sauf 2), zooms, artefacts, voix `medium`, volume | **QA** (Opus 5.5, `high`) | 5 min 42 (21:31:45 → 21:37:27) | 0:54 |
| Corrections QA : défilements (une ancre par pas de molette, distance = hauteur réelle 903 px), tableau de bord affiché après le dézoom (`okFin`), sortie anticipée du zoom 3, fenêtre « Déplacer… » gardée jusqu'à la coupe (réponse retardée), sortie du zoom 2 ; prises 4 (emplacement perdu → vérification + second choix), 5 (ancre non croissante corrigée dans `anchors.json`), 6 ; 3 rendus ; contrôle par bandes EN/FR à 4 i/s | principal | 17 min (21:37:40 → 21:54:30) | 1:11 |
| README du projet, ligne `videos_fr/README.md`, RETEX, PIÈGES, commit, push sur la branche puis sur `main` | principal | ~5 min | **≈ 1 h 16** |

Modèle et effort réellement utilisés : principal Opus 5.5 (effort de la session, non réglé par l'agent) ; Analyse **Sonnet 5.5 `medium`** ; Traducteur voyant **Opus 5.5 `high`** ; Voix **Haiku 5.5 `low`** ; QA **Opus 5.5 `high`** (paramètres `model` et `effort` de l'outil Agent, `subagent_type: general-purpose`). Pas de sous-agent de scénario (vidéo courte).

Tokens des sous-agents : Analyse 267 k ; Traducteur 120 k ; Voix 84 k ; QA 203 k.
ElevenLabs : 15 répliques en une prise, aucune régénération ; ≈ 940 caractères envoyés, compteur **58 192 → 58 604 (+412)** sur 131 000 (offre Creator ; compteur en retrait du texte envoyé, comme en v22).

### Ce qui a marché
- **Un plan par coupe** (`coupe()`) : page ouverte entre deux ancres de la grille 30 i/s, nettoyage par API entre les plans (le T3 redevient vide avant le 2ᵉ enregistrement, comme dans le clip de l'original), puis **`M.recaler`** : chaque plan repart à l'heure de l'original. Coupes à ±0,25 s.
- Fonction 0.53 présente en 0.65 sans changement de fond ; seuls des clics en plus (« Éléments récents », choix d'« Exemples », « Ventes ») faits vite pour garder les actions principales à leur instant.
- **Annulation de « Déplacer les questions dans leurs tableaux de bord »** par `PUT /api/card/:id {"dashboard_id": null, "collection_id": …}` dans `--reset` : prises répétables.
- Contenu d'exemple traduit en reprenant les tables de noms des vidéos 001/002/014 (aucune nouvelle traduction à inventer).
- Viewport tiré de l'échelle d'interface de l'original (1698×954 à dpr 1,4, capture 2376 px qui tient dans Xvfb 2400) : fenêtres et menus à la même taille relative que dans l'original.

### Problèmes nouveaux (voir PIÈGES « Ajouts v33 »)
1. Retard cumulé de 70 s : les mises en place des coupes (goto, attentes, API) consomment l'horloge du tempo → `M.recaler(b)` après chaque coupe.
2. `getByText(/^1 - 25 sur \d+$/).waitFor().catch()` : 30 s perdues sans erreur à chaque ouverture de collection.
3. Pluriel de la traduction 0.65 jamais rempli (« Déplacer ces ${ 0 } questions… », même avec `{0}`) → nombre réel injecté par `corrigerTraduction`.
4. Emplacement proposé à l'enregistrement **instable** (Nos analyses, dernier tableau de bord ou dernière collection selon l'historique) → champ visé par son nom, choix explicite, vérification et second essai (une prise perdue : question enregistrée dans le T3).
5. Défilement « en bonds » et en avance : la molette demandait 1 600 px pour 903 px réels → distance réelle et une ancre par pas.
6. Ancre non croissante (survol à 53,5 après l'ancre 53,7 de fin de sauvegarde) : corrigée dans `anchors.json` et dans le scénario, sans nouvelle prise.

### Reste imparfait
Pas de bulle face cam ; T3 déjà en mode édition au début du plan 3,4 s (l'original y passe à 4,5 s) ; « Éléments récents » sans les collections de l'original (Feature usage, 2024-Q3, Campaigns) ; emplacement proposé « Indicateurs de l'entreprise » au lieu de « Our analytics » à 45,8 s ; 22 questions déplacées au lieu de 20 ; collection « Usage analytics » absente (Pro) ; « Bien démarrer » dans la barre latérale ; infobulles natives (nom tronqué du T3, « Déplacer, mettre à la corbeille… ») et message « Enregistré / Ajouter ceci à un tableau de bord » ; une image sans voile vers 70,0 s (fondu 0.65 entre les deux fenêtres « Déplacer… ») ; noms de colonnes en anglais (« Orders », « Created At ») ; données 2025-2029.

## 40. « From Power BI to Metabase » (040, 7 min 26) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/De Power BI à Metabase - FR (doublage Clémence).mp4`, 446,0 s (= original), 1920×1080, 30 i/s, -16,5 LUFS (true peak -1,4 dBTP), voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (demande de l'utilisateur ; `sous_titres_fr.json` produit et vérifié, non incrusté). Metabase **0.65.6.1** (fr), glossaire déjà extrait. Consignes de l'utilisateur respectées : la voix ne parle ni d'abonnement à une chaîne, ni de tutoriel ou de lien en description (l'« aide-mémoire à télécharger en description » de la conclusion est supprimé), ni de pouce en l'air, ni de nouvelle version de Metabase (vérifié par le QA sur la transcription).

**Nature de l'original : une comparaison entre deux logiciels.** Cinq passages **Power BI Desktop** (invité Greg Deckler, bulle face cam, ≈ 110 s), cinq passages **Metabase** (≈ 250 s, zooms caméra), cinq cartes de section manuscrites, face cam plein cadre au début (31 s, deux personnes) et à la fin, carte « Subscribe ».
- **Metabase** rejoué en français (trois parties de scénario, une instance chacune) ;
- **Power BI repris tels quels de l'original** : ce n'est pas Metabase, rien ne se rejoue ; le recréer en HTML aurait imité l'interface d'un tiers. Nouveau `montage.plans_originaux` dans `composer.py` (plans de la vidéo d'origine, fondus enchaînés avec la fenêtre composée) ; la prise continue pendant ces passages et sert de mise en place ;
- **cartes FR** dans le style de l'original : fond à nuages pris sur la carte « Dashboard » (titre effacé), titre en Caveat (OFL) « écrit » de gauche à droite (nouveau `"revelation": "gauche_droite"` des `montage.cartes`) ; carte de conclusion « Merci d'avoir regardé ! » au lieu de « Subscribe » ;
- **une seule voix** : l'échange présentateur / invité (« Greg, over to you » / « Thanks, hey everybody, I'm Greg ») est reformulé en narration.

### Temps par phase (horloge murale, UTC, 19-20/11/2026)

| Phase | Qui (modèle, effort) | Durée | Cumul actif |
|---|---|---|---|
| Lecture des consignes (CLAUDE, PROCÉDURE, PIÈGES, MODÈLES, ENVIRONNEMENT, RETEX), vidéo par Git LFS, aperçu 1 image / 8 s, choix (Power BI repris, cartes), `installer.sh` | principal (Opus 5.5, effort de la session, non réglé par l'agent) | ≈ 6 min (→ 21:25) | 0:06 |
| Analyse : planches, transcription `small.en` + `medium.en`, `detecter_zooms` (0 zoom, attendu avec les bulles), 11 zooms remesurés par SIFT à 10 i/s, 18 segments bornés à ±1/30 s, 135 actions (arrivée / clic), inventaire, corrections de transcription (« Parabag » → Power BI, 15 → 50) | **Analyse** (Sonnet 5.5, `medium`) | 41 min (21:25:30 → 22:06:45) | 0:47 |
| En parallèle : Metabase neuf, configuration FR ; `preparer_donnees.py` (7 questions aux chiffres de l'original, « Mon super tableau de bord ») ; instantané ; 3 instances (3001-3003) ; `plans_originaux` dans `composer.py` ; config (fenêtre mesurée) | principal | ≈ 15 min | — |
| Scénario A (0 → 207,9), B (207,9 → 344,1), C (344,1 → 446), lancés pendant la fin de l'analyse (exploration du parcours 0.65 d'abord) | **Scénario A, B, C** (Opus 5.5, `xhigh`) | 16 min chacun avant la coupure, puis B 20 min, A 33 min, C 56 min | — |
| En parallèle : cartes FR (fond, police, révélation), zooms SIFT convertis en px CSS, essai de rendu des cartes | principal | ≈ 10 min | — |
| ***Coupure*** : limite mensuelle de dépenses d'API (22:20), puis redémarrage du conteneur (Docker arrêté) ; reprise 07:28 (`dockerd`, `docker start`, reprise des 3 sous-agents par message) | — | *≈ 9 h 08 (hors temps actif)* | — |
| Fin du scénario (C à 08:27), zooms A recalés, fusion (A+B testés à 08:10), correctif « aucun résultat » pour CA, TERMINÉ ×2 (dont `--explore`, 308 captures), `contexte_ecran.py` | principal | 07:28 → 08:37 | 1:56 |
| Traduction voyante : 71 répliques (82 phrases, 7 fusions, conclusion neutre), 4 972 caractères, 93 sous-titres, textes des cartes, 0 bloquant ×2 ; relecture | **Traducteur voyant** (Opus 5.5, `high`) | 6 min 35 (08:34:16 → 08:40:51) | — |
| Prise 1 (TERMINÉ, retard max 4,2 s, 610 ancres monotones) | principal | 8 min (08:37:57 → 08:46:09) | 2:05 |
| Voix : test réplique 1 (Power BI bien prononcé), 70 autres en une passe, assemblage (décalage max 0,06 s, une accélération ×1,07), transcription `medium`, LUFS, crédits | **Voix** (Haiku 5.5, `low`) | 9 min (08:41:16 → 08:50:11), en parallèle de la prise | — |
| Rendu muet (`rendu_parallele.py`, 4 segments) puis voix par `-c:v copy` ; contrôle sur planche : titre anglais qui transparaît à 36 s, corrigé | principal | 10 min 36 + 2 min | 2:18 |
| Contrôle qualité : 72 actions mesurées (médiane 0 à +0,25 s), zooms, coupes, voix ; 0 bloquant, 2 gênants, 6 mineurs | **QA** (Opus 5.5, `high`) | 14 min 40 (08:58:22 → 09:13) | 2:33 |
| Corrections QA sans nouvelle prise (ancres du clic « Barres horizontales » −0,65 s, point fixe du 1er zoom), rendus partiels de contrôle | principal | 4 min | 2:37 |
| Rendu final avec la voix | `rendu_parallele.py` | 9 min 17 (→ 09:24) | 2:46 |
| Contrôle final (durée, LUFS, images), README, RETEX, PIÈGES, fusion de `main` (vidéo 036 livrée entre-temps), commit, push | principal | ≈ 8 min | **≈ 2 h 55** |

Modèle et effort réellement utilisés : chef d'orchestre Opus 5.5 à l'effort de la session (non réglé par l'agent) ; Analyse Sonnet 5.5 `medium` ; Scénario A/B/C Opus 5.5 `xhigh` ; Traducteur voyant Opus 5.5 `high` ; Voix Haiku 5.5 `low` ; QA Opus 5.5 `high` (tous fixés explicitement par le paramètre `effort` de l'outil `Agent`).
Tokens des sous-agents : Analyse 392 k ; Scénario A 465 k, B 419 k, C 526 k ; Traducteur 215 k ; Voix 119 k ; QA 265 k.
ElevenLabs : **3 665 crédits** (58 604 → 62 269 / 131 000, offre Creator), 71 répliques en une prise, aucune régénération (les corrections QA ne touchaient que l'image).

### Ce qui a marché
- **Reprendre l'autre logiciel au lieu de l'imiter** : 5 plans Power BI en quelques lignes de `config.json`, aucun risque d'interface fausse ; la voix FR passe dessus sans citer de libellé Power BI entre « » (le vérificateur ne connaît que l'écran Metabase).
- **Lancer les scénarios pendant la fin de l'analyse** : chaque sous-agent explore le parcours 0.65 (sélecteurs, écrans) avec la transcription, puis cale les instants dès que `storyboard.actions` arrive. Les trois parties fusionnées passent TERMINÉ du premier coup (A+B, puis A+B+C).
- **Données de l'original retrouvées par l'API** : 25 745 / 464 / 14 718 / 2 031, légende de la carte, filtre RU (1 638 / 14 / 312 / 65) identiques ; la courbe « Active subscriptions by month » de l'original est en fait le nombre de comptes créés de juillet 2024 à avril 2025 (pic de 39 en octobre).
- **Couleur de série choisie par le nom** (B) : « Part des commandes > 50 » garde le vert de l'original, « … à forte valeur » donnait du violet.
- **QA corrigé sans nouvelle prise** : décalage des ancres du geste dans `anchors.json` + scénario corrigé pour la suite.

### Problèmes nouveaux (voir PIÈGES « Ajouts v34 »)
1. Titre anglais de l'original qui transparaît quand la carte FR sort avant le fondu de l'original vers Power BI.
2. Bulles d'URL de Chrome sur presque tous les liens en prise (A : `SANS_BULLE`).
3. Liste d'autocomplétion restée ouverte après un collage, en prise seulement (B).
4. Indicateur « null » au lieu de l'état vide (C) : regroupement sur le booléen du filtre.
5. Glisser du titre qui échange deux cartes (C).
6. Limite mensuelle d'API puis redémarrage du conteneur : 9 h de pause, aucun travail perdu (reprise par message).

### Reste imparfait
Passages Power BI en anglais (interface d'un tiers, voulu) avec la bulle de l'invité ; pas de face cam ni de bulle du présentateur ; cartes FR fixes (l'original anime un rectangle qui grandit) ; coupe Power BI → Metabase à 360,4 s plus franche que le passage noir/bleu de l'original ; voix « Dans Metabase… » 0,3 s sur l'image Power BI ; « Admin » et « Subtotal » entendus « Admins » / « subtotale » par Whisper (non régénérés) ; cinq actions à +0,5 s (limite de tolérance) ; montants du graphique M3 ≈ moitié de l'original (données décalées) ; pastille « Account → Country is US » ; séparateurs de milliers à l'anglaise.

## 41. « Field filters: smart filters for SQL questions | Metabase tutorial » (043, 6 min 58) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/Filtres de champ - des filtres malins pour le SQL - FR (doublage Clémence).mp4`, 418,0 s (= original), 1080p, 30 i/s, -16,4 LUFS, voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (demande de l'utilisateur ; `sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.2** (fr), nouveau glossaire `i18n/metabase-v0.65.6.2/`. Consignes particulières respectées : ni abonnement, ni pouce, ni tutoriel « en description », ni mention de version ou de nouveauté (vérifié par le QA sur la transcription `medium`) ; la promesse « dans la prochaine vidéo » est remplacée par une phrase neutre (« c'est ce type de filtre qu'il faut pour relier une question SQL à un filtre de tableau de bord »). Motion design de l'original (carte de titre « Getting started » avec la liste de catégories agrandie) **répliqué** : `montage.intro` avec une capture réelle du menu « Catégorie de produit » (Gizmo coché), même mise en page, échelle ×2,75 ; logo de fin sur fond clair.

L'original (≈ 0.50, juin 2024, face cam en bulle) est une démo continue de l'éditeur SQL : variable `{{category_filter}}` texte, passage en « Field Filter » → Products.Category, erreur avec `category={{…}}`, `{{date_filter}}` → Created At, type de widget, valeur par défaut, enregistrement. Trois coupes (3,3 / 46,07 / 305,25 s), 19 zooms dont 3 à étapes.

### Temps par phase (horloge murale, 20/11/2026, départ 07:50:23 UTC = lecture des consignes)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes (CLAUDE, PROCÉDURE, PIÈGES, MODÈLES, ENVIRONNEMENT), vérification de `main` (pas de doublon), vidéo par Git LFS, dossier du projet, `installer.sh` | principal (Opus 5.5, effort de la session, non réglé par l'agent) | ~2 min (→ 07:52) | 0:02 |
| Analyse : planches, transcription `small.en`, 19 zooms (ORB et SIFT concordants), `fenetre_ref` 1451×845, storyboard 63 phrases / 99 actions à 4 i/s, SQL relevé image par image, réglages du panneau Variables | **Analyse** (Sonnet 5.5, `medium`) | 20 min 37 (07:52 → 08:12:40) | 0:22 |
| En parallèle : Metabase 0.65.6.2 (miroir), configuration FR, glossaire 0.65.6.2 ; découverte de la base d'exemple **SQLite** (`date_trunc` inconnu) → `preparer_donnees.py` générique : 8 tables recopiées dans PostgreSQL avec clés et types sémantiques ; questions de départ ; 4 explorations `--debug` (liste de catégories, éditeur, panneau des variables, « Champ à associer ») | principal | ~20 min (07:53 → 08:13) | — |
| Scénario : 10 scènes, 13 essais `--debug` (relance des questions SQL, référence des données, « Champ à associer » au 2ᵉ clic, `textbox` du type de variable, menus de dates 0.65, notification), TERMINÉ ×2 puis passage `--explore` → `contexte_ecran.py` ; zooms convertis puis **points fixes choisis sur l'écran FR** | principal | 25 min (08:13 → 08:38) | 0:48 |
| Traduction voyante : 60 répliques, 85 sous-titres, titre FR, 0 bloquant ; relecture (aucune retouche) | **Traducteur voyant** (Opus 5.5, `high`) | 5 min 53 (08:38:10 → 08:44:03) | 0:54 |
| Prise 1 (en parallèle de la traduction) | principal | 7 min (08:38:49 → 08:46) | — |
| Voix : test réplique 1, 59 autres en une passe, assemblage (décalage max 0,10 s), transcription | **Voix** (Haiku 5.5, `low`) | 4 min 49 (08:44:50 → 08:49:40) | 0:59 |
| Montage : essai 0-30 s, carte de titre (taille du titre, échelle de la capture), rendu complet (12 min 6 sur 4 cœurs) | principal | 16 min (08:46 → 09:02:30) | **1:12 (première version livrable)** |
| Contrôle qualité : tempo des clics, 19 zooms, artefacts, voix `medium`, consignes | **QA** (Opus 5.5, `high`) | 10 min 38 (09:02:40 → 09:13:20) | 1:23 |
| Corrections QA : zooms 8 (étapes) et 16 (défilement du panneau), notification fermée (`waitFor`), curseur écarté du bouton d'exécution, survols sans infobulle, instants 140,9 / 148,2 / 46,07, frappe découpée, Metabot masqué, liens sans bulle ; voix : 2 clips découpés à leurs silences et 3 répliques décalées (aucun crédit) ; prise 2 ; 4 rendus partiels de contrôle | principal | 16 min (09:14 → 09:30) | 1:40 |
| Rendu final (11 min 41 sur 4 cœurs), contrôle d’images | principal | 12 min (09:30 → 09:42) | **1:52 (version livrée)** |
| README du projet, ligne `videos_fr/README.md`, RETEX, PIÈGES v34, commit, push sur la branche puis sur `main` | principal | ~6 min (en partie pendant les rendus) | **≈ 1 h 58** |

Modèle et effort réellement utilisés : principal Opus 5.5 (effort de la session, non réglé par l'agent) ; Analyse **Sonnet 5.5 `medium`** ; Traducteur voyant **Opus 5.5 `high`** ; Voix **Haiku 5.5 `low`** ; QA **Opus 5.5 `high`** (paramètres `model` et `effort` de l'outil Agent, `subagent_type: general-purpose`). Pas de sous-agent de scénario : la démo est une seule question SQL construite pas à pas, chaque scène dépend de l'état laissé par la précédente.

Tokens des sous-agents : Analyse 300 k ; Traducteur 181 k ; Voix 122 k ; QA 280 k.
ElevenLabs : 60 répliques en une prise, aucune régénération ; 4 429 caractères envoyés, compteur **60 755 → 62 692** sur 131 000 au dernier relevé (compteur en retrait, comme en v22 / v33).

### Ce qui a marché
- **Copie PostgreSQL générique de la base d'exemple** (types de colonnes, clés, types sémantiques, FK lus dans les métadonnées) : le SQL de l'original tourne à l'identique, et les filtres de champ trouvent leurs valeurs (Doohickey, Gadget, Gizmo, Widget). Réutilisable pour toutes les vidéos SQL (042, 044…).
- **Instants et facteurs des zooms de l'original, points fixes de l'écran FR** : la mise en page 0.65 (panneau « Variables et paramètres » plus long, barre de widgets au-dessus de l'éditeur) déplace tout ; convertir les points fixes de l'original aurait cadré à côté. Comparaison image original / capture FR pour chaque zoom avant le premier rendu.
- Le panneau, l'ordre des réglages et presque tous les libellés existent encore en 0.65 : seule l'étape « Champ à associer » demande un second clic, et la relance d'une question enregistrée passe par Ctrl+Entrée invisible.
- **Découpe des clips aux silences** pour les deux répliques qui annonçaient l'action trop tôt, contrôlée par Whisper morceau par morceau : aucun crédit.

### Problèmes nouveaux (voir PIÈGES « Ajouts v35 »)
1. Base d'exemple 0.65.6.2 en SQLite : `date_trunc` inconnu → copie PostgreSQL.
2. Question SQL enregistrée : plus de recalcul automatique après un filtre (Ctrl+Entrée).
3. « Champ à associer » : premier clic absorbé.
4. Valeur du type de variable dans un `textbox` ; panneau de référence des données à refermer par le bouton « livre ».
5. `isVisible({timeout})` n'attend pas : notification « Enregistré » restée 5 s en prise (fermée en `--debug`).
6. Infobulle « Exécuter la requête » laissée 15 s ; champ du panneau hors du zoom (défilement doux avant le zoom).

### Reste imparfait
Pas de bulle face cam ; curseur flèche (et non I-beam) dans l'éditeur, accolades de `{{date_filter}}` non surlignées à 298 s ; « WHERE » lu à l'anglaise (« ouère ») ; libellés de widgets « Category Filter » / « Date Filter » générés en anglais par Metabase ; brève page « On fait de la science… » et bulle d'URL courte vers 359-360 s ; voile « Ctrl + enter » une fraction de seconde après chaque filtre de la première question ; données 2025-2028 ; boutons Metabot masqués (absents de l'original).
## 42. « SQL parameters and filters » (042, 7 min 14) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/Paramètres et filtres SQL - FR (doublage Clémence).mp4`, 434,4 s (= original), 1080p, 30 i/s, -16,4 LUFS, voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (demande de l'utilisateur ; `sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.2** (fr), nouvelle image du miroir (glossaire `i18n/metabase-v0.65.6.2/`).
Consignes particulières respectées : la voix ne parle ni d'abonnement, ni de tutoriel en description (ni d'autres tutoriels : 25,9 / 133,7 / 379,4 supprimés), ni de pouce, ni de nouvelle version (« currently at least » omis) ; fin réduite à « Merci de votre attention. » ; les **incrustations et schémas** de l'original (textes sur la face cam, aperçus flottants, substitution `val={{placeholder}}`, diapo de résumé, logo de points) sont **recréés en motion design** (`anim/anim.html`), vérifié par le QA sur la transcription `medium`.

L'original : face cam plein cadre avec incrustations (0-48,25 ; 68,8-76,4 ; 384,8-430,6), puis 5 min 10 de démo continue dans l'éditeur SQL (bulle face cam) : variable texte, liste personnalisée, valeur exigée, crochets `[[ ]]` (bon et mauvais exemple), variable date, `cast(created_at as date)`.

### Temps par phase (horloge murale, 20/11/2026, départ 07:43 UTC = lecture des consignes)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes, vérification de `main` (pas de doublon 042), vidéo par Git LFS, dossier du projet, `installer.sh` | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 1 min | 0:01 |
| Analyse : planches, transcription, `detecter_zooms` (0 zoom, fenêtre fausse) → 6 zooms remesurés par SIFT, 65 phrases, 108 actions à 4 i/s, requêtes SQL exactes, réglages des variables, passages hors Metabase décrits | **Analyse** (Sonnet 5.5, `medium`) | 19 min 39 | 0:21 |
| En parallèle : image Metabase (quota du miroir dépassé, nouvel essai 1 min plus tard), configuration FR, glossaire 0.65.6.2, exploration de l'éditeur SQL 0.65, base PostgreSQL (8 tables recopiées) et 2 questions SQL | principal | ~20 min | — |
| Animation HTML (face cam → motion design FR, captures réelles de Metabase pour les aperçus), 2 TERMINÉ `--debug` + 2 courtes prises réelles | **Scénario par scène** (Opus 5.5, `xhigh`) | 36 min 35 (en parallèle du scénario Metabase) | — |
| Scénario Metabase 48-385 s : 6 explorations, 12 essais `--debug` (bouton « Actualiser » / « Obtenir une réponse », Échap qui fermait la fenêtre des valeurs, format de date), TERMINÉ | principal | ~27 min | 0:48 |
| Essai complet `--debug --explore` avec l'animation, `contexte_ecran.py` | principal | 3 min | 0:51 |
| Traduction voyante : 82 répliques + 106 sous-titres, 0 bloquant ; relecture (aucune retouche) | **Traducteur voyant** (Opus 5.5, `high`) | 5 min 35 | 0:57 |
| En parallèle : prise 1 (7 min 42, retard max 27 s rattrapé par les ancres) | principal | — | — |
| Voix : test sur la réplique 1, 81 autres en une passe, assemblage, transcription, LUFS | **Voix** (Haiku 5.5, `low`) | 6 min 24 | 1:04 |
| Rendus d'essai (2 passages), rendu complet (13 min 39) | principal | 14 min | 1:18 |
| Contrôle qualité : 7 planches, ~25 actions mesurées dans les deux vidéos, zooms, coupes, voix `medium` | **QA** (Opus 5.5, `high`) | 15 min 11 | **1:33 (première version livrable)** |
| Corrections QA (interrupteur de la date à 302,6, variable mise en évidence à 199,6-203,7, infobulle d'exécution, type de variable 96,1, crochets 309,8-315,5, « Modifier » 159,0, erreur 178,3, cartes d'animation dès la coupe), 2 essais `--debug`, prise 2, rendu (13 min 7), contrôle par paires d'images EN/FR | principal | 25 min | 1:58 |
| README du projet, ligne `videos_fr/README.md`, RETEX, PIÈGES v34, commit, push sur la branche puis sur `main` | principal | ~8 min | **≈ 2 h 15** |

Modèle et effort réellement utilisés : principal Opus 5.5 (effort de la session, non réglé par l'agent) ; Analyse **Sonnet 5.5 `medium`** ; Animation (« scénario par scène ») **Opus 5.5 `xhigh`** ; Traducteur voyant **Opus 5.5 `high`** ; Voix **Haiku 5.5 `low`** ; QA **Opus 5.5 `high`** (paramètres `model` et `effort` de l'outil Agent, `subagent_type: general-purpose`). Le scénario Metabase n'a pas été découpé en sous-agents : une seule question éditée en continu pendant 5 min (l'état de chaque scène dépend de la précédente) ; seule l'animation, indépendante, a été déléguée.

Tokens des sous-agents : Analyse 372 k ; Animation 335 k ; Traducteur 193 k ; Voix 85 k ; QA 232 k.
ElevenLabs : 82 répliques en une prise, aucune régénération ; compteur **62 692 → 64 807 (+2 115)** sur 131 000 (offre Creator).

### Ce qui a marché
- **PostgreSQL à la place de la base d'exemple SQLite** : le SQL de l'original (`date_trunc ('week', …)`, `cast(created_at as date)`) s'exécute tel quel et redonne exactement les mêmes lignes (3 comptes Basic du 3 novembre 2024, ID 1 039-1 041, 86 comptes Premium) ; erreur de syntaxe réelle pour le mauvais exemple `where plan = [[{{plan_param}}]]`.
- L'éditeur SQL 0.65 est très proche de celui de l'original (« Démarré depuis Comptes par offre », « Nouvelle question », panneau « Variables et paramètres », fenêtre « Valeurs sélectionnables pour Plan ») : toute la démo est rejouée réellement, frappe caractère par caractère, accolades fermées par l'éditeur.
- **`verifierSql()` après chaque modification du SQL** : une frappe ou un crochet mal placé fait échouer l'essai au lieu de produire une vidéo fausse.
- Animation déléguée dès l'arrivée du storyboard, en parallèle du scénario Metabase (contrat d'interface `preparer / intro / interlude / resume`) : 37 min gagnées sur le chemin critique.
- Aperçus flottants de l'animation = vraies captures de Metabase FR prises à chaque prise (aucune image figée à maintenir).

### Problèmes nouveaux (voir PIÈGES « Ajouts v36 »)
1. Base d'exemple SQLite en 0.65 : `date_trunc` et `cast(… as date)` impossibles → PostgreSQL frère ; `GROUP BY` trié par `enable_hashagg = off`.
2. Question SQL enregistrée ouverte repliée (« Ouvrir l'éditeur ») ; panneau « référence des données » ouvert avec l'éditeur.
3. Bouton d'exécution renommé selon l'état (« Obtenir une réponse » / « Actualiser »).
4. Échap envoyé avant chaque Entrée de la frappe multi-ligne : fermait la fenêtre de la liste personnalisée.
5. Date par défaut tapée JJ/MM/AAAA lue MM/JJ ; le champ attend « novembre 3, 2024 ».
6. Ctrl+Z après l'effacement d'une variable : réglages perdus → variable seulement sélectionnée.
7. Storyboard : un clic « Mettre à jour » pris pour l'interrupteur (vu par le QA : voix sans geste pendant 4 s).
8. Infobulle « Exécuter la requête » restée 30 s sous le curseur.
9. Quota du miroir `mirror.gcr.io` dépassé au premier `docker pull` : un nouvel essai une minute plus tard suffit.

### Reste imparfait
Pas de face cam ni de bulle (voulu) ; mise en page de l'animation adaptée (panneaux au lieu de textes dans les coins) ; noms de colonnes en minuscules (PostgreSQL) ; 7 types de variable au lieu de 4 ; nombres au format anglais (« 2,000 », « 1,039 ») ; dates « novembre 3, 2024, 12:28 PM » (format Metabase) ; message d'erreur PostgreSQL (« ERROR: syntax error at end of input ») au lieu du message H2 ; variable sélectionnée au lieu d'être effacée et rétablie (199,6-203,7) ; « and » lu à l'anglaise (entendu « end ») ; un décalage de voix de +0,64 s à 201,7 s ; pas de page de documentation à 379,9-383,3.
## 43. « How to set up dashboard filters for SQL queries | Metabase tutorial » (044, 6 min 02) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/Filtres de tableau de bord pour les questions SQL - FR (doublage Clémence).mp4`, 362,3 s (original 362,35 s), 1080p, 30 i/s, −16,2 LUFS, voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (demande de l'utilisateur ; `sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.2** (fr), première vidéo filmée sur cette version. Consignes particulières respectées : la voix ne parle ni d'abonnement, ni de tutoriel en description, ni de pouce, ni de nouvelle version (vérifié par le QA sur la transcription `medium`) ; les deux renvois de l'original à d'autres tutoriels (10,6 s et 42,6 s) sont remplacés par des phrases qui commentent l'écran ; les incrustations des passages face cam sont **recréées en motion design** français.

L'original alterne démo et face cam : intro (éditeur de requête → tableau de bord → la carte SQL refuse le filtre), face cam « Field filters / Basic SQL parameters », démo 1 (variables `{{plan}}` / `{{created}}` en filtres de champ, filtres du tableau de bord « Text or Category » et « Date picker », passage en « Month and Year »), face cam « Use on DB columns », démo 2 (UNION, paramètres SQL simples, « Single Date », valeur tapée), face cam de récapitulatif, logo de fin.

### Temps par phase (horloge murale, 20/11/2026, départ 07:50:53 UTC = lecture des consignes)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes (CLAUDE, PROCÉDURE, PIÈGES en entier, MODÈLES, ENVIRONNEMENT, RETEX §28/§39), vérification de `main` (pas de doublon), vidéo par Git LFS, dossier du projet, `installer.sh` | principal (Opus 5.5, effort de la session, non réglé par l'agent) | ~1 min (→ 07:51:18) | 0:01 |
| Analyse : planches, transcription, `detecter_zooms` (0 zoom, fenêtre de référence fausse) → 3 zooms par SIFT, storyboard 48 phrases / 106 actions, SQL, incrustations, structure face cam | **Analyse** (Sonnet 5.5, `medium`) | 11 min 40 (07:51:40 → 08:03:32) | 0:13 |
| Remesure demandée par le principal : clics à 4 i/s sur 116-160 et 186-320 s, nom de la 2ᵉ question, valeurs des filtres, incrustations sur images pleines (positions, couleurs, instants à 0,25 s) | **Analyse** (même agent relancé, Sonnet 5.5, `medium`) | 19 min (08:04 → 08:23), en parallèle du scénario | — |
| En parallèle : Docker relancé (deux `dockerd` concurrents), Metabase 0.65.6.2 neuf, configuration FR, glossaire 0.65.6.2 ; exploration de l'éditeur SQL 0.65 ; `preparer_donnees.py` | principal | ~12 min (07:52 → 08:04) | — |
| Scénario : 11 scènes, animation HTML des 3 passages face cam, ~40 essais `--debug` (clic de titre de carte, sélecteur « Champ à associer » vide ou hors écran, défilement du panneau, déconnexion des cartes au changement d'opérateur, SQLite) → TERMINÉ ×2 sans `--explore` | principal | 1 h 14 (08:04 → 09:17:36) | 1:27 |
| Capture `--explore` de référence (sélecteur encore instable en `--explore` → repli « rechoisir le type »), `contexte_ecran.py` | principal | 18 min (→ 09:35:43) | 1:45 |
| Traduction voyante : 47 répliques + 125 sous-titres, 0 bloquant, textes de l'animation relus | **Traducteur voyant** (Opus 5.5, `high`) | 8 min (09:36 → 09:44:32) | 1:54 |
| En parallèle : zooms et écran de fin dans `config.json`, prise 1 (7 min), rendu d'aperçu (11 min) | principal | — | — |
| Voix : test sur la réplique 1, 46 autres, assemblage (décalage max +0,10 s), transcription `medium`, LUFS | **Voix** (Haiku 5.5, `low`) | 7 min 30 (09:44:50 → 09:52:23), en parallèle du rendu d'aperçu | 2:01 |
| Aperçu : panneau « référence des données » resté ouvert → prise 2 (même défaut : `[role=complementary]` ne trouve pas l'`aside`) → correction → prise 3, rendu final avec la voix (9 min 23) | principal | 33 min (09:52 → 10:25) | **2:35 (première version livrable)** |
| Contrôle qualité : ~40 instants à 4 i/s, zooms, artefacts, voix `medium`, volume ; 0 bloquant, 5 majeurs, 11 mineurs | **QA** (Opus 5.5, `high`) | 10 min 44 (10:25:30 → 10:36:14) | 2:45 |
| Corrections QA (retour au tableau de bord rejoué au lieu d'une coupe, carte SQL ajoutée hors champ, saisie `where etape = 'Prospects'` pendant le zoom, liste « Plan » et sortie d'édition à l'heure, bulles d'URL de Chrome supprimées, saisies SQL recalées), test, prise 4, rendu final, contrôle | principal | 22 min (10:36 → 10:58 : test 4 min, prise 4 6 min 30, rendu 9 min 15, contrôle des passages corrigés) | 3:07 |
| README, ligne `videos_fr/README.md`, RETEX, PIÈGES, commit, push sur la branche puis sur `main` | principal | ~5 min | **≈ 3 h 12** |

Modèle et effort réellement utilisés : principal Opus 5.5 (effort de la session, non réglé par l'agent) ; Analyse **Sonnet 5.5 `medium`** (deux passes) ; Traducteur voyant **Opus 5.5 `high`** ; Voix **Haiku 5.5 `low`** ; QA **Opus 5.5 `high`** (paramètres `model` et `effort` de l'outil Agent, `subagent_type: general-purpose`). Pas de sous-agent de scénario par scène : la vidéo est longue (6 min) mais un seul Metabase suffisait, et les difficultés étaient enchaînées (état du tableau de bord d'une scène à l'autre).

Tokens des sous-agents : Analyse 235 k + 347 k (remesure) ; Traducteur 220 k ; Voix 89 k ; QA 281 k.
ElevenLabs : 47 répliques en une prise, aucune régénération ; ≈ 3 994 caractères envoyés.

### Ce qui a marché
- **Motion design à la place de la face cam** : une page HTML (`anim/anim.html`) au style de Metabase (fond bleu clair de l'original, Lato, cartes blanches, liseré bleu / violet), avec la syntaxe de chaque type (`where {{plan}}` / `where plan = {{plan}}`) et, au récapitulatif, deux petits widgets (liste à cases vs champ de saisie) qui illustrent la différence ; chaque incrustation de l'original devient une étape `window.etape()` à son instant mesuré (coupure franche → apparition douce de 0,4 s) ; plein cadre au montage par un zoom ×1,286 (840 px de fenêtre → 1 080).
- **Remesure ciblée** par le même sous-agent Analyse (SendMessage) : le premier storyboard laissait 100 s d'actions à ±1 s ; la seconde passe a donné arrivée et clic séparés, le nom de la 2ᵉ question et les valeurs tapées.
- **Messages de Metabase identiques à l'original** : « Une variable de texte dans cette carte ne peut être connectée qu'à un filtre de texte avec l'opérateur Est » (carte SQL sans variable) et « Une variable de date… avec l'option de date unique » : la démo garde tout son sens en 0.65.
- **Enregistrement direct dans le tableau de bord** (0.65) à la place de « Save » + « Yes please! » + choix du tableau de bord : mêmes instants de saisie du nom et de « Sauvegarder ».
- Voix : décalage max 0,10 s, une seule réplique accélérée (×1,08), aucune régénération.

### Problèmes nouveaux (voir PIÈGES « Ajouts v37 »)
1. Panneau « référence des données » : `aside` à rôle implicite (`[role=complementary]` ne le trouve pas), croix hors de l'arbre d'accessibilité, ouverture tardive en prise réelle → deux prises perdues ; clic synthétique sur `.Icon-close` + surveillance en tâche de fond.
2. Sélecteur « Champ à associer » ouvert tout seul et parfois vide (« Aucune table trouvée… ») → rechoisir le type de variable.
3. Panneau des variables insensible à la molette → défilement du conteneur par script.
4. 0.65 déconnecte les cartes quand l'opérateur d'un filtre de date change → reconnexion rapide.
5. Base d'exemple SQLite : `cast(… as date)` et `date_trunc` → `date(…)`.
6. Le storyboard notait une coupe à 24,5 s là où l'original clique « retour » puis le crayon (QA M1) : vérifier chaque « coupe » du storyboard sur l'original à 4 i/s.

### Écarts connus de la vidéo livrée
Pas de face cam (ni bulle, ni plein cadre : animation française à la place) ; noms FR des questions et tableaux de bord, colonnes et tables en anglais (`ACCOUNTS`, `PLAN`, `CREATED_AT`), collection « Examples » ; filtres « Texte » / « Date » en démo 1 (libellés par défaut de la 0.65, l'original : « Text » / « All Options »), renommés « Plan » / « Date de création » hors champ comme dans l'original ; reconnexions de cartes après « Mois et année » et « Date unique » (étapes en plus, rapides) ; `date(created_at)` au lieu de `cast(created_at as date)` (SQLite) ; date choisie 18 novembre 2026 (données décalées 2020-2031) ; « Affichage des 2,000 lignes premiers » (traduction Metabase) ; curseur flèche (et non texte) sur l'éditeur SQL ; cartes de tableau de bord en demi-largeur (taille par défaut de la 0.65).
## 44. « New in Metabase 57: Parameters in SQL snippets » (047, 48 s) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/Paramètres dans les extraits SQL - FR (doublage Clémence).mp4`, 48,1 s (= original), 1080p, 30 i/s, -16,1 LUFS, voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (demande de l'utilisateur ; `sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.2** (fr), glossaire `i18n/metabase-v0.65.6.2/`.
Consignes particulières respectées : ni abonnement, ni pouce, ni chaîne, ni tutoriel « en description », **ni mention de version ou de nouveauté** (les deux premières phrases « Metabase has had… Now, in Metabase version 57, you can… » deviennent « Metabase propose des paramètres SQL et des extraits SQL. Et les deux se combinent : un extrait SQL peut contenir des paramètres. ») — vérifié par le QA sur la transcription `medium`. Motion design de l'original (écran de fin « Thanks for watching! / Subscribe ») **répliqué** aux mêmes instants : balayage bleu, carte, disque, robot qui monte, bulle « Merci de votre attention ! », « Extraits SQL » manuscrit + flèche au lieu de « Subscribe » ; les emplacements vides (écran de fin YouTube) contiennent la capture réelle de l'écran FR final et l'icône d'extrait de code de Metabase.

L'original (0.57, plein cadre, face cam en bulle) : un extrait « categories and time » (`WHERE {{category_name}}` / `GROUP BY category, {{time_grouping}}`) inséré par clic dans une question SQL, typage des deux variables (Filtre de champ → Products.Category ; Regroupement temporel → Products.Created At), widgets Doohickey + Week, 40 lignes. Aucun zoom, aucune frappe.

### Temps par phase (horloge murale, 20/11/2026, départ ≈ 10:31 UTC = lecture des consignes)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes (CLAUDE, PROCÉDURE, PIÈGES, MODÈLES, ENVIRONNEMENT, RETEX §41-42), vérification de `main` (pas de doublon 047), vidéo par Git LFS, dossier du projet, `installer.sh` | principal (Opus 5.5, effort de la session, non réglé par l'agent) | ~3 min (→ 10:34:23) | 0:03 |
| Analyse : planches, transcription `small.en`, faux zoom écarté (glissement de la face cam), `fenetre_ref` plein cadre, 6 phrases, 31 actions à 4 i/s, contenu exact de l'extrait et réglages des variables, écran de fin décrit (positions, couleurs, instants) | **Analyse** (Sonnet 5.5, `medium`) | 4 min (10:34:50 → 10:38:50) | 0:08 |
| En parallèle : Metabase 0.65.6.2 (miroir), configuration FR ; test par `/api/dataset` : la base d'exemple SQLite suffit (Doohickey + Semaine = 40 lignes) ; `preparer_donnees.py` (question + extrait) ; 3 explorations `--debug` (panneau des extraits, insertion, chevron) | principal | ~10 min (10:35 → 10:45) | — |
| Scénario : 7 scènes, échelle mesurée (viewport 1333×750), 2 essais `--debug` (chevron de l'extrait), TERMINÉ ×2 dont le passage `--explore` → `contexte_ecran.py` | principal | ~6 min (10:40 → 10:46) | 0:15 |
| Écran de fin en motion design (iframe `page.route` par-dessus Metabase, instants relevés image par image, 3 `--debug` + 2 courtes prises sur son propre écran `:99`) | **Scénario par scène** (Opus 5.5, `xhigh`) | 19 min 15 (10:40 → 10:59, en parallèle) | — |
| Traduction voyante : 8 répliques (phrase 16,04 découpée sur les clics 19,5 et 22,3), 8 sous-titres, 0 bloquant ; relecture (aucune retouche) | **Traducteur voyant** (Opus 5.5, `high`) | 2 min 27 (10:46 → 10:48:30) | 0:18 |
| En parallèle : prise d'essai sur l'écran `:98` (retard max 2,7 s), rendu partiel 11-34 s | principal | ~5 min | — |
| Voix : test réplique 1, 7 autres en une passe, assemblage (décalage max 0,10 s), transcription `medium`, LUFS | **Voix** (Haiku 5.5, `low`) | 1 min 14 (10:48:40 → 10:49:55) | 0:19 |
| Attente de l'écran de fin, `--debug` complet, prise 1, rendu complet (87 s sur 4 cœurs) | principal | ~13 min (10:50 → 11:02:40) | **0:32 (première version livrable)** |
| Contrôle qualité : 17 actions mesurées à 10 i/s dans les deux vidéos (écart max 0,3 s), artefacts, voix `medium`, consignes | **QA** (Opus 5.5, `high`) | 4 min 37 (11:03 → 11:08) | 0:37 |
| Corrections QA (liste « Champ à associer » vide ouverte seule par la 0.65 → Échap + clic ; 2ᵉ liste ouverte après la réplique ; glisser de sélection 0,4 s ; approche des widgets ; survol Minute → Jour → Semaine), 3 essais `--debug`, prise 2, rendu (90 s), contrôle à 10 i/s | principal | 6 min (11:08 → 11:14) | 0:43 |
| README du projet, ligne `videos_fr/README.md`, RETEX, PIÈGES v37, commit, push sur la branche puis sur `main` | principal | ~5 min | **≈ 48 min** |

Modèle et effort réellement utilisés : principal Opus 5.5 (effort de la session, non réglé par l'agent) ; Analyse **Sonnet 5.5 `medium`** ; Écran de fin (« scénario par scène ») **Opus 5.5 `xhigh`** ; Traducteur voyant **Opus 5.5 `high`** ; Voix **Haiku 5.5 `low`** ; QA **Opus 5.5 `high`** (paramètres `model` et `effort` de l'outil Agent, `subagent_type: general-purpose`). Le scénario Metabase (une seule question éditée en continu) n'a pas été découpé ; seule l'animation de fin, indépendante, a été déléguée dès l'arrivée du storyboard.

Tokens des sous-agents : Analyse 163 k ; Écran de fin 284 k ; Traducteur 119 k ; Voix 87 k ; QA 157 k.
ElevenLabs : 8 répliques en une prise, aucune régénération, ≈ 480 caractères ; compteur **66 564 / 131 000** identique avant et après (compteur en retard, comme en v22 / v33).

### Ce qui a marché
- **Vidéo courte, chemin critique court** : l'animation de fin (la tâche la plus longue, 19 min) déléguée en parallèle du scénario, de la traduction et de la voix ; première version livrable à 32 min.
- **Tester la requête finale par l'API avant de copier la base** : la base d'exemple SQLite suffisait ici (pas de `date_trunc` dans le SQL de l'original), soit environ 5 min gagnées par rapport à 042 et 043.
- **Échelle d'un original plein cadre** mesurée sur une seule ligne d'interface (séparateur de l'en-tête) : les panneaux tombent au même endroit que dans l'original (panneau de droite à x = 1388 px dans les deux).
- **Iframe d'animation par-dessus la vraie page** : le balayage recouvre l'écran Metabase FR réel, sans coupe ni capture figée.
- Un écran virtuel par agent (`:98` principal, `:99` animation) : les deux prises en parallèle ne se gênent pas.

### Problèmes nouveaux (voir PIÈGES « Ajouts v38 »)
1. Liste « Champ à associer » ouverte seule par la 0.65 mais **vide** : le clic minuté la refermait (clignotement vu par le QA).
2. 2ᵉ liste ouverte vers le haut (panneau au bout du défilement) : elle cachait le type cité par la voix.
3. Extrait de code : un clic sur le nom l'insère, le contenu s'affiche par le chevron.
4. Échelle et format d'un original plein cadre.

### Reste imparfait
Pas de face cam ; résultat de départ d'une seule ligne (l'original montre plusieurs lignes Gizmo d'une exécution précédente) ; « Champ à associer » ouvert par un clic 0,5 s après l'original (18,6 au lieu de 18,05) et, pour le regroupement temporel, à 24,75 au lieu de 22,5 ; tables People, Orders, Products… (original alphabétique) ; infobulles « Category Name » / « Time Grouping » ≈ 0,2 s avant les clics ; curseur plus grand que celui de l'original ; pas d'infobulle sur le nom de l'extrait (15,8) ; bulle de fin plus large (texte FR plus long) ; données 2025-2028.

## 45. « New in Metabase 56: Select multiple values in SQL variables » (045, 1 min 14) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/Plusieurs valeurs dans les variables SQL - FR (doublage Clémence).mp4`, 74,0 s (= original), 1080p, 30 i/s, -16,4 LUFS, voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (demande de l'utilisateur ; `sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.2** (fr).
Consignes particulières respectées : aucune invitation à s'abonner, à regarder un tutoriel en description ni à mettre un pouce en l'air ; **aucune mention de version ni de nouveauté** (la 1ʳᵉ phrase « In Metabase version 56 we introduced… » devient « Voyons comment choisir plusieurs valeurs dans une variable SQL », et la carte de titre n'a pas de surtitre « Nouveau dans Metabase 56 », contrairement à la 032) ; « Subscribe » et sa flèche effacés de la carte de fin. L'original n'a **ni motion design ni schéma** (face cam plein cadre, bulle face cam, carte de fin YouTube) : rien d'autre à répliquer que la carte de titre et la carte de fin.

L'original : face cam plein cadre (0-9,4, fondu flou 9,4-9,8), puis une démo continue dans l'éditeur SQL (bulle face cam) : « New » → « SQL query », requête collée `SELECT * FROM PRODUCTS WHERE CATEGORY = ({{CATEGORY}})`, valeur « Widget » (54 lignes), infobulle de « Multiple values », « = » → « IN », ajout de « Gizmo » (105 lignes), 9 zooms ×1,766 ; carte de fin 63,7-74.

### Temps par phase (horloge murale, 20/11/2026, départ 10:33 UTC = première commande)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes, vérification de `main` et des branches (pas de doublon 045), vidéo par Git LFS, dossier du projet, `installer.sh` lancé | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 0 min 30 | 0:01 |
| Analyse : planches, transcription, `detecter_zooms` (0 zoom) → 9 zooms remesurés par SIFT (dont un à panoramique), 30 actions à 4 i/s, SQL exact (parenthèses autour de la variable), réglages de la variable, passages hors Metabase décrits (face cam, carte de fin animée) | **Analyse** (Sonnet 5.5, `medium`) | 8 min 49 | 0:10 |
| En parallèle : Metabase 0.65.6.2 (miroir, 1 min 30), configuration FR, glossaire, `preparer_donnees.py` (rien à créer : le SQL passe sur la base SQLite), instantané, exploration de l'éditeur SQL, carte de fin FR | principal | ~10 min | — |
| Scénario : une scène continue, échelle de l'interface mesurée (1:1, viewport 1440×846), 4 essais `--debug` (croix du panneau sans nom, radio au nom composé, champ du widget en `combobox`), TERMINÉ ×2 dont un `--explore`, `contexte_ecran.py` | principal (Opus 5.5) | 5 min 06 | 0:15 |
| Traduction voyante : 21 répliques + 21 sous-titres, 0 bloquant ; relecture (« Je coche » → « Je choisis » pour un bouton radio) | **Traducteur voyant** (Opus 5.5, `high`) | 2 min 08 | 0:18 |
| En parallèle : prise 1, rendu d'essai complet (3 min), planches EN/FR à 20 instants : panneau « Référence des données » ouvert, fondu de fin 0,35 s trop tôt | principal | 5 min | 0:22 |
| Voix : test sur la réplique 1, 20 autres en une passe, assemblage, transcription `medium`, LUFS | **Voix** (Haiku 5.5, `low`) | 2 min 29 | — |
| Corrections (panneau « Référence des données » refermé, invite d'IA de l'éditeur vide masquée, fondu de fin), prises 2 et 3, rendu complet avec la voix (3 min 10) | principal | 7 min | **0:30 (première version livrable)** |
| Contrôle qualité : 15 actions mesurées dans les deux vidéos (toutes à ±0,4 s), 9 zooms, artefacts, voix transcrite, volume ; verdict « livrable », 6 écarts mineurs | **QA** (Opus 5.5, `high`) | 6 min 08 | 0:36 |
| Corrections QA : flash du panneau au collage (3 images), ancre du panneau à 20,25, sorties des zooms 3, 5, 9 avancées de 0,25 s, rendu sans flou de mouvement (zooms nets dans l'original), défilement du tableau 32,75-33,55, clic du radio plus haut, carte de titre sur deux lignes ; sonde du DOM, prises 4 et 5, rendus partiels, rendu final (3 min 02) | principal | 9 min | 0:45 |
| README du projet, ligne `videos_fr/README.md`, RETEX, PIÈGES v39, commit, push sur la branche puis fusion sur `main` (conflit avec la livraison 047 parallèle : §45 et v39) | principal | ~5 min | **≈ 0 h 50** |

Modèle et effort réellement utilisés : principal Opus 5.5 (effort de la session, non réglé par l'agent) ; Analyse **Sonnet 5.5 `medium`** ; Traducteur voyant **Opus 5.5 `high`** ; Voix **Haiku 5.5 `low`** ; QA **Opus 5.5 `high`** (paramètres `model` et `effort` de l'outil Agent, `subagent_type: general-purpose`). Pas de sous-agent de scénario (vidéo courte, une seule question éditée en continu).

Tokens des sous-agents : Analyse 248 k ; Traducteur 114 k ; Voix 86 k ; QA 166 k.
ElevenLabs : 21 répliques en une prise, aucune régénération (≈ 640 caractères) ; compteur **66 777 / 131 000 avant et juste après** (mise à jour différée, comme en v22 : à vérifier sur le tableau de bord).

### Ce qui a marché
- **Pas de PostgreSQL cette fois** : le SQL de l'original (`=` puis `IN (…)`) est du SQL standard, la base d'exemple SQLite de la 0.65 le passe tel quel, avec les **colonnes en majuscules** de l'original et exactement les mêmes nombres de lignes (54 Widget, 105 Widget + Gizmo). Vérifier par `/api/dataset` avant de recopier la base.
- La fonction de la 56 existe telle quelle en 0.65 FR : « Les gens peuvent choisir » → « Plusieurs valeurs » / « Une seule valeur », infobulle IN traduite, fenêtre du widget avec pastilles (« Widget × », « Saisir du texte », « Mettre à jour le filtre »), widget « Category: 2 sélections ». Le scénario suit le storyboard sans adaptation de parcours.
- **Échelle de l'interface mesurée sur l'image** (espacement des lignes de l'éditeur, écart entre « New question » et la barre « Sample Database ») : 1 px de l'original = 1 px CSS, d'où un viewport 1440×846 pour une fenêtre de 1447 px, au lieu des 1600×940 proposés d'après le seul rapport largeur/hauteur. Les zooms en point fixe de l'original tombent alors juste.
- Rendu `--sans-flou` : les zooms de l'original sont nets.

### Problèmes nouveaux (voir PIÈGES « Ajouts v39 »)
1. Le panneau « Variables et paramètres » s'ouvre **dès le collage** d'une balise `{{…}}` (l'original l'ouvre 6,6 s plus tard) ; pas de croix nommée ; c'est un `<aside data-testid="sidebar-right">` dont le rôle `complementary` est implicite (un sélecteur CSS `[role=complementary]` ne le trouve pas) : 3 images de flash au collage, vues par le QA.
2. Radio « Plusieurs valeurs » au nom accessible composé (« Les gens peuvent choisir Plusieurs valeurs info icon Une seule valeur ») ; infobulle de l'icône (i) sans rôle `tooltip` ; champ de la fenêtre du widget multi-valeurs = `combobox` « Saisir du texte ».
3. Éditeur SQL vide : invite de génération par l'IA (« … pour faire générer du SQL pour vous ») ; menu « Nouveau » avec « Exploration IA » et « Document » ; panneau « Référence des données » ouvert avec l'éditeur (prise seulement).
4. Défilement rapide du tableau (aller-retour en 0,8 s pendant un zoom) absent du storyboard, vu par le QA.

### Reste imparfait
Pas de face cam ni de bulle (voulu) ; zones blanches de la carte de fin (emplacements des liens YouTube de l'original) gardées vides ; dates au format Metabase (« février 7, 2028, 8:26 AM ») et décalées de +3 ans ; « Category » (libellé du widget, nom de la variable de l'original) en anglais ; accueil « Salut, Matthew » (formule aléatoire de la 0.65) ; panneau des variables visible 0,4 s plus tard que l'original pendant la sortie du zoom 2 ; compteur de crédits ElevenLabs non confirmé.


## 46. « New in Metabase 56: Joins with custom expressions » (048, 1 min 18) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/Jointures avec des expressions personnalisées - FR (doublage Clémence).mp4`, 78,0 s (= original), 1080p, 30 i/s, -16,3 LUFS, voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (demande de l'utilisateur ; `sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.2** (fr).
Consignes particulières respectées : aucune invitation à s'abonner, à regarder un tutoriel en description ni à mettre un pouce (« Subscribe » effacé de la carte de fin) ; **aucune mention de version ni de nouveauté** (« In Metabase version 56 we introduce joins with custom expressions » → « Voyons comment faire des jointures avec des expressions personnalisées. » ; carte de titre **sans** surtitre « Nouveau dans Metabase 56 ») ; motion design de l'original répliqué : il n'y en a pas pendant la démo (analyse : aucun titre, flèche ni surlignage) ; seuls la face cam plein cadre (→ carte de titre FR, même style que la série) et la carte de fin (→ refaite en français sur le fond de l'original) sont repris.

L'original : face cam plein cadre 0-6,65 s, puis démo continue avec bulle face cam : Nouveau → Question → Accounts → jointure avec People → condition par **expression personnalisée** des deux côtés (constante « 1 = 1 »), puis « 1 = People.Name », puis `concat([First Name], " ", [Last Name]) = People.Name` collée, « Update », aperçu ; 8 zooms ×1,767 ; carte de fin muette 67,6-77,5 s.

### Temps par phase (horloge murale, 20/11/2026, départ 10:34 UTC = lecture des consignes)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes, vérification de `main` (pas de doublon 048), vidéo par Git LFS, dossier du projet, `installer.sh` | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 1 min | 0:01 |
| Analyse : planches, transcription, `detecter_zooms` (0 zoom, fenêtre fausse) → 8 zooms remesurés par SIFT, fenêtre 1446×849 mesurée, 29 actions à 4 i/s, formule lue sur l'image, carte de fin décrite | **Analyse** (Sonnet 5.5, `medium`) | 12 min 50 | 0:14 |
| En parallèle : Metabase (image déjà présente, 3 min), configuration FR, glossaire 0.65.6.2, vérification de la jointure par l'API (SQLite : OK), instantané, 5 explorations de l'éditeur de jointure 0.65, carte de fin FR | principal | ~13 min | — |
| Scénario minuté : 2 essais `--debug` (Échap qui fermait l'éditeur), 2 TERMINÉ `--debug --explore` | principal | 6 min | 0:20 |
| `contexte_ecran.py` puis traduction voyante : 18 répliques + 18 sous-titres, 0 bloquant ; relecture (aucune retouche) | **Traducteur voyant** (Opus 5.5, `high`) | 3 min 22 | 0:25 |
| En parallèle : prise 1 (69 s, retard max 0,96 s), carte de titre, rendus d'essai de deux passages | principal | — | — |
| Voix : test sur la réplique 1, 17 autres en une passe, assemblage, transcription `medium`, LUFS | **Voix** (Haiku 5.5, `low`) | 2 min 17 | 0:28 |
| Rendu complet v1 (`rendu_parallele.py`) | principal | 3 min 22 | 0:35 |
| Contrôle qualité : 20 actions mesurées à 10-30 i/s dans les deux vidéos, zooms, voix `medium`, volume | **QA** (Opus 5.5, `high`) | 5 min 16 | **0:40 (première version livrable)** |
| Corrections QA (puce gauche −0,45 s, retour −0,5 s, Name −0,35 s, 3ᵉ « Expression personnalisée » +0,45 s, défilement du zoom 7, éditeur vidé avant le collage, clips 08-09 avancés), `--debug`, prise 2, réassemblage, rendu v2, contrôle par paires d'images EN/FR | principal | 7 min | 0:47 |
| README du projet, ligne `videos_fr/README.md`, RETEX, PIÈGES v40, commit, push sur la branche puis sur `main` | principal | ~7 min | **≈ 0 h 55** |

Modèle et effort réellement utilisés : principal Opus 5.5 (effort de la session, non réglé par l'agent) ; Analyse **Sonnet 5.5 `medium`** ; Traducteur voyant **Opus 5.5 `high`** ; Voix **Haiku 5.5 `low`** ; QA **Opus 5.5 `high`** (paramètres `model` et `effort` de l'outil Agent, `subagent_type: general-purpose`). Pas de sous-agent de scénario (vidéo courte, une seule scène dont chaque étape dépend de la précédente).

Tokens des sous-agents : Analyse 222 k ; Traducteur 135 k ; Voix 89 k ; QA 201 k.
ElevenLabs : 18 répliques en une prise (755 caractères lus), aucune régénération ; compteur 67 351 → 68 056 (+705, relevé 20 min après la génération : le compteur est mis à jour en différé) sur 131 000 (offre Creator).

### Ce qui a marché
- **L'interface 0.65 de la condition de jointure est celle de l'original** : listes de colonnes ouvertes d'office, « Expression personnalisée » en bas de liste, éditeur avec flèche de retour, puce « 1 = 1 », « Mettre à jour » (= « Update »), ▶ « Aperçu » de l'étape. Toute la démo est rejouée réellement, sans contournement ; la base d'exemple **SQLite** accepte `concat` dans la condition (vérifié par l'API avant d'écrire le scénario : 2 000 lignes appariées).
- Échelle d'interface mesurée par l'Analyse (bouton « New » 36 px, « Visualize » 40 px dans une fenêtre de 1446 px) → viewport 1450×851 : la mise en page FR se superpose à celle de l'original, et les zooms `"auto"` en point fixe (curseur) cadrent juste du premier coup, sauf un (5ᵉ, puce « 1 = 1 » : point fixe de l'original converti en px CSS).
- Le texte de l'éditeur est **vérifié dans le scénario** après chaque saisie (`verifier()`) : un essai échoue au lieu de filmer une formule fausse.
- Chemin critique court : l'exploration de l'éditeur pendant l'analyse, la traduction pendant la prise 1, la voix pendant les rendus d'essai.

### Problèmes nouveaux (voir PIÈGES « Ajouts v40 »)
1. Entrée = retour à la ligne dans l'éditeur d'expression de la jointure : validation par « Terminé » / « Mettre à jour ».
2. Échap ferme tout l'éditeur d'expression.
3. Éditeur rouvert depuis la liste encore rempli de l'ancienne expression.
4. Instants de clic du storyboard 0,4-0,6 s trop tard sur deux clics enchaînés (relevés par le QA).
5. Une réplique 1,7 s après son geste, rattrapée en déplaçant deux clips déjà payés.

### Reste imparfait
Pas de face cam ni de bulle (voulu) ; mini-menu « Sample Database » → table au lieu des fenêtres « Pick your starting data » / « Pick data to join » (étape en plus, faite vite) ; accueil « Salut, Metabot » au lieu de « Greetings, Matthew » ; carte de fin en fondu au lieu de la coupe au noir ; pas de défilement de la page à l'affichage de l'aperçu (l'original masque « Filtre » / « Résumer ») ; silence de 3 s sur la carte de titre (l'original parle jusqu'à 6,3 s) ; défilement de la liste ≈ 0,3 s tôt à 49 s ; bouton « Mettre à jour » au bord droit du 8ᵉ zoom (caché par la bulle dans l'original).
> **Déc. 2026** : vidéo remontée sans la démo de la constante « 1 = 1 » (52,2 s), voir §98.

## 47. « New in Metabase 56: Time grouping parameters in SQL » (046, 1 min 08) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/Paramètres de regroupement temporel en SQL - FR (doublage Clémence).mp4`, 67,83 s (= original, à une image près), 1080p, 30 i/s, -16,4 LUFS, voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (demande de l'utilisateur ; `sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.2** (fr).
Consignes particulières respectées (vérifiées par le QA sur la transcription `medium`) : ni abonnement, ni tutoriel en description, ni pouce ; **aucune mention de version ni de nouveauté** (« In Metabase version 56 we introduced… » → « Voyons les paramètres de regroupement temporel dans une requête SQL ») ; le **motion design existant est répliqué** : carte de fin de l'original refaite en français (titre réécrit, « Subscribe » effacé, disque et vignette vides de l'original illustrés par le logo de points et une image réelle de la démo FR, même transition noir → fond clair → éléments en fondu) ; face cam d'ouverture remplacée par une carte de titre (capture réelle du widget « Date » ouvert).

L'original (0.56, face cam 0-6,4 s puis démo avec bulle) : nouvelle requête SQL collée (`SELECT count(*), {{date}} FROM products GROUP BY {{date}}`), variable « date » Text → Time grouping → Products.Created At, widget Year → exécution → Visualization → Line, puis Quarter et Month. 9 zooms (dont un panoramique), carte de fin YouTube.

### Temps par phase (horloge murale, 20/11/2026, départ 10:33:38 UTC = première commande)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes (CLAUDE, PROCÉDURE, PIÈGES, MODÈLES, ENVIRONNEMENT), vérification de `main` (pas de doublon 046), vidéo par Git LFS, dossier du projet, `installer.sh` lancé | principal (Opus 5.5, effort de la session, non réglé par l'agent) | ~1 min (→ 10:34:10) | 0:01 |
| Analyse : planches, transcription `small.en`, `detecter_zooms` (0 zoom, fenêtre fausse) → 9 zooms par SIFT, `fenetre_ref` mesurée, 21 phrases, actions relevées à 10 i/s, SQL exact, réglages, carte de fin décrite | **Analyse** (Sonnet 5.5, `medium`) | 10 min 31 (10:34:10 → 10:44:40) | 0:11 |
| En parallèle : image Metabase (miroir), configuration FR ; essai du regroupement temporel sur SQLite (**texte**, pas de courbe) → copie PostgreSQL (préparation de 043 reprise) ; instantané ; 3 explorations `--debug --explore` de l'éditeur SQL 0.65 | principal | ~10 min (10:34 → 10:44) | — |
| Scénario : viewport à l'échelle de l'original (1446×848), config des zooms, `scenes.js` (5 scènes), 3 essais `--debug` (ligne vide finale, masquage IA après la coupe, « Terminé »), TERMINÉ ×2 dont le passage `--explore` ; `contexte_ecran.py` | principal | 6 min (10:45 → 10:51) | 0:18 |
| Traduction voyante : 19 répliques + 22 sous-titres, 0 bloquant ; relecture (aucune retouche) | **Traducteur voyant** (Opus 5.5, `high`) | 2 min 31 (10:51:15 → 10:53:46) | 0:20 |
| En parallèle : prise 1 (retard max 2,1 s), carte de fin FR (`carte_fin.py`, 2 versions), rendu d'essai 0-20 s (2 min 50) et comparaison | principal | 6 min (10:51:36 → 10:57) | — |
| Voix : test réplique 1, 18 autres en une passe, assemblage (décalage max 0,27 s), transcription `medium`, LUFS | **Voix** (Haiku 5.5, `low`) | 5 min 15 (10:57:00 → 11:02:15) | 0:29 |
| En parallèle : rendu complet sans voix (4 min 15), contrôle des 9 zooms par paires d'images, transition de fin refaite (noir, fond clair, carte) | principal | 6 min (10:57:45 → 11:03) | — |
| Rendu final avec la voix (3 min 19) | principal | 3 min 20 (11:03:07 → 11:06:26) | **0:33 (première version livrable)** |
| Contrôle qualité : clics mesurés dans les deux vidéos (effet visible, 10-30 i/s), 9 zooms, artefacts, voix `medium`, consignes, cartes | **QA** (Opus 5.5, `high`) | 9 min 11 (11:07 → 11:16:15) | 0:43 |
| Corrections QA : 8 clics avancés de 0,15-0,35 s (44-55 s, widget 34,65), survol court du widget (infobulle « Date »), ancre de l'éditeur après la liste des tables, ligne vide retirée (`Delete`), entrées des zooms 1/2/3/5/6 avancées de 0,2 s, fondu d'intro 0,25 s ; 2 essais `--debug`, prise 2, carte de fin régénérée, rendu final (3 min 9), contrôle par paires d'images | principal | 7 min (11:16:15 → 11:23) | 0:50 |
| README du projet, ligne `videos_fr/README.md`, RETEX, PIÈGES v41, commit, push sur la branche puis sur `main` | principal | ~5 min (en partie pendant les rendus) | **≈ 0 h 55** |

Modèle et effort réellement utilisés : principal Opus 5.5 (effort de la session, non réglé par l'agent) ; Analyse **Sonnet 5.5 `medium`** ; Traducteur voyant **Opus 5.5 `high`** ; Voix **Haiku 5.5 `low`** ; QA **Opus 5.5 `high`** (paramètres `model` et `effort` de l'outil Agent, `subagent_type: general-purpose`). Pas de sous-agent de scénario : vidéo courte, une seule question SQL éditée en continu.

Tokens des sous-agents : Analyse 198 k ; Traducteur 135 k ; Voix 88 k ; QA 196 k.
ElevenLabs : 19 répliques en une prise, aucune régénération ; ≈ 670 caractères ; compteur **67 671** sur 131 000 après la génération (valeur avant non relevée par le sous-agent).
Incident : le sous-agent Voix a tenté par erreur un appel `interrupt_session` sans rapport avec sa tâche ; refusé par le classifieur de permissions, sans effet.

### Ce qui a marché
- **Tester le type renvoyé** par la fonction filmée (`/api/dataset`, `base_type`) avant d'écrire le scénario : la base SQLite de la 0.65 rendait le regroupement temporel en texte ; la copie PostgreSQL de 043 (générique) a réglé le problème en 2 min.
- **Viewport à l'échelle de l'original** (panneau de 358 px ≈ 354 px CSS) : tous les zooms de l'original (points fixes SIFT convertis par simple translation) tombent sur les mêmes éléments, sans recentrage.
- La fonction 0.56 existe telle quelle en 0.65 FR : même liste auto-ouverte du champ à associer, même widget, même exécution manuelle. Le scénario n'a demandé que 3 essais.
- Carte de fin : réutiliser le fond de l'original (dessin au trait) et **remplir ses emplacements vides** (disque, vignette) donne une fin française soignée sans invitation à s'abonner.
- Rendu sans voix lancé pendant la génération de la voix : les zooms sont contrôlés avant que la voix soit prête, puis le rendu final ne prend que 3 min.

### Problèmes nouveaux (voir PIÈGES « Ajouts v41 »)
1. Regroupement temporel en texte sur SQLite → PostgreSQL.
2. Base d'exemple SQLite recréée à chaque démarrage de Metabase (deux bases dans l'éditeur) → supprimée à chaque `--reset`.
3. Collage de la requête (`insertText`) et saut de ligne déjà présent après le curseur.
4. Observateur de masquage (IA) perdu après un `goto`.
5. Carte de fin claire sur fond bleu : cartes empilées noir → fond clair → carte.
6. Instants `t_clic` du storyboard 0,25-0,35 s trop tard sur une série de clics (relevé sur l'effet visible par le QA).

### Reste imparfait
Pas de face cam ni de bulle (voulu) ; noms de colonnes `count` / `date_trunc` (PostgreSQL) au lieu de `COUNT(*)` / `DATE_TRUNC(YEAR, PUBLIC.PRODUCTS.CREATED_AT)` ; champ « Alias de table et de champ » en plus ; dates au format Metabase (« janvier 1, 2025, 12:00 AM ») ; données 2025-2028 ; voix « trimestre » et « mois » ≈ 0,4 s avant le clic ; message « Pour exécuter votre code… » hors du zoom 2 (éditeur FR plus haut) ; entrées de zoom à vitesse régulière (l'original démarre vite) ; vignette de la carte de fin avec le curseur visible.
## 48. « New in Metabase 56: Reference already defined aggregations » (049, 1 min 36) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/Référencer des agrégations déjà définies - FR (doublage Clémence).mp4`, 96,2 s (= original), 1080p, 30 i/s, -16,0 LUFS, voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (demande de l'utilisateur ; `sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.2** (fr).
Consignes particulières respectées : la voix ne parle ni d'abonnement, ni de tutoriel en description, ni de pouce, ni de **nouvelle version** (« That changes in version 56 » supprimée, « … in Metabase 56 » → « Voilà comment réutiliser vos agrégations… », « up until now you couldn't » omis ; la carte de titre ne dit pas non plus « Nouveau dans Metabase 56 », contrairement à 032) ; le seul habillage animé de l'original, la **carte de fin** (fond, cadres, robot, bulle), est refait en français et en 3 temps comme l'original, « Subscribe » effacé. L'intro (face cam sans incrustation) devient une carte de titre FR.

L'original : face cam plein cadre (0-10,1), puis démo continue dans l'éditeur de requête (bulle face cam) : Somme de Total par mois, 2ᵉ niveau « Max de Somme de Total » par année (liste « Summaries »), suppression de cette étape, colonne personnalisée `case([Sum of Total] > 5000, "Great month", "meh")` nommée « Assessment », aperçu.

### Temps par phase (horloge murale, 20/11/2026, départ 10:34 UTC = lecture des consignes)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes, vérification de `main` (pas de doublon 049), vidéo par Git LFS, dossier du projet, `installer.sh` | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 2 min | 0:02 |
| Analyse : planches, transcription, `detecter_zooms` (0 zoom, faux) → 3 zooms ×1,732 remesurés par SIFT avec 9 étapes de panoramique, 10 phrases, 56 actions à 4 i/s, saisie de l'expression caractère par caractère, carte de fin décrite | **Analyse** (Sonnet 5.5, `medium`) | 15 min 7 | 0:17 |
| En parallèle : Metabase 0.65.6.2 (image déjà en cache), configuration FR, glossaire, `preparer_donnees.py` (aucun objet), 3 explorations de l'éditeur de requête 0.65, carte de fin FR (`carte_fin.py`, repris de 032) | principal | ~15 min | — |
| Scénario : 4 essais `--debug` (croix de l'aperçu sans nom, viewport trop bas pour l'éditeur d'expression), TERMINÉ ×2 | principal | 8 min 30 | 0:26 |
| Traduction voyante : 20 répliques + 21 sous-titres, 0 bloquant ; relecture (aucune retouche) | **Traducteur voyant** (Opus 5.5, `high`) | 3 min 18 | 0:29 |
| En parallèle : prise 1 (1 min 30, retard max 0,5 s), montage (carte de titre, zooms « auto » à étapes, cartes de fin), rendu d'essai 0-30 s comparé image par image | principal | 6 min | 0:32 |
| Voix : test sur la réplique 1, 19 autres en une passe, assemblage (décalage max 0,10 s), transcription `medium`, LUFS | **Voix** (Haiku 5.5, `low`) | 2 min 23 | 0:34 |
| Rendu complet muet (4 min 24 sur 4 cœurs) puis voix ajoutée | principal | 5 min | **0:37 (première version livrable)** |
| Contrôle qualité : 23 clics mesurés dans les deux vidéos (aucun écart > 0,5 s), zooms, artefacts, voix `medium` | **QA** (Opus 5.5, `high`) | 6 min 13 | 0:43 |
| Corrections QA : bornage générique des points de zoom « auto » (`composer.py`, `zoom_auto_marge`), point fixe du zoom 3, défilement de l'aperçu final, survol de ▶ tenu à 43-44,5 s, carte de fin en 3 temps calée sur l'original ; essai `--debug`, prise 2, rendu final (3 min 36), contrôle par paires d'images EN/FR | principal | 7 min | 0:51 |
| README du projet, ligne `videos_fr/README.md`, RETEX, PIÈGES v42, commit, push sur la branche puis sur `main` | principal | ~8 min | **≈ 59 min** |

Modèle et effort réellement utilisés : principal Opus 5.5 (effort de la session, non réglé par l'agent) ; Analyse **Sonnet 5.5 `medium`** ; Traducteur voyant **Opus 5.5 `high`** ; Voix **Haiku 5.5 `low`** ; QA **Opus 5.5 `high`** (paramètres `model` et `effort` de l'outil Agent, `subagent_type: general-purpose`). Pas de sous-agent de scénario : vidéo courte, une seule question construite en continu.

Tokens des sous-agents : Analyse 359 k ; Traducteur 133 k ; Voix 92 k ; QA 162 k.
ElevenLabs : 20 répliques en une prise, aucune régénération ; compteur **67 671 → 68 056 (+385)** sur 131 000 (offre Creator).

### Ce qui a marché
- **Démo rejouée à l'identique** : l'éditeur de requête 0.65 a encore tout le parcours (« Synthèses » au 2ᵉ niveau, « Compartiment temporel » → « Année », colonne personnalisée sur une agrégation) ; la base d'exemple (SQLite) calcule `case` sur une agrégation d'étape précédente ; mêmes sommes mensuelles que l'original (+3 ans).
- **Expression tapée au tempo de l'original, caractère par caractère** (vrais événements clavier : parenthèses et guillemets fermés par l'éditeur, suggestion « Somme de Total » acceptée par Entrée) et **vérifiée** dans le scénario : bonne du premier coup.
- **Viewport choisi d'après l'échelle de l'interface** (bouton « Visualiser » mesuré dans l'original) puis agrandi au même rapport pour l'éditeur d'expression : au rendu, la mise en page FR se superpose presque à l'original.
- Zooms : instants et facteur de l'original, points fixes = curseur FR (« auto ») à chaque étape de panoramique, bornés au bord de la fenêtre : aucun point à mesurer à la main.
- Chemin critique court : rendu muet lancé pendant la voix, voix ajoutée ensuite sans re-rendu (`ffmpeg -c:v copy`).

### Problèmes nouveaux (voir PIÈGES « Ajouts v42 »)
1. Éditeur d'expression coupé en bas avec un viewport bas (popover qui ne se retourne pas).
2. Croix de l'« Aperçu » sans nom ; « Supprimer l’étape » avec apostrophe typographique.
3. Bande de fond visible pendant un zoom à point fixe « auto » près du bord → `zoom_auto_marge` (composer.py, générique, désactivé par défaut).
4. Défilement de l'aperçu final insuffisant (`scrollIntoViewIfNeeded`).
5. Fausse manœuvre de l'agent : `mv anchors.json /dev/null` a remplacé `/dev/null` par un fichier (réparé par `mknod`) et perdu les ancres de la prise livrée (pas d'`anchors_reference.json`).

### Reste imparfait
Pas de face cam ni de bulle (voulu) ; barre de navigation de Metabase 0.65 en haut de la fenêtre ; aide de `case` coupée en bas (section « Exemple ») ; 60 px de fond visibles au bord gauche pendant deux étapes du zoom 1 et deux du zoom 2 ; montants sans « USD » et au format anglais (« 1,265.72 ») ; dates « avril 2025 » (+3 ans) ; « Orders » et « Created At » dits « les commandes » / « date de commande » (noms de colonnes anglais à l'écran) ; robot et bulle de la carte de fin apparaissent ensemble (87,6-88,0) au lieu de 0,4 s d'écart.

## 49. « Year over year charts | Metabase tutorial » (050, 4 min 25) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/Graphiques d'une année sur l'autre - FR (doublage Clémence).mp4`, 265,3 s (= original), 1080p, 30 i/s, -16,3 LUFS, voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (demande de l'utilisateur ; `sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.2** (fr).
Consignes particulières respectées : la voix ne parle ni d'abonnement, ni de tutoriel ou de lien en description (les deux renvois de l'original, 26,8 s et 256 s, remplacés par une description de l'écran et « Et voici le résultat final. À bientôt ! »), ni de pouce, ni de version de Metabase. Seul habillage animé de l'original : l'**écran de fin** (coupe sèche, logo de points en fondu, noir final), refait à l'identique (motif du logo relevé sur l'original, `montage.fin_logo`). Pas de motion design ni de schéma dans l'original ; le sélecteur de fenêtres macOS (62,9-63,15) n'est pas recréé (interface système).

L'original : tableau de bord « Revenue performance » (tendance, tableau avec variation, barres d'une année sur l'autre) avec tour caméra, ouverture de la question, puis construction pas à pas dans l'éditeur de requête : Somme de Total par mois, agrégation `Offset(Sum([Total]), -1)` puis `-12`, filtre « cette année » **après** le résumé, graphique en barres, axe Y non séparé, série renommée, séries réordonnées.

### Temps par phase (horloge murale, 20/11/2026, départ 12:07 UTC = lecture des consignes)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Choix de la vidéo (sessions en cours vérifiées : une session parallèle interrompue, 050 libre), lecture des consignes, vidéo par Git LFS, dossier, `installer.sh` | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 2 min | 0:02 |
| Analyse : planches, transcription, `detecter_zooms` (7 zooms) remesurés par SIFT (4 paliers pour le tour du tableau de bord), 106 fragments, 74 actions, objets existants décrits | **Analyse** (Sonnet 5.5, `medium`) | 18 min 24 | 0:21 |
| En parallèle : Metabase 0.65.6.2 (image en cache), configuration FR, glossaire, `preparer_donnees.py` (collection, tableau de bord à 3 cartes, Offset par API ; mêmes valeurs que l'original à +3 ans), instantané | principal | ~18 min | — |
| Scénario : 16 essais `--debug --explore` (sélecteur de données 0.65, placeholders, champ du nom, bascule tableau, plage de dates relative, interrupteur, renommage), TERMINÉ ×2 | principal | 38 min | 1:03 |
| Traduction voyante : 38 répliques + 51 sous-titres, 0 bloquant | **Traducteur voyant** (Opus 5.5, `high`) | 7 min 21 | 1:11 |
| En parallèle : prise 1 (4 min 50), montage (zooms à étapes, écran de fin), rendu complet muet (8 min 27), comparaison `comparer.py` → bulle d'URL, infobulles, zoom de l'éditeur | principal | 22 min | — |
| Voix : test sur la réplique 1, 37 autres en une passe, assemblage (décalage max 0,06 s), transcription, LUFS | **Voix** (Haiku 5.5, `low`) | 3 min 38 | 1:15 |
| Prise 2, rendu complet avec voix (7 min 44) | principal | 13 min | 1:34 **(première version livrable)** |
| Contrôle qualité : ~35 clics mesurés dans les deux vidéos, zooms, artefacts, voix `medium` | **QA** (Opus 5.5, `high`) | 8 min 38 | 1:43 |
| Corrections QA (zoom 77-78,6, renommage +0,8 s, glisser -0,8 s, zoom de l'interrupteur, bulle d'URL du menu « Nouveau », curseur garé hors champ, infobulle de barre, noir final, réplique coupée à son silence et posée au clic « Actuel » : aucun crédit), prise 3, rendu ; noir final absent → option `fin_logo.noir` (composer.py), rendu final | principal | ~24 min | 2:07 |
| README du projet, ligne `videos_fr/README.md`, RETEX, PIÈGES v43, commit, push sur la branche puis sur `main` | principal | ~4 min (rédigés pendant les rendus) | **≈ 2 h 11** |

Modèle et effort réellement utilisés : principal Opus 5.5 (effort de la session, non réglé par l'agent) ; Analyse **Sonnet 5.5 `medium`** ; Traducteur voyant **Opus 5.5 `high`** ; Voix **Haiku 5.5 `low`** ; QA **Opus 5.5 `high`** (paramètres `model` et `effort` de l'outil Agent, `subagent_type: general-purpose`). Pas de sous-agent de scénario : une seule démonstration continue, mise au point par le principal.

Tokens des sous-agents : Analyse 331 k ; Traducteur 186 k ; Voix 90 k ; QA 189 k.
ElevenLabs : 38 répliques en une prise, aucune régénération (une réplique coupée en deux après coup) ; compteur **68 056 → 68 998 (+942)** sur 131 000 (offre Creator).

### Ce qui a marché
- **Mêmes chiffres que l'original** : la base d'exemple 0.65 est l'original + 3 ans au jour près (30 759,47 en avril 2029 = avril 2026 de l'original) ; `offset` en MBQL hérité (`["offset", {}, ["sum", …], -12]`) et filtre dans une 2ᵉ étape (`source-query`) recréent la question « YoY revenue » par l'API.
- **Saisie réelle de l'expression** `Offset(Sum([Total]), -1)` puis `-1` → `-12`, contrôlée dans le scénario ; frappe au tempo de l'original.
- **Coupe « changement de fenêtre »** : `goto` vers la question enregistrée, puis retour à une URL de carnet reconstruite et aperçu rouvert entre deux ancres.
- **Zooms** : tour du tableau de bord à 4 paliers avec points fixes calculés pour centrer chaque carte FR ; ailleurs curseur (`auto`) ou point relevé dans `anchors.json`.
- QA puis corrections ciblées : deux décalages de ~1 s corrigés dans le scénario, réplique en avance déplacée en découpant le clip déjà payé.

### Problèmes nouveaux (voir PIÈGES « Ajouts v43 »)
1. Sélecteur de données 0.65 sans « récents » (un clic de plus) ; libellés 0.65 (« Choisissez une fonction ou une métrique », « Donnez un nom à votre agrégation… », « Plage de dates relative… », « Séparer l'axe des ordonnées si nécessaire »).
2. 0.65 ne sépare pas l'axe Y de ce graphique (l'original oui) : geste gardé, la voix en fait une précaution.
3. Filtre « cette année » = 2026 : janvier-mars sans « Il y a 1 an » (données à partir d'avril 2025).
4. Attentes de graphique sur `svg path` « visibles » : 20 s perdues par graphique (retard de 19 s en prise 1, rattrapé au montage).
5. Bulles d'URL de Chrome sur le titre de carte et sur l'entrée « Question » du menu « Nouveau » (liens) : `href` retiré, navigation par `goto`.
6. Noir final de l'original impossible avec une carte : l'écran de fin (`fin_logo`) est posé par-dessus les cartes → option générique `montage.fin_logo.noir` (instant de la coupe au noir) ajoutée à `composer.py`.

### Reste imparfait
Pas de bulle face cam (voulu) ; série « Il y a 1 an » violette au lieu de rose dans la question construite (couleur automatique 0.65) ; axe Y jamais séparé, l'interrupteur ne change rien à l'image ; janvier-mars 2026 sans barre « Il y a 1 an » ; carte de tendance « avr. 2029 vs avr. 2028 » (dates futures de la base d'exemple) ; montants au format anglais (« 11,094.7 ») ; « Orders » / « Created At » dits « table des commandes » / « date de création » (noms anglais à l'écran) ; pas d'onglet « récents » dans le sélecteur de données ; la question ouverte depuis le tableau de bord n'a pas de flèche de retour (ouverte par `goto`).
## 50. « New in Metabase 59: Boxplot charts » (052, 1 min 19) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/Les boîtes à moustaches - FR (doublage Clémence).mp4`, 79,0 s (= original), 1080p, 30 i/s, -16,4 LUFS, voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (demande de l'utilisateur ; `sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.2** (fr).
Consignes particulières respectées : la voix ne parle ni d'abonnement, ni de tutoriel en description, ni de pouce, ni de **nouvelle version** (« Box plots are now in Metabase » → « Voici les boîtes à moustaches dans Metabase », « a new option for box plots » → « “Visualisation” propose la “Boîte à moustaches” ») ; le seul motion design de l'original, la **carte de fin**, est refait en français **avec son animation** (voile clair qui descend, paysage, emplacements et titre en fondu), « Subscribe » effacé, emplacements vides illustrés (logo de points, capture réelle de la démo FR).

L'original : fenêtre Metabase sur fond bleu, bulle face cam ; question ad hoc « Sum of Price by Category and Price » déjà en Box Plot : survol de la boîte Gizmo (infobulle quartiles), « Editor » (une métrique, deux dimensions, Price « Unbinned »), « Visualize », « Visualization » (vignette Box Plot), roue de la vignette → « Box Plot options » → « Display » → « Show values on data points ». Un seul zoom ×1,481 à panoramiques (18,97-35,3).

### Temps par phase (horloge murale, 20/11/2026, départ 14:05 UTC = lecture des consignes)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Choix de la vidéo (050 et 051 en cours dans d'autres sessions, une session parallèle interrompue sans travail), lecture des consignes, vidéo par Git LFS, dossier, `installer.sh` | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 1 min 22 | 0:01 |
| Analyse : planches, transcription, `detecter_zooms` (0 zoom, faux) → 1 zoom ×1,481 remesuré par SIFT avec ses panoramiques, 15 phrases, actions à 4-20 i/s, infobulle relevée, carte de fin décrite image par image | **Analyse** (Sonnet 5.5, `medium`) | 10 min 28 | 0:12 |
| En parallèle : Metabase 0.65.6.2 (image en cache), configuration FR, glossaire, `preparer_donnees.py` (Price en devise), 3 explorations (boîte à moustaches, réglages, sélecteur), carte de fin reprise de 046, instantané | principal | ~10 min | — |
| Scénario : 3 essais `--debug` (1 sélecteur ambigu), TERMINÉ ×2 | principal | 2 min 27 | 0:14 |
| Traduction voyante : 17 répliques + 17 sous-titres, 0 bloquant ; relecture : passage 53-61 s recalé sur l'original (moustaches dites dès 54 s), « Essayez-les » | **Traducteur voyant** (Opus 5.5, `high`) + principal | 4 min 05 + 40 s | 0:19 |
| En parallèle : prise 1 (1 min 15, retard max 0,9 s), carte de fin en calques animés, `revelation: "haut_bas"` (composer.py), zoom à étapes | principal | ~6 min | — |
| Voix : test sur la réplique 1, 16 autres en une passe, assemblage (décalage max 0,10 s), transcription `medium`, LUFS | **Voix** (Haiku 5.5, `low`) | 3 min 39 | 0:23 |
| En parallèle : rendus d'essai du zoom (15-41 s) et de la fin (68-79 s) comparés image par image → bande de fond au zoom de l'éditeur, point fixe explicite | principal | 3 min | — |
| Rendu complet avec voix (2 min 36) | principal | 3 min | **0:27 (première version livrable)** |
| Contrôle qualité : 10 effets mesurés dans les deux vidéos (tous à 0,1 s), zoom à 7 instants, artefacts, voix `medium` + `large-v3` | **QA** (Opus 5.5, `high`) | 5 min 02 | 0:32 |
| Corrections QA : approche de la boîte Gizmo hors de la moustache (infobulle 1,25 s trop tôt), sortie de l'infobulle, étape 3 du zoom avancée à 27,45, `zoom_courbe: "sortie"`, voile de fin plus lent ; prise 2, 3 ancres décalées de +0,25 s, rendu final (2 min 32), contrôle par paires d'images | principal | 7 min | 0:39 |
| README du projet, ligne `videos_fr/README.md`, RETEX, PIÈGES v44, fusion de `main`, commit, push sur la branche puis sur `main` | principal | ~6 min | **≈ 45 min** |

Modèle et effort réellement utilisés : principal Opus 5.5 (effort de la session, non réglé par l'agent) ; Analyse **Sonnet 5.5 `medium`** ; Traducteur voyant **Opus 5.5 `high`** ; Voix **Haiku 5.5 `low`** ; QA **Opus 5.5 `high`** (paramètres `model` et `effort` de l'outil Agent, `subagent_type: general-purpose`). Pas de sous-agent de scénario : vidéo courte, une seule question.

Tokens des sous-agents : Analyse 251 k ; Traducteur 132 k ; Voix 93 k ; QA 157 k.
ElevenLabs : 17 répliques en une prise, aucune régénération ; compteur **69 256 → 69 651 (+395)** sur 131 000 (offre Creator).

### Ce qui a marché
- **Fonction 0.59 présente telle quelle en 0.65 FR** : même question ad hoc (URL encodée, `display: "boxplot"`), mêmes boîtes et même valeur aberrante, **infobulle identique au centime** (Moustache supérieure 147,91 … Moustache inférieure 15,69), même panneau « Options Boîte à moustaches » et mêmes médianes affichées. Un seul réglage de données : Price en devise (`semantic_type: type/Currency`) pour retrouver « $180.00 ».
- **Barre de navigation masquée** (`[data-testid="app-bar"]`, CSSOM) : la fenêtre de l'original n'en a pas ; le cadrage FR se superpose presque à l'original, zooms compris.
- **Échelle de l'interface** prise sur la largeur du volet de réglages (416 px dans l'original pour 400 px CSS) plutôt que sur un bouton (libellés FR plus longs) : viewport 1510×803.
- **Carte de fin animée comme l'original**, en calques (`fin_uni`, `fin_fond`, `fin_elements`, `fin_titre`) et une option générique de `composer.py` (`revelation: "haut_bas"`, voile qui descend avec bord adouci) : rien d'autre à coder.
- Rendus d'essai du zoom et de la fin **pendant** la génération de la voix : la bande de fond du zoom de l'éditeur a été corrigée avant le premier rendu complet.

### Problèmes nouveaux (voir PIÈGES « Ajouts v44 »)
1. Infobulle de boîte à moustaches dès que le curseur touche la boîte **ou sa moustache** (1,25 s trop tôt) → approche à côté de la boîte.
2. Point fixe « auto » près du bord gauche : bande de fond de 60 px (marge `zoom_auto_marge`) alors que l'original n'en montre pas → point fixe explicite qui met le bord de la fenêtre juste hors champ.
3. Transition de fin en voile descendant → `revelation: "haut_bas"`.

### Reste imparfait
Pas de bulle face cam (voulu) ; titre d'axe « Somme de Price » (l'original : « Price ») et noms de colonnes anglais ; « Masquer les libellés qui se chevauchent » activé par défaut en 0.65 (désactivé dans l'original) ; la synthèse prononce « quartiles » [kaʁtil] (prononciation admise ; Whisper entend « cartilles ») ; curseur flèche (et non main) sur les boutons radio de l'onglet « Affichage » (0.65) ; vignette de la carte de fin avec le curseur visible.

## 51. « Sankey charts | Metabase tutorial » (051, 3 min 41) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/Les diagrammes de Sankey - FR (doublage Clémence).mp4`, 220,8 s (= original), 1080p, 30 i/s, -16,0 LUFS (crête -1,4 dBTP), voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (demande de l'utilisateur ; `sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.2** (fr).
Consignes particulières respectées : la voix ne parle ni d'abonnement, ni de tutoriel en description, ni de pouce, ni de nouvelle version ; la fin « I'll see you next time » devient « À bientôt ! ». Le **seul motion design** de l'original (aucun schéma, titre ni texte incrusté pendant 217,7 s) est le **logo de points qui s'assemble** sur la carte de fin : il est refait en animation (`fin_logo.animation: "assemblage"`, composer.py, générique) plutôt qu'en simple fondu.

L'original : fenêtre Metabase sur fond `#ECF5FA`, bulle face cam permanente ; Sankey « User flow » survolé → coupe vers « Category to source » → retour, tableau des données → coupe vers le modèle « User Page Views » (506 vues de pages) → Show Editor → Count by Referer Path and Page Path → barres → Sankey → réglages Data (Target, format de Count, suffixe « visits ») et Display (Edge color Target puis Gray, Align Right puis Justify, Show edge labels).

### Temps par phase (horloge murale, 20/11/2026, départ 13:55 UTC = lecture des consignes)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Choix de la vidéo (050 en cours dans une autre session, une session parallèle interrompue sans travail ; 051 libre sur toutes les branches), lecture des consignes, vidéo par Git LFS, dossier, `installer.sh` | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 2 min | 0:02 |
| Analyse : planches, transcription, `detecter_zooms` (3 zooms, fenêtre fausse, le 1ᵉʳ manqué) → 4 zooms remesurés par SIFT (dont un panoramique avec changement de facteur), 41 phrases, 74 actions à 4 i/s, données de l'original relevées (10 couples, 506 lignes), logo de fin décrit point par point | **Analyse** (Sonnet 5.5, `medium`) | 15 min 34 | 0:18 |
| En parallèle : Metabase 0.65.6.2 (image en cache), configuration FR, glossaire, PostgreSQL frère et `preparer_donnees.py` (modèle, 2 questions Sankey, 3ᵉ ajoutée après l'analyse), exploration des réglages du Sankey, instantané | principal | ~15 min | — |
| Scénario : 6 essais `--debug` (« + » de regroupement = `img`, valeur « Nombre » et non « Nombre de lignes », Échap ferme toute la fenêtre de format, interrupteur masqué, deux engrenages), TERMINÉ ×2 | principal | 14 min | 0:32 |
| Traduction voyante : 40 répliques + 54 sous-titres, 0 bloquant ; relecture (aucune retouche) | **Traducteur voyant** (Opus 5.5, `high`) | 4 min 16 | 0:36 |
| En parallèle : prise 1 (3 min 40, un survol à cible absente : 14 s de retard rattrapés), rendu d'essai 0-40 s comparé image par image, animation du logo (composer.py) réglée sur l'original, prise 2 | principal | ~16 min | — |
| Voix : test sur la réplique 1, 39 autres en une passe, assemblage (décalage max 0,10 s), transcription, LUFS | **Voix** (Haiku 5.5, `low`) | 3 min | 0:46 |
| Rendu complet avec voix (6 min sur 4 cœurs) | principal | 6 min | **0:56 (première version livrable)** |
| Contrôle qualité : planches, ~30 actions mesurées (écarts 0-0,3 s), zooms, survols, voix `medium`, fin image par image | **QA** (Opus 5.5, `high`) | 7 min 15 | 1:03 |
| Corrections QA (curseur garé sur Metabot au départ, liste « Style » rouverte, repos et trajets du curseur sur des liens, rebond du logo) : prise 3, rendu, contrôle par paires d'images ; 2 infobulles restantes → prise 4, contrôle des passages, rendu final | principal | 23 min | 1:26 |
| Redémarrage du processus de la session (≈ 20 min d'arrêt, rien perdu) ; fusion de `main` (052 livrée entre-temps, conflit de commentaire dans composer.py), README, RETEX, PIÈGES v45, commit, push | principal | ~12 min | **≈ 1 h 38 hors arrêt** |

Modèle et effort réellement utilisés : principal Opus 5.5 (effort de la session, non réglé par l'agent) ; Analyse **Sonnet 5.5 `medium`** ; Traducteur voyant **Opus 5.5 `high`** ; Voix **Haiku 5.5 `low`** ; QA **Opus 5.5 `high`** (paramètres `model` et `effort` de l'outil Agent, `subagent_type: general-purpose`). Pas de sous-agent de scénario : une seule question construite en continu, scénario écrit d'un bloc.

Tokens des sous-agents : Analyse 326 k ; Traducteur 159 k ; Voix 97 k ; QA 206 k.
ElevenLabs : 40 répliques en une prise, aucune régénération ; 2 732 caractères, compteur **70 854** / 131 000 après génération (offre Creator).

### Ce qui a marché
- **Données recréées à l'identique** : les 10 couples provenance → page et leurs effectifs (somme 506) suffisent à rejouer tout le Sankey ; même disposition des nœuds que l'original (même ordre de lignes), noms traduits (`/accueil`, `/panier`…).
- **Survol des liens et nœuds d'un Sankey sans sélecteur** : `geo()` lit le SVG d'ECharts (nœuds = chemins `l20 0l0 h`, liens = bandes en `C`, `getScreenCTM`) et vise le milieu de la bande ; robuste aux changements d'alignement.
- Viewport choisi d'après l'échelle mesurée par l'Analyse (0,878) : zooms de l'original convertis en px CSS sans « auto », bien cadrés du premier coup.
- Coupes franches de l'original rejouées par `goto` compressé dans une image (`ecart_ancres_min`, comme 006).

### Problèmes nouveaux (voir PIÈGES « Ajouts v45 »)
1. Échap sur une liste déroulante de la fenêtre de format ferme toute la fenêtre ; cliquer le libellé du champ rouvre la liste.
2. Curseur masqué garé sur un bouton : infobulle « Discuter avec Metabot » visible avant son apparition.
3. Points de repos relevés sur l'original qui tombent sur un lien du Sankey FR (graphique plus haut) ; trajets en arc qui traversent le graphique.
4. Un survol dont la cible n'existe pas (`.or()` sur des testid inventés) coûte 15 s d'attente de `box()` pendant la prise.

### Reste imparfait
Pas de bulle face cam (voulu) ; sous-titre de question (source, « Modifié il y a… ») sous le titre, absent de l'original ; liste des types de visualisation de la 0.65 (« Autres graphiques » repliés) ; couleurs de nœuds choisies par Metabase (différentes de l'original pour le Sankey du modèle) ; infobulle furtive (≈ 0,4 s) sur le nœud /accueil vers 157,3 s, sur le trajet vers « Cible » ; animation du logo proche de l'original mais pas identique au point près.

## 52. « New in Metabase 59: Transforms » (055, 2 min 25) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/Les transformations - FR (doublage Clémence).mp4`, 144,9 s (= original), 1080p, 30 i/s, -16,2 LUFS, voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (`sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.2** (fr), **édition libre**.
Consignes particulières respectées : la voix et les cartes ne parlent ni d'abonnement, ni de tutoriel, de lien en description ou de documentation, ni de pouce, ni de version (« Metabase 59 », « que nous avons sortie » supprimés). **Motion design de l'original répliqué** (consigne) : les incrustations posées sur la face cam (liste de tables Stripe qui défile, aperçu d'événements qui défile en largeur, schéma du pipeline de 23 boîtes en 6 colonnes) sont recréées en HTML (`anim/anim.html`), en français et en plein écran, dans le même style (cartes blanches, tuiles à icône bleue, liens en S, sorties vertes, groupe estompé en pointillés) ; l'écran de fin (noir, ciel qui grandit depuis le centre, disque, emplacements, nuages) est refait sans « Subscribe ».

L'original : face cam (0-29,6 s) avec incrustations, puis Data Studio : nouvelle transformation SQL collée et enregistrée, exécution, transformation incrémentale, table produite, transformation qui en dépend, graphe de dépendances (DAG), tags (intégré « daily », personnalisé), job planifié en cron et ordre d'exécution ; face cam ; script Python ; face cam ; Metabot qui écrit puis corrige le SQL ; face cam ; outils du Data Studio ; face cam ; carte de fin.

### Temps par phase (horloge murale, 20/11/2026, départ 14:41 UTC = lecture des consignes)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Choix de la vidéo (051, 052, 054 en cours ailleurs, coordination par messages avec les sessions sœurs : 055 pour celle-ci, 056 pour la suivante), consignes, vidéo par Git LFS, `installer.sh` | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 2 min | 0:02 |
| Analyse : planches, transcription, `detecter_zooms` (0 zoom : face cam) → 8 zooms par SIFT, 76 actions à 4 i/s, segments, 3 incrustations décrites au pixel, objets existants (5 transformations, SQL, jobs) | **Analyse** (Sonnet 5.5, `medium`) | 15 min | 0:17 |
| En parallèle : Metabase 0.65.6.2, configuration FR, sondage de l'édition libre (Data Studio, `transforms-enabled`, routes, pages Pro, Metabot sans modèle), entrepôt Postgres frère, `preparer_donnees.py` | principal | ~16 min | — |
| Adaptation (Python, Metabot, DAG), page d'animation et textes, premier `scenes.js` | principal | 13 min | 0:30 |
| Scénario : 11 essais `--debug --explore` (bouton « Créer une transformation », onglets en liens, variables de table, champ « Nom » de l'exécution, étiquette parasite) ; redémarrage du processus de la session au milieu : dockerd tué, H2 corrompue (violation de clé primaire) → Metabase reconstruit (~8 min) ; TERMINÉ ×2 | principal | 43 min | 1:13 |
| Traduction voyante : 27 répliques + 32 sous-titres, textes des cartes relus, 0 bloquant | **Traducteur voyant** (Opus 5.5, `high`) | 4 min 40 | 1:18 |
| En parallèle : prise 1 (3 min), rendu muet (4 min 36), comparaison → **rendu en avance de 3,5 s** (diagnostic, `moteur.js` corrigé) | principal | ~13 min | — |
| Voix : test réplique 1, 26 autres en une passe, assemblage (décalage max 0,30 s), transcription, LUFS | **Voix** (Haiku 5.5, `low`) | 2 min 20 | 1:25 |
| Rendu complet avec voix (prise 1, `.t0` corrigé à la main) | principal | 4 min 30 | 1:32 **(première version livrable)** |
| Contrôle qualité : 35 actions mesurées dans les deux vidéos, zooms, artefacts, voix `medium`, consignes | **QA** (Opus 5.5, `high`) | 8 min | 1:40 |
| Corrections QA (notification sur l'interrupteur, trajet du menu des applications, bulle « mailto: », tag posé hors champ, cron d'un coup, Z6, adresse neutre, « Chargement… »), prises 2 et 3, rendus | principal | 20 min | 2:00 |
| README du projet, ligne `videos_fr/README.md`, RETEX, PIÈGES v46, commit, fusion de `main`, push | principal | ~8 min | **≈ 2 h 08** |

Modèle et effort réellement utilisés : principal Opus 5.5 (effort de la session, non réglé par l'agent) ; Analyse **Sonnet 5.5 `medium`** ; Traducteur voyant **Opus 5.5 `high`** ; Voix **Haiku 5.5 `low`** ; QA **Opus 5.5 `high`** (paramètres `model` et `effort` de l'outil Agent, `subagent_type: general-purpose`). Pas de sous-agent de scénario : une seule démonstration continue de 60 s, mise au point par le principal.

Tokens des sous-agents : Analyse 329 k ; Traducteur 165 k ; Voix 87 k ; QA 222 k.
ElevenLabs : 27 répliques en une prise (le test de la réplique 1 réutilisé), aucune régénération ; compteur **70 854 → 71 629 (+775)**.

### Ce qui a marché
- **Data Studio en édition libre** : `PUT /api/setting/transforms-enabled` active les transformations SQL ; une base compatible suffit (Postgres frère avec les tables Accounts et Analytic Events de la base d'exemple). Les transformations, étiquettes et exécutions (« jobs ») se créent par l'API (`/api/transform`, `/api/transform-tag`, `/api/transform-job`).
- **Dépendances détectées par Metabase** : « Comptes - enrichis » lit `events_transform`, table de « Événements transformés » ; l'exécution « Jours ouvrés 9 h » (tag sur la seule « Comptes - enrichis ») liste les deux dans l'ordre, comme l'original.
- **Fonctions Pro ou IA absentes** : même intention, geste réel le plus proche (menu « Nouveau », page Pro du graphe de dépendances), puis **illustrations animées** dans le style des incrustations de l'original (script Python → DataFrame → table ; conversation Metabot avec diff vert accepté) ; la voix dit honnêtement « réservé à Metabase Pro et Enterprise » et « relié à un modèle d'IA ».
- Tous les passages sans interface dans une seule page HTML (`anim.html`), servie sur l'origine de Metabase, agrandie ×1920/1420 au montage.

### Problèmes nouveaux (voir PIÈGES « Ajouts v46 »)
1. **`.t0` faux de 3,5 s** : sous charge, x11grab a capturé sa première image 3,5 s après le lancement de ffmpeg ; les pts du fichier partent de cette image, le `.t0` (« 2 s après le lancement ») était donc trop grand et **tout le rendu en avance** (−3,5 s dans la démo, visible dès les planches de `comparer.py`). `moteur.js` lit désormais `-progress` de ffmpeg et écrit le `.t0` depuis la 1ʳᵉ image réelle (prises 2 et 3 : 0,32-0,35 s ; contrôle par différences d'images : ±0,3 s).
2. **Redémarrage du processus de la session** pendant la mise au point : dockerd tué, base H2 de Metabase corrompue (création d'utilisateur → violation de clé primaire, PIÈGES v3) ; Metabase reconstruit puis instantané immédiat.
3. Incrémental en SQL natif refusé sans **variable de table** ; enregistrement refusé avec des `{{…}}` non typés : SQL simple collé, puis variables de table posées par l'API pendant la coupe.
4. La notification « Paramètres de transformation incrémentale mis à jour », plus longue en français, couvre l'interrupteur : le 2ᵉ clic tombait dessus ; clic sur le libellé.
5. Libellés 0.65 : bouton « Créer une transformation » (texte « Nouveau »), onglets et lignes en **liens**, menu des applications = bouton « Paramètres » de la barre du haut, « Jobs » traduits « Exécutions ».

### Reste imparfait
Pas de bulle face cam (voulu) ; Python, Metabot et graphe de dépendances illustrés et non rejoués (édition libre) ; « Dependency diagnostics » absent ; définition affichée avec `{{analytic_events}}` / `{{accounts}}` ; « Exécution en cours… » au lieu du « Ran successfully » vert ; textes anglais de Metabase (cron « at 09:00 AM, Monday through Friday », guide du Studio) ; page « Guide » au lieu de « Data structure » à l'arrivée dans le Studio (0,3 s) ; deux chargements ≈ 0,3-0,4 s plus lents (graphe de dépendances 59,4 s, 134 s) ; « Passer à Pro » visible sur les pages Pro ; adresse du compte neuf remplacée à l'affichage ; noms de tables et identifiants anglais (données).

## 53. « How to use models in Metabase | Getting started with Metabase » (056, 6 min 05) avec `/traduire-video`

Nouvelle vidéo longue traitée de bout en bout par sous-agents, sans validation humaine, **scénario écrit en quatre parties par quatre sous-agents en parallèle** (une instance Metabase chacun, depuis l'instantané). Livrée : `videos_fr/Utiliser les modèles dans Metabase - FR (doublage Clémence).mp4`, 365,1 s (= original), 1080p, 30 i/s, -16,4 LUFS, voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (demande de l'utilisateur ; `sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.2** (fr).
Consignes particulières respectées : ni abonnement, ni tutoriel ou lien en description, ni pouce, ni mention de version ; les deux renvois de l'original vers d'autres vidéos (133 s « custom columns », 264,6 s « dashboard filters ») remplacés par une phrase qui décrit l'écran. Habillage de l'original : aucune carte, aucun schéma, aucun motion design, aucun zoom — seulement la bulle face cam (non reprise, comme pour les vidéos précédentes) et l'**écran de fin** (fenêtre coupée, logo de points, noir), refait à l'identique (`montage.fin_logo`).
Choix de la vidéo : 051, 052, 054 et 055 étaient pris par des sessions parallèles (vérifié par `list_sessions` / `list_events` et les branches poussées) ; 056 annoncée aux sessions sœurs par `send_message`.

### Temps par phase (horloge murale, 20/11/2026, départ 14:39 UTC = lecture des consignes)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Choix de la vidéo (sessions en cours interrogées, coordination), consignes, vidéo par Git LFS, `installer.sh` | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 3 min | 0:03 |
| Analyse : planches, transcription, `detecter_zooms` (faux zoom de fin écarté : aucun zoom), 51 phrases, 144 actions, objets existants, écran de fin mesuré | **Analyse** (Sonnet 5.5, `medium`) | 16 min 32 | 0:19 |
| En parallèle : Metabase 0.65.6.2, configuration FR, glossaire, exploration 0.65 (pas de « Modèle » dans « Nouveau », page « Modèles » avec « + », « Persistance des modèles »), `preparer_donnees.py` (modèle préexistant, 8 cartes, 642 lignes, 3,36 et 52 comme l'original), instantané, 4 instances | principal | ~24 min | 0:27 |
| Scénario en 4 parties (0-101,5 / 101,5-230 / 230-305,83 / 305,83-362,72), TERMINÉ ×2 chacune ; **interrompu ≈ 25 min par la limite mensuelle de dépenses d'API**, puis redémarrage du conteneur (dockerd relancé, `docker start`, sous-agents repris par message) | **4 × Scénario par scène** (Opus 5.5, `xhigh`) : 31 / 37 / 29 / 36 min de travail | 1 h 15 (pause comprise) | 1:42 |
| Intégration : correctifs de données demandés (cartes, seuil, remappage), corrections de traduction regroupées dans `commun.js`, fusion `scenes.js`, `--debug --explore` complet : TERMINÉ au 1er essai | principal | ~10 min (pendant les sous-agents) | 1:53 |
| Traduction voyante : 59 répliques + 84 sous-titres, 0 bloquant | **Traducteur voyant** (Opus 5.5, `high`) | 9 min 11 | 2:03 |
| En parallèle : prise 1 (7 min 7, retard max 3,5 s), rendu muet (9 min 57) | principal | 17 min | — |
| Voix : test réplique 1, 58 autres en une passe, assemblage (décalage max 0,10 s), transcription, LUFS ; puis réplique 20 reformulée (« l'âge » entendu « lâche ») et régénérée seule | **Voix** (Haiku 5.5, `low`) + principal | 5 min 21 + 3 min | 2:11 |
| Voix posée sur le rendu muet (ffmpeg, sans re-rendu) | principal | 1 min | 2:12 **(première version livrable)** |
| Contrôle qualité : ~110 changements d'écran comparés (30 cités), artefacts, voix `medium`, LUFS | **QA** (Opus 5.5, `high`) | 12 min 11 | 2:24 |
| Corrections QA (infobulle « Ctrl+clic », défilement 137,1, fenêtre d'enregistrement du modèle, aperçu, deux infobulles parasites, curseur), `--debug` complet TERMINÉ, prise 2 (7 min), rendu final avec voix (~10 min) | principal | ~25 min | 2:49 |
| README du projet, ligne `videos_fr/README.md`, RETEX, PIÈGES v47, fusion de `main`, commit, push | principal | ~6 min (rédigés pendant les rendus) | **≈ 2 h 55** |

Modèle et effort réellement utilisés : principal Opus 5.5 (effort de la session, non réglé par l'agent) ; Analyse **Sonnet 5.5 `medium`** ; 4 × Scénario par scène **Opus 5.5 `xhigh`** ; Traducteur voyant **Opus 5.5 `high`** ; Voix **Haiku 5.5 `low`** ; QA **Opus 5.5 `high`** (paramètres `model` et `effort` de l'outil Agent, `subagent_type: general-purpose`).

Tokens des sous-agents : Analyse 328 k ; Scénario A 485 k, B 500 k, C 415 k, D 504 k ; Traducteur 253 k ; Voix 86 k ; QA 222 k.
ElevenLabs : 59 répliques en une prise (test de la réplique 1 réutilisé) + 1 régénération reformulée (39 caractères) ; compteur **73 353 → 75 336 (+1 983)** pour ≈ 4 500 caractères envoyés (compteur partagé avec les sessions parallèles et mis à jour en différé, voir PIÈGES v22).

### Ce qui a marché
- **Quatre sous-agents de scénario en parallèle**, chacun sur sa propre instance (`MB_BASE`, `MB_IDS`), dossier `travail/<slug>/part_X/`, consigne commune écrite une fois (`CONSIGNE_SCENARIO.md`) ; chaque partie commence par une **coupe autonome** qui retrouve ou crée ce dont elle a besoin : la fusion (`scenes.js` = `{...A, ...B, ...C, ...D}`) passe au premier essai. Les demandes des sous-agents (correctifs de données, outils communs) passent par leurs `NOTES.md`, intégrées par l'orchestrateur.
- **Mêmes chiffres que l'original** : Feedback non décalé (2020-2021), jointure **interne** sur Feedback (642 lignes), note 3,36, 52 jours, « Dayne 16 » ; seuil « forte valeur » à 1000 (l'original affiche 2000 mais ses chiffres, 3.44 / 3.36 et 62 réponses, correspondent à 1000).
- Saut de l'original vers un modèle déjà construit : nouveau modèle rempli par `/model/query#…`, requête automatique retenue puis annulée → état non exécuté, « Sauvegarder » ouvre « Enregistrer le modèle ».
- Récapitulatif de l'original (images rejouées) : **rejoué réellement** en français par des coupes rapides.
- Voix posée sur le rendu muet par ffmpeg (`-c:v copy`) : version QA disponible 1 min après la voix.

### Problèmes nouveaux (voir PIÈGES « Ajouts v47 »)
1. Limite mensuelle de dépenses d'API atteinte par les quatre sous-agents en même temps, puis redémarrage du conteneur : reprise par message sans perte (dockerd + `docker start`).
2. En 0.65 une colonne booléenne calculée n'est **jamais** proposée à un filtre « Texte ou catégorie » (même typée « Catégorie ») : démonstration des métadonnées faite avec « Accounts → Country » (type « Pays » → « Catégorie »).
3. 0.65 : pas de « Modèle » dans « Nouveau » ; administration par « Paramètres » → « Admin », sortie par « Appli principale » ; texte de la persistance resté en anglais (clé `$${ 0 }`), corrigé à l'affichage.
4. Infobulle « Ctrl+clic pour ouvrir dans un nouvel onglet » sur les pastilles de données du carnet ; fenêtre « datasetnewb » sur la page d'un modèle pour un compte neuf (`nouvel_utilisateur.py` la marque vue, générique).
5. Remappage « Account ID → Email » de la base d'exemple 0.65 (l'original affiche les nombres) : retiré à chaque `--reset`.

### Reste imparfait
Pas de bulle face cam (voulu) ; accueil, page « Modèles » (« Orders + People », grand bandeau, 7 modèles en fin de vidéo) et sélecteurs de données dans leur forme 0.65 ; fiche du compte en panneau latéral, pastille « ID is 16 » en anglais ; booléens 1 / 0 (SQLite) ; 69 / 98 réponses au lieu de 64 / 82 et tableau croisé 52 / 492 / 10 / 88 au lieu de 54 / 503 / 8 / 77 (`contains` insensible à la casse) ; « > 1000 » à l'écran au lieu de « > 2000 » ; filtre démontré sur « Accounts → Country » au lieu de « Mentions smell » ; aperçu du modèle plus bas que dans l'original ; question enregistrée directement dans le tableau de bord (pas de « Yes please! ») ; curseur visible là où l'original le cache (47,5-54 ; 336,7-344,5).

## 54. « New in Metabase 59: Data studio » (054, 5 min 17) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/Le Studio de données - FR (doublage Clémence).mp4`, 317,27 s (= original), 1080p, 30 i/s, -16,3 LUFS, voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (`sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.2** (fr), **édition gratuite**.
Consignes particulières respectées : ni abonnement, ni lien en description, ni pouce, ni mention de version (« vient de sortir » de la phrase 1 remplacé par « nous sommes ravis de vous présenter ») ; titre de fichier sans numéro de version. **Motion design de l'original répliqué** : 4 cartes de titre (mêmes corps, couleur, position, coupes franches), 5 captures incrustées sur la face cam (refaites en captures réelles du Metabase FR), transition « rectangle qui grandit » et carte de fin animée (nuages qui dérivent, texte manuscrit écrit lettre à lettre, « Merci d'avoir regardé ! » au lieu de « Subscribe »).

L'original : face cam plein cadre 46 % du temps ; démo du Studio de données (Metabase 59) : transformation SQL créée et exécutée, planifiée, réutilisée ; script Python ; Data structure (propriétaire, visibilité, format de colonne) ; segment « Active users » et mesure « LTV » utilisés dans l'éditeur ; bibliothèque (publier une table) ; graphe de dépendances d'un tableau de bord ; diagnostic (modèle cassé, 8 dépendants).

### Choix d'adaptation (édition gratuite 0.65)
- **Disponible et rejoué réellement** : « Studio de données », « Données connectées », « Transformation des données » (SQL, constructeur de requêtes, tags « tous les jours »…), segments, mesures, glossaire, éditeur de requête.
- **Pro** (page réelle « Passer à Pro », puis illustration) : « Couche sémantique » (bibliothèque), « Graphe de dépendances » et diagnostic → la page Pro est montrée, puis une **illustration animée** (bandeau « Illustration… (Metabase Pro) ») reprend le contenu exact du graphe et du diagnostic de l'original (17 nœuds, panneau « Questions qui utilisent… », colonnes manquantes, dépendants cassés). Script Python absent → menu « Nouveau » → « Constructeur de requêtes » ; la voix dit « avec Metabase Pro ».
- **Passages face cam** → page animée `anim/anim.html` servie sur l'origine de Metabase, filmée pendant la prise et montrée plein cadre par un zoom ×1,3436 (1920/1429) : cartes et schémas qui suivent la voix (questions des équipes, briques du Studio, pipeline, « Qu'est-ce qu'un utilisateur actif ? », chaîne de confiance, tables brutes / officielles, récapitulatif).
- **Données** : entrepôt PostgreSQL (« Notre merveilleux entrepôt de données ») = les 8 tables de la base d'exemple, mêmes nombres de lignes que l'original (2 495 comptes, 37 169 événements ; « Événements transformés » 37 137 comme l'original) ; noms traduits.

### Temps par phase (horloge murale, 20/11/2026, départ 14:39 UTC = lecture de la demande)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Choix de la vidéo (051 et 052 en cours dans d'autres sessions ; coordination par message avec deux sessions sœurs : 055 et 056 pour elles), lecture des consignes, vidéo par Git LFS, `installer.sh` | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 7 min | 0:07 |
| Analyse : planches, transcription, 21 zooms par SIFT (`detecter_zooms` : 0), 167 actions, segments, motion design, objets à recréer | **Analyse** (Sonnet 5.5, `medium`) | 25 min 54 | 0:33 |
| En parallèle : Metabase 0.65.6.2, configuration FR, glossaire, exploration de l'édition gratuite (Studio, transformations, pages Pro), entrepôt PostgreSQL, `preparer_donnees.py` | principal | ~30 min | — |
| Motion design : `anim.html` (78 étapes), captures A-E, textes FR, `tester.js`, contrôle visuel | **Scénario par scène – motion design** (Opus 5.5, `xhigh`) | 42 min actives (coupé ~20 min par la limite de dépenses de l'API) | — |
| Interruption : limite de dépenses de l'API (sous-agent arrêté), redémarrage du processus de la session (Docker arrêté, base H2 de Metabase abîmée : « Unique index or primary key violation ») ; Metabase reconstruit, instantané | — / principal | ~28 min | 1:13 |
| Scénario des passages d'interface : ~25 essais `--debug --explore`, TERMINÉ ×2 avec la page animée | principal | ~45 min (dont ~10 avant l'interruption) | 1:49 |
| Traduction voyante : 53 répliques + 74 sous-titres, 0 bloquant ; deux textes de la page animée corrigés | **Traducteur voyant** (Opus 5.5, `high`) | 6 min 56 | 1:56 |
| En parallèle : prise 1, essais de montage (points fixes des zooms, transitions page animée ↔ interface), corrections (coupes, href, barre latérale repliée, ancres non monotones) | principal | ~20 min | — |
| Voix : test sur la réplique 1, 52 autres en une passe, assemblage (décalage max 0,06 s), LUFS, transcription | **Voix** (Haiku 5.5, `low`) | 4 min 42 | 2:01 |
| Prise 2, rendu complet avec voix (9 min 15) | principal | 16 min | 2:30 **(première version livrable)** |
| Contrôle qualité : 66 actions mesurées dans les deux vidéos, zooms, artefacts, voix `medium` | **QA** (Opus 5.5, `high`) | 12 min 48 | 2:43 |
| Corrections QA (fondu de fin, remise à zéro des métadonnées, croix du panneau du champ, coupe vers « Données connectées », 2 zooms, page animée ×1,3436, 7 étapes du graphe recalées sur l'original : aucun crédit), prise 3, rendu final (9 min 17) | principal | 18 min | 3:01 |
| README du projet, ligne `videos_fr/README.md`, RETEX, PIÈGES v48, commit, push sur la branche puis sur `main` | principal | ~10 min | **≈ 3 h 11** |

Modèle et effort réellement utilisés : principal Opus 5.5 (effort de la session, non réglé par l'agent) ; Analyse **Sonnet 5.5 `medium`** ; motion design (rôle « Scénario par scène ») **Opus 5.5 `xhigh`** ; Traducteur voyant **Opus 5.5 `high`** ; Voix **Haiku 5.5 `low`** ; QA **Opus 5.5 `high`** (paramètres `model` et `effort` de l'outil Agent, `subagent_type: general-purpose`). Le scénario des passages d'interface a été écrit par le principal (une démo continue par section).

Tokens des sous-agents : Analyse 340 k ; motion design 430 k ; Traducteur 217 k ; Voix 92 k ; QA 301 k.
ElevenLabs : 53 répliques en une prise, aucune régénération ; compteur **71 629 → 73 950 (+2 321)** sur 131 000 (offre Creator). « 200 tables » transcrit « deux sont tables » et « sans code » « 100 codes » par Whisper : homophones, vérifiés avec `medium`, pas de régénération.

### Ce qui a marché
- **Page animée filmée en direct** (même mécanisme que 021/043) pour tout ce qui n'est pas l'interface : une seule prise continue, étapes datées sur l'original (`etapes.json`), état reconstitué après chaque `goto` (`etatJusqua`), plein cadre au montage par un zoom ×1920/1429 (pas de bandes ni de coins de fenêtre).
- **Zooms à point fixe de l'original** : l'interface 0.65 est à la même échelle (viewport 1429 = largeur de la fenêtre de l'original) ; `point_fixe_px` du storyboard − (245,5 ; 115) donne directement le point CSS ; seuls 6 paliers ont été recalés sur la mise en page FR.
- **Transformations OSS** : `/api/transform` (création, `…/run`), tags renommés par l'API ; la table créée pendant la prise est traduite par l'API dans la scène (session du navigateur).
- Segment et mesure de l'original recréés par l'API (`/api/segment`, `/api/measure`, requête MBQL complète avec `database` et `type`).

### Problèmes nouveaux (voir PIÈGES « Ajouts v48 »)
1. Transformation impossible vers une table existante (« Une table portant ce nom existe déjà ») : la table de la transformation déjà présente est renommée le temps de la créer.
2. Bouton du menu des applications = `button "Paramètres"` ; menu « Nouveau » des transformations = `button "Créer une transformation"` ; onglets d'une transformation homonymes de la barre latérale (« Paramètres »).
3. Barre latérale du Studio repliée d'elle-même à l'ouverture directe d'une page de table ; croix des panneaux = liens (sans rôle « button »).
4. Bulle d'URL de Chrome sur tous les liens du Studio : `href` retirés (la navigation passe par le routeur), liens visés par leur texte.
5. Image figée d'une coupe prise sur la page suivante (horodatage de capture) : 250 ms entre l'ancre et le `goto`.
6. Fondu de fin par défaut de `composer.py` (2,9 s avant la fin) qui efface une carte de fin filmée : `montage.fondu_fin` après la durée.
7. Limite de dépenses de l'API pendant un sous-agent, puis redémarrage du conteneur : reprise par message au même sous-agent ; Metabase à reconstruire (base H2 abîmée) — faire l'instantané **tôt**.

### Reste imparfait
Bulle face cam non reproduite (voulu) ; bibliothèque, graphe et diagnostic montrés en page Pro + illustration (édition gratuite) ; menu « Nouveau » sans Python ; « Comptes - enrichis » déjà présente dans la liste au début ; description du segment « est dans le/la 12 mois précédents » (traduction 0.65) ; adresse metabot…@example.com visible dans le menu des applications ; brèves pages « Chargement… » (45,1 ; 60,9 ; 83,3 ; 106,2) ; flou de mouvement des zooms (composer.py) absent de l'original ; « elles passent en premier » dit de la bibliothèque Pro alors que le sélecteur filmé est alphabétique ; quelques retards de 0,4 s.

## 55. « How to connect your data source to Metabase » (061, 2 min 40) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/Connecter sa source de données à Metabase - FR (doublage Clémence).mp4`, 160,0 s (= original), 1080p, 30 i/s, -16,5 LUFS, voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (demande de l'utilisateur ; `sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.2** (fr), édition gratuite.
Consignes particulières respectées : ni abonnement, ni description, ni pouce, ni version ; « This is Matthew from Metabase » et l'« essai gratuit de 14 jours » supprimés (fin neutre « À vous de connecter votre base de données… À bientôt ! »). **Motion design de l'original répliqué** : la pastille de touches « ⌘ V » des cinq collages (rejouée dans la page, « Ctrl V »), les fondus par le noir, le fondu au noir de fin et le logo de points qui s'assemble (`fin_logo.animation: "assemblage"`). Aucun autre schéma ni titre dans l'original.

**Choix de la vidéo.** Demande « vidéo suivante pas encore faite ». 054-056 en cours dans d'autres sessions ; une session sœur lancée **8 s avant** avec la même consigne (repérée par `list_sessions`, coordination par `send_message`). 058 « Dependencies » essayée d'abord : tout son sujet (graphe et diagnostic des dépendances) n'est qu'une page « Passer à Pro » dans l'édition gratuite, et le serveur de jetons (`token-check.metabase.com`) est bloqué par le proxy → **question à l'utilisateur**, qui a choisi « Autre vidéo ». 059 prise par la session sœur, d'où **061** (édition gratuite de bout en bout).

L'original : Metabase 0.5x sur fond gris clair, bulle face cam permanente ; instance neuve, étape « Add your data » → PostgreSQL « Taco Shop » (identifiants Supabase collés), Schemas « Only these… » public, Connect database, Finish, Take me to Metabase ; accueil « Here are some explorations of Taco Shop » ; Databases → Taco Shop → Taco Shop Orders ; cartes d'Item (6 valeurs) et de Price (8,57 / 5,30 / 13,06) ; Total → Sum over time → Month ; infobulles novembre (−13,18 %) et décembre ; Break out by → Item → barres (California Burrito 53 911,68).

### Choix d'adaptation
- **Assistant d'installation réellement filmé** : instance Metabase **vierge** à chaque prise (`preparer_donnees.py --reset` : `docker run` de l'image, 45 s) ; moteur sans connexion (`config.json > sans_connexion`, moteur.js, générique) ; étapes 1-2 (utilisatrice « Clémence », « Analytique en libre-service ») remplies pendant la mise en place, hors champ. En 0.65 la langue est sur la page de l'étape 1 : 2 étapes cochées au lieu de 3.
- **Identifiants fictifs** : hôte `db.tacoshop.exemple` = alias `/etc/hosts` posé dans le conteneur Metabase, port 6543 et base `postgres` comme l'original, rôle `analyste_tacos` ; rien de l'original (mot de passe et identifiant Supabase lisibles à l'écran) n'est reproduit.
- **Données recréées avec les chiffres exacts** : ≈ 92 700 lignes 2024 tirées avec des totaux mensuels imposés au centime (rendu de monnaie par programmation dynamique sur les 6 prix), lignes du 1er janvier de l'original en tête, Price calé sur l'**empreinte** de Metabase (10 000 premières lignes) : 8,57 / 5,30 / 13,06.
- Masqués (absents de l'original) : « Connection string (optional) » (non traduit), sélecteur de langue, encart IA de « Tout est prêt ! », Metabot, notifications « Connecté à Taco Shop » / « Synchronisation… », infobulles noires Mantine des champs et des en-têtes. Explorations de l'accueil cachées jusqu'à leur instant de l'original (la synchronisation est quasi immédiate ici).

### Temps par phase (horloge murale, 20/11/2026, départ 16:30 UTC = lecture de la demande)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Choix de la vidéo : branches et sessions, coordination avec la session sœur, 058 explorée (pages Pro, jeton bloqué), question à l'utilisateur, 059 testée puis laissée à la session sœur | principal (Opus 5.5, effort de la session) | 11 min | 0:11 |
| Analyse : planches, transcription, `detecter_zooms` (fenêtre fausse, faux zoom final) → 13 zooms remesurés par SIFT, 40 actions à 4 i/s, inventaire des données (lignes, cartes, infobulles), écran de fin | **Analyse** (Sonnet 5.5, `medium`) ; une 1ʳᵉ analyse de 058 arrêtée au changement de vidéo | 12 min 34 | 0:24 |
| En parallèle : installation, Metabase 0.65.6.2 FR, glossaire, prototype de l'assistant sur une instance vierge (port 3001), `sans_connexion` dans moteur.js, correctif `.t0` repris de 055 | principal | ~13 min | — |
| Données (chiffres exacts, recherche de graine pour la moyenne), scénario écrit d'un bloc, 3 essais `--debug --explore` (carte d'Item : viser le libellé), TERMINÉ ×2 | principal | 16 min | 0:40 |
| Traduction voyante : 37 répliques + sous-titres, 0 bloquant ; une réplique reformulée à la relecture | **Traducteur voyant** (Opus 5.5, `high`) | 4 min 31 | 0:45 |
| En parallèle : prise 1, rendu d'essai 22-44 s comparé à l'original (frappe en retard, pastille trop petite), prise 2 | principal | ~13 min | — |
| Voix : test sur la réplique 1, 36 autres, assemblage, transcription ; 2 répliques recalées dans leur silence (aucun crédit) | **Voix** (Haiku 5.5, `low`) | 2 min 30 | 0:48 |
| Rendu complet v1 (5 min 19) | principal | 6 min | **0:58 (première version livrable)** |
| Contrôle qualité : planches, clics à 10 i/s, zooms, voix, LUFS, fin image par image : 0 bloquant, 7 gênants | **QA** (Opus 5.5, `high`) | 9 min 57 | 1:09 |
| Corrections QA (explorations, collages, cartes d'en-tête, chargement de la table, infobulles et notifications, voiles noirs, fondu de fin, réplique California Burrito déplacée), 2 essais `--debug`, prise 3, rendu v2, contrôle par mesures de pixels, 5 paires d'ancres recalées, rendu v3, contrôle | principal | 24 min | 1:33 |
| Fusion de `main` (054, 055, 056 livrées entre-temps), livraison, README, RETEX, PIÈGES v49, commit, push | principal | ~8 min | **≈ 1 h 41** |

Modèle et effort réellement utilisés : principal Opus 5.5 (effort de la session, non réglé par l'agent) ; Analyse **Sonnet 5.5 `medium`** ; Traducteur voyant **Opus 5.5 `high`** ; Voix **Haiku 5.5 `low`** ; QA **Opus 5.5 `high`** (paramètres `model` et `effort` de l'outil Agent, `subagent_type: general-purpose`). Pas de sous-agent de scénario (2 min 40, un seul parcours).

Tokens des sous-agents : Analyse 238 k (+ l'analyse de 058 arrêtée) ; Traducteur 157 k ; Voix 86 k ; QA 218 k.
ElevenLabs : 37 répliques en une prise, aucune régénération ; 1 898 caractères.

### Ce qui a marché
- **Filmer l'installation de Metabase** : une instance vierge par prise suffit (45 s), l'assistant FR enchaîne exactement les étapes de l'original ; la connexion PostgreSQL et la synchronisation sont réelles.
- **Chiffres de l'original retrouvés au centime** à l'écran (infobulles, cartes de colonnes, barres) grâce à des totaux imposés et à l'empreinte des 10 000 premières lignes.
- **Mesure plutôt que lecture de planches** pour la QA finale : présence de la pastille et des explorations détectée image par image dans le rendu ; une planche mal lue (vignette) avait fait croire à un défaut corrigé.
- Recalage de 5 paires d'ancres sur ce que la prise montre vraiment : pas de 4ᵉ prise.

### Problèmes nouveaux (voir PIÈGES « Ajouts v49 »)
1. L'assistant crée l'utilisateur dès l'étape 1 : impossible de rejouer une prise sur la même instance.
2. La moyenne de la carte d'une colonne vient de l'empreinte (10 000 premières lignes), pas de toute la table.
3. Carte d'infos d'en-tête : elle ne s'ouvre qu'au survol du libellé, pas du centre de la cellule.
4. Ancres posées au changement du DOM : sous charge, l'écran est peint plus tard (collage affiché 0,6 s après son ancre, table 0,9 s avant la sienne).
5. Attente d'un élément qu'on masque soi-même (`isVisible`) : boucle de 90 s puis rechargement.

### Reste imparfait
Pas de bulle face cam ; fenêtre unique ; nombres au format anglais dans les infobulles (format de Metabase) ; filtre « Date: Mois est déc. 1–31, 2024 » (traduction Metabase) ; fondus par le noir plus sombres que l'original (noir complet au milieu, ≈ 45 % de luminosité dans l'original à 10,65 s) ; flou de mouvement des zooms un peu plus long que l'original ; petits retards de 0,2-0,5 s sur quelques clics (latence d'affichage).

## 56. « New in Metabase 64: Transform indexes, lookback windows, and more » (059, 2 min 30) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents. Livrée : `videos_fr/Index et fenêtre de lookback des transformations - FR (doublage Clémence).mp4`, 150,3 s (= original), 1080p, 30 i/s, -16,5 LUFS. Voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (demande de l'utilisateur ; `sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.2** (fr, édition libre, thème sombre).

**Choix de la vidéo.** La suivante dans l'ordre, 057 « Library », porte entièrement sur la Bibliothèque. Or le jeton de l'édition libre a `library: false`, et « Couche sémantique » n'y affiche que « Passer à Pro ». La 058 « Dependencies » est dans le même cas (`dependencies: false`). L'utilisateur a choisi de passer à la 059.
Une session lancée 8 s plus tard avec la même consigne s'est coordonnée par `send_message` : elle a laissé la 058 et pris la 061. Les vidéos 054, 055 et 056 étaient en cours dans d'autres sessions.

**Consignes particulières respectées.**
- La voix ne parle ni de version (« In Metabase version 64, we released… » → « Voici quelques améliorations de la transformation des données »), ni d'abonnement, ni de pouce, ni de description.
- Elle ne renvoie pas non plus à la documentation (« check out our transform docs » → « Voilà ce qu'il faut savoir ! »).
- Motion design de l'original refait en français : la **carte de fin**, avec son voile clair qui descend, sans « Subscribe ».
- Ajouté pour illustrer les passages sans interface : une carte titre animée, dont les trois améliorations apparaissent quand la voix les cite, et une carte finale, toutes deux à la place de la face cam. Un **schéma animé** de la chaîne de transformations remplace l'onglet « Dependencies », absent de l'édition libre : nœuds qui apparaissent comme le graphe de l'original, puis flèche « Exécuter ceci et toutes les transformations en amont ».

**L'original.** Fenêtre de navigateur sombre sur fond `#58A2DF`, bulle face cam, 11 zooms ×1,6 à glissements. Déroulé :
- « Mart: pizza crime report » → Indexes → Create index (B-Tree, customer) → Pending → Run → Succeeded ;
- « Staging: Clean orders » → Settings → incrémental (Ordered At, lookback 3 days, merge key Order ID) → Run ;
- Mart → Dependencies → Run ▾ → « Run this and all upstream transforms » → Run all ;
- Settings → interrupteur Transforms.

### Temps par phase (horloge murale, 20/11/2026, départ 16:29 UTC = lecture des consignes)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Choix de la vidéo : 054-056 en cours ailleurs ; 057 et 058 Pro (jeton vérifié, page « Passer à Pro »), question posée à l'utilisateur, coordination avec la session sœur ; vidéo par Git LFS, `installer.sh`, Metabase | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 16 min (dont l'attente de la réponse) | 0:16 |
| Redémarrage du processus de la session : Docker arrêté, relancé avec l'entrepôt PostgreSQL | principal | 2 min | 0:18 |
| Analyse : planches, transcription, `detecter_zooms` (0 zoom, fenêtre fausse) → 11 zooms remesurés par SIFT à 10 i/s, 37 phrases, 104 actions (31 clics, `t_clic` à 10 i/s), carte de fin décrite | **Analyse** (Sonnet 5.5, `medium`) | 33 min | 0:51 |
| En parallèle : sondage de l'édition libre (onglets Index, incrémental, menu « en amont / en aval » présents ; Dependencies et Inspect absents ; API des index), `preparer_donnees.py` (3 000 commandes de pizzas, 2 transformations, remise à zéro testée), `config.json` (échelle 0,935, thème sombre) | principal | ~25 min | — |
| Scénario : 7 essais `--debug` (onglets sans rôle `link` après le retrait des `href`, option B-Tree, colonnes en libellés, champs lookback, lien « Paramètres »), TERMINÉ ×2, `--explore` | principal | 14 min | 1:05 |
| Traduction voyante : 35 répliques + 44 sous-titres + textes des cartes, 0 bloquant ; relecture sans retouche | **Traducteur voyant** (Opus 5.5, `high`) | 4 min 14 | 1:09 |
| En parallèle : prise 1 (un survol à cible absente : 14 s de retard), cartes animées (`cartes.py`) | principal | ~6 min | — |
| Voix : test sur la réplique 1, 34 autres en une passe, assemblage (décalage max 0,27 s), transcription `medium`, -16,4 LUFS | **Voix** (Haiku 5.5, `low`) | 3 min 16 | 1:12 |
| En parallèle : prise 2 (0 retard), points de la carte titre calés sur la voix FR | principal | 4 min | — |
| Rendu complet avec voix (5 min sur 4 cœurs) | principal | 5 min | **1:14 (première version livrable)** |
| Contrôle qualité : 32 clics mesurés dans les deux vidéos (écarts −0,2 à +0,3 s), zooms, infobulles, cartes, voix, LUFS | **QA** (Opus 5.5, `high`) | 7 min 25 | 1:22 |
| Corrections QA : cartes recalées (`debut` = fin du fondu d'entrée), noir final, zoom de 51 s, point fixe au bas de la fenêtre pour le lookback, infobulles évitées, Mart avant Staging (ordre de création) ; prise 3 (15 s de retard : survol d'une ligne disparue) → correction → prise 4 (retard max 0,7 s), rendu final | principal | 15 min | 1:37 |
| README du projet, ligne `videos_fr/README.md`, RETEX, PIÈGES v50, fusion de `main`, commit, push | principal | ~8 min | **≈ 1 h 45** |

Modèle et effort réellement utilisés :
- principal : Opus 5.5 (effort de la session, non réglé par l'agent) ;
- Analyse : **Sonnet 5.5 `medium`** ;
- Traducteur voyant : **Opus 5.5 `high`** ;
- Voix : **Haiku 5.5 `low`** ;
- QA : **Opus 5.5 `high`**.

Tous ont été lancés avec les paramètres `model` et `effort` de l'outil Agent, `subagent_type: general-purpose`. Pas de sous-agent de scénario : vidéo de 2 min 30, un seul écran (le Studio de données), scénario écrit d'un bloc.

Tokens des sous-agents : Analyse 331 k ; Traducteur 159 k ; Voix 85 k ; QA 315 k.
ElevenLabs : 35 répliques en une prise, aucune régénération, ≈ 1 650 caractères envoyés ; compteur **76 866** / 131 000 après génération (offre Creator).

### Ce qui a marché
- **Fonctions présentes telles quelles dans l'édition libre 0.65** : onglet « Index » et fenêtre « Créer un index » (B-Tree, GIN, GiST, BRIN), statut « En attente » puis « Réussi » à l'exécution suivante, « Transformation incrémentale » avec « Fenêtre de lookback » et « Clé de fusion », menu de « Exécuter maintenant » (en amont / en aval), confirmation « Tout exécuter », réglage « Transformations » du Studio.
- **Sonder l'édition libre avant d'écrire le scénario** (5 min de Playwright sur des transformations de test, appels d'API relevés) : API des index et format de l'incrémental connus d'emblée, d'où une remise à zéro testée avant la première prise.
- **Échelle mesurée sur la barre latérale du Studio** (280 px dans l'original, 300 px CSS) : 0,935, viewport 1504×924 ; la fenêtre FR se superpose à celle de l'original, zooms « auto » bien cadrés.
- **Cartes en calques PIL** (`cartes.py`) plutôt qu'une page HTML : fondus enchaînés natifs de `composer.py`, paysage de la carte de fin réutilisé (« Subscribe » effacé) pour un habillage cohérent.

### Problèmes nouveaux (voir PIÈGES « Ajouts v50 »)
1. Vidéos entièrement Pro (057, 058) : `token-features` à vérifier avant de commencer.
2. `debut` d'une carte = **fin** de son fondu d'entrée : cartes 0,55-0,9 s en avance au premier rendu.
3. Liste des transformations triée par ordre de création.
4. Liens sans `href` : plus de rôle `link` ; survol d'écartement après un clic qui change de page = cible disparue, 15 s de retard.

### Reste imparfait
Pas de bulle face cam (voulu). Onglets « Inspect » et « Dependencies », et sélecteur de branche « main », absents (édition libre). « Staging » est construite dans l'éditeur de requête (SQL dans l'original). Page d'arrivée du Studio = « Guide » (tables dans l'original). Après sa modification, « Staging » reste 2ᵉ (ordre de création), comme l'original. Les onglets « Jobs » et « Runs » s'appellent tous deux « Exécutions » (traduction officielle). « B-Tree » lu « bi-tri » (Whisper entend « bitri »). Rendu à 30 i/s (original à 60 i/s). Données de pizzas recréées (mêmes colonnes, autres valeurs).

## 57. « New in Metabase 55: Keyboard shortcuts everywhere » (074, 0 min 45) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/Des raccourcis clavier partout - FR (doublage Clémence).mp4`, 45,05 s (= original), 1080p, 30 i/s, -16,6 LUFS. Voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy, même voix que `metabase-en-2-min`), **sans sous-titres** (demande de l'utilisateur ; `sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.2** (fr, thème clair).

**Choix de la vidéo.** Cinq sessions lancées à 21:23-21:24 avec la même consigne (« vidéo suivante pas encore faite »). Cette session a d'abord réservé la 057 « Library » (première vidéo libre), puis l'a abandonnée : elle est entièrement Pro (RETEX §56, PIÈGES v50). Les sessions se sont coordonnées par `send_message` et par des fichiers `RESERVATION` poussés sur `main` (« la réservation poussée la plus ancienne l'emporte »). 057, 058, 060, 063, 064 et 066 sont toutes Pro ou exigent Metabot. Répartition finale : 062, 071, 072, **074 (cette session)**, 075.

**Consignes particulières respectées.** La voix ne parle ni de version (« In Metabase version 55 we got… » → « Metabase a des raccourcis clavier partout ! »), ni d'abonnement, ni de pouce, ni de description. « Let me know what your favorite is » ne devient pas un appel à commenter : « Amusez-vous bien, et trouvez votre préféré ! ». « Cheers » → « À bientôt ! ». **Motion design de l'original** : il n'y a ni pastille de touches ni schéma, seulement la carte de fin. Elle est identique au pixel près à celle de la 059 et a été refaite en français par la même méthode (`cartes.py` réduit à la carte de fin) : coupe au noir, voile clair qui descend, paysage, disque au logo de points, vignette = capture réelle du tableau de bord FR, « Merci de votre attention ! », sans « Subscribe ».

**L'original.** Fenêtre Chrome claire sur fond `#4F9CE2`, bulle face cam, 5 zooms ×1,77. Déroulé : tableau de bord d'exemple « E-commerce Insights » ; touches 1, 2, 3, 2 (onglets) ; `[` deux fois (barre latérale) ; C puis D (« New dashboard », fermé par la croix) ; C puis M (nouveau modèle) ; `?` (fenêtre « Shortcuts ») ; défilement de « General » ; catégories Dashboard, Collection, Querying & the notebook, Admin, puis retour.

### Choix d'adaptation
- **Tout existe tel quel en 0.65 FR** : raccourcis identiques (« C puis Q/N/D/M… », `[`, `?`, chiffres des onglets), fenêtre « Raccourcis » avec ses 5 catégories (« Querying & the notebook » s'appelle « Questions »), « Nouveau tableau de bord », page « Utiliser l'éditeur de notebook / Utiliser une requête native ».
- **Données** : l'exemple « E-commerce Insights » de la 0.65 est celui de l'original ; il est traduit par l'API avec les noms de 001/037 (« Aperçu e-commerce »). Valeurs relatives à la date du jour, d'où des chiffres différents. L'onglet « Performance du portefeuille » montre des boîtes à moustaches au lieu du nuage de points.
- **Touches déduites de l'image** (aucune pastille dans l'original) : instants relevés à 30 i/s sur le changement d'écran.

### Temps par phase (horloge murale, 20/11/2026, départ 21:24 UTC = création de la session)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Choix de la vidéo : branches, réservation de 057 puis abandon (Pro), coordination avec 4 sessions sœurs, réservation de 074 sur `main`, vidéo par Git LFS, `installer.sh` | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 3 min (+ ~1 min de messages de coordination plus tard) | 0:03 |
| Analyse : planches, transcription, 5 zooms remesurés par SIFT (`detecter_zooms` : 0, fenêtre fausse), 25 actions à 30 i/s, touches déduites, contenu complet de la fenêtre « Shortcuts », carte de fin | **Analyse** (Sonnet 5.5, `medium`) | 6 min 49 | 0:10 |
| En parallèle : Metabase 0.65.6.2 FR, glossaire, `preparer_donnees.py` (exemple traduit), instantané, sondage des raccourcis (Playwright), `cartes.py` de fin (comparée au pixel à celle de 059) | principal | ~7 min | — |
| Scénario écrit d'un bloc : 2 essais `--debug --explore`, TERMINÉ ×2 | principal | 3 min | 0:13 |
| Traduction voyante : 11 répliques + 15 sous-titres, 0 bloquant ; relecture sans retouche | **Traducteur voyant** (Opus 5.5, `high`) | 2 min 40 | 0:16 |
| En parallèle : prise 1 (4 s de retard : molette), défilement rejoué par la page, prise 2 (0 retard), rendu d'essai sans voix, `comparer.py`, vignette de la carte de fin | principal | ~4 min | — |
| Voix : test sur la réplique 1, 10 autres en une passe, assemblage (décalage max 0,47 s), transcription, LUFS | **Voix** (Haiku 5.5, `low`) | 50 s | 0:18 |
| Rendu complet avec voix (1 min 20 sur 4 cœurs) | principal | 1 min 30 | **0:20 (première version livrable)** |
| Contrôle qualité : planches à 1 s, changements mesurés à 10 i/s dans les deux vidéos, zooms, voix `medium`, carte de fin : 0 bloquant, 5 gênants | **QA** (Opus 5.5, `high`) | 5 min 55 | 0:26 |
| Corrections QA : ancres posées à l'affichage réel (onglets, barre latérale, fenêtres, catégories), « et hop ! » recalé en raccourcissant deux silences du clip (aucun crédit), sortie du zoom 5, voile de fin ; prise 3, rendu, contrôle à 10 i/s (+0,2 s restants sur fenêtres et catégories), latence compensée, prise 4, rendu final, contrôle | principal | 10 min | 0:36 |
| README du projet, ligne `videos_fr/README.md`, RETEX, PIÈGES v51, fusion de `main`, commit, push | principal | ~6 min | **≈ 0 h 42** |

Modèle et effort réellement utilisés :
- principal : Opus 5.5 (effort de la session, non réglé par l'agent) ;
- Analyse : **Sonnet 5.5 `medium`** ;
- Traducteur voyant : **Opus 5.5 `high`** ;
- Voix : **Haiku 5.5 `low`** ;
- QA : **Opus 5.5 `high`**.

Tous ont été lancés avec les paramètres `model` et `effort` de l'outil Agent, `subagent_type: general-purpose`. Pas de sous-agent de scénario : vidéo de 45 s, un seul parcours.

Tokens des sous-agents : Analyse 203 k ; Traducteur 121 k ; Voix 85 k ; QA 164 k.
ElevenLabs : 11 répliques en une prise, aucune régénération, 401 caractères envoyés.

### Ce qui a marché
- **Sonder l'interface avant d'écrire le scénario** (2 scripts Playwright de 1 min) : tous les raccourcis de l'original vérifiés en FR, donc scénario écrit d'un bloc et TERMINÉ dès le 1ᵉʳ essai.
- **Carte de fin réutilisée** : comparaison au pixel avec la 059 (écart moyen 0,9/255), puis le `cartes.py` de 059 réduit à la carte de fin.
- **Recalage de la voix sans crédit** : `silencedetect` sur `voix_fr.wav`, puis segments du clip déplacés (silences raccourcis, durée totale conservée, réplique suivante inchangée).
- **Contrôle par bandes à 10 i/s original/FR** plutôt que par détection automatique (faussée par les zooms) : un décalage résiduel systématique de +0,2 s a été mesuré, puis compensé.

### Problèmes nouveaux (voir PIÈGES « Ajouts v51 »)
1. `mouse.wheel` sous Xvfb en mode fenêtré : 6 crans = 5 s de retard → défilement rejoué par la page (`scrollTo` « smooth »).
2. Ancre posée à l'appui de la touche : l'image change 0,3 à 0,6 s plus tard (rendu de l'onglet, fondu des fenêtres) → ancre avant la touche + ancre à l'affichage réel.
3. Même à l'affichage réel (DOM + 2 images), les fenêtres Mantine et la liste des catégories apparaissent encore +0,2 s plus tard dans la capture → décalage `LAT = 0.2` dans le scénario.
4. Cinq sessions lancées en même temps : propositions de répartition contradictoires. Le fichier `RESERVATION` poussé sur `main` tranche.

### Reste imparfait
Pas de barre Chrome ni de bulle face cam (voulu). Le chargement des onglets reste figé ~0,05 s, compressé. « Hop ! » du tableau de bord à 13,9 s pour une fenêtre à 13,4 s ; « et hop ! » du modèle à 17,2 s pour une page à 16,5 s (le « BAM » de l'original est à 16,84 s). La croix de « Nouveau tableau de bord » ne fait pas passer le champ « Nom » en rouge (« Required » dans l'original). Il manque le bref clic sur « Dashboard » avant « General » (32,0-32,3 dans l'original). Curseur au bord droit du cadre pendant le zoom 1, comme l'original. Audio 48 kHz mono.

## 58. « New in Metabase 51: Multiple time breakouts » (072, 59 s) avec `/traduire-video`

Nouvelle vidéo courte traitée de bout en bout, sans validation humaine. Livrée : `videos_fr/Plusieurs regroupements par date - FR (doublage Clémence).mp4`, 58,86 s (= original), 1920×1080, 30 i/s, -16,6 LUFS, voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (demande de l'utilisateur ; `sous_titres_fr.json` produit pour le contrôle, non incrusté). Metabase **0.65.6.2** (fr, édition libre, thème clair).

**Choix de la vidéo.** Cinq sessions lancées à 21:23 avec la même consigne (`list_sessions`). Deux propositions de répartition contradictoires ont circulé par `send_message`. Celle-ci a pris la seule vidéo attribuée à personne d'autre dans les deux propositions, la **072**, et a poussé sa réservation sur `main` dès 21:26 (`projets/<slug>/RESERVATION`, retirée à la livraison). Les sœurs ont ensuite constaté que 057, 058, 060, 063, 064 et 066 sont Pro (jeton) et se sont réparti 062, 071, 074 et 075.

**Consignes particulières respectées.** La voix ne parle ni de version (« In Metabase 51, you can now… » → « Désormais, découpez vos graphiques… »), ni d'abonnement, de pouce ou de description. L'original n'a ni motion design ni schéma, seulement une face cam plein cadre (0-6 s) qui se réduit en bulle. Elle est remplacée par une **carte titre animée** dans le style de la démo (fond `#F0F4FC`, logo de points) : titre, sous-titre, et un schéma qui se construit pendant la 1re réplique. Une carte « Created At » s'affiche, puis deux flèches vers les pastilles vertes de l'éditeur, « Created At: Année » et « Created At: Mois de l’année ». Ensuite, la fenêtre apparaît en fondu comme la face cam qui s'efface.

### Temps par phase (horloge murale, 20/11/2026, départ 21:24 UTC = première commande)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Choix de la vidéo (5 sessions sœurs, coordination, réservation poussée sur `main`), consignes, vidéo par Git LFS, dossier, `installer.sh` | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 2 min | 0:02 |
| Analyse : planches, transcription, `detecter_zooms` (0 zoom, confirmé), storyboard de 15 phrases et 48 actions relevées à 4 i/s, rapport | **Analyse** (Sonnet 5.5, `medium`) | 5 min 27 (21:26:20 → 21:31:47) | 0:08 |
| En parallèle : Metabase 0.65.6.2 (image neuve), configuration FR, glossaire, `preparer_donnees.py` (1 question, axes inversés au 1er essai), instantané, 5 essais d'exploration de l'interface (« Plus… », apostrophe `’`, palette) | principal | ~9 min | — |
| Scénario minuté : 6 essais `--debug` (barre de navigation ouverte, clic sur « Infos », caractères nuls), TERMINÉ ×2 dont `--explore`, `contexte_ecran.py` | principal | ~10 min (→ 21:45:21) | 0:21 |
| Traduction voyante : 11 répliques, sous-titres, textes de la carte titre, 0 bloquant ; relecture (réplique 2 raccourcie) | **Traducteur voyant** (Opus 5.5, `high`) | 2 min 07 | 0:24 |
| En parallèle : prise 1 (retard max 5,3 s, rattrapé par les ancres), `cartes.py`, rendu d'essai avec la voix anglaise | principal | ~6 min | — |
| Voix : test sur la réplique 1, 10 autres, assemblage (décalage max 0,06 s), transcription, -16,6 LUFS | **Voix** (Haiku 5.5, `low`) | 1 min 04 | 0:26 |
| Rendu v1 avec la voix FR (1 min 43) | principal | 2 min | 0:28 (première version livrable) |
| Contrôle qualité : clics mesurés à 4 i/s dans les deux vidéos, voix transcrite, artefacts ; 1 bloquant, 3 à corriger, 2 mineurs | **QA** (Opus 5.5, `high`) | 5 min 12 | 0:34 |
| Corrections : `fondu_fin`, infobulle, bouton « par mois » avancé, bulle d'URL, heures en 24 h, réplique 4 coupée dans son silence (aucun crédit), sous-titre de la carte ; prises 2 et 3, rendus | principal | 8 min | 0:42 |
| README du projet, ligne `videos_fr/README.md`, RETEX, PIÈGES v51, commit, push | principal | ~5 min | **≈ 0 h 47** |

Modèle et effort réellement utilisés :
- principal : Opus 5.5 (effort de la session, non réglé par l'agent) ;
- Analyse : **Sonnet 5.5 `medium`** ;
- Traducteur voyant : **Opus 5.5 `high`** ;
- Voix : **Haiku 5.5 `low`** ;
- QA : **Opus 5.5 `high`**.

Tous ont été lancés avec les paramètres `model` et `effort` de l'outil Agent, `subagent_type: general-purpose`. Pas de sous-agent de scénario : vidéo de 59 s, un seul écran.

Tokens des sous-agents : Analyse 206 k ; Traducteur 122 k ; Voix 85 k ; QA 210 k.
ElevenLabs : 11 générations (une prise par réplique), 715 caractères envoyés, aucune régénération.

### Ce qui a marché
- **Données identiques à +3 ans** : « Graphique annuel » recrée « YoY chart » (somme de Total, mois en abscisse, une série par année). Le tableau croisé redonne exactement les valeurs de l'original : minuit 22, 50, 113, 123, 108, 49, 27, total 492.
- **Exploration avant le scénario minuté** : un brouillon `scenes.js` sans tempo, lancé 5 fois en `--debug --explore`, a fait apparaître tous les écarts 0.65 avant d'écrire les instants : base puis table, bouton « par mois », bouton « Plus… », roue des options du tableau croisé, onglet « Mise en forme conditionnelle », palette.
- **Réplique coupée dans son silence** (méthode v8) : « …et, c'est nouveau, par Mois de l'année » posée à 21,9 s. « Mois » tombe à ≈ 23,3 s, contre 23,4 s pour « months of the year » dans l'original. Aucun crédit.

### Problèmes nouveaux (voir PIÈGES « Ajouts v52 »)
1. La bulle d'URL de Chrome persiste après la navigation si le `href` est remis avant le clic. Les éléments du menu « Nouveau » naviguent sans `href`.
2. Le sous-menu temporel s'ouvre au clic en 0.65 (au survol en 0.51) : le clic doit tomber à l'instant d'ouverture de l'original.
3. Traduction 0.65.6.2 : caractères nuls et de contrôle. Le correctif `corrigerTraduction` est généralisé.
4. `fondu_fin` par défaut de `composer.py` : la fenêtre disparaissait 2,9 s avant la fin.
5. Format 12 h des heures dans une interface française : réglage `custom-formatting`.

### Reste imparfait
- Pas de bulle face cam (voulu).
- Nombres au format anglais (60,000), réglage de Metabase.
- Les noms de colonnes et de tables restent en anglais (« Created At », « Timestamp », « Analytic Events »), comme les données d'exemple.
- Le choix de la table se fait en deux temps : la 0.65 n'affiche pas les « Récents » de l'original.
- La barre de navigation 0.65 est fermée au départ.
- À 47,2 s, le sélecteur de visualisations s'ouvre ≈ 0,3 s plus tard.
- Couleurs des séries différentes de l'original (palette 0.65).

## 59. « Metabase demo: See Metabase in action in 5 mins » (071, 4 min 41) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/Démo de Metabase en 5 minutes - FR (doublage Clémence).mp4`, 281,0 s (= original), **1710×1080** comme l'original, 30 i/s, -16,3 LUFS, voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (demande de l'utilisateur ; `sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.2** (fr, édition gratuite), instance **vierge** à chaque prise.

**Choix de la vidéo.** Cinq sessions lancées à 21:23 avec la même consigne (`list_sessions`). Cette session (2ᵉ par ordre de création) a d'abord proposé une répartition par ordre de création et réservé la **058**, puis a relu PIÈGES v49/v50 : 057 et 058 sont entièrement Pro. Rectificatif envoyé aux sœurs (`send_message`) : 060, 063, 064, 066 sont aussi Pro ou IA ; restaient 062, 071, 072, 074, 075, 077. Une sœur a proposé une autre répartition en parallèle ; les réservations poussées sur `main` ont tranché (072, 074, 075 sur `main`, 062 sur une branche). **071** était libre : réservation poussée sur `main` (`projets/<slug>/RESERVATION`, retirée à la livraison).

**Consignes particulières respectées.** Pas de présentation (« this is Jess from Metabase » supprimé), ni version, ni abonnement à une chaîne, ni pouce, ni description ; « starter instance » (offre Cloud) → « un Metabase tout neuf » ; l'essai gratuit de 14 jours → invitation neutre (« Le mieux, c'est de vous lancer : connectez votre base de données, explorez vos données… »), puis « Merci de votre attention, à bientôt ! ». **Aucun motion design ni schéma dans l'original** (une face cam en bulle du début à la fin, et l'animation de téléchargement du navigateur à 240,5 s) : rien à répliquer ; la face cam n'est pas reproduite, l'animation de téléchargement est remplacée par la notification de Metabase, fermée à 243 s.

L'original : Metabase ≈ 0.52 sur fond bleu pâle `#E0E9F6`, fenêtre 1478×846 à l'échelle 1 dans un cadre 1710×1080. Assistant d'installation (langue, utilisateur pré-rempli, usage, « I'll add my data later », préférences, « Take me to Metabase ») ; Browse data → Sample Database → Orders → Total → Sum over time → enregistré dans une nouvelle collection « Acme store » ; New → Question → Orders + People, Total > 100, Count par State → carte (Texas 393) ; clic sur le Texas → Break out by → Category → barres ; nouveau tableau de bord « Our stats », deux autres cartes, Tab 2, filtre Relative Date auto-connecté, « This Year » ; export PDF, abonnements, partage.

### Choix d'adaptation
- **Assistant filmé sur une instance vierge** (méthode de 061, `sans_connexion`) : 0.65 n'a plus d'étape « langue » (sélecteur en haut à droite), « C'est parti » prend l'instant du « Next » de la langue ; formulaire rempli d'un coup (pré-rempli dans l'original) ; « Continuer avec les données d'exemple » = « I'll add my data later » ; réglages invisibles faits par l'API avec la session de l'utilisatrice créée (SMTP factice pour les abonnements, partage public).
- **Même intention, nouveau chemin** : notification « Enregistré / Ajouter ceci à un tableau de bord » au lieu de la fenêtre « Saved! » ; sélecteur de collection en fenêtre (« Nouvelle collection », « Sélectionner cette collection ») ; « Enregistrer en tant que nouvelle question » pour la question issue de la carte ; « Visualisation → Barres » après « Ventiler par… » (0.65 garde une carte grise) ; « Sélecteur de date » + opérateur « Date relative » ; export PDF dans le menu de partage.
- **Données de l'original retrouvées sans rien préparer** : Texas = 393 commandes de plus de 100, barres au Texas 68 / 92 / 117 / 116 (original ≈ 68 / 87 / 105 / 103). « Cette année » = 2026 (base d'exemple décalée) : la voix dit seulement que le Texas reste en tête et que la courbe grimpe.

### Temps par phase (horloge murale, 20/11/2026, départ 21:23 UTC = lecture de la demande)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Choix de la vidéo : branches, `list_sessions`, répartition proposée, 058 réservée puis abandonnée (Pro), rectificatif, 071 réservée sur `main` ; consignes, vidéo par Git LFS, `installer.sh` | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 4 min (+ coordination en parallèle jusqu'à 21:35) | 0:04 |
| Analyse : planches, transcription, `detecter_zooms` (6 zooms dont 2 faux) → 8 zooms remesurés par SIFT, 41 phrases, 113 actions à 4 i/s (recoupées à 10 i/s), objets, remarques de version | **Analyse** (Sonnet 5.5, `medium`) | 13 min (21:27 → 21:40) | 0:17 |
| En parallèle : Metabase 0.65.6.2 FR, glossaire, `preparer_donnees.py` (instance vierge), sonde de l'assistant 0.65 | principal | ~12 min | — |
| Scénario : 9 essais `--debug --explore` (fenêtre de collection, mesure « fonction ou métrique », carte grise après la ventilation, texte SVG, question dérivée, « Sélectionner », icône `move_card`, opérateur « Date relative »), TERMINÉ ×2, `contexte_ecran.py` | principal | 38 min (→ 22:19) | 0:56 |
| Traduction voyante : 46 répliques + 52 sous-titres, 0 bloquant ; relecture (« insights » → « découvertes ») | **Traducteur voyant** (Opus 5.5, `high`) | 6 min | 1:02 |
| En parallèle : prise 1 (retard max 3,8 s, une ancre non monotone retirée), rendu muet, comparaison image par image : courbe non filtrée (connexion automatique ratée), bulle de téléchargement de Chrome, encart IA | principal | ~15 min | — |
| Voix : test sur la réplique 1, 45 autres, assemblage (décalage max 0,06 s), transcription ; puis contrôle `medium` des 4 répliques douteuses par le principal : réplique 41 reformulée et régénérée (« Plein d'options » entendu « Clins d'options ») | **Voix** (Haiku 5.5, `low`) + principal | 3 min 36 + 2 min | 1:08 |
| Corrections (connexion du filtre avec repli, `dispatchEvent` du téléchargement, encart IA, « Aujourd''hui »), prise 2, rendu v1 avec la voix | principal | 16 min | **1:24 (première version livrable)** |
| Contrôle qualité : 30 changements d'écran mesurés à 10 i/s dans les deux vidéos (±0,3 s), zooms, voix, artefacts : 0 bloquant, 4 gênants, 8 mineurs | **QA** (Opus 5.5, `high`) | 8 min | 1:32 |
| En parallèle : bulles d'URL de Chrome sur les liens (méthode de 040), Texas mesuré sur carte stable, prise 3 | principal | ~8 min | — |
| Corrections QA (ancres après « Sélectionner » et « Sauvegarder », zooms C/D/G recadrés, trajets du curseur sans infobulle, notification de téléchargement fermée, curseur caché avant 10,3 s, barre latérale fermée), `--debug`, prise 4, rendu final, contrôle pleine résolution | principal | 17 min | 1:49 |
| README du projet, ligne `videos_fr/README.md`, RETEX, PIÈGES v53, fusion de `main`, commit, push | principal | ~8 min | **≈ 1 h 57** |

Modèle et effort réellement utilisés :
- principal : Opus 5.5 (effort de la session, non réglé par l'agent) ;
- Analyse : **Sonnet 5.5 `medium`** ;
- Traducteur voyant : **Opus 5.5 `high`** ;
- Voix : **Haiku 5.5 `low`** ;
- QA : **Opus 5.5 `high`**.

Tous ont été lancés avec les paramètres `model` et `effort` de l'outil Agent, `subagent_type: general-purpose`. Pas de sous-agent de scénario : un seul parcours continu (chaque étape dépend des objets créés aux étapes précédentes sur la même instance vierge), écrit et mis au point par le principal.

Tokens des sous-agents : Analyse 297 k ; Traducteur 184 k ; Voix 88 k ; QA 260 k.
ElevenLabs : 47 générations (46 + 1 réplique reformulée), ≈ 3 160 caractères ; compteur ≈ 78 780 / 131 000 après génération (offre Creator, compte partagé avec les sessions sœurs).

### Ce qui a marché
- **Une instance vierge par prise** suffit pour une démo complète de 5 min : aucune donnée à préparer, tout est créé pendant la prise (collection, 3 questions, tableau de bord à onglets, filtre).
- **Rendu muet de la 1re prise comparé image par image à l'original** pendant la voix et avant la QA : 3 défauts invisibles en `--debug` (connexion automatique, bulle de téléchargement, encart IA) trouvés une prise plus tôt.
- **QA en parallèle d'une prise de correction** : les défauts déjà connus sont donnés au QA pour qu'il ne les re-signale pas.

### Problèmes nouveaux (voir PIÈGES « Ajouts v53 »)
1. Connexion automatique du filtre faite en `--debug` mais pas toujours en prise réelle : attendre puis relier à la main en repli.
2. Export PDF 0.65 déclenché par `dispatchEvent` : la neutralisation de `click()` ne suffit pas.
3. Fenêtre de choix de collection 0.65 : étape en plus et roue de « Sauvegarder » étirée au montage sans ancre de fermeture.
4. Carte mesurée trop tôt en prise réelle (position du Texas fausse) ; curseur qui traverse la carte après un enregistrement (infobulles parasites).

### Reste imparfait
- Pas de bulle face cam (voulu).
- Pas d'étape « langue » dans l'assistant 0.65.
- Passage « Visualisation → Barres » (≈ 1,5 s) absent de l'original, avec le volet des types de graphiques.
- La carte du tableau de bord sur « Cette année » est pâle (petits nombres, États gris), contrairement à l'original.
- Nombres au format anglais (51,343.07), réglage de Metabase.
- Noms de colonnes et de tables en anglais (données d'exemple), comme dans l'original.
- Barre latérale ouverte sur l'accueil (fermée sur la table), menu de partage 0.65 plus riche (« Copier le lien », « Inviter quelqu'un à afficher ceci »).

## 60. « New in Metabase 57: Metabase documents » (075, 1 min 43) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents. Livrée : `videos_fr/Les documents de Metabase - FR (doublage Clémence).mp4`, 102,6 s (= original), 1080p, 30 i/s, -16,1 LUFS. Voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (demande de l'utilisateur ; `sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.2** (fr, édition libre, thème clair).

**Choix de la vidéo.** Cinq sessions « Vidéo suivante Clémence » ont été lancées à quelques secondes d'écart. Celle-ci, la plus ancienne, a envoyé une répartition par `send_message` et poussé une réservation sur `main`. La 060 « Schema viewer » était prévue, mais elle est entièrement Pro (`schema-viewer: false`, page « Passer à Pro ») ; 063, 064 et 066 aussi (`content_verification`, `cache_preemptive`, `metabot-v3`). Elle a été abandonnée comme 057/058 (choix de l'utilisateur en §56) au profit de la 075, le secours annoncé. Répartition finale : 062, 071, 072, 074, 075 ; 077 libre.

**Consignes particulières respectées.**
- La voix ne parle ni de version (« Give it a try with Metabase 57 » → « À vous de raconter vos données ! »), ni de nouveauté (« Introducing… » → « Voici les documents. »), ni d'abonnement, de pouce ou de description.
- Motion design de l'original refait en français : le **voile noir de mise en valeur** du menu « / » (sur « Graphique » et « Lien », à la place de « Ask Metabot » et « Chart ») et la **carte de fin** (voile clair qui descend, paysage, emplacements, vignette du document FR, sans « Subscribe »).

**L'original.** Fenêtre claire 1612×831 sur fond `#519CE2`, interface à l'échelle 1:1, bulle face cam, 2 zooms ×1,684 à point fixe. Un seul écran, le document « Customer shopping behavior report (Q4) » :
- défilement, graphique agrandi, graphique glissé à côté d'un autre, séparateur ;
- triple-clic et barre de mise en forme, nouveau titre « Payment method » ;
- menu « / » → « Chart » (liste des éléments récents), puis « Ask Metabot » qui crée un graphique « Average Purchase Amount by Payment Method » ;
- infobulles, menu « … » (Edit Query, Edit Visualization, Replace) ;
- commentaire « @Matthew… », réaction.

### Adaptation à l'édition libre 0.65
- **Documents présents** : menu « Nouveau » → « Document », menu « / » (« Graphique », « Lien », « Mise en forme »), graphiques intégrés redimensionnables et côte à côte (`flexContainer`), commentaires avec mention, réactions, menu « … » (« Modifier la visualisation », « Modifier la requête », « Remplacer »).
- **« Ask Metabot » absent** : le graphique est construit en direct par « Graphique » → « Nouveau graphique » → « Nouvelle Question » (fenêtre « Créer une nouvelle question » : recherche « comportement », Résumer « Moyenne de Montant d'achat » par « Moyen de paiement », « Enregistrer et utiliser »), dans le créneau où Metabot « travaille » (54-63 s). La voix le décrit.
- **Données** : `generer_achats.py`, 1 000 achats synthétiques dont les agrégats sont ceux de l'original (effectifs par tranche d'âge et par catégorie, moyennes par saison, par moyen de paiement — infobulles 69,16 / 100,25 / 95,37 —, piles par catégorie × abonné, totaux par État), libellés français, euros. Ajustement multiplicatif (IPF) puis correction au centime. Le « 3,900 transactions » de l'original, incohérent avec ses graphiques (somme 1 000), devient « 1 000 ».
- **Document** créé par l'API (`POST /api/document`, cartes `cards` à ids négatifs) au nom du compte de chaque prise, pour que l'auteur affiché soit « Camille Laurent ».

### Temps par phase (horloge murale, 20/11/2026, départ 21:23 UTC = lecture des consignes)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Choix de la vidéo : 5 sessions parallèles (répartition par `send_message`, réservation poussée), 060 Pro (jeton et page vérifiés, analyse arrêtée), 063/064/066 Pro → 075 ; Git LFS, `installer.sh`, Metabase | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 5 min | 0:05 |
| Analyse : planches, transcription, zooms SIFT (2 × 1,684, `fenetre_ref` corrigée), 22 phrases, 63 actions (clics à 10 i/s), contenu complet du document et valeurs de chaque graphique, motion design | **Analyse** (Sonnet 5.5, `medium`) | 16 min | 0:21 |
| En parallèle : sondage de l'édition libre (Documents, menu « / », « Nouvelle Question », commentaires, format ProseMirror de `POST /api/document`, nœud `flexContainer`), `generer_achats.py`, `preparer_donnees.py` | principal | ~17 min | — |
| Données et document : import CSV (virgule décimale), noms des champs, noms techniques dans les réglages, normalisation ProseMirror | principal | 13 min | 0:34 |
| Scénario : ~20 essais `--debug` (poignées par curseur CSS, glisser HTML5, barre de mise en forme, Échap qui garde le « / », menu « / » coupé → ligne vers y = 300, éléments récents par pages consultées, fenêtre « Créer une nouvelle question », panneau des commentaires, mention, émojis), TERMINÉ ×2, `--explore`, `contexte_ecran.py` | principal | 25 min | 0:59 |
| Traduction voyante : 22 répliques + sous-titres, 0 bloquant ; relecture sans retouche | **Traducteur voyant** (Opus 5.5, `high`) | 3 min | 1:02 |
| En parallèle : prise 1, `cartes.py` (voile, carte de fin) | principal | ~4 min | — |
| Voix : test sur la réplique 1, 21 autres en une passe, assemblage (décalage max 0,06 s), transcription `medium`, -16,1 LUFS | **Voix** (Haiku 5.5, `low`) | 2 min | 1:04 |
| En parallèle : rendu de contrôle muet, comparaison ; corrections (résultat de recherche visé dans la liste et non le fil d'Ariane, voile sur deux entrées, point fixe du zoom 1), prise 2, rendu avec voix | principal | 8 min | **1:12 (première version livrable)** |
| Contrôle qualité : instants mesurés à 10 i/s, zooms, voile, voix, consignes | **QA** (Opus 5.5, `high`) | 9 min | 1:21 |
| Corrections QA : infobulles (micro-mouvement, temps réel d'affichage), glisser (curseur sur `dragover`, amorce, image de glissement), ancre du graphique créé (libellés d'axe), commentaire sur le titre, bulle d'URL, comptes et exemples hors de la liste des mentions, clics avancés, défilement en trois paliers, réplique 21 recalée ; prise 3, prise 4 (échec : ligne « / » créée au-dessus du titre), diagnostic, prise 5, rendu final | principal | 37 min | 1:58 |
| README du projet, ligne `videos_fr/README.md`, RETEX, PIÈGES v53, fusion de `main`, commit, push | principal | ~8 min | **≈ 2 h 06** |

Modèle et effort réellement utilisés :
- principal : Opus 5.5 (effort de la session, non réglé par l'agent) ;
- Analyse : **Sonnet 5.5 `medium`** ;
- Traducteur voyant : **Opus 5.5 `high`** ;
- Voix : **Haiku 5.5 `low`** ;
- QA : **Opus 5.5 `high`**.

Tous ont été lancés avec les paramètres `model` et `effort` de l'outil Agent, `subagent_type: general-purpose`. Pas de sous-agent de scénario : vidéo de 1 min 43, un seul écran. Une première analyse (Sonnet `medium`, vidéo 060) a été arrêtée après 2 min, à l'abandon de la 060.

Tokens des sous-agents : Analyse 343 k ; Traducteur 135 k ; Voix 86 k ; QA 214 k.
ElevenLabs : 22 répliques en une prise, aucune régénération (la réplique 21 a été déplacée de 85,04 à 86,6 s par simple réassemblage), 1 061 caractères envoyés ; compteur **79 213** / 131 000 après génération (offre Creator).

### Ce qui a marché
- **Sonder l'édition libre avant d'écrire** (Playwright sans tempo) : format exact de `POST /api/document` relevé sur la requête du navigateur, nom des nœuds (`flexContainer`, `resizeNode`, `cardEmbed`) lu dans le paquet JavaScript du document.
- **Données construites à rebours depuis les graphiques** : toutes les valeurs lues dans l'original (étiquettes, infobulles) retombent au centime.
- **Remplacer Metabot par un geste réel** de même durée plutôt qu'une illustration : l'écran reste entièrement réel et la voix suit.
- **Point fixe du zoom recalé** pour un menu qui s'ouvre dans l'autre sens, en gardant les instants de l'original ; bas de la fenêtre au bas du cadre (pas de bande de fond).

### Problèmes nouveaux (voir PIÈGES « Ajouts v54 »)
1. Import CSV en texte à cause de la virgule décimale française déjà réglée.
2. Contenu ProseMirror à normaliser (sinon « Sauvegarder » dès l'ouverture) ; réglages de graphique par nom technique de colonne.
3. Glisser HTML5 : curseur factice figé et pas d'image de glissement sous Xvfb → `cursor.js` suit `drag`/`dragover` (**outil modifié, générique**), amorce, copie translucide de la carte.
4. Sélection de ProseMirror en retard après « H1 » : Entrée effaçait le titre ou créait la ligne au-dessus, de façon intermittente (prise 4) → clic en fin de titre + 350 ms + contrôle.
5. Prise en retard de 3 s dans la fenêtre de requête : une attente entre deux survols est comprimée à rien, l'infobulle n'a pas le temps d'apparaître → temps réel d'affichage avant une ancre.

### Reste imparfait
Pas de bulle face cam (voulu). « Ask Metabot » remplacé par « Nouvelle Question » ; titre automatique du graphique, long (« Données de comportement d'achat, Moyenne de Montant d'achat, Regroupé par Moyen de paiement »). Menu « / » ouvert vers le bas (vers le haut dans l'original), d'où une page défilée d'environ 300 px de plus de 31 à 41 s. Image de glissement imitée (copie translucide). Curseur flèche (et non de redimensionnement) sur les poignées. Bouton « Sauvegarder » visible après les premières modifications. C'est l'autrice du commentaire qui ajoute la réaction. Montants affichés « €96,34 » (format 0.65). Tables « Accounts » et « People » de la base d'exemple dans la liste des mentions (l'original montre aussi des éléments anglais). « s'y mêlent » transcrit « similaires » par Whisper (prononciation correcte). Rendu à 30 i/s (original à 60 i/s).

## 61. « How Metabase works with your database » (062, 7 min 19) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/Comment Metabase travaille avec votre base de données - FR (doublage Clémence).mp4`, 439,37 s (= original), 1080p, 30 i/s, -16,2 LUFS. Voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (demande de l'utilisateur ; `sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.2** (fr, édition libre).

**Choix de la vidéo.** Cinq sessions « vidéo suivante » lancées en 1 min ; coordination par `send_message` et commits de réservation poussés (PIÈGES v49). 057, 058, 060, 063, 064 et 066 sont des fonctions Pro ou d'IA (jeton de l'édition libre) ; la 062 est la première vidéo libre faisable sans Pro. Réservation poussée à 21:25:28 (`EN_COURS.md`), confirmée aux autres sessions.

**L'original : un « tableau lumineux ».** Une présentatrice face caméra dessine au feutre lumineux un schéma (METABASE + graphique, Your DB, Query / Results, QB & SQL, App DB, META DATA, CACHE, MODELS) pendant ≈ 80 % de la durée ; 7 passages Metabase (fenêtre 1518×844 sur fond `#ECF5FA`), 3 incrustations Metabase et une vignette de tableau de bord posées sur la face cam ; carte de fin YouTube « Subscribe ».

**Consignes particulières respectées.**
- Aucune mention d'abonnement, de pouce, de description ni de version : « check out the links in the description » → « La documentation de Metabase détaille chacun de ces processus. » ; « See you next time » → « À bientôt ! ».
- **Motion design de l'original répliqué** : le schéma du tableau lumineux devient un **schéma animé français** (`anim/anim.html`) : même composition, traits « à la main » (courbes de Catmull-Rom légèrement tremblées, lueur SVG, police Caveat), chaque élément tracé à l'instant où la présentatrice le trace (20 éléments relevés à 4 i/s). Ses gestes qui désignent un élément deviennent une **surbrillance avec halo** ; des **points lumineux** parcourent les flèches quand la voix parle de la requête, des résultats, des métadonnées, du cache ou des modèles. La mascotte « boîte noire » posée sur le code SQL et la vignette de tableau de bord sont refaites (SVG injecté ; capture réelle du tableau de bord d'exemple, libellés traduits).
- Carte de fin « Subscribe » → logo Metabase animé (`fin_logo` « assemblage ») sur le fond clair de la carte.

### Temps par phase (horloge murale, 20-21/11/2026, départ 21:23:40 UTC = première commande)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes, état de `main` et des branches, coordination des 5 sessions, réservation poussée, vidéo par Git LFS, planche d'aperçu | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 5 min | 0:05 |
| Analyse : planches, transcription, `detecter_zooms` (inutilisable : face cam / fond clair) → 10 zooms par SIFT ; 16 segments (coupes à ±1 image), 20 éléments de schéma et 20 pointages relevés, 109 actions à 4 i/s, 4 incrustations | **Analyse** (Sonnet 5.5, `medium`) | 16 min (968 s) | 0:21 |
| En parallèle : `installer.sh`, Metabase 0.65.6.2 FR, glossaire, requête SQL testée (« 2027-01-01 » redonne 12/21/21/17), `preparer_donnees.py`, instantané, schéma animé v1 | principal | 16 min | — |
| Scénario des 10 passages Metabase (instance dédiée sur le port 3001, prise de test à lui, TERMINÉ ×2, `--explore`) | **Scénario par scène** (Opus 5.5, `xhigh`) | 87 min | 1:50 |
| En parallèle : schéma calé sur les instants mesurés, fenêtre remesurée (1518×844, signalée par le sous-agent), prise d'essai du schéma, plein cadre au montage (×1080/844), vignette, logo de fin | principal | ≈ 35 min | — |
| Test à vide complet (`--debug --explore`, 156 s), `contexte_ecran.py` | principal | 3 min | 1:53 |
| Traduction voyante : 53 répliques + 94 sous-titres + libellés du schéma, 0 bloquant | **Traducteur voyant** (Opus 5.5, `high`) | 4 min (223 s) | 1:57 |
| En parallèle : prise 1 (8 min, retard max 2,8 s) | principal | 8 min | — |
| Voix : test sur la réplique 1, 52 autres, assemblage (décalage max 0,11 s), transcription, -16,1 LUFS | **Voix** (Haiku 5.5, `low`) | 4 min 30 | 2:02 |
| Rendu 1 (4 segments, 830 s) + piste FR | principal | 14 min | **2:16 (première version livrable)** |
| Contrôle qualité : 21 coupes, tracés, clics, zooms, voix, LUFS mesurés dans les deux vidéos | **QA** (Opus 5.5, `high`) | 12 min (716 s) | 2:28 |
| Corrections QA (bornes des zooms sur la grille des images, dézoom de 86 s, 4 répliques découpées dans leurs silences, départ des tracés, vignette traduite) ; en parallèle de la prise 2 (8 min, retard max 2,6 s) et du rendu final (822 s) : README, RETEX, PIÈGES v55 | principal | 30 min | 2:58 |
| Contrôle du rendu final (images aux coupes, vignette, durée, LUFS), livraison, fusion de `main`, commit, push | principal | ~8 min | **≈ 3 h 05** |

Modèle et effort réellement utilisés :
- principal : Opus 5.5 (effort de la session, non réglé par l'agent) ;
- Analyse : **Sonnet 5.5 `medium`** ;
- Scénario par scène (passages Metabase) : **Opus 5.5 `xhigh`** ;
- Traducteur voyant : **Opus 5.5 `high`** ;
- Voix : **Haiku 5.5 `low`** ;
- QA : **Opus 5.5 `high`**.

Tous lancés avec les paramètres `model` et `effort` de l'outil Agent, `subagent_type: general-purpose`.
Tokens des sous-agents : Analyse 307 k ; Scénario 626 k ; Traducteur 166 k ; Voix 95 k ; QA 235 k.
ElevenLabs : 53 répliques en une prise, aucune régénération, ≈ 4 910 caractères envoyés ; compteur 79 213 avant, 81 370 relevé ensuite (compteur en retard et partagé avec d'autres sessions) / 131 000 (offre Creator).

### Ce qui a marché
- **Schéma rejoué au lieu d'être effacé** : la face cam (≈ 80 % de la vidéo) n'est pas une perte, le schéma animé porte le propos ; tracés calés à ±0,3 s, surbrillances aux gestes de la présentatrice.
- **Partage du travail** : sous-agent Opus `xhigh` sur les 10 passages Metabase avec **sa propre instance** (`docker run … metabase-fr-pret` sur le port 3001, `MB_BASE`, copie du projet pour ses prises), pendant que le principal faisait le schéma, le montage et la fin. `scenes.js` fusionne `scenes_anim.js` et `scenes_mb.js` dans l'ordre de la vidéo ; `commun.js` partage `coupe()`.
- **Découper les clips déjà payés** (Whisper mot à mot + creux d'énergie RMS) pour que 4 répliques tombent sur l'action : 0 crédit.

### Problèmes nouveaux (voir PIÈGES « Ajouts v55 »)
1. `fenetre_ref` du storyboard incluait l'ombre (1610×933) : la vraie fenêtre fait 1518×844 ; mesurée sur le blanc de 8 plans.
2. Latence de peinture uniforme de 0,27 s (prise réelle) : corrigée globalement par `--t0` (t0 + 0,27) plutôt que dans chaque ancre.
3. Première image de chaque passage au cadrage du plan précédent : bornes de zoom posées exactement sur l'instant de coupe.
4. Une réplique longue qui finit avant l'action (texte FR plus court) : découpée dans ses silences.

### Reste imparfait
Pas de présentatrice (voulu) ; au début, le schéma n'occupe que la droite du cadre (la base de l'application apparaît à gauche à 217 s, comme dans l'original). Incrustations rendues en coupes vers la fenêtre complète zoomée (le schéma disparaît 4 à 6 s). Données décalées : requête SQL sur « 2027-01-01 », Doohickey 713 au lieu de 1 251, calendrier en 2026. Petits sélecteurs de données de la 0.65 au lieu des fenêtres « Pick your starting data / Pick data to join » (un clic de plus). Vignette : tableau de bord d'exemple « E-commerce Insights » (libellés traduits à l'affichage, sauf le titre, les onglets et la phrase d'introduction ; nombres au format anglais) au lieu de « Quarterly KPIs ». Flou de mouvement pendant les zooms (composer.py). Curseur absent pendant le passage de 84-92 s (présent dans l'original vers 88 s). Rendu à 30 i/s.

## 62. « New in Metabase 60: Visualization improvements » (077, 1 min) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout avec des sous-agents. Livrée : `videos_fr/Améliorations des visualisations - FR (doublage Clémence).mp4`, 60,0 s (= original), 1080p, 30 i/s, -16,2 LUFS. Voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (demande de l'utilisateur ; `sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.3** (fr, édition libre, thème clair).

**Choix de la vidéo.** Quatre sessions « Vidéo suivante Clémence » ont été lancées à 08:30 avec la même consigne (`list_sessions`). D'après §56-§61 et PIÈGES v50/v54, la 077 était la seule vidéo restante faisable en édition libre (057, 058, 060, 063, 064, 066 : Pro ou IA). Réservation poussée sur `main` à 08:32 (`projets/<slug>/RESERVATION`, retirée à la livraison), puis message aux trois sœurs. Deux ont confirmé qu'elles laissaient la 077 et demandaient à l'utilisateur quoi faire ensuite. Une sœur a ensuite réservé la 057.

**Consignes particulières respectées.**
- La voix ne parle ni de version (« the smallest features we shipped in version 60 » → « De petites améliorations, peut-être, mais écoutez bien ! » ; « try them now with Metabase version 60 » → « Essayez-les dès maintenant dans Metabase ! »), ni d'abonnement, ni de pouce, ni de description.
- Motion design de l'original refait en français : la **carte de fin** (voile clair qui descend, paysage au trait, disque et vignette ; logo de points et capture réelle de l'écran FR dans les emplacements vides de l'original), sans « Subscribe » ni sa flèche manuscrite.
- La face cam plein cadre du début (0-4,83) devient une **carte titre animée** « Améliorations des visualisations » dans le style des cartes de la série (fond bleu de la démo, logo de points, paysage) : les trois nouveautés montrées apparaissent l'une après l'autre ; fondu enchaîné vers la démo à 4,8-5,0 comme l'original. Pas de bulle face cam.

**Adaptations à la 0.65.6.3.**
- « Split series into panels » n'existe plus sous ce nom : c'est le même réglage `graph.split_panels`, intitulé « Stack series » / **« Empiler les séries »** (trouvé dans le bundle JS de l'image, rendu vérifié : un panneau et un axe Y par série, axe X commun). La voix cite le libellé de l'écran.
- « Figer les colonnes / lignes » : champs vides par défaut (l'original affiche 4 et 2) et rien n'est figé tant qu'ils le sont : 4 puis 2 sont saisis pendant le passage du curseur de l'original sur ces champs.
- Popover de série (« … » du volet « Données ») : identique (« Type d’affichage » ligne / aires / barres) ; « On » y est traduit « Le » par Metabase, corrigé à l'affichage en « Activé ».
- Les deux questions de l'original sont ad hoc : ouvertes par URL (`/question#…`), aucun objet à créer ; seul le format de date est passé au français.

**Temps par phase (horloge murale, session démarrée à 08:31).**

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes, état de `main`, `list_sessions`, réservation de 077 poussée, messages aux 3 sœurs, vidéo par Git LFS | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 3 min | 0:03 |
| Analyse : planches, transcription, zooms par SIFT (`detecter_zooms` : 0), 35 actions (clics à 60 i/s), fenêtre mesurée sur le blanc, motion design, écrans de départ | **Analyse** (Sonnet 5.5, `medium`) | 16 min 30 (989 s) | 0:19 |
| En parallèle : `installer.sh`, image Metabase (quota du miroir dépassé : nouvel essai), 0.65.6.3 FR, glossaire, sondes Playwright (réglages du tableau, « Empiler les séries » = `graph.split_panels`), `preparer_donnees.py`, instantané, `cartes.py` (carte titre + fin) | principal | ≈ 16 min | — |
| Config (viewport 1520×786 mesuré sur le volet de réglages, 3 zooms convertis), `scenes.js`, 3 tests à vide (`--debug --explore`, saisie 4/2 ajoutée), `contexte_ecran.py` | principal | 7 min | 0:26 |
| Traduction voyante : 12 répliques, 19 sous-titres, 0 bloquant | **Traducteur voyant** (Opus 5.5, `high`) | 1 min 45 (103 s) | 0:28 |
| En parallèle : prise 1, rendu d'essai avec la voix anglaise | principal | 4 min | — |
| Voix : test sur la réplique 1, 11 autres, assemblage (décalage max 0,06 s), transcription, -16,2 LUFS | **Voix** (Haiku 5.5, `low`) | 1 min (61 s) | 0:29 |
| Prises 2 à 4 et rendus d'essai 2 à 5 : défilement vertical absent de la prise (hauteur de ligne mal mesurée, `scrollTo` instantané), ancres « peintes », interrupteurs et onglets attendus dans leur état réel, `--t0` + 0,2 s mesuré | principal | 18 min | **0:47 (première version livrable)** |
| Contrôle qualité : paires d'images à 5 i/s autour de 16 clics, bords des zooms, transcription, LUFS | **QA** (Opus 5.5, `high`) | 6 min (362 s) | 0:53 |
| Corrections QA : réplique 3 découpée à ses silences et recalée sur les clics (`recaler_voix.py`, 0 crédit), cadrage du zoom 1, « Le » → « Activé », prise 5, rendu final (122 s), contrôle par paires d'images | principal | 6 min | 0:59 |
| Livraison : README du projet et de `videos_fr`, RETEX, PIÈGES v56, fusion de `main`, commit, push | principal | ≈ 4 min | **≈ 1 h 03** |

Modèle et effort réellement utilisés :
- principal : Opus 5.5 (effort de la session, non réglé par l'agent) ;
- Analyse : **Sonnet 5.5 `medium`** ;
- Traducteur voyant : **Opus 5.5 `high`** ;
- Voix : **Haiku 5.5 `low`** ;
- QA : **Opus 5.5 `high`** ;
- pas de sous-agent de scénario par scène (vidéo d'une minute, scénario écrit par le principal).

Tous lancés avec les paramètres `model` et `effort` de l'outil Agent, `subagent_type: general-purpose`.
Tokens des sous-agents : Analyse 272 k ; Traducteur 109 k ; Voix 87 k ; QA 166 k.
ElevenLabs : 12 répliques en une prise, aucune régénération, 707 caractères envoyés (≈ 707 crédits).

### Ce qui a marché
- **Vérifier dans le code avant de déclarer une fonction disparue** : « Split series into panels » absent du glossaire et de l'écran, mais `graph.split_panels` présent dans le bundle, sous un autre titre.
- **Corriger au montage plutôt que refilmer** : latence de capture par `--t0` (+0,2 s), voix recalée en découpant le clip payé. Une seule prise de plus, pour une correction d'affichage.

### Problèmes nouveaux (voir PIÈGES « Ajouts v56 »)
1. Défilement vertical absent de la prise réelle seulement : hauteur de ligne mesurée à 1 px (arrondis des positions à dpr 1,58), et conteneur qui défile en douceur en mode fenêtré.
2. Interrupteurs du tableau basculés ~0,9 s après le clic (nouveau rendu de 2 000 lignes) : ancre sur l'état `checked` peint.
3. Panneaux d'onglets inactifs présents dans le DOM : attendre l'onglet `selected`.
4. `rendu_parallele.py --t0` attend un **fichier**, pas un nombre.

### Reste imparfait
Pas de face cam (voulue). Défilement vertical du tableau gelé ≈ 0,5 s plus tard et plus long que l'original (17,4-19,2), flou du dézoom de 16,5 s un peu plus long (rendu des 2 000 lignes). « Doohickey » prononcé à peu près « dou-ki ». Curseur plus petit que celui de l'original. « Expected Invoice » vaut 1 au lieu de true (base d'exemple SQLite). Rendu à 30 i/s.

## 63. « New in Metabase 59: Library » (057, 1 min 45) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout avec des sous-agents. Livrée : `videos_fr/La Bibliothèque - FR (doublage Clémence).mp4`, 105,17 s (= original), 1080p, 30 i/s, -16,3 LUFS. Voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (`sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.3** (fr, **édition libre**, thème sombre comme l'original).

**Choix de la vidéo.** Quatre sessions « vidéo suivante » lancées à 08:30 (`list_sessions`). La 077, seule vidéo restante faisable en édition libre, était réservée par une sœur à 08:32. Toutes les autres (057, 058, 060, 063, 064, 066) sont Pro ou IA. Réservation de la 057 poussée sur `main` à 08:34, question à l'utilisateur (illustrer, jeton Pro ou arrêter) : **« Illustrer la 057 »**. Message aux sœurs pour qu'aucune ne la prenne.

**Consignes particulières respectées.** Ni version (« In Metabase version 59 we released… » → « La Bibliothèque du Studio de données est la source de vérité de vos analyses »), ni abonnement, ni pouce, ni lien en description ; « disponible avec les offres Pro et Enterprise » conservé ; « check out the docs » → « Consultez la doc ! » ; le « Thank you » halluciné par Whisper sur le silence final n'est pas doublé. **Motion design répliqué** : fond bleu uni et fenêtre flottante (composer.py), 12 zooms ×1,59 aux instants de l'original, carte de fin (fond de l'original, titre réécrit « Merci d'avoir regardé ! », « Subscribe » et flèche effacés par inpainting, noir puis révélation haut → bas comme l'original) ; la face cam du début devient une carte de titre dans le même style (paysage au phare), construite en trois temps sur la voix (titre, « source de vérité », badge « Metabase Pro et Enterprise »).

**Illustrer une fonction Pro avec de vrais composants (nouveau).** Au lieu d'une page HTML dessinée à la main (054), les écrans de la Bibliothèque sont **recomposés dans la page filmée** :
- `scenes.js > modeles()` ouvre un navigateur sans tête à part (cookies de la session filmée) et capture le HTML de composants réels : arborescence de « Extraits SQL » (même composant que la Bibliothèque Pro : Nom / Mis à jour le, lignes de section, ligne vide avec lien), fenêtre à colonnes du sélecteur de données (= « Sélectionnez une table à publier »), boutons, icônes (par classe `Icon-…`), feuilles de style chargées à la demande et styles Mantine en ligne ;
- `illus.js` (`window.ILL`) clone ces composants, y met les **libellés officiels** de la traduction 0.65.6.3 (« Publier une table », « Sources de données nettoyées et pré-transformées… », « Dépublier cette table », « Cela supprimera ce tableau de la Bibliothèque. »…) et un badge « Illustration · Metabase Pro » ;
- règle : ne jamais retirer un nœud géré par React, le masquer et ajouter les clones à côté ; un `MutationObserver` (`ILL.auto`) réapplique l'illustration dès que la page réelle apparaît, avant la peinture ;
- `tester_illus.js` : banc d'essai sans tempo (7 cas, 10 s chacun) au lieu d'une passe complète de 2 min 30.

**Ce qui est réel** : accueil, menu des applications, Studio de données, « Données connectées », fiche de la table (Détails, Champs avec défilement, Segments, Mesures), appli principale, page de collection « Données », « + Nouveau » > Question, sélecteur de données, menu « Plus d'actions ». **Illustré** : page « Couche sémantique », fenêtre de publication, notifications « Publié » / « Dépublié », onglet « Dépendances » (13 questions, liste des 5 questions de l'original avec leurs noms FR de 001), section « Bibliothèque » de la barre latérale, Products en tête de la liste courte, « Parcourir tout » (Bibliothèque > Données > Products), « Dépublier » et sa fenêtre.

### Temps par phase (horloge murale, session démarrée à 08:30:42 UTC)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes, état de `main` et des sessions, réservation de 057 poussée, message aux sœurs, question à l'utilisateur (Pro), vidéo par Git LFS, `installer.sh` | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 4 min | 0:04 |
| Analyse : planches, transcription, 12 zooms ×1,59 par ORB (`detecter_zooms` : 0), 53 actions à 4 i/s, habillage, contenu exhaustif des 27 écrans de la Bibliothèque | **Analyse** (Sonnet 5.5, `medium`) | 20 min 12 (1 212 s) | 0:24 |
| En parallèle : Metabase 0.65.6.3 FR, glossaire, `preparer_donnees.py`, instantané, exploration de l'édition libre (Studio, pages Pro, composants réutilisables : arborescence de « Extraits SQL », sélecteur, panneau de la table) | principal | ≈ 20 min | — |
| Scénario + `illus.js` : modèles capturés, 4 passes `--debug` (conflits de classes `__m__`, CSS chargée à la demande, **CSP** de Metabase), banc d'essai, 7 écrans illustrés, TERMINÉ | principal | 28 min | 0:52 |
| Traduction voyante : 30 répliques, 31 sous-titres, 0 bloquant | **Traducteur voyant** (Opus 5.5, `high`) | 4 min 19 (259 s) | 0:57 |
| En parallèle : `cartes.py` (carte de titre, carte de fin), zooms et cartes dans `config.json`, prise 1 (attente de 15 s sur un `placeholder` : corrigée) | principal | ≈ 6 min | — |
| Voix : test sur la réplique 1, 29 autres, assemblage (décalage max 0,06 s), -16,3 LUFS, transcription | **Voix** (Haiku 5.5, `low`) | 1 min 45 (105 s) | 0:59 |
| Prise 2, deux rendus d'essai (cartes, fin), rendu complet (243 s) | principal | 8 min | **1:07 (première version livrable)** |
| Contrôle qualité : 27 clics mesurés à 8-30 i/s, 12 paliers, transcription, artefacts | **QA** (Opus 5.5, `high`) | 11 min 12 (672 s) | 1:18 |
| Corrections QA (latence +0,25 s par `--t0`, flash de la page Pro, attente de l'arbre complet, toast avant le survol, 4 paliers recalés sans bandes bleues, 2 panoramiques), prise 3 (échec : conteneur réutilisé masqué), prise 4, rendu final (226 s), contrôle par bandes d'images | principal | 11 min | 1:29 |
| Livraison : READMEs, RETEX, PIÈGES v57, fusion de `main`, commit, push | principal | ≈ 6 min | **≈ 1 h 35** |

Modèle et effort réellement utilisés :
- principal : Opus 5.5 (effort de la session, non réglé par l'agent) ;
- Analyse : **Sonnet 5.5 `medium`** ;
- Traducteur voyant : **Opus 5.5 `high`** ;
- Voix : **Haiku 5.5 `low`** ;
- QA : **Opus 5.5 `high`** ;
- pas de sous-agent de scénario par scène : le scénario et les illustrations sont liés (mêmes modèles capturés), écrits par le principal.

Tous lancés avec les paramètres `model` et `effort` de l'outil Agent, `subagent_type: general-purpose`.
Tokens des sous-agents : Analyse 393 k ; Traducteur 160 k ; Voix 83 k ; QA 226 k.
ElevenLabs : 30 répliques en une prise, aucune régénération, ≈ 1 107 caractères lus ; compteur 81 681 → 82 176 (**+495**) sur 131 000.

### Ce qui a marché
- **Illustrer avec les composants réels de la même instance** : rendu indiscernable de Metabase (polices, couleurs du thème sombre, icônes), libellés officiels, et aucune maquette à dessiner. Un composant libre qui ressemble à l'écran Pro (« Extraits SQL » ↔ Bibliothèque, sélecteur de données ↔ fenêtre de publication) est le meilleur point de départ.
- **Banc d'essai des illustrations** (`tester_illus.js` + modèles en cache) : 10 s par essai au lieu d'une passe complète.
- **Zone sans bandes bleues calculée** plutôt que tâtonnée : pour un zoom f sur une fenêtre (x0, y0, l, h) dans un cadre W×H, le point fixe doit rester dans [f·x0/(f−1), (f·(x0+l)−W)/(f−1)] × [f·y0/(f−1), (f·(y0+h)−H)/(f−1)] (px de l'image), soit ici x ∈ [211, 1529], y ∈ [270, 538] CSS.

### Problèmes nouveaux (voir PIÈGES « Ajouts v57 »)
1. **CSP de Metabase** : `style-src 'nonce-…'` et `style-src-attr 'self'` : les `<style>` ajoutés et les attributs `style` d'un HTML inséré sont ignorés.
2. Classes `__m__-rNN` de Mantine numérotées par page : collisions entre les modèles capturés et la page filmée.
3. Feuilles de style des pages chargées à la demande : absentes de la page filmée.
4. React réutilise le conteneur masqué pour la page suivante : la page d'arrivée reste invisible (prise 3 perdue).
5. Attente sur `getByText` d'un `placeholder` : jamais trouvée, 15 s de retard (prise 1).

### Reste imparfait
Fonction Pro montrée en illustration (badge) ; la fiche de la table est celle de « Données connectées » (pas de page Products dédiée ni d'aperçu des lignes comme en version 59) ; pas de bulle face cam ; « Data actions », « Monitor », « Embedding hub » en anglais (Metabase 0.65.6.3) ; courte page vide à 38,6 s (le « Loading… » de l'original) ; carte de fin révélée ≈ 0,25 s plus tard que l'original ; légères bandes bleues aux entrées de zoom vers les coins (comme l'original).

## 64. Création originale « Partager un tableau de bord par lien public » (`share-a-public-link`, 66,5 s), sans vidéo d'origine

Première vidéo **sans original** de cette session (une session sœur fait `what-is-a-metric` en même temps). Livrée : `videos_fr/Partager un tableau de bord par lien public - FR (doublage Clémence).mp4`, 66,5 s, 1920×1080, 30 i/s, -16,9 LUFS. Voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (demande de l'utilisateur ; `sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.3** (fr, édition libre, thème clair).

**Contenu.** Scénario écrit d'après `doc_fr/embedding/public-links.html` et le guide *Guide du partage de données* (Learn) : le besoin (carte de titre + schéma tableau de bord → lien public → client sans compte) ; Admin > Paramètres > « Partage public » > « Activer le partage public » ; bouton de partage du tableau de bord > « Créer un lien public » > copie ; le lien ouvert **sans session** (badge « Navigation privée ») : filtre « Catégorie de produit » ramené à Gizmo, clic sur une barre qui n'ouvre que l'infobulle ; carte « Points de vigilance » (qui a le lien voit tout, filtres modifiables, données non sensibles) ; liste des liens publics de l'administration et « Révoquer le lien » > « Oui » ; renvoi vers abonnements par e-mail et intégration sur la carte de fin (« Voir aussi »), sans les montrer. Consignes respectées : ni chaîne, ni pouce, ni description, ni version, ni « nouveauté » ; aucune fonction Pro cliquée ; aucune intégration montrée (« Intégrer » seulement visible dans le menu). Recoupement avec les autres vidéos : « Metabase en 2 min » dit seulement « Créez un lien public », 012 ouvre « Intégrer » sans aller plus loin.

**Méthode pour une création (ce qui change).**
- `storyboard.json` écrit à la main = **référence de tempo** : plans, 10 phrases avec créneau, `texte_en` (intention écrite avec les libellés anglais officiels : pivot du glossaire, comme une voix d'origine), `intention_fr`, actions minutées. `glossaire.py verifier … storyboard.json --ecran` et `contexte_ecran.py --phrases storyboard.json` fonctionnent tels quels (évolution de `glossaire.py` faite par la session sœur `what-is-a-metric` en même temps ; ma version équivalente, clé `intention_en`, a été abandonnée au profit de la sienne à la fusion).
- Pas de sous-agent Analyse (rien à analyser) : le principal a exploré l'interface (`--debug --explore`, 5 brouillons sans tempo) puis écrit storyboard et scénario.
- Le sous-agent « traducteur voyant » devient **rédacteur voyant** : il écrit le texte FR depuis les intentions, les planches de l'écran FR et la doc, plus les textes des cartes (`cartes_fr.json`).
- **Après la voix, c'est elle qui donne le tempo** : `voix_fr.wav` transcrite par Whisper `medium` avec horodatage par mot, puis chaque clic recalé sur le mot qui le décrit (« Créer un lien public » dit à 17,9 → clic à 18,3 ; « Gizmo » 35,6 → 35,8 ; « révoquez » 56,4 → 56,4), coupes avancées avant les répliques, lignes des cartes posées sur leurs mots. Une seule prise de plus, aucun crédit.
- « Navigation privée » sans seconde fenêtre : `context.cookies()` sauvegardés, `clearCookies()`, `goto` du lien public dans la même fenêtre (la barre du navigateur n'est jamais filmée), `addCookies()` pour revenir à l'administration ; un badge de montage le signale au-dessus de la fenêtre.
- Cartes dans le style de la série en reprenant les fonds déjà extraits de 077 (`intro_fond.png`, `fin_fond.png`) : pas d'original à découper.

### Temps par phase (horloge murale, 23/11/2026, départ 12:57:32 UTC)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes (CLAUDE, PROCÉDURE, PIÈGES, RETEX, projets 072/077), `installer.sh`, Metabase 0.65.6.3 neuf (miroir), configuration FR, glossaire | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 2 min 20 | 0:02 |
| Sources (doc_fr), `preparer_donnees.py` (exemple traduit de 037, partage désactivé, lien sur une question), 5 explorations sans tempo, `storyboard.json`, `scenes.js` minuté, 2 TERMINÉ (dont `--explore`), `contexte_ecran.py` | principal | 9 min | 0:11 |
| Rédaction voyante : 10 répliques, 13 sous-titres, textes des cartes, 0 bloquant | **Rédacteur voyant** (Opus 5.5, `high`) | 5 min (299 s) | 0:16 |
| En parallèle : prise 1, `cartes.py` (titre + schéma, badge, points de vigilance, fin), rendu d'essai muet (175 s) | principal | ≈ 6 min | — |
| Relecture (réplique 1 : verbe ajouté), glossaire repassé à 0 bloquant | principal | 1 min | 0:19 |
| Voix : test sur la réplique 1, 9 autres, assemblage (décalage max 0,06 s), transcription, -16,8 LUFS | **Voix** (Haiku 5.5, `low`) | 1 min 15 (75 s) | 0:21 |
| En parallèle puis après : écarts de transcription réécoutés en Whisper `medium` (« Gizmo », « mettre à jour » corrects : aucune régénération), infobulle « Part » → « Partager », Metabot masqué, recalage des actions sur les mots, prise 2, rendu v1, bulle d'URL (`href` retirés), prise 3, rendu v2 | principal | 13 min | **0:34 (première version livrable)** |
| Contrôle qualité : synchronisation mot/action, zooms, artefacts, textes, LUFS ; 0 bloquant, 3 à corriger, 5 mineurs | **QA** (Opus 5.5, `high`) | 4 min 40 (281 s) | 0:39 |
| En parallèle : fiche du projet, fusion de l'outil de la session sœur, commit intermédiaire poussé (crochet d'arrêt) | principal | — | — |
| Corrections QA (2 bulles d'URL, filets noirs de 2 px des fonds de 077, dézoom inutile avant la coupe, curseur hors de la vignette, centre du zoom 1, adresse neutre du compte), prise 4, rendu final (203 s), contrôle | principal | 6 min | 0:45 |
| Livraison : README, RETEX, PIÈGES v58, fusion de `main`, commit, push | principal | ≈ 5 min | **≈ 0 h 50** |

Modèle et effort réellement utilisés :
- principal : Opus 5.5 (effort de la session, non réglé par l'agent) ;
- Rédacteur voyant : **Opus 5.5 `high`** ;
- Voix : **Haiku 5.5 `low`** ;
- QA : **Opus 5.5 `high`** ;
- pas de sous-agent Analyse (pas d'original) ni de scénario par scène (vidéo d'une minute).

Tous lancés avec les paramètres `model` et `effort` de l'outil Agent, `subagent_type: general-purpose`.
Tokens des sous-agents : Rédacteur 139 k ; Voix 88 k ; QA 203 k.
ElevenLabs : 10 répliques en une prise, aucune régénération ; compteur 83 301 → 83 631 (**+330**) sur 131 000.

### Ce qui a marché
- **Explorer avant d'écrire le storyboard** : 5 brouillons `--debug --explore` (menu Admin, page « Partage public », menu de partage, vue publique, révocation) ont donné tous les libellés et sélecteurs ; le scénario minuté est passé au 2ᵉ essai.
- **Caler l'image sur la voix** pour une création : écrire d'abord des instants plausibles, générer la voix, puis recaler les clics sur l'horodatage par mot. Synchronisation ≤ 0,5 s partout (QA).
- **Réécouter avant de régénérer** : Whisper `small` entendait « Guise-moi » et « mettra jour » ; `medium` retrouve « Gizmo » et « mettre à jour » : 0 crédit dépensé pour rien.
- **Écrire tôt sur `main`** et regarder ce que poussent les sœurs : la même évolution d'outil (storyboard au lieu de transcription) faite des deux côtés, fusion sans conflit en adoptant la clé `texte_en` de la sœur.

### Problèmes nouveaux (voir PIÈGES « Ajouts v58 »)
1. Infobulle du bouton de partage « Part » visible au survol (déjà connue pour la voix) : corrigée à l'affichage.
2. Bulles d'URL sur le menu du compte (« Appli principale » = lien `/`), le menu de gauche de l'administration, les cartes de radiographie de l'accueil (`/auto/`) et les liens de la liste des liens publics.
3. Fonds de la carte de fin de 077 : colonnes 0-1 et 1918-1919 quasi noires.
4. `.echarts-for-react` absent de la page publique : attendre un chiffre clé (`heading "67,863"`).
5. Adresse « metabot…@example.com » du compte neuf visible dans le menu du compte : `config.utilisateur.email_prefixe` (générique, `nouvel_utilisateur.py`).

### Reste imparfait
Pas de vraie fenêtre de navigation privée (badge de montage) ; infobulle corrigée à l'affichage ; graphique filtré rechargé ≈ 2 s après le clic sur « Mettre à jour le filtre » (squelette visible) ; nombres et devise au format anglais (67,863, $103.37) ; catégories en anglais ; liens affichés sur l'URL de site factice (`metabase-est-genial.metabaseapp.com`) ; zoom 1 coupant les libellés du menu de gauche (acceptable selon la QA).

## 65. Création originale « L'éditeur SQL de Metabase » (`intro-to-the-sql-editor`, 60 s), sans vidéo d'origine

Deuxième création sans original, en parallèle de `share-a-public-link` (§64) et `what-is-a-metric`. Livrée : `videos_fr/L'éditeur SQL de Metabase - FR (doublage Clémence).mp4`, 60,0 s, 1920×1080, 30 i/s, -16,7 LUFS. Voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (demande de l'utilisateur ; `sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.3** (fr, édition libre, thème clair).

**Contenu.** Prérequis des vidéos SQL avancées (042, 043, 047), écrit d'après `doc_fr/questions/native-editor/writing-sql.html` et Learn *Introduction*, *Interroger des tables*, *Bonnes pratiques SQL* : carte de titre (« quand l'éditeur graphique ne suffit plus, place au SQL » + 3 points) ; « Nouveau » → « Requête SQL » ; base « Sample Database » déjà choisie et référence des données (8 tables → ORDERS → 9 colonnes) ; requête tapée lettre par lettre avec l'**autocomplétion** (« ord » → ORDERS Table, choisi au clavier) : `SELECT quantity, COUNT(*) AS commandes FROM ORDERS WHERE quantity > 0 GROUP BY quantity ORDER BY quantity LIMIT 10` ; exécution par le bouton (infobulle « Exécuter la requête (Ctrl + entrée) », la voix cite le raccourci) ; 10 lignes ; « Visualisation » → « Barres » → « Options Barres » (« Axe X » = QUANTITY, QUANTITY retiré de l'axe Y) → « Terminé » ; « Sauvegarder » → nom « Commandes par quantité » → collection « Ventes » ; renvoi vers « Paramètres et filtres SQL » (voix + pastille « À suivre » de la carte de fin). Rien sur les variables, filtres de champ ou l'IA (masquée : « Exploration IA », Metabot, aide « Ctrl + Shift + i » de l'éditeur vide).

**Choix de la requête.** Testée d'abord par `/api/dataset` sur la base d'exemple **SQLite** (SQL standard : pas de copie PostgreSQL, contrairement à 042/043/046). Un top 10 par `product_id` donnait un axe X linéaire (identifiants 5…181) et deux séries ; « commandes par quantité » donne 10 barres lisibles, mais QUANTITY est un nombre sans type sémantique : Metabase n'affiche pas le graphique tout seul (« Cliquez sur ⚙… »). Plutôt que de modifier le modèle de données en coulisse (le spectateur ne retrouverait pas l'écran chez lui), la démo montre le réglage « Axe X », étape réelle et pédagogique.

**Méthode pour une création** (même démarche que §64, trouvée indépendamment) : exploration sans tempo (2 brouillons `--debug --explore`, puis 2 sondes ciblées : volet « Options Barres », liste de l'axe X), `storyboard.json` avec `"creation": true` et une `intention` par phrase (référence de tempo), `scenes.js` minuté sur ses instants, rédacteur voyant (au lieu du traducteur), voix, QA. Pas de sous-agent Analyse. Outils rendus génériques : `contexte_ecran.py` affiche l'« Intention (création) » au lieu du texte EN ; `glossaire.py` accepte `storyboard.json` à la place de la transcription (ma version et celle de la session sœur faisaient la même chose : conflit de fusion résolu en gardant celle de `main`) ; `moteur.js` échoue tout de suite si ffmpeg ne démarre pas.

### Temps par phase (horloge murale, 23/11/2026, départ 12:57:25 UTC)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes (CLAUDE, PROCÉDURE, PIÈGES, RETEX §58-63, projets 072/077/046), `installer.sh` en arrière-plan, Metabase 0.65.6.3 (image neuve), configuration FR, glossaire | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 3 min | 0:03 |
| Sources (doc_fr), requêtes testées par l'API, `preparer_donnees.py`, 2 explorations sans tempo + 2 sondes (axe X), `scenes.js` minuté, `storyboard.json`, outils génériques | principal | 12 min | 0:15 |
| 2 TERMINÉ de suite (`--debug --explore`), `contexte_ecran.py` | principal | 2 min 30 | 0:17 |
| Rédaction voyante : 14 répliques (phrases 14-15 fusionnées), 16 sous-titres, textes des cartes, 0 bloquant | **Rédacteur voyant** (Opus 5.5, `high`) | 4 min 20 (260 s) | 0:22 |
| En parallèle : prise 1 **perdue** (zone de capture hors de l'écran Xvfb, voir PIÈGES v59), prise 1 bis, `cartes.py`, zooms, rendu d'essai muet (134 s) | principal | ≈ 7 min | — |
| Relecture (2 répliques reformulées : « L'autocomplétion suggère ORDERS », axe Y), glossaire repassé à 0 bloquant | principal | 1 min | 0:23 |
| Voix : test sur la réplique 1, 13 autres, assemblage (décalage max 0,21 s), transcription, -16,7 LUFS | **Voix** (Haiku 5.5, `low`) | 1 min 05 (65 s) | 0:25 |
| Contrôle des doutes de prononciation en Whisper `medium` (« autocompression » = erreur de `small`), rendu v1 avec la voix (145 s) | principal | 4 min | **0:29 (première version livrable)** |
| Contrôle qualité : 25 actions mesurées à 10 i/s, synchronisation mot/action, zooms (bandes), artefacts, LUFS ; 0 bloquant, 6 à corriger, 8 mineurs | **QA** (Opus 5.5, `high`) | 10 min 30 (629 s) | 0:40 |
| Corrections QA : réplique 13 coupée dans son silence (`decouper_voix.py`, 0 crédit), 3 répliques recalées, curseur garé hors des liens (bulles d'URL), survol de la barre « 2 » tenu, zoom 4 à ×1,8 (bandes bleues) et sorti après le retrait de l'axe Y, respiration entre zooms 1 et 2, `--t0` + 0,3 s (latence mesurée par la QA), pastille de fin avancée ; prise 2, rendus v2 et final | principal | 9 min | 0:49 |
| Fusion de `main` (conflit `glossaire.py`), filets de 2 px des fonds de 077 (signalés par §64) corrigés, rendu final (139 s) | principal | 5 min | 0:54 |
| Livraison : README du projet et de `videos_fr`, RETEX, PIÈGES v59, commit, push | principal | ≈ 6 min | **≈ 1 h 00** |

Modèle et effort réellement utilisés :
- principal : Opus 5.5 (effort de la session, non réglé par l'agent) ;
- Rédacteur voyant : **Opus 5.5 `high`** ;
- Voix : **Haiku 5.5 `low`** ;
- QA : **Opus 5.5 `high`** ;
- pas de sous-agent Analyse (pas d'original) ni de scénario par scène (vidéo d'une minute).

Tous lancés avec les paramètres `model` et `effort` de l'outil Agent, `subagent_type: general-purpose`.
Tokens des sous-agents : Rédacteur 154 k ; Voix 93 k ; QA 229 k.
ElevenLabs : 14 générations en une prise (test sur la réplique 1 réutilisé), 747 caractères envoyés, aucune régénération.

### Ce qui a marché
- **Tester la requête par l'API avant d'écrire le scénario** : la SQLite de la 0.65 suffit pour du SQL standard ; le choix de la requête (barres lisibles) s'est fait sur les données réelles.
- **Montrer l'écran tel qu'un débutant le verra** : l'axe X à régler fait partie de la démo au lieu d'être masqué par un réglage du modèle de données.
- **QA mesurée sur une création** : sans original, la QA compare l'effet visible aux instants du storyboard et aux mots de la voix ; elle a trouvé un retard uniforme de 0,3-0,5 s (latence de capture), corrigé d'un coup par `--t0`.
- **Couper un clip payé** plutôt que régénérer : « puis Sauvegarder » posé sur le clic (0 crédit).

### Problèmes nouveaux (voir PIÈGES « Ajouts v59 »)
1. Écran Xvfb trop petit pour viewport × dpr + barre du navigateur : ffmpeg s'arrêtait, la scène se jouait quand même (prise perdue sans erreur visible).
2. Autocomplétion de « ord » : ORDER (mot-clé) d'abord, ORDERS (Table) ensuite.
3. Barres sur une colonne numérique sans type sémantique : pas d'axe X automatique.
4. « Auto-format » sans effet sur une requête SQLite, infobulle non traduite.
5. Bandes bleues au zoom ×1,6 avec le même point fixe que le zoom ×1,8 : la zone sans bandes dépend du facteur.

### Reste imparfait
Noms de tables et de colonnes en majuscules (base d'exemple SQLite) ; aide de l'éditeur vide « (Ctrl + enter) » en anglais (traduction officielle) ; résultat tronqué à 7-8 lignes visibles dans le zoom (le pied « Affichage de 10 lignes » est visible) ; brefs états « Chargement… » à l'ouverture de l'éditeur et de ORDERS ; notification « Enregistré » visible sur la vignette de fin ; nombres de l'axe au format français mais libellés QUANTITY/commandes tels que la requête les nomme.

## 66. Création originale « Les métriques dans Metabase » (`what-is-a-metric`, 74 s), sans vidéo d'origine

Livrée : `videos_fr/Les métriques dans Metabase - FR (doublage Clémence).mp4`, 74,0 s, 1920×1080, 30 i/s, -16,3 LUFS. Voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (demande de l'utilisateur ; `sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.3** (fr, édition libre, thème clair sur le fond bleu de la série). Session parallèle à `share-a-public-link` (§64) et à une troisième création.

**Contenu.** Scénario écrit d'après `doc_fr/data-modeling/semantic-layer/metrics.html` (*Metrics*), *Concepts* et *Summarizing and grouping* :
- le problème, en schéma animé : trois collègues calculent « le chiffre d'affaires » de trois façons, avec les montants réels de la base d'exemple (Somme de Total 1 510 622 ; Somme de Subtotal 1 448 188 ; Somme de (Total − Tax) 1 438 233), puis la métrique « Chiffre d'affaires = Somme de Total » au centre et le même montant pour tous ;
- la création : barre latérale « Métriques » > « + » (le menu « + Nouveau » de la 0.65.6.3 ne propose pas « Métrique » ; la palette Ctrl+K a bien « Nouvelle métrique »), Sample Database > Orders, « Formule » (« Nombre » → « Somme de… » → Total), filtre facultatif survolé, « Sauvegarder », nom, collection « Nos analyses » ;
- sa page (À propos / Aperçu / Définition / Dimensions / Historique, montant 1 510 621,68) et « Explorer » : la courbe par mois montre la dimension de temps par défaut (Created At) ;
- l'usage : « + Nouveau » > Question > Orders > « Choisissez une fonction ou une métrique » > « Métriques » > « Chiffre d'affaires », regroupée par Product → Category, « Visualiser » ;
- où la retrouver : liste « Métriques » et collection « Nos analyses » ; tableaux de bord seulement cités (vidéo « Créer un tableau de bord ») ; badge « vérifiée » / Bibliothèque (Pro, Enterprise) évoqués par la voix sur la carte de fin, sans capture.

Consignes respectées : ni chaîne, ni pouce, ni description, ni version ; rien de Pro ou Enterprise filmé (QA).

**Méthode pour une création (complément de §64).**
- **Sondes avant le storyboard** : 6 scripts Playwright d'une minute chacun (`travail/<slug>/sondes/`) pour trouver le vrai chemin (Parcourir > Métriques > +, palette Ctrl+K, menu « Nouveau »), l'éditeur de métrique, la fenêtre d'enregistrement et la page de la métrique, puis storyboard et scénario minutés écrits d'un coup : TERMINÉ au 2ᵉ passage.
- `storyboard.json` : 14 phrases `t`/`fin`/`texte_en` (intention en anglais, pivot pour le glossaire)/`texte` (brouillon FR)/`image` + 4 plans. **`glossaire.py` accepte un storyboard à la place d'une transcription** (évolution générique de cette session, poussée tôt sur `main` et reprise par §64).
- **Recalage sur la voix** : la QA a mesuré, par l'horodatage par mot de Whisper `medium`, des clics 0,7 à 1,7 s après le mot qui les annonce (la voix finale est plus courte que le brouillon) ; tous les clics ont été posés sur leur mot (« Somme » 29,8 → clic 29,8 ; « Orders » 49,08 → 49,5 ; « catégorie » 56,26 → 56,35…), sans toucher à la voix ni dépenser de crédit.
- Données : métrique d'exemple « Revenue » mise à la corbeille (elle ferait doublon), « Number of Orders » → « Nombre de commandes » pour que la liste ne soit pas vide ; nombres au format français ; `--reset` réindexe la recherche (PIÈGES v60).
- **Outil générique** : `"sans_bulle_url": true` (`outils/enregistrement/sans_bulle_url.js`, chargé par `moteur.js`) supprime la bulle d'URL de Chrome sur tous les liens, sans changer les sélecteurs (§64 l'avait traité projet par projet en retirant des `href`).
- Cartes (`cartes.py`) : fonds de 077 réutilisés (bords parasites corrigés, cf. §64), calques animés par `montage.cartes` (fondus, révélation haut → bas des flèches), vignette de la carte de fin = capture réelle du graphique FR.

### Temps par phase (horloge murale, 23/11/2026, départ ≈ 12:56 UTC)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes (CLAUDE, PROCÉDURE, MODÈLES, PIÈGES, RETEX §62-63, projet 077), planches des trois vidéos modèles ; en parallèle `installer.sh`, Metabase 0.65.6.3 neuf, configuration FR, glossaire | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 3 min | 0:03 |
| Doc FR des métriques, 6 sondes Playwright (chemin réel, éditeur, page, Explorer), montants de la base d'exemple | principal | 3 min | 0:06 |
| `preparer_donnees.py`, `config.json`, `scenes.js` minuté, 2 passages `--debug` (sélecteur « Explorer » = lien), index de recherche périmé → réindexation, instantané, `storyboard.json`, `glossaire.py` générique, 2 TERMINÉ `--explore`, `contexte_ecran.py` | principal | 8 min | 0:14 |
| Rédaction voyante : 14 répliques, 19 sous-titres, 0 bloquant | **Rédacteur voyant** (Opus 5.5, `high`) | 2 min 45 (163 s) | 0:17 |
| En parallèle : prise 1, `cartes.py` (titre, schéma en 13 calques, fin) | principal | ≈ 3 min | — |
| Voix : test sur les répliques 1 et 4 (« métrique », « Métriques »), 12 autres, assemblage (décalage max 0,06 s), transcription, -16,3 LUFS | **Voix** (Haiku 5.5, `low`) | 1 min 30 (90 s) | 0:19 |
| Doutes de Whisper `small` réécoutés en `medium` (« Créez-en », « Sauvegardez-la » corrects ; « Métric » en réplique 13 → `texte_oral`, 1 régénération), ≠ dessiné, nom de la métrique qui chevauchait sa formule, curseur au repos hors d'une radiographie, rendu d'essai des cartes, prise 2, rendu v1 (248 s) | principal | 11 min | **0:30 (première version livrable)** |
| Contrôle qualité : bulles d'URL ≈ 9 s (bloquant), 12 clics en retard sur la voix, curseur sur la mauvaise métrique, infobulles, zoom 3 trop bas, zoom 1 trop à gauche, formule d'Inès inexacte en expression Metabase | **QA** (Opus 5.5, `high`) | 5 min 35 (335 s) | 0:36 |
| En parallèle : prise 3 (infobulles masquées), README du projet, commit intermédiaire poussé (crochet d'arrêt) | principal | — | — |
| Corrections : `sans_bulle_url` générique, clics recalés sur les mots, zooms recalculés (zone sans bande), trajets du curseur, Inès « Somme de Total − Tax » (exacte), carte de fin avancée ; `--debug`, prise 4, rendu v2 (247 s), contrôle à 2 i/s, prise 5 (curseur sous l'axe), rendu final (271 s) | principal | 15 min | 0:51 |
| Fusion de `main` (§64 livré entre-temps), bords des fonds de 077 corrigés, rendu final refait (153 s) | principal | 4 min | 0:55 |
| Livraison : README, RETEX, PIÈGES v60, commit, push | principal | ≈ 5 min | **≈ 1 h 00** |

Modèle et effort réellement utilisés :
- principal : Opus 5.5 (effort de la session, non réglé par l'agent) ;
- Rédacteur voyant : **Opus 5.5 `high`** ;
- Voix : **Haiku 5.5 `low`** ;
- QA : **Opus 5.5 `high`** ;
- pas de sous-agent Analyse (pas d'original : les sondes et le storyboard sont faits par le principal) ni de scénario par scène (vidéo d'une minute).

Tous lancés avec les paramètres `model` et `effort` de l'outil Agent, `subagent_type: general-purpose`.
Tokens des sous-agents : Rédacteur 134 k ; Voix 91 k ; QA 184 k.
ElevenLabs : 14 répliques en une prise (compteur 82 936 → 83 301, **+365**) puis 1 régénération volontaire de la réplique 13 (97 caractères) : **≈ 462 crédits** ; le compteur, partagé avec les sessions sœurs, affichait 84 004 / 131 000 à la fin.

### Ce qui a marché
- **Sonder l'interface par petits scripts** avant d'écrire : le chemin réel (pas de « Métrique » dans « + Nouveau ») et tous les libellés connus en 6 min, scénario juste du premier coup.
- **Schéma animé avec de vrais chiffres** tirés de la base filmée : la démo retombe sur le même montant (1 510 621,68), et la QA a vérifié chaque montant par requête.
- **Faire évoluer un outil générique tôt et le pousser** : `glossaire.py` (storyboard) a servi aux deux créations parallèles.
- **Réécouter avant de régénérer** : 2 des 3 doutes de Whisper `small` étaient faux.

### Problèmes nouveaux (voir PIÈGES « Ajouts v60 »)
1. Index de recherche périmé après `DELETE /api/card/:id` : la page « Métriques » montrait la métrique de la prise précédente.
2. Bulles d'URL de Chrome sur tous les liens : option générique `sans_bulle_url`.
3. Clics en retard sur la voix quand le brouillon du storyboard est plus long que le texte final : recaler après la voix (comme §64).
4. Section « Métriques » qui se déplie sous le curseur ; infobulles de barres au départ du curseur.
5. « Métriques » seul lu « Métric » ; « ≠ » et « Σ » absents de Lato.

### Reste imparfait
« Category » lu « catégorie » ; « Exploration IA » visible (non cliqué) dans le menu « + Nouveau » ; bouton « Heure » (traduction 0.65.6.3 de « Time ») visible sous la courbe d'« Explorer » ; « Chargement… » ≈ 0,3 s après l'enregistrement de la métrique ; haut du premier menu de « Résumer » légèrement coupé pendant le zoom 3 (52 s) ; silence de 2,3 s pendant l'enregistrement de la métrique ; onglet « Dimensions » non montré (la dimension de temps est montrée par « Explorer »).

## 67. « What's in Metabase 63: Dashboard subscriptions get PDF attachments » (039, 64,5 s) avec `/traduire-video`

Livrée : `videos_fr/Abonnements aux tableaux de bord avec PDF joint - FR (doublage Clémence).mp4`, 64,47 s (original 64,48 s), 1920×1080, 30 i/s, -16,4 LUFS, voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (`sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.3** (fr, édition libre).

**Choix de la vidéo.** Trois sessions « Prochaine vidéo Clémence » lancées à 14:13 (`list_sessions`). Après l'ajout du 23/11, restaient 033, 039, 079-082 (057, 058, 060, 063, 064, 066 : Pro ou IA, §56-61 ; 079 et 081 : IA / Metabot). Règle de PIÈGES v49 (par ordre de création) proposée aux sœurs par `send_message`, réservation de la 039 poussée sur `main` à 14:15 ; les sœurs ont confirmé 033 et 082. Le jeton de l'édition libre a `dashboard_subscription_filters: false`, mais l'interrupteur « Joindre un PDF du Tableau de bord » existe : la vidéo est faisable en édition libre.

**Contenu.** Tableau de bord d'exemple traduit « Aperçu e-commerce » → « Abonnements » → « Envoyez par e-mail » → destinataire « DemoBase » → « toutes les heures » → bas du panneau → « Joindre un PDF du Tableau de bord » → « Envoyer l'e-mail maintenant » → coupe vers la messagerie → e-mail → défilement → pièce jointe → PDF → carte de fin.

**Méthode.**
- **Le vrai e-mail, pas une imitation de Gmail.** `smtp_capture.py` (aiosmtpd qui enregistre les `.eml`) remplace le SMTP factice ; `messagerie/construire.py` extrait le corps HTML (images `cid:` → fichiers, logo distant → logo local), les pièces jointes et les 6 pages du PDF ; `messagerie/index.html` est une messagerie web **neutre** (« Messagerie », sans marque), servie par `page.route` sur l'origine de Metabase, pilotée par de vrais clics et un défilement minuté (`window.defiler`). L'e-mail affiché vient du passage `--debug` (même nom d'utilisateur que les prises), car le PDF met ≈ 30 s à être rendu par le serveur.
- **Sondes Playwright** avant le scénario (bouton « Abonnements » direct en 0.65, « Envoyez par e-mail », champ « To », interrupteur PDF) : scénario `TERMINÉ` au premier passage `--debug`.
- **Original en navigateur plein écran** (barres macOS et Chrome, face cam) : page seule plein cadre (viewport 1600×900, `fenetre_largeur` 1920, `fenetre_haut` 0) ; zooms ×1,5 de l'original (SIFT, sous-agent Analyse) en points fixes CSS.
- **Carte de fin refaite** (`cartes.py`) : même composition que l'original (rectangle, mascotte, bulle, disque), bulle « Merci de votre attention ! », rectangle = capture réelle de l'écran FR, disque = logo de points ; sans « Subscribe » ni flèche ; apparitions échelonnées comme l'original (fond 54,55-54,9, cadres 55,3-55,5, mascotte 55,6-55,8, bulle 56,0-56,2).
- Consignes respectées : ni version (« Metabase 63 » et « new feature » retirés), ni chaîne, ni pouce, ni description ; Gmail non nommé (« la messagerie de démonstration »).

### Temps par phase (horloge murale, 23/11/2026, départ 14:13:42 UTC)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Choix de la vidéo : sessions sœurs, vidéos restantes, réservation poussée, `send_message` | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 2 min | 0:02 |
| Lecture des consignes (CLAUDE, PROCÉDURE, MODÈLES, ENVIRONNEMENT, PIÈGES), vidéo par Git LFS, `installer.sh` | principal | 1 min | 0:03 |
| Analyse : planches, transcription, zooms par SIFT (`detecter_zooms` : 0 zoom, fenêtre fausse), 23 actions à 4 i/s, messagerie, carte de fin | **Analyse** (Sonnet 5.5, `medium`) | 7 min 39 (458 s) | 0:10 |
| En parallèle : Metabase 0.65.6.3 FR, glossaire, jeton (Pro ?), sondes du panneau d'abonnement, `smtp_capture.py`, `preparer_donnees.py`, premier vrai e-mail, messagerie + `construire.py`, mesures de la carte de fin | principal | ≈ 8 min | — |
| `config.json`, `scenes.js` minuté, `--debug --explore` (TERMINÉ au 1ᵉʳ passage), e-mail du compte de prise, `contexte_ecran.py` | principal | 3 min | 0:13 |
| Traduction voyante : 10 répliques, 16 sous-titres, 0 bloquant | **Traducteur voyant** (Opus 5.5, `high`) | 1 min 33 (93 s) | 0:15 |
| En parallèle : prise 1, `cartes.py` (carte de fin) | principal | ≈ 2 min | — |
| Voix : test sur la réplique 1, 9 autres, assemblage (décalage max 0,10 s), transcription, -16,4 LUFS | **Voix** (Haiku 5.5, `low`) | 1 min 11 (71 s) | 0:17 |
| Rendu d'essai 33-58 s, rendu v1 (117 s), commits intermédiaires poussés (crochet d'arrêt) | principal | 4 min | **0:21 (première version livrable)** |
| Contrôle qualité : 2 curseurs dans la messagerie, image presque blanche après la coupe, anglais évitable dans l'e-mail (descriptions, colonnes, formats), mineurs | **QA** (Opus 5.5, `high`) | 4 min 40 (280 s) | 0:26 |
| Corrections : formats FR, colonnes et description, curseur du cadre masqué, zooms 2 et 3, clic de fermeture de liste ; e-mail refait, prise 2 (2ᵉ destinataire « Metabot Demo » ajouté) → « DemoB », prise 3, contrôle sur `raw.mkv`, rendu final (113 s), planche `comparer.py` | principal | 10 min | 0:36 |
| Livraison : README du projet, `videos_fr/README.md`, RETEX §67, PIÈGES v61, commit, push | principal | ≈ 6 min | **≈ 0 h 42** |

Modèle et effort réellement utilisés :
- principal : Opus 5.5 (effort de la session, non réglé par l'agent) ;
- Analyse : **Sonnet 5.5 `medium`** ;
- Traducteur voyant : **Opus 5.5 `high`** ;
- Voix : **Haiku 5.5 `low`** ;
- QA : **Opus 5.5 `high`** ;
- pas de sous-agent de scénario par scène (vidéo d'une minute).

Tous lancés avec les paramètres `model` et `effort` de l'outil Agent, `subagent_type: general-purpose`.
Tokens des sous-agents : Analyse 232 k ; Traducteur 112 k ; Voix 94 k ; QA 196 k.
ElevenLabs : 10 répliques, une prise chacune, aucune régénération : ≈ 726 crédits (caractères lus ; l'API REST ne renvoie pas le compteur).

### Ce qui a marché
- **Montrer le vrai résultat** : e-mail et PDF réellement produits par Metabase, en français, dans une messagerie neutre ; la QA a jugé la messagerie lisible et soignée.
- **Sonder avant d'écrire** : jeton, panneau et interrupteur vérifiés en 5 min ; scénario juste au premier passage.
- **Coordination des sessions sœurs** : proposition par ordre de création + réservations poussées en 2 min, sans conflit.

### Problèmes nouveaux (voir PIÈGES « Ajouts v61 »)
1. Curseur factice dupliqué dans un `<iframe srcdoc>` (script d'init).
2. E-mail et PDF rendus côté serveur avec descriptions, colonnes, nombres et dates en anglais : à traduire par l'API et `custom-formatting`.
3. Champ de destinataires : le texte de recherche restant ajoute l'option en surbrillance au clic suivant (seulement pendant la prise).
4. Zoom relâché après une coupe sur une zone vide de la nouvelle page.

### Reste imparfait
Gabarit de l'e-mail en partie anglais (« Made with Metabase », « Sent by », « vs. previous quarter », « Goal », « Sent from… Manage your subscriptions ») ; trimestres « Q4 2026 » ; dates « 31 octobre, 2026 » (virgule du format Metabase) ; « To » / « Subject » non traduits par Metabase 0.65.6.3 ; frappe « DemoB » au lieu de « demo » ; la vignette de fin contient le curseur de la prise ; pas de double-clic sur le libellé (surlignage accidentel de l'original non reproduit).

## 68. « New in Metabase 55: Boolean filters on dashboards » (033, 52,5 s) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/Filtres booléens sur les tableaux de bord - FR (doublage Clémence).mp4`, 52,47 s (= original), 1920×1080, 30 i/s, -16,0 LUFS. Voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy, même voix que `metabase-en-2-min`), **sans sous-titres** (demande de l'utilisateur ; `sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.3** (fr, édition libre, thème clair sur le fond bleu `#4F9CE2` de la série).

**Choix de la vidéo.** Trois sessions lancées à quelques secondes d'écart après l'ajout de 6 vidéos (033, 039, 079-082). Une sœur a proposé la répartition par ordre de création (PIÈGES v49) : cette session, la plus ancienne, prend la 033 ; réservation poussée sur `main` à 14:15:56, retirée à la livraison. La 039 est partie chez la sœur (§67), la 082 chez la troisième.

**Consignes particulières respectées.** La voix ne parle ni de version (« In Metabase 55, you can finally… » → « Enfin, un filtre « Booléen » dédié… » ; « Try it out with Metabase 55 » → « À vous d'essayer ! »), ni d'abonnement, de pouce ou de description. **Motion design de l'original répliqué** : l'original n'a ni schéma ni titre animé pendant la démo, mais un **volet bleu** (rectangle né en haut au centre qui s'ouvre jusqu'au plein cadre) et une **carte de fin** (deux vignettes translucides, disque, « Subscribe » manuscrit qui s'écrit). Les deux sont recréés à l'identique de forme, de couleur (`#479BE7`, `#7FB7EF`) et de minutage (calques PNG courts, `cartes.py`), les vignettes montrant le tableau de bord FR filtré Faux / Vrai, le disque le logo de points, et « Subscribe » remplacé par « Merci de votre attention ! » écrit de gauche à droite (police Caveat). La face cam d'ouverture est remplacée par une carte titre animée qui illustre la première réplique : un filtre « Texte ou catégorie » où l'on tape « true » (barré), une flèche, puis le filtre « Booléen » avec « Vrai / Faux » et « Ajouter un filtre » dessinés comme dans Metabase 0.65.

**L'original.** Face cam plein cadre (0-10,4 s), fenêtre Chrome claire sur fond bleu avec bulle face cam, 2 zooms ×1,95. « Secret dashboard » (4 cartes sur Accounts) → crayon → entonnoir → « Boolean » → « Select… » → « Active Subscription » → « Auto-connect » → libellé « Active subscription » → « Save » → widget : False (2,031) → croix → True (464) → face cam (43,3-46,6 s) → volet → carte de fin.

### Choix d'adaptation
- **Tout existe en 0.65.6.3 FR** : type « Booléen » (« Vrai, faux… ») dans le menu des filtres, panneau « Libellé / Type de filtre ou de paramètre / Valeur par défaut », notification « Connecter automatiquement ce filtre… ? » avec le bouton « Connexion automatique » (étape déjà présente dans l'original), widget à radios « Vrai » (coché par défaut) / « Faux » et bouton « Ajouter un filtre ». Deux passages d'exploration sans tempo (10 min avant la fin de l'analyse) ont suffi ; scénario minuté juste au premier passage.
- **Données identiques** : la table Accounts de la base d'exemple donne exactement les chiffres de l'original (2 495 ; 2 031 / 464 ; Invite 436, Google 420, Facebook 390 ; avec Vrai : Google 81, Facebook 73, Invite 69). La carte « Source » filtre Invite/Google/Facebook (Twitter et vide exclus, comme l'original). Noms traduits : « Tableau de bord secret », « Abonnements actifs », « Comptes par mois », « Comptes par pays ».
- 43,3-46,6 s : la face cam n'est pas reproduite, le tableau de bord filtré reste (voix « Colonnes personnalisées ? Prises en charge ! »).

### Temps par phase (horloge murale, 23/11/2026, départ 14:15 UTC = première commande)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| État de `main`, coordination avec 2 sessions sœurs, réservation poussée, consignes (PROCÉDURE, MODÈLES, ENVIRONNEMENT, PIÈGES), vidéo par Git LFS, `installer.sh` | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 2 min | 0:02 |
| Analyse : planches, transcription, zooms par SIFT (`detecter_zooms` : 0), 22 actions à 4 i/s (10 et 30 i/s par endroits), motion design (7 images), état initial | **Analyse** (Sonnet 5.5, `medium`) | 6 min 27 (14:16:53 → 14:23:20) | 0:08 |
| En parallèle : Metabase 0.65.6.3 neuf, configuration FR, glossaire, `preparer_donnees.py` (chiffres vérifiés par API), 2 passages d'exploration `--debug --explore`, légende 0/1 corrigée, instantané | principal | ~7 min | — |
| Scénario minuté, 2 TERMINÉ `--debug --explore`, `contexte_ecran.py` | principal | 3 min (→ 14:26:05) | 0:11 |
| Traduction voyante : 14 répliques, 16 sous-titres, textes des cartes, 0 bloquant | **Traducteur voyant** (Opus 5.5, `high`) | 2 min 00 | 0:14 |
| En parallèle : prise 1 (retard max 3,5 s), `cartes.py` (intro, volet, fin), aperçu des calques | principal | ~4 min | — |
| Voix : test sur la réplique 1, 13 autres, assemblage (décalage max 0,10 s), transcription `medium` | **Voix** (Haiku 5.5, `low`) | 1 min 54 | 0:17 |
| Doutes de Whisper vérifiés (« bouléen », « Libellez » : homophones, aucune régénération), montage des cartes, rendu d'essai (2 min 43), infobulle de l'anneau → prise 2, rendu v1 (2 min 17) | principal | 5 min | **0:23 (première version livrable)** |
| Contrôle qualité : bandes à 10 i/s original/FR sur chaque action, voix `medium`, habillage ; 0 bloquant, 3 à corriger, 8 mineurs | **QA** (Opus 5.5, `high`) | 11 min 00 | 0:34 |
| En parallèle : README du projet, commit intermédiaire poussé (crochet d'arrêt), voix +1 dB (-16,0 LUFS) | principal | — | — |
| Corrections : infobulles Metabot, de l'anneau et du crayon, volet recalé (46,75-47,5), « dédié à », vignettes sans main ; `--debug --explore`, prise 3, ancre fautive retirée, rendu final avec `--t0` +0,12 (2 min 22), contrôle image par image | principal | 6 min | 0:40 |
| README, RETEX, PIÈGES v62, fusion de `main` (§67 livré entre-temps), commit, push | principal | ~5 min | **≈ 0 h 45** |

Modèle et effort réellement utilisés :
- principal : Opus 5.5 (effort de la session, non réglé par l'agent) ;
- Analyse : **Sonnet 5.5 `medium`** ;
- Traducteur voyant : **Opus 5.5 `high`** ;
- Voix : **Haiku 5.5 `low`** ;
- QA : **Opus 5.5 `high`**.

Tous lancés avec les paramètres `model` et `effort` de l'outil Agent, `subagent_type: general-purpose`. Pas de sous-agent de scénario : vidéo de 52 s, un seul parcours.
Tokens des sous-agents : Analyse 193 k ; Traducteur 125 k ; Voix 94 k ; QA 232 k.
ElevenLabs : 14 générations (une prise par réplique, aucune régénération), 604 caractères envoyés.

### Ce qui a marché
- **Explorer pendant l'analyse** : le parcours FR complet était connu (et la légende 0/1 corrigée) avant la fin du sous-agent Analyse ; le scénario minuté n'a demandé que 3 min.
- **Recréer l'habillage par calques PNG courts** dans `montage.cartes` (volet en 14 images, éléments qui grandissent en 8) : aucune évolution de `composer.py` nécessaire.
- **Vignettes de fin = captures du test à vide** : la carte de fin illustre le résultat de la démo au lieu de cadres vides.
- **Corriger les retards d'affichage au rendu** (`--t0` + 0,12) plutôt que par une prise.

### Problèmes nouveaux (voir PIÈGES « Ajouts v62 »)
1. Booléens SQLite rendus 0/1 dans la légende de l'anneau : `pie.rows`.
2. Infobulle Metabot en sortie d'édition, infobulle de l'anneau après « Ajouter un filtre » : écarter le curseur tout de suite.
3. Ancre ajoutée plus tôt que la précédente : retirée d'une copie d'`anchors.json`, rendu avec `--anchors`.

### Reste imparfait
Pas de bulle face cam (voulu). Nombres au format anglais (2,495), réglage de Metabase. « Active Subscription » et « Created At » restent en anglais (noms de colonnes). Confirmation « connecté automatiquement » ≈ 0,2 s après l'original ; infobulle de l'entonnoir pendant l'approche (12,8 s) ; curseur flèche au lieu du curseur en I dans le champ « Libellé », texte remplacé +0,19 s ; dézoom 2 plus court que l'original ; une infobulle d'anneau s'efface encore 0,5 s après « Ajouter un filtre » (Faux).

## 69. « Metabase 0.37 dashboard interactivity » (082, 3 min 35) avec `/traduire-video`

Nouvelle vidéo traitée de bout en bout avec des sous-agents. Livrée : `videos_fr/L'interactivité des tableaux de bord - FR (doublage Clémence).mp4`, 214,925 s (= original), 1080p, 30 i/s, -16,2 LUFS. Voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (`sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.3** (fr, édition libre, thème clair).

**Choix de la vidéo.** Trois sessions « Prochaine vidéo Clémence » lancées à 14:13 (`list_sessions`). Une sœur a proposé une répartition par ordre de création (PIÈGES v49) : 033 à la plus ancienne, 039 pour elle, 082 (ou 080) pour celle-ci, la plus récente. Réservation de la 082 poussée sur `main` à 14:17, confirmation envoyée. 079 et 081 exigent une IA.

**Consignes particulières respectées.** Aucune version (« Version 0.37 of Metabase gives you… » → « Metabase vous donne des outils… » ; « up until this version SQL questions didn't have drill-through » → « Elles n'ont pas d'exploration détaillée par défaut, mais vous pouvez leur en donner une » ; « features we've added in 0.37 » → « un aperçu de l'interactivité des tableaux de bord »), ni abonnement, pouce ou description. **Motion design** : l'original n'en a aucun (plein cadre, sans face cam, carte, zoom ni incrustation : vérifié par l'Analyse sur paires d'images) ; le seul élément « hors Metabase », la page du site externe, est recréé en français dans une page neutre (« Nombres en clair », disque « PREMIER » animé).

**Adaptations à la 0.65.6.3.**
- Deux tableaux de bord reconstruits par API avec **les chiffres de l'original** (18 760 ; Widget 5 061 ; Californie 155 ; Intelligent Iron Shirt en CA : 3 / +200 % / 6 / 634.93 / 28 ; avis triés du plus récent : #487 en tête ; « a » → Abbeville, Aberdeen puis Arbuckle, Arvin, Atwater) : la base d'exemple n'a pas bougé sur ces agrégats.
- Comportements au clic réglés d'avance (filtrage croisé barres → Catégorie, carte → État ; colonne Titre → tableau de bord 2 avec Produit + État ; colonne ID → URL `{{ID}}`, texte « Infos sur le n° {{ID}} ») ; filtre Ville **lié** à État (`filteringParameters`).
- Le panneau 0.65 « Comportement au clic » reprend les trois options de 0.37 dans le même ordre ; « Ignorer vos modifications ? » (absent de l'original) masqué et validé.
- Site externe injoignable (proxy) et marque tierce : page locale en iframe plein écran, ouverte en interceptant `HTMLAnchorElement.click` ; le retour du navigateur devient le retrait de l'iframe (même position de défilement que l'original).
- Noms de colonnes de la base d'exemple traduits (`display_name`) après la QA : « Rechercher par Ville », « État colonne », « Produit → Titre », « Auteur / Note / Avis ».

### Temps par phase (horloge murale, session démarrée à 14:13:43 UTC)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| État de `main` et des sessions, message de la sœur, réservation de 082 poussée, vidéo par Git LFS, lecture des consignes (PROCÉDURE, MODÈLES, ENVIRONNEMENT, PIÈGES, RETEX §62-63, projet 035 voisin) | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 5 min | 0:05 |
| Analyse : planches, transcription, zooms (0, vérifiés sur paires), 62 actions à 4 i/s, contenu des deux tableaux de bord, site externe | **Analyse** (Sonnet 5.5, `medium`) | 10 min 06 (606 s) | 0:16 |
| En parallèle : `installer.sh`, Metabase 0.65.6.3 FR, `preparer_donnees.py` (14 questions, 2 tableaux de bord), sondes Playwright (liens `site-url`, retour, filtrage croisé, panneau d'édition), page externe | principal | ≈ 11 min | — |
| `scenes.js` minuté (13 scènes), 4 passes `--debug --explore` (étiquettes d'axe, confirmation d'annulation, nouvel onglet, défilement capté par le tableau), 2 TERMINÉ, `contexte_ecran.py` | principal | 9 min | 0:26 |
| Traduction voyante : 34 répliques, 44 sous-titres, 0 bloquant | **Traducteur voyant** (Opus 5.5, `high`) | 5 min 08 (308 s) | 0:31 |
| En parallèle : prise 1 (échec à 41 s : graphique pas encore redessiné), prise 2 complète | principal | ≈ 5 min | — |
| Voix : test sur la réplique 1, 33 autres, assemblage (décalage max 0,10 s), transcription, -16,2 LUFS | **Voix** (Haiku 5.5, `low`) | 4 min 31 (271 s) | 0:36 |
| En parallèle : rendu d'essai avec la voix anglaise (496 s), contrôle par paires d'images : mode édition et panneau 0,5-0,75 s en retard → `ancrePeinte` ; prise 3 ; rendu final 1 (417 s) | principal | 22 min | **0:53 (première version livrable)** |
| Contrôle qualité : fondu au blanc final (bloquant), page blanche 1,2 s trop tôt au retour, défilements lisses au lieu de crans, panneau et fenêtre Ville +0,4-0,5 s, libellés de colonnes anglais | **QA** (Opus 5.5, `high`) | 6 min 13 (373 s) | 0:59 |
| Corrections (fondu retiré, ancre 176,3, crans de molette relevés par la QA, ancres sur contenu visible, `display_name` FR, « État colonne »), `--debug`, prise 4, rendu final 2 (406 s), contrôle par bandes d'images | principal | 20 min | 1:19 |
| Livraison : READMEs, RETEX, PIÈGES v63, fusion de `main`, commit, push | principal | ≈ 5 min | **≈ 1 h 24** |

Modèle et effort réellement utilisés :
- principal : Opus 5.5 (effort de la session, non réglé par l'agent) ;
- Analyse : **Sonnet 5.5 `medium`** ;
- Traducteur voyant : **Opus 5.5 `high`** ;
- Voix : **Haiku 5.5 `low`** ;
- QA : **Opus 5.5 `high`** ;
- pas de sous-agent de scénario par scène : vidéo de 3 min 35 sans changement d'écran lourd, scénario écrit par le principal pendant l'analyse.

Tous lancés avec les paramètres `model` et `effort` de l'outil Agent, `subagent_type: general-purpose`.
Tokens des sous-agents : Analyse 283 k ; Traducteur 170 k ; Voix 97 k ; QA 188 k.
ElevenLabs : 34 répliques en une prise, aucune régénération ; ≈ 2 311 caractères lus ; compteur 84 587 → 85 602 (**+1 015**) sur 131 000 (compteur partagé avec les sessions sœurs : valeur indicative).

### Ce qui a marché
- **Rebâtir les objets de l'original sur la base d'exemple** et vérifier les agrégats par requête avant d'écrire : tous les chiffres visibles retombent juste, la voix peut garder les exemples de l'original (Widget, Californie, « a », 487).
- **Sondes Playwright avant le scénario** : les quatre pièges de la 0.65 (lien absolu sur `site-url`, filtres mémorisés par utilisateur, nouvel onglet, confirmation d'annulation) trouvés en 10 min, hors prise.
- **Écrire le scénario pendant l'analyse** à partir de l'aperçu et de la transcription, puis caler les instants mesurés : premier TERMINÉ 10 min après le storyboard.

### Problèmes nouveaux (voir PIÈGES « Ajouts v63 »)
1. `site-url` factice : les destinations « tableau de bord » mènent à une page d'erreur.
2. Dernières valeurs de filtre restaurées par utilisateur au retour sur le tableau de bord.
3. URL externe ouverte par `HTMLAnchorElement.click` (nouvel onglet) : iframe locale.
4. Fenêtre « Ignorer vos modifications ? » après effacement du choix du panneau.
5. Molette captée par le tableau sous le curseur ; défilement lisse ≠ crans de molette de l'original.
6. Ancres posées avant la peinture (retards de 0,5 s sous charge) ; fondu de fin hérité de la configuration de référence.

### Reste imparfait
Le lien transmet le nom du produit (l'original : l'ID) ; colonne « Produit » des avis affichée par nom (remappage) ; sortie du mode édition ≈ 0,4 s plus tôt avec des squelettes gris brefs (l'original ne recharge pas) ; barre de navigation blanche 0.65 et onglet « Onglet 1 » en édition ; pas de bulle d'état Chrome ; montants au format anglais ; « Indicateurs » parfois transcrit au singulier par Whisper (inaudible) ; rendu à 30 i/s (original 59,94).

## 70. « New in Metabase 59: AI SQL Generation in OSS » (079, 98,4 s) avec `/traduire-video`, IA réellement rejouée

Livrée : `videos_fr/Générer du SQL avec l'IA - FR (doublage Clémence).mp4`, 98,37 s (= original), 1920×1080, 30 i/s, -16,2 LUFS. Voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (`sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.3** (fr, édition libre, **thème sombre** comme l'original, fond bleu `#4F9CE2`). Session sœur en parallèle : 081 (Metabot).

**Première vidéo où la fonction d'IA est filmée pour de vrai** (jusqu'ici masquée ou illustrée, v46/v57) : fournisseur Anthropic connecté avec la clé fournie par l'utilisateur, modèle `claude-haiku-5-5` pour les tests comme pour les prises, réponse réelle de l'IA dans le diff de l'éditeur, puis exécutée (12 lignes, une par mois de 2026).

### Clé d'API : ce qui a été fait
- La clé est arrivée dans la consigne d'une notification automatique ; le classificateur de sécurité a **refusé** de l'écrire dans un fichier hors dépôt (accès jugé non autorisé). Pas de contournement : question posée à l'utilisateur (`AskUserQuestion`), qui a autorisé l'usage. La clé a alors été passée **une seule fois** à `PUT /api/setting/llm-anthropic-api-key` (corps sur l'entrée standard, réponse non affichée), puis `llm-metabot-provider` et `llm-mini-model` = `anthropic/claude-haiku-5-5`.
- Jamais dans le dépôt ni dans un journal ; `git grep -nE "sk-an[t]-"` vide avant chaque commit. Le storyboard recopiait la clé **du présentateur**, lisible dans l'original à 16,6 s : retirée.
- **Jamais filmée** : la prise montre « Fournisseurs d'IA : Anthropic » déjà connecté (la 0.65 n'y affiche pas la clé) au lieu du collage de l'original ; la voix dit « j'y ai déjà connecté Anthropic avec ma propre clé API ».
- Joindre `api.anthropic.com` depuis Metabase : hôte dans `NO_PROXY`, mais servi par une **passerelle de sortie à autorité propre** (`sandbox-egress-gateway-production Egress Gateway CA`, présente dans `/root/.ccr/ca-bundle.crt`) : `wget` du conteneur échouait en « certificate verify failed ». Import de ce certificat dans `cacerts` du JDK du conteneur + `docker restart` → 401 sans clé, puis réponses normales (la session sœur 081 a monté le magasin de l'hôte dans `demarrer_metabase.sh`, solution générique équivalente).
- Appels à l'IA : 6 générations (2 essais d'interface, 3 passages `--debug` complets dont un échec de sélecteur après la réponse, 2 prises ; `SANS_IA=1` pour tous les autres tests, le scénario s'arrête avant l'envoi). Latence de 10 à 60 s : sans effet, les ancres compressent l'attente (`anchor(63.45)` à l'envoi, `anchor(68.1)` à l'apparition du ✓).

### Vidéo source tronquée
Le MP4 ajouté via Apify (commit 32a4c14) n'avait que **11,2 s d'image** (VP9) pour 98,4 s d'audio, sha256 = oid LFS : défaut du téléchargement, pas de Git. L'acteur `streamers/youtube-video-downloader` relancé pour cette seule vidéo (même entrée que le premier passage, lue dans `INPUT` de l'exécution précédente) a donné un fichier complet (2 951 images) : `videos_en/` et `classement.csv` mis à jour. La 081 avait le même défaut (corrigé par la sœur) : **contrôler `nb_read_packets` du flux vidéo** de toute vidéo ajoutée par Apify.

### Choix d'adaptation (version actuelle)
- **Admin > IA** : page « Fonctionnalités IA » (fournisseurs, « Modèle par défaut », « Mini-modèle ») au lieu de « Connect to a model » (clé + modèle). Le catalogue de la 0.65.6.3 (`/api/llm/models`) ne liste pas Claude Haiku 5.5 alors que le réglage l'utilise : le champ affichait « Sélectionnez un modèle ». Réponse complétée dans le navigateur (`page.route`) par l'entrée réelle `claude-haiku-5-5` → « Anthropic · Claude Haiku 5.5 » sélectionné, comme l'original « garde » Opus 4.6.
- **Boîte Ctrl + Shift + I** : la 0.65 n'a plus la ligne « First, tell Metabot which tables to use » ; la table se cite par mention `@` dans la même boîte (« @ord » → « Orders », aux instants de frappe de l'original). Le « @ » de 51,4 s ouvre la liste des éléments (« Sample Database », « Nos analyses »), refermée par un retour arrière (**Échap ferme la boîte d'invite**). Envoi : `data-testid="metabot-inline-sql-generate"` ; diff : `accept-proposed-changes-button` / `reject-proposed-changes-button` (pas de nom accessible).
- **Invite pour 2026** : la base d'exemple décalée commence en avril 2025 (9 lignes) ; 2026 donne 12 mois comme l'original.
- Viewport 1568×792 (fenêtre 1647×832 de l'original, échelle 1,05 mesurée sur le panneau de référence), 10 zooms ×1,6 mesurés par SIFT (`detecter_zooms` : 0).
- **Habillage** : face cam (0-6,4 s) → carte de titre de la série + schéma animé « question en français (@Orders) → Metabot → SQL proposé sur fond vert » ; carte de fin de l'original recréée (fond clair au paysage, disque au logo, vignette = tableau des résultats de la prise), sans « Subscribe ». Pas de bulle face cam.
- Voix : aucune mention de version ni d'abonnement (« In Metabase version 59 we released… » → « La génération de SQL par IA fonctionne aussi en auto-hébergé »).

### Temps par phase (horloge murale, 23/11/2026, départ 15:17 UTC)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Consignes, réservation poussée, vidéo LFS, `installer.sh` | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 2 min | 0:02 |
| Analyse 1 : vidéo tronquée détectée (11,2 s d'image) | **Analyse** (Sonnet 5.5, `medium`) | 1 min 28 | 0:04 |
| Vidéo retéléchargée par Apify, poussée ; Metabase 0.65.6.3 neuf, FR, glossaire ; page IA explorée sans clé | principal | 4 min | 0:05 |
| Refus du classificateur, question à l'utilisateur, clé posée, autorité de la passerelle importée, 2 essais de génération | principal | ~5 min | 0:10 |
| Analyse 2 (parallèle) : 27 actions à 4 i/s, 10 zooms SIFT, carte de fin, SQL et invite exacts | **Analyse** (Sonnet 5.5, `medium`) | 9 min 58 (→ 15:32) | 0:15 |
| Scénario, 5 passages `--debug` (2 sans IA), 2 TERMINÉ d'affilée, `contexte_ecran.py` | principal | 11 min (→ 15:43) | 0:26 |
| Traduction voyante : 15 répliques, 18 sous-titres, 0 bloquant | **Traducteur voyant** (Opus 5.5, `high`) | 2 min 13 | 0:28 |
| En parallèle : prise 1, `cartes.py` (titre + schéma, fin), test de montage 0-16 s, commit intermédiaire | principal | ~5 min | — |
| Voix : test réplique 1, 14 autres, assemblage (décalage max 0,10 s), transcription | **Voix** (Haiku 5.5, `low`) | 2 min 28 | 0:32 |
| Doutes de Whisper vérifiés clip par clip (tous justes, aucune régénération), rendu v1 (3 min 25) | principal | 5 min | **0:38 (première version livrable)** |
| QA : tempo à 10 i/s sur 18 actions, zooms, voix `medium`, volume ; 0 bloquant, 3 à corriger, 6 mineurs | **QA** (Opus 5.5, `high`) | 6 min 16 | 0:44 |
| Corrections (ancres au rendu de « Général » et de l'éditeur, zooms 5-9 recentrés, frappe, curseur hors de ▶, champ sans surlignage, adresse « mathieu@example.com »), test sans IA, prise 2, cartes, rendu final (3 min 33), contrôle image | principal | 9 min | 0:51 |
| README, RETEX, PIÈGES v64, commit, push | principal | ~6 min | **≈ 0 h 57** |

Modèle et effort réellement utilisés : principal Opus 5.5 (effort de la session) ; Analyse **Sonnet 5.5 `medium`** (relancée par message après le retéléchargement) ; Traducteur voyant **Opus 5.5 `high`** ; Voix **Haiku 5.5 `low`** ; QA **Opus 5.5 `high`**. Tous par l'outil Agent (`subagent_type: general-purpose`, `model`, `effort`).
Tokens des sous-agents : Analyse 384 k (110 + 274) ; Traducteur 125 k ; Voix 95 k ; QA 173 k.
ElevenLabs : 15 générations, 986 caractères, aucune régénération (« Onglet » entendu « Anglais », « vert » « verre », « Haiku » « Ico » dans la transcription d'ensemble : justes une fois chaque clip transcrit seul).

### Reste imparfait
SQL généré avec alias anglais (`order_month`, `order_count`) et dates « 2026-01 » (SQLite, choix de l'IA ; l'original montrait « January 1, 2025, 12:00 AM »). Le choix du modèle ne change pas la valeur affichée (déjà Haiku 5.5). Envoi +0,45 s et « Admin » +0,4 s par rapport à l'original (sous le seuil). La dernière réplique finit 0,1-0,3 s dans le fondu de la carte de fin.

## 71. « Metabot - Meet your new AI data assistant » (081, 3 min 18) avec `/traduire-video`, Metabot réellement rejoué

Livrée : `videos_fr/Metabot, votre assistant IA pour vos données - FR (doublage Clémence).mp4`, 197,79 s (= original), 1920×1080, 30 i/s, -16,5 LUFS. Voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (`sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.3** (fr, édition libre), fenêtre flottante sur fond bleu `#4F9CE2` comme l'original. Session sœur en parallèle : 079 (§70).

**Metabot filmé pour de vrai** (panneau de chat, graphique généré, correction SQL, modification de requête) : fournisseur Anthropic, modèle `claude-haiku-5-5` pour les essais comme pour les prises, réglé par l'API de paramètres (`llm-anthropic-api-key`, `llm-metabot-provider`, `llm-mini-model`). Aucune offre payante requise.

### Clé d'API
- Arrivée dans la consigne d'une notification automatique : écriture refusée par le classificateur ; `request_credential` impossible pour les hôtes d'Anthropic. Pas de contournement : l'utilisateur a confirmé par un message, la clé a alors été rangée **hors dépôt** (fichier `chmod 600`, sourcé) et passée à Metabase par `preparer_donnees.py` (variable `ANTHROPIC_KEY`), jamais affichée. `git grep -n "sk-an[t]"` vide avant chaque commit ; la page d'administration de l'IA n'est jamais filmée (configuration avant la prise).
- Metabase (JVM) ne joignait pas `api.anthropic.com` (autorité de la passerelle de sortie inconnue) : `demarrer_metabase.sh` monte désormais le truststore Java de l'hôte (générique, PIÈGES v65 ; la 079 a importé le certificat dans le conteneur).
- Appels à l'IA : 2 essais isolés, 10 passages `--debug` (dont 4 complets avec toutes les questions), 3 prises, tous en Haiku 5.5. Latence 3-15 s, plus courte que l'original : les attentes sont étirées au montage par les ancres.

### Vidéo source tronquée
Comme la 079 : image figée à 83 s sur 197,8 s. Retéléchargée par l'acteur Apify `streamers/youtube-video-downloader` (1080p), sha256 mis à jour dans `classement.csv`. Une première analyse lancée sur la copie tronquée a été arrêtée et relancée.

### Choix d'adaptation (version actuelle)
- **Données** : la démo d'origine interroge un CSV fintech (moyens de paiement, score de fraude). Transposée sur Sample Database avec des réponses de même forme : Q1 « Montre-moi les catégories de produits les plus fréquentes dans les commandes de plus de 100 $. » (4 barres), Q2 « Peux-tu afficher ces données en camembert ? », SQL fautif `PLAN = Basic` sur ACCOUNTS. Départ sur un modèle « Commandes » (au lieu de « Fintech Dataset »).
- **Ouverture** : la palette n'a plus de ligne Metabot → survol de « Rechercher… » puis clic sur `Discuter avec Metabot (Ctrl+E)` à 20,9 s (instant de l'original).
- **« Explain this chart »** absent → survol du bouton Metabot (infobulle) ; la voix dit qu'il reste à portée de clic.
- **« Laissez Metabot le corriger »** : la correction arrive dans l'éditeur (différences rouge/vert, ✓/✗) et non dans le chat → acceptée par ✓ à l'instant où l'original tape les guillemets.
- **Question sur les variables SQL** : pas d'outil de documentation dans l'édition libre (Metabot refuse les « comment faire ») → « Remplace « Basic » par une variable SQL nommée plan. » : `{{plan}}` proposé dans l'éditeur, expliqué dans le chat. La voix ne parle pas de documentation intégrée.
- **Habillage** : face cam d'ouverture → carte titre animée (visage de Metabot, titre, 3 pastilles qui arrivent avec la voix) ; face cam de conclusion → carte « À vous d'essayer Metabot ! » ; carte de fin de l'original recréée (fond `#EAF3FA`, disque au logo, vignette = capture FR), « Subscribe » remplacé par « À bientôt ! » manuscrit. Pas de bulle face cam. 15 zooms relevés à la main (fond bleu : `detecter_zooms` n'en trouve aucun), centres adaptés à l'écran FR.
- Voix : ni abonnement, ni pouce, ni lien en description, ni numéro de version.

### Temps par phase (horloge murale, 23/11/2026, départ 15:17 UTC)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Consignes, réservation poussée, `installer.sh`, Metabase 0.65.6.3 FR, glossaire | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 4 min | 0:04 |
| Clé refusée (classificateur, secret réseau impossible), attente de la réponse de l'utilisateur | principal | ~7 min | 0:11 |
| Analyse 1 sur la copie tronquée (arrêtée) | **Analyse** (Sonnet 5.5, `medium`) | ~7 min (parallèle) | — |
| Clé posée, vidéo tronquée détectée, retéléchargée par Apify, poussée | principal | 8 min | 0:20 |
| Analyse 2 (parallèle) : 75 actions, 15 scènes, 15 zooms relevés à la main, rapport | **Analyse** (Sonnet 5.5, `medium`) | 9 min 30 | — |
| En parallèle : truststore de la JVM (Metabot en échec TLS), 1er essai de Metabot, `preparer_donnees.py` | principal | 6 min | 0:26 |
| Scénario, 10 passages `--debug` (CSP, boucle ProseMirror, `switch`, correction dans l'éditeur, Q3 sans documentation), TERMINÉ ×2, `contexte_ecran.py` | principal | 25 min (→ 16:13) | 0:56 |
| Traduction voyante : 34 répliques, 50 sous-titres, cartes, 0 bloquant | **Traducteur voyant** (Opus 5.5, `high`) | 4 min 35 | — |
| En parallèle : prise 1, rendu muet (6 min), planches de comparaison | principal | 10 min | 1:06 |
| Voix : test réplique 1, 33 autres, assemblage (décalage max 0,10 s), transcription | **Voix** (Haiku 5.5, `low`) | 2 min 34 | — |
| Corrections (proposition de Metabot trop tôt, début de réponse par ✓), `cartes.py`, prise 2, rendu v2 (7 min), doutes de Whisper vérifiés clip par clip (aucune régénération) | principal | 13 min | **1:19 (première version livrable)** |
| QA : comparaison, instants exacts, zooms, balayage clé/admin à 1 i/s, volume ; 0 bloquant, 2 à corriger, 10 mineurs | **QA** (Opus 5.5, `high`) | 7 min | 1:26 |
| Corrections (zoom 14 sur l'éditeur, infobulle Metabot à 77 s, curseur hors des boutons et du chat), prise 3, rendu final (6 min 23), contrôle image | principal | 12 min | 1:38 |
| README, RETEX, PIÈGES v65, commit, push | principal | ~5 min | **≈ 1 h 43** |

Modèle et effort réellement utilisés : principal Opus 5.5 (effort de la session) ; Analyse **Sonnet 5.5 `medium`** (deux lancements) ; Traducteur voyant **Opus 5.5 `high`** ; Voix **Haiku 5.5 `low`** ; QA **Opus 5.5 `high`**. Tous par l'outil Agent (`subagent_type: general-purpose`, `model`, `effort`). Pas de sous-agent de scénario par scène : la conversation Metabot est continue d'un bout à l'autre (une seule instance, un seul compte par prise).
Tokens des sous-agents : Analyse 315 k (2ᵉ lancement) ; Traducteur 173 k ; Voix 84 k ; QA 208 k.
ElevenLabs : 34 générations, ≈ 2 131 caractères, aucune régénération (« démo », « en vert », « dix comptes » vérifiés au Whisper `medium` clip par clip).

### Ce qui a marché
- Rejouer une IA à réponses variables : questions figées et collées (comme l'original), réponses contrôlées sur chaque prise ; les trois prises ont donné le même type de résultat (barres, camembert, `'Basic'`, `{{plan}}`), avec un texte différent à chaque fois.
- Ancres posées sur l'**apparition** de la réponse et non sur l'horloge : la latence de l'IA (plus courte que l'original) disparaît au montage.
- Rendu muet de la 1ʳᵉ prise comparé à l'original pendant la voix : le défaut de la proposition trop tôt trouvé une prise avant la QA.

### Reste imparfait
4,6 s sans voix (115,8-120,4) pendant l'attente de la correction ; le texte des réponses de Metabot diffère de l'original et d'une prise à l'autre (IA) ; libellés de données en anglais (colonnes, « Product → Category ») et dates au format US de Metabase ; « Affichage des 2,000 lignes premiers » (traduction officielle) ; erreur « [SQLITE_ERROR] … » en anglais ; carte de fin sans le paysage dessiné de l'original ; « Chargement… » ≈ 0,5 s vers 34,5 s ; zoom 104-118 s qui coupe les icônes de droite de l'éditeur.

## 72. Création originale « Les cartes d'indicateurs : nombre, tendance, jauge et progression » (`kpi-cards`, 74,6 s), sans vidéo d'origine

Livrée : `videos_fr/Les cartes d'indicateurs - nombre, tendance, jauge et progression - FR (doublage Clémence).mp4`, 74,6 s, 1920×1080, 30 i/s, -16,3 LUFS. Voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (demande de l'utilisateur ; `sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.3** (fr, édition libre, thème clair sur le fond bleu de la série). Session parallèle à deux autres créations (`create-an-alert`, `groups-and-permissions`).

**Contenu.** Scénario écrit d'après `doc_fr/questions/visualizations/{numbers,trend,gauge,progress-bar,table}.html` et Learn *BI dashboard best practices* : carte de titre ; schéma animé « Un chiffre, une carte » (maquette du tableau de bord « Pilotage des ventes », les quatre cartes apparaissent sur la voix avec les **valeurs réellement filmées** et les couleurs de Metabase, nom + usage sous chacune) ; puis quatre questions **enregistrées dans le tableau de bord**, encore brutes, transformées une à une et sauvegardées (« Enregistrer les modifications ») :
- **Nombre** : « Chiffre d'affaires » (Somme de Total), roue → « Nombre de décimales » 0 → « Ajouter un suffixe » € (1 510 622 €) ;
- **Tendance** : « Chiffre d'affaires par mois » (12 mois précédents, courbe) → Visualisation → Tendance (oct. 2026, +7,4 % sur le mois précédent) → « Ajouter une comparaison » → « Valeur personnalisée… » 25 000 « Objectif » (−17,78 % en rouge) → « Affichage » → « Nombre compact » (20,6k) ;
- **Jauge** : « Note moyenne des produits » (3,47) → plages retapées 0-2,5 / 2,5-4 / 4-5 ;
- **Progression** : « Commandes du mois dernier » (354) → « Objectif » 400 ;
- fil d'Ariane → le tableau de bord, les quatre cartes alignées en haut, puis panoramique vers « Ventes par catégorie » (mise en forme conditionnelle « plage de couleurs », préparée) ; carte de fin « À suivre : Créer un tableau de bord ».

Consignes respectées : ni chaîne, ni pouce, ni description, ni version ; rien de Pro ou Enterprise (QA). Recoupements évités : 050 (carte Tendance toute faite), 072 (mise en forme conditionnelle d'un tableau croisé), 012 (création du tableau de bord) seulement renvoyés. **Allègement** prévu par la consigne : la mise en forme conditionnelle est montrée (tableau coloré, zoom) mais ses réglages ne sont pas ouverts ; « Mise en forme conditionnelle » n'étant jamais affiché, la voix dit « un tableau coloré selon ses valeurs ».

**Méthode (complément de §64-66).**
- **Sondes avant le storyboard** : 6 passages `--debug --explore` d'une minute dans un projet jetable (`travail/kpi-cards/sondes/p1`, même `config.json`, `scenes.js` de sonde) ont donné tous les chemins réels avant d'écrire une ligne du scénario : « Nombre compact » absent des réglages du Nombre mais présent dans l'onglet « Affichage » de la Tendance ; sélecteur réduit à « Nombre / Jauge / Progression » pour une valeur unique ; plages de jauge par défaut calculées sur la valeur (0 / 1,74 / 3,47 / 6,94) ; objectif de progression à 0 (« Objectif dépassé ») ; fenêtre « Enregistrer la question ». Scénario minuté **TERMINÉ au premier passage**.
- **Questions du tableau de bord préparées brutes** (`dashboard_id` dans `POST /api/card`, puis `PUT /api/dashboard/:id` avec les `dashcards`) : la vidéo les transforme réellement et le tableau de bord final montre le résultat des sauvegardes, sans rien préparer de « fini ». Coupes franches entre les questions (`goto`), page blanche de chargement comprimée par une ancre posée juste avant le `goto`.
- **Recalage sur la voix** dès la première voix (Whisper `medium`, horodatage par mot) : tous les clics posés sur leur mot avant la prise 2 ; la QA a mesuré ≤ 0,5 s partout sauf deux points de la jauge.
- `--t0` + 0,2 s (latence de capture, comme v55/v56/v62), d'emblée.

### Temps par phase (horloge murale, 23/11/2026, départ 18:30 UTC = première commande)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes (CLAUDE, PROCÉDURE, PIÈGES, RETEX §64-66), réservation poussée ; en parallèle `installer.sh`, Metabase 0.65.6.3 neuf (miroir), configuration FR, glossaire | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 4 min | 0:04 |
| Doc FR des 4 visualisations, chiffres de la base d'exemple par `/api/dataset`, `preparer_donnees.py`, 6 sondes `--debug --explore` | principal | 6 min | 0:10 |
| `scenes.js` minuté, `storyboard.json`, 2 TERMINÉ (`--debug --explore`), `contexte_ecran.py` | principal | 5 min | 0:15 |
| Rédaction voyante : 14 répliques, sous-titres, textes des cartes, 0 bloquant | **Rédacteur voyant** (Opus 5.5, `high`) | 3 min 30 (182 s) | 0:18 |
| En parallèle : instantané, prise 1, `cartes.py` (titre, schéma en 6 calques, fin), relecture (2 répliques retouchées, 0 bloquant) | principal | ≈ 4 min | — |
| Voix : test sur la réplique 1, 13 autres, assemblage (décalage max 0,14 s), transcription `medium`, -16,3 LUFS | **Voix** (Haiku 5.5, `low`) | 2 min 50 (169 s) | 0:21 |
| En parallèle puis après : rendu muet (133 s), corrections (page blanche aux coupes, curseur sur le nombre), recalage des clics sur les mots, prise 2, rendu v1 avec voix (113 s) | principal | 5 min | **0:26 (première version livrable)** |
| Contrôle qualité : 23 actions mesurées, zooms, artefacts, cartes, texte, son ; 0 bloquant, 4 à corriger, 10 mineurs | **QA** (Opus 5.5, `high`) | 8 min 20 (498 s) | 0:35 |
| En parallèle : README du projet, commit intermédiaire poussé | principal | — | — |
| Corrections QA (aiguille de jauge figée, « Max 5 » dans le dézoom, bande bleue du zoom 4 → zoom unique avec panoramique, nom « Metabot Demo » du créateur, « À suivre », coupes), prise 3, rendu final (118 s), contrôle | principal | 5 min | 0:40 |
| Livraison : README, RETEX, PIÈGES v66, fusion de `main`, commit, push | principal | ≈ 5 min | **≈ 0 h 45** |

Modèle et effort réellement utilisés :
- principal : Opus 5.5 (effort de la session, non réglé par l'agent) ;
- Rédacteur voyant : **Opus 5.5 `high`** ;
- Voix : **Haiku 5.5 `low`** ;
- QA : **Opus 5.5 `high`** ;
- pas de sous-agent Analyse (pas d'original : sondes et storyboard faits par le principal) ni de scénario par scène (vidéo d'une minute).

Tous lancés avec les paramètres `model` et `effort` de l'outil Agent, `subagent_type: general-purpose`.
Tokens des sous-agents : Rédacteur 153 k ; Voix 88 k ; QA 270 k.
ElevenLabs : 14 répliques en une prise, aucune régénération ; compteur 88 668 → 89 081 (**+413**) sur 131 000.

### Ce qui a marché
- **Projet de sonde jetable** (`travail/<slug>/sondes/p1` avec le `config.json` du projet) : on explore avec le vrai moteur et les vrais sélecteurs, sans toucher au projet ; les scénarios de sonde se recopient presque tels quels dans `scenes.js`.
- **Transformer des questions brutes déjà rangées dans le tableau de bord** : démonstration réelle de bout en bout, tableau de bord final cohérent sans préparation « truquée ».
- **Schéma animé avec les valeurs filmées** : la carte de titre annonce exactement ce que la démo obtient (1 510 622 €, 20,6k, 3,47 sur 2,5/4/5, 354/400).
- **Zoom unique avec panoramique** (`{"pan": …}`) au lieu de deux zooms successifs : plus de va-et-vient ni de bande de fond.
- **Ne pas régénérer sur un doute de Whisper** : « comparé là » / « Comparez-la » et le pluriel de « Cartes » sont des homophones.

### Problèmes nouveaux (voir PIÈGES « Ajouts v66 »)
1. Animation de l'aiguille de la jauge figée par le recalage (prise en retard : l'ancre suivante comprime l'animation).
2. Page blanche « Chargement… » à chaque coupe par `goto`.
3. Grand nombre d'une carte « Nombre » survolé : il passe en bleu (lien d'exploration).
4. Créateur « Metabot Demo » affiché sous les titres (« Modifié … par … »).
5. Bande de fond au zoom ×1,35 avec le point fixe valable à ×1,4.

### Reste imparfait
Titres automatiques pendant l'édition (« Somme de Total », « Moyenne de Rating », « Nombre » pendant la Progression) ; pourcentages de la Tendance au format anglais (« +7.4% MdM », « -17.78% ») et bornes des plages saisies au point décimal (« 2.5 ») ; noms de tables et colonnes en anglais ; mise en forme conditionnelle montrée sans ses réglages ; pas de zoom sur la partie Progression ; curseur visible dans la vignette de fin ; 0,2 s seulement entre certaines répliques (8-9, 9-10).

## 73. Création originale « Groupes et autorisations dans Metabase » (`groups-and-permissions`, 75 s), sans vidéo d'origine

Livrée : `videos_fr/Groupes et autorisations dans Metabase - FR (doublage Clémence).mp4`, 75,0 s, 1920×1080, 30 i/s, ≈ -16,4 LUFS. Voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (demande de l'utilisateur ; `sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.3** (fr, édition libre, thème clair). Session parallèle à trois autres créations (`create-an-alert`, `kpi-cards`, …).

**Contenu.** Scénario écrit d'après `doc_fr/permissions/introduction.html`, `data.html`, `collections.html`, `doc_fr/people-and-groups/managing.html` et les guides Learn sur les autorisations :
- schéma animé (5-19 s) : les droits vont aux **groupes** (Camille, Samir → Ventes ; Léa → Finance) ; deux familles, **Données** (quelles bases ; constructeur de requêtes ou SQL) et **Collections** (voir, gérer ou aucun accès) ; socle « Tous les utilisateurs » ; carte « Les droits se cumulent » avec les icônes réelles de la grille (Aucun accès + Voir → Voir) ;
- Admin > Personnes > Groupes : « Créer un groupe » « Ventes » ; « Inviter quelqu’un » : Camille Durand, groupe Ventes, « Créer » → invitation envoyée par e-mail (SMTP factice de `configurer_metabase.py`) ;
- Autorisations > Données > Sample Database : « Tous les utilisateurs » → « Non » (la doc FR : dans la version open source, régler « Créer des requêtes » de ce groupe sur « Non ») ; « Ventes » → « Constructeur de requêtes uniquement » ; « Enregistrer les modifications » → « Oui » (la fenêtre de confirmation résume les deux changements) ;
- Collections : « Nos analyses », « Tous les utilisateurs » → « Aucun accès » avec « Aussi modifier les sous-collections » ; « Rapports de direction » : Ventes → « Voir » ; « Équipe Ventes » : Ventes → « Gérer » ;
- résultat dans la session de Camille (badge de montage) : seulement ses deux collections, pas « Finance » ; « + Nouveau » sans « Requête SQL » ;
- carte de fin : sécurité au niveau des lignes et des colonnes, usurpation d’identité = offres Pro et Enterprise (citées, jamais filmées).
Rien de payant à l'écran : dans l'édition libre la grille « Données » n'a qu'une colonne (« Créer des requêtes ») ; l'encart « Obtenir des permissions avancées », l'icône de boutique et l'onglet « IA » sont masqués. Pas de recoupement avec 022 (CSV), qui n'ouvre que l'import. Consignes : ni chaîne, ni pouce, ni description, ni version.

**Méthode (complément de §64-66).**
- 2 sondes Playwright (5 pages d'administration et leurs listes déroulantes) avant d'écrire `scenes.js` : `TERMINÉ` au 3ᵉ passage `--debug` (liste « Groupes » restée ouverte, interrupteur à cliquer en force).
- `preparer_donnees.py --reset` défait réellement une prise d'autorisations : groupe supprimé, compte de Camille renommé puis désactivé, graphes de données et de collections remis à l'état d'une instance neuve (voir PIÈGES v67).
- Réplique accélérée et dernier mot rogné : la durée du montage (72) était trop courte pour la dernière réplique → `montage.duree` corrigé et voix **réassemblée** (0 crédit) ; « Ventes » entendu « Vente » par Whisper = homophone, pas un défaut.
- **Ordre des mots = ordre des clics** : la QA a mesuré 1,5 à 2,4 s d'écart sur deux répliques dont la syntaxe suivait l'anglais (« Ventes : Voir sur Rapports de direction ») alors que l'interface impose collection → groupe → niveau, et l'interrupteur avant le niveau. Réécrites dans l'ordre de l'écran, régénérées seules (185 caractères), puis clics recalés sur les nouveaux mots.
- Aucun outil commun modifié.

### Temps par phase (horloge murale, 23/11/2026, départ ≈ 18:29:30 UTC)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Réservation poussée ; lecture (CLAUDE, PROCÉDURE, MODÈLES, ENVIRONNEMENT, PIÈGES, RETEX §64-66, projet `share-a-public-link`) ; en parallèle `installer.sh`, Metabase 0.65.6.3 (miroir), configuration FR | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 3 min | 0:03 |
| Doc FR (autorisations, personnes), 2 sondes Playwright, `preparer_donnees.py`, `config.json`, `scenes.js`, 3 passages `--debug` (TERMINÉ au 3ᵉ), `storyboard.json`, TERMINÉ `--explore`, `contexte_ecran.py` | principal | 8 min | 0:11 |
| Rédaction voyante : 12 répliques, 13 sous-titres, textes des cartes, 0 bloquant | **Rédacteur voyant** (Opus 5.5, `high`) | 5 min 10 (308 s) | 0:16 |
| En parallèle : instantané de Metabase, prise 1, `cartes.py` (titre, schéma en 18 calques, badge, fin) | principal | ≈ 5 min | — |
| Relecture (réplique 4 reformulée), glossaire repassé, carte du cumul corrigée (débordement) | principal | 1 min | 0:17 |
| Voix : test sur la réplique 1, 11 autres, assemblage, transcription `medium`, -16,4 LUFS | **Voix** (Haiku 5.5, `low`) | 2 min 35 (153 s) | 0:20 |
| « Enterprise » réécouté (présent : accéléré par l'assembleur) → durée corrigée, réassemblage ; recalage des clics et des cartes sur les mots, 5 zooms ; `--debug`, prise 2, rendu v1 (244 s) | principal | 9 min | **0:29 (première version livrable)** |
| Contrôle qualité : 1 bloquant (flash + fenêtre translucide après « Créer »), 4 à corriger, 10 mineurs | **QA** (Opus 5.5, `high`) | 7 min 50 (468 s) | 0:37 |
| En parallèle : fiche du projet, commits intermédiaires | principal | — | — |
| Corrections QA : répliques 9-10 réécrites et régénérées, réassemblage, clics recalés, attente de fin de chargement, infobulles, IA/boutique masquées, cartes (Samir, apostrophes, filets, étiquette), adresse du compte de prise ; prise 3, contrôle (interrupteur 1 s en retard), ancre ajoutée, prise 4, rendu final (229 s) | principal | 12 min | 0:49 |
| Livraison : README, RETEX, PIÈGES v67, fusion de `main`, commit, push | principal | ≈ 2 min | **≈ 0 h 51** |

Modèle et effort réellement utilisés :
- principal : Opus 5.5 (effort de la session, non réglé par l'agent) ;
- Rédacteur voyant : **Opus 5.5 `high`** ;
- Voix : **Haiku 5.5 `low`** ; la régénération des répliques 9-10 (2 appels) a été lancée par le principal ;
- QA : **Opus 5.5 `high`** ;
- pas de sous-agent Analyse (pas d'original) ni de scénario par scène (vidéo d'une minute).

Tous lancés avec les paramètres `model` et `effort` de l'outil Agent, `subagent_type: general-purpose`.
Tokens des sous-agents : Rédacteur 152 k ; Voix 91 k ; QA 234 k.
ElevenLabs : 12 répliques en une prise (859 caractères) + 2 réécritures volontaires (185 caractères) = **1 044 caractères** ; compteur (partagé avec les sessions sœurs) 87 930 → 89 163 / 131 000.

### Ce qui a marché
- **Sonder avant d'écrire** : deux scripts ont donné toutes les pages, listes et libellés ; le parcours complet (groupe, invitation, deux grilles, session de Camille) a tourné au 3ᵉ essai.
- **Démontrer par le résultat** : la session réelle de Camille montre l'effet des deux familles de droits (collections visibles, « Requête SQL » absente) au lieu de l'affirmer.
- **Réassembler avant de régénérer** : le mot « Enterprise » manquant venait de l'accélération de l'assembleur, pas du clip.
- **QA mesurée** : le flash de 2 images et les écarts d'ordre des mots n'étaient pas visibles sur une planche à 1 image / 3 s.

### Problèmes nouveaux (voir PIÈGES « Ajouts v67 »)
1. « All Users » / « Administrators » non traduits dans la grille « Données ».
2. Encart payant, icône de boutique, onglet « IA » dans l'administration.
3. Liste « Groupes » restée ouverte sur « Créer » ; infobulle native « Prénom ».
4. Interrupteur « Aussi modifier les sous-collections » : clic forcé, à régler avant le niveau.
5. Flash + fenêtre translucide après « Créer » (rechargement de la liste derrière la fenêtre).
6. Réinitialiser une prise d'autorisations (comptes non supprimables, graphes à remettre).
7. Ordre des mots imposé par l'ordre des clics de l'interface.

### Reste imparfait
« Metabase » transcrit « Métabaïs » par Whisper (prononciation à l'anglaise de la voix, comme dans les autres vidéos) ; libellés « Tous les utilisateurs » / « Administrateurs » corrigés à l'affichage dans la grille « Données » ; session de Camille ouverte par remplacement des cookies dans la même fenêtre (badge de montage), sans l'écran de connexion ; noms des tables de Sample Database en anglais ; zoom 3 coupant le début des libellés de la barre latérale ; « Chargement… » bref (1-3 images) après le clic sur « Personnes ».

## 74. Création originale « Créer une alerte sur une question » (`create-an-alert`, 69,5 s), sans vidéo d'origine

Livrée : `videos_fr/Créer une alerte sur une question - FR (doublage Clémence).mp4`, 69,5 s, 1920×1080, 30 i/s, -16,4 LUFS. Voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (`sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.3** (fr, édition libre, thème clair sur le fond bleu de la série). Session parallèle à deux autres créations (§72 `kpi-cards`, §73 `groups-and-permissions`, livrées sur `main` pendant ce travail).

**Contenu.** Scénario écrit d'après `doc_fr/questions/alerts.html`, `configuring-metabase/email.html` et `monitor/alerts-management.html` :
- carte de titre animée : schéma « Question avec objectif » (courbe qui franchit la ligne en pointillés) → « Alerte » (cloche) → « E-mail » ;
- question enregistrée « Commandes par semaine » (Orders, 12 semaines précédentes, courbe, ligne « Objectif » à 100 ; la dernière semaine, 103, la dépasse : infobulle du point) ;
- « … » → « Créer une alerte » → fenêtre « Nouvelle alerte » : les trois déclencheurs survolés (« Quand cette question a des résultats », « … dépassent l’objectif », « … passent sous l’objectif »), choix « dépassent » ; « Vérifier » « tous les jours » à 8:00 ; destinataires : l'utilisatrice et une collègue (Léa Martin) ; « Envoyer maintenant » (test) ; « Terminé » (« Votre Alerte est configurée. ») ;
- l'e-mail **réellement envoyé par Metabase** (sujet « Alerte : Commandes par semaine a atteint son objectif », graphique, « objectif atteint », CSV joint) dans la messagerie de démonstration neutre de 039 ;
- gestion : « … » → « Modifier les alertes » (crayon, corbeille), puis compte > onglet « Notifications » (« Se désabonner ») ;
- carte de fin : « Abonnement : un tableau de bord, à date fixe » / « Alerte : selon le résultat d'une question », « Voir aussi : Abonnements aux tableaux de bord » (renvoi à 039, voix comprise).

Consignes respectées : ni chaîne, ni pouce, ni description, ni version ; rien de Pro filmé (la gestion des alertes de Monitor n'est pas montrée) ; pas de recoupement avec les autres vidéos (aucune ne traitait des alertes).

**Méthode (complément des §64-66, réutilisation de 039).**
- **Sondes Playwright avant tout scénario** (`travail/<slug>/sondes/s1.js`, un script qui rejoue une liste d'étapes et enregistre capture + arbre d'accessibilité) : menu « … » (« Créer une alerte » puis « Modifier les alertes »), fenêtre et ses trois listes, envoi, page Notifications ; 6 sondes, 4 min. Le premier passage `--debug` est allé jusqu'à `TERMINÉ`.
- **Messagerie de 039 réutilisée** sans toucher à son projet : `smtp_capture.py` copié, `messagerie/` adapté (sujet « Alerte : … », pièce jointe CSV au lieu du PDF, nom de fichier sans horodatage, logo local, lignes du gabarit non traduites par Metabase → français). L'e-mail affiché est celui du dernier passage `--debug`, envoyé avec le même nom d'utilisatrice que les prises (« Envoyé par Camille Durand »).
- **Après la voix, recalage sur l'horodatage par mot** (Whisper `medium`) : « trois points » 13,2 → clic 12,95 ; « résultats » 19,1 → survol 19,2 ; « au-dessus » 21,3 → survol 21,3 ; « Ici, au-dessus » 24,3 → clic 24,3 ; « 8 heures » 29,1 → clic 29,3 ; « Léa Martin » 34,7 → clic 34,7 ; « Envoyez maintenant » 36,1 → clic 36,4 ; « Terminé » 38,8 → clic 39,0 ; cartes calées sur « chiffre », « alerte », « e-mail », « tableau de bord », « abonnements », « L'alerte ». Une prise de plus, 0 crédit.
- **Outil d'écriture d'une coupe** : `recaler(t)` à la fin de chaque mise en place de coupe. Sans lui, les gestes qui suivent une navigation longue sont écrasés (voir PIÈGES v68) ; à reprendre dans les prochains `scenes.js` (rien de générique à changer dans `moteur.js`, `recaler` existe déjà).

### Temps par phase (horloge murale, 23/11/2026, départ ≈ 18:29 UTC)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Lecture des consignes (CLAUDE, PROCÉDURE, MODÈLES, ENVIRONNEMENT, PIÈGES, RETEX §64-67, projets 039 et `share-a-public-link`), réservation poussée ; en parallèle `installer.sh`, Metabase 0.65.6.3 neuf, configuration FR, glossaire | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 3 min | 0:03 |
| Doc FR des alertes, SMTP de capture, 6 sondes (fenêtre, listes, envoi, e-mails, « Modifier les alertes », Notifications), `preparer_donnees.py`, messagerie adaptée, `scenes.js` | principal | 7 min | 0:10 |
| 1ᵉʳ `--debug` (TERMINÉ, croix introuvable), champ des destinataires vidé, `storyboard.json`, 2 TERMINÉ `--explore`, `contexte_ecran.py` | principal | 4 min | 0:14 |
| Rédaction voyante : 11 répliques, 15 sous-titres, textes des cartes, 0 bloquant | **Rédacteur voyant** (Opus 5.5, `high`) | 2 min 08 (128 s) | 0:16 |
| En parallèle : prise 1, `cartes.py` (titre + schéma, fin + comparaison) | principal | ≈ 2 min | — |
| Voix : test sur la réplique 1, 10 autres, assemblage (décalage max 0,06 s), transcription `medium`, -16,4 LUFS | **Voix** (Haiku 5.5, `low`) | 3 min 05 (185 s) | 0:19 |
| En parallèle : rendu d'essai muet (204 s), commit intermédiaire poussé | principal | — | — |
| Recalage des actions et des cartes sur les mots, `--debug`, prise 2, rendu v1 (174 s) | principal | 7 min | **0:26 (première version livrable)** |
| Contrôle qualité : 0 bloquant, 7 à corriger (point 103 non survolé, menu et croix en retard sur la voix, curseur sur « votre compte », zooms 1 et 4, « Sample Database / Orders »), 16 mineurs | **QA** (Opus 5.5, `high`) | 8 min 47 (527 s) | 0:35 |
| En parallèle : fiche du projet, commit intermédiaire poussé | principal | — | — |
| Corrections : survol du point, clics avancés, zooms, ligne d'en-tête, barre latérale fermée, comptes de prises précédentes supprimés, `site-url` neutre, phrase « objectif atteint » désignée, `fondu_fin` ; 3 `--debug`, prises 3 à 5 (dont `recaler` dans les coupes), rendus v2 à v4 | principal | 20 min | 0:55 |
| Livraison : README, PIÈGES v68, RETEX §74, fusion de `main`, commit, push | principal | ≈ 6 min | **≈ 1 h 01** |

Modèle et effort réellement utilisés :
- principal : Opus 5.5 (effort de la session, non réglé par l'agent) ;
- Rédacteur voyant : **Opus 5.5 `high`** ;
- Voix : **Haiku 5.5 `low`** ;
- QA : **Opus 5.5 `high`** ;
- pas de sous-agent Analyse (pas d'original : sondes et storyboard faits par le principal) ni de scénario par scène (vidéo d'une minute).

Tous lancés avec les paramètres `model` et `effort` de l'outil Agent, `subagent_type: general-purpose`.
Tokens des sous-agents : Rédacteur 127 k ; Voix 97 k ; QA 230 k.
ElevenLabs : 11 répliques en une prise, aucune régénération : **817 caractères** envoyés (l'API REST ne renvoie pas le compteur). Les écarts de transcription (« configurez » / « configurer », « envoi » / « envoie », « Terminé » / « terminez ») sont des homophones : rien régénéré.
Incident : le sous-agent Voix a créé puis supprimé deux tâches planifiées de suivi (jamais déclenchées) ; à proscrire dans sa consigne la prochaine fois.

### Ce qui a marché
- **Reprendre la messagerie de 039** : le vrai e-mail d'alerte (graphique et CSV produits par Metabase) en 10 min, sans marque tierce.
- **Une question qui franchit vraiment son objectif** (103 > 100 sur la base d'exemple décalée au jour de la prise) : l'histoire, l'infobulle du point et le sujet « a atteint son objectif » de l'e-mail concordent.
- **Sondes, puis storyboard** : scénario juste du premier passage ; tout le temps de mise au point est allé à la synchronisation, pas aux sélecteurs.
- **La QA mesurée image par image** a trouvé ce qu'une planche ne montre pas : point non survolé, infobulle jamais visible après une coupe.

### Problèmes nouveaux (voir PIÈGES « Ajouts v68 »)
1. « alerté\u000f? » dans la fenêtre ; icône ⚠ si `report-timezone` est réglé.
2. Texte de recherche resté dans le champ des destinataires.
3. Ligne « Sample Database / Orders » effacée par fondu d'opacité (attente `hidden` inopérante).
4. Gestes écrasés après une coupe faute de `recaler(t)`.
5. Gabarit de l'e-mail d'alerte en anglais ; pied « localhost » corrigé par un `site-url` neutre.

### Reste imparfait
Mois de l'axe du graphique de l'e-mail en anglais (image du serveur), étiquette « Objectif » qui chevauche le dernier point dans ce graphique ; « 8:00 AM GMT » dans l'aide de la fenêtre ; adresse horodatée du compte de prise (`camille.durand…@example.com`) dans « Modifier les alertes » et la page du compte ; bref « Chargement… » dans le menu « … » à l'ouverture ; rayures légères dans le fond de la carte de fin (fond repris de 077) avant l'apparition de la vignette ; le déclencheur choisi s'affiche ≈ 0,5 s après « Ici, au-dessus ».
## 75. « New in v65: AI Research mode » (066, 187,13 s) avec `/traduire-video`, Recherche réellement rejouée

Livrée : `videos_fr/Le mode Recherche de l'IA - FR (doublage Clémence).mp4`, 187,13 s (= original), 1920×1080, 30 i/s, -16,0 LUFS. Voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy), **sans sous-titres** (`sous_titres_fr.json` prêt, non rendu). Metabase **0.65.6.3** (fr, édition libre), **plein cadre** (l'original est une capture Chrome plein écran : page 1600×900, barre du navigateur non reproduite). Sessions sœurs : 079 (§70) et 081 (§71), déjà livrées.

**Mode Recherche filmé pour de vrai** (plan rédigé par l'IA, graphiques classés par l'IA, résumé) : fournisseur Anthropic, `claude-haiku-5-5` pour les essais comme pour les prises. Aucune offre payante requise ; la Recherche exige seulement un fournisseur d'IA et au moins une métrique (`doc_fr/ai/research.html`).

### Clé d'API
Arrivée dans la consigne d'une notification automatique, avec l'instruction de la passer par une variable de shell : passée **une seule fois** à `PUT /api/setting/llm-anthropic-api-key` (variable de shell, réponse non affichée), aucun refus cette fois. Jamais écrite dans un fichier (ni dans le dépôt, ni ailleurs) : elle reste dans la base de Metabase. `git grep -n "sk-an[t]"` vide avant chaque commit ; la page d'administration de l'IA n'est jamais filmée. `demarrer_metabase.sh` (truststore de l'hôte, v65) : Metabase a joint `api.anthropic.com` du premier coup.

### Transposition (données recréées pour la démo)
L'original : « Why did lost sales spike last week? » sur un jeu « citrouilles » (métriques *Lost sales…*, chronologie *Hub events*, tableau de bord *Pumpkin season ops*). Recherche dans Sample Database d'un vrai « pic » expliqué par un événement : **le chiffre d'affaires bondit de 56 % en janvier 2027** parce que le panier moyen passe de 56 $ à 81 $ dans toutes les catégories (+42 %), alors que les commandes ne progressent que de 9 %. `preparer_donnees.py` crée :
- 3 métriques sans filtre (« Chiffre d'affaires », « Nombre de commandes », « Panier moyen »), 4 dimensions chacune (Date de commande, Produit → Catégorie, Client → Source, Client → État) par l'API des dimensions de métrique ; les métriques d'exemple (filtrées sur le trimestre en cours) et « Remises accordées » à la corbeille ;
- la chronologie « Événements commerciaux » (Black Friday, Campagne de fin d'année, **Nouvelle grille tarifaire** au 1er janvier 2027, Soldes d'hiver) : l'IA la cite d'elle-même dans le plan (« hausse des prix catalogue d'environ 45 % ») ;
- le tableau de bord « Suivi des ventes » (indicateurs de janvier 2027, courbe hebdomadaire qui bondit, anneau) pour l'introduction ;
- tables et colonnes utiles en français (Commandes, Produits, Clients ; Date de commande, Catégorie…), montants en dollars.
Consigne figée : « Pourquoi le chiffre d'affaires a-t-il bondi en janvier 2027 ? Plus de commandes ou un panier moyen plus élevé ? » (sans la seconde phrase, Haiku ne retenait que le chiffre d'affaires).

### Choix d'adaptation (version actuelle)
- Parcours identique à l'original : « Nouveau » → « Exploration IA » → lien « Recherche » → consigne → « Créer le plan » → plan (chip de chronologie, cartes de métriques, dimensions) → « Démarrer la recherche » (visible ; l'original coupe) → arbre de graphiques → étoile, « Ajouter au résumé » ×3 → « Résumé » → texte → « Sauvegarder ».
- Pas de panneau « Findings » (Tokyo, Japan…) dans la 0.65.6.3 : à la place, on **superpose la chronologie** (« Sélectionner une timeline ») sur « Chiffre d'affaires par Date de commande » : « Nouvelle grille tarifaire » tombe sur le saut ; puis « Nombre de commandes » (pas de saut) et « Panier moyen » (marche nette, infobulle « $81,01 +42,23 % »).
- « Past research projects » : vide pour un compte neuf (encadré d'aide à la place). Document « Summary » (nom anglais créé par le serveur) renommé « Résumé » par l'API au démarrage de la Recherche.
- **Motion design** de l'original refait en français par un sous-agent (`cartes.py`, 139 PNG, 148 entrées) : anneau sur le saut, « Que s'est-il passé ? », branches, cartes à mini-graphiques, maquette « Chat IA » (mur de texte, « Pas vraiment présentable en réunion »), « Mode Recherche » et ses 4 cartes qui s'alignent, flashs bleus, **pastille d'étape** (« Poser une question », « Vérifier le plan », « Explorer les résultats », « Partager un résumé ») masquée pendant les zooms, carte de fin « Merci d'avoir regardé ! » / « À bientôt ! » (vignette = capture de la prise). Pas de présentateur ni de bulle face cam.
- Voix : ni abonnement, ni pouce, ni lien, ni version (« available in Metabase version 65 » → « À vous de lancer votre propre recherche ! ») ; « bibliothèque » retiré (fonction Pro).
- Zooms : 4 des 5 de l'original (le zoom sur la barre « Tokyo » est retiré : le premier graphique de la Recherche varie d'une prise à l'autre).

### Temps par phase (horloge murale, 23/11/2026, départ 17:33 UTC)

| Phase | Qui (modèle, effort) | Durée | Cumul |
|---|---|---|---|
| Consignes, réservation poussée (17:35), vidéo LFS (complète : 11 225 images), `installer.sh` | principal (Opus 5.5, effort de la session, non réglé par l'agent) | 4 min | 0:04 |
| Analyse : 82 actions à 4 i/s, 5 zooms (ORB), motion design décrit, objets de données | **Analyse** (Sonnet 5.5, `medium`) | 12 min 48 (→ 17:50) | — |
| En parallèle : Metabase 0.65.6.3 FR, glossaire, clé posée, Recherche explorée (API `exploration`, dimensions de métrique), choix de l'histoire (janvier 2027), `preparer_donnees.py`, 4 essais d'interface avec l'IA | principal | 18 min | 0:22 |
| Cartes animées (motion design, pastilles, carte de fin) : 139 PNG, planches de contrôle | **Cartes** (Opus 5.5, `high`) | 14 min 42 (→ 18:09) | — |
| En parallèle : scénario, 3 passages `--debug` (1 sans IA), TERMINÉ ×2, `contexte_ecran.py` | principal | 12 min (→ 18:06) | 0:33 |
| Traduction voyante : 31 répliques, 52 sous-titres, 0 bloquant | **Traducteur voyant** (Opus 5.5, `high`) | 4 min 35 | — |
| En parallèle : prise 1, « bibliothèque » retirée du texte | principal | 5 min | 0:38 |
| Voix : test réplique 1, 30 autres, assemblage, transcription | **Voix** (Haiku 5.5, `low`) | 2 min 54 | 0:41 |
| Rendu muet de la prise 1 (6 min 22), relecture, corrections (4ᵉ métrique retirée, graphiques non tracés, zoom 3, texte du résumé) | principal | 14 min | 0:55 |
| Prises 2-5 (3 échecs : plan non rendu par le navigateur filmé), rendu v1 (6 min 36) | principal | 33 min (→ 18:53) | **1:20 (première version livrable)** |
| QA : comparaison, 18 actions à 10 i/s, zooms, voix `medium`, volume ; 0 bloquant, 6 à corriger, 4 mineurs | **QA** (Opus 5.5, `high`) | 6 min 12 | 1:27 |
| Corrections QA (infobulles vérifiées, ancre du plan, toasts, zoom 3 retiré, vignette de fin), prises 6, 10 (dimension manquante), 11-14 (4 échecs), diagnostic (observateur de mutations trop lourd), prise 15, rendus (×3), ancre 137 recalée | principal | 63 min (→ 20:00) | 2:27 |
| README, RETEX, PIÈGES v69, commit, push | principal | ~8 min | **≈ 2 h 35** |

Modèle et effort réellement utilisés : principal Opus 5.5 (effort de la session, non réglé par l'agent) ; Analyse **Sonnet 5.5 `medium`** ; Cartes **Opus 5.5 `high`** (rôle ajouté pour cette vidéo : motion design abondant) ; Traducteur voyant **Opus 5.5 `high`** ; Voix **Haiku 5.5 `low`** ; QA **Opus 5.5 `high`**. Tous par l'outil Agent (`subagent_type: general-purpose`, `model`, `effort`).
Tokens des sous-agents : Analyse 338 k ; Cartes 287 k ; Traducteur 181 k ; Voix 96 k ; QA 210 k.
ElevenLabs : 31 générations, 2 244 caractères, aucune régénération (« bond » transcrit « bon », « J'en coche » « J'encoche » : homophones, justes à l'écoute selon la QA).
IA (Anthropic, Haiku 5.5) : 19 plans (4 essais, 3 passages `--debug`, 1 essai filmé arrêté au plan, 11 prises dont 7 en échec) et les classements des recherches, 114 requêtes au total.

### Ce qui a marché
- **Trouver dans Sample Database une histoire aussi nette que l'original** avant d'écrire le scénario (requêtes SQL mois par mois) : le bond de janvier 2027 s'explique entièrement par le prix ; l'IA l'a trouvé seule grâce à la chronologie, et les graphiques parlent d'eux-mêmes.
- Motion design confié à un sous-agent pendant que le principal écrivait le scénario : 0-34 s refaits fidèlement sans bloquer le reste.
- `RECHERCHE=<id>` pour mettre au point la fin du scénario sans rappeler l'IA ; boucle de prises avec condition de réussite (TERMINÉ, 3 métriques, une dimension cochée).

### Ce qui a coûté
- Le panneau du plan resté vide dans le navigateur filmé (7 prises perdues) : l'agent finissait côté serveur ; cause probable, un `MutationObserver` qui balayait toutes les `div` à chaque mutation pendant le flux (lourd sous la charge de l'enregistrement). Après réécriture (nœuds ajoutés seulement), prise réussie du premier coup (PIÈGES v69).
- Prise en retard sur le tempo : l'image tenue entre deux ancres est celle qui suit l'action ; une infobulle en fondu y reste figée à moitié transparente, ou disparue. Laisser 0,9 s après le survol avant l'ancre suivante ; une ancre recalée à la main (137 → l'instant où l'infobulle est affichée).

### Reste imparfait
Libellés et formats de Metabase : « janvier 1, 2027 », « novembre 23, 2026 », « +55.96% », « $60 000,00 » ; « Chat IA » et réponses de l'IA différents de l'original ; le titre de la Recherche est choisi par l'IA (« Hausse du chiffre d'affaires en janvier 2027 ») ; « Démarrer la recherche » visible ; l'infobulle du panier moyen s'efface lentement après le zoom 4 (141-147 s) ; la courbe du chiffre d'affaires chute sur le dernier mois (avril 2029 incomplet) ; pas de « Past research projects » (compte neuf).

## 76. Version « formation en entreprise » de toutes les vidéos FR (`videos_fr_entreprise/`), retouche sans refaire les prises

**Demande** : donner les vidéos à des personnes en entreprise qui veulent seulement apprendre : retirer versions, nouveautés,
appels YouTube, voix de l'éditeur et offre Cloud, **garder** les fonctions Pro / Enterprise, sans toucher à `videos_fr/`.
Revue préalable : document « Revue des vidéos FR : versions, offres payantes et points à revoir » (33 vidéos relevées).

**Outil générique ajouté** : `outils/montage/retoucher.py` (spec JSON : `couper`, `remplacer`, `couper_jusqu_a_la_fin`,
`masques`, `incrustations`). Il retouche la vidéo **déjà rendue** : pas besoin de `raw.mkv` ni de Metabase.
- Localisation : Whisper `small` (fr, mots horodatés) sur une fenêtre autour de l'instant `t` du script (le doublage est calé
  sur les instants du script, donc ±2 s suffisent ; transcrire les vidéos entières prenait ~3 min de calcul par vidéo).
- **Comparer au niveau des lettres, pas des mots** : Whisper entend « d avantage » (2 mots) pour « Davantage » et
  « préférés » pour « préférées » ; une comparaison mot à mot laissait le dernier mot audible après la nouvelle prise.
- **Ne couper l'image que si les images de part et d'autre se ressemblent** (écart moyen < 1,5 niveau de gris) ; sinon on
  retire seulement la voix (court silence). Une coupe forcée sur la 001 faisait disparaître d'un coup un tableau de bord en
  plein fondu de fin : revenu à « son retiré ».
- Nouvelle prise : même voix (Clémence, `eleven_v4`, API REST), calée sur le 1er mot du passage, au niveau de la **parole**
  qu'elle remplace (moyenne des fenêtres de 20 ms les plus fortes ; les prises brutes sont ~6 dB plus faibles que le mixage).
  Phrase plus courte de > 0,8 s et image fixe : l'excédent est retiré ; une prise plus longue que la place disponible est
  refusée (033 : on a retiré « Nouvelle option : » au lieu de le remplacer).
- **Cartes de titre** : ne pas peindre un aplat de la couleur `fond` du config : le fond réel (après encodage) est un peu
  différent et porte l'**ombre douce du panneau** de capture. Patch = couleur du bord gauche de chaque ligne + profil
  d'ombre relevé sur une ligne vide juste au-dessus (y = 448) ; texte rogné au rectangle. Vérifier la largeur du nouveau
  surtitre (« Expressions personnalisées » passait sous le panneau : remplacé par « Éditeur de requêtes »).
- **Écrans de fin « Abonnez-vous »** (011, 017, 022) : `delogo` laisse une traînée (son bord touche le cercle) et un
  rectangle visible ; mieux : patch interpolé ligne par ligne entre les bords gauche et droit (fond en dégradé vertical),
  avec le fondu d'entrée de l'écran de fin (017 : 0,74 s).
- 022 : la carte de section « 6 Connecter Google Sheets » apparaît **avant** la phrase « Avant de finir, un petit bonus » :
  option `couper_des` pour avancer la coupe ; la conclusion est dite sur l'écran figé des autorisations, puis fondu.

**Bilan** : 26 vidéos retouchées (48 retouches, 26 nouvelles répliques, ≈ 1 200 caractères ElevenLabs), 41 copiées à
l'identique (même contenu → git ne stocke pas de doublon), 6 renommées. QA : transcription de chaque passage dans la sortie
(0 mot visé entendu, 26/26 nouvelles répliques reconnues), −16 LUFS conservés, images vérifiées aux coupes, cartes et fins.
Durée : ~3 h (dont ~1 h 30 d'encodage, `libx264 -preset medium -crf 17` comme `composer.py`).
Modèles : chef d'orchestre Opus 5.5 (effort élevé) ; aucun sous-agent (tâches courtes et liées entre elles).

**Complément (écrans de fin)** : 9 vidéos (028, 032, 037, 045, 048, 049, 054, 055, 057) finissaient sur le gabarit YouTube
(rond et cadres vides du bouton « S'abonner » et des vidéos suggérées, remplis seulement par YouTube). Remplacé par une
incrustation plein cadre de la carte de fin propre de la 008 (logo + « Merci d'avoir regardé ! »), fondu d'entrée 0,3 s,
posée à l'instant de transition détecté automatiquement (dernier moment où l'image cesse de converger vers l'image finale).
Vidéos retouchées au total : 31 sur 67 (028, 032, 054 et 055 l'étaient déjà).

## 77. Trois playlists YouTube pour `videos_fr_entreprise/` (Débutant, Intermédiaire, Avancé)

Les 67 vidéos sont rangées dans `1-debutant/` (25 vidéos, 68 min 38 s), `2-intermediaire/` (26 vidéos, 78 min 37 s) et
`3-avance/` (16 vidéos, 52 min 23 s), nommées `NN - Titre.mp4`, avec `git mv` (67 renommages R100, aucun réencodage,
`videos_fr/` intact). Titres, descriptions prêtes à coller et raisons du placement : `PLAYLISTS.md` et `playlists.json`.

- **Source du contenu** : le texte dit (`script_fr.json`), corrigé par `RETOUCHES.md` (exemple : la fin Google Sheets de la
  vidéo CSV n'existe plus), plus une planche de 6 images par vidéo. Le résumé du xlsx ne couvre que 55 vidéos : les
  12 autres (créations originales, 033, 039, 066, 079, 081, 082) ont été lues directement.
- **Le niveau anglais n'est qu'un indice.** Les modèles, l'Offset, les Sankey, les boîtes à moustaches et les jointures sur
  expression passent d'Avancé à Intermédiaire : c'est le travail de l'analyste, dans l'éditeur graphique. Les tableaux
  croisés et les filtres courts de tableau de bord (booléen, regroupement temporel, cartes et titres) passent en Débutant,
  pour garder tous les filtres de tableau de bord ensemble.
- **Les renvois internes des vidéos guident l'ordre.** « À suivre : Créer un tableau de bord » (cartes d'indicateurs), « voyez
  notre vidéo Paramètres et filtres SQL » (éditeur SQL), « Pour d'autres besoins : les abonnements » (lien public) : ce sont
  des prérequis gratuits. Les titres reprennent les mêmes mots-clés (« Paramètres SQL… »).
- **Relecture à l'aveugle utile** : le sous-agent, qui ne voyait que les données, a repéré deux erreurs d'ordre que j'avais
  laissées passer. D'abord Metabot, dont la moitié SQL (« remplace Basic par une variable SQL ») suppose les variables :
  la vidéo passe d'Intermédiaire à Avancé, juste avant la génération de SQL par l'IA. Ensuite l'ordre colonnes
  personnalisées puis expressions, qu'il fallait inverser. Il a aussi proposé 14 titres plus nets ; j'en ai repris 13 et
  adapté le 14ᵉ (« sans axe » était inexact).
- **Notions jamais montrées** (créer un événement, créer un extrait SQL, régler une ligne d'objectif, autorisations
  d'import CSV) : signalées par une note dans la description plutôt que par un déplacement. Ce sont des sujets pour de
  futures créations originales.
- **Contrôles par script** : 67 fichiers et 67 entrées JSON identiques, aucun à la racine, titres de 70 caractères au plus et
  sans doublon, aucune version (titres, fichiers, descriptions), chaque prérequis cité existe et se trouve avant, chaque
  renvoi « « Titre » (Playlist, n° NN) » pointe vers la bonne vidéo, tous les liens Markdown du dossier résolus.
- `RETOUCHES.md` renvoie vers les fichiers actuels, `README.md` décrit les playlists, `retouches.json` gagne
  `fichier_actuel`.

Durée : ≈ 30 min de bout en bout, dont ≈ 6 min pour la relecture. Modèles : chef d'orchestre Opus 5.5 ; sous-agent de
relecture critique Opus 5.5, effort `high`, qui ne voyait que le texte dit, les niveaux d'origine et la proposition.

## 78. Mise à jour de la playlist Débutant d'après le visionnage de l'utilisateur (20 sessions Claude en parallèle)

**Demande** : retours vidéo par vidéo sur `videos_fr_entreprise/1-debutant/` (doublons, souris trop rapide, mentions Pro
hors sujet, « Est » prononcé comme le point cardinal, longs blancs de fin, deux shorts verticaux, scripts confus, faux
logo) et carte « Merci d'avoir regardé ! » à la fin de chaque vidéo. Consigne commune et répartition :
`videos_fr_entreprise/maj_debutant/CONSIGNE.md` ; un rapport par session dans le même dossier.

**Organisation** : sessions cloud (`create_session`, Opus 5.5, effort `high`), une vidéo confiée à **une seule** session
à la fois (pas de conflit sur les binaires), une branche `claude/debutant-<tâche>` chacune, fusionnée par le chef
d'orchestre au fil des livraisons. Vague 1 (8) : ouverture, 03, 11, 21, 14, 16, 19, retouches légères. Vague 2 (5) :
nouvelle prise de 04, trois audits de lisibilité mesurés, QA de 11/19/21. Vague 3 (2) : QA de 03/14/16 et de l'ouverture.
Une prise Metabase sature 4 cœurs : chaque session a son conteneur, aucune n'a gêné les autres.

**Résultat** : 25 → 21 vidéos. 01 + 02 fusionnées en « Metabase en 3 minutes » (nouvelle prise, 3 min 02) ; 10, 18, 22
supprimées ; 04 refaite en version communautaire et déplacée avant les raccourcis ; 11 et 21 refaites en 1920×1080 ;
03, 14 refaites plus lentes ; 16 et 19 réécrites ; audits de lisibilité sur toutes les autres (ralentis propres sur la
vidéo rendue, sans nouvelle prise) ; carte de fin ajoutée partout (`outils/montage/carte_fin/`).

**À retenir**
- **Faux logo** : le motif de points de `composer.py` et des `cartes.py` (« ooxoo / oxooo » en damier) était inventé. Le
  vrai, relevé sur le SVG officiel de metabase.com et sur une fin de vidéo anglaise : `..o.. / xooox / xxoxx / xoxox /
  xooox / ..o..` sans damier (`LOGO_METABASE`). Logo complet : `outils/montage/carte_fin/logo_metabase.svg`.
- **Prévenir toutes les sessions d'un correctif commun avant leur rendu final** : trois sessions avaient déjà rendu et ont
  dû refaire leur carte de titre ; vérifier le logo à l'image à chaque livraison (2ᵉ ligne : plein-pâle-pâle-pâle-plein).
- **La vitesse du curseur se mesure sur la vidéo rendue**, pas dans `scenes.js` : un zoom ou un panoramique simultané
  masque une partie du trajet (11 : 1 400 px en 0,35 s alors que 0,7 s étaient prévues). Outils génériques ajoutés :
  `outils/analyse/curseur/` (relevé + trajets), `outils/analyse/vitesse_curseur.py` et `proposer_ralentis.py`,
  `outils/montage/ralentir.py` (ralenti + arrêts, voix reposée par fragments), `outils/montage/figer_ralentir.py`
  (gels, trajets recomposés au-delà de ≈ 1 500 px/s), `outils/montage/remplacer_logo.py`, `retoucher.py` (`figer`,
  `intervalles`, `avance`, `ajouter`, `prolonger_fin`). Ralenti par images répétées : ×2,5 au plus.
- **Réutiliser la voix livrée** (découpée aux silences, chaque fragment reposé sur son geste) : nouvelles prises plus lentes
  sans crédit ElevenLabs. Toute la mise à jour : ≈ 70 répliques nouvelles seulement.
- **Prononciation** : « Est » (opérateur) → graphie « è » ; « métriques » au pluriel est lu « metrics » : singulier.
  Contrôle au spectre (sifflante 4-8 kHz).
- `composer.py` fond la fenêtre à `duree − 2,9 s` par défaut : sans carte de fin, repousser `montage.fondu_fin`.
- Deux sessions ont créé un outil au même nom (`ralentir.py`) : conflit à la fusion, l'un renommé `figer_ralentir.py`.
  Donner un préfixe de tâche aux nouveaux outils, ou les déclarer dans la consigne.
- **QA globale (qa-globale.md)** : vérifier les fins *après* l'ajout de la carte. Trois défauts passés entre les mailles :
  « Merci d'avoir regardé » encore **dit** juste avant la carte qui l'écrit (3 vidéos) ; le fondu de fin de `composer.py`
  vers le petit logo à points, laissé avant la carte (1 à 5 s, 4 vidéos), parfois sous la dernière phrase ; un écran vide
  sous la conclusion. Remède sans crédit : couper avant le « Merci », ou tenir la dernière image de contenu
  (`tpad=stop_mode=clone`) jusqu'à la carte, phrase isolée avancée.
- **Un correctif de code ne corrige pas les PNG déjà générés** : `kpi-cards/cartes.py` avait le vrai logo, mais
  `cartes/sch_cadre.png` (petit logo de la maquette) gardait le faux. Détecteur de grilles de points sur toute la vidéo :
  `videos_fr_entreprise/maj_debutant/qa-globale/logos.py` (relève le motif, compare au vrai). Incrustation pondérée par
  l'opacité mesurée image par image pendant les fondus (`kpi_logo_fix.py`).
- **Ralentir l'image met la voix en avance** : après les ralentis des audits, « …et regroupons par plat » tombait 5-7 s
  avant le clic (blancs de 8-10 s). Déplacer la demi-phrase (silence numérique de part et d'autre) sur le geste, image
  copiée, son seul réencodé (`deplacer_voix.py`).
- `ajouter_carte_fin.py` acceptait mal un `.mkv` (pas de durée par piste) : repli sur la durée du conteneur.

## 79. Refonte de décembre 2026 de la playlist Intermédiaire et intégration des trois playlists

**Demande** : retours de l'utilisateur vidéo par vidéo sur `2-intermediaire/` (`videos_fr_entreprise/REFONTE_2026-12.md` §2) :
théories incompréhensibles, vidéos trop brèves, fins blanches, « bot par commande ? », une vidéo à supprimer, trois
vidéos à passer en Débutant, une à passer en Avancé, miniature et carte de fin identiques partout. Intégration finale :
Débutant 25, Intermédiaire 20, Avancé 17 vidéos. Consigne commune : `REFONTE_2026-12.md` §1 ; plan d'assemblage :
`_refontes/PLAN_INTEGRATION.md`.

### Ce qui a été fait (un dossier `_refontes/<slug>/` par livraison, avec `video.mp4`, `fiche.json`, `RETEX.md`, `audit.md`)
- **Créations ou refontes longues sans original (R1-R6)** : `expressions-personnalisees` (fusion 02 + 03, 6 min 31 puis
  7 min 07 après audit), `interactive-dashboards-in-depth` (7 min 08, remplace 22 + 23), `events-and-timelines` (4 min 12),
  `customize-your-charts` (Débutant), `documents-metabase-debutant` (Débutant),
  `models-single-source-of-truth` (9 min 35, puis 10 min 33 après lisibilité).
- **Remontages L2** (vidéo rendue gardée, passage ajouté ou nouvelle prise) : `fonction-if-et-case` (32 s → 1 min 53,
  tout refilmé), `graphiques-trompeurs-et-axes` (+55 s en interface réelle), `mode-recherche-ia-partager` (+41 s),
  `importer-un-fichier-csv` (nouvelle prise du tableur, administration coupée).
- **Retouches F2** (`_refontes/RETOUCHES_F2.md`, six vidéos `*-retouche/`) : fins coupées, deux renommages, une réplique
  reprise (36 caractères de voix en tout). **F1** (`_refontes/HABILLAGE.md`) : miniature + carte de fin sur 46 vidéos.
- **Audits** : A1-A3b sur les livraisons, A4 (Intermédiaire 01, 12-19), A5 (Avancé 01-08), A6 (Avancé 09-16) sur les
  vidéos jamais auditées. Toutes les vidéos ont été corrigées sur le rendu : **aucune n'est « à reprendre »**.

### Didactique et scénario
- **Un retour du type « on ne sent pas le découpage » se règle par la structure, pas par le débit** : carte de plan, une
  partie par notion ouverte par une carte de section numérotée (fil d'étapes), fonction **réglée et testée à l'écran**
  (l'ancienne vidéo montrait des réglages déjà faits), récapitulatif « besoin → fonction ». Appliqué à R1, R2, R3, R4, R5, R6.
- **Partir d'un problème concret avant le concept** : le chiffre d'affaires bondit de 56 % (événements), « nos clients
  sont-ils satisfaits ? » (modèles). La théorie vient après, sous forme de schéma ; la vidéo « incompréhensible » faisait
  28 s de tableau de bord immobile sous des phrases abstraites.
- **Motion design image par image** (R6, `anim/anim.html` + `anim/rendre.js`) : chaque image est une fonction **pure** du
  temps, calée sur les mots de la voix comme les clics ; rendu en segments posés dans `montage.plans_originaux`, sans
  toucher `composer.py` (≈ 300 s d'animation rendus en ≈ 6-7 min). Avant/après : montrer la même règle recopiée trois fois,
  puis corrigée une seule fois et propagée.
- **Inventaire de l'interface avant tout texte** : sondes `--debug --explore` d'une minute par question préparée (R4 : 8
  sondes), ou scripts Playwright à étapes (R3 : 10 sondes en ≈ 15 min). Elles ont écarté ce qui n'existe pas (type
  « Catégorie » sur une colonne personnalisée sans effet, abonnement aux documents, « Demander à Metabot » sans IA).
- **Les consignes de l'utilisateur sont à vérifier une à une dans la version livrée** (tableau « demande → réponse ») :
  R1 « aucun calcul de date » (le mot « date » n'est plus prononcé), R5 « à quoi ça sert ? imprimer, partager, abonner ».

### Prise Metabase et interface en français
- **Voix d'abord, prise ensuite** : générer les répliques, horodater chaque mot, puis écrire chaque geste sur le mot qui le
  décrit : `W(id, /mot/)` ou `T(id, …)` dans `scenes.js`, instants lus dans `temps.json`, `mots.json` ou `instants.json`
  (R1, R2, R3, R4, R5, R6). Résultat R2 : 53 gestes sur 54 entre +0,03 et +0,2 s après leur mot ; **changer une réplique
  ne demande plus de réécrire le scénario**. Id stables par phrase (insertions sans renuméroter).
- **Motifs de mots larges** (`/join/`, `/sauvegard/`, racine à 4-6 lettres) : le transcripteur écrit « tirer » pour
  « tiret », « Montons » pour « Montant » ; préciser l'occurrence (`W('loc1','Admin')` tombait sur « administrateur », geste
  2,6 s trop tôt). Ne pas passer de texte attendu (`initial_prompt`) pour horodater : il fait « oublier » le début du clip.
- **Contrôler les ancres non monotones après chaque `--debug`** (R2 : 6 collisions, dont une inversion de clics).
- **Traces à masquer à l'affichage** : « Metabot Demo » comme auteur (renommé au `--reset`), site-url factice, URL du lien
  public (champ flouté), `placeholder` d'URL, pied de page d'impression (`@page { margin: 3mm 14mm }`), vidéo YouTube
  intégrée des pages vides, caractères de contrôle des traductions 0.65.8 (boîtes « ETX », `TreeWalker` dans `nettoyer()`).
- **Bulle d'URL de Chrome** : `outils/enregistrement/sans_bulle_url.js` masque désormais tout lien survolé 3 s après un clic ;
  insuffisant, car Chrome ne retire sa bulle qu'au **mouvement suivant** : micro-déplacement de 2 px après le clic (à
  généraliser dans `moteur.js`, non fait).
- **Boîte du navigateur filmée** (impression) : lancer avec `LANGUAGE=fr LANG=fr_FR.UTF-8`, fermer par `xdotool key Escape`
  (`window.print()` fige la page, `xdotool` à prévoir dans `installer.sh`). **Tableur filmé** (LibreOffice sous Xvfb) :
  `locale-gen fr_FR.UTF-8`, plugin GTK3, `GDK_SCALE=2` réduit en 1080p, `HOME` hors du dépôt.

### Voix et prononciation
- **Un mot anglais se vérifie à chaque occurrence, sur le clip seul** (transcription en mode anglais en complément) :
  « case » était lu « caisse », « KC », « cases » selon la phrase ; graphie retenue « kéïce », phrases où il n'est jamais en
  fin de groupe après « avec » / « ou ». « But : » lu à l'anglaise (« bot par commande ? ») : phrase complète à la place.
- **Le trait d'union est lu** (« caount tiret if ») ; « Modèles » isolé entre guillemets est lu « Models » : `texte_oral`
  « la page des modèles ». Une seule réplique régénérée à chaque fois, jamais « pour voir ».
- **Une réplique ajoutée de quelques mots suffit à combler un blanc** (13 caractères : « On visualise. », 7,2 s sans voix
  sinon). Totaux : R1 5 561 caractères, R2 ≈ 5 700, R4 ≈ 6 100, R6 ≈ 7 750 ; les audits et F2 en ont utilisé presque aucun.
- `assembler_voix.py` garde 1,5 s libre à la fin et **accélère la dernière réplique** (×1,07 à ×1,12) si `--duree` est
  trop court : toujours passer une durée ≥ fin + 1,6 s, puis couper le rendu. Le compteur ElevenLabs est **partagé** entre
  sessions : il ne mesure jamais une session seule.

### Lisibilité des gestes (règle 7, d'après §78)
- **Un relevé à 10 i/s ne voit pas les sauts d'une image** : relevé complet à 30 i/s (4 morceaux en parallèle, ≈ 8 min pour
  7 min de vidéo) et liste des écarts > 220 px ; re-mesurer **toute** la vidéo après chaque passe (les ralentis décalent
  les instants, des trajets deviennent rapides).
- **Écrire des gestes lents dès `scenes.js`** (durée ≥ 0,6 s, pause ≈ 0,4 s avant un clic, ni `locator.click()` ni
  `hover()` qui téléportent le curseur, glisser lent) : corriger après coup a coûté à R6 4 rendus de 10 min et +2 min de vidéo.
- **Choix du remède** : un ralenti à images répétées ne corrige **pas** un saut d'une image (recomposer le trajet) ; un
  trajet recomposé fige l'écran de départ (`"fond": "t0"`), donc **à ne pas utiliser** quand l'écran réagit au geste (glisser
  de carte, survol de graphique et son infobulle, glisser de la poignée du notebook) : ralenti, ou fond d'arrivée.
- **Fantômes et points pâles** : `"sprite": "curseur"` (forme seule du curseur, départ gommé) quand un fond survolé ou un
  soulignement change près du point de départ ; `"masque": "curseur"` (contour noir limité à la taille d'un curseur) ;
  `"ref"` (image nette où le curseur a déjà quitté son départ, quand l'arrivée est floue). Pendant une transition de zoom, ne
  pas recomposer : à-coup pire que la saccade.
- **Chaque gel ajouté éloigne la voix de son geste** (R6 : 2 s sur la v6, 6 à 8 s sur la v13) : après plusieurs passes, revoir
  la synchronisation réplique par réplique (`deplacer_voix`, viser l'**instant exact du gel**).

### Logo
- **Trois sortes de faux logos dans les anciennes cartes** : damier inversé, losange de 13 points qui pulse (Avancé 14),
  grille 4 × 5 (Avancé 16). Sur fond bleu à points pâles (Avancé 04, 06), le détecteur `logos.py` ne voit rien : **regarder
  chaque carte de titre**, aussi dans la section de la carte (« Améliorations des visualisations » restait dans une carte
  alors que la voix avait été nettoyée).
- Un logo qui glisse ou grossit pendant son fondu ne se corrige pas à position fixe : corriger le plateau, reconstruire
  l'entrée en fondu enchaîné (`A6/fondus.py`). Opacité : retrancher le plancher mesuré hors carte.

### Habillage et fins
- **Fin de parole = enveloppe du son (≈ −38 dB sous la parole), pas l'horodatage du transcripteur** (un « ! » final déborde de
  0,1 à 0,7 s). `retoucher.py` gagne `fin_parole` + `marge_fin`. L'instant donné par l'utilisateur est un repère : vérifier
  image et son autour (06, 08, 21 tombaient sur la carte ou au milieu d'une phrase).
- **Masquer un titre sur une carte animée laisse des fantômes** : remplacer par l'image finale fixe, titre effacé, avec un
  fondu depuis le contenu. Une coupe sur image fixe et silence numérique est sans risque ; ailleurs, ne jamais toucher au rythme.
- **« Merci » dit avant ou sur la carte officielle**, appel à réagir, « Merci de votre écoute » : présents sur Avancé 02, 09,
  11, 14, 15 et Intermédiaire 01, 13. À chercher dans la transcription de **chaque** vidéo habillée.

### Outils génériques créés ou corrigés
- **`outils/montage/composer.py`** : en rendu parallèle, la recherche du début d'un segment par rang d'image
  (`CAP_PROP_POS_FRAMES`) tombait **jusqu'à 7 s trop tôt** sur une capture à horodatage variable (images perdues sous charge :
  212 images perdues à 140 s) ; corrigé par une recherche horodatée (`CAP_PROP_POS_MSEC` sur l'horodatage réel, puis relecture
  du rang), audit A3b (CSV). **Toujours tester un passage avec `composer.py --debut/--fin` et le comparer à la source.**
- **`outils/montage/figer_ralentir.py`** sortait toujours le son en **mono** (lecture `-ac 1`), donc ≈ 3 dB plus bas en LUFS
  pour une entrée stéréo ; corrigé à l'intégration : même nombre de canaux et même niveau que l'entrée (découpe de la voix sur
  le mélange mono, canaux recopiés tels quels, réplique ajoutée posée sur chaque canal). Ajouts de l'audit : `"fond": "t0"`,
  `"sprite"`, `"masque"`, `"ref"`, `deplacer_voix`, avertissement « le curseur n'a pas quitté a ».
- **`outils/montage/habiller.py`** sort désormais en **stéréo** (`-ac 2` : le mono est dupliqué à −3 dB par canal, même sonie
  intégrée) ; les **46 vidéos déjà habillées**, mono, ont été passées en stéréo à l'intégration (image copiée, son seul
  réencodé AAC 192k, sonie inchangée à ±0,1 LU). Garde-fou : une vidéo qui commence par une miniature est refusée.
- **`outils/montage/remplacer_logo.py`** : conversions YUV ↔ RGB avec `-sws_flags accurate_rnd+full_chroma_int+bitexact` ; sans
  elles, **chaque passage assombrissait toute la vidéo de ≈ 2 niveaux sur 255**. Contrôler toute vidéo passée par `rgb24`
  (comparer la carte de fin à `carte_fin.png`). Options `images` et `cible` ajoutées (A6) ; `outils/montage/remonter.py` (L2) :
  passages de vidéos rendues, gels, `masques`, `bulle_url`, nouvelles répliques.
- **`outils/montage/retoucher.py`** : `fin_parole`. **`outils/i18n/glossaire.py`** : un libellé suivi d'un badge « NN% » est
  reconnu. **`sans_bulle_url.js`** : voir plus haut.
- **Coupes ffmpeg** : deux branches `trim` sur la même entrée saturent la mémoire dès 3 min : `select` / `aselect` en flux, ou
  entrées séparées (`-ss` / `-t`) dans un `concat`. Dans une boucle `while read`, `ffmpeg -nostdin` obligatoire.

### Pièges d'organisation entre sessions
- **Un livrable par session, un dossier par livraison, aucune écriture sur les fichiers communs** (`playlists.json`,
  `PLAYLISTS.md`, `README.md`, `docs/RETEX.md`) : chaque session note ses durées (`fiche.json > duree_s`) et ses prérequis
  pour l'intégration. L'audit change les durées (+3,7 s à +48,4 s) : les reporter **après** tous les audits.
- **Message tardif de règle commune** : la règle 7 (lisibilité) est arrivée à R6 après la livraison v6 ; appliquée sur le rendu,
  elle a coûté 6 passes de `figer_ralentir.py` au lieu d'une. La donner dans la consigne initiale.
- **Habiller une seule fois, depuis la version non habillée** : les audits A4-A6 ont corrigé des vidéos déjà habillées
  (miniature +2,5 s à décaler dans toutes les mesures) ; ne jamais ré-habiller sans repartir de l'original.
- **Instance et compteur partagés** : une instance Metabase dédiée par session (port distinct) ; une attente sur « terminé »
  dans un journal de rendu doit attendre la **fin du processus** (« segments terminés » précède l'assemblage).
- **QA indépendante sur la version finale, sans les constats de l'auteur** (R1 : la QA initiale n'avait porté que sur la v1) ; compter ≈ 10-19 min par passage. Les faux bloquants viennent souvent du contrôle : comparer le glossaire au
  storyboard **aux temps de la voix** (`storyboard_voix.json`), sinon chaque réplique tombe sur l'anglais d'une autre phrase.
- **Après plusieurs sessions, relire titres, pastilles, prérequis et renvois « À suivre »** : la renumérotation les rend faux.

### Intégration (assemblage des trois playlists)
- **Un seul script rejouable par étapes** (`videos_fr_entreprise/integration/integrer.py plan | habiller | stereo |
  appliquer`, ordre dans `ordre.py`) : les sorties vont d'abord dans `travail/integration/`, puis une seule étape
  `appliquer` fait `git rm` / `git mv` (en deux temps, noms `_tmp_NN` pour éviter les collisions de rangs) et copie le
  contenu. L'ancienne version d'une vidéo remplacée est `git mv` vers le nouveau nom : l'historique suit le fichier.
- **Table des renommages** (`integration/renommages.json`, ancien → nouveau, et vidéo supprimée → celle qui reprend son
  contenu) : `generer_docs.py` corrige avec elle tous les liens `.mp4` des documents (51 liens), texte du lien compris.
- **Prérequis et renvois recalculés par slug, pas par titre** : chaque ancien titre (playlists.json, fiches) pointe vers
  un slug, les slugs disparus vers la vidéo qui les reprend (`REDIRIGE`) ; un prérequis n'est gardé que s'il vient avant.
  Essai à blanc de `playlists.json` avant d'appliquer : les 62 « À voir avant » / « Vidéo suivante » relus d'un coup.
- **Le corpus était en mono** (62 vidéos sur 63) alors que la règle demande la stéréo : rien ne le contrôlait. Contrôle
  ajouté (`controles.py` : format, canaux, sonie, miniature, carte de fin, fin après la parole, liens, prérequis).
- Durées : habillage des 16 livraisons (≈ 71 min de vidéo) ≈ 47 min, deux encodages en parallèle sur 4 cœurs, en même
  temps que la transcription Whisper `small` de 41 vidéos ; passage en stéréo de 46 vidéos (image copiée) ≈ 30 min, surtout
  la mesure de sonie avant / après.


## 80. QA globales des trois playlists après la refonte de décembre 2026

Trois QA globales (une par playlist, méthode `maj_debutant/qa-globale.md`) sur les 62 vidéos assemblées :
[Débutant](../videos_fr_entreprise/qa-globale-2026-12/debutant.md), [Intermédiaire](../videos_fr_entreprise/qa-globale-2026-12/intermediaire.md),
[Avancé](../videos_fr_entreprise/qa-globale-2026-12/avance.md). Aucune génération ElevenLabs.

- **Mesurer parole → fondu après toute retouche d'une vidéo habillée**, pas seulement « fin ≤ 2 s » : quatre vidéos Avancé
  (07, 09, 10, 17) et deux autres (Débutant 13, Intermédiaire 15) avaient la dernière phrase sur le fondu ou la carte de fin.
  `integration/controles.py` le vérifie désormais (parole finie ≥ 0,25 s avant la carte pleine) ; correction sans toucher au
  son : `integration/outils/tenir_fin.sh` (image tenue jusqu'à parole + 0,5 s, fondu 0,3 s, carte, son copié).
- **Trajets recomposés** (`figer_ralentir.py`) : sans `"sprite": "curseur"`, le curseur qui glisse emporte ce qui change près
  de lui entre t0 et t1 (étiquette, bouton, infobulle) ; `"masque": "curseur"` ne suffit pas toujours. Contrôler chaque
  trajet sur une ligne de vignettes pleine résolution : une planche à 1 image / 3 s ne le montre pas.
- **Tic à faire taire** : `volume=…:enable=` s'évalue par trame audio et laisse passer le tic ; utiliser
  `aeval='val(ch)*not(between(t\,a\,b))':c=same`. `aselect` coupe aussi par trames AAC : couper avec `-ss/-to` et `concat`.
- **Transcriptions par segment décalées de 0,5 à 2,5 s** (`integration/transcriptions/`) : refaire Whisper mot à mot sur
  l'extrait avant de placer une coupe ou un déplacement de voix.
- **Écran vide sous une voix continue** : la recherche de silences ne le trouve pas ; chercher aussi les images presque
  blanches sur les planches.
- **Refilmer un passage d'une vidéo déjà retouchée** : scènes utiles seulement, `composer.py --debut/--fin`, raccord sur une
  image identique (écart < 0,1), suite décalée d'un nombre entier d'images avec autant d'images de silence insérées dans
  une pause. Metabase 0.65 : « Plage automatique de l'axe des ordonnées » désactivée → 0-100 sur les deux axes ; taper une
  vraie borne pour montrer le réglage.
- **Miniatures** : un `titre_miniature` long est dessiné petit par `habiller.py` ; garder 2-4 mots. Cartes de titre reprises
  de « New in Metabase NN » (« Améliorations des … ») = mention de nouveauté à remplacer.
- `integration/maj_durees.py` reporte les durées réelles dans `playlists.json` ; puis `generer_docs.py` et `controles.py`.

## 81. Refonte de la playlist Avancé et fin commune (session chef d'orchestre, 2 décembre 2026)

**Demande** (retour de l'utilisateur sur `videos_fr_entreprise/`) : resserrer l'Avancé 01 et y ajouter modèles vs
transformations ; créer une vidéo SQL (ordre des clauses, CTE, découpage) ; Metabot en version Débutant (tournage
dédié) et Avancé (fusion 09 + 10 sans la partie admin ni mention d'édition) ; fusionner 14 + 15 en mode clair (14 coupée
à 2:15) ; supprimer 11, 12, 13, 16 ; mettre l'animation de fin de « Paramètres SQL » (7:10-7:13) à la fin de toutes les vidéos.

**Orchestration** : 4 sessions cloud parallèles (Opus 5.5, effort `high`), une branche chacune
(`claude/refonte-avance-01`, `claude/creation-avance-sql`, `claude/refonte-metabot`, `claude/refonte-transformations`),
livraison dans `videos_fr_entreprise/_livraisons/` + fiche, **interdiction de toucher aux fichiers partagés**
(RETEX, PIÈGES, PLAYLISTS, README, autres `.mp4`) : les 4 branches ont fusionné sans conflit. Le chef intègre ensuite
(renumérotation, `playlists.json`, `PLAYLISTS.md`, RETEX). Toutes livrées en 2 h 30 environ (16:51 → 19:20 UTC).
Consigne envoyée en cours de route à la session 01 (93 s de blancs coupés, trop pour « un poil trop de blanc ») :
version finale à 74 s retirées, rythme posé.

**Fin commune** : `outils/montage/fin/fin_logo_metabase.mp4` (3,2 s, extrait de « Paramètres SQL » 430,6 → 433,8 s :
fond uni `#ECF5FA` 1,2 s puis logo en points) et `outils/montage/ajouter_fin.py` (fin de parole par `silencedetect`
−40 dB, coupe +0,9 s, fondu 0,4 s ; `--coupe` ; `--image` pour arrêter l'image avant le son). Appliquée aux 58 vidéos
hors refontes (jusqu'à 11 s de silence retirées par vidéo), les refontes l'ont appliquée elles-mêmes. Contrôle par
planche de jonction (7 images autour de la coupe, une ligne par vidéo) : 6 vidéos recoupées à la main parce qu'une
ancienne carte de fin apparaissait pendant le fondu (Débutant 12, 18, 20 ; Intermédiaire 04, 21) ou sous la dernière
phrase (Intermédiaire 07 : carte « Abonnez-vous » oubliée à la retouche §76, retirée avec `--image`).

**Résultat** : Débutant 26 vidéos (70:55), Intermédiaire 26 (77:35), Avancé 11 (43:17), 63 vidéos au total.

## 82. Refonte de l'Avancé 01 « Comment Metabase interroge votre base » (modèles et transformations)

Notes de la session (copiées de `projets/how-metabase-works-with-your-database/RETEX_session.md`).

Session parallèle (4 sessions lancées par le chef d'orchestre). Branche `claude/refonte-avance-01`.
Livré : `videos_fr_entreprise/_livraisons/avance-01-comment-metabase-interroge.mp4` (6:45, avant 7:12) et sa fiche `.md`.
Metabase **0.65.8** (`mirror.gcr.io/metabase/metabase:latest`, fr, mode clair) ; voix Clémence `eleven_v4` par l'API REST.

### Demande
Moins de blancs (coupes subtiles), intonations étranges corrigées, nouvelle partie « modèles vs transformations » sur le
schéma de la vidéo, fin sans silence avec l'animation commune.

### Méthode : retoucher la vidéo rendue au lieu de refaire la prise du début
La prise d'origine (`raw.mkv`) et les clips n'étant pas versionnés, tout le début est retravaillé **sur la vidéo déjà rendue** ;
seule la nouvelle fin est une prise neuve. Fichiers dans `refonte/` :

| Fichier | Rôle |
| --- | --- |
| `script_refonte.json` | 7 répliques remplacées (instants dans la vidéo de départ, ancre début/fin, motif) et 12 nouvelles |
| `minuter.py` | place les répliques de la nouvelle partie à la suite (pauses 0,4-1 s, 6,3 s laissées à l'exécution réelle) et relève chaque mot (Whisper medium) → `minutage.json` |
| `scenes.js`, `config.json` | prise de la nouvelle partie : chaque geste du schéma ou de Metabase est calé sur un **mot** de la voix (`T('N4', 'requete')`) |
| `construire_montage.py` | zooms : schéma plein cadre ; Studio en fenêtre sur le fond de la série, un seul zoom ×1,7 avec panoramiques (SQL → exécution → cible → table) ; pas de fondu de fin (fin commune ajoutée ensuite) |
| `monter.py` | `voix` : piste de la nouvelle partie ; `final` : coupes des blancs, nouvelles répliques posées, raccord avec la nouvelle partie |

`preparer_donnees.py --entrepot [--reset]` : PostgreSQL frère (`entrepot`, port 5433) avec Orders et Products copiées de la base
d'exemple, base « Entrepôt de données », transformations activées, transformation « Ventes mensuelles » recréée « jamais
exécutée » avant chaque prise, table `ventes_mensuelles` supprimée, propriétaire « Admin Démo ».

`anim/anim.html` : nouveaux éléments (cadre arrondi, petite table, horloge), commandes `masquer:` / `afficher:` /
`estomper:`, `page:2` (fondu croisé vers le tableau comparatif), `flux:<flèche>:inverse:rose|jaune`, centrage des textes par
`translate` (la surbrillance `scale` ne les décale plus). Les scènes d'origine (`scenes_anim.js`) ne sont pas touchées.

### Temps (horloge murale, 2/12/2026, départ 16:51 UTC)

| Phase | Qui (modèle, effort) | Durée |
| --- | --- | --- |
| Lecture des consignes, projet, RETOUCHES, `installer.sh`, Metabase 0.65.8 neuf | principal (Opus 5.5, effort de la session) | 10 min |
| Analyse de la vidéo de départ : Whisper medium mot à mot, différences d'images, 62 blancs, intonation par réplique (Praat : F0, pente finale, débit, pauses internes) | principal | 15 min |
| Sondage du Studio de données (transformation créée, exécutée, cible, table), entrepôt PostgreSQL | principal | 10 min |
| Texte (19 répliques), schéma (aperçus statiques), `scenes.js`, 2 TERMINÉ `--debug --explore`, glossaire 0 bloquant | principal | 30 min |
| Voix : test sur N3, puis 18 répliques, une génération chacune | principal | 3 min |
| 3 prises de la nouvelle partie (corrections : bulle d'URL, base de l'appli réaffichée par `page:1`, fondu de fin par défaut de `composer.py`) + rendus | principal | 30 min |
| Montage (`monter.py`, 3 versions : seuil global → blocs → accélération des tracés), fin commune | principal | 25 min |
| QA : 69 coupes et 8 zones accélérées mesurées, voix, nouvelle partie | sous-agent QA (Opus 5.5, `high`), 13 min | 13 min |
| Corrections QA : prise au ralenti ×6 (2 prises de 8 min), raccords du Studio resserrés, chargement de la table masqué, R4 ancrée au début, crêtes des voix limitées à −4,5 dBFS, tableau « calculée à l'avance », table reliée à la base, nouveau montage | principal | ≈ 50 min |

Pas de sous-agent Analyse, Traducteur ni Voix : pas de vidéo anglaise à traduire (la source est la vidéo FR déjà livrée),
19 répliques seulement ; le principal a gardé la main sur les crédits ElevenLabs (une seule génération par réplique).
ElevenLabs : 19 répliques, ≈ 2 000 caractères, aucune régénération (compteur partagé avec les sessions parallèles : 108 044 → 114 267).

### Ce qui a marché
- **Mesurer l'intonation au lieu de l'écouter** (Praat via `praat-parselmouth`) : F0 médiane par réplique, pente des 0,4 s
  finales, débit (car./s), pauses internes, mots à faible probabilité Whisper. Les 5 répliques signalées étaient aussi
  bancales à l'écrit (phrase cassée, « Mais » orphelin, question tarabiscotée, phrase de 230 caractères).
- **Couper les blancs sur la vidéo rendue** : ne retirer que des images *identiques* à leurs voisines, au milieu des plus
  longues séries, et vérifier le raccord (image avant / image après) ; le son de ces passages est un silence numérique.
- **Minuter la nouvelle partie sur les mots** de la voix générée (Whisper) : tous les tracés tombent sur leur mot dès la 1ʳᵉ prise.
- **Studio de données en édition libre 0.65.8** : transformations SQL, exécution réelle (≈ 5 s), cible cliquable, onglet
  « Paramètres » avec « Transformation incrémentale » ; masquer les entrées « diamant » suffit à ne montrer que ce qui marche.

### Problèmes nouveaux (pour PIÈGES)
1. **Écart moyen global trompeur** pour juger qu'une image est fixe : un texte en cours d'écriture ou un point lumineux
   qui se déplace ne change que 0,03-0,1 niveau en moyenne sur l'image. La 1ʳᵉ version coupait au milieu du tracé de
   « Requête ». Juger par **blocs** (10×10 sur une image 320×180, max des moyennes < 1 niveau).
2. Captures x11grab sous charge : le contenu ne change qu'une image sur 3-4 (doublons) ; une série « fixe » de 2-3 images au
   milieu d'une animation n'est pas une pause → séries d'au moins 3 images et raccord vérifié.
3. `composer.py` applique par défaut un **fondu de fin** (`fondu_fin` = durée − 2,9 s) : à neutraliser quand la fin commune
   est ajoutée ensuite (`[durée + 5, durée + 6]`).
4. CSP de Metabase : `page.addStyleTag` refusé (style en ligne) → masquer par `element.style` dans `page.evaluate`, reposé
   toutes les 150 ms.
5. Deux `ajouter_fin.py` lancés sur le même fichier de sortie (un appel passé en arrière-plan à l'expiration de l'outil) :
   MP4 corrompu. Supprimer la sortie et relancer une seule fois.
6. **Schéma peint à ≈ 5 i/s** dans la prise (QA) : x11grab capture bien 30 i/s, mais Chromium (rendu logiciel, lueurs SVG
   `feGaussianBlur` sur 2400×1334) ne repeint qu'une image sur six ; les tracés avançaient par saccades. Correctif :
   **prise au ralenti ×6** des passages du schéma (`refonte/scenes.js`, `vitesse()`) : transitions CSS ralenties par CDP
   (`Animation.setPlaybackRate`), minuteurs JS par `window.LENT`, attentes du scénario ×6 ; les ancres gardent les instants de
   la vidéo et `composer.py` recale (une nouvelle peinture à chaque image du rendu). Le passage Metabase reste en temps réel.
7. Sous `Animation.setPlaybackRate`, l'horodatage des `requestAnimationFrame` est **lui aussi ralenti** (pas
   `performance.now()`) : une animation en rAF qui mélange les deux horloges, ou qu'on ralentit en plus, part à ×36. Prendre
   l'instant de départ dans le 1er rappel rAF et ne rien multiplier.
8. Whisper (medium) saute parfois une réplique courte après une question (« Réponse : synchronisation et analyse ») sur un
   long fichier : vérifier par l'énergie et une transcription locale avant de conclure qu'elle manque.

### Dosage des coupes
1ʳᵉ version : 95 s retirées sur 432 (pause 0,5 s, tracés accélérés ×2 dès 1,2 s de silence) ; la session chef l'a jugée
trop serrée pour des « cuts subtils ». Version livrée : pause 0,6 s, **0,5 s d'image fixe protégée après chaque mouvement**
(temps de lecture), accélération ×1,5 seulement au-delà de 3 s de silence : 74 s retirées, 6:45. Règle à retenir : couper
les silences sur image *déjà lue*, jamais le temps de lecture d'un élément qui vient d'apparaître.

### Outils
Aucune modification de `outils/`. Évolution générique possible : sortir de `refonte/monter.py` un outil
`outils/montage/resserrer.py` (coupes de blancs sur image fixe + remplacement de répliques) pour les autres vidéos trop lentes.

### Reste imparfait
Voir les « Écarts connus » de la fiche de livraison.

## 83. Création « Requêtes SQL dans Metabase : ordre des clauses, CTE, découpage » (Avancé 03)

Notes de la session (copiées de `projets/sql-ordre-cte-decoupage/RETEX_session.md`).

Session parallèle (une des 4) de la mise à jour de la playlist Avancé de `videos_fr_entreprise/`. Livrée :
`videos_fr_entreprise/_livraisons/avance-sql-ordre-cte-decoupage.mp4` (6:30) + fiche `.md`. Metabase **0.65.8** (miroir
`mirror.gcr.io`, latest du jour), FR, mode clair. Branche `claude/creation-avance-sql`.

### Contenu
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

### Ce qui est nouveau (méthode)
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

### Pièges rencontrés (à reporter dans PIÈGES par le chef d'orchestre)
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

### Temps par phase (horloge murale, 02/12/2026, départ ≈ 16:47 UTC)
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

### Reste imparfait
Bandes de fond 0,25-0,3 s pendant les entrées/sorties de zoom ×1,6 ; infobulles « Masquer le SQL » et « Auto-format »
(chaîne officielle non traduite) ; listes d'autocomplétion brèves pendant la frappe ; ORDER BY sans changement d'ordre visible ;
blancs de voix de 2,5 à 4 s pendant certaines frappes ; pastilles des cadres qui chevauchent légèrement le code dans les
animations « sous-requêtes » et « CTE » ; noms de tables et colonnes en anglais et en minuscules (copie PostgreSQL).

### Outils communs
Aucun outil de `outils/` modifié. `i18n/metabase-v0.65.8/` ajouté par `extraire_i18n.sh` (glossaire de la version filmée).

## 84. Refonte Metabot : Débutant 25 (assistant) et Avancé 10 (Metabot et SQL)

Notes de la session (copiées de `projets/metabot-debutant/RETEX_session.md`).

Deux créations originales, tournées en mode clair avec Metabot réellement connecté (Anthropic, `claude-haiku-5-5`),
Metabase **0.65.8** (image `mirror.gcr.io/metabase/metabase:latest` du jour) :
- `projets/metabot-debutant/` → `videos_fr_entreprise/_livraisons/debutant-metabot-assistant.mp4` ;
- `projets/metabot-sql-avance/` → `videos_fr_entreprise/_livraisons/avance-metabot-sql.mp4`.
Les projets d'origine (`metabot-meet-your-new-ai-data-assistant`, `new-in-metabase-59-ai-sql-generation-in-oss`) ne sont pas modifiés.
`projets/metabot-sql-avance/RETEX_session.md` renvoie ici.

### Ce que Metabot sait réellement faire en 0.65.8 (exploré avant d'écrire, avec l'IA)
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

### Pièges rencontrés (et solution)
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

### Outils
Aucun outil de `outils/` modifié. Le recalage du tempo est un petit script ad hoc (dans la session) ; à généraliser
éventuellement en `outils/montage/recaler_tempo.py` (entrée : script, clips, trou cible ; sortie : script, scènes, zooms, cartes).

### Modèles, effort, coûts
| Rôle | Modèle | Effort |
|---|---|---|
| Chef d'orchestre (exploration, scénarios, prises, montage) | Opus 5.5 | session |
| Recherche de l'événement contenant la clé (pagination seule) | Haiku 5.5 | low |
| Cartes (motion design des deux vidéos) | Opus 5.5 | high |
| Voix ×2 | Haiku 5.5 | low |
| QA ×3 (Débutant v1, Débutant v2, SQL v2) | Opus 5.5 | high |

ElevenLabs : 48 générations (23 + 24 + 1 réplique réécrite), ≈ 4 950 caractères, aucune relance pour « réessayer ».
Anthropic (Metabot, Haiku 5.5) : ≈ 12 essais d'exploration, 5 passages `--debug` Débutant et 5 SQL avec IA, 6 prises (3 + 3) ; livrées : prise 3 de chaque vidéo.

## 85. Fusion des transformations en une vidéo, mode clair (Avancé 11)

Notes de la session (copiées de `projets/transformations-avance/RETEX_session.md`).

Session parallèle (une des 4 lancées par le chef d'orchestre), branche `claude/refonte-transformations`, 2/12/2026.
Livrée : `videos_fr_entreprise/_livraisons/avance-transformations.mp4` + fiche `.md`. Metabase **v0.65.8** (édition libre,
`mirror.gcr.io/metabase/metabase:latest`), thème clair, voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy).

### Ce qui a été fait
- Une seule démonstration continue au lieu de deux traductions juxtaposées : définition (carte animée), création SQL,
  exécution, table produite utilisée dans une question, dépendance et exécution « en amont » (réexécution de la 15),
  tag + « Job quotidien », index (15), incrémental avec fenêtre de lookback et clé de fusion (15), résumé.
- Retiré sans le dire : Python, graphe de dépendances, pages « Passer à Pro », Metabot, les outils marqués d'une gemme
  dans la barre du Studio (masqués), « Data actions », « Monitor », « Embedding hub » ; la fin de la 14 (outils du Studio,
  écran de fin) n'est pas reprise ; l'interrupteur « Transformations » des réglages du Studio (fin de la 15) non plus.
- Données : `orders` + `products` de la base d'exemple recopiées dans un Postgres frère (cohérent avec le reste de la
  série, qui utilise la base d'exemple), au lieu des tables SaaS (14) et des pizzas (15).

### Nouveautés v0.65.8 et pièges rencontrés
| Symptôme | Cause | Solution |
|---|---|---|
| Incrémental en SQL grisé (« … nécessitent une variable de table ») | inchangé depuis 0.65.6 | montré **réellement** : `{{orders}}` dans le SQL, panneau Variables (`img "variable icon"`) → Type « Table » → la liste des tables s'ouvre seule → Orders ; plus de pose par l'API pendant une coupe (055) |
| `{{orders}} AS o` → « syntax error at or near AS » | l'option « Utiliser le nom de variable comme alias » est cochée par défaut | écrire `{{orders}}` sans alias et préfixer les colonnes par `orders.` |
| Table produite « commandes_nettoy%C3%commandes_nettoyeesA9es » | « Nom de la table » est pré-rempli depuis le nom, **encodé URL** (« commandes_nettoy%C3%A9es ») ; un clic + frappe s'insère au milieu | `Control+A` avant de taper ; valeur encodée masquée (`color: transparent` tant qu'elle contient « % ») jusqu'à la saisie |
| Dépendance non détectée (« Tout exécuter » ne liste que la transformation aval) | conséquence du nom de table faux ci-dessus | avec le bon nom, Metabase relie seul `commandes_nettoyees` à sa transformation, sans resynchronisation |
| Étiquettes, puis jobs intégrés supprimés par `--reset` | un `PUT` sur une étiquette ou un job intégré efface `built_in_type` | les gérer **par nom** et par identifiant mémorisé (`ids.json`), recréés s'ils manquent |
| Page du job : planification « personnalisé » (cron brut) au lieu de « tous les jours à 12:00 » | `ui_display_type: "cron/raw"` après un `PUT`/`POST` | envoyer `ui_display_type: "cron/builder"` avec la planification |
| « Ne sera pas réexécuté car il n'a pas de planification » sur la transformation amont dans la page du job | l'amont n'a pas le tag | tag posé par l'API pendant une coupe, **et dit par la voix** (« « Commandes nettoyées » le porte aussi ») |
| Tables d'une prise précédente proposées à l'accueil et dans le sélecteur de table | `DROP` seulement des noms attendus ; une table produite reste active tant qu'elle existe dans Postgres | `--reset` : `DROP` de **toutes** les tables sauf les sources, puis attendre que `sync_schema` les retire |
| « Ventes par jour » : « Dernière exécution réussie il y a 6 minutes » au début | historique d'exécution conservé | `--reset` supprime et recrée la transformation existante |
| Option « quotidien » de la liste des tags : `boundingBox` en échec | l'option se redessine au survol (icônes modifier/supprimer) | clic par coordonnées mesurées avant le survol |
| Notifications « Paramètres de transformation incrémentale mis à jour » empilées sur « Clé de fusion » | une par réglage | `[aria-label="undo-list"]` masquée pendant la scène incrémentale |
| Page « Guide » du Studio à l'arrivée : phrase restée en anglais, « vos agents » (QA) | page d'accueil du Studio | contenu masqué tant que l'URL est `/data-studio/guide` (marqué par un `data-` puis rétabli ailleurs : React réutilise le conteneur) ; attendre ce contenu en `state: 'attached'` (sinon 30 s d'attente sur un élément invisible) |
| Notification « Planification de l'exécution mise à jour » sur le tableau de l'ordre d'exécution (QA) | notifications en bas à gauche | toutes les notifications (`[aria-label="undo-list"]`) masquées ; tableau amené en haut (`scrollIntoView start`) |
| Liste « Sélectionnez une base de données » ouverte seule dans l'éditeur SQL (une prise sur trois) | pas de base présélectionnée pour certains comptes neufs | choisir « Entrepôt de données » pendant le chargement comprimé |
| « exécutaire maintenant » (Whisper `medium` et `small`) | prononciation de « On lance Exécuter maintenant » | réplique réécrite « On clique sur « Exécuter maintenant »… », une seule régénération |
| 15 s de retard sur un survol après le clic sur « Exécuter » | texte visé (« n'a jamais été exécutée ») introuvable : `box()` attend 15 s puis le `.catch` masque l'erreur | viser un élément sûr (le bouton, décalé) ; ne pas mettre de `.catch` sur un survol à texte incertain |
| Clic « Créer un index » invisible, menu « en amont » coupé (QA) | dézoom / déplacement du zoom pendant le clic | trajet plus long, déplacement et dézoom placés après le clic ; plus de survol de « en aval » |
| Infobulles « Exécuter » (onglet), « Exécuter la requête », barre du graphique (QA) | curseur laissé sur l'élément | s'écarter juste après le clic (position mesurée **avant** le clic) |
| Page blanche avec indicateur de chargement à l'arrivée dans le Studio (QA visuelle) | chargement filmé entre l'arrivée du curseur et l'ancre suivante | ancre juste après le clic, puis juste après l'affichage complet (+0,06 s) pour chaque navigation |
| Infobulle d'une barre après « Terminé » | le volet se ferme, le graphique s'élargit sous le curseur | s'écarter vers une zone vide dans les 0,3 s |

### Méthode
- **Sondes** dans un projet jetable (`travail/transformations-avance/sondes/p1`, même `config.json`) : 8 passages
  `--debug --explore` ont donné tous les chemins de la v0.65.8 avant d'écrire le scénario.
- **Blancs** : les clips étaient nettement plus courts que les créneaux du storyboard (jusqu'à 2,5 s de silence). Toute la
  chronologie a été **resserrée sur la voix** sans nouvelle génération : instants des répliques = fin de la précédente
  + 0,45 s, puis scénario, sous-titres, cartes et zooms recalés par une correspondance linéaire par morceaux ; ensuite chaque
  clic clé posé sur son mot (Whisper `medium`) par une seconde correspondance monotone (points de contrôle). Scripts
  ponctuels (non versionnés), à généraliser éventuellement dans `outils/` (« recaler un projet sur ses clips »).
- Durée passée de 215 s (storyboard) à 181 s, plus la fin commune (`ajouter_fin.py --marge 0.4`).
- Prises : 7 au total (1 avant la voix, 1 recalée sur la voix, 1 après la QA visuelle, 4 après la QA : deux prises perdues pour des attentes de 15 et 30 s).

### Fichiers partagés touchés
- `i18n/actuel` → `i18n/metabase-v0.65.8` et `i18n/metabase-v0.65.8/fr.json` (glossaire officiel de la version filmée,
  `extraire_i18n.sh fr`). Aucun outil de `outils/` modifié.

### Modèles et effort
- Chef d'orchestre : Opus 5.5 (effort de la session).
- Rédacteur voyant : Opus 5.5, `high` (31 répliques, 52 sous-titres, 0 bloquant, ≈ 4 min).
- Voix : faite directement par le chef d'orchestre avec `generer_voix_api.py` (API REST, pas de JSON volumineux à tenir
  hors contexte) : test sur la réplique 1, puis 30 autres, aucune régénération.
- QA : Opus 5.5, `high`.

### ElevenLabs
31 répliques en une prise chacune (≈ 2 300 caractères), plus **une** régénération de la réplique 25 réécrite après la QA (prononciation), ≈ 80 caractères.

## 86. Fusion des deux refontes parallèles et fin animée commune (3 décembre 2026)

**Situation** : deux sessions chef d'orchestre avaient refait les playlists en même temps, sur deux branches qui ne se
connaissaient pas. La refonte de décembre (§78-80, `claude/clever-brahmagupta-epk2hx`) était partie de la playlist
Débutant refaite ; la session « Édition » (§81-85, `claude/bold-curie-xuhtul`) était partie de `main` du 24 novembre.
Chacune avait donc ses propres Débutant / Intermédiaire / Avancé (25/20/17 contre 26/26/11), ses propres fins (carte
« Merci d'avoir regardé ! » contre animation du logo) et aucune n'était dans `main`. La seconde avait même répondu à
l'utilisateur qu'« aucune autre session n'avait poussé depuis » : vrai pour SA branche, faux pour le dépôt.

**Arbitrage (utilisateur)** : base = refonte (auditée, QA globales) ; Avancé = les demandes de l'Édition (11 vidéos)
+ Power BI en bonus (demande de la refonte), soit 12 ; Metabot Débutant ajouté ; fin = **animation du logo partout**
(demande la plus récente), miniature d'ouverture gardée.

**Méthode**
- `git merge` ordinaire inutilisable : 72 conflits, dont des « renommages » appariés au hasard entre vidéos différentes
  (git compare des binaires). Fusion `-s ours` puis import explicite (`git checkout <branche> -- chemins`) de ce que
  l'Édition apportait : projets (`metabot-debutant`, `metabot-sql-avance`, `sql-ordre-cte-decoupage`,
  `transformations-avance`, refonte de `how-metabase-works-with-your-database`), `outils/montage/ajouter_fin.py` et
  `fin/`, PIÈGES, RETEX §78-82 renumérotés §81-85, et les 5 vidéos.
- Fin : `ajouter_fin.py --depuis-carte` (nouveau, générique) repère à l'image le fondu vers la carte officielle, coupe
  là, tient la dernière image de contenu pendant le fondu (0,4 s) vers le clip de fin ; le son garde ses canaux
  (le script sortait en mono). Appliqué aux 53 vidéos gardées de la refonte.
- Vidéos de l'Édition : faux logo cherché (`maj_debutant/qa-globale/logos.py`, 1 i/s) : présent sur 4 cartes (titre et
  résumé de Transformations, résumés de Metabot et SQL et de Metabot Débutant), remplacé par `remplacer_logo.py`
  (petit logo du résumé de Transformations, pas de 16 px, en mode `cible` : en mode normal les zones de mesure de
  points presque jointifs se chevauchent et le résultat bave). Puis `habiller.py` (miniature, stéréo ; la fin animée
  est remplacée par la carte) et `ajouter_fin.py --depuis-carte` : même chaîne que les autres vidéos.
- Playlists : `integration/fusion_edition.py` (ordre, `git mv` en deux temps, miniatures, `playlists.json` avec
  prérequis et « À voir avant / Vidéo suivante » recalculés, renvois vers une vidéo supprimée retirés, `pourquoi.json`,
  `renommages.json`), puis `maj_durees.py`, `generer_docs.py`, `controles.py` (contrôle « carte de fin » remplacé par
  « fin animée » : 2,8 dernières secondes comparées au clip image par image, parole finie avant le fondu).

**Pièges**
1. Deux sessions maîtres sur les mêmes fichiers sans se connaître = deux vérités. Une session chef d'orchestre doit,
   avant de répondre « tout est fait », lister les branches poussées depuis son départ (`git branch -r --sort=-committerdate`)
   et les sessions sœurs (`list_sessions`).
2. Détection du début du fondu vers la carte : la médiane « contenu » d'avant échoue quand le contenu bouge ou
   s'assombrit juste avant (vidéo SQL : résumé qui passe au bleu) → la carte à moitié fondue était tenue 0,4 s. Bonne
   règle : remonter depuis la carte pleine tant que l'écart à la carte **croît** (le fondu de `habiller.py` est linéaire).
3. Une vidéo dont la voix finissait sur l'ancienne fin (Transformations : dernière syllabe 0,16 s dans le fondu) reste
   juste : le son est gardé pendant l'image tenue, le fondu de son commence après la parole.

### 86 bis. QA approfondie des 4 vidéos Avancé apportées (4 sessions parallèles, Opus 5.5 `high`, 3 décembre)

Une session par vidéo (`claude/qa-fusion-avance-01/03/10/11`), consigne commune : regarder toute la vidéo, règle 7,
voix, glossaire, logos, exactitude, technique ; corriger les bloquants et moyens sur la vidéo rendue ; relecture par un
sous-agent indépendant ; ne toucher qu'à sa vidéo et à `videos_fr_entreprise/qa-fusion-2026-12/`. Durée réelle :
32 min (10) à 1 h 29 (01). **0 crédit ElevenLabs, aucune reprise Metabase.** Rapports :
[`qa-fusion-2026-12/`](../videos_fr_entreprise/qa-fusion-2026-12/).

| Vidéo | Bloquants | Corrections principales | Durée | Reste |
|---|---|---|---|---|
| 01 Metabase et votre base | 1 (flash de 0,5 s du schéma, né des coupes de blancs) | specs A5 recalées et rejouées (dont le saut de 1 273 px), Studio : 4 gestes, phrase redondante coupée, voix recalée | 407,0 → 427,0 s | moyen atténué : sélection de « Created At » sous le bord du zoom (5:23) |
| 03 Requêtes SQL | 0 | fin qui virait au bleu, 18 trajets, 11 ralentis, 13 gels, diapositives et zooms allongés ; chiffres SQL recalculés : justes | 392,6 → 417,3 s | 2 moyens à refaire par nouvelle prise : bouton de mise en forme hors cadre (6:06), panoramique de 6,6 s (5:46) |
| 10 Metabot et SQL | 0 | 43 ralentis, 18 gels, 3 sauts recomposés, différences rouge / vert tenues, 10 morceaux de voix reposés | 182,9 → 214,5 s | curseur par bonds dans les ralentis forts ; intonations non écoutées |
| 11 Transformations | 0 (1 créé en passe 1 puis corrigé) | 38 gels, 24 ralentis, 18 trajets, 4 clics invisibles rendus visibles, fondu à 1:37 | 185,0 → 214,8 s | Studio vide 1,9 s |

**Leçons (détail dans chaque rapport, section « Pour le RETEX »)**
1. Une refonte faite sur la vidéo d'avant les audits fait revenir tous les défauts corrigés : partir de la dernière
   version auditée, ou rejouer les specs de l'audit (01 : `aligner.py` + `recaler_specs.py`).
2. Couper des blancs peut détruire un plan court (insert de 3,2 s réduit à 0,5 s = flash) : durée minimale par plan
   (≥ 2 s) et contrôle de la durée de chaque plan après coupe. Resserrer les blancs **après** la passe de lisibilité.
3. À la création, régler la durée des gestes sur la distance **à l'écran**, zoom compris (`dur ≥ corde / 900` en px de
   sortie) ; un cadre zoomé doit contenir la cible de chaque geste dit (contrôle au `--debug`).
4. `figer_ralentir.py` : il peut perdre la dernière image (fin animée à recontrôler image par image depuis la fin) ; un
   gel sur l'image d'arrivée crée un aller-retour du curseur ; un trajet recomposé à travers un changement de page donne
   une image composite ; lire ses avertissements. Pistes génériques notées : arrondir la durée de sortie, interpoler le
   seul curseur dans les ralentis forts.
5. Un clic qui tombe dans les images floues d'un zoom ou d'un fondu est invisible et `vitesse_curseur.py` ne le voit
   pas : lecture à 30 i/s indispensable.
6. Ne jamais caler une voix sur les horodatages Whisper (dérive jusqu'à 2 s) : enveloppe du son. Un gel dans une
   réplique fait partir la fin de phrase en avance : remesurer la synchro après chaque passe.
7. `ajouter_fin.py --depuis-carte` tient la dernière image avant le fondu : si le contenu dérive juste avant (vidéo SQL),
   tenir la dernière image **stable** (évolution générique à faire).
8. La relecture indépendante après correction trouve ce que l'auteur a introduit ou manqué (01 : flash ; 11 : image
   composite et 4 clics invisibles) : la garder, et la refaire sur les passages repris.

## 87. Retouche « trois types d'expressions » (Intermédiaire 01) : une réplique plus longue sur une vidéo livrée

Réplique i7 remplacée par une phrase 3 fois plus longue (2,6 s → 8,2 s) et diapositive refaite, sans nouvelle prise :
détail dans [`videos_fr_entreprise/_refontes/expressions-personnalisees/retouche_trois_types.md`](../videos_fr_entreprise/_refontes/expressions-personnalisees/retouche_trois_types.md).
Une génération ElevenLabs (137 caractères). Chef d'orchestre seul (Opus 5.5), sans sous-agent ; ≈ 1 h 30, dont ≈ 15 min de rendus.

Appris, et rendu générique dans `outils/montage/retoucher.py` :
- **Prise plus longue + `figer`** : les prises étaient mixées sur la chronologie d'entrée, avant les coupes et les images
  tenues ; le silence du `figer` coupait la prise en deux, et une prise plus longue que la place était refusée. Elles
  sont maintenant mixées après le montage, à leur instant recalé, et la place comptée inclut les `figer` qui suivent.
- **Son mono → +3 dB** : `aformat=channel_layouts=mono` sur une entrée stéréo **somme** les canaux (≈ +3 dB sur tout le
  son, −13,4 LUFS au lieu de −16,3) alors que `-ac 1` (utilisé pour les mesures) fait la moyenne. Moyenne explicite
  (`pan`) et sortie stéréo quand l'entrée l'est (les vidéos livrées sont toutes stéréo depuis l'intégration).
- **Gain de niveau de parole → crêtes à −0,5 dBFS** : prises limitées à la crête de l'entrée (`alimiter`, `level=0`).
- **Couleurs des PNG ≠ vidéo livrée** : les vidéos de `videos_fr_entreprise/` ont été ré-encodées avec une autre matrice
  de couleurs (blanc des diapositives à 248/250/247, bleus décalés) ; une incrustation du PNG brut se voit (écart
  moyen 6 niveaux). Option `reference` : affine RGB ajustée sur une image connue à un instant connu, puis second
  passage par yuv420p pour retirer le biais d'arrondi (≈ 1 niveau) → écart 0,3.
- **Remplacer une suite de diapositives qui se fondent** : poser chaque nouvelle image opaque jusqu'après le fondu de
  la suivante (qui se pose par-dessus) ; sous le premier et le dernier fondu, poser l'image voisine d'origine
  (`intro_usages_4`, `section_1`) avec un fondu doux à ses bords, sinon l'ancienne diapositive transparaît à ≈ 25 % au
  milieu du fondu. Mesurer les fondus image par image (ici ≈ 0,25 s en S, et des instants décalés par l'audit A1 de
  2 à 7 s par rapport à `config.json`).
- **`figer` sur la grille des images** (t = k/30) et `trim` à 6 décimales : sinon le son glisse de quelques ms après le gel.
- `faster-whisper` installé à la demande : sa lecture de fichier échoue avec la version de PyAV présente
  (`metadata_errors`) ; lui passer un tableau numpy (comme `retoucher.py`).

## 88. Section « types de jointure » ajoutée à l'Intermédiaire 05 (9 décembre 2026)

Demande : ajouter à « Comprendre ce qu'est une jointure : de RECHERCHEX à la base de données » une section en motion
design sur les types de jointure, illustrée dans Metabase. Fait en autonomie (pas de validation humaine). Vidéo
**3:30 → 5:38** ; sous-projet `projets/from-xlookup-to-database-joins/types-jointures/` ; rapport
`videos_fr_entreprise/_refontes/types-de-jointures/RAPPORT.md`. Metabase **0.65.6.1** (fr), voix Clémence (`eleven_v4`,
API REST) : 21 générations (1 test + 20 répliques), ≈ 1 840 caractères, aucune régénération.

| Rôle | Modèle, effort | Production |
|---|---|---|
| Chef d'orchestre | Opus 5.5 (effort de la session) | données, moteur de motion design, scène, minutage, prises, montage, insertion |
| Scénario | Opus 5.5, `xhigh` | plan, 20 répliques + transition, gestes calés sur les mots (≈ 15 min, 242 k tokens) |
| Traducteur voyant | Opus 5.5, `high` | texte final, textes de l'animation, storyboard de vérification : 0 bloquant (2 min 30) |
| Voix | (fait par le chef d'orchestre) | API REST, une commande : pas de JSON MCP volumineux à tenir hors contexte, le rôle Haiku n'apportait rien |
| QA indépendante | Opus 5.5, `high` | 0 bloquant, 3 majeurs, 11 mineurs (≈ 11 min, 290 k tokens) ; tous traités |

### Ce qui a marché
- **Insérer plutôt que refaire.** La vidéo livrée avait été retouchée après le rendu du projet (F2 : réplique de 0:34,
  coupe de fin ; A3 : 4 trajets recomposés, gels) puis habillée : un nouveau rendu complet aurait perdu tout cela.
  La section est rendue à part puis posée à la coupe SQL → récapitulatif (194,533 s) ; la réplique de transition
  remplace l'ancienne sur un passage où l'écran SQL est **fixe** (178,5-184,5 s), donc coupe d'image invisible.
  Contrôle : PSNR 54 dB entre la section et son emplacement ; parties communes identiques à la version livrée.
- **Une donnée ajoutée à la voix et à l'image plutôt que des données de base modifiées** : la commande 11 (produit
  absent) n'existe que pour la section (`preparer_donnees.py` du sous-projet) et la voix l'introduit (« Ajoutons une
  onzième commande… ») ; les tableurs, l'éditeur et le SQL déjà montrés (10 commandes) restent justes. Les produits
  jamais commandés (1, 3, 10) existaient déjà.
- **Voix d'abord, puis tout calé sur ses mots** (création sans original) : `evenements.json` donne pour chaque animation
  et chaque geste `[réplique, mot, décalage]` ; `temps.py` mesure les clips rognés (Whisper sur chaque clip court, pas sur
  la piste entière) et écrit les instants. Le motion design est une fonction pure du temps (`rendre(t)`), capturée image
  par image et posée par `montage.plans_originaux` : synchronisation exacte, aucune dérive.
- **Libellés relevés avant d'écrire** : infobulle « Changer le type de jointure », menu « Jointure externe gauche /
  droite », « Jointure interne », « Jointure externe complète », bouton « Éditeur », pied « Affichage de N lignes ».

### Problèmes nouveaux (voir PIÈGES « Ajouts v71 »)
1. **Voix mono dupliquée en stéréo = +3 dB** : la section mesurée à -16,2 LUFS en mono est montée à -13 LUFS en stéréo
   (`pan=stereo|c0=c0|c1=c0`) ; la vidéo entière est passée à -14,8 LUFS. Retirer 3,01 dB à l'insertion.
2. **Arrêt avant le clic comprimé par le recalage** : `clickAt` attend 0,1-0,4 s puis clique sans ancre ; quand la page
   suivante tarde, l'intervalle jusqu'à l'ancre suivante (après chargement) est compressé et l'arrêt tombe à 0,2 s.
   Ancrer l'instant du clic (`anchor(t + pause)` juste avant `click()`) : `cliquer()` de `scenes.js`.
3. **Trajets à durée fixe trop rapides sur les longues distances** (1 600-2 000 px/s vers « Éditeur ») : durée
   proportionnelle à la distance à l'écran, zoom compris (700 px/s de moyenne visée ; la pointe vaut ≈ 2× avec
   l'accélération). Un trajet plus long doit **commencer après l'ancre précédente**, sinon `ancreDepart` le saute et le
   montage le comprime : décaler le geste sur un mot plus tardif.
4. **Bouton à infobulle traversé** (« Ctrl+clic pour ouvrir dans un nouvel onglet » sur « Produits ») : point de
   passage au-dessus du bloc (`detour()`).
5. **Deux plans de motion design rendus depuis la même animation** : le second commençait sur l'état final du premier
   (diapositive « Quelle jointure choisir ? » 0,37 s avant RECHERCHEX, QA M1). Faire disparaître explicitement chaque
   état avant la fin de son plan (`repere_fin`).
6. **Compteur de lignes en avance ou en retard sur le tableau** (QA M2) : un badge par type, montré quand la voix dit le
   nombre, retiré au changement de type.
7. `glossaire.py verifier` sur un storyboard de création : fenêtres fausses (3 faux bloquants) quand les `t` du
   storyboard sont les estimations et non les instants réels : recopier les `t` du script après `temps.py plan`.

### Reste imparfait
Écran « On fait de la science… » ≈ 0,5 s à chaque « Visualiser » (réel) ; `vitesse_curseur.py` ne suit pas le curseur
dans les menus zoomés ni au passage flèche → main (mesures à l'œil) ; coupe franche RECHERCHEX → récapitulatif
(même langage visuel, voulu) ; titre YouTube sans « Metabase » (choisi à la demande de l'utilisateur en F2, gardé).

## 89. Débutant 17 refaite : « Filtres Metabase à 3 niveaux : tableau de bord, section, question » (9 décembre 2026)

**Demande** : l'ancienne Débutant 17 (« Filtres sur les cartes et les titres… », doublage de *New in Metabase 56*,
1:07) n'expliquait ni le sujet ni l'utilité. Refaire au moins 2 min, didactique : filtrer tout le tableau de bord, une
**portion** (filtre de titre = filtre de section), ou une seule **question** ; ne jamais dire « carte » ; un peu de
motion design. Projet `projets/filtres-tableau-section-question/`, Metabase **v0.65.9.1** (`i18n/actuel` mis à jour),
vidéo 3:27 habillée (voix 3:22, 36 répliques, ≈ 2 850 caractères ElevenLabs, dont 3 répliques reformulées).

**Ce qui a marché**
- **Un exemple qui rend chaque niveau nécessaire** : tableau de bord « Suivi commercial » en trois sections. La
  « Période » vaut pour tout ; une catégorie de produit n'a de sens que pour « Ventes » (un client n'a pas de
  catégorie) → filtre de section ; comparer deux catégories côte à côte → la même question deux fois, chacune avec son
  filtre de question. Le besoin est posé (diapositive) **avant** le geste (live), dans les trois parties.
- **Motion design en mp4 via `montage.plans_originaux`** : `motion.py` (PIL, 30 i/s) rend 4 séquences (maquette de
  tableau de bord qui se construit, puis les trois niveaux ; pointillés ✓/✕ vers les sections ; deux tuiles ; résumé),
  calées sur les mots de la voix (`mots.json`), avec `decalage = -début` et des fondus de 0,45 s hors de [début, fin].
  Rien à modifier dans `outils/`. Les cadres pointillés et étiquettes posés sur le live (`montage.annotations`) sont
  calculés par le même script (`--annotations`) depuis les mots : « toutes les questions », « seulement les ventes »,
  « inchangées ».
- **Voix d'abord** (méthode de la R2, `voix_temps.py` copié tel quel) : aucun recalage manuel, 0 inversion d'ancres.
- Le message d'interface « Ce filtre ne peut se connecter qu'à sa propre carte » reste à l'écran ; la voix dit
  « question ». Le glossaire (`--ecran`) n'impose pas le mot de l'interface dans la voix quand on ne le cite pas.

**Pièges**
1. En **mode édition**, Metabase ajoute des rangées vides en bas de la grille : un défilement « tout en bas » descend
   dans le vide et le clic suivant échoue. Défiler jusqu'à un **titre de section** (placer son haut à 400 px).
2. Après la saisie du libellé d'un filtre, **Tab** laisse le champ suivant (« Type de filtre ») en surbrillance à
   l'image : enlever le focus avec `document.activeElement.blur()`.
3. Deux filtres d'un même tableau de bord ne peuvent pas porter le même nom : filtres de question « Catégorie 1 » et
   « Catégorie 2 ». Le libellé réel du bouton est « Sélectionner... » (trois points), pas « Sélectionner… ».
4. Prononciation : Whisper entendait « Parquez du filtre » et « tabou de bord » sur deux répliques. On a **reformulé**
   la phrase (pas de relance à l'identique), régénéré une fois, puis contrôlé par transcription.
5. Deux questions comparées côte à côte gardent chacune leur échelle verticale (6 000 contre 9 000) : la voix ne
   compare que l'allure des courbes.
6. **Règle 7 et méthode « voix d'abord »** (QA indépendante, 1ʳᵉ passe : À CORRIGER) : avec `clickAt(t)` posé sur le
   mot, puis `ancre(t + 0,15)` juste après, la pause réelle de 0,4 s avant l'appui est comprimée à ~0,1 s ; et quand
   deux gestes sont trop proches dans la voix, `ancreDepart` est sautée (ancres non monotones) et le montage accélère le
   trajet (700-1 200 px en 0,2-0,5 s). Correctif dans `scenes.js` : `clic(t)` = appui à t, arrivée à t − 0,4, trajet
   ≥ 0,6 s, **décalé plus tard** s'il ne reste pas la place d'un trajet complet depuis la dernière ancre (le scénario
   tient lui-même cette « dernière ancre ») ; même règle pour `survol(t)`. Décalages obtenus : 0,07 à 1,1 s.
7. `page.mouse.move` pour « garer » le curseur ne met pas à jour la position connue du moteur (`cur`) : le geste
   suivant repart de l'ancienne position (téléportation à l'image) et le curseur visible s'écarte seul. Utiliser
   `M.moveTo` (exposé par le moteur), et garer **sous** un plan de motion design, après son fondu d'entrée.
8. **Coupe sèche au lieu d'une page en chargement** (après « Sauvegarder », « Terminé », « Ajouter un filtre »,
   « Mettre à jour le filtre », et le crayon quand l'édition remonte en haut de page) : `montage.ecart_ancres_min`
   = 0,02 et deux ancres **à 0,023 s d'écart encadrant l'instant d'une image** (30 i/s), la première posée juste
   **avant** l'appui (après l'appui, Metabase a déjà vidé la page : 1-2 images blanches), la seconde quand les questions
   sont prêtes. Pièges : un écart d'exactement 0,02 est ignoré par `composer.py` (il faut le dépasser strictement), et
   une ancre posée après `loc.click()` arrive trop tard. Contrôle : différence d'image à image sur toute la vidéo
   (96×54, gris) → plus aucun aller-retour isolé.
9. Réplique 26 : Whisper medium entendait encore « tabou de bord » (small : « tableau ») ; reformulée sans
   « tableau de bord » (« je passe en mode édition »), une génération, transcription propre avec les deux modèles.
10. QA indépendante, 2ᵉ passe (sur la vidéo corrigée) : tout ce qui précède était corrigé, mais elle a trouvé un
    **bloquant introduit par la correction** : l'en-tête du tableau de bord (crayon) **défile avec la page** ; défilé
    en bas, le crayon est hors écran, le curseur visait y < 0 et se posait sur « Rechercher… » pendant que la voix
    disait « je passe en mode édition » (`loc.click` remonte la page tout seul : le clic marche, l'image ment).
    Remonter en haut avant le crayon. Mineurs corrigés : durée du trajet selon la distance (`0,4 + d/1800` s, au moins
    0,6 s), infobulle « Supprimer » masquée, main qui ne reste pas sur la place du bouton « Sauvegarder » (Metabot
    masqué dessous), regex de mot `^lien` (sinon « clients » correspond). Garder cette 2ᵉ relecture après correction.

**Intégration** : ancien fichier retiré (`git rm`), nouveau « 17 - Filtres Metabase à 3 niveaux - tableau de bord,
section, question.mp4 », miniature `miniatures/1-debutant/17.png` (« Filtres / à 3 niveaux »), `playlists.json` (titre,
description sans « carte », slug), `renommages.json` (anciens noms → nouveau, liens corrigés par `generer_docs.py`),
`pourquoi.json`, `_refontes/titres_miniatures.json`, `maj_durees.py`, `generer_docs.py`, `controles.py`.
Rôles et modèles selon docs/MODELES.md (chef d'orchestre et QA indépendante à l'effort `high`).

## 90. Fusionner une vidéo courte dans une autre : section filmée à part et insérée (9 décembre 2026)

Débutant 16 « Regroupement temporel » intégrée à la 15 « Filtres de tableau de bord » (rapport :
`videos_fr_entreprise/maj_debutant/filtres-regroupement.md`, projet `projets/filtres-tableau-de-bord-section-regroupement/`).
Rôles : chef d'orchestre Opus 5.5 (effort de la session), QA sous-agent Opus 5.5 `high` ; pas d'autre sous-agent (section
de 77 s). Temps : ≈ 2 h 30 de bout en bout, dont 2 prises, 2 rendus de 2 min, 2 contrôles complets (2 min 30).

- **Insérer plutôt que refaire** : seule la section est filmée ; elle se colle dans la vidéo publiée par `ffmpeg concat`.
  Choisir le point de coupe sur une image fixe, sans curseur et dans un silence de la voix (planche à 4 i/s autour du point
  visé). Reprendre dans `config.json` la géométrie de la vidéo d'accueil (`viewport`, `fenetre_largeur`, `fenetre_haut`) :
  le cadre est identique au pixel près, la coupe ne se voit pas. Le retour se fait sur l'image du point de coupe figée
  (`trim=end_frame=1,loop=…`) pendant une courte réplique (« Revenons à… »).
- **Voix d'abord pour une création** : générer les répliques, les horodater mot à mot (faster-whisper ; ici `av.open`
  plante, passer l'audio en tableau numpy via ffmpeg), puis caler chaque geste sur le mot qui le nomme (`caler_T.py` →
  `timing.json`, lu par `scenes.js`). `caler_T.py` doit aussi recaler les `t` du `storyboard.json` de création : sinon
  `glossaire.py verifier` compare les termes à la mauvaise réplique et sort de faux bloquants.
- **Ancre après un clic qui recharge** : `anchor(t + 0.6)` posé *après* `cartesPretes()` comprime la pause avant le clic,
  le clic et le chargement dans 0,6 s (arrêt de 0,16 s, squelettes visibles). Poser `anchor(t + 0.47)` juste après le clic,
  attendre le rendu complet (aucun `[class*="Skeleton"]`, chaque carte avec `svg text` / table / valeur), puis
  `anchor(t + 0.54)` (`clicCharge()` du projet). Il reste 1-2 images de squelette (retard de x11grab) : les remplacer au
  montage par l'image suivante, `freezeframes` (deux entrées : `[x][r]freezeframes=first=N:last=M:replace=K`).
- **Renuméroter une playlist** : `videos_fr_entreprise/integration/fusion_15_16.py` (git mv des vidéos et miniatures,
  renvois « (Débutant, n° …) », `renommages.json`), puis `maj_durees.py` (il ne met pas à jour `nombre` des playlists :
  le recompter), `generer_docs.py`, `controles.py` (0 écart).

## 91. Création « Importer un fichier Excel ou CSV dans Metabase : préparer ses données » (Débutant 06, 9 décembre 2026)

**Demande** : déplacer la vidéo d'import CSV juste avant « Choisir le bon graphique », la moderniser (motion design
jugé vieillot), et surtout **tester réellement** ce qu'un utilisateur ordinaire fait de travers en préparant son
fichier Excel (dates, gros montants, séparateurs, valeurs manquantes…) pour en tirer des consignes sûres.

**Méthode**
- Recherche : documentation, code source de l'import (`upload/types.cljc`, `parsing.clj`, `impl.clj`), issues GitHub
  et fils du forum Metabase → [`tests_formats/RECHERCHE_code_source.md`](../projets/importer-csv-preparer-ses-donnees/tests_formats/RECHERCHE_code_source.md).
- Tests : plus de 120 fichiers importés par l'API sur Metabase 0.65.9.1 (trois réglages de nombres de l'instance :
  défaut, français, allemand), ajouts et remplacements compris →
  [`TESTS_FORMATS.md`](../projets/importer-csv-preparer-ses-donnees/TESTS_FORMATS.md) (8 règles, non-problèmes, pièges).
- Création « la voix fait le tempo » (chaîne de la vidéo SQL, §83) : 42 phrases, voix Clémence `eleven_v4` (une
  réplique par génération, première testée seule), `temps.py`, `scenes.js` calé sur les mots ; animations HTML
  (`anim/anim.html` : feuille simulée corrigée règle par règle, pastilles de type, avant / après).
- Le tableur est **filmé réellement** : LibreOffice Calc 24.2 en français sous un second Xvfb (:98, même cadrage
  2400×1350), piloté par xdotool aux instants de la voix (`tableur/prise.py`), rendu à part (`tableur/montage/`) puis
  inséré par `plans_originaux`. Le CSV enregistré à l'écran est identique au fichier préparé importé ensuite.
  Excel (non disponible) : deux cartes « Dans Excel » avec les libellés Microsoft.
- Placement : `outils_projet/placer.py` (git mv 06-24 → 07-25, ancienne 25 retirée, `playlists.json`, renvois et
  « Vidéo suivante », `pourquoi.json`, `renommages.json` composé, `generer_docs.py`).

**Résultats des tests à retenir** (détail : TESTS_FORMATS.md)
1. Le piège le plus grave est silencieux : avec le réglage par défaut (`1,234.56`), `12,5` devient **125** et
   `1234,56` devient 123 456, sans erreur. Metabase lit les nombres avec le réglage d'affichage de l'instance, pas
   avec la langue du fichier.
2. Excel et LibreOffice exportent les valeurs **telles qu'affichées** : `1 234,56 €` (espace insécable) fait refuser
   l'import ; dates `jj/mm/aaaa` = texte ; `N/A` fait passer toute la colonne en texte ; une ligne « Total » double
   toutes les sommes sans alerte.
3. Seul `aaaa-mm-jj` est sûr pour les dates ; codes postaux à zéro initial lus comme nombres ; `VRAI`/`FAUX` = texte.

**Problèmes nouveaux** (PIÈGES « Ajouts v71 »)
1. Écran Xvfb 2400×1488 trop court pour un viewport de 810 px à ×1,6667 plus la barre de Chrome : 2400×1500.
2. Fiche de colonne restée ouverte 4 s sur les dates (curseur passé de l'en-tête à une cellule SOUS la fiche) : vue
   seulement au rendu → 2e prise. Contrôler chaque survol d'en-tête sur les images.
3. `composer.py` termine par un fondu vers le fond bleu (`montage.fondu_fin`, défaut DUR − 2,9 → DUR − 2,1) qui
   commençait 0,4 s avant le dernier mot ; `habiller.py --mode contenu` figeait alors l'image **bleue**. Correction
   locale : dernière image de contenu figée avant le fondu (`rendu_fige.mp4`, ffmpeg `tpad`), puis habillage. Pour
   une création dont la dernière image est une animation, régler `montage.fondu_fin` après la voix ou figer avant.
4. 0.65.9.1 : bandeau de corbeille mal traduit (« Ce/Cette model »), fenêtre d'erreur d'ajout qui s'ouvre seule,
   liste des colonnes de la somme qui reste ouverte, regroupement « par semaine » par défaut, casse des en-têtes
   réécrite (« Montant Ttc »).
5. LibreOffice sous xdotool : « € » perdu sous 110 ms entre touches ; `lancer.sh` ne rend jamais la main dans un tube.

**QA indépendante** (Opus 5.5 `high`, ≈ 13 min, 68 actions mesurées, 56 sans remarque) : 0 bloquant confirmé,
4 moyens, tous corrigés :
1. Réplique 40, « cinquante mégaoctets **au plus** » entendu « **ou plus** » par Whisper medium (formants proches
   du /u/) : sens inversé possible. Seule réplique régénérée, texte changé en « maximum » (sans ambiguïté), clip
   reposé au même instant (`temps.json` non recalculé : le clip, 0,47 s plus long, tient dans son créneau). Leçon :
   éviter « au plus » / « ou plus » et les homophones proches dans un texte lu par synthèse.
2. Zoom ×1,6 qui coupait la cellule « 25,68 € » dont la voix parle (preuve que la colonne est du texte) → ×1,4.
3. « Ajouter à un modèle » coché 2,2 s après « ajoutez » : la fenêtre « Ouvrir » + la destination prennent ≈ 2 s ;
   l'import part maintenant sur « janvier ».
4. LibreOffice : `W(27, 'Enregistrer')` prenait le 1er « enregistrer » de la phrase (« Reste à enregistrer en
   CSV ») : boîte ouverte 0,8 s trop tôt. Toujours vérifier qu'un motif de `W()` n'existe qu'une fois dans la
   réplique (sinon `k`).
Mineurs corrigés dans l'animation (N/A effacé dès la règle 5, nom « Montant (€) » caché par sa pastille).

**Coûts** : voix 42 répliques, 4 130 crédits ElevenLabs, + 1 réplique corrigée (93 caractères) ; trois prises
Metabase de 6 min 36 (2e : fiche de colonne ; 3e : corrections de la QA) ; deux prises LibreOffice de 1 min 40 ;
rendu de l'insert LibreOffice ≈ 8 min (×2), rendu complet ≈ 9 min 30 (×3), habillage ≈ 3 min.

## 92. Fusion de cinq branches parallèles qui renumérotaient la même playlist (10 décembre 2026)

Le 9 décembre, cinq sessions sont parties du même `main` : deux sur l'Intermédiaire (01 retouchée, 05 allongée, §87-§88)
et trois sur le Débutant (17 refaite §89, 16 fondue dans la 15 §90, CSV refaite et déplacée de la 25 à la 06 §91).
Chacune a renuméroté les fichiers, les miniatures et les renvois « (Débutant, n° N) » à sa façon : `git merge` donne des
conflits rename/rename sur presque toute la playlist et des renvois faux même là où il n'y a pas de conflit.

- **Ne pas résoudre fichier par fichier** : fusionner pour l'historique et le code des projets, puis reconstruire l'état
  de `videos_fr_entreprise/` par script depuis l'ordre final ([`integration/fusion_2026-12-10.py`](../videos_fr_entreprise/integration/fusion_2026-12-10.py)) :
  pour chaque slug, l'entrée de `playlists.json` vient de la branche qui l'a changée **sur le fond** (description comparée
  en neutralisant les « (…, n° N) »), la vidéo et la miniature de la branche dont le blob diffère de `main` ; deux
  branches qui changent la même chose = arrêt. Titres renommés ou retirés remplacés partout, renvois recalculés.
  Ensuite `maj_durees.py`, `generer_docs.py`, `controles.py`.
- **Documents non générés** (`README.md`, `RETOUCHES.md`) : repartir de `main` et réappliquer à la main les seuls
  changements de fond des branches (une section, une ligne) ; la fusion « en union » dupliquait les lignes de tableau
  que chaque branche avait seulement re-liées. Les liens et libellés « NN - … » se recalent ensuite par `generer_docs.py`.
- **Numéros de RETEX** : trois sessions avaient pris « §87 » ; renumérotés 87-91 dans l'ordre des branches, renvois
  (`PIEGES.md` v71/v72, README de projet, `videos_fr/README.md`) corrigés.
- **Piège** : un nom de fichier fabriqué avec `titre.replace(':', ' -')` donne « Titre  - suite » (deux espaces) ; et
  `generer_docs.py` réécrit alors tous les liens vers ces faux noms, qu'une 2ᵉ passe ne sait plus retrouver (ils ne sont
  pas dans `renommages.json`). Utiliser `re.sub(r'\s*:\s*', ' - ', titre)`, et repartir des documents de `main` si
  une passe s'est trompée.
- Pour la prochaine fois : quand plusieurs sessions touchent la même playlist, leur demander de **ne pas renuméroter**
  (seulement remplacer leur vidéo et décrire le déplacement voulu) et faire la renumérotation une seule fois à la fusion.

## 93. Remplacer seulement l'ouverture d'une vidéo déjà habillée (10 décembre 2026)

Cas : la vidéo « Figer lignes et colonnes » change de titre et de playlist (Intermédiaire 12 → Débutant 12) ; sa
miniature d'ouverture porte l'ancien titre et la pastille « Intermédiaire », mais sa fin (clip animé) est bonne.
Rehabiller toute la vidéo est refusé par `habiller.py` (garde-fou) et repartir d'une version non habillée ferait perdre
les retouches faites depuis (audit A4, fin animée). On ne remplace donc que les 2,5 premières secondes
([README « Déplacement du 10 décembre 2026 »](../videos_fr_entreprise/README.md)).

- **Où commence le contenu** : `habiller.py` fait miniature fixe 2,1 s, puis `xfade` 0,4 s vers la 1re image (figée
  pendant le fondu) : le contenu commence à **2,50 s**, pas à 2,9 s (« 2,5 s + 0,4 s » de l'en-tête se lit à tort comme
  une addition). Le vérifier sur l'écart image à image (96×54 gris) : nul jusqu'à 2,10 s, ≈ 7 par image de 2,13 à
  2,50 s, puis l'image de 2,50 s.
- **Vignette** : l'instant `vignette` de `habillage.json` se rapporte à la version **non habillée de l'époque** ; si la
  vidéo a été recalée depuis (ici l'audit A4), il ne tombe plus sur la même image (41,14 s → 51,0 s dans la vidéo
  habillée actuelle). Retrouver l'image en comparant la zone vignette de l'ancienne miniature à des miniatures
  candidates (`habiller.miniature` sur quelques instants), puis vérifier côte à côte.
- **Montage** (une commande) : `-loop 1 -t 2.5 -i mini.png -i video.mp4`,
  `[1:v]trim=start=2.5,setpts=PTS-STARTPTS,…,tpad=start_duration=0.4:start_mode=clone[v]; [m][v]xfade=fade:duration=0.4:offset=2.1`,
  `-map 1:a -c:a copy`, libx264 crf 17. Même nombre d'images, son identique au bit près (la miniature était déjà muette).
- **Contrôles** : écart image par image avant / après (≤ 0,13 après 2,5 s, ≤ 0,07 sur la fin animée), images à 0,5 /
  2,3 / 2,6 / 2,8 / 3,0 / 3,5 s, LUFS, puis `controles.py` (contrôle « miniature » : image à 1,0 s ≈ PNG).
- **Renumérotation** : `generer_docs.py` corrige les liens mais pas les libellés « Débutant NN - » / « Intermédiaire NN - »
  des tableaux de `RETOUCHES.md` : les recaler à la main.

## 94. Création « Visualiser autrement dans Metabase : une question, plusieurs vues » (Débutant 17, 10 décembre 2026)

**Demande** : découper l'Intermédiaire 15 « Combiner des graphiques dans un tableau de bord Metabase » (doublage de
*New in Metabase 55*, trois démonstrations du Visualizer sans jamais le nommer) ; sa 1re partie devient une vidéo
Débutant autonome. Projet `projets/une-question-plusieurs-vues/`, Metabase **v0.65.9.2** (glossaire `i18n/actuel` mis à
jour), vidéo habillée 1:03, voix 12 répliques, 545 caractères, **≈ 541 crédits** (compteur 119 661 → 120 202, soit
≈ 1 crédit par caractère ; lu juste après les générations, le compteur n'affichait que +241 : **il se met à jour en
différé**, relire plusieurs minutes plus tard avant de conclure à un ratio < 1), aucune régénération. Budget : 600 crédits.

**Méthode retenue : nouvelle prise, pas de remontage.** La vidéo existante commençait déjà en mode édition, rétrécie
dans le cadre, passait par « Dupliquer » pour chaque vue, montrait « Category » / « Created At » et ne prouvait pas que la
question restait intacte. Nouvelle prise « voix d'abord » (méthode §89 : `voix_temps.py`, `T()`/`W()`), données
traduites, et une preuve à l'écran : clic sur le titre de la carte → la question d'origine s'ouvre, toujours en barres.

**Ce que fait le Visualizer en 0.65.9.2 (sondes `--debug --explore`)**
- Mode édition → barre d'outils de la carte : `img "lineandbar icon"`, infobulle « Visualiser autrement » ; après un
  premier passage, l'infobulle devient « Modifier la visualisation ».
- Fenêtre : « Gérer les données » / « Ajouter plus de données » à gauche, types en bas (`getByRole('img', {name:
  'Aire'})`, `input[value=area]:checked` pour attendre), pastilles du bas `button "Date de commande: Mois Supprimer"`,
  titre éditable `textbox "Ajouter un titre"`, `Sauvegarder` dans la fenêtre puis celui du tableau de bord.
- Enregistrement : la vue va dans `dashcard.visualization_settings.visualization` (`display`, `columnValuesMapping`,
  `settings["card.title"]`) ; la question (`/api/card/:id`) garde son `display` et sa requête. Le menu « … » de la carte
  en lecture n'a que « Télécharger les résultats » ; le **titre de la carte ouvre la question d'origine**.

**Pièges nouveaux** (aussi dans PIEGES.md)
1. **Infobulles de graphique quand le curseur traverse un graphique** pour aller ailleurs (9 occurrences dans la 1re
   prise). Un `<style>` injecté est **sans effet : la CSP de Metabase le bloque** ; il faut le style en ligne :
   `el.style.setProperty('pointer-events', 'none', 'important')` sur `[_echarts_instance_]` (et `[aria-label="Légende"]`,
   qui surligne une série au survol), réappliqué par un `MutationObserver` (dans `nettoyer()`). À ne faire que si aucun
   geste ne vise un point du graphique.
2. `composer.py` fait par défaut un fondu de la fenêtre vers le fond à `durée − 2,9 s` (`montage.fondu_fin`) : sans plan
   de motion design final, les 2 dernières secondes étaient vides. `"fondu_fin": [99, 100]` pour finir sur le contenu.
3. `habiller.py --mode contenu` fige l'image juste après le **dernier mouvement détecté** (écart d'image > 0,4) : un
   déplacement du curseur n'en est pas un, l'image figée était celle d'avant le dernier geste (main sur le titre). Pour
   montrer la vidéo jusqu'au bout : `--mode remplacer --coupe <dernière image>`, puis `ajouter_fin.py --depuis-carte`.
4. « puis Sauvegarder » dit 1,7 s avant que le geste puisse suivre (taper le nouveau titre d'abord) : clip payé **coupé
   dans son silence** et seconde moitié écartée de 1,5 s (`ffmpeg atrim` + `anullsrc` + `concat`, 0 crédit), avant
   `voix_temps.py plan` (qui recalcule les débuts).
5. Whisper entend « R » pour « Aire » : `W()` doit accepter la ponctuation collée (`/^(aire|r|air)\W*$/`).
6. `habiller.py --titre` en ligne de commande : `\n` n'est pas interprété ; passer un vrai saut de ligne (`$'…\n…'`).

**QA indépendante** (Opus, `high`) : LIVRABLE, 0 bloquant, 6 mineurs (13 gestes à −0,34…+0,65 s de leur mot, 94 mots
retrouvés par Whisper, −16,3 LUFS) ; 4 mineurs corrigés par une prise de plus (0 crédit) : éclair de légende, curseur
sur l'icône « T » après le crayon, curseur cachant une icône de type, zone vide avant le camembert (0,6 → ≈ 0,15 s).

**Intégration** : `videos_fr_entreprise/integration/ajouter_visualiser_debutant17.py` (Débutant 17 → 26 deviennent
18 → 27, vidéo suivante de la 16, renvois, `pourquoi.json`, `renommages.json`, `titres_miniatures.json`), puis
`maj_durees.py`, `generer_docs.py`, `controles.py` ; libellés « Débutant NN » de RETOUCHES.md recalés à la main.

## 95. Création « La carte arborescente dans Metabase » : prototype sous-titré, sans voix (10 décembre 2026)

**Demande** : valider le concept (script et exemple) d'une nouvelle vidéo sur la carte arborescente (treemap) **avant
tout doublage** : prototype réel (interface FR rejouée, Xvfb, moteur.js), au tempo d'une future voix, sous-titres FR
incrustés, aucun crédit ElevenLabs. Projet `projets/carte-arborescente/` (README, CONCEPTION.md), Metabase **v0.65.9.2**
(nouvelle image `mirror.gcr.io` ; `i18n/actuel` mis à jour), prototype 3:44,5, 33 phrases, 52 sous-titres.
Chef d'orchestre seul (Opus 5.5) ; un seul sous-agent, de lecture web (documentation metabase.com, release 63, issues).

**Méthode (nouvelle pour une création sans voix)**
- **Recherche dans le vrai Metabase avant d'écrire** : 9 sondes Playwright courtes (`travail/carte-arborescente/sonde*`),
  dont une en fenêtré sous Xvfb (seule à montrer les infobulles). Faits établis : disponible en édition libre, une
  métrique et une ou deux dimensions, clic = zoom sur le parent, menu d'exploration seulement dans le zoom, réglages
  « Données » (regroupement modifiable par liste) et « Affichage » (4 interrupteurs), valeurs négatives retirées avec un
  triangle d'avertissement, pourcentages non localisés.
- **Exemple choisi à l'écran** : 6 regroupements essayés par API puis en capture (catégorie × fournisseur, source × État,
  État seul, formule × pays, pays × formule). Sur la base d'exemple, Orders est trop « plat » (catégories et produits
  presque égaux : une mosaïque régulière) ; **Invoices, somme de Payment par Plan puis Account → Country** donne trois
  blocs très inégaux (64/33/3 %), une longue traîne de 134 pays et une découverte au zoom (le Guatemala en tête de
  Premium). L'ordre inversé (134 blocs multicolores) sert de **piège montré en direct** dans les réglages.
- **Tempo sans voix** : `phrases.py` → `ecrire_script.py` estime chaque créneau (texte lu / 14,5 car./s, ou durée mini
  des gestes) ; `scenes.js` cale les gestes sur `T(n)` et `W(n, /mot/)`, mot estimé **au prorata des caractères** dans
  le créneau. Les mêmes fonctions liront les instants réels quand la voix existera (méthode « voix d'abord », §89).
  Les sous-titres sont calés sur les mêmes créneaux : le prototype se lit au rythme de la future voix.
- **Contrôle** : planche d'une image au milieu de chaque réplique (33 images) en plus des planches toutes les 3 s.

**Ce qui a coûté** : trois prises (2ᵉ : le clic sur le bandeau Premium tombait sur une infobulle ; 3ᵉ : infobulles de
passage en fin de vidéo et « Ctrl+clic pour ouvrir dans un nouvel onglet » sur la pastille de table), quatre rendus de
≈ 6 min 40 (le 4ᵉ pour une durée de montage restée à l'ancienne valeur). Durée totale ≈ 1 h 15 (17:02 → 18:15 UTC).

**Reste imparfait** : une infobulle de groupe ≈ 1 s pendant un trajet (phrase 15) ; pourcentages au format anglais ;
codes pays ISO à l'écran ; habillage (miniature, fin) non fait : c'est un prototype. Pièges : PIEGES « Ajouts v74 ».

### 93 bis. Version doublée enchaînée sur le prototype (même session, 10 décembre 2026)

Sur décision de la session parente (exemple, place et format validés pour l'utilisateur), la vidéo a été doublée et
habillée dans la foulée, avec un **plafond de 3 000 crédits ElevenLabs**.
- **Tenir un plafond** : script resserré avant toute génération (2 960 → 2 779 caractères envoyés, mêmes idées), test
  d'une réplique, puis les 32 autres, **aucune régénération** : les 4 répliques douteuses à Whisper `medium` (« Omblet
  affichage », « T'en saisis », « J'ai choisi », « Metabaïs ») étaient justes à `large-v3`. Recouper avec un 2ᵉ modèle
  avant de payer une régénération. Compteur : 120 202 → 122 866 (+2 664, partagé et différé).
- **Du prototype à la voix sans réécrire le scénario** : `T()` et `W()` lisent `temps.json` / `mots.json` s'ils existent,
  sinon les créneaux estimés. `W()` joint les mots Whisper de la fenêtre de la réplique (ponctuation retirée, « -Unis » et
  « 'exemple » recollés) pour accepter un motif de plusieurs mots ; motifs à racine courte (`/resum/`, `/bar/`, `/filtr/`,
  `/libelle/`) car Whisper écrit « Résumé », « bars », « filtrés », « libellé ».
- **Densité des gestes** : à la vitesse réelle de la voix (≈ 15 car./s), quatre clics de menu en trois secondes ont pris
  jusqu'à 2,1 s de retard ; arrêt réduit à 0,25 s pour les menus enchaînés (option `arret` de `clic()`), durée mini de la
  phrase suivante augmentée (`temps.py` espace les répliques de max(voix + écart, durée mini des gestes)).
- **Infobulles de la carte arborescente** : un trajet en arc **vers la gauche** plonge vers le bas (formule de
  `moveTo`) et traverse les petits rectangles ; ne se déplacer que vers la droite, par les bandeaux des parents, ou par le
  panneau de réglages. Contrôle automatique : part des pixels sombres (max RGB < 75) > 1,5 % à 2 i/s sur toute la vidéo.
- Habillage : `habiller.py --mode contenu --vignette 84` (vignette de la carte entière plutôt que l'image choisie
  automatiquement), puis `ajouter_fin.py --depuis-carte` ; décalage des sous-titres mesuré à 2,5 s (`silencedetect`).
  `--titre "Carte\narborescente"` passé depuis bash plante `couper_titre` (`\n` littéral) : laisser la coupure automatique.
- Temps : ≈ 1 h 05 de plus (18:10 → 19:15 UTC), dont deux prises et deux rendus doublés.

## 96. Création « Répartition et total sur un même graphique, sans SQL » : recherche, puis prototype sous-titré (10 décembre 2026)

**Demande** : un graphique mensuel avec des **barres empilées** (un indicateur réparti en modalités) et **par-dessus une
courbe** d'un autre indicateur **global** sur l'axe de droite, sans SQL (l'utilisateur passait par un `UNION ALL`).
Recherche d'abord dans un vrai Metabase **0.65.9.2** FR, puis script, puis prototype **sans voix** (aucun crédit
ElevenLabs). Projet `projets/combiner-series-sans-sql/` ; rôles : chef d'orchestre Opus 5.5 (effort de la session),
pas de sous-agent (recherche courte et très liée à l'écran).

**Résultats de la recherche** ([RECHERCHE.md](../projets/combiner-series-sans-sql/recherche/RECHERCHE.md), 15 captures)
- **« Visualiser autrement » marche sur une question à 2 regroupements** (mois × catégorie) : « Ajouter plus de données »
  aligne une 2ᵉ question (clients par mois) sur le mois. Mais par défaut elle s'**empile** avec les barres ; « Combiné »
  met en courbe une **catégorie** (la dernière), pas la série ajoutée. Il faut régler la série dans « Paramètres »
  (courbe, pointillés, « Position de l'axe des ordonnées » : « Droite »), renommer les séries (« <question>: <valeur> »),
  **retaper le titre** (sinon la carte s'affiche « <question>: Doohickey ⌄ ») et nommer l'axe de gauche (vide).
- Le visualiseur **accepte une granularité différente** (semaine sur un axe mensuel) et produit un graphique faux : à
  dire. Un filtre du tableau de bord doit être relié **pour chaque source** de la carte combinée.
- L'ancien « Ajouter une série » des cartes n'existe plus (chaînes absentes de la traduction 0.65.9.2).
- **Une seule question** : un `SumIf` par modalité + `Distinct([Client])`, regroupés par mois. Sans empilement, la 2ᵉ
  unité part seule à droite ; **avec « Empiler », Metabase ne sépare plus les axes** : forcer « Droite » sur la série.
- Deux métriques + deux regroupements dans l'éditeur : la 2ᵉ métrique reste dans « Axe Y » mais **n'est pas tracée**.
- Exemple : un compte **distinct** (clients) n'est pas additif sur les modalités (405 « clients » en additionnant les
  catégories de décembre pour 360 réels) : c'est l'argument qui rend le besoin évident, comme les agents de l'utilisateur.

**Méthode du prototype sans voix**
- `ecrire_script.py` (source unique) estime le tempo à **15 caractères/s** (Clémence mesurée à ≈ 16,5) avec une durée
  minimale par phrase pour ses gestes ; il écrit aussi les **zooms par phrase** (ils suivront le texte).
- `W(n, /mot/)` de `scenes.js` : sans `mots.json`, l'instant d'un mot est **estimé par sa position dans le texte** ; les
  gestes tombent ainsi à peu près sur leur mot dans les sous-titres, et le même scénario prendra les mots réels de la voix.
- Vérifier l'unicité de chaque motif dans sa réplique : `/ajoute/` trouvait « Ajouter » en tête de la phrase 13 (ajout
  2 s trop tôt, ancres inversées). Un petit script liste les motifs à plusieurs occurrences (fait avant la prise 2).
- `glossaire.py verifier` sur des **sous-titres coupés** d'une création : l'intention anglaise de la phrase n'était
  rattachée qu'au 1er bloc → faux bloquants sur un libellé du 2e bloc. Corrigé de façon générique (blocs regroupés par
  phrase du storyboard) ; sans effet sur les anciens projets (vérifié sur `filtres-tableau-section-question`).
- « Visualiser autrement » n'existe à l'écran que dans l'**infobulle** de l'icône : marquer un arrêt du curseur sur
  l'icône avant le clic (le vérificateur le voit dans l'arbre d'accessibilité, et le spectateur lit le nom).

**Pièges** (PIÈGES « Ajouts v73 ») : questions de recherche supprimées mais toujours listées par « Ajouter plus de
données » (index de recherche : `POST /api/search/re-init`) ; positions d'un graphique à double axe relevées **pendant**
un survol (axe de droite masqué → point introuvable) ; survols qui déclenchent des infobulles de barres ; la question
modifiée en C hérite de l'empilement de la question d'origine (le texte a été réécrit pour le dire).

- **Sous-titres incrustés et action en bas de l'écran** : le nom d'une expression, « Terminé » et le bas d'un popover
  de série passaient sous la boîte des sous-titres (avec ou sans zoom : le zoom bute sur le bas de la page). Option
  générique de `outils/montage/sous_titres.py` : un 4ᵉ élément `"haut"` place ce sous-titre en haut (`{\an8}`) ;
  `ecrire_script.py` le pose sur les répliques concernées. Un zoom sur un graphique coupait aussi le haut de son
  infobulle : pas de zoom quand une infobulle doit être lue en entier.

**Coûts** : 2 prises de 5 min 30, 3 rendus de 5 min 26 (≈ 8-9 min chacun sur 4 cœurs, le 3e pour le montage seul),
0 crédit ElevenLabs.

### 94 bis. Même création : version finale doublée, voix d'abord (10 décembre 2026)
Sur consigne de la session chef d'orchestre (validée par l'utilisateur), enchaînement direct après le prototype :
texte resserré (39 → 37 répliques, 3 840 → 3 304 caractères ; 7-8 fusionnées, 37 retirée), courbe en couleur
contrastée, voix Clémence `eleven_v4` (API REST), plafond 4 000 crédits.
- **Contrôle de chaque clip par Whisper avant le minutage**, avec deux modèles en cas de doute (`medium` et
  `large-v3`) : « le mois » en fin de groupe entendu « le moins » par les trois modèles (réplique 14) → « mois par mois » ;
  « Distinct » lu à la française (« distant ») → `texte_oral` « distinnkte ». Trois répliques reformulées, une
  génération chacune (274 caractères). Total compteur : 3 510 crédits.
- **`W()` sur des motifs de plusieurs mots** (« mode édition », « je clique ») : `mots.json` ne contient que des mots
  isolés ; la recherche se fait maintenant sur la suite des mots de la réplique mis bout à bout (normalisés), l'instant
  étant celui du mot où commence la correspondance. Whisper écrit ce qu'il entend (« pointillé », « raccourcir », « Axe »,
  « client », « do-hicky », « sum if ») : motifs tolérants (`/pointill/`, `/doohickey|do.?hick/`).
- **Créneaux** : `voix_temps.py plan` garde `k × créneau estimé` (gestes) ; des minimums de gestes trop larges dans
  `ecrire_script.py` rallongeaient la vidéo de 18 s. Minimums resserrés, écart de 0,5 s entre répliques d'une partie,
  et les cinq renommages de séries démarrés au début de leur réplique, à trajets courts (champs voisins) : 4 min 18 → 4 min.
- `voix_temps.py` (copie du projet) recale aussi `storyboard.json` aux temps de la voix (original : `storyboard_estime.json`)
  et recalcule les zooms depuis `montage.zooms_phrases` ; `ecrire_script.py` supprime `storyboard_estime.json` quand le
  texte change.
- Palette des séries de Metabase 0.65 : pas de gris foncé (gris très clairs seulement) → bleu foncé `#227FD2`.
- **Fondu de fin** de `composer.py` (défaut `DUR − 2,9 s`) commencé avant la dernière parole : `montage.fondu_fin`
  = `[999, 1000]` puis habillage `--mode contenu` (rappel du piège v72, retombé dedans : un 2e rendu de 6 min).
- **QA indépendante** (sous-agent Opus 5.5 `high`, ≈ 8 min, 92 actions) : « À CORRIGER », 0 bloquant, 5 moyens, tous corrigés
  par une 4e prise + 3 répliques régénérées (≈ 230 caractères) :
  1. survol de la légende « Clients p… » du visualiseur tombé à côté : `posTexte` trouvait d'abord le **titre de la
     carte derrière la fenêtre** → chercher dans le cadre de `dlg()` ;
  2. « Metabase ne trace même pas cette deuxième métrique » dit pendant le survol d'une **légende** (Widget grisait les
     autres catégories : faux sens) → survol du titre automatique « … et Valeurs distinctes de Client … » ;
  3. réplique 16 (couleur, courbe, pointillés, droite en 5 s) : gestes jusqu'à 2 s en retard (deux défilements et
     1 s minimum par clic) → un seul défilement et option `court` de `clic()` (trajet ≥ 0,35 s, arrêt 0,25 s) pour les
     boutons voisins d'un même panneau ;
  4. « un filtre se relie à chacune des deux questions » laissait croire à un lien automatique → « doit être relié » ;
  5. zoom qui coupait le champ en cours de renommage → zoom arrêté à la fin de la réplique 17.
  Mineurs corrigés dans la foulée : « bleu foncé » → « du bleu » (#227FD2 est un bleu moyen), « je les raccourcis »
  entendu « je vais raccourcir » → « je raccourcis ces noms ». Gardés en écarts : « Combiné » cité sans infobulle
  (icône seule), 1-2 images de chargement aux coupes, titre automatique « métriques 5 par … » de Metabase.

## 97. Couper une vidéo livrée en deux par remontage (« Tableaux de bord interactifs », 10 décembre 2026)

Intermédiaire 16 (8:02, six fonctions) → « Explorer et filtrer un tableau de bord Metabase » (5:29) et « Naviguer entre
tableaux de bord Metabase » (2:54), **sans nouvelle prise** : `projets/interactive-dashboards-in-depth/en_deux/`
(`RAPPORT.md`, `monter.py`, `diapos.py`). 8 répliques nouvelles, 679 caractères.

- **Partir de la version non habillée** (`git show <commit>^:…/_refontes/<slug>/video.mp4`) et de `remonter.py` :
  démos = plages de la vidéo avec leur son, diapositives = segments `image` cumulatifs (tête, + panneau, + panneau…)
  enchaînés en fondu 0,3 s, voix posées par segment (jamais en temps absolu : les durées prérendues varient d'une image).
- **Bornes des diapositives burnées** : écart de chaque image (10 i/s, 192×108) à `fond.png` sur une bande de 14 px à
  gauche (zone sans panneau) : bascule nette ; fondu de sortie fini ≈ +0,3 s, fondu d'entrée commencé ≈ −0,2 s.
- **La parole démarre souvent pendant le fondu de sortie de la diapositive d'origine** (0,1-0,3 s avant la 1re image
  propre) : nouvelle option générique `son_avant` de `remonter.py` (le son du passage commence avant son image).
- **Respiration aux jonctions** : un bloc diapositive doit finir ≥ 1,3 s après sa dernière parole quand la démo suivante
  a un fondu de 0,4 s et un `son_avant` ; à 0,6 s, la 1re phrase de la démo collait à la dernière de la diapositive.
  Contrôle : silence mesuré (`silencedetect`) autour de chaque début de segment (0,9-1,6 s obtenus).
- **« Bon à savoir » après la démo** : `geler_apres` du segment de démo + superposition du bandeau PNG d'origine + clip
  de voix d'origine. **Numéros « Quatrième fonction »** : couper la voix d'origine dans la pause après « …fonction : » et
  greffer une courte réplique nouvelle (« Première étape : », 16 caractères) : la jonction tombe sur une pause naturelle.
- **Contrôler le 1er mot de chaque réplique nouvelle isolée** (Whisper medium, 1 s de silence devant) et comparer au même
  mot pris dans la voix d'origine : « Pilotage » en tête de phrase était entendu « Quillottage » (consonne initiale
  molle), alors que le même mot d'origine isolé était reconnu. Corrigé sans crédit en reprenant « Voici « Pilotage
  commercial ». » de la voix d'origine. Éviter d'ouvrir une réplique par un nom propre à plosive initiale.
- Piège de shell : `cd X && a & b &` ne fait le `cd` que pour `a` ; dans une même commande, chemins absolus partout.
- **QA indépendante** (Opus, effort high, sans les conclusions du monteur) : 0 bloquant, 4 à corriger, tous corrigés sans
  synthèse : saut de curseur de la source pendant une phrase nouvelle (coupe dans le passage, le curseur au même endroit
  de part et d'autre) ; `son_avant` à 0,35 s (0,2 tronquait encore « Voici ») ; un renvoi « toujours choisi » vers un geste
  absent de la vidéo coupée (montrer le geste à l'ouverture avec sa voix d'origine) ; et **un claquement dans les
  derniers échantillons de fichiers ElevenLabs** : `silencedetect` voit le claquement comme de la parole et ne trouve pas
  de silence final, donc le clip est gardé jusqu'au bout. Détecter la fin de parole par fenêtres de 10 ms en ignorant les
  bruits isolés de moins de 40 ms (`utile()` de `en_deux/monter.py`). À vérifier aussi dans `assembler_voix.py`.

## 98. Vidéo 048 remontée sans la démo de la constante « 1 = 1 » : coupe générique dans l'original (10 décembre 2026)

Demande de l'utilisateur : la démo « 1 = 1 » de « Jointures avec des expressions personnalisées » (original ≈ 17 → 42 s : expression « 1 » à gauche, « 1 » à droite, « 1 = 1 : génial ! », puis clic sur les puces « 1 » pour revenir en arrière) est inutile et confuse ; garder seulement la vraie condition `concat([First Name], " ", [Last Name]) = People.Name`.
Livrée : même fichier `videos_fr/Jointures avec des expressions personnalisées - FR (doublage Clémence).mp4`, **52,2 s** (78,0 − 25,8), 1080p, 30 i/s, -16,0 LUFS, Metabase 0.65.6.2 (fr), voix Clémence.

### Pourquoi rejouer et pas couper l'ancienne vidéo
Les puces « 1 » restent à l'écran jusqu'au remplacement de chaque côté, et le bouton de validation change (« Mettre à jour » sur une expression rouverte, « Terminé » sur une nouvelle) : une coupe dans la vidéo livrée aurait gardé des « 1 ». Nouveau déroulé rejoué : People choisi → liste Accounts ouverte d'office (survol Email, Plan, comme l'original à 17,75-18,9) → **coupe** → survol First Name / Last Name → « Expression personnalisée » → collage → « Terminé » → liste People ouverte d'office → « Name » → ▶ « Aperçu ». Le scénario vérifie l'éditeur vide à l'ouverture, la formule après le collage, le libellé « Terminé » et la condition finale (« Expression personnalisée = Name », aucun « 1 »).

### Outil générique : `montage.coupes` (`outils/montage/coupes.py`)
Aucun outil ne savait retirer un intervalle de l'original (`remonter.py` / `retoucher.py` travaillent sur des vidéos déjà rendues). Ajout : `config.json > montage.coupes = [[a, b], …]` en secondes d'**origine**. Tous les instants du projet restent ceux de l'original (règle « instants = vidéo d'origine » intacte) ; chaque outil convertit :
- `moteur.js` : `at(t)` et `recaler(t)` attendent l'instant **final** de t (la prise ne reste pas 26 s immobile) ; les anchors gardent l'instant d'origine ; avertissement si une ancre tombe dans une coupe. Dans le scénario, `await at(a); anchor(a); anchor(b);` marque le point de coupe ;
- `composer.py` : l'image i montre l'instant d'origine `vers_origine(i/30)` (zooms, cartes, intro, fondu de fin inchangés, en instants d'origine) ; durée = `duree` − coupes ; `--debut/--fin`, `--audio`, `--ass` sur la timeline finale ; `rendu_parallele.py` découpe la durée finale ;
- `assembler_voix.py` et `sous_titres.py` : t d'origine → t final (config.json voisin du script) ;
- `glossaire.py verifier` : ignore la voix EN des passages coupés (sinon « Custom Expression », dit à 22 s dans la partie coupée, était rattaché à la réplique précédant la coupe → 1 bloquant à tort) ;
- `comparer.py --projet` : l'original est lu privé de ses coupes, les planches sont alignées sur la vidéo finale (contrôle fait : chaque action tombe sur celle de l'original coupé).
Choix de la coupe : après le dernier zoom conservé avant (Z3, fin 16,7) et la dernière voix utile (« Next for our join conditions », 16,4-18,5), avant le premier geste conservé après (survol de First Name, départ 44,9) et le zoom Z7 (45,2) : [18,8 ; 44,6]. Zooms Z4-Z6 supprimés (dans la coupe). L'image au point de coupe est continue (curseur immobile sur « Plan »).

### Voix : 1 seule réplique générée
Les clips de nov. 2026 n'étaient plus dans `travail/` : les 10 répliques gardées ont été **découpées dans la piste audio de la vidéo livrée** (silences à -45 dB, marge 30 ms ; champ `clip_repris` de `script_fr.json`), 0 crédit. Réutilisations : « Je choisis « Expression personnalisée ». » (ancienne 6, sans le « encore » de l'ancienne 14) et « Et côté « People », une colonne « Name » : je la prends. » (ancienne 11, posée après « Terminé »). Seule nouvelle réplique : « Pour la condition de jointure, côté « Accounts », » (46 caractères, `eleven_v4`, voix `i21CEl4V2LyRfaESBSjO`, une prise, `generer_voix_api.py --seul 5`). Compteur ElevenLabs 119 641 → 119 661 (+20, relevé quelques minutes après ; mise à jour différée) sur 131 000. Décalage max 0,10 s ; transcription `small` : tout le texte, dans l'ordre.
Supprimées : « disons une constante », « Je tape 1, puis Terminé », « À droite aussi : Expression personnalisée, 1 », « 1 = 1 : génial ! », « Mais ici, je clique sur ce 1, je reviens », « À gauche, je reviens à Accounts », « Donc, encore une Expression personnalisée », « Mettre à jour : voilà notre condition ».

### Temps
≈ 1 h 05 en tout (principal seul, Opus 5.5, effort de la session ; pas de sous-agent : une seule scène déjà écrite, une réplique) : lecture des consignes 5 min ; image Metabase 0.65.6.2 (miroir en quota dépassé au 1er essai d'`installer.sh`, réussi par `docker pull` du tag) et configuration ≈ 6 min en parallèle de l'outil de coupe ; scénario : `--debug --explore` TERMINÉ du premier coup, 2ᵉ `--debug` OK ; prise 45 s (retard max 0,83 s) ; rendu complet 2 min 12 ; contrôles (planches `comparer.py --projet`, images au point de coupe et au choix de « Name », LUFS, transcription).

### Reste imparfait
Mêmes écarts que §46 (pas de face cam, mini-menu « Sample Database », carte de fin en fondu…) ; « Name » choisi sans zoom (dans l'original, Z6 cadrait ce choix, qui tombe dans la coupe) ; la version « formation en entreprise » dérivée de 048 (`videos_fr_entreprise/`, Intermédiaire 06) n'a **pas** été refaite et contient encore la démo « 1 = 1 ».


## 99. Création « Les types de colonnes dans Metabase » : proposition sous-titrée, sans voix (10 décembre 2026)

Demande : une vidéo explicative sur les types de colonnes (absente de la série), **sous-titrée, sans motion design ni
ElevenLabs pour l'instant** ; l'utilisateur décidera ensuite du doublage. Projet `projets/types-de-colonnes/`, livrable
`videos_fr_entreprise/_refontes/types-de-colonnes/` (vidéo 184,2 s + .srt + `fiche.json`, rang proposé Débutant 06, rien
renuméroté tant que ce n'est pas validé). Metabase 0.65.9.2 (fr) : nouveau glossaire `i18n/metabase-v0.65.9.2/`.

### Création sans voix : le texte donne le tempo
Même chaîne que §88 (sql-ordre-cte-decoupage) : `phrases.py` → `storyboard.py` (14 car./s, durée mini par réplique pour
les gestes lents) → `scenes.js` cale chaque geste sur un mot (`W(id, motif)`, position estimée dans la réplique) →
`sous_titres.py` → rendu avec `--ass`. Si la voix est validée, `temps.py` donnera les vrais instants sans toucher aux scènes.

### Ce que la QA indépendante a trouvé (v2 → v4) et qui vaut pour d'autres vidéos
- **Un survol peut contredire le texte** : à « un montant », la fiche d'en-tête de Subtotal affichait « Aucun type spécial ».
  Relire chaque survol avec la fiche qu'il ouvre, pas seulement le mot sur lequel il tombe.
- **Liste des colonnes de « Filtre » (0.65.9)** : la ligne survolée remplace son icône de type par ⓘ. Pour montrer une
  icône, survoler la ligne voisine.
- **Curseur garé sur une cellule** = cellule surlignée pendant de longues secondes : garer hors du tableau (Orders : à
  droite de Quantity).
- **Menu ouvert pendant un dézoom** = menu minuscule : faire sortir le zoom avant le clic.
- **Navigation lente** (fiche produit, 3,9 s) : l'`anchor` après chargement l'absorbe, mais il faut aussi que la page
  d'arrivée reste ≥ 2 s avant la coupe suivante (réplique allongée par sa durée mini).
- **`taper()`** plafonnait à 0,14 s par lettre : « Dev » tapé en 0,4 s ne se lit pas ; plafond relevé à 0,35 s (projet).
- **Notifications Metabase** coupées par un zoom (rectangle sombre au bord) et onglet « IA » de l'administration :
  masqués dans `MASQUES`.
- **Sous-titres** : coupure équilibrée sur 2 lignes (après une ponctuation de préférence, pas de mot orphelin),
  apostrophes typographiques, « DOUBLE PRECISION » insécable, fin bornée à la coupe vers le plan suivant (sinon le
  sous-titre déborde de 0,3 s sur le nouveau plan).
- **Fond** : le nom du produit affiché à la place de Product ID vient d'un réglage de la base d'exemple : « Ici,
  Metabase affiche… » plutôt que « donc ».

### Temps
≈ 2 h 30 au total : sondes Playwright et rédaction ≈ 1 h, deux prises et deux rendus (≈ 8 min chacun), QA Opus `high`
en parallèle (≈ 6,5 min), corrections + prise 3 + rendus v3/v4 ≈ 35 min.

### Reste imparfait
Textes anglais de la base d'exemple (descriptions de champs, « ID is 132 »), pied de page Metabase « Affichage des
2,000 lignes premiers », transitions de zoom encore floues sur 1-2 images, pas de voix ni de motion design (en attente
de décision).

## 100. « Types de colonnes » : du prototype sous-titré à la version voix (10 décembre 2026)

Prototype validé (§99, 184 s sous-titrés) passé en production : voix Clémence (`eleven_v4`, voix `i21CEl4V2LyRfaESBSjO`,
sans réglage de voix, `language_code: fr`, comme le reste de la playlist), nouvelle prise « voix d'abord », habillage
commun. Livrable `videos_fr_entreprise/_refontes/types-de-colonnes/` (`video.mp4` 164,6 s, `miniature.png`, `video.srt`,
`fiche.json`). Rôles : chef d'orchestre Opus 5.5 ; deux passes de QA indépendante Opus 5.5 `high`.

- **Texte relu pour l'oral avant toute génération** : 2 245 → 2 140 caractères lus (plafond imposé 2 400). Énumérations
  sans articles (« texte, nombre, date, ou booléen »), incises supprimées ; `texte_oral` pour « DOUBLE PRECISION »
  (lu « double précision », sous-titres inchangés). `phrases.py` a gagné un dictionnaire `ORAL` repris par `storyboard.py`.
  Glossaire `--ecran` à 0 bloquant, test de la réplique 1 seule (Whisper medium), puis les 22 autres : **aucune
  régénération**. Compteur partagé 122 990 → 125 036 (+2 046 lu 20 min après ; d'autres sessions génèrent en parallèle).
- **Le projet prototype était prêt pour la voix** (`temps.py`, `W()` qui lit `temps.json`) : seuls `PAUSE_APRES` (copié
  d'un projet de 41 répliques) et les motifs de mots étaient à revoir. Whisper medium écrit « boulet 1 » pour
  « booléen », « moi » pour « mois », « regroupé » pour « regroupez », « Corrigons » : motifs `^(boul|bool)`, `^moi`,
  `^regroup`, `^corrig` (la QA a vérifié au spectrogramme qu'il s'agit d'erreurs de transcription, pas de prononciation).
- **Les mots réels sont plus serrés que l'estimation à 14 car./s** : deux gestes prévus sur des mots voisins (« calculs :
  Somme de », « table Orders, champ Total ») se télescopaient. Outil générique : `moteur.js` écrit maintenant
  **`DÉPART COMPRIMÉ t=…`** quand un déplacement devrait partir avant la dernière ancre (l'ancre de départ est alors
  sautée et le trajet accéléré au montage). Viser **0 « MOT INTROUVABLE », 0 « DÉPART COMPRIMÉ », 0 ancre non
  monotone** au `--debug` avant la prise ; on y arrive en avançant le geste précédent sur un mot plus tôt
  (« Résumer » sur « décide », « Nombre » sur « calculs ») ou en raccourcissant `dur`.
- **QA 1 (À CORRIGER, 0 bloquant)** : clic sur le produit 2,3 s avant « un clic » et 3,9 s de silence ensuite (durée
  mini de la réplique héritée du prototype, 12,5 → 10,5 s) ; écrans de chargement avant la courbe, la fiche et la carte
  (« On fait de la science… ») → coupe sèche `anchor(W + 0,15)` juste après le clic, `anchor(W + 0,18)` une fois chargé
  (au lieu d'un seul `anchor(W + 0,8)` après chargement, qui montrait le chargement accéléré) ; survol de
  « Métadonnées des tables » 1,1 s avant son mot (`T(18, 0,5)` → `W(18, '^metadonn')`). Mineurs : en-tête « State »
  désigné, repos du curseur sur le pied de page de People (une cellule restait surlignée), survol de « Discount ($) »
  pendant « pas de dollar » retiré, curseur posé sous « Faux » (`oy: 1`), apostrophes typographiques de la carte.
  Après une durée mini changée, `temps.py` se relance sans Whisper (cache `_mots.json` par taille de clip).
- **QA 2 (sur la vidéo corrigée, À CORRIGER, 0 bloquant)** : une **régression** introduite par un mineur (`oy: 1`
  sous « Faux » posait la main sur « Plus d'options », qui s'allumait 1,4 s : viser à côté d'un mot, pas dessous, quand
  un autre bouton suit) ; une image de chargement restait : la 1re ancre était posée **après** l'attente du graphique
  (qui détectait le graphique fantôme de la page de chargement). Helper `chargeSec(t, attendre)` : ancre a juste après
  le clic, attente du résultat **et** de la disparition de « On fait de la science… », 300 ms, ancre b, les deux sur la
  grille 30 i/s comme `coupe()`. Il reste une image de chargement devant la fiche produit (retard de x11grab) :
  remplacée après le rendu par `freezeframes` (RETEX §90). Garder cette 2e passe : elle a trouvé ce que la 1re ne
  pouvait pas voir.
- **Outil corrigé** : `outils/montage/sous_titres.py` écrivait le saut de ligne ASS `\N` tel quel dans le `.srt`
  (30 sous-titres du prototype l'affichaient) ; il écrit maintenant un vrai saut de ligne.
- **SRT d'une vidéo habillée** : décaler de la miniature (`ffmpeg -itsoffset 2.5 -i st.srt -c copy video.srt`).
- **Temps** (horloge murale) : lecture des consignes 15 min ; installation (pip, Whisper medium, image 0.65.9.2,
  configuration) ≈ 10 min en parallèle de la relecture du texte ; génération 23 clips ≈ 3 min ; `temps.py` (Whisper
  medium, 23 clips) ≈ 4 min ; trois `--debug` ≈ 1 min chacun ; prise 3 min ; rendu 5 min ; habillage + fin 3 min ;
  QA 1 ≈ 10 min ; corrections + prise + rendu + habillage ≈ 15 min ; QA 2 en parallèle de la livraison.
- **Reste imparfait** : « Somme de » entendu « Somme 2 » par Whisper (small et medium) : non régénéré (aucune preuve
  d'une mauvaise prononciation, crédits plafonnés) ; textes anglais de la base d'exemple ; cellule Quantity surlignée
  0,3 s (réplique 5).

## 101. Création « Ranger et partager son travail dans Metabase » : aperçu sous-titré, point de vue non administrateur (10 décembre 2026)
- Demande : un aperçu **sans voix** (sous-titres seuls) avant toute génération ElevenLabs, pour valider le propos.
  Aucune vidéo existante ne couvrait les droits du point de vue d'un **utilisateur** (la vidéo « Groupes et
  autorisations » montre l'administrateur).
- **Sous-titres = tempo.** Sans voix, `plan.py` fixe la durée de chaque sous-titre (0,5 s + 1 s / 16,5 caractères,
  durée mini par ligne, 0,2 s d'écart) et écrit `temps.json` ; `motion.py` et `scenes.js` lisent les mêmes instants.
  Pour doubler ensuite : réécrire en répliques et recaler sur la voix (« voix d'abord »).
- **Prise non administrateur** : `config.utilisateur = {"admin": false, "groupes": ["Ventes"]}` suffit avec
  `nouvel_utilisateur.py`. Les droits de collection (graphe) sont posés par `preparer_donnees.py` ; « Tous les
  utilisateurs » doit être à **Aucun accès** partout, sinon le compte voit tout et la démonstration tombe.
- Ce qu'un non-administrateur voit réellement (0.65.9.1) : collection en **Voir** → pas de cases à cocher, menu
  « Ajouter aux favoris » / « Dupliquer » seulement, sélecteur « Sélectionner cette collection » grisé ; en **Gérer** →
  « Épingler ceci », « Déplacer », « Déplacer vers la corbeille » ; « Ajouter au tableau de bord » depuis une question
  perso ne propose **que** la collection personnelle ; déplacer une question dans un tableau de bord ouvre son mode
  édition (« Sauvegarder ») ; carte d'une collection interdite : « Désolé, vous n'avez pas l'autorisation de voir cette
  carte. » ; bouton « Part » → « Copier le lien » / « Exporter en PDF » (pas de lien public) ; bandeau d'abonnement
  « Les destinataires verront ces données exactement comme vous les voyez, quels que soient leurs droits. »
- Pièges de scénario : la salutation de l'accueil est **aléatoire** (« Salut, Camille », « Ça va, Camille ? ») → attendre
  `/Camille/` ; la fenêtre « Déplacer » a un titre différent depuis la page d'une question (« Où souhaitez-vous
  enregistrer ceci ? ») → viser `getByRole('dialog').last()` ; « Déplacer » est ambigu dans les menus → `exact: true` ;
  « To » / « Subject » du panneau d'abonnement ne sont pas traduits → remplacés à l'affichage.
- Le tirage `latest` de l'image a buté sur le quota (429) : la version épinglée `mirror.gcr.io/metabase/metabase:v0.65.9.1`
  est passée.

## 102. « Collections et droits Metabase : ranger et partager son travail » : de l'aperçu sous-titré à la voix, resserré (10 décembre 2026)
- Demande : passer l'aperçu sous-titré (§101, 4:30, 55 sous-titres, ≈ 3 640 caractères) en production doublée, resserrée à
  ≈ 3 min et ≤ 2 300 caractères de voix, avec un budget ElevenLabs serré (plafond 2 500 crédits, ne générer que si le reste
  dépasse texte + 4 000). Résultat : 32 répliques, **2 285 caractères (≈ 2 285 crédits), aucune régénération**, voix 2:52,
  vidéo habillée **2:58**, −16,4 LUFS. Ce qui a été gardé / fusionné / coupé est justifié dans
  `videos_fr_entreprise/_refontes/droits-utilisateur-collections/fiche.json` (coupés : motion « privé → partagé »,
  piège de la carte verrouillée, liens publics et export).
- **Un seul fichier source du texte** (`plan.py`) produit script, storyboard, sous-titres et `temps.json` ({id: [début,
  fin de voix, plan]}), en tempo estimé puis en tempo de la voix (`plan.py voix <clips>`, même règle que `voix_temps.py` :
  début = max(fin de la voix précédente + écart, début précédent + créneau des gestes)). Les ids restent stables : le
  motion design (`T('a6')`) et les gestes (`W('b4', /^menu/)`) suivent sans retouche ; les répliques fusionnées gardent
  des repères internes calculés (fraction d'une réplique) dans `motion.py`.
- **Débit réel de Clémence ≈ 16 caractères/s** sur des répliques courtes (estimé 14,5) : la vidéo a perdu 8 s ; elles ont
  été rendues en aérant les enchaînements (0,6 s ; 1,2 s entre motion et écran), à 0 crédit. Estimer à 16 car./s.
- **Gestes plus nombreux que la diction** (règle 7 : ≥ 1 s par clic) : silences insérés dans les clips payés, dans un
  silence mesuré (enveloppe < −55 dB, `pauses.py`, idempotent depuis les clips générés). La fenêtre « Déplacer » ouverte
  depuis une question perso exige « Collections » avant « Équipe Ventes » : 1,8 s de silence après « elle la déplace dans ».
- **Whisper rattache un silence inséré au mot suivant** (« équipe » daté 1,9 s trop tôt, le clic partait avant le mot) ;
  une correction générique « mot > 0,8 s » décale à tort les fins de phrase. Correction exacte : un mot qui commence dans
  un silence connu (positions de `pauses.PAUSES` + `temps.json`, tolérance 0,2 s) est recalé à sa fin (`mots.py`).
- **Menu « … » ouvert puis clic dans la barre latérale** : Metabase ferme le menu ET ouvre la collection d'un seul clic ;
  plus besoin d'Échap, et le long trajet (≈ 1,3 s) peut commencer pendant le dernier mot de la réplique précédente.
- Zooms calés sur les mots (`motion.py montage_live`, même règle `W` que `scenes.js`) : recalculés à chaque recalage de
  voix, jamais à la main. Vignette de miniature imposée (`--vignette`) : le choix automatique tombait sur une fenêtre
  modale assombrie.

## 103. Ouverture en motion design ajoutée à une vidéo livrée : « Visualiser autrement » (Débutant 18, 11 décembre 2026)

**Demande** : on ne comprenait pas l'intérêt de « Visualiser autrement ». Ouverture motion de 24 s (une question,
plusieurs publics ; seule la carte change ; une seule source) + léger remontage, sans nouvelle prise :
`projets/une-question-plusieurs-vues/motion/` (`RAPPORT.md`). 6 répliques, 382 caractères, vidéo 1:03 → 1:23.

- **Vérifier chaque argument dans l'interface avant de l'écrire** (`motion/verif/`) : la doc ne dit que « les réglages
  de visualisation d'une carte n'affectent que cette carte ». Prouvé par l'API après un vrai passage dans l'interface :
  question identique (`display`, requête, réglages), nombre de questions inchangé (y compris après « Dupliquer » une
  carte : nouvelle carte, même question), carte de l'autre tableau de bord intacte (`visualization: null`), et la carte
  « Visualiser autrement » **suit la question** (filtre posé sur la question → la carte n'affiche plus qu'une catégorie).
  En 0.65.9, `/api/card/:id` rend la requête en MBQL 5 (`stages`) : pour la modifier par l'API, renvoyer une requête
  au format classique (`type: query`, `query: {source-table, breakout, filter}`), acceptée telle quelle.
- **Cible à vérifier sur la branche parente à jour** : la consigne visait l'Intermédiaire 15, retirée entre-temps (sa
  1re partie était devenue Débutant 18). Question posée au parent avant toute génération ; les répliques de l'ouverture,
  écrites sans référence à une vidéo précise, ont servi telles quelles.
- **Pas de version non habillée dans git** (livraison habillée directement depuis `travail/`) : prendre le contenu de
  la vidéo habillée entre 2,50 s (RETEX §93) et le début de la fin animée (coupe d'habillage + 2,5 s), comme source
  de `remonter.py`, puis rehabiller la remontée (`habiller.py --mode remplacer --coupe`, `ajouter_fin.py --depuis-carte`).
- **Animation sans fondu de sortie interne** : `remonter.py` fait le fondu enchaîné vers la démonstration ; un fondu
  vers un fond vide avant le raccord donnait un « trou ». Rendu image par image (`window.render(t)` dans un SVG,
  capture Playwright → `ffmpeg image2pipe`) : 24 s en ≈ 1 min, minutage injecté depuis `timeline.json` (débuts des
  répliques + mots-clés Whisper).
- **Niveau des répliques nouvelles** : le calage automatique de `remonter.py` (sur la parole conservée) laissait
  l'ouverture à −17,8 LUFS contre −16,4 pour la démo (clips ElevenLabs plus dynamiques) : mesurer par section
  (`ebur128` sur `-ss/-to`) et corriger par `gain` dans `montage.json` (×1,17 ; ×1,15 pour la transition).
- **Compteur ElevenLabs partagé** : une autre session puisait dans le même compte ; l'écart du compteur (+1 320) ne
  mesure pas la consommation de la tâche : compter les caractères envoyés.
## 104. Débutant 19 allongée : les 4 types de filtres restants démontrés, sans rien couper (11 décembre 2026)

« Filtres de tableau de bord Metabase : créer, relier et configurer » (7:04, habillée) → « … : les 7 types, créer et
relier » (8:33). Sous-projet et rapport : `projets/filtres-tableau-de-bord-section-regroupement/types/` (`RAPPORT.md`).
Prise nouvelle de 80 s (Emplacement, Nombre, Booléen, ID) + diapositive des 7 types, posées après la démo « Regroupement
temporel » ; miniature d'ouverture remplacée. 10 répliques, 667 caractères envoyés (dont 70 rejetés).

| Rôle | Modèle, effort | Production |
|---|---|---|
| Chef d'orchestre | Opus 5.5 (effort de la session) | données, diapositive, miniature, voix, prise, retouches, montage, contrôles |
| Scénario | Opus 5.5, `xhigh` | `scenes.js` (4 démos, 40 clics), `caler_T.py` à contraintes, `PLAN.md` (≈ 58 min, 495 k tokens) |
| Traducteur voyant | Opus 5.5, `high` | 9 répliques revues à l'écran + celle de la diapositive, 0 bloquant (4 min) |
| QA indépendante | Opus 5.5, `high` | 0 bloquant, 2 à corriger, 6 mineurs (18 min, 278 k tokens) |

- **Partir de la dernière image de la section** : données `preparer_donnees.py` = état exact de fin de section (filtre
  relié par API, valeur « Année » passée par l'URL de départ `?regroupement_temporel=year`, compte neuf) ; écart nul au
  raccord dès la 7ᵉ image. Les 6 premières images d'une prise montrent le curseur à sa position d'avant `moveTo` (et le
  survol d'une carte) : entrer dans la prise à 0,2 s avec `geler_avant: 0.2` (`remonter.py`), voix inchangées.
- **Une carte nouvelle sans toucher aux images d'avant** : la carte booléenne est posée sous les cartes visibles en fin de
  section (rangée 28) ; on défile jusqu'à elle dans la prise.
- **Les écarts minimaux de `caler_T.py` mesurés en `--debug` sont trop courts à l'enregistrement** : 1,15 s entre deux clics
  ne laisse pas la place au trajet (0,6-0,8 s) + arrêt (0,4 s) + chargement réel, la prise prend du retard (20 s à la fin)
  et le recalage comprime les trajets (×1,25 à ×2,5). Rattrapé par `proposer_ralentis.py --recomposer` +
  `figer_ralentir.py` (+9,4 s), voix replacées par la correspondance `Carte.M` de `figer_ralentir.py` en gardant l'écart de
  chaque réplique à son geste d'ancrage. Pour une prochaine prise : écart ≥ trajet + 0,4 + 0,3 s par clic. Une 2ᵉ passe
  de `proposer_ralentis.py` sur la vidéo ralentie relève des fragments de 100-240 px : artefact des images répétées.
- **`remonter.py` assombrissait les passages prérendus d'≈ 2 niveaux** (fond 239 → 237) : la conversion YUV → BGR → YUV
  passait par les drapeaux swscale par défaut (et par ceux du filtre `scale=…:flags=lanczos`, qui fait aussi la conversion
  de format). Corrigé de façon générique : `accurate_rnd+full_chroma_int` sur le filtre `scale` et `-sws_flags` des deux
  côtés ; les passages repris d'une vidéo livrée restent identiques à 0,13/255 près.
- **Images de chargement** : `sans_squelettes.py` remplace les images entre le 1er changement et la 1re image stable après
  chaque clic qui recharge les cartes (16 images) ; le rechargement d'une seule carte (Booléen) passe sous le seuil de
  détection : `--plages` à la main (relevé par la QA).
- **Niveau des répliques nouvelles** : calées par `remonter.py` sur la médiane « parole » des passages gardés, elles sont
  ressorties ≈ 1,5 LU sous les répliques existantes (−17,4 contre −15,9 LUFS par réplique) alors que le niveau global
  restait à −16,4 LUFS : mesurer en LUFS **par réplique**, pas seulement le global ni le RMS des fenêtres fortes.
- **Premier mot** : « Booléen » en tête de réplique entendu « D'où les uns » (Whisper medium, clip brut comme rogné) ;
  réécrit « Avec « Booléen », … » (reconnu « Boulé 1 », comme dans la section validée) : 70 caractères perdus. Ne pas
  ouvrir une réplique par un mot à plosive initiale (déjà vu « Pilotage », §97 « Couper une vidéo livrée en deux »).
- `mots_clips.py` (générique pour un sous-projet) : bornes de parole par fenêtres de 10 ms en ignorant les bruits isolés
  < 40 ms (claquements de fin de clip), clip utile rogné, mots horodatés Whisper medium avec 1 s de silence devant.
## 105. Refonte didactique de l'Intermédiaire 05 : « Jointures Metabase : relier plusieurs tables et choisir le bon type » (11 décembre 2026)

**Demande** : s'éloigner de la vidéo officielle « From XLOOKUP to database joins » (plus de RECHERCHEX ni de tableur) ;
ouverture en motion design sur le **pourquoi** (données réparties entre plusieurs outils), le **comment** comme un
concept (clé commune, lignes mises en correspondance, colonnes ramenées), une démo Metabase qui montre des colonnes de
deux tables dans une même question et un calcul impossible sans jointure ; garder l'explication et la démo des types
(9 décembre) ; refaire tous les motion designs au style récent ; nouveau titre et miniature. Compléments en cours de
route : un schéma « bonne clé de jointure » et la fusion de l'Intermédiaire 6 (jointure sur une expression
personnalisée) en partie « Pour aller plus loin ». Projet : `projets/from-xlookup-to-database-joins/refonte/`
(README, RAPPORT). 5:38 → **4:56** (habillée).

| Rôle | Modèle, effort | Production |
|---|---|---|
| Chef d'orchestre | Opus 5.5 (effort de la session) | plan, texte, données, motion design, scénario, 6 prises, montage, contrôles |
| Traducteur voyant | Opus 5.5, `high` | 5 répliques revues sur 20 (plosives initiales, « Éditeur » manquant, libellés cités), 0 bloquant (2 min 20) |
| QA indépendante | Opus 5.5, `high` | 0 bloquant, 4 à corriger, 10 mineurs (16 min) ; les 4 et 7 mineurs corrigés |

- **Voix d'abord, une seule source de temps** : `plan.py` pose les 27 morceaux de voix (dont 3 répliques coupées en deux
  au creux entre deux mots), les blocs repris (voix des types, démo des 4 types, Intermédiaire 6) et les gestes de la
  démo, puis écrit `temps.json` et `mots.json` (mots en temps final, voix reprises comprises). Le motion design
  (`rendre(t)` en temps final) et `scenes.js` lisent les mêmes fichiers : aucune dérive, et un changement de minutage
  se propage par un nouveau rendu des blocs. Les fondus de `remonter.py` décalent les segments suivants de 0,4 s : voix
  en temps local du segment (elles suivent).
- **Motion design refait sur une voix reprise** : la section des types (73 s de voix livrée, « notre LEFT JOIN » retiré
  par une coupe au creux, sans crédit) est réanimée au nouveau style avec les mots Whisper de la vidéo livrée ; badges,
  lignes et Venn tombent sur les mêmes mots qu'avant.
- **Écarts entre gestes calculés depuis les distances** : positions relevées en `--debug`, durée = distance à l'écran
  (zoom compris) / 700 px/s, écart minimal = trajet + arrêt + 0,15 s (+ chargement) ; les silences entre morceaux de
  voix s'allongent d'eux-mêmes. Courbe sinus (`ease_curseur`, générique) : pointe 1,57 × la moyenne au lieu de 3 ×.
- **Six prises pour la démo** : la 1re avait des trajets écrasés (page occupée après chaque clic, curseur non repeint) ;
  la 2e montrait la vraie cause restante : retard d'affichage constant de la capture (0,27 s, mesuré sur la capture
  brute par la 1re image où la zone du curseur bouge après chaque ancre de départ) ; un décalage `--t0` trop fort
  (0,45-0,5 s) aggravait le défaut. Prises 4-6 : corrections de la QA (survols sur les cellules, passage sous l'axe du
  graphique en trois segments pour que l'arc du moteur ne touche pas les barres). PIÈGES v96.
- **Base d'exemple préparée pour la pédagogie** : « ID produit » des deux côtés, sans clé étrangère (condition choisie à
  la main = la clé montrée), remappage et descriptions anglaises retirés, colonnes secondaires en « détails seulement ».
- **Reprise d'une vidéo d'un autre style** (Intermédiaire 6, cadre bleu de l'original, noms anglais) : gardée pour sa
  voix ; une carte « Pour aller plus loin » au style récent l'introduit, départ sur une image nette (le zoom de
  l'original est flou), fin de phrase précédente coupée par `muet`.
- **Budget voix** : 24 répliques, 1 961 caractères (plafond 2 000), une génération par réplique, aucune régénération ;
  Whisper `medium` hésite sur « identifiant commun » (« identifier en commun »), `large-v3` le reconnaît.
## 106. Ouverture « graphique combiné ou graphique complexe ? » ajoutée à l'Intermédiaire 16, nouveau titre (11 décembre 2026)

« Répartition et total sur un même graphique Metabase, sans SQL » (4:06) → « Graphique complexe dans Metabase : au-delà
du graphique combiné » (4:33) : ouverture motion design de 42 s, remontage sans nouvelle prise, rehabillage. Dossier et
rapport : `projets/combiner-series-sans-sql/complexe/` (`RAPPORT.md`). 8 répliques nouvelles, 786 caractères envoyés.

| Rôle | Modèle, effort | Production |
|---|---|---|
| Chef d'orchestre | Opus 5.5 (effort de la session) | vérifications, données, animation, voix, montage, habillage, contrôles |
| Recherche documentaire | sous-agent web-fetch | citations de 3 pages de la documentation Metabase |
| QA indépendante | Opus 5.5, `high` | 1 bloquant, 3 à corriger, 9 mineurs (≈ 9 min) ; tous traités |

- **Vraies données dans l'animation** : `/api/dataset` en MBQL (la base d'exemple 0.65.9 est en SQLite : `month()`
  n'existe pas en SQL natif ; le MBQL donne directement les valeurs de l'éditeur). La même requête par mois ET catégorie
  prouve l'argument « le total ne s'additionne pas » (405 clients additionnés pour 360).
- **Libellés de l'animation vérifiés dans les captures** `--debug --explore` (`grep -F` dans les `.aria.yml`). La
  prise d'exploration échouait sur « Nous sommes un peu perdus » : `config.start` (`/dashboard/6`) d'une autre instance ;
  `--start /dashboard/<ids.dash>`.
- **Mot mal entendu en fin de clip** (« toutes ses métriques » → « toutes symétriques » pour Whisper medium, large-v3 et
  small) : garder la 1re phrase du clip payé, coupée au creux d'énergie entre deux phrases, et ne régénérer que la fin
  reformulée (69 caractères au lieu de 110). `voix_clips.py` assemble les deux morceaux avec 0,4 s de silence.
- **Couper une réplique sur un raccord où le curseur revient au même endroit** : la fin de la réplique 7 a été retirée
  entre deux instants où le curseur survole la même pastille (36,2 s et 42,2 s) : coupe invisible ; le mot final est
  tenu sur l'image figée (`geler_apres` + `son_gel`). Chercher ces positions communes à 5 i/s avant de couper.
- **Fin d'un segment repris = avant le 1er phonème de la réplique retirée**, pas « dans le silence à peu près » :
  `tdb` s'arrêtait 0,5 s après le début de « J'aimerais… », entendu sous la réplique nouvelle (QA, bloquant). Vérifier
  chaque fin de segment sur `mots.json` de la voix d'origine.
- **Pas de fondu entre deux moments d'une même page où seul le curseur a bougé** : le fondu montre deux curseurs ; une
  coupe franche se lit comme un geste rapide.
- **Miniature** : changer seulement le titre ne fait pas une « nouvelle miniature » (QA) ; prendre la vignette dans
  l'ouverture quand elle résume la différence annoncée (`habiller.py --vignette` accepte un instant de l'ouverture).
- **Silence d'origine > 4 s** pendant un geste muet : le ramener en retirant 0,8 s d'une image parfaitement fixe
  (écart image à image nul), coupe franche entre deux images identiques.
## 107. Recentrer une vidéo coupée en deux : retirer une partie, ouverture motion, renuméroter sans crédit (11 décembre 2026)

Intermédiaire 17 « Explorer et filtrer un tableau de bord Metabase » (5:30) → « Filtrage croisé et filtres liés dans un
tableau de bord Metabase » (4:33) : exploration au clic retirée (côté lecture, doublon du Débutant), ouverture motion de
31 s, résumé recoupé, nouveau titre et nouvelle miniature, sans nouvelle prise :
`projets/interactive-dashboards-in-depth/filtrage_croise/` (`RAPPORT.md`). 5 répliques, 592 caractères.

- **Renuméroter avec la voix d'origine** : la partie retirée commençait par « Première fonction, … » ; sa tête, coupée dans
  la pause après « fonction, », est greffée devant « le filtrage croisé… » (ancienne fonction 2), et la tête « Deuxième
  fonction, » de celle-ci devant « les filtres liés… » (ancienne fonction 3). Même voix, même prise, même intonation de
  virgule : Whisper entend « Première fonction, le filtrage croisé. ». **0 crédit**, au lieu de générer « Première
  étape : ». Coupes recalées au minimum d'énergie (10 ms, ± 0,12 s) autour de la pause relevée par Whisper.
- **Couper un élément d'une énumération** de la voix d'origine (« En résumé. L'exploration, le filtrage croisé et les
  filtres liés… ») : garder « En résumé. » et reprendre à « le filtrage croisé » ; la liste de deux éléments reste naturelle.
- **Vérifier OÙ se fait chaque réglage avant d'écrire « en mode édition »** : comportement au clic et filtres liés, oui
  (crayon) ; « Appliquer automatiquement les filtres », non (tableau de bord affiché, menu … → « Modifier les paramètres »,
  doc *filters* : « not in edit mode »). Le texte de l'ouverture dit « en mode édition » avant le bonus, pour les deux
  réglages principaux seulement. Libellé du bandeau vérifié au pluriel par un script Playwright (`verif/appliquer.js`) :
  « 2 filtres modifiés ».
- **Chiffres réels dans une animation** : requêtes natives sur la base d'exemple par `/api/dataset` ; c'est du **SQLite**
  (`strftime('%Y-%m', created_at)`, pas `extract` ni `month()`) ; même fenêtre que les questions (12 mois précédents) :
  les KPI de la démo (189 594, Gizmo 43 597 / 783 / 55,68, TX 13 843…) se retrouvent à l'unité.
- **Glossaire `--ecran`** : un libellé cité entre guillemets est bloquant s'il n'apparaît à l'écran qu'avec un complément
  (« Comportement au clic pour Chiffre d'affaires par catégorie ») : l'écrire comme nom commun, sans guillemets.
- **Vidéo intégrée ≠ livraison** : la version intégrée avait reçu ensuite la fin animée commune (`ajouter_fin.py
  --depuis-carte`) ; la chercher sur les branches récentes (pas forcément `main`), comparer image par image au contenu
  non habillé (décalage 2,5 s), et refaire la même chaîne : `habiller.py --mode contenu` puis `ajouter_fin.py --depuis-carte`.
- **Environnement** : `faster_whisper` récent plante au décodage (`av.open() … metadata_errors`) avec la version d'`av`
  installée : décoder avec ffmpeg en float32 16 kHz et passer le tableau numpy à `transcribe`.
- **Fondu de sortie d'un extrait par `areverse,afade=t=in,areverse`** : mettre `-t` **avant** `-i` (option d'entrée). Placé
  après `-i`, `-t` est une option de sortie : `areverse` porte sur toute la fin du fichier source et le « fondu de sortie »
  tombe hors du clip, qui finit net, sur un échantillon non nul (claquement de −28 dBFS sur 4 ms relevé par la QA en fin de
  deux répliques ElevenLabs). Le même défaut existe dans `../en_deux/monter.py` (sans effet visible : coupes dans du
  silence). Contrôle simple : crête de la dernière milliseconde de chaque clip ≈ 0.
- **Syllabe finale étouffée dans une génération** (« …d'un coup », 15-20 dB sous la phrase) : la relever (+9 dB) à
  partir d'un silence d'occlusion (/k/), où le saut de gain est inaudible, plutôt que de régénérer.
- **QA indépendante** (Opus, high) : 0 bloquant ; ses deux « à corriger » (un mot du résumé d'origine qui renvoyait à la
  partie retirée, le claquement ci-dessus) et 5 mineurs corrigés en un rendu, sans synthèse, animation non re-rendue
  (`timeline.json` gelé, clips raccourcis de 15 ms seulement).
- Compteur ElevenLabs : +260 affichés pour 592 caractères envoyés (mise à jour différée) : compter les caractères envoyés.
## 108. Avancé 01 : tout le motion design refait sans toucher à la voix ni aux plans Metabase (11 décembre 2026)

Demande : « la voix est parfaite, le motion design horrible ». Dossier et rapport :
`projets/how-metabase-works-with-your-database/motion2/` (`RAPPORT.md`, `qa/QA.md`, `qa/QA_v3.md`). 11 plans, 303,9 s
refaits sur 426,97 s ; 0 crédit ElevenLabs ; durée, titre et miniature inchangés.

- **Relever les plans à remplacer sur la vidéo habillée** : luminance moyenne image par image (96×54) ; schéma sombre ≈ 23,
  Metabase ≈ 245, coupes franches → bornes exactes en images (`plans.json`). Chercher aussi les **incrustations dans les
  plans filmés** (ici une mascotte posée sur l'éditeur SQL zoomé, et encore visible pendant un dézoom) : elles sont du
  motion design et se remplacent avec le plan voisin.
- **Une seule page SVG, temps absolu de la vidéo habillée** (`window.render(t)`) : chaque plan est rendu sur ses bornes
  (même nombre d'images) ; les instants des mots (Whisper medium) sont écrits en clair dans le code (objet `W`) ; un seul
  schéma persistant se construit d'un plan à l'autre, ce qui garde la continuité malgré les coupes vers Metabase.
  Rendu Playwright → ffmpeg ≈ 12 i/s par navigateur, 3 en parallèle (`rendre_plans.sh`).
- **Pas de rehabillage** : les deux fondus d'habillage sont reconstruits dans le rendu (miniature = PNG d'une image de
  la vidéo, xfade linéaire de 12 images ; dernière image tenue, fondue vers les images 1-11 de
  `outils/montage/fin/fin_logo_metabase.mp4`, aligné à l'image près par écart au clip).
- **Assemblage sans dérive** : un seul graphe ffmpeg en YUV (`trim` de la vidéo actuelle + plans, `concat`), son en
  `-c:a copy` → MD5 audio identique, LUFS identique, Whisper identique mot pour mot ; plans Metabase à ≤ 0,02 niveau.
  `remonter.py` inutile quand rien n'est coupé ni doublé.
- **Lisibilité, à fixer avant de dessiner** (retour de la session parente après le point d'étape, puis QA) : en
  1920×1080, ≥ 30 px pour tout libellé ou pastille (code compris), titres 52 px, marges ≈ 120 px ; regarder les images
  en pleine taille, pas en vignettes. La 1re version (pastilles à 19-22 px, schéma au centre) a dû être entièrement
  remise à l'échelle.
- **Pièges vus par la QA** (corrigés) : jetons animés qui passent sur les libellés fixes (estomper le libellé au
  passage, effacer le jeton avant l'arrivée, un chemin par sens) ; fiche de détail en surimpression sur un schéma
  seulement estompé (le masquer complètement) ; icône contradictoire (œil barré sur « voit ») ; flèche dont le sens
  change le propos ; idée dite pendant le plan Metabase mais « jouée » hors champ (barrer au retour, au mot) ; plan
  suivant une coupe dont le titre est encore en fondu (poser le titre avant la coupe) ; fondus enchaînés entre deux
  compositions (sortie puis entrée).
## 109. Correctifs du bloc SQL Avancé par remontage : carte de droits, renvoi, coupes de doublon (session D, 12 décembre 2026)

Avancé 02 « Éditeur SQL » (1:08 → 1:22) et ex-03 « Requêtes SQL / CTE » (6:57 → 6:19, rang final 04), **sans nouvelle
prise**, à partir des vidéos livrées (déjà habillées) : `projets/sql-ordre-cte-decoupage/correctifs/RAPPORT.md`. 6 répliques,
480 caractères ElevenLabs.

- **Remonter une vidéo déjà habillée sans la rehabiller** : quand le titre ne change pas, garder la miniature (le 1er
  segment part de 0) et, si la fin ne change pas, la fin animée (le dernier segment va jusqu'au bout) ; sinon finir sur la
  dernière carte et appeler `ajouter_fin.py`. Pas de double habillage, pas de passage par `habiller.py`.
- **`remonter.py` assombrissait les prérendus de ≈ 2,4 niveaux** (mesure image à image contre la source, moyenne RGB) :
  correctif de `claude/filtres-types` (7bb2161, drapeaux swscale `accurate_rnd+full_chroma_int`) repris tel quel ;
  écart ≤ 0,03 ensuite. À vérifier sur toute vidéo remontée avant ce correctif.
- **Les répliques nouvelles calées sur la voix d'origine dépassent la crête** (−0,2 dBFS mesuré : l'ancienne voix avait
  −4,5 dBFS de crête pour la même sonie) : passe finale `volume` + `alimiter` (limite 0,84) sur la piste, vidéo copiée.
- **Couper une construction pas à pas** (code tapé ligne par ligne) : figer la 1re image où la requête complète est écrite
  et pas encore exécutée, y poser une réplique « pont » (« J'ajoute… puis j'exécute »), rendre muette la fin de la phrase
  d'origine qui déborde (`muet`), puis laisser jouer l'exécution : la coupe tombe sur du code fixe, pas au milieu d'une frappe.
- **Couper la liste d'une diapositive cumulative** : fondu de la diapositive vide (titre seul) vers la diapositive complète ;
  les éléments apparaissent ensemble, aucun saut.
- **Glossaire sur des cartes nouvelles sans prise** : `--ecran` lit des `*.aria.yml` ; un script Playwright qui ouvre les
  écrans cités et écrit `page.locator('body').ariaSnapshot()` suffit. Un titre de vidéo cité entre « » est pris pour un
  libellé d'interface (bloquant « introuvable à l'écran ») : l'écrire sans guillemets dans la réplique.
- **Faits** : en 0.65.9.4 le niveau SQL s'appelle « Constructeur de requêtes et natif » (la consigne disait « Éditeur de
  requêtes et SQL natif ») ; le piège « une table Bloquée cache toutes les questions SQL de la base » est documenté mais
  « Bloqué » n'existe qu'en Pro et Enterprise (l'édition libre n'a pas la colonne « Voir les données ») : le dire.
## 110. Création « Les briques du SQL dans Metabase : WHERE, GROUP BY, JOIN, CASE WHEN » (Avancé 03 proposé, 12 décembre 2026)

Session A du chantier « bloc SQL de l'Avancé » (6 sessions parallèles, branche `claude/sql-briques`). Projet
`projets/sql-briques/` ; livraison, rapport et fiche dans `projets/sql-briques/livraison/` (rien dans
`videos_fr_entreprise/`). Metabase **0.65.9.4**, base d'exemple SQLite d'origine (majuscules, comme l'Avancé 02), 3:46,
28 répliques, **2 835 caractères** ElevenLabs (28 + 1 régénérée après la QA), motion design rendu image par image et
démos réelles de l'éditeur SQL calées sur les mots (chaîne de `what-is-a-metric/refonte`, §83).

- **Grossir l'interface plutôt que zoomer** : prise en **1024×576 CSS, dpr 2,34375** (capture 2400×1350 inchangée) :
  tout est 1,25 fois plus grand qu'en 1280×720, le code SQL fait ≈ 24 px à la sortie sans zoom (≈ 28 px avec un zoom
  ×1,13 de point fixe (80, 576) qui garde à la fois le titre « Nouvelle question » entier et le compteur de lignes du pied).
  Barre de Chrome 87 × 2,34 = 204 px : **Xvfb 2400×1600**. Les entrées et sorties de zoom sont posées sous les plans
  animés (invisibles).
- **Éditeur SQL moins haut** : poignée `.react-resizable-handle` tirée de y 424 à 300 à chaque ouverture (hors champ) :
  ~6 lignes de résultat au lieu de 2 à ce format.
- **Metabase n'affiche que 2 000 lignes** (« Affichage des 2 000 premières lignes ») : un total dit à l'oral doit venir
  d'une requête de moins de 2 000 lignes (jointure faite sur PRODUCTS / REVIEWS : 1 112 → 1 136 → 24, et non PEOPLE /
  ORDERS : 19 514), sinon passer par `COUNT(*)`. Traduction 0.65.9.4 défectueuse « Affichage des 2 000 lignes premiers »
  et « C''est ici… » corrigées à l'affichage (nœuds de texte, `MutationObserver`).
- **Démo qui se vérifie elle-même** : après chaque étape, `verifier()` compare le SQL de l'éditeur au texte attendu et
  `executer(t, /51 lignes/)` le compteur à la valeur que la voix va dire : une prise ne peut pas afficher un autre chiffre.
- **Pointeur qui cache le code** : après un clic dans l'éditeur (fin de ligne, sélection), le pointeur s'écarte à droite
  (`ecarter`, x ≥ 600, + 24 px) ; un survol « montrer un mot » se pose **juste à droite** du mot (`posTexte` →
  `x1 + 3`, mi-hauteur), jamais dessus. Ne pas laisser le pointeur sur un en-tête de colonne des résultats : infobulle
  « Aucune description / Aucun type spécial » (QA).
- **Prononciation (eleven_v4, Clémence)** : `IN` seul est lu « un » (Whisper medium « un », large-v3 « 1 ») ;
  `texte_oral` « inne, » → reconnu « IN » par les deux modèles. « REVIEWS point ID IS NULL » : IS entendu « est »
  (laissé, le code est tapé à l'écran). SELECT, WHERE, AND, OR, LIKE, NULL, GROUP BY, COUNT, SUM, AVG, INNER/LEFT JOIN,
  CASE WHEN, ELSE, END : bien lus tels quels.
- **Whisper saute une fin de réplique** sur le fichier long (la 22) : `voix_temps.py mots … <clips>` retranscrit seul le
  clip d'une réplique dont moins de 70 % des mots sont retrouvés et remplace ses mots dans `mots.json`.
- **Silences insérés sans crédit** (`coupures.json`, à une ponctuation) quand un résultat doit rester lisible au milieu
  d'une réplique (« Il faut IS NULL, ‖ ou IS NOT NULL ») ou qu'une frappe est plus longue que la phrase.
- **Titre ≤ 70 caractères** (`controles.py`) : le titre proposé (74) a été ramené à « … : WHERE, GROUP BY, JOIN, CASE WHEN ».
- QA indépendante (Opus, `high`, 14 min, 311 k jetons) : 0 bloquant, 3 à corriger (infobulle de colonne, « IN » lu
  « un », pointeur sur le code tapé), 12 mineurs ; corrigés par une régénération (77 caractères) et une prise de plus.
- Aucun fichier de `outils/` modifié ; `i18n/metabase-v0.65.9.4/` ajouté (lien `i18n/actuel` laissé en place).
## 111. Fusion de deux vidéos livrées par remontage : Avancé 05 « Filtres de champ et regroupement temporel » (12 décembre 2026)

Session C1 du chantier « bloc SQL de la playlist Avancé » : ex-06 (filtres de champ, 7:05) + ex-07 (regroupement temporel,
1:05) → une vidéo de 8:24, **sans nouvelle prise** ; détail dans
[`projets/field-filters-smart-filters-for-sql-questions/fusion/RAPPORT.md`](../projets/field-filters-smart-filters-for-sql-questions/fusion/RAPPORT.md).
8 répliques nouvelles (1 077 caractères, dont une régénération à texte changé et une correction d'erreur de fait), 4 cartes
et un encadré faits de captures réelles.

- **Repartir des vidéos livrées** (habillées) : contenu de 2,50 s au début du fondu de fin (écart image à image) ; la carte
  de titre brûlée dans l'image est remplacée par une **superposition** au même cadrage (zone de texte repeinte par
  interpolation ligne par ligne entre les fonds gauche et droit : une colonne copiée laissait un rectangle visible sous
  fort contraste, à cause de l'ombre de la capture).
- **Superposition à l'image 0** : `remonter.py` faisait apparaître toute superposition en fondu à partir de son début ; à 0,
  la 1re image (celle que `habiller.py` fige pendant son fondu d'entrée de 0,4 s) montrait encore l'ancien titre. Un début
  négatif est refusé par ffmpeg (« Numerical result out of range »). Correctif générique : pas de fondu d'entrée quand la
  superposition commence à 0. Et enchaîner rendu et finition par `&&` : la finition avait tourné sur l'ancien rendu.
- **Deux vidéos filmées sur des fonds différents** (bleu uni #58A2E1 contre dégradé clair) : `recolorer.py` du projet remplace
  le fond image par image (pixels bleutés **reliés au bord**, ombre reportée par le facteur d'assombrissement b/221, bords
  anticrénelés par la part de bleu (b − r)/136) ; l'interface n'est jamais touchée parce qu'elle ne touche pas le bord.
  Résultat indiscernable d'une prise sur fond clair (contrôle : planche à 1 i/s, gros plans des coins de fenêtre).
- **Blancs hérités > 4 s** : coupes franches uniquement là où la voix se tait ET l'image est strictement fixe. Mesurer la
  fixité sur l'écart **maximal** entre deux images à 640×360 (< 8 niveaux), pas sur l'écart moyen à 192×108 : la moyenne
  ne voit ni la frappe de quelques lettres ni un curseur qui bouge (2 coupes ainsi « validées » sont tombées pendant une
  frappe et sur un saut de curseur de 600 px, relevés par la QA). Quand un blanc n'a aucune image fixe (frappe puis
  navigation), l'**accélérer** (image seule, ×1,75) plutôt que le couper.
- **Relire le fond des voix d'origine reprises** : l'ex-06 disait « Metabase insère une sous-requête… category =
  sous-requête », faux (`/api/dataset/native` montre une condition complète `("PRODUCTS"."CATEGORY" = 'Gizmo')`), et la
  fusion le rendait contradictoire avec une carte nouvelle. Remplacé par une réplique (dépassement de plafond accordé par le
  chef d'orchestre), image raccourcie sur l'écran d'erreur fixe.
- **Vérifier un fait d'interface par l'API** plutôt qu'à l'œil : `POST /api/dataset/native` rend le SQL que Metabase
  exécute (alias de table : `"PRODUCTS"."CATEGORY"` sans alias, `p.CATEGORY` avec ; regroupement temporel : la même date
  arrondie dans le SELECT et le GROUP BY). Le champ du template tag est `"alias"`.
- **Texte d'erreur trop petit dans une capture** : garder la capture (preuve) pour le titre, recopier le message réel en
  grand (≥ 30 px) dessous ; idem pour un tableau de résultat.
- **Une homophonie se détecte à plusieurs modèles** : « lignes » entendu « limes » par small et medium, « lignes » par
  large-v3. Plutôt que de relancer à l'identique, changer le texte (« fait un groupe par période », comme la carte).
- Piège de shell déjà noté (§97) et retombé dedans : `cd X && (…) &` ne change pas le dossier des commandes suivantes.
- `outils/montage/remonter.py` : correctif couleur générique de `claude/filtres-types` repris (conversions YUV ↔ BGR exactes).
## 112. Fusion de deux vidéos livrées par remontage, fond recoloré et carte récapitulative re-rendue (Avancé 06, 12 décembre 2026)

Session C2 du chantier « bloc SQL de l'Avancé » : ex-04 « Paramètres SQL » (7:28) + ex-05 « Variable à plusieurs
valeurs avec IN » (1:10) → « Paramètres SQL simples dans Metabase : listes, filtres facultatifs, IN » (7:53), sans
nouvelle prise. Rapport : [`projets/sql-parameters-and-filters/fusion/RAPPORT.md`](../projets/sql-parameters-and-filters/fusion/RAPPORT.md).
7 répliques nouvelles, 726 caractères (dont 62 après la QA : « Metabase a deux types de variables SQL » de la 04 était faux, 7 types dans la liste). (Numéro provisoire : renuméroter à la fusion, §92.)

- **`outils/montage/remonter.py` repris de `claude/filtres-types`** (générique, déjà décrit au §104) :
  option `son_avant` et conversions YUV ↔ BGR exactes (`accurate_rnd+full_chroma_int`), sans quoi les passages
  prérendus sortent ≈ 2 niveaux plus sombres que les autres.
- **Partir des vidéos livrées habillées** : contenu à partir de 2,5 s (miniature 2,1 s + fondu 0,4 s), et s'arrêter
  avant la carte de fin ; `habiller.py --mode contenu` à la fin. Les retouches d'audit (trajets recomposés, gels) restent.
- **Remplacer une phrase sans toucher à l'image** : segment avec `son: true` + `muet` sur la phrase d'origine + `voix` à
  l'instant voulu. Quand la phrase nouvelle est plus courte, retirer des secondes d'**image fixe** (écart d'image ≤ 0,2
  niveau entre les deux bords, mesuré à 10 i/s en 192×108) plutôt que laisser un blanc de plus de 4 s ; même méthode
  pour les blancs hérités.
- **Vidéo d'une autre série au fond différent** (bleu uni des « New in Metabase ») : `fusion/recolorer.py`. Fond = pixels
  bleus **connectés au bord** en composantes de plus de 20 000 px : le bleu des boutons Metabase (#509EE3) est presque
  celui du fond (#4C99E1), mais un bouton coupé par le bord d'une vue zoomée fait moins de 20 000 px. Anneau de 3 px :
  part de bleu par projection sur le segment bleu → blanc du cadre, et pixel « encore nettement bleu » (B − R > 60 :
  ombre bleue foncée sous la fenêtre, sous-échantillonnage 4:2:0) traité comme fond, sinon liseré beige. Ombre portée
  reproduite d'après `composer.py` (rectangle flou σ 36 px, décalé de 14 px, 16 %). Contrôle : chercher dans la sortie
  les images où du bleu touche encore le bord et les regarder (ici 124, toutes des boutons).
- **Ajouter une ligne à une carte d'animation d'origine** : reprendre son HTML (mêmes styles), rendre **chaque couche**
  en PNG transparent avec Playwright (`omitBackground` ne suffit pas : le dégradé est posé sur `html` ET `body`, il faut
  le retirer des deux, sinon chaque couche est opaque et seule la dernière se voit), composer les apparitions image par
  image en Python (opacité + montée, mêmes courbes que le CSS), images fixes mises en cache (9 min → 40 s). Échelle,
  cadrage et couleur calés sur l'image d'origine : recherche du rognage au pixel, puis correction par canal ajustée sur
  les aplats **et** l'intérieur du texte (les aplats seuls couvrent 225-255 et donnent une pente absurde de 0,49).
- **Fait Metabase invérifiable = phrase coupée** : « la date du jour comme valeur par défaut » d'une variable Date simple
  n'existe pas dans l'interface v0.65.9.4 (calendrier à date fixe seulement). Capture gardée dans `fusion/preuves/`.
- **Écran pour le glossaire sans scénario** : `fusion/ecran.js` (question SQL ad hoc ouverte par URL `#base64`, clic sur
  l'icône `variable icon`, `ariaSnapshot()`), sur une instance neuve : 155 libellés, assez pour `--ecran`.
## 113. Avancé 07 « Relier un filtre de tableau de bord à une question SQL » allégée + section regroupement temporel (session C3, 12 décembre 2026)

Numéro provisoire (sessions parallèles du bloc SQL, renumérotation à l'intégration, §92). Rapport :
`projets/how-to-set-up-dashboard-filters-for-sql-queries/allegee/RAPPORT.md`. Remontage de la livrée (6:39 → 5:17)
avec l’introduction remplacée par un rappel de 16 s, 7 temps morts figés retirés, et une section filmée sur Metabase
v0.65.9.4 (même cadre que la prise d’origine en 0.65.6.2). 18 répliques nouvelles, 1 350 caractères (plafond relevé en cours de route), aucune relance ; QA indépendante en trois passes.

- **Filtre de tableau de bord « Regroupement temporel » relié à une variable SQL de même type, mais vide** : Metabase
  envoie `value: null` et la variable rend la **colonne brute** (une ligne par commande ; courbe plate à 1, dates à la
  minute) ; la valeur par défaut de la variable dans la question n'est pas appliquée (elle l'est si le paramètre est
  absent). Donner une « Valeur par défaut » au filtre du tableau de bord. Vérifié à l'écran et par l'API
  (`POST /api/dashboard/:id/dashcard/:dc/card/:c/query`).
- **Remonter une vidéo livrée en gardant ses démos** : couper un temps mort seulement là où l'image est figée au pixel près
  (écart image à image en pleine résolution, seuil 25 niveaux, ≤ 12 pixels tolérés pour le caret) ; à 96×54 ou 192×108,
  un curseur qui glisse lentement passe pour une image fixe (4 coupes candidates sur 8 l'auraient montré sautant). Couper
  entre deux images du même état du caret (il bascule toutes les 0,6 s).
- **Blancs > 4 s hérités sur des gestes continus** (ralentis par un audit pour la lisibilité) : ni coupe ni accélération ;
  une réplique courte qui dit ce qu'on voit (« Je sauvegarde, puis j'ouvre le filtre. », 38 car.). Occasion d'expliquer un
  comportement montré mais tu (« Ce changement déconnecte la carte : je la relie… »).
- **Ouvrir sur une carte animée d'origine dont les éléments apparaissent à des instants fixes** : la tenir (geler_apres
  du titre seul) et poser la réplique pour que chaque nom tombe sur l'apparition de sa carte, la réplique commençant dans
  le segment précédent. Démarrer la démo suivante **après** la transition de sortie propre à la source (sinon titre
  dédoublé pendant le fondu).
- **Diapositive nouvelle dans le style d'une animation d'origine** : reprendre sa feuille de style (`anim.html`), la rendre
  à la même échelle que dans la vidéo livrée (mesurée sur les bords des cartes : 1 px CSS = 1,147 px, décalage −14 px),
  avec le Playwright de Node (pas de module Python dans le conteneur).
- **`habiller.py --mode contenu` figeait une image trop tôt** : la dernière « action » n'était détectée que par l'écart
  d'une image à la suivante (> 0,4 à 96×54) ; le fondu lent d'une puce du récapitulatif passait dessous, et la fin de
  l'animation disparaissait de l'image figée. **Correctif générique** : l'image figée ne commence pas avant la dernière
  image qui diffère de l'image finale (> 0,25) + 0,5 s (`derniere_difference` dans l'analyse). Contrôler la planche
  d'habillage : « dernière image utile » doit être la vraie dernière image.
- **`moteur.js`** : `M.cur` expose la position connue du curseur (durée de trajet proportionnelle à la distance, §89,
  calculable dans le scénario). **`remonter.py`** : correctif couleur de `claude/filtres-types` (§104) repris tel quel ;
  superposition qui commence à 0 désormais opaque dès la 1re image (un fondu d'entrée à un instant négatif faisait échouer
  ffmpeg : « Numerical result out of range ») — utile pour corriger un texte incrusté d'une vidéo livrée dès son ouverture.
- **Corriger un titre incrusté d'une animation d'origine sans la refaire** : rendre le même titre avec la même feuille de
  style, n'en garder qu'une bande RGBA (fondue sur 12 px) et compenser l'écart de couleur de la vidéo livrée (ici
  −1,7 niveau, ancienne conversion YUV) : bande invisible (écart résiduel 0,8 niveau).
- **Corriger un mot de la voix d'origine avec 13 caractères** : « Deux types » → « Deux façons : », une génération
  greffée à deux endroits (intro et récapitulatif) entre deux silences. Un mot initial à plosive peut être mal reconnu
  isolé (« De façon ») et juste en contexte : juger en contexte, et comparer le spectre de la voyelle à un mot connu de la
  même voix. Une greffe « Deux » d'un clip + « façons » d'un autre a été entendue « De toute façon » : à éviter.
- **Cohérence entre sessions parallèles** : deux alertes reçues (C1 : un filtre de champ marche aussi dans une CTE avec
  « Alias de table et de champ » ; C2 : « deux types de variables » est faux). Toutes deux portaient sur des phrases de la
  voix d'origine **gardées sans les relire comme du contenu neuf** : en remontage, relire chaque affirmation conservée
  à la lumière des vidéos voisines refaites.
- Infobulle d'un sélecteur portant le même texte que lui (« Aucune valeur par défaut ») : en prise réelle seulement,
  `getByText(…).last()` visait l'infobulle. Préférer `.first()` (l'infobulle est un portail en fin de page).
- **Couper l'écriture d'une requête déjà vue ailleurs** : reprendre au moment où la requête est terminée (variables
  réglées, juste avant « Je sauvegarde… »), tenir cette image (`geler_avant`) pendant une réplique de raccord qui rappelle
  ce que la suite utilise (« reliés à leurs colonnes », « plan en texte »), puis laisser la voix d'origine reprendre.
  Les répliques posées dans un passage à `geler_avant` doivent en tenir compte (décalage ajouté dans `monter.py`).
  Finir un passage avant un dézoom de la source (sinon image floue dans le fondu). Tenir l'image jusqu'à la fin du
  raccord : si le geste suivant (vers « Sauvegarder ») part pendant la réplique, la fenêtre s'ouvre sur ses derniers mots.
- `i18n/` : glossaire v0.65.9.4 extrait dans son dossier, lien `i18n/actuel` laissé tel quel (sessions parallèles) et
  `--glossaire` passé explicitement à `glossaire.py`.
## 114. Refonte « Extraits SQL Metabase : écrire une fois, réutiliser partout » (Avancé, rang final 08, 12 décembre 2026)

Session B du chantier « bloc SQL de la playlist Avancé » (six sessions parallèles, aucune renumérotation : livraison dans
`projets/new-in-metabase-57-parameters-in-sql-snippets/refonte/`, `RAPPORT.md` et `fiche.json`). L'ancienne 09 ne montrait
que les paramètres dans un extrait : nouvelle vidéo de 2:54 (habillée) = motion design (36 s) + nouvelle prise Metabase 0.65.9.4
(78 s) + démo des paramètres reprise de la vidéo livrée avec sa voix (43 s) + carte de renvois (12 s). 23 répliques
nouvelles, 1 687 caractères envoyés à ElevenLabs. Deux passes de QA indépendante (bloquant de la 1ʳᵉ : icônes Metabot
visibles dans la partie reprise).

- **Clic droit sur une sélection → « Enregistrer comme extrait de code »** : la fenêtre est préremplie et, à la sauvegarde,
  la sélection est **remplacée par `{{snippet: nom}}`** dans l'éditeur. C'est le parcours le plus parlant pour une démo
  (« cette condition recopiée à la main devient un extrait »). L'icône en forme d'œil (« Prévisualiser la requête »)
  montre la requête substituée. Dossiers et droits d'extraits : Pro/Enterprise, absents de l'édition libre (non montrés).
- **CSP de Metabase** : `page.addStyleTag` est refusé (« Applying inline style violates … style-src »). Pour masquer des
  éléments (Metabot, « Explorer les résultats », entrée « Exploration IA » du menu « Nouveau », invite de génération
  `.cm-placeholder`), poser `element.style` dans un `MutationObserver` via `page.evaluate`.
- **`typeLines` du moteur appuie sur Échap après chaque ligne** (autocomplétion de l'éditeur SQL) : dans une fenêtre
  Mantine, Échap la **ferme**. Frappe dans une fenêtre = `keyboard.insertText` lettre par lettre, sans Échap.
- Un sélecteur `getByRole('dialog')` attrape aussi le **menu contextuel** de l'éditeur : filtrer les fenêtres sur la
  présence d'un bouton « Sauvegarder / Annuler / Fermer ».
- Après la modification d'un extrait, la question ouverte devient « Nouvelle question · Démarré depuis … » (plus de lien
  « Nos analyses » dans le fil d'Ariane) ; pour rouvrir la 1ʳᵉ question, la palette de recherche affiche ses **« Récents »**
  dès le clic (option du `listbox`), sans frappe ; la recherche tapée montrait des doublons de questions supprimées par
  l'API pendant les essais (index de recherche pas encore à jour).
- `composer.py` : un zoom a **7 éléments** `[a, b, c, d, cx, cy, facteur]` (un `null` en trop plante le rendu
  `K0 * None`) ; et `montage.fondu_fin` vaut par défaut `[durée − 2,9, durée − 2,1]` : une démo destinée au remontage
  finissait sur 2 s de fond vide. Mettre `"fondu_fin": [999, 1000]`.
- **Tempo donné par la voix, en temps local par partie** (`temps.json` motion / demo / renvoi) : gestes calés sur les mots
  (Whisper de la voix de la partie), une prise suffit après un passage `--debug` (retards ≤ 0,7 s). Latence de capture
  corrigée au rendu (`.t0` + 0,45 s, RETEX de la refonte Métriques).
- dpr 1,8 (échelle de la démo reprise) : 87 × 1,8 + 1 350 = 1 507 px > 1 488 → Xvfb `2400x1600`.
- **Reprise d'une vidéo livrée avec un passage muet de 4,8 s** (manipulation des widgets) : règle « pas de trou > 4 s »
  tenue en accélérant ce seul passage ×1,3 (segment prérendu `setpts`, coupes franches de part et d'autre) plutôt qu'en
  coupant dans le geste.
- Respirations aux jonctions : `geler_apres` 1,3 s sur la démo et 0,8 s sur la reprise pour garder ≥ 1,2 s entre la
  dernière parole d'une partie et la première de la suivante.
- `outils/montage/remonter.py` : correctif générique des conversions YUV ↔ BGR (`accurate_rnd+full_chroma_int`) repris
  **à l'identique** de `claude/filtres-types` (même diff, la fusion ne fera pas de conflit).
- **`remonter.py`, nouvelle option `gain` d'un segment** (générique) : gain du son conservé, appliqué **après** la mesure qui
  cale les répliques posées. Piège : le niveau de référence est la médiane des segments conservés mesurée après les
  coupures `muet` ; un segment presque entièrement muet (sa seule réplique remplacée) le faisait tomber de ~35 dB et
  toutes les voix posées devenaient inaudibles → mettre ce segment **sans son** plutôt qu'en `muet`.
- **Masquer l'IA d'une vidéo livrée qu'on remonte** : `masques` de `remonter.py` (colonne copiée depuis une ligne de fond) ;
  l'icône Metabot de la barre de l'éditeur **change de place** quand l'œil d'aperçu apparaît ou disparaît : plages
  relevées à 10 i/s (assombrissement de deux petites zones) et masque par plage, élargi de ±0,1 s.
- **Déplacer une réplique de la voix d'origine** (voix ≈ 3 s après le geste) : couper sa plage (`muet`), extraire le passage
  et le poser comme réplique, plus tôt. Vérifier la fin réelle de la parole (Whisper allonge le dernier mot de ~1 s) : le
  silence qui suit grandit d'autant, et la règle des 4 s limite le décalage.
- Glossaire officiel de la 0.65.9.4 extrait (`i18n/metabase-v0.65.9.4/`) ; le lien `i18n/actuel` n'a pas été déplacé
  (sessions parallèles) : `--glossaire i18n/metabase-v0.65.9.4/fr.json` passé explicitement.
## 115. Ouverture « pourquoi transformer » de l'Avancé 11 : motion design, remontage et habillage en un seul montage (11 décembre 2026)

« Transformations Metabase : créer, enchaîner, planifier, accélérer » (3:35) → 4:06 : ouverture motion design de 47 s
(modèle recalculé à chaque affichage → gros modèle lent → transformation qui écrit une vraie table → lecture directe →
contrepartie), sans nouvelle prise. Dossier et rapport : `projets/transformations-avance/motion_ouverture/`
(`RAPPORT.md`). 6 répliques nouvelles, 544 caractères ; 2 répliques reprises de l'ancienne voix (0 crédit).

- **Vérifier une fonction « disponible » dans la doc contre l'édition libre** : la doc des modèles dit « vous pouvez
  convertir les modèles existants en transformations un par un » sans réserve ; la page des transformations de requête
  précise « Pro et Enterprise seulement ». Dans la 0.65.9.3 libre, ni « Outils › Migrer les modèles », ni entrée dans le
  menu « … » du modèle, alors que les chaînes existent dans `fr.json` : la présence d'une traduction ne prouve rien.
- **Réutiliser des répliques de l'ancienne voix** comme clips (son de la vidéo habillée, bornes de parole par fenêtres de
  10 ms, `voix_clips.py`) : la définition (« Une transformation, c'est… ») et la transition (« Voyons comment en créer
  une. ») ont tenu le texte nouveau sous le plafond de 600 caractères.
- **Habillée sans `habiller.py`** (miniature à garder à l'identique) : un seul montage `remonter.py` = segment source
  0 → 2,10 s avec `geler_apres: 0.4` + ouverture en `fondu: 0.4` + suite jusqu'à la fin animée comprise. Une miniature
  reprise en PNG (`"image"`) ressortait à 1,2 niveau d'écart (conversion RGB → YUV sans les drapeaux exacts) ; reprise
  comme segment vidéo de la source : 0,03.
- **Piège : `geler_avant` décale l'image, pas les voix.** Les voix de `remonter.py` sont posées depuis le début du
  segment, gel compris ; avec `geler_avant: 0.4` sur l'ouverture (fondu depuis la miniature), toute l'animation arrivait
  0,4 s après ses mots dans la version habillée (la version non habillée, sans gel, était juste). Relevé par la QA
  indépendante ; corrigé en ajoutant le gel aux instants des voix.
- **Lisibilité** (défaut « trop petit » relevé sur l'Avancé 01) : libellés ≥ 30 px, titres d'étape 52 px, base de données
  en bandeau sur toute la largeur, tableau de bord et panneau explicatif côte à côte : le schéma remplit l'image. Une
  carte de comparaison à lire doit rester ≥ 2 s pleinement visible (QA : 1 s ne suffisait pas).


## 116. Refonte « Métriques Metabase : créer, réutiliser et ventiler un calcul officiel » (Intermédiaire 08, 11 décembre 2026)

Refonte complète de l'Intermédiaire 08 (1:26 → 4:57), Metabase 0.65.9.3 : ouverture en motion design (trois collègues,
trois chiffres d'affaires), création d'une métrique puis d'un taux `Share([Remise] > 0)`, ventilations, bonnes pratiques.
Projet : [`projets/what-is-a-metric/refonte/`](../projets/what-is-a-metric/refonte/RAPPORT.md) ; RETEX détaillé de la
session : [`RETEX_session.md`](../projets/what-is-a-metric/refonte/RETEX_session.md) ; pièges : PIEGES « Ajouts v78 ».

- **Caler la voix sur des gestes nombreux sans crédit** : scénario élastique (chaque geste part au plus tôt après la
  dernière ancre, instants voulus / réels dans `retards.json`), pauses allongées ou raccourcies par réplique
  (`ajuster_temps.py`), puis silences insérés **après une ponctuation forte du texte** (jamais juste avant le mot
  déclencheur, jamais deux fois au même endroit : `synchroniser.py`). La vraie correction d'une chaîne de gestes en
  retard est dans `scenes.js` : la faire partir plus tôt et n'ancrer sur le mot que le dernier geste.
- **Prise réelle ≠ passage `--debug`** : latence de capture (≈ 0,45 s, corrigée par `--t0` = `raw.mkv.t0` + 0,45) et
  passe de lisibilité (`figer_ralentir.py`) qui repousse l'image derrière la voix quand un gel tombe entre le mot et
  l'effet du geste (`lisibilite_sync.py` ne garde que les propositions hors de ces fenêtres). À reporter dans les outils
  génériques (latence mesurée automatiquement, fenêtres mot → geste protégées dans `proposer_ralentis.py`).
- ElevenLabs : 39 répliques, 2 675 caractères, aucune régénération.

## 117. Création « Métadonnées d'un modèle Metabase : noms, descriptions et types » (Intermédiaire 07, 11 décembre 2026)

Création originale (2:19), Metabase 0.65.9.3 : motion design (une donnée sur la donnée) puis démonstration réelle sur
un modèle SQL. Projet : [`projets/metadonnees-modele/`](../projets/metadonnees-modele/RAPPORT.md) ; RETEX détaillé :
[`RETEX_session.md`](../projets/metadonnees-modele/RETEX_session.md) ; pièges : PIEGES « Ajouts v79 ».

- **Ce que fait vraiment la 0.65.9.3** (sondes Playwright avant le scénario) : un modèle SQL sans métadonnées s'explore
  déjà (types de données connus) ; il lui manque le **sens** (type sémantique), les noms, les descriptions. « Catégorie »
  sur une colonne SQL ne donne pas de liste à cocher ; URL et e-mails sont déjà cliquables (l'apport visible est le
  « Texte du lien ») ; « Colonne de la base de données associée » remplace nom et type (associer d'abord, renommer
  ensuite) ; Metabase devine le type d'après le **nom** de colonne (`crm_url` → URL).
- **Droits** (test réel non administrateur) : « Gérer » sur la collection + « Créer des requêtes » en natif pour
  enregistrer les métadonnées d'un modèle SQL ; métadonnées des tables : administrateurs seulement (édition libre).
- **Méthode** : la voix donne le tempo (`voix_temps.py`), gestes enchaînés au plus tôt ; pas de zoom pendant l'édition
  des métadonnées (plein cadre lisible), trajets lents gagnés par des silences insérés aux virgules des clips payés
  (`silences.py`, 0 crédit). 1 614 caractères envoyés (plafond 1 800), aucune relance.

## 118. Intégration du 12 décembre 2026 : seize livraisons, 61 → 59 vidéos, une seule renumérotation

Seize branches (10, 11 et 12 décembre) intégrées d'un coup sur `claude/integration-12-decembre` ; rapport :
[`projets/_integration/2026-12-12/RAPPORT.md`](../projets/_integration/2026-12-12/RAPPORT.md).

- **Méthode §92 appliquée** : `git merge` de chaque branche (historique et projets), puis état de
  `videos_fr_entreprise/` reconstruit par **un** script depuis l'ordre final des slugs
  ([`integrer_productions_2026-12-12.py`](../videos_fr_entreprise/integration/integrer_productions_2026-12-12.py)).
  Les sessions avaient suivi la consigne « ne pas renuméroter » : aucune n'a touché `videos_fr_entreprise/` (sauf le
  retrait Power BI, déjà prévu pour être repris), donc aucun conflit de renommage.
- **Renvois des descriptions reconstruits, pas corrigés** : « À voir avant » = les prérequis (titres définitifs), « Vidéo
  suivante conseillée » = la vidéo suivante du parcours (vrai pour les 59), renvois « « Titre » (Playlist, n° NN) »
  recalculés après une table « ancien titre → titre final » (titres changés, vidéos retirées → vidéo qui les reprend,
  titre court « Les briques du SQL »). Les fiches contenaient des renvois provisoires (« la vidéo sur les filtres de
  champ (Avancé, n° 05) », « [titre de la n° 05 …] », `a_completer_a_l_integration`) : tous remplacés ; le script
  s'arrête s'il en reste un.
- **Outils modifiés par plusieurs branches** : `git merge` a tout réuni sans doublon (correctif couleur YUV ↔ BGR de
  `remonter.py` arrivé par quatre branches, identique : fusion propre) ; seul conflit réel, la superposition posée à 0
  (deux écritures équivalentes, gardée celle qui borne aussi un début négatif). `moteur.js` (courbe `ease_curseur`,
  accesseur `cur`) et `habiller.py` (`derniere_difference`) : ajouts disjoints.
- **Numéros de RETEX** : dix sessions parallèles avaient pris 93 à 98 (jusqu'à cinq « §97 ») ; renumérotés 93-115 dans
  l'ordre du document, puis chaque renvoi « RETEX §NN » des projets, outils, PIEGES et `videos_fr/README.md` rattaché
  à **sa** section par le contenu (claquements ElevenLabs → §97, conversion YUV → §104, compteur partagé → §103,
  superposition à 0 → §111…), pas par le numéro. Même chose pour les « Ajouts vNN » de PIEGES (v94, v73, v73, v95,
  v96 → v73-v77). **Pour la suite** : réserver les numéros à la création des sessions parallèles (ou écrire un
  `RETEX_session.md` dans le projet, comme Métriques et Métadonnées, et laisser l'intégration numéroter).
- **Glossaire** : `i18n/metabase-v0.65.9.4/` arrivait par trois branches (blob identique) ; `i18n/actuel` → v0.65.9.4
  (version filmée des dernières prises ; contenu identique à la v0.65.9.3 au numéro de version près).
- **Renvois dits ou affichés dans les vidéos** (non modifiables sans rendu) : vérifiés sur les scripts et cartes des
  livraisons ; tous vrais dans l'ordre final, sauf la carte de l'Avancé 03 « Les briques du SQL » qui affichait l'ancien
  titre « Comprendre ce qu'est une jointure » : corrigée par sa session de production (carte rerendue, sans crédit) puis
  refusionnée. Une carte qui cite un titre de vidéo vieillit avec les refontes : préférer « la vidéo sur les jointures,
  playlist Intermédiaire » (comme la voix), ou ne mettre le titre qu'à l'intégration.
- **Cinq livraisons sans la fin animée commune** (Inter 05, 07, 08 ; Avancé 06, 07) : `habiller.py` pose la carte
  fixe « Merci d'avoir regardé ! » ; la fin animée commune exige ensuite `ajouter_fin.py --depuis-carte`. Les sessions
  ont écrit « carte de fin commune » / « fin animée commune » dans leur rapport sans le vérifier ; seul `controles.py`
  (contrôle « fin animée ») l'a vu. **Piège** : après `habiller.py`, toujours enchaîner `ajouter_fin.py --depuis-carte`
  et regarder la dernière image (logo animé sur fond uni, pas de texte « Merci d'avoir regardé ! ») ; lancer
  `controles.py` (ou son contrôle « fin animée ») sur la vidéo livrée avant de la déclarer prête. Corrigé à
  l'intégration (validé par la session parente) : `ajouter_fin.py --depuis-carte` sur les 5, +2,0 s chacune, jonctions
  regardées image par image, puis `controles.py` à 0 écart.

## 119. Changer une vidéo de playlist sans la rehabiller : pastille refaite sur l'ouverture (14 décembre 2026)

« Mode Recherche » passe de Débutant 26 à Intermédiaire 20 (elle reposait sur les métriques et les événements, vus en
Intermédiaire) : [`videos_fr_entreprise/integration/deplacer_recherche_2026-12-14.py`](../videos_fr_entreprise/integration/deplacer_recherche_2026-12-14.py).
La pastille « Débutant » est **incrustée** dans les 2,5 premières secondes de la vidéo (miniature d'ouverture de
`habiller.py`) : la renumérotation seule laisserait une vidéo « Débutant » dans la playlist Intermédiaire.
- Relancer `habiller.py` est exclu (garde-fou « déjà habillée », et la fin serait recalculée). On refait seulement l'ouverture :
  image à 1,0 s extraite en 1920×1080, rectangle de la pastille (x 100-760, y 285-395) repeint en `FOND`, pastille et
  points redessinés avec le code de `miniature()` (même police, mêmes coordonnées) ; PNG 1280×720 = même image réduite (LANCZOS).
- Vidéo : `xfade` identique à `monter()` (miniature 2,5 s, fondu 0,4 s à 2,1 s vers la 1re image figée), la suite prise
  à partir de l'image 75 (`trim=start_frame=75` : à 2,5 s, l'original montre la 1re image de la vidéo d'origine) ;
  `-c:a copy`. Résultat : même nombre d'images (7 257), son identique à l'octet près, PSNR moyen 63,7 dB après 2,5 s.
- Le script de déplacement recalcule rangs, noms de fichier (git mv via des noms temporaires), renvois « (Playlist, n° NN) »,
  « À voir avant » / « Vidéo suivante » comme `integrer.py`, `pourquoi.json`, `renommages.json` ; puis `maj_durees.py`,
  `generer_docs.py`, `controles.py`.
- **Partir de la bonne base.** Ce travail a d'abord été fait sur `main`, en retard de 135 commits sur l'intégration du
  12 décembre jamais fusionnée (une vidéo « Avancé 08 » à couper désignait alors une autre vidéo). Avant toute retouche :
  `git fetch` puis comparer `main` aux branches `claude/integration-*` les plus récentes
  (`git for-each-ref --sort=-committerdate refs/remotes/origin`, `git merge-base --is-ancestor`).


## 120. Section « ne garder que les colonnes utiles » reportée dans la refonte de l'Intermédiaire 05, sans nouvelle prise (14 décembre 2026)

Demande : montrer que l'on n'a pas toujours besoin de toutes les colonnes et comment les retirer dans l'éditeur visuel.
La section (37,4 s, 4 répliques, Metabase 0.65.6.1 rejoué) avait été faite le matin même par une autre session, sur
`main`, donc pour l'**ancienne** Intermédiaire 05 (5:38 → 6:15, branche `claude/inter05-retirer-colonnes`, son RETEX
« §94 » et ses PIÈGES « v73 », numéros déjà pris sur la base à jour : repris ici et en PIÈGES v81). Entre-temps, la vidéo
avait été remplacée par la refonte du 12 décembre (4:58). Résultat : **4:58 → 5:35**, section à 4:04,3-4:41,8, à la fin
de la démo des 4 types, avant « Allons plus loin ». **0 génération ElevenLabs, aucune nouvelle prise.** Rapport :
`videos_fr_entreprise/_refontes/types-de-jointures/RAPPORT_colonnes_refonte.md`. QA indépendante Opus 5.5 `high` :
**livrable**, 0 bloquant, 0 majeur, 3 mineurs (trace de l'ancien tableau dans le fondu en arrêt sur image, gardée ;
chiffres PSNR du rapport et ordre des puces de la fiche, corrigés). `controles.py` : 0 écart. ≈ 1 h 45 de bout en bout.

### Ce qui a marché
- **Lire le `montage.json` de la vidéo cible avant de refaire quoi que ce soit.** Le bloc D de la refonte est la vidéo
  livrée de 5:38, 266,367-315,433 s, image et voix : la démo des types finit donc sur l'image exacte d'où partait la
  section du matin. Recherche de l'image par PSNR (vignettes 480×270 en niveaux de gris) : image 7329 de la refonte =
  dernière image pure de la démo, 58-60 dB avec la 1re image de la section. On reprend la section **déjà rendue**
  (image + voix mixée) dans la vidéo du matin, récupérée par `git show <branche>:<vidéo>` ; aucune voix à régénérer,
  aucun écart possible entre le texte et l'écran.
- **Recalculer un fondu enchaîné sans la source de l'autre côté.** La refonte passait de la démo (immobile) à la carte
  « Pour aller plus loin » par un `xfade` de 12 images : X = w·D + (1−w)·E. Remplacer D par la dernière image de la
  section S : X' = X + w·(S − D), sans connaître E (pas besoin de re-rendre le motion design). w = 1 − i/12.
- **Garder la règle « l'écran fait foi » même sans nouvelle prise** : Metabase 0.65.6.1 neuf, données et compte neufs,
  `moteur.js colonnes --debug --explore` (TERMINÉ, mêmes 5 colonnes), puis `glossaire.py verifier --ecran` à 0 bloquant
  avec le glossaire de la version filmée.

### Problèmes nouveaux (PIÈGES « Ajouts v81 »)
1. **Poids du fondu mal estimé sur les niveaux bruts** : le fond de la carte s'anime pendant le fondu, l'estimation par
   moindres carrés sur le haut de l'image donnait w trop petit (0,95 … 0,03 au lieu de 0,92 … 0) ; fantôme de la table à
   7 colonnes et de l'ancien curseur, vu sur la planche. Mesurer w sur les **contours** (dérivée horizontale), où un fond
   lisse ne compte pas : rampe linéaire nette. Même juste, la formule recopie le bruit de compression de l'ancien fondu :
   trace de l'ancien plan en arrêt sur image (écart ≈ 8 niveaux) ; pour l'effacer, re-rendre le début du plan suivant.
5. **PSNR sur vignettes ≠ PSNR pleine résolution** : 58-60 dB en 480×270 gris, 47 dB en 1920×1080 pour la même paire
   (lissage du texte). Dans un rapport, dire sur quoi la mesure est faite.
2. Conteneur neuf : `configurer_metabase.py` s'arrête en HTTP 400 sur `PUT /email` (aiosmtpd absent) ; tout ce qui
   précède est fait. `transcrire.py` : `faster_whisper` absent. `pip install -r requirements.txt` d'abord.
3. `moteur.js --debug` réécrit `zones.json`, **versionné** dans le sous-projet : le remettre (`git checkout -- …`) quand la
   prise de référence n'a pas changé.
4. Numéros de RETEX et de PIÈGES pris en parallèle sur une branche partie de `main` : à renuméroter au report.

### Reste imparfait
Réserves mineures de la section d'origine (trajets à 713-823 px/s, phrase finale dite sur la table fixe, petit exemple
7 → 5 colonnes) ; résumé final non retouché ; deux générations d'encodage sur la section (≥ 58 dB).


## 121. Retirer les renvois vers d'autres vidéos sans nouvelle voix : fins coupées, cartes « À suivre », intonation (14 décembre 2026)

Dix vidéos coupées, aucun crédit ElevenLabs : [`videos_fr_entreprise/integration/mini_ajustements_2026-12-14.py`](../videos_fr_entreprise/integration/mini_ajustements_2026-12-14.py)
(détail dans la section « Mini-ajustements du 14 décembre » du [README](../videos_fr_entreprise/README.md)).
- **Fin réelle du dernier mot** : la transcription (segments) et même les mots horodatés de Whisper se trompent de 0,2 à
  0,6 s ; on prend l'enveloppe RMS par 10 ms (dernier bloc au-dessus de −45/−50 dB avant le plancher), puis la voix est
  coupée par un fondu de 20 ms **dans le silence** qui suit, et `ajouter_fin.py --coupe fin_mot + 1,0`. L'écart entre deux
  phrases peut ne faire que 0,25 s (Avancé 05) : c'est pour cela que le son est coupé avant, et non par le fondu de 0,25 s
  d'`ajouter_fin.py` (qui mordrait sur la phrase retirée).
- **Une carte « À suivre » / « Vidéo suivante » apparaît souvent juste après le dernier mot gardé** (Avancé 02, 03), ou
  pendant (bloc « À SUIVRE » du résumé de l'Avancé 05, à 493,90 s, au milieu de « on prend un paramètre simple ») : le
  mouvement de l'image (écart entre images à 30 i/s) donne l'instant exact ; la dernière image propre est **tenue**
  (`tpad=stop_mode=clone`) jusqu'à la coupe, invisible sur une diapositive fixe. Regarder aussi la dernière image de
  contenu des 59 vidéos (D − 3,9 s) : les renvois écrits (« Pour le SQL : playlist Avancé », « À suivre : … ») ne sont
  pas dans les transcriptions.
- **Phrase gardée sans sa suite : mesurer l'intonation.** F0 par autocorrélation (fenêtre 40 ms, pas 20 ms, voisé si
  r > 0,6) sur le dernier mot gardé, comparée à une vraie fin de phrase de la même vidéo : « …tableau de bord, » (suivi de
  « téléchargeable en PDF ») descend 262 → 155 Hz comme « graphique. » (→ 151 Hz) : la virgule était déjà dite comme
  une fin ; « paramètre simple. » descend à 140 Hz. Une F0 qui remonte sur la dernière syllabe = intonation suspendue :
  ne pas livrer.
- **Séparer deux mots liés** (« Téléchargez le PDF, et | à vos graphiques ! ») : creux de 80 ms à −63 dB entre « et » et
  « à » ; coupe dans ce creux, contrôle par Whisper sur la sortie (« À vos graphiques ! », sans « et ») et F0 identique.
- **Image + son ou voix seule, au cas par cas sur un même passage** : pendant « Téléchargez le PDF » le curseur va au
  bouton (voix seule), mais l'image est fixe avant et après (image + son) ; trois intervalles et une plage muette
  réduisent le blanc de 2,5 à 1,8 s.
- **Carte au milieu, encadrée de fondus** (carte « Jointures… Playlist Intermédiaire » de l'Avancé 03) : couper du début
  du fondu d'entrée à la fin du fondu de sortie donne un saut sec ; on tient la dernière image 0,6 s et on refait un
  fondu de 0,3 s vers l'image d'après (`xfade`), son = avant + 0,3 s de silence + après (pause de 0,55 s).
- `pkill -P <pid>` ne tue pas les petits-enfants : le ffmpeg lancé par `ajouter_fin.py` continue et finit son fichier.
- **Effacer une pastille restée jusqu'à la fin** (2e passe : « À suivre : … » de l'Intermédiaire 17, « Voir aussi : … » du
  Débutant 23) : zone recouverte par la même zone d'une image d'avant la pastille (vérifier que le bord de la zone ne
  change pas dans le temps : ≤ 2 à 7 niveaux) ; mais la pastille est aussi dans le fondu vers la fin animée, qu'une
  incrustation ne peut pas corriger : contenu jusqu'à D − 3,25 s, dernière image tenue 0,45 s, incrustation, puis
  `ajouter_fin.py --coupe` (même durée). Pour savoir si une pastille vise la fonction ou une autre vidéo, le
  `storyboard.json` du projet le dit (« intention_fr »).
- **3e passe : la pastille de renvoi apparaît avant la phrase.** Avancé 04 : « ▶ Intermédiaire : Métadonnées d'un
  modèle… » entre à 351,33 s, la phrase « C'est l'objet de la vidéo… » à 351,82 s ; une coupe calée sur la voix laissait
  la pastille à l'image. Chercher les changements d'image dans la seconde qui **précède** la phrase retirée, couper
  avant, et passer à la diapositive suivante par un fondu (diapositive tenue, `xfade`) quand la pastille reste jusqu'à
  la transition. Deux coupes refusées sur la courbe de F0 (Débutant 16 « comme lieu », Avancé 07 « regroupement
  temporel » : montée finale, la phrase continuait).

## 122. Passage « partir d'un modèle » ajouté à l'Avancé 10 « Transformations » : vérifier l'édition avant d'écrire, raccorder par deux fondus (14 décembre 2026)

Demande : « dire que pas besoin de copier coller le SQL, on peut aussi transformer un modèle en transformation ».
Section de 22,7 s (4 répliques, 285 caractères ElevenLabs, aucune relance), Metabase **v0.65.8** rejoué, insérée à
2:06 : **4:06 → 4:29**. Sous-projet [`projets/transformations-avance/modele/`](../projets/transformations-avance/modele/README.md).
- **Vérifier l'édition filmée avant d'écrire.** Les libellés « Convertir en transformation » et « Convertissez vos modèles en
  transformations » existent dans `i18n/*/fr.json`, mais la conversion est réservée à Pro et Enterprise
  (`doc_fr/data-modeling/transforms/query.html`). Sur l'édition libre, le menu « … » d'un modèle ne la propose pas :
  la chaîne n'est que dans le paquet de traductions chargé par la page (`page.content()` la contient, `getByText` ne
  la trouve pas). Une chaîne présente dans `fr.json` ne prouve donc pas qu'une fonction est visible. Arrêt, compte rendu,
  puis piste de l'édition libre : dans « Nouveau », « Constructeur de requêtes » accepte un **modèle** comme source
  (`source-card`), et la transformation enregistrée s'exécute et écrit sa table. Le passage ne parle pas de « conversion » :
  le modèle reste, la transformation en part. (« Copie d'une question enregistrée », dans le même menu, recopie la requête
  au lieu de la lire.)
- **Choisir le raccord d'après le son et les fondus existants.** Entre la question et « Enchaînons… », la vidéo livrée passe
  par un fondu (question → liste des transformations, 128,87-129,17 s), mais « Enchaînons… » est dite **avant** ce fondu,
  et la parole suivante commence 0,04 s avant sa fin : aucune coupe nette n'existe après le fondu. Solution sans toucher au
  son d'origine : couper à 126,0 s (silence, question immobile), entrer dans la section par un fondu de 10 images depuis
  l'image de la question, en sortir par un fondu de 10 images vers l'image nette de la liste (129,2 s), **tenue** à la place
  de la question et du fondu d'origine (3,2 s), puis reprendre la vidéo à cette image. Le son d'origine continue à 126,0 s
  sans couture ; « Enchaînons… » est dite sur la liste. Durée ajoutée = durée de la section, suite décalée de 22,7 s
  exactement (PSNR 55-66 dB, corrélation du son : décalage 0).
- **Filmer un écran qui réapparaît ensuite.** La liste des transformations est filmée au début de la section et revient
  juste après, tirée de la prise du 2 décembre. Les dates « Dernière modification » trahiraient le raccord : elles sont
  remplacées dans le DOM par celles de la prise livrée (comme les masques du projet), et rien n'est enregistré à l'écran,
  pour que la liste garde deux transformations.
- **Rejouer dans la version filmée, pas dans la dernière.** L'instance de vérification était en v0.65.9.4 ; la section est
  filmée en v0.65.8 (image `mirror.gcr.io/metabase/metabase:v0.65.8`), comme la démonstration, avec le glossaire v0.65.8.
- **`ffmpeg` : un `split` sur la vidéo source garde les images en mémoire.** `[0:v]split` (ou deux `[0:v]` dans le même graphe)
  avec des `trim` éloignés (0-126 s et 129 s-fin) bufferise toutes les images décodées en attendant que `concat` lise le
  morceau suivant (≈ 100 s de 1080p brut). Donner la source en **plusieurs entrées** `-i` (une par morceau). `xfade` exige
  en plus la même base de temps des deux côtés (`fps=30,settb=1/30` sur l'image tenue et sur la section).
- **Redémarrage du processus pendant une prise** : `dockerd` arrêté sans arrêt propre de Metabase, base H2 abîmée (« Unique
  index or primary key violation » sur `COLLECTION` à la création d'un compte : `POST /api/user` en 500). Recréer l'instance
  (`demarrer_metabase.sh --neuf`, `configurer_metabase.py`, `preparer_donnees.py`) : 5 min. Lancer les prises longues en
  arrière-plan avec un journal ; dans ce conteneur, `opencv` et `faster-whisper` étaient à réinstaller (`pip install -r requirements.txt`).
- **QA : trajets trop rapides sous zoom.** `trajet()` (repris de `colonnes/`) calcule la durée en px CSS ; sous un zoom ×1,4,
  le même trajet va 1,4 fois plus vite à l'image (≈ 1 200 px/s mesurés). Passer `zoom: 1.4` aux gestes faits sous zoom ;
  faire les **longs trajets hors zoom** (zoom sorti pendant un chargement, puis un 2ᵉ zoom sur la nouvelle cible) ; ne pas
  enchaîner un panoramique et un trajet. Deux autres points : un curseur qui survole la transformation « Commandes
  nettoyées » pendant « …dans un modèle ? » désigne le mauvais objet ; un modèle SQL affiche ses colonnes brutes (`id`,
  `created_at`) : alias `AS "Created At"` pour retrouver les en-têtes de la table vue juste avant. Refilmé avec la même
  voix (0 crédit).
- Reste imparfait : récapitulatif final inchangé (il aurait fallu régénérer la carte « En résumé » et sa voix) ; la phrase
  « Enchaînons maintenant des transformations » passe désormais sur la liste figée 3,2 s au lieu de la question.
