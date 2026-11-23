# New in Metabase 59: AI SQL Generation in OSS (079) → « Générer du SQL avec l'IA »

Livrée : `videos_fr/Générer du SQL avec l'IA - FR (doublage Clémence).mp4` (98,4 s = original, Metabase 0.65.6.3 FR, édition libre, thème sombre, voix Clémence, sans sous-titres). Détail : `docs/RETEX.md` §70.

**La génération SQL est rejouée réellement** : fournisseur Anthropic connecté avec la clé de l'utilisateur, modèle `claude-haiku-5-5`, réponse réelle de l'IA filmée (le SQL varie d'une prise à l'autre).

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original (30 phrases, 27 actions relevées à 4 i/s, 10 zooms ×1,6 mesurés par SIFT, carte de fin, état initial) |
| `preparer_donnees.py` | format français des nombres et dates ; vérifie qu'un fournisseur d'IA est connecté et remet le modèle par défaut (`anthropic/claude-haiku-5-5`) ; `--reset` = questions et comptes des prises supprimés |
| `scenes.js` | une scène : applications → « Admin » → « IA » (« Anthropic » déjà connecté) → « Modèle par défaut » → « Claude Haiku 5.5 » → « Appli principale » → « Nouveau » → « Requête SQL » → Ctrl + Shift + I → « @ord » → « Orders » → « @ » → invite → « Envoyer à Metabot » → ✓ « Accepter les modifications proposées » → ▶ |
| `config.json` | viewport 1568×792 (fenêtre 1647×832 à (137, 124) de l'original, échelle 1,05), thème sombre, fond `#4F9CE2`, 10 zooms en point fixe, cartes, fondus |
| `cartes.py`, `cartes_fr.json`, `cartes/` | carte de titre de la série + schéma « question en français (@Orders) → Metabot → SQL proposé » à la place de la face cam ; carte de fin de l'original (vignette = tableau des résultats de la prise), « Subscribe » remplacé par « Merci de votre attention ! » |
| `script_fr.json` (15 répliques), `sous_titres_fr.json` | texte FR écrit en voyant l'écran (0 bloquant au vérificateur) |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise utilisée |

## Clé d'API : jamais dans le dépôt
La clé Anthropic est passée **une fois** à l'API de paramètres du Metabase local (`PUT /api/setting/llm-anthropic-api-key`, corps lu sur l'entrée standard, réponse non affichée), **avant** la prise. La page où on la saisit n'est jamais filmée : la prise montre « Fournisseurs d'IA : Anthropic » déjà connecté (la clé n'y apparaît pas). Avant chaque commit, `git grep -nE "sk-an[t]-"` doit ne rien renvoyer.

Metabase (Java) doit faire confiance à la passerelle de sortie du conteneur pour joindre `api.anthropic.com` (hors proxy) : importer l'autorité « sandbox-egress-gateway-production Egress Gateway CA » de `/root/.ccr/ca-bundle.crt` dans le magasin `cacerts` du conteneur, puis `docker restart metabase` (RETEX §70).

## Refaire une prise
```bash
python3 projets/new-in-metabase-59-ai-sql-generation-in-oss/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/new-in-metabase-59-ai-sql-generation-in-oss)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/new-in-metabase-59-ai-sql-generation-in-oss --record travail/new-in-metabase-59-ai-sql-generation-in-oss/raw.mkv
python3 projets/new-in-metabase-59-ai-sql-generation-in-oss/cartes.py travail/new-in-metabase-59-ai-sql-generation-in-oss/raw.mkv
```
Chaque passage complet appelle l'IA une fois (crédits) : tester le début avec `SANS_IA=1` (le scénario s'arrête avant l'envoi).
