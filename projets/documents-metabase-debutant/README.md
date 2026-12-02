# Refonte R5 : « Documents Metabase : créer, enrichir et partager un rapport » (playlist Débutant)

Création originale (pas de vidéo d'origine) qui remplace `videos_fr_entreprise/2-intermediaire/25 - Documents Metabase -
raconter vos données avec texte et graphiques.mp4` (projet `new-in-metabase-57-metabase-documents`, dont ce dossier est une
copie adaptée). Metabase **0.65.8** FR, édition libre. Livrable : `videos_fr_entreprise/_refontes/documents-metabase-debutant/`.

Plan : carte « plan » → 1. À quoi sert un document ? (rapport d'exemple du T4, diapositive « Document ou tableau de bord ? »)
→ 2. Créer un document (« Nouveau » → « Document », titre, texte, « / » → « Graphique » → question existante, « Sauvegarder »
→ collection) → 3. Enrichir (« Titre 1 », « Nouveau graphique » → « Nouvelle Question », menu du graphique, texte
d'accompagnement) → 4. Partager et utiliser (collection, commentaire + mention, « Imprimer le document » avec la vraie boîte
d'impression du navigateur, « Créer un lien public », vue sans compte, diapositive « Et l'abonnement ? ») → récapitulatif.

| Fichier | Rôle |
|---|---|
| `storyboard.json` | référence de tempo : 33 phrases (créneau, intention, pivot anglais), plans |
| `script_fr.json`, `sous_titres_fr.json`, `cartes_fr.json` | texte écrit en voyant l'écran FR (glossaire : 0 bloquant) |
| `instants.json` | instants des gestes (`scenes.js`) et des cartes (`cartes.py`), écrits par `recaler.py` |
| `recaler.py` | recale `instants.json` et les zooms de `config.json` sur les mots de la voix (Whisper `medium`) |
| `scenes.js` | scénario (rapport, creer, enrichir, partager) ; IA masquée ; impression fermée par `xdotool key Escape` |
| `cartes.py` | cartes de montage (style de la série : fond clair au paysage, Lato, bleu Metabase) et `montage.cartes` |
| `preparer_donnees.py`, `generer_achats.py`, `document_fr.json` | données de 075 (entrepôt `achatspg`, modèle importé, questions) ; `--reset` (documents supprimés, `site-url` neutre, auteur « Sophie Martin ») ; `--document` (rapport du T4 au nom du compte de la prise) |
| `anchors_reference.json`, `raw_reference.t0` | ancres et décalage de capture de la prise livrée |

Refaire une prise (Xvfb `:99 -screen 0 2400x1488x24`, `xdotool` installé) :
```bash
python3 projets/documents-metabase-debutant/preparer_donnees.py          # une fois (entrepôt, import, questions)
python3 projets/documents-metabase-debutant/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/documents-metabase-debutant)
python3 projets/documents-metabase-debutant/preparer_donnees.py --document
LANGUAGE=fr LANG=fr_FR.UTF-8 DISPLAY=:99 node outils/enregistrement/moteur.js projets/documents-metabase-debutant --record travail/documents-metabase-debutant/raw.mkv
python3 outils/montage/rendu_parallele.py --projet projets/documents-metabase-debutant --raw travail/documents-metabase-debutant/raw.mkv --audio travail/documents-metabase-debutant/voix_fr.wav --sortie travail/documents-metabase-debutant/video.mp4
```
`LANGUAGE=fr` : sans lui, la boîte d'impression de Chromium est en anglais (« Print », « Save as PDF »).
