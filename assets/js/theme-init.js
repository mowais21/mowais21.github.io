// Runs in <head>, right after the dark stylesheet link, before the page
// draws. Picks the theme (saved choice, else system) so there is no flash.
(function () {
  var root = document.documentElement;
  var dark = document.getElementById("darkModeStyle");
  var saved = null;
  try { saved = localStorage.getItem("theme"); } catch (e) {}
  var system = window.matchMedia("(prefers-color-scheme: dark)");
  function apply(theme) {
    root.setAttribute("data-theme", theme);
    if (dark) dark.media = theme === "dark" ? "all" : "not all";
  }
  apply(saved === "dark" || saved === "light" ? saved : system.matches ? "dark" : "light");
  window.__theme = { apply: apply, system: system };
})();
