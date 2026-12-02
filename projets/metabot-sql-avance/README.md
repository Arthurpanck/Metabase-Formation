# Création originale « Metabot et SQL » (`metabot-sql-avance`, playlist Avancé)

Livrée : `videos_fr_entreprise/_livraisons/avance-metabot-sql.mp4` (fiche à côté). Fusion et refonte des anciennes Avancé 09
(Metabot, `metabot-meet-your-new-ai-data-assistant`) et 10 (génération SQL, `new-in-metabase-59-ai-sql-generation-in-oss`),
non modifiées. **Aucune page d'administration, aucune configuration de fournisseur à l'écran, aucune mention d'édition.**
Metabase **0.65.8** FR, thème clair, plein cadre, voix Clémence (`eleven_v4`), Metabot réel (Anthropic, `claude-haiku-5-5`).

| Fichier | Rôle |
|---|---|
| `script_fr.json` (24 répliques), `storyboard.json` | texte FR (référence de tempo) ; intention anglaise pour `glossaire.py` (0 bloquant) |
| `preparer_donnees.py` | même mise en place que `metabot-debutant` (tables en français, Metabot sur Haiku 5.5) ; `--reset` |
| `scenes.js` | « Nouveau » → « Requête SQL » (panneau de référence refermé) → Ctrl + Shift + I → « @Comm » → Commandes → invite → proposition (✓ / ✗) → ▶ ; modification « ajoute le panier moyen » (différences rouge/vert) ; chat « Explique cette requête… » ; chat « Remplace le filtre sur 2026 par une variable SQL… » → champ « Annee » → 2027 → ▶ ; requête fautive (CATEGORY sans jointure) → « Laissez Metabot le corriger » → ✓ → ▶. `resultatsOK()` fait échouer la prise si l'exécution renvoie une erreur |
| `config.json` | viewport 1600×900 plein cadre, 8 zooms à point fixe (code, différences, chat, erreur), cartes |
| `cartes.py`, `cartes_fr.json`, `cartes/`, `cartes_montage.json` | intro (4 verbes, « Deux façons de lui parler », « Rien n'est exécuté sans vous ») et récapitulatif |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise livrée (prise 2) |

## Refaire une prise
```bash
python3 projets/metabot-sql-avance/preparer_donnees.py --reset && (cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/metabot-sql-avance)
SANS_IA=1 node outils/enregistrement/moteur.js projets/metabot-sql-avance --debug      # s'arrête avant le premier envoi
DISPLAY=:99 node outils/enregistrement/moteur.js projets/metabot-sql-avance --record travail/metabot-sql/raw.mkv
python3 projets/metabot-sql-avance/cartes.py
python3 outils/montage/rendu_parallele.py --projet projets/metabot-sql-avance --raw travail/metabot-sql/raw.mkv --audio travail/metabot-sql/voix_fr.wav --sortie travail/metabot-sql/rendu.mp4
python3 outils/montage/ajouter_fin.py travail/metabot-sql/rendu.mp4 videos_fr_entreprise/_livraisons/avance-metabot-sql.mp4
```
5 appels à l'IA par passage complet. Le SQL proposé varie : contrôler la variable (prise 1 : `'{{annee}}-01-01'` entre
guillemets → erreur à l'exécution ; d'où la consigne plus précise « comparée à l'année de CREATED_AT »).
