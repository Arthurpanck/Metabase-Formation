# QA globale — playlist Avancé (17 vidéos), refonte de décembre 2026

Branche : `claude/qa-globale-avance` (depuis `claude/clever-brahmagupta-epk2hx`, commit 8c687b5 « QA globales lancées »).
Objet : les 17 vidéos de `videos_fr_entreprise/3-avance/`, regardées dans l'ordre comme un utilisateur avancé qui enchaîne
la playlist, après les audits A5 (01-08), A6 (09-16), A4 (17, ancienne Intermédiaire 01) et l'intégration. Priorité de la
consigne : les retouches A5 / A6 (ralentis, trajets recomposés, logos, fins), dont la QA indépendante avait été coupée.
Méthode reprise de [`maj_debutant/qa-globale.md`](../maj_debutant/qa-globale.md) ; scripts et transcriptions dans
[`avance/`](avance/), transcriptions Whisper dans [`avance/transcriptions/`](avance/transcriptions/).

Gravité : **bloquant** (gênant pour un spectateur, à corriger avant publication), **moyen**, **mineur**.

__RECAP__

## Méthode

- **Planches** de toute la vidéo à 1 image / 3 s (`planches_tout.sh`, 36 planches), bornes de chaque vidéo (miniature →
  1ʳᵉ image, 4 dernières secondes) à l'image près (`planche.py`), bandes serrées (`bande.py`, 10-15 i/s, pleine
  résolution) sur chaque passage suspect.
- **Trajets recomposés** (le point demandé en priorité) : les specs A5 / A6 / A4 (`audits/3-avance/specs/`,
  `audits/A6/specs/`, `audits/2-intermediaire/01/lisibilite.json`) sont ramenées à l'horloge de la vidéo finale par la
  classe `Carte` de `figer_ralentir.py`, passes enchaînées composées (`passages.py` → `passages.json` : 143 trajets,
  ralentis, gels et voix déplacées). Pour chaque trajet, une ligne de vignettes de 120 px pleine résolution : zone de
  départ pendant le trajet, 6 vignettes centrées sur ce qui bouge, zone d'arrivée (`vignettes_trajets.py`).
- **Whisper `small` (fr)** complet des 17 vidéos, mots horodatés (`transcrire_tout.sh`) ; recherche des mentions
  interdites, des renvois, du vocabulaire.
- **Son** : sonie intégrée (ebur128), silences > 3,5 s (`fins.py`), tics isolés (`clics.py`), et pour chaque vidéo
  corrigée, différence échantillon par échantillon avec la version livrée (`controle_final.py`).
- **Fins** : début du fondu, carte pleine, dernière parole à l'enveloppe (`carte_debut.py`, même seuil que
  `integration/controles.py`) ; écart à `carte_fin.png` image par image.
- **Logo** : détecteur `logos.py` à 2 i/s sur les 17 vidéos, chaque grille relevée regardée à l'image.
- **Règle 7** : `vitesse_curseur.py` __R7__
- **Docs** : prérequis et « Vidéo suivante » de `playlists.json` relus dans l'ordre final (non modifiés : hors périmètre).

__CORPS__
