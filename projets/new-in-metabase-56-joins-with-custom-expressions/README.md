# New in Metabase 56: Joins with custom expressions (048) → « Jointures avec des expressions personnalisées »

Livrée : `videos_fr/Jointures avec des expressions personnalisées - FR (doublage Clémence).mp4` (78,0 s, Metabase 0.65.6.2 FR, voix Clémence, sans sous-titres). Détail : `docs/RETEX.md` §46.

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original (7 phrases, 29 actions relevées à 4 i/s, 8 zooms ×1,767 mesurés par SIFT, fenêtre 1446×849 à (238, 115), fond `#4F9CE4`) |
| `preparer_donnees.py` | rien à créer (question non enregistrée, partie de l'accueil) : vérifie que la base d'exemple SQLite accepte la jointure `concat([First Name], " ", [Last Name]) = People.Name` ; `--reset` supprime une question Accounts + People qu'une prise aurait enregistrée |
| `scenes.js` | une scène : Nouveau → Question → Sample Database → Accounts → « Joindre des données » → People ; à gauche « Expression personnalisée » → `1` → « Terminé » ; à droite idem → condition « 1 = 1 » ; puce de droite → retour → « Name » ; puce de gauche → retour → survol First Name / Last Name → « Expression personnalisée » → **collage** de la formule (`insertText`, comme l'original) → « Mettre à jour » → ▶ « Aperçu » ; le texte de l'éditeur est vérifié après chaque saisie |
| `config.json` | viewport 1450×851 (échelle d'interface de l'original ≈ 1), fenêtre 1446 px à y = 115, zooms en point fixe (`"auto"` = curseur, le 5ᵉ au point mesuré sur l'original), `zoom_courbe: "sortie"`, carte de titre FR (`montage.intro`, sans surtitre de version), carte de fin |
| `carte_fin.py`, `fin_fr.png` | carte de fin : fond de l'original (72 s), « Merci d'avoir regardé ! » ; « Subscribe » et sa flèche **effacés** (consigne) |
| `script_fr.json` (18 répliques), `sous_titres_fr.json` | texte FR écrit en voyant l'écran (0 bloquant au vérificateur) ; aucune mention de version ni d'abonnement |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise utilisée |

Refaire une prise :
```bash
python3 projets/new-in-metabase-56-joins-with-custom-expressions/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/new-in-metabase-56-joins-with-custom-expressions)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/new-in-metabase-56-joins-with-custom-expressions --record travail/new-in-metabase-56-joins-with-custom-expressions/raw.mkv
```

Pièges propres à cette vidéo (voir aussi `docs/PIEGES.md` v40) :
- Dans l'éditeur d'expression d'une condition de jointure, **Entrée ajoute une ligne** : valider par « Terminé » (nouvelle expression) ou « Mettre à jour » (expression existante).
- **Échap ferme tout l'éditeur** d'expression (et perd la saisie) : ne pas l'envoyer après le collage.
- Après le choix de la table jointe, la liste des colonnes de gauche s'ouvre d'office ; après validation de la gauche, celle de droite aussi (comme dans l'original).
