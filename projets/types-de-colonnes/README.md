# Création originale « Les types de colonnes dans Metabase » (`types-de-colonnes`)

**Version de production (10 décembre 2026)** : `videos_fr_entreprise/_refontes/types-de-colonnes/video.mp4` (164,6 s habillée,
1920×1080, Metabase **0.65.9.2** FR, mode clair, compte administrateur neuf), **voix Clémence** (ElevenLabs `eleven_v4`,
23 répliques, 2 140 caractères), miniature d'ouverture, carte « Merci d'avoir regardé ! » et fin animée communes, −16 LUFS,
sous-titres à part (`video.srt`, non incrustés). Fiche YouTube : `fiche.json`. Le prototype sous-titré sans voix (184 s,
commit 5eb03ee) a été validé avant ce passage à la voix.

Pas de vidéo d'origine : **la voix fait le tempo**. `outils_projet/temps.py` mesure chaque clip, place les répliques
(`script_fr.json > t`), horodate chaque mot (Whisper medium, `temps.json`) ; `scenes.js` (`W(id, motif)`),
`outils_projet/montage.py` (zooms, carte) et `outils_projet/sous_titres.py` le lisent d'eux-mêmes.

| Fichier | Rôle |
|---|---|
| `outils_projet/phrases.py` | les 23 répliques (scène, texte FR, plan à l'écran, durée mini des actions) : **source du texte** |
| `outils_projet/storyboard.py` → `storyboard.json`, `script_fr.json` | créneaux (14 car./s, 0,6 s entre répliques, 1 s aux changements de scène) |
| `outils_projet/sous_titres.py` → `sous_titres_fr.json` | blocs de 2 lignes de 42 car. au plus, espaces insécables (« », :, ?), libellés cités jamais coupés |
| `outils_projet/montage.py` | zooms à point fixe et carte récapitulative → `config.json > montage` |
| `outils_projet/temps.py` | (repris de `sql-ordre-cte-decoupage`) recalage sur la voix réelle si le doublage est validé |
| `cartes.py` → `cartes/recap.png` | carte récapitulative fixe (type de données / type sémantique) |
| `preparer_donnees.py` | rien à créer ; `--reset` remet `Orders.Total` sans type sémantique (la prise le passe en « Devise ») et vérifie les autres types montrés |
| `scenes.js` | Orders (accroche) → « Filtre » par type → Accounts (texte, booléen) → « Résumer » → en-têtes, clé étrangère → People (lien, degrés, carte) → « Métadonnées des tables » : Total → « Devise » → « Total ($) » |

## Refaire

```bash
METABASE_IMAGE=mirror.gcr.io/metabase/metabase:v0.65.9.2 outils/metabase/demarrer_metabase.sh --neuf
(cd outils/metabase && python3 configurer_metabase.py --langue fr)
Xvfb :99 -screen 0 2400x1600x24 -nolisten tcp &
P=projets/types-de-colonnes; W=travail/types-de-colonnes
python3 $P/outils_projet/storyboard.py                 # phrases.py -> storyboard.json, script_fr.json (texte_oral : ORAL)
python3 $P/preparer_donnees.py --reset && (cd outils/metabase && python3 nouvel_utilisateur.py ../../$P)
DISPLAY=:99 node outils/enregistrement/moteur.js $P --debug --explore --dbg $W/ecran
python3 outils/i18n/glossaire.py verifier $P/script_fr.json $P/storyboard.json --ecran $W/ecran        # 0 bloquant
ELEVENLABS_API_KEY=x python3 outils/doublage/generer_voix_api.py $P/script_fr.json $W/clips --seul 1  # test, puis sans --seul
python3 $P/outils_projet/temps.py $W/clips              # t des répliques, temps.json, montage.duree
python3 $P/outils_projet/montage.py && python3 $P/outils_projet/sous_titres.py
python3 outils/doublage/assembler_voix.py $P/script_fr.json $W/clips $W/voix_fr.wav --duree 160.91
python3 $P/preparer_donnees.py --reset && (cd outils/metabase && python3 nouvel_utilisateur.py ../../$P)
DISPLAY=:99 node outils/enregistrement/moteur.js $P --debug    # 0 « MOT INTROUVABLE », 0 « DÉPART COMPRIMÉ »
python3 $P/preparer_donnees.py --reset && (cd outils/metabase && python3 nouvel_utilisateur.py ../../$P)
DISPLAY=:99 node outils/enregistrement/moteur.js $P --record $W/raw.mkv
python3 -c "print(float(open('$W/raw.mkv.t0').read())+0.2)" > $W/raw.t0corr
python3 outils/montage/rendu_parallele.py --projet $P --raw $W/raw.mkv --t0 $W/raw.t0corr --audio $W/voix_fr.wav --sortie $W/rendu.mp4
# 1 image de chargement restée avant la fiche produit (retard de x11grab) : image 2867 remplacée par la 2866 (à revérifier après une autre prise)
ffmpeg -i $W/rendu.mp4 -i $W/rendu.mp4 -filter_complex "[0:v][1:v]freezeframes=first=2867:last=2867:replace=2866[v]" -map "[v]" -map 0:a -c:v libx264 -crf 17 -c:a copy $W/rendu_ff.mp4
python3 outils/montage/habiller.py $W/rendu_ff.mp4 --titre $'Les types\nde colonnes' --playlist Débutant --mode remplacer \
  --coupe 158.9 --sortie $W/hab/habillee.mp4 --png $W/hab/mini.png --planche $W/hab/planche.png
python3 outils/montage/ajouter_fin.py $W/hab/habillee.mp4 $W/hab/finale.mp4 --depuis-carte
python3 outils/montage/sous_titres.py $P/sous_titres_fr.json $W/st.ass $W/st.srt && ffmpeg -itsoffset 2.5 -i $W/st.srt -c copy $W/video.srt
```

## Écarts et choix

- Les noms de tables et de colonnes de la base d'exemple restent en anglais (Orders, Total, Created At…), comme à l'écran.
- Formats de l'instance non francisés (« 37.65 », « février 11, 2028, 9:40 PM »), comme dans les autres vidéos de la série.
- Les fiches d'en-tête et les descriptions des champs de la base d'exemple sont en anglais (« The total billed amount. »).
- Le compte filmé est administrateur (la dernière scène ouvre l'administration) ; la voix précise que seuls les
  administrateurs règlent les types dans « Métadonnées des tables ».
- Boutons Metabot masqués (hors sujet).
- Whisper entend « boulet un » pour « booléen », « moi » pour « mois », « Corrigons » : homophones de la transcription ;
  les motifs de `W()` en tiennent compte (`^(boul|bool)`, `^moi`, `^corrig`). « DOUBLE PRECISION » est lu
  « double précision » (`texte_oral`), affiché tel quel dans les sous-titres.
- Le nom du produit affiché à la place de Product ID vient d'un réglage de la base d'exemple (valeurs d'affichage) :
  le texte dit « Ici, Metabase affiche… », pas « donc ».
- Notifications (« enregistré ») et onglet d'administration « IA » masqués (`MASQUES`) ; pied de page Metabase
  « Affichage des 2,000 lignes premiers » laissé tel quel (traduction de Metabase).

## Contrôle qualité (10 décembre 2026)

QA indépendante de la v2 : 2 bloquants, 7 à corriger, 11 mineurs ; tous traités dans la v4 (rendu livré), sauf M9
(textes anglais de la base d'exemple) et M4 (« Aucun type spécial » sur la fiche d'en-tête, texte jugé acceptable).
Règles retenues pour ce projet :
- un survol montre ce que dit le texte, jamais le contraire (Subtotal « Aucun type spécial » à « un montant ») ;
- dans la liste « Filtre », la ligne survolée remplace son icône par ⓘ : on survole la ligne VOISINE de celle dont on parle ;
- le curseur se gare hors des cellules (`REPOS_O`, à droite de Quantity), sinon une cellule reste surlignée ;
- un menu s'ouvre en plan large (le zoom sort avant le clic) ; une page qui charge est absorbée par un `anchor` posé
  après son chargement, et la réplique est allongée (durée mini 12,5 s) pour laisser la fiche ≥ 2 s à l'écran ;
- sous-titres : coupure équilibrée sur 2 lignes (de préférence après une ponctuation), apostrophes typographiques,
  fin bornée à la coupe vers le plan suivant.

## Version voix (10 décembre 2026) : deux passes de QA indépendante

- QA 1 (À CORRIGER, 0 bloquant) : clic produit trop tôt et 3,9 s de silence (réplique 14, durée mini 12,5 → 10,5 s),
  écrans de chargement avant la courbe, la fiche et la carte, survol de « Métadonnées des tables » en avance ; mineurs
  (en-tête State, repos du curseur, Discount ($) à « pas de dollar », curseur sur « Faux », apostrophes de la carte).
- QA 2 (À CORRIGER, 0 bloquant) : survol de « Faux » qui allumait « Plus d'options » (régression), une image de
  chargement restante, repos sur une cellule dans Accounts. Corrigé par `chargeSec()` (deux ancres sur la grille 30 i/s
  autour du chargement, attente de la disparition de « On fait de la science… »), visée à droite de « Faux », repos
  sur le pied de page ; la dernière image de chargement (retard de capture) remplacée par `freezeframes`. Vérifié image
  par image sur la courbe, la fiche, la carte et « Faux ». Rapports : `travail/types-de-colonnes/qa*/RAPPORT.md` (non versionnés).
- Écarts acceptés : « Somme de » entendu « Somme 2 » par Whisper (non régénéré), champ « Type sémantique » survolé au
  mot « base » (1,2 s avant « sémantique »), cellule Quantity surlignée 0,3 s (réplique 5).
