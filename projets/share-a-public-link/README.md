# Partager un tableau de bord par lien public (création originale)

Aucune vidéo officielle Metabase ne traite ce sujet : scénario écrit à partir de la documentation (`doc_fr/embedding/public-links.html`,
`doc_fr/learn/metabase-basics/administration/administration-and-operation/guide-to-sharing-data.html`) et filmé dans Metabase
0.65.6.3 (fr, édition libre). Livrée : `videos_fr/Partager un tableau de bord par lien public - FR (doublage Clémence).mp4`
(66,5 s, 1080p, voix Clémence, sans sous-titres). Détail : `docs/RETEX.md` (section « share-a-public-link »).

| Fichier | Rôle |
|---|---|
| `storyboard.json` | **référence de tempo** (pas d'original) : plans, 10 phrases avec créneau, `texte_en` (intention avec les libellés anglais officiels, pivot de `glossaire.py` et `contexte_ecran.py`), `intention_fr`, actions minutées ; après la voix, actions recalées sur les mots prononcés |
| `preparer_donnees.py` | exemple « E-commerce Insights » traduit (« Aperçu e-commerce », comme 001/013/014/037) ; état de départ : partage public **désactivé**, aucun lien sur le tableau de bord, un lien public déjà créé sur « Chiffre d'affaires par trimestre » (la liste de l'administration montre une question), aucune timeline |
| `scenes.js` | 4 scènes : `admin` (menu « Paramètres » → « Admin » → « Partage public » → interrupteur), `dash` (bouton de partage → « Créer un lien public » → « Copier »), `public` (cookies effacés = navigation privée, filtre Gizmo, clic sur une barre sans exploration), `revoke` (cookies rétablis, « Révoquer le lien » → « Oui ») ; coupes franches par paires d'ancres ; infobulle fautive « Part » affichée « Partager », Metabot masqué, `href` retirés (bulle d'URL) |
| `cartes.py`, `cartes_fr.json`, `cartes/` | carte de titre (fonds de la série repris de 077) + schéma tableau de bord → lien public → client sans compte ; badge « Navigation privée » ; carte « Points de vigilance » ; carte de fin avec vignette réelle et « Voir aussi » |
| `config.json` | viewport 1600×900, fenêtre sur fond bleu `#4F9CE2`, 4 zooms ×1,4 à point fixe dans la zone sans bande, cartes minutées sur la voix |
| `script_fr.json` (10 répliques), `sous_titres_fr.json` | texte FR écrit en voyant l'écran, 0 bloquant (`glossaire.py verifier … storyboard.json --ecran`) |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise livrée ; `.t0` = t0 de la capture + 0,2 s (latence de peinture) |

Refaire une prise (Xvfb `:99 -screen 0 2400x1488x24`) :
```bash
python3 projets/share-a-public-link/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/share-a-public-link)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/share-a-public-link --record travail/share-a-public-link/raw.mkv
python3 -c "print(float(open('travail/share-a-public-link/raw.mkv.t0').read())+0.2)" > travail/share-a-public-link/raw.t0corr
python3 projets/share-a-public-link/cartes.py travail/share-a-public-link/raw.mkv
python3 outils/montage/rendu_parallele.py --projet projets/share-a-public-link --raw travail/share-a-public-link/raw.mkv --t0 travail/share-a-public-link/raw.t0corr --audio travail/share-a-public-link/voix_fr.wav --sortie "videos_fr/Partager un tableau de bord par lien public - FR (doublage Clémence).mp4"
```
Voix : `ELEVENLABS_API_KEY=x python3 outils/doublage/generer_voix_api.py projets/share-a-public-link/script_fr.json travail/share-a-public-link/clips`
puis `assembler_voix.py` (clé injectée par le proxy).

Écarts connus : infobulle du bouton de partage corrigée à l'affichage (« Part » → « Partager », traduction 0.65.6.3) ;
le site affiché dans les liens est l'URL factice `metabase-est-genial.metabaseapp.com` (réglage « URL du site »), la page
publique est ouverte sur `localhost` ; « navigation privée » = session effacée dans la même fenêtre (la barre du navigateur
n'est jamais filmée), signalée par un badge de montage ; nombres au format anglais (67,863) ; noms des catégories en
anglais (Gizmo…), comme les données d'exemple.
