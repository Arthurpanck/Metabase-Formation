module.exports = (M) => {
  const { shot, sleep } = M; const P = () => M.page;
  return {
    async explore() {
      await P().waitForTimeout(6000); await shot('boxplot');
      await P().getByText('Visualisation', { exact: true }).last().click().catch(()=>{});
      await sleep(1500); await shot('choix');
    },
  };
};
