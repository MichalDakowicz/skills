// Plain script in <head>, so the page never flashes in the wrong colours.
(() => {
  const night = matchMedia("(prefers-color-scheme: dark)");
  window.applyTheme = () => {
    let choice = null;
    try { choice = localStorage.getItem("omnibus:theme"); } catch { /* storage is blocked */ }
    document.documentElement.dataset.theme = choice === "day" || choice === "night" ? choice : night.matches ? "night" : "day";
  };
  window.applyTheme();
  night.addEventListener("change", window.applyTheme);
})();
