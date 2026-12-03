# Scripts de la QA globale Intermédiaire (décembre 2026)

Rapport : [`../intermediaire.md`](../intermediaire.md). Travail hors dépôt dans `/tmp/claude-0/qa` (variable `QA`).

| Script | Rôle |
|---|---|
| `planches.sh [sortie] [NN…]` | planches 1 image / 3 s, 5×4, horodatées |
| `bande.sh NN début durée [i/s] [sortie]` | bande serrée horodatée en temps absolu |
| `transcrire_tout.sh [NN…]` | Whisper `small` fr, mots horodatés → `transcriptions/NN.txt` (+ JSON hors dépôt) |
| `extrait.py vidéo a b` | Whisper mot à mot sur un extrait |
| `son_fins.py dossier sortie.json [NN…]` | sonie, canaux, voix, silences > 3,5 s, fin après la parole, image à 1 s / miniature |
| `env.py vidéo a b` | enveloppe du son par 50 ms |
| `clics.py`, `clics_tout.sh` | tics isolés |
| `logos.py`, `logos_tout.sh` | grilles de points (logo) à 2 i/s |
| `vitesse_tout.sh [NN…]` | `outils/analyse/vitesse_curseur.py` sur les vidéos, 3 en parallèle |
| `muet.py entrée sortie t…` | tics rendus muets à l'échantillon près (image copiée) |
| `couper_fixe.py entrée sortie a b` | retire [a, b] (image fixe, silence) |
| `tenir_image.py entrée sortie a b` | remplace les images de [a, b[ par l'image de b, son inchangé |
| `deplacer_voix.py`, `deplacer_voix_multi.py` | déplace un fragment de voix (image copiée) |
| `fin_mse.py` | écart d'image image par image sur la fin |
| `specs/03.json` | spec `outils/montage/figer_ralentir.py` de la correction de la 03 |
| `controles_intermediaire.md` | lignes Intermédiaire du dernier `integration/controles.py` (0 écart) |
