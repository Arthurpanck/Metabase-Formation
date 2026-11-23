# Création originale « Créer une alerte sur une question » (`create-an-alert`)

Livrée : `videos_fr/Créer une alerte sur une question - FR (doublage Clémence).mp4` (≈ 69,5 s, 1920×1080, Metabase
0.65.6.3 FR, édition libre, voix Clémence, sans sous-titres). Pas de vidéo d'origine : le storyboard est la référence de
tempo, puis la voix FR (horodatage par mot) a recalé les actions. Détail : `docs/RETEX.md` (section « create-an-alert »).

Sources : `doc_fr/questions/alerts.html`, `doc_fr/configuring-metabase/email.html`, `doc_fr/monitor/alerts-management.html`
(la gestion côté admin et les analyses d'utilisation ne sont pas montrées).

| Fichier | Rôle |
|---|---|
| `storyboard.json` | 11 phrases (créneau, `texte_en` = intention avec libellés anglais officiels, `intention_fr`, actions), 5 plans |
| `preparer_donnees.py` | question « Commandes par semaine » (Orders, nombre par semaine, 12 semaines précédentes, courbe, ligne « Objectif » à 100, titres d'axes FR), collègue Léa Martin, formats FR, `site-url` = instance, fuseau des rapports vide (sinon icône ⚠ sur le graphique), administrateur renommé « Équipe Data » ; `--reset` désactive les alertes des prises précédentes |
| `smtp_capture.py` | SMTP local (port 1025) qui **enregistre** les e-mails de Metabase (`travail/<slug>/mails/`), repris de 039 |
| `messagerie/` | messagerie de démonstration neutre (reprise de 039) : `construire.py` prend le dernier e-mail « Alerte : … » (corps HTML, images `cid:`, CSV joint, logo local, gabarit anglais non traduit par Metabase → français), `index.html` (pièce jointe CSV au lieu du PDF), `donnees/` (le vrai e-mail) |
| `scenes.js` | question → « … » → « Créer une alerte » → déclencheur « Quand les résultats dépassent l’objectif » → « tous les jours » à 8:00 → destinataire Léa Martin → bas de la fenêtre → « Envoyer maintenant » → « Terminé » → coupe messagerie (e-mail, CSV) → coupe question → « Modifier les alertes » → coupe compte, onglet « Notifications » (« Se désabonner ») ; corrige la traduction « alerté\u000f? » |
| `cartes.py`, `cartes_fr.json`, `cartes/`, `fin_capture.png` | carte de titre (schéma question avec objectif → alerte → e-mail) et carte de fin (comparaison abonnement / alerte, « Voir aussi : Abonnements aux tableaux de bord ») ; fonds de la série (077) |
| `config.json` | viewport 1600×900 dpr 1,5 sur fond bleu, 4 zooms ×1,4 à point fixe, cartes calées sur les mots |
| `script_fr.json` (11 répliques), `sous_titres_fr.json` (15) | texte écrit en voyant l'écran FR (0 bloquant) |
| `anchors_reference.json`, `raw_reference.t0` | ancres et t0 de la prise livrée |

Refaire une prise (Xvfb `:99 -screen 0 2400x1600x24`) :
```bash
python3 projets/create-an-alert/smtp_capture.py travail/create-an-alert/mails &      # à la place du SMTP factice
python3 projets/create-an-alert/preparer_donnees.py            # une fois (instance neuve configurée)
python3 projets/create-an-alert/preparer_donnees.py --reset && (cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/create-an-alert)
node outils/enregistrement/moteur.js projets/create-an-alert --debug     # envoie un vrai e-mail d'alerte (« Envoyer maintenant »)
python3 projets/create-an-alert/messagerie/construire.py travail/create-an-alert/mails
python3 projets/create-an-alert/preparer_donnees.py --reset && (cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/create-an-alert)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/create-an-alert --record travail/create-an-alert/raw.mkv
python3 projets/create-an-alert/cartes.py travail/create-an-alert/raw.mkv
python3 outils/montage/rendu_parallele.py --projet projets/create-an-alert --raw travail/create-an-alert/raw.mkv --audio travail/create-an-alert/voix_fr.wav --sortie "videos_fr/Créer une alerte sur une question - FR (doublage Clémence).mp4"
```

Écarts connus : gabarit de l'e-mail rendu en anglais par Metabase 0.65.6.3 (« Sent by », « Run daily at 8 AM UTC »,
« This question has reached its goal of 100. », « Sent from… Manage your subscriptions ») remplacé en français dans la
messagerie de démonstration (« Made with » → « Créé avec », traduction officielle) ; mois de l'axe du graphique de l'e-mail
en anglais (image rendue par le serveur) ; « 8:00 AM GMT » sous l'heure (texte de Metabase) ; adresse du compte de prise
horodatée (`camille.durand…@example.com`) ; messagerie neutre au lieu d'une vraie boîte mail ; les e-mails de
confirmation (« You set up an alert », « … added you to an alert ») ne sont pas montrés.
