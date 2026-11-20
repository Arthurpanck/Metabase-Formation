/**
 * Essai isolé de l'écran de fin (scenes_fin.js) : ouvre la question SQL du projet, puis fin() à partir de 37,5.
 * Lancement : copier config.json, ids.json, scenes_fin.js, fin/ et ce fichier (renommé scenes.js) dans un dossier d'essai
 * (travail/new-in-metabase-57-parameters-in-sql-snippets/fin_essai/projet/), puis moteur.js --debug ou --record.
 */
const fs = require('fs'), path = require('path');
module.exports = (M) => {
  const { sleep, vis } = M; const P = () => M.page;
  const ids = JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json')));
  const FIN = require('./scenes_fin.js')(M);
  return {
    async a() {
      const page = P();
      await page.goto(M.cfg.base + '/question/' + ids.question);
      await sleep(4000);
      const o = page.getByText(/Ouvrir l.éditeur/i).first();
      if (await vis(o)) { await o.click({ timeout: 5000 }).catch(() => {}); await sleep(1500); }
      await page.mouse.move(M.cfg.viewport.w * 0.45, M.cfg.viewport.h * 0.55, { steps: 8 });
      await sleep(600);
      M.recaler(37.5); M.anchor(37.5);
      await FIN.fin();
    },
  };
};
