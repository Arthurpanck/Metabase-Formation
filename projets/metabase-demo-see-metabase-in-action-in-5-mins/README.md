# Metabase demo: See Metabase in action in 5 mins (071) → « Démo de Metabase en 5 minutes »

Livrée : `videos_fr/Démo de Metabase en 5 minutes - FR (doublage Clémence).mp4` (281,0 s = original, 1710×1080 comme l'original,
Metabase 0.65.6.2 FR, édition gratuite, voix Clémence, sans sous-titres). Détail : `docs/RETEX.md` §57.

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original : 41 phrases, 113 actions relevées à 4 i/s, 8 zooms (SIFT), fenêtre [116, 117, 1478, 846] à l'échelle 1 sur fond `#E0E9F6`, face cam (non reproduite), objets à recréer |
| `preparer_donnees.py` | `--reset` = instance Metabase **vierge** `mbneuf` (port 3001) : l'assistant d'installation est filmé ; tout le reste (collection, 3 questions, tableau de bord) est créé pendant la prise, sur la base d'exemple |
| `scenes.js` | assistant (« C'est parti », utilisatrice Clémence Martin / Acme Demo, « Continuer avec les données d'exemple », « Terminer », « Emmenez-moi sur Metabase ») ; Bases de données → Sample Database → Orders → Total → « Somme au fil du temps » → enregistrement dans une nouvelle collection « Boutique Acme » ; Nouveau → Question → Orders + People, Total > 100, Nombre de lignes par State → carte (Texas 393) ; clic sur le Texas → « Ventiler par… » → Category → Visualisation → Barres ; « Enregistrer en tant que nouvelle question » → notification « Ajouter ceci à un tableau de bord » → nouveau tableau de bord « Nos stats » ; ajout des deux autres questions, « Onglet 2 », déplacement de la carte des catégories, filtre « Sélecteur de date » (« Date relative »), « Cette année » ; menu de partage (« Exporter l'onglet en PDF », téléchargement intercepté), « Abonnements », partage (lien, « Intégrer ») |
| `config.json` | `sans_connexion` (instance vierge), viewport 1478×846 à dpr 1,5, sortie 1710×1080, 8 zooms aux instants et facteurs de l'original (points fixes convertis en CSS, 3 recadrés pour 0.65) |
| `script_fr.json` (46 répliques), `sous_titres_fr.json` | texte FR écrit en voyant l'écran (0 bloquant) ; sans présentation, version, abonnement à la chaîne, pouce, description ni essai gratuit |
| `anchors_reference.json`, `raw_reference.t0` | ancres et décalage de capture de la prise livrée |

Masqués ou corrigés pendant la prise (absents de l'original) : Metabot, « Exploration IA » / « Document » du menu Nouveau, encart IA de
« Tout est prêt ! », bulles d'URL de Chrome au survol des liens (`href` retiré au survol, remis au clic), bulle de téléchargement de
Chrome (export PDF intercepté), notification « Terminé ! » du téléchargement (fermée à 243 s), « Aujourd''hui » (faute de la traduction
0.65.6.2).

Refaire une prise (Xvfb `:99 -screen 0 2400x1488x24`, SMTP factice `aiosmtpd` sur le port 1025 lancé par `configurer_metabase.py`) :
```bash
python3 projets/metabase-demo-see-metabase-in-action-in-5-mins/preparer_donnees.py --reset
DISPLAY=:99 node outils/enregistrement/moteur.js projets/metabase-demo-see-metabase-in-action-in-5-mins --record travail/metabase-demo-see-metabase-in-action-in-5-mins/raw.mkv
```
Pas de `nouvel_utilisateur.py` : l'utilisatrice est créée par l'assistant d'installation filmé.
