/**
 * Refonte 2026-12 de la vidéo Avancé 01 (062) : nouvelle fin « modèles vs transformations ».
 * Cette prise remplace tout ce qui suivait le passage Metabase des modèles (coupe vers le schéma à 381,94 s de la vidéo de
 * départ) : schéma animé (même page anim/anim.html, mêmes couleurs, nouveaux éléments), court passage filmé dans le
 * Studio de données (transformation « Ventes mensuelles » exécutée pour de vrai), tableau comparatif, conclusion.
 * Instants : t = 0 est la 1ʳᵉ image après la coupe ; chaque geste est calé sur un MOT de la voix (minutage.json, écrit
 * par minuter.py à partir des clips générés : début de chaque réplique + horodatage Whisper de chaque mot).
 */
const fs = require('fs');
const path = require('path');

module.exports = (M) => {
  const { at, anchor, shot, sleep, clickAt, hoverAt } = M;
  const P = () => M.page;
  const B = M.cfg.base;
  const DIR = path.join(__dirname, '../anim');
  const ids = JSON.parse(fs.readFileSync(path.join(__dirname, '../ids.json'), 'utf8'));
  const MIN = JSON.parse(fs.readFileSync(path.join(__dirname, 'minutage.json'), 'utf8'));
  const sans = s => s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  /** instant du k-ième mot commençant par `mot` dans la réplique `id` (+ décalage) ; sans mot : début de la réplique */
  function T(id, mot, k = 0, dec = 0) {
    const c = MIN.clips[id]; if (!c) throw new Error('réplique inconnue ' + id);
    if (!mot) return +(c.debut + dec).toFixed(3);
    const m = c.mots.filter(w => sans(w[0]).startsWith(sans(mot)));
    if (!m[k]) throw new Error(`mot « ${mot} » absent de ${id} : ${c.mots.map(w => w[0]).join(' ')}`);
    return +(c.debut + m[k][1] + dec).toFixed(3);
  }
  const FIN = id => +(MIN.clips[id].debut + MIN.clips[id].duree).toFixed(3);
  const grille = (t) => { const k = Math.ceil(t * 30 - 1e-6); return [(k - 1) / 30 + 0.004, k / 30 - 0.002]; };
  /** coupe franche vers une page (image figée entre deux ancres, chargement invisible au montage) */
  async function coupe(t, url, pret) {
    const [a, b] = grille(t);
    await at(a); anchor(a);
    await sleep(M.DEBUG ? 0 : 250);
    await P().goto(B + url);
    if (pret) await pret();
    await P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    anchor(b); M.recaler(b);
  }

  // ------------------------------------------------------------------ schéma
  const TYPES = { html: 'text/html; charset=utf-8', ttf: 'font/ttf', png: 'image/png', json: 'application/json' };
  const graphe = 'g_axe_y,g_axe_x,g_courbe';
  const APPLI = 'c_appli,t_appli,f_appli,f_meta,t_meta,t_cache';
  // état du schéma à la coupe (fin de la partie « cache » de la vidéo de départ ; « Modèles » / persistance supprimés)
  const deja = ['t_metabase', 'g_axe_y', 'g_axe_x', 'g_courbe', 'c_votre', 't_votre', 'f_requete', 't_requete', 'f_resultats',
    't_resultats', 't_sql', 't_editeur', 't_et', 'c_appli', 't_appli', 'f_meta', 't_meta', 'f_appli', 't_cache'];
  let masques = [];
  // Prise du schéma AU RALENTI (×LENT) : Chromium ne peint les lueurs SVG qu'≈ 5 fois par seconde en rendu logiciel ; au
  // ralenti, chaque image du rendu final est une nouvelle peinture. Transitions CSS ralenties par CDP
  // (Animation.setPlaybackRate), durées JS par window.LENT ; les ancres gardent les instants de la vidéo, composer.py recale.
  const LENT = M.DEBUG ? 1 : 6;
  let ralenti = null, cdp = null;
  async function vitesse(lent, t) {
    if (!cdp) { cdp = await P().context().newCDPSession(P()); await cdp.send('Animation.enable'); }
    await cdp.send('Animation.setPlaybackRate', { playbackRate: lent ? 1 / LENT : 1 });
    await P().evaluate(l => { window.LENT = l; }, lent ? LENT : 1).catch(() => {});
    if (lent) { M.recaler(t); ralenti = { tb: t }; } else { ralenti = null; M.recaler(t); }
  }
  const attendre = (t) => ralenti ? at(ralenti.tb + (t - ralenti.tb) * LENT) : at(t);
  async function etape(t, id, dur) {
    await attendre(t);
    await P().evaluate(([i, d]) => window.etape(i, d), [id, dur ?? null]);
    if (!/^(montrer|flux|effacer|masquer|afficher|estomper|page)/.test(id)) deja.push(id);
    if (id.startsWith('masquer:')) masques.push(...id.slice(8).split(','));
    if (id.startsWith('afficher:')) masques = masques.filter(x => !id.slice(9).split(',').includes(x));
    anchor(t);
  }
  const pret = async () => {
    await P().waitForFunction(() => window.animPrete && window.animPrete(), null, { timeout: 15000 });
    await P().evaluate(ids => window.etat(ids), deja);
    if (masques.length) await P().evaluate(m => { window.etape('masquer:' + m.join(',')); document.querySelectorAll('.cache').forEach(e => { e.style.transition = 'none'; }); }, masques);
    await sleep(300);
  };
  // Studio de données : on ne montre que ce qui fonctionne dans notre Metabase (entrées marquées d'un diamant masquées)
  // (la politique CSP de Metabase refuse une balise <style> injectée : on masque par le style des éléments, reposé toutes
  // les 150 ms car l'application peut redessiner la barre latérale)
  const masquerPro = () => {
    const f = () => document.querySelectorAll('a:has([aria-label="gem icon"]), a[href="/data-studio/actions"], section[aria-label="Outils"]')
      .forEach(e => { e.style.setProperty('display', 'none', 'important'); });
    f(); clearInterval(window.__pro); window.__pro = setInterval(f, 150);
  };

  async function miseEnPlace() {
    const page = P();
    await page.route(B + '/anim-fr/**', r => {
      const f = path.join(DIR, decodeURIComponent(new URL(r.request().url()).pathname.replace('/anim-fr/', '')));
      if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
      r.fulfill({ status: 200, contentType: TYPES[path.extname(f).slice(1)] || 'application/octet-stream', body: fs.readFileSync(f) });
    });
    const textes = fs.readFileSync(path.join(DIR, 'textes_fr.json'), 'utf8');
    await page.addInitScript(t => { if (location.pathname.startsWith('/anim-fr/')) window.TEXTES = JSON.parse(t); }, textes);
    // préchauffe le Studio (1er chargement plus lent) pendant la mise en place
    await page.goto(B + `/data-studio/transforms/${ids.transformation}`);
    await page.getByText('Ventes mensuelles').first().waitFor({ timeout: 30000 });
    await sleep(1500);
    await page.goto(B + '/anim-fr/anim.html');
    await pret();
    await page.mouse.move(1517, 843);
    M.recaler(0);
  }

  return {
    // 0 → fin de N7 : le modèle (rose, côté Metabase), puis la transformation (jaune, qui écrit une table dans la base)
    async r_schema1() {
      await miseEnPlace();
      await vitesse(true, 0);
      anchor(0); await shot('depart');
      await etape(0.15, 'masquer:' + APPLI);
      // N3 « Sur notre schéma, le modèle vit dans Metabase. On y soigne les métadonnées : noms, descriptions, types de colonnes. »
      await etape(T('N3', 'modele', 0, -0.15), 'r_modele', 0.9);
      await etape(T('N3', 'modele', 0, 0.45), 't_modele', 0.7);
      await etape(T('N3', 'metabase', 0, -0.1), 'f_ed_modele', 0.6);
      await etape(T('N3', 'metabase', 0, 0.45), 't_qenreg', 0.8); await shot('modele');
      await etape(T('N3', 'metadonnees', 0, -0.1), 't_meta_modele', 1.5);
      // N4 « Mais il ne stocke rien : chaque fois qu'une question l'utilise, sa requête repart vers votre base, et tout est recalculé. »
      await etape(T('N4', 'question'), 'montrer:' + graphe + ',r_modele,t_modele');
      await etape(T('N4', 'requete', 0, -0.1), 'f_modele_base', 1.1);
      await etape(T('N4', 'requete', 0, 1.0), 'flux:f_modele_base:rose');
      await etape(T('N4', 'base', 0, 0.3), 'montrer:c_votre,t_votre');
      await etape(T('N4', 'recalcule', 0, -0.2), 'flux:f_modele_base:inverse:rose');
      await etape(T('N4', 'recalcule', 0, 0.1), 't_recalc', 1.2); await shot('recalc');
      // N5 « C'est une sorte de vue, côté Metabase : rien n'est écrit dans votre base. »
      await etape(T('N5', 'vue', 0, -0.1), 't_vue', 0.8);
      await etape(T('N5', 'rien'), 'montrer:c_votre,t_votre');
      // N6 « Une transformation, c'est l'inverse : une requête SQL que Metabase exécute pour écrire une vraie table dans votre base. »
      await etape(T('N6', 'transformation', 0, -0.1), 't_transfo', 1.0);
      await etape(T('N6', 'execute', 0, -0.15), 'f_transfo', 1.0);
      await etape(T('N6', 'execute', 0, 0.9), 'flux:f_transfo:jaune');
      await etape(T('N6', 'table', 0, -0.2), 'g_table', 0.9);
      await etape(T('N6', 'table', 0, 0.6), 't_table', 0.8);
      await etape(T('N6', 'base', 0, 0.1), 'montrer:c_votre,t_votre,g_table,t_table'); await shot('table');
      // N7 « Vous la lancez à la demande ou selon une planification, et elle peut être incrémentale : seules les nouvelles lignes sont traitées. »
      await etape(T('N7', 'demande', 0, -0.2), 'h_horloge', 0.7);
      await etape(T('N7', 'demande', 0, 0.0), 't_planif', 0.8);
      await etape(T('N7', 'planification', 0, -0.1), 't_planif2', 0.8);
      await etape(T('N7', 'incrementale', 0, -0.1), 't_incr', 1.0); await shot('incr');
      await etape(T('N7', 'nouvelles'), 'montrer:g_table,t_table');
      const c1 = FIN('N7') + 0.25;
      await attendre(c1 - 0.04); await vitesse(false, c1 - 0.04);   // retour au temps réel juste avant la coupe
    },
    // N8a-N8c : une vraie transformation dans le Studio de données (mode clair)
    async r_studio() {
      const p = P();
      await coupe(FIN('N7') + 0.25, `/data-studio/transforms/${ids.transformation}`, async () => {
        await p.getByText('Ventes mensuelles').first().waitFor({ timeout: 30000 });
        await p.evaluate(masquerPro);
        await p.locator('.cm-content, [data-testid="native-query-editor"]').first().waitFor({ timeout: 15000 }).catch(() => {});
        await p.mouse.move(1180, 600); await sleep(400);
      });
      await shot('definition');
      // « …sa requête SQL calcule les ventes par mois » : le curseur longe la requête
      await hoverAt(T('N8a', 'requete'), p.getByText('date_trunc', { exact: false }).first(), { dur: 0.9, ox: 0.2 });
      await hoverAt(T('N8a', 'ventes', 0, 0.1), p.getByText('ventes', { exact: false }).last(), { dur: 0.7, ox: 0.6 });
      // N8b « On clique sur « Exécuter maintenant » : Metabase lance la requête, et écrit le résultat dans la base. »
      await clickAt(T('N8b', 'on', 0, 0.05), p.getByRole('link', { name: 'Exécuter', exact: true }), { dur: 0.7 });
      await p.getByRole('button', { name: 'Exécuter maintenant' }).waitFor({ timeout: 15000 });
      await clickAt(T('N8b', 'maintenant', 0, 0.1), p.getByRole('button', { name: 'Exécuter maintenant' }), { dur: 0.7 });
      await shot('execution');
      await p.getByText('Exécuté avec succès').waitFor({ timeout: 40000 });
      anchor(T('N8b', 'base', 0, 0.2));   // succès affiché (≈ 5 s d'exécution réelle) : calé sur la fin de la phrase
      await shot('succes');
      // N8c « Sa cible, c'est la table « ventes_mensuelles ». Une question la lit comme n'importe quelle table. »
      await clickAt(T('N8c', 'sa', 0, 0.0), p.getByRole('link', { name: 'Paramètres', exact: true }).last(), { dur: 0.7 });
      const lien = p.getByRole('link', { name: /ventes_mensuelles/ });
      await lien.waitFor({ timeout: 15000 });
      await hoverAt(T('N8c', 'table', 0, 0.1), lien, { dur: 0.8 });
      await shot('cible');
      await clickAt(T('N8c', 'question', 0, -0.1), lien, { dur: 0.3 });
      // chargement de la question (« Chargement… ») invisible au montage : deux ancres de part et d'autre d'une image
      const [ga, gb] = grille(T('N8c', 'question', 0, 0.2));
      anchor(ga);
      await p.getByText('Ventes', { exact: false }).first().waitFor({ timeout: 20000 });
      await p.locator('[data-testid="cell-data"], [role="gridcell"]').first().waitFor({ timeout: 20000 }).catch(() => {});
      await sleep(250);
      anchor(gb); M.recaler(gb);
      await p.mouse.move(1300, 700);
      await shot('table_lue');
    },
    // N9-N12 puis conclusion : retour au schéma, tableau comparatif, « les deux ensemble », schéma complet
    async r_schema2() {
      await coupe(FIN('N8c') + 0.3, '/anim-fr/anim.html', pret);
      await vitesse(true, grille(FIN('N8c') + 0.3)[1]);
      // N9 « Vos questions lisent donc une table déjà calculée : c'est rapide, même sur de gros volumes. »
      await etape(T('N9', 'lisent', 0, -0.1), 'montrer:g_table,t_table');
      await etape(T('N9', 'table', 0, 0.0), 'flux:f_resultats:jaune');
      await etape(T('N9', 'rapide', 0, -0.1), 'montrer:' + graphe);
      // N10 « Alors, lequel choisir ? Le modèle, pour la simplicité et la souplesse : il est toujours à jour, et se modifie en quelques clics. »
      await etape(T('N10', 'alors', 0, -0.1), 'page:2');
      await etape(T('N10', 'alors', 0, 0.35), 'p2_hline', 0.8);
      await etape(T('N10', 'lequel', 0, 0.2), 'p2_vline', 0.8);
      await etape(T('N10', 'modele', 0, -0.2), 'p2_modele', 0.8);
      await etape(T('N10', 'modele', 0, 0.5), 'p2_g_ou', 0.7);
      await etape(T('N10', 'modele', 0, 0.9), 'p2_g_nature', 0.5);
      await etape(T('N10', 'simplicite', 0, -0.3), 'p2_g_calcul', 0.8);
      await etape(T('N10', 'souplesse', 0, -0.2), 'p2_g_atout1', 0.8);
      await etape(T('N10', 'jour', 0, -0.3), 'p2_g_atout2', 0.8); await shot('gauche');
      // N11 « La transformation, pour la rapidité sur de gros volumes, ou pour réutiliser la table en dehors de Metabase. »
      await etape(T('N11', 'transformation', 0, -0.2), 'p2_transfo', 0.9);
      await etape(T('N11', 'transformation', 0, 0.6), 'p2_d_ou', 0.7);
      await etape(T('N11', 'pour', 0, 0.1), 'p2_d_nature', 0.6);
      await etape(T('N11', 'rapidite', 0, -0.1), 'p2_d_calcul', 0.8);
      await etape(T('N11', 'gros', 0, -0.2), 'p2_d_atout1', 0.8);
      await etape(T('N11', 'reutiliser', 0, 0.0), 'p2_d_atout2', 0.9); await shot('droite');
      // N12 « Et les deux se combinent : une transformation prépare la table, puis un modèle la présente proprement à vos collègues. »
      await etape(T('N12', 'combinent', 0, -0.2), 'p2_ensemble', 0.7);
      await etape(T('N12', 'transformation', 0, -0.1), 'p2_c_transfo', 0.8);
      await etape(T('N12', 'prepare', 0, 0.0), 'p2_f1', 0.5);
      await etape(T('N12', 'table', 0, -0.1), 'p2_table', 0.7);
      await etape(T('N12', 'modele', 0, -0.3), 'p2_f2', 0.5);
      await etape(T('N12', 'modele', 0, 0.05), 'p2_r_modele', 0.7);
      await etape(T('N12', 'modele', 0, 0.3), 'p2_c_modele', 0.6); await shot('ensemble');
      await etape(T('N12', 'collegues', 0, 0.0), 'montrer:p2_c_transfo,p2_table,p2_r_modele,p2_c_modele');
      // conclusion (répliques de la vidéo de départ) : retour au schéma complet
      // (la base de l'application et le cache restent masqués : le modèle occupe désormais leur place sur le schéma)
      await etape(T('L55', null, 0, -0.3), 'page:1');
      await etape(T('L55', 'metabase', 0, 0.0), 'montrer:t_metabase,' + graphe);
      await etape(T('L55', 'base', 0, 0.0), 'montrer:c_votre,t_votre'); await shot('fin');
      await attendre(MIN.fin + 1.0); anchor(MIN.fin + 1.0);   // marge : la fin commune (ajouter_fin.py) coupe 0,9 s après « À bientôt ! »
    },
  };
};
