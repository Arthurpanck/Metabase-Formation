# La carte arborescente dans Metabase (création : prototype sous-titré, puis version doublée)

Création originale, sans vidéo d'origine. Deux temps : un **prototype sous-titré sans voix** (gardé dans `apercu/`),
puis, sur décision de la session parente (exemple, place et format validés pour l'utilisateur), la **version finale
doublée** : [`videos_fr/La carte arborescente - FR (doublage Clémence).mp4`](../../videos_fr/La%20carte%20arborescente%20-%20FR%20(doublage%20Cl%C3%A9mence).mp4)
(3:21, habillée : miniature Intermédiaire, fin commune, −16,1 LUFS, stéréo), fiche d'intégration [`fiche.json`](fiche.json),
miniature [`miniature.png`](miniature.png), sous-titres non incrustés [`sous_titres_fr.json`](sous_titres_fr.json) /
[`carte-arborescente.srt`](carte-arborescente.srt) (sur la vidéo habillée).

**Crédits ElevenLabs** (plafond fixé : 3 000) : compteur `api.elevenlabs.io/v1/user/subscription` **120 202 avant**,
**122 866 après** (+2 664, compteur partagé avec d'autres sessions et mis à jour en différé) ; 33 répliques,
**2 779 caractères envoyés**, une génération par réplique, **aucune régénération** (Whisper `medium` puis `small` et
`large-v3` sur les 4 répliques douteuses : toutes justes). Metabase **v0.65.9.2** FR (`mirror.gcr.io/metabase/metabase:latest`), édition
libre, base d'exemple, plein cadre 1600×900 CSS à dpr 1,5. Pourquoi cet exemple, place proposée, ce qui a été vérifié :
[`CONCEPTION.md`](CONCEPTION.md).

**Prototype** (avant la voix, texte un peu plus long) : [`apercu/carte-arborescente-prototype-sous-titre.mp4`](apercu/carte-arborescente-prototype-sous-titre.mp4)
(1920×1080, ≈ 3 min 45, sous-titres incrustés, muet), sous-titres [`sous_titres_fr.json`](sous_titres_fr.json) (et
`apercu/carte-arborescente-prototype.srt`).

| Fichier | Rôle |
|---|---|
| `outils_projet/phrases.py` | **source unique du texte** : 33 phrases (scène, texte, texte lu, plan, durée mini des gestes) |
| `outils_projet/ecrire_script.py` | → `storyboard.json` (créneaux estimés à 14,5 car./s, comme une future voix), `script_fr.json`, `sous_titres_fr.json` (≤ 2 lignes de 42 car., jamais coupés dans un libellé cité ni avant « : ») |
| `outils_projet/temps.py` | voix d'abord : `temps.py <clips>` pose les répliques réelles à la suite (écart 0,45 s, 0,9 s entre scènes, durée mini des gestes) → `temps.json`, t de `script_fr.json`, `montage.duree` ; `temps.py mots voix_fr.wav` → `mots.json` (Whisper) |
| `outils_projet/montage.py` | → `config.json > montage.zooms` (éditeur ×1,25 ; onglets « Données » et « Affichage » ×1,6), calculés sur les mêmes créneaux |
| `preparer_donnees.py` | format français des nombres de l'instance ; `--reset` supprime ce qu'une prise aurait enregistré |
| `scenes.js` | Nouveau › Question › Invoices › somme de Payment par Plan puis Account → Country › Visualiser › barres › camembert › Carte arborescente › lecture › zoom Premium, menu, retour › réglages (ordre inversé puis rétabli, valeurs des feuilles) › limites. `T(n, d)` / `W(n, /mot/)` = début réel d'une réplique (`temps.json`) / d'un mot Whisper (`mots.json`, plusieurs mots possibles), à défaut estimés ; gestes lisibles (`clic`/`survol`, règle 7) |
| `anchors_reference.json` | ancres de la prise du prototype |

## Refaire le prototype

```bash
outils/metabase/demarrer_metabase.sh --neuf && (cd outils/metabase && python3 configurer_metabase.py --langue fr)
P=projets/carte-arborescente; W=travail/carte-arborescente
python3 $P/outils_projet/ecrire_script.py && python3 $P/outils_projet/montage.py
(cd outils/metabase && python3 ../../$P/preparer_donnees.py --reset && python3 nouvel_utilisateur.py ../../$P)
node outils/enregistrement/moteur.js $P --debug --explore --dbg $W/ecran          # test à vide + libellés à l'écran
python3 outils/i18n/glossaire.py verifier $P/script_fr.json $P/storyboard.json --ecran $W/ecran       # 0 bloquant
python3 outils/i18n/glossaire.py verifier $P/sous_titres_fr.json $P/storyboard.json --ecran $W/ecran  # 0 bloquant
Xvfb :99 -screen 0 2400x1488x24 -nolisten tcp &
(cd outils/metabase && python3 ../../$P/preparer_donnees.py --reset && python3 nouvel_utilisateur.py ../../$P)
DISPLAY=:99 node outils/enregistrement/moteur.js $P --record $W/raw.mkv
python3 outils/montage/sous_titres.py $P/sous_titres_fr.json $W/st.ass $P/apercu/carte-arborescente-prototype.srt
python3 outils/montage/rendu_parallele.py --projet $P --raw $W/raw.mkv --ass $W/st.ass --sortie $P/apercu/carte-arborescente-prototype-sous-titre.mp4
```

## Version doublée (refaire)

```bash
P=projets/carte-arborescente; W=travail/carte-arborescente
ELEVENLABS_API_KEY=x python3 outils/doublage/generer_voix_api.py $P/script_fr.json $W/clips --voice i21CEl4V2LyRfaESBSjO --modele eleven_v4 --seul 1   # test
ELEVENLABS_API_KEY=x python3 outils/doublage/generer_voix_api.py $P/script_fr.json $W/clips --voice i21CEl4V2LyRfaESBSjO --modele eleven_v4
python3 $P/outils_projet/temps.py $W/clips && python3 $P/outils_projet/ecrire_script.py
python3 outils/doublage/assembler_voix.py $P/script_fr.json $W/clips $W/voix_fr.wav --duree 198
python3 $P/outils_projet/temps.py mots $W/voix_fr.wav && python3 $P/outils_projet/montage.py
(cd outils/metabase && python3 ../../$P/preparer_donnees.py --reset && python3 nouvel_utilisateur.py ../../$P)
DISPLAY=:99 node outils/enregistrement/moteur.js $P --record $W/raw.mkv
python3 outils/montage/rendu_parallele.py --projet $P --raw $W/raw.mkv --audio $W/voix_fr.wav --sortie $W/rendu.mp4
python3 outils/montage/habiller.py $W/rendu.mp4 --titre "Carte arborescente" --playlist Intermédiaire --mode contenu --vignette 84 --sortie $W/habille.mp4 --png $P/miniature.png
python3 outils/montage/ajouter_fin.py $W/habille.mp4 "videos_fr/La carte arborescente - FR (doublage Clémence).mp4" --depuis-carte
```
Contrôles faits : glossaire `--ecran` à 0 bloquant (script et sous-titres), une image par réplique comparée au texte,
détection des infobulles sombres à 2 i/s sur toute la vidéo (seules restent celles voulues : une barre, phrase 9 ;
l'infobulle de groupe, phrase 18), transcription Whisper de la vidéo finale, −16,1 LUFS.

## Écarts connus

- **Pourcentages au format anglais** à 4 décimales (« 63.6684% ») alors que les montants suivent le format français de
  l'instance (« 6 704 097,2 ») : comportement de Metabase 0.65.9.2 (issue #86840 en cours).
- Données de la base d'exemple en anglais : noms de colonnes (« Payment », « Plan », « Account → Country »), formules
  (« Basic », « Business », « Premium ») et **codes pays ISO** (« US », « RO », « GT ») ; la voix dit les noms des pays.
- **Infobulles** de la carte : seulement sur les petits rectangles sans libellé, et invisibles en `--debug` headless ;
  le scénario évite de les traverser (curseur conduit par-dessous la carte, par les bandeaux, ou vers la droite : un
  trajet en arc vers la gauche plonge dans les petits rectangles), sauf à la phrase 18 qui les montre exprès. Le
  prototype garde une infobulle de passage (phrase 15) ; la version doublée n'en a plus.
- Version doublée : gestes de la phrase 3 (Nouveau › Question › table) jusqu'à 1,3 s après leur mot.
- Le retour à la vue d'ensemble joue une animation d'ECharts (une demi-seconde de rectangles qui se replacent).
- Barre latérale de l'accueil ouverte (état par défaut d'un compte neuf).
- Le triangle d'avertissement des valeurs négatives est **dit**, pas montré (l'exemple n'a pas de valeurs négatives).
