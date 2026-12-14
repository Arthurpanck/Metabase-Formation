# Section « retirer les colonnes inutiles » (ajout du 14 décembre 2026 à la vidéo Intermédiaire n° 05)

Section de 37,4 s ajoutée à `videos_fr_entreprise/2-intermediaire/05 - Comprendre ce qu'est une jointure - de RECHERCHEX à la
base de données.mp4`, à la demande de l'utilisateur : « montrer que parfois on n'a pas besoin de toutes les colonnes et
comment on peut les retirer dans l'éditeur visuel (pour éviter d'avoir des tables à rallonge) ».
Rapport : `videos_fr_entreprise/_refontes/types-de-jointures/RAPPORT_colonnes.md`.

**Reportée le 14 décembre 2026 dans la refonte** (« 05 - Jointures Metabase - relier plusieurs tables et choisir le bon
type.mp4 », 4:58 → 5:35, à 244,333 s, avant « Allons plus loin ») par `inserer_refonte.py`, sans nouvelle prise : la démo
des 4 types de la refonte est la même vidéo (bloc D de `../refonte/montage.json`), donc la section de la vidéo de 6:15
(images 9463-10585) s'y raccorde telle quelle ; seul le fondu vers la carte « Pour aller plus loin » est recalculé.
Rapport : `videos_fr_entreprise/_refontes/types-de-jointures/RAPPORT_colonnes_refonte.md`. La vidéo de 6:15 (source de la
section) est sur la branche `claude/inter05-retirer-colonnes` (commit 0103af70) :
```bash
git show "origin/claude/inter05-retirer-colonnes:videos_fr_entreprise/2-intermediaire/05 - Comprendre ce qu'est une jointure - de RECHERCHEX à la base de données.mp4" > travail/jc/matin.mp4
python3 projets/from-xlookup-to-database-joins/colonnes/inserer_refonte.py <refonte 4:58, commit 8981a77> travail/jc/matin.mp4 <sortie.mp4>
```

**Emplacement** : à la fin de la démonstration des types de jointure (`../types-jointures`), avant le motion design
« Au fond, RECHERCHEX se comporte comme une jointure externe gauche ». La première démonstration de l'éditeur (2:20) aurait
été plus naturelle, mais la démonstration des types, plus loin, montre de nouveau les 7 colonnes et se sert de
« Produits → ID produit » (produits 1, 3, 10 de la jointure droite) : y retirer des colonnes aurait contredit l'écran.
Après la section, plus aucun écran de Metabase : rien à recaler.

Même méthode que `../types-jointures` (voix d'abord, gestes calés sur les mots, section rendue à part puis insérée) :

| Fichier | Rôle |
|---|---|
| `preparer_donnees.py` | appelle `../types-jointures/preparer_donnees.py` (base « test » + commande 11) |
| `script_fr.json` | 4 répliques c01-c04 (`t` écrit par `temps.py plan`) |
| `storyboard.json` | storyboard minimal pour `glossaire.py verifier … --ecran` (0 bloquant, glossaire 0.65.6.1) |
| `evenements.json`, `temps.py`, `mots.json`, `temps.json` | gestes `[réplique, mot, décalage]` → instants (Whisper sur chaque clip rogné) ; `temps.py voix` = piste de la section à -16 LUFS |
| `scenes.js` | scène `demo` : part du dernier écran de la section précédente (jointure externe droite, 13 lignes, curseur au même point), « Éditeur », flèche « Choisir des colonnes » de « Produits » → « Tout sélectionner » (décoche tout) → « Nom », « Prix » ; flèche de « Commandes » (bloc « Données ») → « ID produit » décoché ; « Visualiser » → 5 colonnes. `cliquer()` : trajets à 500 px/s, arrêt ancré de 0,6 s |
| `montage.py` | `config.json > montage` : 3 zooms (le 1er = celui de la fin de la section précédente, déjà en place à t = 0) |
| `inserer.py` | insertion dans la vidéo livrée (image 9463 = 315,433 s ; son mono → stéréo -3,01 dB) |

Refaire :
```bash
SP=projets/from-xlookup-to-database-joins/colonnes
# Metabase 0.65.6.1 : METABASE_IMAGE=mirror.gcr.io/metabase/metabase:v0.65.6.1 outils/metabase/demarrer_metabase.sh --neuf ; configurer_metabase.py --langue fr
python3 $SP/preparer_donnees.py
# voix (déjà générées : travail/col/clips/NN.mp3)
(cd $SP && python3 temps.py mots ../../../travail/col/clips && python3 temps.py plan ../../../travail/col/clips && python3 montage.py \
  && python3 temps.py voix ../../../travail/col/clips ../../../travail/col/voix_section.wav)
python3 $SP/preparer_donnees.py --reset && (cd outils/metabase && python3 nouvel_utilisateur.py ../../$SP)
DISPLAY=:99 node outils/enregistrement/moteur.js $SP --record travail/col/raw2.mkv
python3 outils/montage/rendu_parallele.py --projet $SP --raw travail/col/raw2.mkv --audio travail/col/voix_section.wav --sortie travail/col/section2.mp4
python3 $SP/inserer.py <vidéo livrée de 5:38> travail/col/section2.mp4 <sortie.mp4>
```
`anchors_reference.json` + `raw_reference.t0` : calage de la prise livrée (prise 2).
