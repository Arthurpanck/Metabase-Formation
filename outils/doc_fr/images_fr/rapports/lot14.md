# Lot 14 : personnes, groupes, autorisations, configuration (instance :3002)

61 images : **remplacee 18**, pro 21, tiers 16, schema 4, sans_texte 1, impossible 1 (détail dans `lot14.jsonl`).

- Remplacées : AdminBar, RemoveUser, groups, ldap-attributes, ldap-group-mapping, admin-panel-collections,
  collection-detail, collection-permissions, dashboard-no-permissions, pinned-items, filtering-question, login-page,
  metabot-greeting, email-settings, EmailCredentials, suggested-recipients, table-view, payload-chart.
- Impossible : custom-geojson (Metabase refuse les URL GeoJSON locales ou privées, et l’instance n’a pas Internet).
- Pro : SAML, SCIM, usurpation d’identité, routage de BD, sécurité ligne/colonne (y compris son résultat vu par
  l’utilisateur), attributs utilisateur, dossiers d’extraits, apparence/couleurs/polices/illustrations, cache par base.
- État remis : « Tous les utilisateurs » remis à « Gérer » sur mes collections, LDAP remis à null. Après coup,
  `_nettoyer.js` a désactivé mes 4 utilisateurs, supprimé mes 5 groupes et mis ma collection à la corbeille.

## Leçons
1. **LDAP** : les sections Attributs et Mapping de groupes restent grisées tant que `ldap-host` et `ldap-user-base` ne
   sont pas enregistrés. `PUT /api/setting/ldap-host {value}` fonctionne sans test de connexion (sans activer LDAP) ;
   remettre `null` ensuite. `ldap-group-mappings` : `{ "cn=…": [idGroupe] }`.
2. **Autorisations de collection** : `GET /api/collection/graph`, puis `PUT` avec `{revision, groups: {idGroupe:
   {idCollection: 'none'|'read'|'write'}}}`. Un graphe partiel suffit. Une nouvelle collection hérite de
   « Tous les utilisateurs : write », et un nouveau groupe n’a aucun accès. La fenêtre directe : `/collection/<id>/permissions`.
3. **Utilisateur non admin** : `POST /api/session {username, password}`, puis `mb.ouvrir({ sessionId })`. Une session
   bidon (`'00000000-…'`) affiche la page de connexion.
4. **Formulaires de réglages** (e-mail, etc.) : ils s’enregistrent dès que le champ perd le focus. Il ne faut rien taper
   pour une simple capture. La fenêtre SMTP s’ouvre avec « Modifier la configuration ». Pensez à `blur()` avant la
   capture pour enlever l’anneau de focus.
5. **Pièges v65** : les questions épinglées s’affichent en cartes compactes, sans aperçu du graphique. L’API
   `/api/pulse/preview_card_png` n’existe plus. Les webhooks vers localhost sont refusés (« hôtes … interdits »).
   L’encart « Obtenir des permissions avancées » se masque par `evaluate` sur l’ancêtre du texte.
6. **Chaînes non traduites dans Metabase FR** : « To » (destinataires d’abonnement), « None » (sécurité SMTP),
   « Save the settings above to set up group mapping » (LDAP). Cadrer sans elles quand c’est possible.
7. **Libellés réels** : Admin > Personnes (« Inviter quelqu’un », « Désactiver l’utilisateur »), Autorisations >
   Collections, « Envoyez par e-mail » (abonnement), et les groupes spéciaux « Administrateurs » et « Tous les utilisateurs ».
