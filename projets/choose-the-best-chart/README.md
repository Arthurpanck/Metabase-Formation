# Projet : « How to choose the best chart for your data » (006, 4 min 42)

L'original n'est **pas** une démo d'interface : c'est un montage (face cam 28 %, diapositives bleues, graphiques Metabase
isolés annotés à la main, aide-mémoire PDF, carte de fin). La version française ne montre que **Metabase 0.65.6 en
français, rejoué réellement** :

| Original | Version française |
|---|---|
| graphique isolé (données inventées, libellés anglais) | même graphique recréé en question SQL à données littérales (libellés FR, euros), affiché en **tableau de bord public** sans interface, par une coupe à l'instant d'origine |
| annotations dessinées (flèches, ovales, surlignages) | **survols** réels aux mêmes instants : infobulle et mise en évidence ECharts |
| face cam, diapositives « Comparison / Composition / … », tuiles des 4 familles, aide-mémoire PDF | tableau de bord public **« Quel graphique choisir ? »** : un onglet par famille, cliqué à l'instant de la diapositive ; bouton « Télécharger en PDF » survolé quand la voix parle de l'aide-mémoire |
| générique (10 graphiques en rafale), titre « Which chart to use? » | rafale des mêmes graphiques en français (coupes de 0,1 s), puis le titre du tableau de bord |
| petit libellé de section en haut à gauche | titre de section bleu au-dessus de la fenêtre (`montage.titres`) |
| photo de spaghettis, mascotte, carte de fin YouTube | non repris ; fondu sur fond uni à 275,8 s |

| Fichier | Rôle |
|---|---|
| `preparer_donnees.py` | crée les 25 questions (SQL à données littérales + 4 questions d'exemple traduites), les 24 pages publiques et le format français des nombres ; rejouable (supprime d'abord la création précédente) ; `--reset` vérifie seulement (le scénario ne modifie rien) |
| `scenes.js` | 11 scènes minutées : coupes (`coupe`), survols calculés sur les étiquettes SVG des graphiques (`txt`), sur les graduations des axes (`val`) ou sur la légende HTML (`html`), clics d'onglets |
| `config.json` | fenêtre 1600×900 ×1,5, aucun zoom (l'original n'en a pas), titres de section, fondu de fin, voix |
| `storyboard.json`, `transcription_en.json` | analyse de l'original : 30 scènes, coupes, 64 actions, inventaire des données de chaque graphique |
| `script_fr.json` | 53 répliques (traducteur voyant), 0 bloquant au vérificateur |
| `anchors_reference.json` + `raw_reference.t0` | calage de la prise livrée (prise 3) |

Ordre d'une prise :
```bash
python3 projets/choose-the-best-chart/preparer_donnees.py          # une fois (ou pour tout recréer)
python3 projets/choose-the-best-chart/preparer_donnees.py --reset
DISPLAY=:99 node outils/enregistrement/moteur.js projets/choose-the-best-chart --record travail/choose-the-best-chart/raw.mkv
python3 outils/montage/rendu_parallele.py --projet projets/choose-the-best-chart --raw travail/choose-the-best-chart/raw.mkv --audio travail/choose-the-best-chart/voix/voix_fr.wav --sortie videos_fr/X.mp4
```
