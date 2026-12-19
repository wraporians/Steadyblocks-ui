// Wrapcraft docs: progressive enhancement only. All content works without JS;
// this wires the palette/mode switcher and the live Dialog demo.
(function () {
  "use strict";
  var root = document.documentElement;
  var palette = document.getElementById("wc-palette");
  var mode = document.getElementById("wc-mode");
  function sync() {
    if (palette) palette.value = root.getAttribute("data-wc-palette") || "comfort-sage";
    if (mode) mode.value = root.getAttribute("data-wc-mode") || "light";
  }
  function apply() {
    if (palette) root.setAttribute("data-wc-palette", palette.value);
    if (mode) root.setAttribute("data-wc-mode", mode.value);
    try {
      localStorage.setItem("wc-palette", root.getAttribute("data-wc-palette"));
      localStorage.setItem("wc-mode", root.getAttribute("data-wc-mode"));
    } catch (e) { /* private mode: theme still applies for this page */ }
  }
  if (palette) palette.addEventListener("change", apply);
  if (mode) mode.addEventListener("change", apply);
  sync();

  document.querySelectorAll("[data-open-dialog]").forEach(function (button) {
    button.addEventListener("click", function () {
      var dialog = document.getElementById(button.getAttribute("data-open-dialog"));
      if (dialog && typeof dialog.showModal === "function") dialog.showModal();
    });
  });
  document.querySelectorAll("dialog.wc-dialog").forEach(function (dialog) {
    dialog.querySelectorAll("[data-close-dialog]").forEach(function (button) {
      button.addEventListener("click", function () { dialog.close(); });
    });
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });
  });
})();
