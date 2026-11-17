# Procédure — traduire une vidéo Metabase (EN → FR)

Durée réaliste avec les outils de ce dépôt : **1 h à 1 h 30 par vidéo de 2 min** (dont environ 20 min de rendu machine).
Le premier projet, fait sans ces outils, a pris environ 2 h 15 pour la vidéo, plus le doublage.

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
outils/metabase/demarrer_metabase.sh                  # image mirror.gcr.io (Docker Hub renvoie souvent l'erreur 429)
cd outils/metabase && python3 configurer_metabase.py --langue fr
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
- `M.dump()` liste les boutons et les `aria-label` visibles ; c'est la façon la plus rapide de trouver un sélecteur.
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

## 5. Voix française

1. **Adaptez** la transcription en répliques françaises dans `projets/<slug>/script_fr.json`, au format `{t, texte}`. Il faut que ce soit **plus court que du mot à mot**, car le français est environ 20 % plus long.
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

Réglez `config.json > montage.zooms`. Chaque zoom s'écrit `[début entrée, fin entrée, début sortie, fin sortie, centre x CSS, centre y CSS, facteur]`. Prenez les centres sur des images de `raw.mkv` (l'image fait 2400 px de large, soit 1,5 × les coordonnées CSS).

```bash
python3 outils/montage/composer.py --projet projets/<slug> --raw travail/raw.mkv --debut 70 --fin 78 --sortie travail/test.mp4   # test rapide d'un zoom
python3 outils/montage/composer.py --projet projets/<slug> --raw travail/raw.mkv --audio travail/voix_fr.wav --sortie videos_fr/X.mp4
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
