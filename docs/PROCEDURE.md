# Procédure — traduire une vidéo Metabase (EN → FR)

Durée mesurée (v2, sous-agents, scénario déjà écrit) : **20 min** de bout en bout, dont 10 min pour une première version livrable.
Nouvelle vidéo de 2 min (scénario à écrire) : environ **45 min à 1 h**. Le plus simple est de lancer `/traduire-video videos_en/X.mp4`, qui orchestre les sous-agents.

Chaque étape se termine par un **contrôle**. Ne passez pas à la suivante tant qu'il n'est pas bon.

---

## 0. Environnement

| Besoin | Commande / remarque |
|---|---|
| Node + Playwright (Chromium) | `npm install` (ou le Playwright préinstallé du conteneur) |
| Python | `pip install -r requirements.txt` (opencv-python-headless, faster-whisper, numpy, aiosmtpd, fonttools, brotli) |
| ffmpeg avec `x11grab` et `libass` | `ffmpeg -devices | grep x11grab` |
| Xvfb | écran virtuel pour l'enregistrement |
| Docker | `outils/metabase/demarrer_metabase.sh` démarre `dockerd` si besoin |
| 4 cœurs, 15 Go de RAM | suffisant ; 8 cœurs réduisent fortement le retard à l'enregistrement |

Contrôle : `docker info`, `ffmpeg -devices | grep x11grab`, `node -e "require('playwright')"`.

---

## 1. Analyser la vidéo d'origine

```bash
outils/analyse/planches.sh videos_en/X.mp4 travail/planches 2        # une image toutes les 2 s + planches décalées d'1 s
python3 outils/analyse/transcrire.py videos_en/X.mp4 travail/transcription.json --modele small.en
```

- **Regardez les planches** : un agent multimodal lit les PNG. Notez chaque action (clic, survol, saisie, glisser), son instant et sa cible, ainsi que les **zooms caméra**, les **coupes** et les **fondus**.
- La transcription donne les phrases avec un horodatage par mot. Ce sont les **instants de référence** du minutage.
- Lancez `detecter_zooms.py` puis `storyboard.py` : ils produisent `projets/<slug>/storyboard.json` (phrases, zooms, changements d'écran). L'agent le complète **lui-même** en lisant les planches : actions, instants, cibles. **Pas de validation humaine** : la vidéo d'origine fait foi.

Contrôle : chaque phrase de la voix correspond à une action visible.

---

## 2. Metabase en français

```bash
bash outils/installer.sh                              # dépendances (idempotent, 35 s)
outils/metabase/demarrer_metabase.sh                  # instantané si présent (~20 s), sinon image mirror.gcr.io (Docker Hub : 429)
cd outils/metabase && python3 configurer_metabase.py --langue fr
# après preparer_donnees.py :
outils/metabase/demarrer_metabase.sh --instantane     # fige Metabase configuré + données pour les prises suivantes
```

Ce script crée l'administrateur et passe Metabase en français. Il lance aussi **l'analyse de la base d'exemple** (indispensable pour « Distribution »), active le partage public et configure un **SMTP factice**, nécessaire pour afficher les abonnements e-mail.

Ensuite, créez `projets/<slug>/preparer_donnees.py`, sur le modèle de `projets/metabase-en-2-min/`. Il sert à recréer les objets qui **existent déjà** dans la vidéo d'origine (questions, tableau de bord), avec des **noms traduits**. Son option `--reset` remet tout à zéro entre deux prises.

Contrôle : ouvrez Metabase et vérifiez que les écrans de départ ressemblent à l'original.

---

## 3. Écrire le scénario (`scenes.js`)

Copiez `projets/metabase-en-2-min/` en entier, puis réécrivez `scenes.js` scène par scène :

```js
await clickAt(10.6, page.getByTestId('header-cell').getByText('Total', {exact:true}), { dur: 0.3 });
//            ^ instant où le curseur ARRIVE sur la cible (le déplacement commence à t - dur)
await hoverAt(t, locator|null, { xy:{x,y} });   await dragAt(t, from, to, dur);   await typeLines(t, [...]);
```

Boucle de travail :

```bash
node outils/enregistrement/moteur.js projets/<slug> --debug               # sans tempo, une capture par shot()
node outils/enregistrement/moteur.js projets/<slug> --debug --scene table # une seule scène
```

- En cas d'échec, regardez `projets/<slug>/debug/ECHEC.png` et la dernière capture.
- `M.dump()` liste les boutons et les `aria-label` visibles. `--explore` enregistre l'arbre d'accessibilité complet (`.aria.yml`) à chaque capture : c'est la façon la plus rapide de trouver un sélecteur.
- Pour des instants précis, relevez chaque clic important sur l'original **toutes les 0,25 s** (`ffmpeg -ss T -t 3 -i original.mp4 -vf fps=4 …`). Les planches à 2 s donnent jusqu'à 1,5 s d'erreur.
- Pour les sélecteurs, préférez `getByRole`, `getByLabel`, `getByTestId` et le texte **limité à un conteneur**. Lisez [PIEGES.md](PIEGES.md) avant de commencer.

Contrôle : le mode `--debug` va jusqu'à `TERMINÉ` **deux fois de suite**, après un `--reset`.

---

## 3 bis. Adapter à la version actuelle de Metabase

L'objectif n'est **pas** de reproduire une ancienne version. La vidéo française montre le **Metabase d'aujourd'hui**, en français. Quand l'interface a changé depuis l'original :

- **Même intention, nouveau chemin.** Faites la même démonstration avec les écrans actuels, même si le parcours diffère. Exemple (0.65) : l'original fait « Enregistrer → ajouter au tableau de bord », la version actuelle enregistre directement dans le tableau de bord.
- **Étape en plus** (par exemple choisir la base avant la table dans la fenêtre de jointure) : faites-la plus vite, en raccourcissant les déplacements (`dur: 0.3-0.5`), pour que l'action principale tombe toujours sur son instant d'origine.
- **Étape en moins** : gardez le curseur actif (survol de l'élément suivant) pour ne pas laisser de temps mort.
- **Bouton renommé ou déplacé** : suivez les libellés français actuels. La voix suit l'interface : si l'écran affiche « Résumer », le texte dit « Résumer ».
- **Nouvelle fonction visible** (Metabot, IA, etc.) : ne la montrez pas, sauf si elle remplace une action de l'original.
- Notez chaque écart de version dans `videos_fr/README.md` (colonne « écarts ») et dans le RETEX.

## 4. Enregistrer

```bash
Xvfb :99 -screen 0 2400x1488x24 -nolisten tcp &
python3 projets/<slug>/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/<slug>)     # compte NEUF à chaque prise
DISPLAY=:99 node outils/enregistrement/moteur.js projets/<slug> --record travail/raw.mkv
```

- Chromium s'ouvre en fenêtre de 1600×987 avec un facteur d'échelle de 1,5. Ffmpeg capture uniquement la zone de la page (2400×1350), sans la barre du navigateur.
- Le moteur écrit `anchors.json` : pour chaque action, le **temps visé** et le **temps réel**. Les retards affichés pendant l'enregistrement sont normaux, ils sont rattrapés au montage.

Contrôle : `TERMINÉ`, puis quelques images extraites de `raw.mkv` sans barre de navigateur ni fenêtre de traduction.

---

## 4 bis. Traduction en voyant l'écran, puis contrôle terminologique (obligatoire avant la voix)

Le texte français s'écrit **après** le test à vide, **en voyant l'écran français réel** de chaque passage :

```bash
node outils/enregistrement/moteur.js projets/<slug> --debug --explore --dbg travail/<slug>/ecran   # capture après chaque clic et survol, horodatée
python3 outils/i18n/contexte_ecran.py --captures travail/<slug>/ecran --phrases projets/<slug>/storyboard.json --sortie travail/<slug>/contexte
```

Pour chaque phrase, `contexte.md` donne :
- le créneau et la longueur maximale ;
- le texte anglais ;
- les termes officiels ;
- les **libellés exacts des éléments cliqués ou survolés** (par exemple « Nouveau » → « Requête SQL ») ;
- les nouveaux libellés apparus à l'écran ;
- une **planche d'images** (`planche_NN.png`) à regarder.

Le traducteur, de préférence un sous-agent Opus, écrit `script_fr.json` et `sous_titres_fr.json` à partir de ce dossier.

Ensuite, le contrôle automatique sert de filet de sécurité. Deux sources font foi :
1. **le glossaire officiel** de la version filmée, extrait de l'image Docker : `bash outils/i18n/extraire_i18n.sh fr` (une fois par version) ;
2. **l'écran réel** : les libellés capturés pendant le test à vide (`moteur.js --debug --explore --dbg travail/<slug>/ecran`).

```bash
python3 outils/i18n/glossaire.py termes projets/<slug>/transcription_en.json        # à donner au rédacteur du script
python3 outils/i18n/glossaire.py verifier projets/<slug>/script_fr.json projets/<slug>/transcription_en.json --ecran travail/<slug>/ecran
python3 outils/i18n/glossaire.py verifier projets/<slug>/sous_titres_fr.json projets/<slug>/transcription_en.json --ecran travail/<slug>/ecran
```

Contrôle : **0 avertissement bloquant** (code retour 0) avant de lancer la moindre génération ElevenLabs. Un blocage indique soit un libellé d'interface qui n'est ni officiel ni fidèlement reformulé, soit un terme cité « … » qui n'existe pas à l'écran.

## 5. Voix française

1. **Adaptez** la transcription en répliques françaises dans `projets/<slug>/script_fr.json`, au format `{t, texte}` (option `texte_oral` : ce qui est lu, si la synthèse prononce mal un libellé). Il faut que ce soit **plus court que du mot à mot**, car le français est environ 20 % plus long (≤ 14 caractères/s). Partez de la liste `glossaire.py termes`, citez entre « » les libellés tels qu'ils apparaissent à l'écran, puis faites passer le §4 bis avant de générer.
2. **Générez** une réplique par appel, avec le **connecteur MCP ElevenLabs** :
   - `creative_create_flow`, puis `creative_generate_speech` (modèle `eleven_v4`, une `voice_id` issue de `creative_list_voices` filtré `languages:["fr"], gender`) ;
   - suivi avec `creative_get_flow_run_status`, puis téléchargement des `content_url` avec `curl` dans `travail/clips/01.mp3`, `02.mp3`, etc. ;
   - sans MCP : `outils/doublage/generer_voix_api.py` avec la variable `ELEVENLABS_API_KEY`.
3. **Assemblez** :
   ```bash
   python3 outils/doublage/assembler_voix.py projets/<slug>/script_fr.json travail/clips travail/voix_fr.wav
   ```
   La sortie affiche le décalage de chaque réplique (« drift »). Au-delà de 1 s, raccourcissez la réplique et régénérez-la.

Contrôle : `transcrire.py travail/voix_fr.wav … --modele small --langue fr` retrouve tout le texte, dans l'ordre.

---

## 6. Montage

Les zooms viennent de `detecter_zooms.py` (étape 1). Écrivez-les dans `config.json > montage.zooms` au format `[début entrée, fin entrée, début sortie, fin sortie, "auto", null, facteur]`. Avec `"auto"`, le zoom est centré sur la position du curseur à ce moment-là. Vous pouvez aussi donner des coordonnées CSS explicites. Un 8ᵉ élément facultatif décrit des **panoramiques** pendant le palier : `{"pan": [[t_début, t_fin, cx, cy], …]}` (le centre glisse vers `(cx, cy)`). `montage.fond: "#RRGGBB"` remplace le fond clair par la couleur unie de l'original ; `color_scheme: "dark"` (racine de `config.json`, émulation du navigateur) ou `theme: "dark"` (réglage du compte, `nouvel_utilisateur.py`) filment Metabase en thème sombre.

**Coupes** (passage de l'original à retirer, démo jugée inutile) : `montage.coupes = [[a, b]]` en secondes d'origine ; tous les instants du projet restent ceux de l'original, le moteur saute la coupe au tempo, `composer.py` / `assembler_voix.py` / `sous_titres.py` / `comparer.py --projet` convertissent (voir `outils/montage/coupes.py`). Aucun geste à cheval sur une coupe ; `--debut/--fin` de `composer.py` sont alors sur la timeline finale.

**Cartes** (face cam plein cadre, carte de titre, flèches ou texte incrustés de l'original) : `montage.cartes`, images 1920×1080 relatives au projet posées par-dessus la vidéo, en dictionnaire `{"image", "debut", "fin", "fondu", "fondu_entree"}` ou en forme courte `[début, fin, "image.png", fondu]`. Un PNG transparent se superpose aux autres. Exemple : `projets/how-to-summarize-data/cartes.py`.

Rendu : `rendu_parallele.py` (mêmes options que `composer.py`) découpe le travail sur tous les cœurs, soit environ 3 min pour 2 min de vidéo.

```bash
python3 outils/montage/composer.py --projet projets/<slug> --raw travail/raw.mkv --debut 70 --fin 78 --sortie travail/test.mp4   # test rapide d'un zoom
python3 outils/montage/rendu_parallele.py --projet projets/<slug> --raw travail/raw.mkv --audio travail/voix_fr.wav --sortie videos_fr/X.mp4
# version sous-titrée (voix d'origine) :
python3 outils/montage/sous_titres.py projets/<slug>/sous_titres_fr.json travail/st.ass videos_fr/X.srt
python3 outils/montage/composer.py ... --audio videos_en/X.mp4 --ass travail/st.ass --sortie videos_fr/X-sous-titres.mp4
```

Si un passage est décalé (une page suivante déjà en train de charger, par exemple), ajoutez un `anchor(t)` dans `scenes.js` à la fin de l'action concernée. À défaut, ajoutez à la main une paire `[t_cible, t_réel]` dans `anchors.json`.

---

## 7. Contrôle qualité final

```bash
python3 outils/analyse/comparer.py videos_en/X.mp4 videos_fr/X.mp4 travail/cmp     # planches original | traduit toutes les 4 s
```

Vérifiez les points suivants :
- chaque action tombe au même moment que dans l'original ;
- les zooms sont centrés sur le bon élément ;
- aucune barre de navigateur, fenêtre de traduction ou sous-titre parasite n'apparaît ;
- la durée est identique à l'original ;
- le volume de la voix est autour de -16 LUFS.

Livrez dans `videos_fr/` et remplissez la fiche du projet dans `videos_fr/README.md`.
