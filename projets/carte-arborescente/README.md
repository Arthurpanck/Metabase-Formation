# La carte arborescente dans Metabase (création, prototype sous-titré)

Création originale, **sans vidéo d'origine et sans voix** (aucun crédit ElevenLabs) : un prototype pour valider le
script et l'exemple avant tout doublage. Metabase **v0.65.9.2** FR (`mirror.gcr.io/metabase/metabase:latest`), édition
libre, base d'exemple, plein cadre 1600×900 CSS à dpr 1,5. Pourquoi cet exemple, place proposée, ce qui a été vérifié :
[`CONCEPTION.md`](CONCEPTION.md).

**Prototype** : [`apercu/carte-arborescente-prototype-sous-titre.mp4`](apercu/carte-arborescente-prototype-sous-titre.mp4)
(1920×1080, ≈ 3 min 45, sous-titres incrustés, muet), sous-titres [`sous_titres_fr.json`](sous_titres_fr.json) (et
`apercu/carte-arborescente-prototype.srt`).

| Fichier | Rôle |
|---|---|
| `outils_projet/phrases.py` | **source unique du texte** : 33 phrases (scène, texte, texte lu, plan, durée mini des gestes) |
| `outils_projet/ecrire_script.py` | → `storyboard.json` (créneaux estimés à 14,5 car./s, comme une future voix), `script_fr.json`, `sous_titres_fr.json` (≤ 2 lignes de 42 car., jamais coupés dans un libellé cité ni avant « : ») |
| `outils_projet/montage.py` | → `config.json > montage.zooms` (éditeur ×1,25 ; onglets « Données » et « Affichage » ×1,6), calculés sur les mêmes créneaux |
| `preparer_donnees.py` | format français des nombres de l'instance ; `--reset` supprime ce qu'une prise aurait enregistré |
| `scenes.js` | Nouveau › Question › Invoices › somme de Payment par Plan puis Account → Country › Visualiser › barres › camembert › Carte arborescente › lecture › zoom Premium, menu, retour › réglages (ordre inversé puis rétabli, valeurs des feuilles) › limites. `T(n, d)` / `W(n, /mot/)` = instant estimé d'une phrase ou d'un mot ; gestes lisibles (`clic`/`survol`, règle 7) |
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

## Passer à la vraie vidéo (après validation)

Méthode « voix d'abord » (`projets/filtres-tableau-section-question/`, docs/RETEX.md §89) : générer une réplique par
phrase de `script_fr.json` (`texte_oral`), horodater les mots, remplacer dans `scenes.js` les créneaux estimés par les
instants réels (`T`, `W` lisent aujourd'hui `storyboard.json`), refaire la prise, puis habillage (miniature, fin).

## Écarts connus

- **Pourcentages au format anglais** à 4 décimales (« 63.6684% ») alors que les montants suivent le format français de
  l'instance (« 6 704 097,2 ») : comportement de Metabase 0.65.9.2 (issue #86840 en cours).
- Données de la base d'exemple en anglais : noms de colonnes (« Payment », « Plan », « Account → Country »), formules
  (« Basic », « Business », « Premium ») et **codes pays ISO** (« US », « RO », « GT ») ; la voix dit les noms des pays.
- **Infobulles** de la carte : seulement sur les petits rectangles sans libellé, et invisibles en `--debug` headless ;
  le scénario évite de les traverser (curseur conduit par-dessous la carte ou par les bandeaux), sauf à la phrase 18
  qui les montre exprès. Reste une infobulle de groupe d'environ 1 s pendant un trajet (phrase 15, vers 1:26).
- Le retour à la vue d'ensemble joue une animation d'ECharts (une demi-seconde de rectangles qui se replacent).
- Barre latérale de l'accueil ouverte (état par défaut d'un compte neuf).
- Le triangle d'avertissement des valeurs négatives est **dit**, pas montré (l'exemple n'a pas de valeurs négatives).
