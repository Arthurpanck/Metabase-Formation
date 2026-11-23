# 039 « What's in Metabase 63: Dashboard subscriptions get PDF attachments »

Livrée : `videos_fr/Abonnements aux tableaux de bord avec PDF joint - FR (doublage Clémence).mp4` (64,5 s, 1920×1080,
Metabase 0.65.6.3 FR, édition libre, voix Clémence, sans sous-titres). Détail : `docs/RETEX.md` §67.

L'original : Chrome plein écran (1662×1080, barres macOS et navigateur, face cam), tableau de bord d'exemple
« E-commerce Insights » → abonnement e-mail avec « Attach a PDF of the dashboard » → « Send email now » → Gmail → PDF joint,
puis carte de fin « Thanks for watching! / Subscribe ». La version FR filme la page seule, plein cadre.

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original (actions à 4 i/s, 2 zooms ×1,5 mesurés par SIFT, coupe vers la messagerie à 36,2, carte de fin 54,9) |
| `preparer_donnees.py` | exemple traduit « Aperçu e-commerce » (noms, textes, onglets, filtres, séries : comme 001/013/014/037/064) + **descriptions des questions** et **colonnes de Accounts** en français (elles sont dans l'e-mail et le PDF), **formats français** (`custom-formatting` : « 67 863 », « 31 octobre, 2026, 22:41 »), destinataire « DemoBase » (demobase@exemple.fr) ; `--reset` supprime les abonnements des prises précédentes |
| `smtp_capture.py` | serveur SMTP local (port 1025, à lancer à la place du SMTP factice de `configurer_metabase.py`) qui **enregistre** chaque e-mail de Metabase en `.eml` (`travail/<slug>/mails/`) |
| `messagerie/` | messagerie web de démonstration **neutre** (pas Gmail) : `index.html` (boîte de réception, message, visionneuse PDF, `window.defiler`), `construire.py` (prend le dernier e-mail « Aperçu e-commerce » avec PDF : corps HTML, images `cid:` → fichiers, logo local, pages du PDF en PNG), `donnees/` (le vrai e-mail et le vrai PDF) |
| `scenes.js` | « Abonnements » (0.65 : bouton direct ; l'original passe par « … ») → « Envoyez par e-mail » → « DemoB » → DemoBase → « toutes les heures » → bas du panneau → « Joindre un PDF du Tableau de bord » → « Envoyer l'e-mail maintenant » → coupe vers `/messagerie-fr/` (servie par `page.route` sur l'origine de Metabase) → e-mail → défilement → pièce jointe → PDF |
| `cartes.py`, `cartes/`, `fin_capture.png` | carte de fin refaite en français : fond, rectangle = capture réelle de l'écran FR, disque = logo de points, mascotte, bulle « Merci de votre attention ! » ; sans « Subscribe » ni flèche |
| `config.json` | viewport 1600×900 à dpr 1,5, plein cadre (`fenetre_largeur` 1920, `fenetre_haut` 0), 3 zooms ×1,5 à point fixe, cartes |
| `script_fr.json` (10 répliques), `sous_titres_fr.json` (16) | texte écrit en voyant l'écran FR (0 bloquant), sans numéro de version ni appel à s'abonner |
| `anchors_reference.json`, `raw_reference.t0` | ancres et t0 de la prise livrée |

Refaire une prise (Xvfb `:99 -screen 0 2400x1488x24`) :
```bash
pkill -f "aiosmtpd -n"; python3 projets/<slug>/smtp_capture.py travail/<slug>/mails &     # garde les e-mails
python3 projets/<slug>/preparer_donnees.py            # une fois (instance neuve)
python3 projets/<slug>/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/<slug>)
node outils/enregistrement/moteur.js projets/<slug> --debug       # envoie un vrai e-mail (≈ 30 s de rendu du PDF côté serveur)
python3 projets/<slug>/messagerie/construire.py travail/<slug>/mails   # e-mail « Sent by Camille Martin » = compte des prises
python3 projets/<slug>/preparer_donnees.py --reset && (cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/<slug>)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/<slug> --record travail/<slug>/raw.mkv
python3 projets/<slug>/cartes.py travail/<slug>/raw.mkv
python3 outils/montage/rendu_parallele.py --projet projets/<slug> --raw travail/<slug>/raw.mkv --audio travail/<slug>/voix_fr.wav --sortie "videos_fr/Abonnements aux tableaux de bord avec PDF joint - FR (doublage Clémence).mp4"
```

Écarts : pas de barre de navigateur ni de face cam ; un seul clic sur « Abonnements » au lieu de « … » → « Subscriptions » ;
« To » / « Subject » non traduits par Metabase 0.65.6.3 ; « Valeurs de filtre » en lecture seule (choix des valeurs : Pro,
`dashboard_subscription_filters`) au lieu de « Set filter values for when this gets sent » ; la frappe est « DemoB » (et non
« demo ») ; pas de double-clic sur le libellé (le surlignage bleu de l'original est accidentel) ; messagerie neutre au lieu de
Gmail ; textes du gabarit d'e-mail de Metabase en anglais (« Made with Metabase », « Sent by », « vs. previous quarter »,
« Goal », « Sent from… Manage your subscriptions ») et trimestres « Q4 2026 » ; dates « 31 octobre, 2026 » (format Metabase) ;
la vignette de fin contient le curseur de la prise.
