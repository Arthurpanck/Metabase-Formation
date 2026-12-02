# Personnaliser un graphique Metabase : formats, séries, axes, couleurs (`customize-your-charts`)

Création originale (sans vidéo d'origine), refonte R4 de `videos_fr_entreprise/`, playlist Débutant (rang proposé 9).
Livrable : `videos_fr_entreprise/_refontes/customize-your-charts/` (video.mp4, fiche.json, RETEX.md).
Metabase 0.65.8 en français, voix Clémence (`eleven_v4`), ≈ 7 min 19.

Chaîne (dans l'ordre) :
```bash
python3 projets/customize-your-charts/preparer_donnees.py --reset        # modèles Commandes / Produits, tableau de bord, 6 questions
python3 projets/customize-your-charts/plan.py [--voix]                   # PHRASES -> storyboard.json (+ t de script_fr.json, durée)
ELEVENLABS_API_KEY=… python3 outils/doublage/generer_voix_api.py projets/customize-your-charts/script_fr.json travail/customize-your-charts/clips/
python3 projets/customize-your-charts/plan.py --voix                     # durées réelles des clips
python3 outils/doublage/assembler_voix.py projets/customize-your-charts/script_fr.json travail/customize-your-charts/clips travail/customize-your-charts/voix_fr.wav --duree <durée + 1,5>
python3 projets/customize-your-charts/mots.py                            # mots horodatés -> travail/customize-your-charts/mots.json
python3 projets/customize-your-charts/sous_titres.py && python3 projets/customize-your-charts/cartes.py && python3 projets/customize-your-charts/montage.py
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/customize-your-charts)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/customize-your-charts --record travail/customize-your-charts/raw.mkv
python3 outils/montage/rendu_parallele.py --projet projets/customize-your-charts --raw travail/customize-your-charts/raw.mkv --audio travail/customize-your-charts/voix_fr.wav --sortie …
```
Les gestes de `scenes.js` et les cartes / zooms de `montage.py` sont accrochés aux mots de la voix (`W(id, 'mot')`) :
changer une réplique = la régénérer seule, puis `plan.py --voix`, assemblage, `mots.py`, `montage.py` et une prise.
