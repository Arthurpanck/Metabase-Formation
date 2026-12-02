# Refonte L2 « Importer un fichier Excel ou CSV dans Metabase » (débutant)

Livrable : `videos_fr_entreprise/_refontes/importer-un-fichier-csv/` (video.mp4, fiche.json, RETEX.md).
Remontage de la vidéo entreprise 2-intermediaire/11 (projet source `how-to-work-with-csvs-in-metabase`) + nouvelle prise
LibreOffice Calc (« Enregistrer sous » → CSV) + cartes + 9 nouvelles répliques.

| Fichier | Rôle |
|---|---|
| `montage.json` | spécification de `outils/montage/remonter.py` (segments, voix, masques, superpositions) |
| `cartes.py` → `plan.png`, `excel.png`, `recap.png` ; `c3_repris.png` | cartes (style de la vidéo d'origine) |
| `nouvelles_repliques.json` | texte des nouvelles répliques (glossaire : `glossaire.py verifier … --ecran ecran_tableur`) |
| `ecran_tableur/` | libellés de LibreOffice relevés sur la prise (format `.aria.yml` lu par le vérificateur) |
| `Exemple-commandes.xlsx` | classeur filmé (mêmes données que `../how-to-work-with-csvs-in-metabase/csv/Exemple-commandes.csv`) |
| `tableur/lancer.sh`, `tableur/prise.py`, `tableur/openbox_rc.xml`, `tableur/captures/` | prise LibreOffice (Xvfb :98, openbox, GTK3 fr) |

Refaire :
```bash
apt-get install -y libreoffice-l10n-fr libreoffice-gtk3 openbox xdotool language-pack-gnome-fr-base && locale-gen fr_FR.UTF-8
bash projets/importer-un-csv-debutant/tableur/lancer.sh && python3 projets/importer-un-csv-debutant/tableur/prise.py travail/l2/csv/tableur.mkv
ELEVENLABS_API_KEY=x python3 outils/doublage/generer_voix_api.py projets/importer-un-csv-debutant/nouvelles_repliques.json travail/l2/csv/clips
python3 outils/montage/remonter.py projets/importer-un-csv-debutant/montage.json
```
`montage.json` lit la vidéo source par le lien `travail/l2/src/csv.mp4` → vidéo entreprise 2-intermediaire/11 ;
la phrase « Puis cliquez sur ce bouton d'import » est extraite de la source (43,2-45,75 s) dans `travail/l2/csv/phrase_import.wav`.
