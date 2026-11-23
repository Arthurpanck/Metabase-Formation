/**
 * « Groupes et autorisations dans Metabase » : création originale (pas de vidéo d'origine).
 * Les instants t sont ceux du storyboard (storyboard.json), qui sert de référence de tempo ; composer.py recale l'image.
 * Coupes franches entre les plans : anchor(t - 0.03) avant la navigation, anchor(t) une fois la page peinte.
 *
 *  (0-19 : cartes de titre et schéma animé, posées au montage ; la fenêtre attend sur la page « Groupes »)
 *  groupes     Admin > Personnes > Groupes : « Créer un groupe » -> « Ventes » -> « Ajouter »
 *  personnes   Personnes : « Inviter quelqu'un » -> Camille Durand -> groupe « Ventes » -> « Créer » -> « Terminé »
 *  donnees     coupe : Autorisations > Données > Sample Database : Tous les utilisateurs -> « Non »,
 *              Ventes -> « Constructeur de requêtes uniquement », « Enregistrer les modifications » -> « Oui »
 *  collections onglet « Collections » : Nos analyses, Tous les utilisateurs -> « Aucun accès » + « Aussi modifier les
 *              sous-collections » ; Rapports de direction : Ventes -> « Voir » ; Équipe Ventes : Ventes -> « Gérer » ; enregistrer
 *  camille     coupe : session de Camille (cookies remplacés ; badge de montage) : barre latérale (2 collections, pas Finance),
 *              « + Nouveau » sans « Requête SQL »
 */
let camilleId = null;

module.exports = (M) => {
  const { clickAt, hoverAt, anchor, recaler, shot, sleep, at, moveTo, log } = M;
  const P = () => M.page;
  const base = M.cfg.base;
  const D = M.cfg.demo;

  /** coupe franche à l'instant t : navigation (ou autre mise en place) hors tempo, puis ancre une fois la page prête */
  async function coupe(t, fn) {
    await at(t - 0.03); anchor(t - 0.03);
    await fn();
    await peint();
    anchor(t);
  }
  /** deux images peintes (ancre posée sur ce que la capture montre vraiment, PIÈGES v63) */
  async function peint() {
    await P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    await sleep(80);
  }
  async function ancrePeinte(t) { await peint(); anchor(t); }
  /** frappe lettre par lettre à partir de t (le champ a déjà le focus) */
  async function tape(t, texte, ms = 45) {
    await at(t); anchor(t);
    for (const ch of texte) { await P().keyboard.type(ch); if (!M.DEBUG) await sleep(ms); }
  }
  /** déplace le vrai pointeur sans animer le curseur (mise en place pendant une coupe) */
  async function place(x, y) { await moveTo(x, y, 0.05); }
  const ligne = (re) => P().getByRole('row', { name: re });

  return {
    groupes: async () => {
      const p = P();
      await nettoyage(p);
      // adresse lisible pour le compte de la prise (nouvel_utilisateur.py ajoute un horodatage) ; l'ancienne est libérée par --reset
      const moi = await (await p.request.get(base + '/api/user/current')).json();
      await p.request.put(base + `/api/user/${moi.id}`, { data: { email: `${M.cfg.utilisateur.email_prefixe}@example.com` } });
      await p.goto(base + '/admin/people/groups');
      await p.getByRole('button', { name: 'Créer un groupe' }).waitFor();
      await p.getByText('Finance', { exact: true }).first().waitFor();
      await sleep(1200);
      await place(1150, 640);
      recaler(0); anchor(0);
      // 0-19 : cartes (montage) ; la fenêtre apparaît en fondu vers 18,6
      await hoverAt(19.6, null, { xy: { x: 1300, y: 290 }, dur: 0.8 });
      await clickAt(20.4, p.getByRole('button', { name: 'Créer un groupe' }), { dur: 0.8 });
      const champ = p.getByRole('textbox', { name: /Marketing/ });
      await champ.waitFor(); await ancrePeinte(20.7);
      await shot('creer_groupe');
      await tape(21.2, 'Ventes', 70);
      await clickAt(22.9, p.getByRole('button', { name: 'Ajouter', exact: true }), { dur: 0.7 });
      await p.getByRole('link', { name: 'Ventes' }).or(p.getByText('Ventes', { exact: true })).first().waitFor();
      await ancrePeinte(23.2);
      await shot('groupe_cree');
      await hoverAt(23.9, null, { xy: { x: 1150, y: 720 }, dur: 0.5 });   // marge vide : pas de ligne surlignée
    },

    personnes: async () => {
      const p = P();
      await clickAt(24.8, p.locator('a').filter({ hasText: /^Personnes$/ }).first(), { dur: 0.9 });
      await p.getByRole('button', { name: /Inviter quelqu/ }).waitFor();
      await p.getByText('Léa Martin').waitFor();
      await p.getByText(/^Chargement/).first().waitFor({ state: 'hidden' }).catch(() => {});
      await ancrePeinte(25.1);
      await shot('personnes');
      await clickAt(25.7, p.getByRole('button', { name: /Inviter quelqu/ }), { dur: 0.9 });
      const prenom = p.getByRole('textbox', { name: 'Prénom' });
      await prenom.waitFor(); await ancrePeinte(26.0);
      await clickAt(26.6, prenom, { dur: 0.4 });
      await tape(26.8, 'Camille', 45);
      await p.keyboard.press('Tab');
      await tape(27.3, 'Durand', 45);
      await p.keyboard.press('Tab');
      await tape(27.7, D.camille_email, 18);
      await shot('invite_rempli');
      await clickAt(28.7, p.getByRole('combobox', { name: 'Groupes' }), { dur: 0.4, ox: 0.6 });
      const opt = p.getByRole('option', { name: 'Ventes' });
      await opt.waitFor(); await ancrePeinte(28.9);
      await shot('liste_groupes');
      await clickAt(29.2, opt, { dur: 0.3 });
      await sleep(150);
      await shot('ventes_choisi');
      // la liste à choix multiples reste ouverte et couvre « Créer » : clic sur le titre de la fenêtre pour la fermer
      await clickAt(29.7, p.getByRole('dialog').getByText('Créer un utilisateur', { exact: true }), { dur: 0.3, ox: 0.9 });
      await p.getByRole('listbox').waitFor({ state: 'hidden' }).catch(() => {});
      await clickAt(30.15, p.getByRole('button', { name: 'Créer', exact: true }), { dur: 0.35 });
      await p.getByRole('button', { name: 'Terminé' }).waitFor({ timeout: 15000 });
      // la liste se recharge derrière la fenêtre (« Chargement… », voile absent 2 images) et la fenêtre arrive en fondu :
      // on attend l'état final avant l'ancre, l'intervalle est comprimé au montage
      await p.getByText(/^Chargement/).first().waitFor({ state: 'hidden' }).catch(() => {});
      await sleep(450);
      await ancrePeinte(30.45);
      await shot('invite_ok');
      await clickAt(33.0, p.getByRole('button', { name: 'Terminé' }), { dur: 0.7 });
      await p.getByText('Camille Durand').first().waitFor(); await ancrePeinte(33.3);
      await hoverAt(33.9, null, { xy: { x: 1150, y: 850 }, dur: 0.5 });   // marge vide sous la liste
      await shot('liste_avec_camille');
      // mot de passe de Camille posé par l'API (l'invitation partie par e-mail contient un lien de création)
      const u = (await (await p.request.get(base + '/api/user')).json()).data.find(x => x.email === D.camille_email);
      camilleId = u.id;
      const r = await p.request.put(base + `/api/user/${u.id}/password`, { data: { password: D.camille_password } });
      log('mot de passe de Camille', r.status());
    },

    donnees: async () => {
      const p = P();
      await coupe(34.4, async () => {
        await p.goto(base + '/admin/permissions/data/database/1');
        await ligne(/^Ventes permissions/).waitFor();
        await sleep(1200);
        await place(1100, 560);
      });
      await shot('donnees');
      await hoverAt(35.6, ligne(/^(All Users|Tous les utilisateurs) permissions/).getByText('Constructeur de requêtes et natif'), { dur: 0.8, ox: 0.15 });
      await clickAt(36.8, ligne(/^(All Users|Tous les utilisateurs) permissions/).getByText('Constructeur de requêtes et natif'), { dur: 0.8 });
      const non = p.getByRole('option', { name: /Non$/ });
      await non.waitFor(); await ancrePeinte(37.0);
      await shot('dd_tous');
      await clickAt(38.4, non, { dur: 0.5 });
      await confirmerSiBesoin(p, 'apres_non');
      await ligne(/^(All Users|Tous les utilisateurs) permissions/).getByText('Non', { exact: true }).waitFor();
      await ancrePeinte(38.7);
      await shot('tous_non');
      await clickAt(40.3, ligne(/^Ventes permissions/).getByText('Constructeur de requêtes et natif'), { dur: 0.9 });
      const qb = p.getByRole('option', { name: /Constructeur de requêtes uniquement$/ });
      await qb.waitFor(); await ancrePeinte(40.5);
      await shot('dd_ventes');
      await clickAt(41.8, qb, { dur: 0.5 });
      await confirmerSiBesoin(p, 'apres_qb');
      await ligne(/^Ventes permissions/).getByText('Constructeur de requêtes uniquement').waitFor();
      await ancrePeinte(42.1);
      await shot('ventes_qb');
      await clickAt(44.7, p.getByRole('button', { name: 'Enregistrer les modifications' }), { dur: 0.9 });
      const oui = p.getByRole('button', { name: 'Oui', exact: true });
      await oui.waitFor(); await ancrePeinte(45.0);
      await shot('confirmer_donnees');
      await clickAt(45.6, oui, { dur: 0.5 });
      await p.getByRole('button', { name: 'Enregistrer les modifications' }).waitFor({ state: 'hidden', timeout: 15000 });
      await ancrePeinte(45.9);
      await shot('donnees_ok');
    },

    collections: async () => {
      const p = P();
      await clickAt(46.7, p.getByRole('tab', { name: 'Collections' }).or(p.getByRole('link', { name: 'Collections', exact: true })).first(), { dur: 0.9 });
      await p.getByText('Autorisations pour Nos analyses').or(p.getByText('Nos analyses', { exact: true })).first().waitFor();
      await sleep(300);
      if (!(await p.getByText('Autorisations pour Nos analyses').isVisible().catch(() => false))) {
        await p.getByText('Nos analyses', { exact: true }).first().click();
        await p.getByText('Autorisations pour Nos analyses').waitFor();
      }
      await ligne(/^Ventes/).waitFor();
      await ancrePeinte(47.0);
      await shot('collections');
      await clickAt(47.4, ligne(/^Tous les utilisateurs/).getByText('Gérer', { exact: true }), { dur: 0.8 });
      const sw = p.getByRole('switch');
      await sw.waitFor(); await ancrePeinte(47.6);
      await shot('dd_coll_tous');
      await clickAt(48.0, sw, { dur: 0.4, dx: 1 });   // entrée masquée sous le dessin de l'interrupteur : clic forcé
      await p.getByRole('switch', { checked: true }).waitFor(); await ancrePeinte(48.3);   // interrupteur basculé à l'image
      await shot('sous_collections');
      await hoverAt(50.2, p.getByRole('option', { name: /Aucun accès$/ }), { dur: 0.7, ox: 0.3 });
      await clickAt(51.0, p.getByRole('option', { name: /Aucun accès$/ }), { dur: 0.3 });
      await confirmerSiBesoin(p, 'apres_aucun');
      await ligne(/^Tous les utilisateurs/).getByText('Aucun accès').waitFor();
      await ancrePeinte(51.3);
      await shot('tous_aucun');
      const side = (nom) => p.getByRole('complementary').getByText(nom, { exact: true }).first();
      await clickAt(54.2, side('Rapports de direction'), { dur: 0.9 });
      await p.getByText('Autorisations pour Rapports de direction').waitFor(); await ancrePeinte(54.5);
      await clickAt(55.9, ligne(/^Ventes/).getByText('Aucun accès'), { dur: 0.7 });
      const voir = p.getByRole('option', { name: /Voir$/ });
      await voir.waitFor(); await ancrePeinte(56.1);
      await clickAt(56.9, voir, { dur: 0.45 });
      await ligne(/^Ventes/).getByText('Voir', { exact: true }).waitFor(); await ancrePeinte(57.2);
      await shot('rapports_voir');
      await clickAt(58.3, side('Équipe Ventes'), { dur: 0.8 });
      await p.getByText('Autorisations pour Équipe Ventes').waitFor(); await ancrePeinte(58.5);
      await clickAt(59.05, ligne(/^Ventes/).getByText('Aucun accès'), { dur: 0.5 });
      const gerer = p.getByRole('option', { name: /Gérer$/ });
      await gerer.waitFor(); await ancrePeinte(59.25);
      await clickAt(59.65, gerer, { dur: 0.35 });
      await ligne(/^Ventes/).getByText('Gérer', { exact: true }).waitFor(); await ancrePeinte(59.95);
      await shot('equipe_gerer');
      await clickAt(60.6, p.getByRole('button', { name: 'Enregistrer les modifications' }), { dur: 0.6 });
      const oui = p.getByRole('button', { name: 'Oui', exact: true });
      await oui.waitFor(); await ancrePeinte(60.85);
      await shot('confirmer_coll');
      await clickAt(61.4, oui, { dur: 0.4 });
      await p.getByRole('button', { name: 'Enregistrer les modifications' }).waitFor({ state: 'hidden', timeout: 15000 });
      await ancrePeinte(61.7);
      await shot('coll_ok');
    },

    camille: async () => {
      const p = P();
      await coupe(62.4, async () => {
        await p.context().clearCookies();               // la session de l'administrateur s'efface : comme une fenêtre privée
        const r = await p.context().request.post(base + '/api/session', { data: { username: D.camille_email, password: D.camille_password } });
        if (!r.ok()) throw new Error('connexion de Camille impossible : ' + r.status());
        await p.goto(base + '/');
        await p.getByRole('button', { name: /Nouveau/ }).first().waitFor();
        await p.getByText('Rapports de direction').first().waitFor();
        await sleep(2500);
        await place(980, 520);
      });
      await shot('camille_accueil');
      await hoverAt(63.3, p.getByRole('navigation').getByText('Rapports de direction').first().or(p.getByText('Rapports de direction').first()), { dur: 0.9, ox: 0.5 });
      await hoverAt(64.2, p.getByText('Équipe Ventes').first(), { dur: 0.6, ox: 0.5 });
      await clickAt(65.9, p.getByRole('button', { name: /Nouveau/ }).first(), { dur: 0.9 });
      await p.getByRole('menuitem', { name: /Question/ }).waitFor();   // le menu lui-même (pas un autre menuitem déjà affiché)
      await ancrePeinte(66.2);
      await shot('menu_nouveau');
      await hoverAt(68.3, null, { xy: { x: 1300, y: 560 }, dur: 0.9 });
      await at(76.0); anchor(76.0);
    },
  };

  /** fenêtre de confirmation éventuelle après un changement d'autorisation (avertissement « Tous les utilisateurs »…) */
  async function confirmerSiBesoin(p, nom) {
    await sleep(400);
    const dlg = p.getByRole('dialog');
    if (await dlg.isVisible().catch(() => false)) {
      log('fenêtre après', nom, (await dlg.innerText()).slice(0, 200).replace(/\n/g, ' | '));
      await shot('dialogue_' + nom);
    }
  }

  /** pour toutes les pages : libellés des groupes spéciaux non traduits dans la grille « Données » de la 0.65.6.3
   *  (« All Users », « Administrators » -> libellés officiels déjà affichés ailleurs) ; encart publicitaire
   *  « Obtenir des permissions avancées » (offres payantes) et bouton Metabot masqués. */
  async function nettoyage(p) {
    await p.context().addInitScript(() => {
      const TR = { 'All Users': 'Tous les utilisateurs', 'Administrators': 'Administrateurs' };
      const f = () => {
        const w = document.createTreeWalker(document.body || document.documentElement, NodeFilter.SHOW_TEXT);
        for (let n; (n = w.nextNode());) { const v = n.nodeValue.trim(); if (TR[v]) n.nodeValue = n.nodeValue.replace(v, TR[v]); }
        document.querySelectorAll('h3').forEach(h => {
          if (h.textContent.trim() === 'Obtenir des permissions avancées') {
            let e = h; for (let i = 0; i < 6 && e && !e.querySelector('a[href*="upgrade"]'); i++) e = e.parentElement;
            if (e && e.querySelector('a[href*="upgrade"]')) e.style.display = 'none';
          }
        });
        document.querySelectorAll('button[aria-label^="Discuter avec Metabot"]').forEach(e => { e.style.visibility = 'hidden'; });
        // infobulle native (attribut title) des champs de la fenêtre « Créer un utilisateur » sous le curseur (« Prénom »)
        document.querySelectorAll('input[title], textarea[title]').forEach(e => e.removeAttribute('title'));
        // administration : onglet « IA » (fonction d'IA) et icône de boutique (offres payantes) masqués, sans décaler les onglets
        document.querySelectorAll('a[href="/admin/metabot"], a[href*="metabase.com/upgrade"][aria-label="store icon"], a[href*="metabase.com/upgrade"]:has(.Icon-store)').forEach(a => {
          const li = a.closest('li') || a; li.style.visibility = 'hidden'; });
        // fonction IA hors sujet : entrée « Exploration IA » du menu « + Nouveau » masquée
        document.querySelectorAll('[role="menuitem"]').forEach(e => { if (e.textContent.trim() === 'Exploration IA') e.style.display = 'none'; });
      };
      const go = () => new MutationObserver(f).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
      if (document.documentElement) go(); else document.addEventListener('DOMContentLoaded', go);
    });
  }
};
