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

## 10. « How to summarize data » (005, 4 min 28) avec `/traduire-video`

Deuxième vidéo **nouvelle** de bout en bout par sous-agents, sans validation humaine. Livrée : `videos_fr/Comment résumer des données - FR (doublage Clémence).mp4`, 268,3 s, 1080p, -16,4 LUFS, voix Clémence (`eleven_v4`), sans sous-titres. Metabase 0.65.6 (nouvelle image `latest`, glossaire extrait : `i18n/metabase-v0.65.6/`).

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
