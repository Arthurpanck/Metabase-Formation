# New in Metabase 56: Filters on dashboard cards and in headings (032) → « Nouveautés de Metabase 56 : filtres sur les cartes et les titres »

Livrée : `videos_fr/Nouveautés de Metabase 56 - filtres sur les cartes et les titres - FR (doublage Clémence).mp4` (66,8 s, Metabase 0.65.6.1 FR, voix Clémence, sans sous-titres). Détail : `docs/RETEX.md` §32.

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original (6 phrases / 14 sous-segments, 33 actions à 4 i/s, 2 zooms ×1,732 mesurés par SIFT dont un à panoramiques) |
| `textes.json` | noms FR des objets (tableau de bord, questions, en-têtes, filtres) lus par `preparer_donnees.py` |
| `preparer_donnees.py` | tableau de bord « Totaux des commandes » (Order Totals) : en-tête « Aperçu des ventes pour… », « Cumul des commandes » (cumul de Total par jour de l'année et par année, 2026-2028, objectif 100 000) avec le **filtre de carte** « Trimestres » (exclut T2-T4, obligatoire), « Total des ventes quotidiennes » (Total par mois et par catégorie) avec le **filtre de carte** « Catégorie » vide, en-tête « Ventes, depuis le début », barres « Ventes par mois, d'une année sur l'autre » ; filtres de carte posés par l'API (`inline_parameters` du dashcard) ; `--reset` remet l'état de départ (sans le filtre « Date » de l'en-tête, créé pendant la vidéo) |
| `scenes.js` | une scène : survol de « Trimestres », « Catégorie » → Doohickey + Gadget → « Ajouter un filtre » ; mode édition, entonnoir « Ajouter un filtre » d'une carte puis de l'en-tête → « Sélecteur de date » → « Colonne à filtrer » des deux cartes du haut = Orders « Created At » → « Terminé » → « Sauvegarder » ; widget « Date » → « 12 derniers mois » ; corrige à l'affichage « Aujourd''hui » (traduction Metabase) |
| `config.json` | viewport 1380×896 (fenêtre 1475×956 de l'original), fond `#4F9CE2`, zooms en point fixe (le 1ᵉʳ à 3 étapes), carte de titre FR (`montage.intro`) à la place de la face cam plein cadre, carte de fin |
| `carte_fin.py`, `fin_fr.png` | carte de fin : fond de l'original, « Merci d'avoir regardé ! » ; « Subscribe » et sa flèche **effacés** (consigne : pas d'invitation à s'abonner) |
| `script_fr.json` (13 répliques), `sous_titres_fr.json` | texte FR écrit en voyant l'écran (0 bloquant au vérificateur) |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise utilisée |

Refaire une prise :
```bash
python3 projets/new-in-metabase-56-filters-on-dashboard-cards-and-in-headings/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/new-in-metabase-56-filters-on-dashboard-cards-and-in-headings)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/new-in-metabase-56-filters-on-dashboard-cards-and-in-headings --record travail/new-in-metabase-56-filters-on-dashboard-cards-and-in-headings/raw.mkv
```
Compte neuf obligatoire : Metabase mémorise par utilisateur les valeurs de filtre choisies (« Catégorie : 2 sélections » resterait au départ). Si `ids.json` change (nouvelle instance), mettre à jour `start` de `config.json` (`/dashboard/<id>`).
