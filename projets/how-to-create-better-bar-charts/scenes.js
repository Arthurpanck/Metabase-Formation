module.exports = (M) => ({
  async essai() { await M.page.getByText(/Content de te voir|Bonjour|Bienvenue/).first().waitFor({timeout:30000}).catch(()=>{}); await M.shot('accueil'); },
});
