# How to use models in Metabase | Getting started with Metabase (056) → « Utiliser les modèles dans Metabase »

Livrée : `videos_fr/Utiliser les modèles dans Metabase - FR (doublage Clémence).mp4` (365,1 s = original, Metabase 0.65.6.2 FR, voix Clémence, sans sous-titres). Détail : `docs/RETEX.md` §50.

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original : 51 phrases, 144 actions, aucun zoom (fenêtre immobile [206, 118, 1507, 844] sur fond `#ECF5FA`), bulle face cam (non reprise), écran de fin en logo de points |
| `noms.json` | noms FR des objets : modèle « Résultats de l'enquête », colonnes personnalisées, tableau de bord « Rapport d'enquête » (8 cartes), « Superbe tableau de bord », 5 modèles d'exemple, colonne du filtre (« Accounts → Country ») |
| `preparer_donnees.py` | 5 modèles d'exemple (+ « Orders + People » décrit « Un modèle ») ; modèle préexistant (collection personnelle de l'admin : la page « Modèles » ne le liste pas) : Invoices → Moyenne de Payment par Account ID, jointures Feedback (interne) et Accounts sur le résultat, 4 colonnes personnalisées (seuil 1000 : mêmes chiffres que l'original) ; tableau de bord « Rapport d'enquête » ; tableau de bord vide ; retire le remappage Account ID → Email de la base d'exemple ; désactive la persistance des modèles ; `--reset` supprime tout ce qu'une prise a créé (`MB_BASE`, `MB_IDS` : une instance par sous-agent) |
| `commun.js` | outils des quatre parties : coupe calée sur la grille 30 i/s, nettoyage (IA, bulles d'URL, infobulle « Ctrl+clic… »), correction de la traduction (apostrophes doublées, texte de la persistance resté en anglais), clic souris, URL ad hoc |
| `scenes.js` = `scenes_a.js` … `scenes_d.js` | quatre parties écrites par des sous-agents (`NOTES_A.md` … `NOTES_D.md` : déroulé, instants, adaptations 0.65, libellés FR) |
| `config.json` | viewport 1432×802 à dpr 1,676 (échelle de 050, même présentatrice), pas de zoom, fin : fenêtre coupée à 362,72, logo de points, noir à 364,83 |
| `script_fr.json` (59 répliques), `sous_titres_fr.json` (84) | texte FR écrit en voyant l'écran (0 bloquant au vérificateur) ; sans renvoi vers d'autres vidéos, sans mention de version |
| `anchors_reference.json` | ancres de la prise livrée |

Adaptations à la 0.65 (même intention, nouveau chemin) :
- « New → Model » n'existe plus : création par la page « Modèles » et son bouton « + » ; sélecteur de données 0.65 (Sample Database → Invoices ; « Nos analyses » → modèle).
- Saut de l'original vers le modèle déjà construit : nouveau modèle rempli par `/model/query#…`, requête automatique interceptée pour retrouver l'état non exécuté.
- Démonstration des métadonnées : la colonne booléenne « Mentions smell » ne peut jamais être reliée à un filtre « Texte ou catégorie » en 0.65 (entier 0/1 sur SQLite, et le filtre n'accepte pas les booléens calculés) → même démonstration avec « Accounts → Country » (type « Pays » : absente ; type « Catégorie » : proposée).
- Question enregistrée directement dans le tableau de bord (champ « Où souhaitez-vous enregistrer ceci ? »).
- Administration : bouton « Paramètres » → « Admin » → « Performances » → « Persistance des modèles » ; sortie par « Appli principale ».
- Récapitulatif de l'original (images rejouées) : coupes rapides rejouées réellement en français.

Refaire une prise :
```bash
python3 projets/how-to-use-models-in-metabase/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/how-to-use-models-in-metabase)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/how-to-use-models-in-metabase --record travail/how-to-use-models-in-metabase/raw.mkv
```
Écran virtuel : `Xvfb :99 -screen 0 2400x1700x24` (802 × 1,676 + 146 px de barre = 1 490 px).
