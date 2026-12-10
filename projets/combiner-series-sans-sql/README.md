# Répartition et total sur un même graphique Metabase, sans SQL (création, Intermédiaire)

Barres empilées d'un indicateur réparti par catégorie **et** courbe d'un autre indicateur global, sur l'axe de droite,
sans SQL. Metabase **v0.65.9.2** FR, plein cadre 1600×900 CSS. **Version finale doublée** (Clémence, `eleven_v4`,
37 répliques, « la voix fait le tempo ») : `videos_fr/Répartition et total sur un même graphique Metabase, sans SQL - FR
(doublage Clémence).mp4` ; fiche d'intégration [`fiche.json`](fiche.json) ; prototype sans voix gardé dans `apercu/`. Choix, plan, points à valider : [CONCEPTION.md](CONCEPTION.md).
Recherche des méthodes (A visualiseur, B ancienne série, C SumIf, D SQL) : [recherche/RECHERCHE.md](recherche/RECHERCHE.md).

| Fichier | Rôle |
|---|---|
| `ecrire_script.py` | **source unique du texte** (37 répliques) → `storyboard.json`, `script_fr.json`, `sous_titres_fr.json` ; tempo estimé (15 car./s) tant qu'il n'y a pas de voix |
| `preparer_donnees.py` | collection « Ventes », questions « Chiffre d'affaires par catégorie » (2 regroupements, empilée) et « Clients par mois », tableau de bord « Suivi des ventes 2026 » ; champs francisés ; `--reset` avant chaque prise |
| `scenes.js` | 5 scènes : `besoin`, `blocage` (éditeur), `methode1` (Visualiser autrement), `methode2` (SumIf), `conclusion` ; `W(n, /mot/)` = mot de la réplique (mots.json de la voix, sinon estimé par sa position dans le texte) |
| `config.json` | viewport, compte filmé (Claire Moreau), `montage.duree` écrite par `ecrire_script.py` |
| `recherche/` | scripts d'exploration Playwright, `creer_objets.py` (`--supprimer` avant une prise), captures |
| `apercu/` | prototype sous-titré (1re version du texte) |
| `voix_temps.py` | `plan` : temps des répliques depuis les clips, storyboard recalé, zooms ; `mots` : mots.json (Whisper) |
| `fiche.json` | fiche d'intégration (titre, miniature, playlist, rang, description, prérequis) |

## Crédits ElevenLabs
Compteur `GET /v1/user/subscription` (`character_count`) : **121 424 avant** (10 déc. 2026, 18 h 47 UTC), **124 934
après** → **3 510 crédits** pour cette vidéo (plafond 4 000). Détail : réplique 1 seule en test (95 car.), puis les
36 autres ; 3 répliques reformulées après contrôle Whisper (« le mois » entendu « le moins » ×2, « Distinct » entendu
« distant ») : 3 280 caractères pour les 37 répliques finales + 274 pour les 3 versions remplacées (gardées en `.bak`).

## Refaire la version doublée (voix d'abord)
```bash
P=projets/combiner-series-sans-sql
python3 $P/ecrire_script.py                     # texte, storyboard ESTIMÉ, zooms par phrase (montage.zooms_phrases)
ELEVENLABS_API_KEY=x python3 outils/doublage/generer_voix_api.py $P/script_fr.json travail/combiner-series/clips_api --seul 1   # test
ELEVENLABS_API_KEY=x python3 outils/doublage/generer_voix_api.py $P/script_fr.json travail/combiner-series/clips_api            # le reste
# clips_api/NN.mp3 (ordre du script) -> clips/id/<id>.mp3, puis :
python3 $P/voix_temps.py plan travail/combiner-series/clips       # temps.json, storyboard recalé (storyboard_estime.json gardé), zooms, durée
python3 outils/doublage/assembler_voix.py $P/script_fr.json travail/combiner-series/clips travail/combiner-series/voix_fr.wav --duree 241.6
python3 $P/voix_temps.py mots travail/combiner-series/voix_fr.wav  # mots.json : W() de scenes.js cale chaque geste sur son mot
python3 $P/preparer_donnees.py --reset && (cd outils/metabase && python3 nouvel_utilisateur.py ../../$P)
DISPLAY=:99 node outils/enregistrement/moteur.js $P --record travail/combiner-series/raw3.mkv
python3 -c "print(float(open('travail/combiner-series/raw3.mkv.t0').read())+0.2)" > travail/combiner-series/raw3.t0plus
python3 outils/montage/rendu_parallele.py --projet $P --raw travail/combiner-series/raw3.mkv --t0 travail/combiner-series/raw3.t0plus \
  --audio travail/combiner-series/voix_fr.wav --sortie travail/combiner-series/final_brut2.mp4
python3 outils/montage/habiller.py travail/combiner-series/final_brut2.mp4 --titre "Répartition + total\nsur un même graphique" \
  --playlist Intermédiaire --mode contenu --sortie "videos_fr/…" --png $P/miniature.png
```
`anchors_reference.json` / `raw_reference.t0plus` : ancres de la prise livrée.

## Refaire le prototype
```bash
P=projets/combiner-series-sans-sql
python3 $P/ecrire_script.py
python3 $P/recherche/creer_objets.py --supprimer          # si la recherche a été rejouée sur la même instance
python3 $P/preparer_donnees.py                            # une fois -> ids.json ; puis avant chaque prise :
python3 $P/preparer_donnees.py --reset && (cd outils/metabase && python3 nouvel_utilisateur.py ../../$P)
node outils/enregistrement/moteur.js $P --debug --explore --dbg travail/combiner-series/ecran2      # TERMINÉ
python3 outils/i18n/glossaire.py verifier $P/script_fr.json $P/storyboard.json --ecran travail/combiner-series/ecran2      # 0 bloquant
python3 outils/i18n/glossaire.py verifier $P/sous_titres_fr.json $P/storyboard.json --ecran travail/combiner-series/ecran2 # 0 bloquant
Xvfb :99 -screen 0 2400x1500x24 -nolisten tcp &
python3 $P/preparer_donnees.py --reset && (cd outils/metabase && python3 nouvel_utilisateur.py ../../$P)
DISPLAY=:99 node outils/enregistrement/moteur.js $P --record travail/combiner-series/raw.mkv
python3 -c "print(float(open('travail/combiner-series/raw.mkv.t0').read())+0.2)" > travail/combiner-series/raw.t0plus
python3 outils/montage/sous_titres.py $P/sous_titres_fr.json travail/combiner-series/st.ass travail/combiner-series/st.srt
python3 outils/montage/rendu_parallele.py --projet $P --raw travail/combiner-series/raw.mkv --t0 travail/combiner-series/raw.t0plus \
  --ass travail/combiner-series/st.ass --sortie $P/apercu/combiner-series-prototype-sous-titre.mp4
```

## Écarts connus
- Prototype (`apercu/`) : pas de voix, tempo estimé, texte de la 1re version (39 répliques).
- La palette de Metabase 0.65 n'a pas de gris foncé : la courbe des clients est en **bleu foncé** (#227FD2), seule
  teinte qu'aucune barre n'utilise.
- Le visualiseur réattribue les couleurs des catégories (elles diffèrent de la question d'origine).
- Libellés de la base d'exemple restés en anglais (« Sample Database », « Orders », questions d'exemple).
