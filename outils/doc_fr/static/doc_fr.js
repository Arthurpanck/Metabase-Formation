/* Remplace, sans réseau ni module ES (compatible file://), les quelques comportements d'interface
   des pages d'origine : menus repliables de la barre latérale, sommaire mobile, thème clair/sombre. */
(function () {
  function toggle(btn) {
    var id = btn.getAttribute("aria-controls"); if (!id) return;
    var target = document.getElementById(id); if (!target) return;
    var open = btn.getAttribute("aria-expanded") === "true";
    btn.setAttribute("aria-expanded", open ? "false" : "true");
    if (open) target.setAttribute("hidden", ""); else target.removeAttribute("hidden");
  }
  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest("[aria-controls][aria-expanded]");
    if (btn && !btn.closest("[data-theme-toggle]")) { e.preventDefault(); toggle(btn); return; }
    var th = e.target.closest && e.target.closest("[data-theme-toggle], [data-theme-option]");
    if (th) {
      var root = document.documentElement;
      var v = th.getAttribute("data-theme-option") || (root.dataset.theme === "dark" ? "light" : "dark");
      root.dataset.themePreference = v;
      root.dataset.theme = v === "system" ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : v;
      try { localStorage.setItem("mb-theme", v); } catch (err) {}
    }
  });
})();
