# Ranger et partager son travail dans Metabase : perso, équipe ou tout le monde (création originale, aperçu)

**Aperçu sous-titré, sans voix** (aucune génération ElevenLabs) : les sous-titres donnent le tempo. Point de vue d'un
**utilisateur non administrateur** (Camille, service Ventes) : où ranger ses questions, tableaux de bord, modèles et
métriques pour ne rien rendre public ou privé par erreur. Complète « Groupes et autorisations dans Metabase »
(`projets/groups-and-permissions/`), qui montre le côté administrateur.

Sources (doc FR du dépôt) : `doc_fr/permissions/collections.html` (niveaux Gérer / Voir / Aucun accès, collections
personnelles, tableaux de bord qui mélangent des collections), `doc_fr/exploration-and-organization/collections.html`
(« Votre collection personnelle » comme espace brouillon, déplacer des éléments, questions dans les tableaux de bord),
`doc_fr/dashboards/introduction.html` (une question perso ne va que sur un tableau de bord perso),
`doc_fr/embedding/public-links.html` (liens publics réservés aux administrateurs), `doc_fr/permissions/notifications.html`
(les destinataires d'un abonnement voient les données avec les droits du créateur), Learn *Travailler avec les
permissions de collection* (cartes verrouillées) et *Garder vos analyses organisées* (collections perso puis partagées).

| Fichier | Rôle |
|---|---|
| `plan.py` | **minutage** : 55 sous-titres (id, plan M/L, texte, durée mini) → `temps.json`, `sous_titres_fr.json`, `storyboard.json`. Lecture = 0,5 s + 1 s / 16,5 caractères |
| `motion.py` | 4 séquences de motion design (PIL, 30 i/s) calées sur `temps.json` : A (règle, 3 accès, 3 étages), D (privé → partagé), F (carte verrouillée), I (à retenir + fin) ; écrit `montage.plans_originaux` ; `--apercu` (PNG), `--cartes` (badge de session) |
| `preparer_donnees.py` | groupes Ventes / Finance, collections « Rapports de direction » (Ventes : Voir), « Équipe Ventes » (Ventes : Gérer), « Finance » (Ventes : Aucun accès), tableaux de bord « Suivi des ventes » et « Point mensuel » (une question de Finance → carte verrouillée), modèle « Commandes détaillées » ; `--reset` remet tout et met à la corbeille les questions des prises précédentes |
| `scenes.js` | 5 scènes filmées dans la session de Camille (compte neuf **non administrateur**, `config.utilisateur.admin = false`) : `vue`, `modifier`, `partager`, `verrou`, `liens` ; instants lus dans `temps.json` |
| `anchors_reference.json`, `raw_reference.t0` | anchors de la prise livrée (rendu sans refilmer : `--anchors`) ; `sous_titres_fr.srt` = sous-titres de l'aperçu |
| `config.json` | fenêtre 1500 px en haut (bande du bas libre pour les sous-titres), fond `#EBF4FB` = fond du motion design, 6 zooms à point fixe, badge de session |

Refaire l'aperçu (Xvfb `:99 -screen 0 2400x1488x24`) :
```bash
python3 projets/droits-utilisateur-collections/plan.py
python3 projets/droits-utilisateur-collections/motion.py && python3 projets/droits-utilisateur-collections/motion.py --cartes
python3 projets/droits-utilisateur-collections/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/droits-utilisateur-collections)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/droits-utilisateur-collections --record travail/droits-utilisateur/raw.mkv
python3 outils/montage/sous_titres.py projets/droits-utilisateur-collections/sous_titres_fr.json travail/droits-utilisateur/st.ass travail/droits-utilisateur/st.srt --taille 44
python3 outils/montage/rendu_parallele.py --projet projets/droits-utilisateur-collections --raw travail/droits-utilisateur/raw.mkv --ass travail/droits-utilisateur/st.ass --anchors projets/droits-utilisateur-collections/anchors.json --sortie "videos_fr/Ranger et partager son travail dans Metabase - FR (aperçu sous-titré, sans voix).mp4"
```

Contrôles faits : `--debug` (planche), `--debug --explore` + `glossaire.py verifier … --ecran` = **0 bloquant**, planches
de l'aperçu à 47 instants (motion, fondus, zooms, sous-titres). Écarts connus : « To » / « Subject » non traduits
par Metabase (remplacés à l'affichage par « À » / « Objet ») ; bouton Metabot et « Exploration IA » masqués ; salutation
de l'accueil aléatoire ; valeurs des données d'exemple en anglais (Facebook, Affiliate…).

Pour passer à la version doublée : réécrire les sous-titres en répliques (`script_fr.json`), générer la voix, puis
recaler `temps.json` sur la voix (méthode « voix d'abord » de `projets/filtres-tableau-section-question/voix_temps.py`).
