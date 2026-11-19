# Projet : « How do charts mislead? Data visualization pitfalls and Simpson's Paradox » (031, 8 min 28)

L'original n'est **pas** une démo d'interface : c'est un montage animé (graphiques au style Metabase qui se construisent
et changent d'échelle, titres de section, diapositive récapitulative à 3 cartes, panneaux « Confounder / Mediator »,
vignette face cam en haut à droite, carte de fin « Subscribe »). Aucun clic. La version française ne montre que
**Metabase 0.65.6.1 en français, rejoué réellement** :

| Original | Version française |
|---|---|
| graphique animé (données inventées, libellés anglais, dollars) | même graphique recréé en question SQL à données littérales (chiffres mesurés sur l'original, libellés FR, euros), dans un **tableau de bord public** plein cadre, affiché par une **coupe** au milieu du fondu de l'original |
| changement d'échelle animé (axe droit élargi, axe Y ramené à 0) | même question avec un autre réglage d'axe : « Détacher de zéro » (courbes réglées pour se superposer) puis axes à zéro ; plage commune 0-15 (le croisement disparaît) ; plage 3-4 % puis 0-4 % (axe tronqué) |
| pastille qui parcourt les points, cercle sur le croisement, cadres verts / roses, flèches, cote « 0.8 pts » | **survols** réels aux mêmes instants : infobulle et mise en évidence ECharts (barre, point, série) |
| grisage d'« Organic » et « Referral » | survol de la légende « Payant » : Metabase grise lui-même les autres séries |
| titre de section qui apparaît par-dessus le graphique | carte de texte d'en-tête (vide, puis remplie : même mise en page) |
| diapositive à 3 cartes, carte en évidence | tableau de bord « Comment les graphiques nous trompent » : la carte active garde son fond, les autres l'ont retiré, et le curseur la survole |
| panneaux Confounder / Mediator construits pas à pas | tableau de bord en 5 étapes (cartes vides remplies une à une), « B gagne » / « A gagne » |
| face cam (vignette), écran blanc « final boss », carte de fin « Subscribe » | non repris ; page vide à 374,6 s ; fondu de fin à 497,75 s sur le fond |

| Fichier | Rôle |
|---|---|
| `preparer_donnees.py` | crée les 20 questions et les 32 pages publiques, le format français des nombres ; rejouable (supprime d'abord la création précédente) ; `--reset` vérifie seulement |
| `scenes.js` | 10 scènes minutées : coupes (`coupe`), survols calculés sur les étiquettes SVG (`txt`), sur les graduations (`pt`, `graduation`, axe gauche ou droit), sur la légende ou les cartes de texte (`html`) |
| `config.json` | viewport 1600×900 ×1,5, plein cadre 1920×1080, aucun zoom, fondu de fin, voix |
| `storyboard.json`, `transcription_en.json` | analyse de l'original : 26 scènes, 13 graphiques mesurés, 19 annotations, textes à l'écran |
| `script_fr.json`, `sous_titres_fr.json` | répliques (traducteur voyant), 0 bloquant au vérificateur |
| `anchors_reference.json` + `raw_reference.t0` | calage de la prise livrée |

Ordre d'une prise :
```bash
python3 projets/how-do-charts-mislead/preparer_donnees.py          # une fois (ou pour tout recréer)
python3 projets/how-do-charts-mislead/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/how-do-charts-mislead)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/how-do-charts-mislead --record travail/how-do-charts-mislead/raw.mkv
python3 outils/montage/rendu_parallele.py --projet projets/how-do-charts-mislead --raw travail/how-do-charts-mislead/raw.mkv --audio travail/how-do-charts-mislead/voix/voix_fr.wav --sortie videos_fr/X.mp4
```

Pièges propres à ce projet : pendant le survol d'une série d'un graphique à double axe, Metabase masque les graduations
de l'autre axe (positions à relever au repos) ; la mise en évidence d'une série masque les étiquettes des autres
(relever toutes les positions avant les survols) ; les montants « 100 k€ » / « 400 k€ » existent aussi en graduation
(option `barre` de `txt`).
