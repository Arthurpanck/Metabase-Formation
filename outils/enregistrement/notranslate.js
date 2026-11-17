(() => {
  const fix = () => {
    try {
      document.documentElement.setAttribute('lang', 'fr');
      document.documentElement.setAttribute('translate', 'no');
      if (document.head && !document.querySelector('meta[name=google]')) {
        const m = document.createElement('meta'); m.name = 'google'; m.content = 'notranslate'; document.head.appendChild(m);
      }
    } catch (e) {}
  };
  fix(); document.addEventListener('DOMContentLoaded', fix);
  new MutationObserver(fix).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
