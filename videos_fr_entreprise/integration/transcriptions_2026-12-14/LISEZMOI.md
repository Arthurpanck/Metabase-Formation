# Transcriptions des 59 vidéos livrées (14 décembre 2026)

Audio réel des fichiers de `1-debutant/`, `2-intermediaire/`, `3-avance/`, état de l'intégration du 12 décembre
après le déplacement du mode Recherche (Intermédiaire 20) : faster-whisper `small`, fr, `beam_size=1`, CPU int8, script [`transcrire.py`](transcrire.py).
Un fichier par vidéo, `<dossier>_<rang>.txt` ; chaque ligne : n°, début (s), fin (s), texte. Les instants incluent les
2,5 s de miniature d'ouverture. Whisper déforme des noms (« Métabase », « bars », « antonnoir ») : texte de contrôle,
pas de sous-titres.

Les transcriptions datées du 3 décembre ([`../transcriptions/`](../transcriptions/)) restent en l'état (rangs d'alors).
Les vidéos inchangées depuis la première passe (même fichier) reprennent leur transcription ; les autres sont
transcrites à nouveau. Elles ont servi à relire l'enchaînement des vidéos sur l'audio livré, et non sur les `script_fr.json` des projets,
qui ne reflètent pas toujours les retouches faites ensuite (fins resserrées, appels à l'action retirés, remontages).

Mini-ajustements du 14 décembre (renvois vers d'autres vidéos retirés, PDF du Débutant 08) : transcriptions refaites pour
Débutant 08, 16, 23, 26 ; Intermédiaire 17 ; Avancé 01, 02, 03, 05, 06, 07.

Passage « partir d'un modèle » ajouté à l'Avancé 10 (14 décembre) : transcription refaite pour Avancé 10.
3e passe : transcriptions refaites pour Débutant 12, 15, 16 ; Avancé 04, 07.
