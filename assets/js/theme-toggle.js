// Light/dark toggle button. Needs theme-init.js to run first.
(function () {
  "use strict";
  var t = window.__theme;
  var btn = document.querySelector(".theme-toggle");
  if (!t || !btn) return;

  var root = document.documentElement;
  var current = function () { return root.getAttribute("data-theme"); };
  var sync = function () {
    btn.setAttribute("aria-pressed", current() === "dark" ? "true" : "false");
  };

  btn.hidden = false; // the button only shows when JavaScript runs
  sync();

  btn.addEventListener("click", function () {
    var next = current() === "dark" ? "light" : "dark";
    t.apply(next);
    try { localStorage.setItem("theme", next); } catch (e) {}
    sync();
  });

  // Follow system changes until the visitor makes a choice.
  t.system.addEventListener("change", function (e) {
    var saved = null;
    try { saved = localStorage.getItem("theme"); } catch (err) {}
    if (!saved) { t.apply(e.matches ? "dark" : "light"); sync(); }
  });
})();
