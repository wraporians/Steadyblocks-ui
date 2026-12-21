// Wrapcraft docs: progressive enhancement only. All content works without JS;
// this wires the palette/mode switcher and the live Dialog/overlay/form demos.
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
  // Overlay demos: popover toggles on click; tooltip/hover-card on hover/focus.
  document.querySelectorAll("[data-wc-overlay]").forEach(function (root) {
    var trigger = root.querySelector("[aria-controls], [aria-describedby]");
    var content = root.querySelector("[data-wc-overlay-content]");
    if (!trigger || !content) return;
    function setOpen(open) {
      content.hidden = !open;
      content.setAttribute("data-state", open ? "open" : "closed");
      if (trigger.hasAttribute("aria-expanded")) trigger.setAttribute("aria-expanded", String(open));
    }
    if (root.getAttribute("data-wc-overlay") === "hover") {
      var timer;
      function schedule(open, delay) {
        clearTimeout(timer);
        timer = setTimeout(function () { setOpen(open); }, delay);
      }
      root.addEventListener("mouseenter", function () { schedule(true, 150); });
      root.addEventListener("mouseleave", function () { schedule(false, 150); });
      root.addEventListener("focusin", function () { schedule(true, 0); });
      root.addEventListener("focusout", function (event) {
        if (!root.contains(event.relatedTarget)) schedule(false, 0);
      });
    } else {
      trigger.addEventListener("click", function () { setOpen(content.hidden); });
      document.addEventListener("pointerdown", function (event) {
        if (!content.hidden && !root.contains(event.target)) setOpen(false);
      });
      root.querySelectorAll("[data-wc-overlay-close]").forEach(function (button) {
        button.addEventListener("click", function () { setOpen(false); trigger.focus(); });
      });
    }
    root.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !content.hidden) { setOpen(false); trigger.focus(); }
    });
  });

  // Advanced form demos: OTP segments and slider readout mirror the real input.
  document.querySelectorAll(".wc-input-otp").forEach(function (root) {
    var input = root.querySelector(".wc-input-otp__input");
    var segments = root.querySelectorAll(".wc-input-otp__segment");
    if (!input || !segments.length) return;
    function syncOtp() {
      var clean = input.value.replace(/\D/g, "").slice(0, segments.length);
      if (input.value !== clean) input.value = clean;
      segments.forEach(function (segment, index) {
        segment.textContent = clean[index] || "";
        segment.classList.toggle("wc-input-otp__segment--filled", Boolean(clean[index]));
        segment.classList.toggle(
          "wc-input-otp__segment--active",
          document.activeElement === input && index === clean.length,
        );
      });
    }
    input.addEventListener("input", syncOtp);
    input.addEventListener("focus", syncOtp);
    input.addEventListener("blur", syncOtp);
    syncOtp();
  });
  document.querySelectorAll(".wc-slider").forEach(function (root) {
    var input = root.querySelector(".wc-slider__input");
    var output = root.querySelector(".wc-slider__value");
    if (!input) return;
    function syncSlider() {
      var min = Number(input.min || 0);
      var max = Number(input.max || 100);
      var percent = max > min ? ((Number(input.value) - min) / (max - min)) * 100 : 0;
      input.style.setProperty("--wc-slider-fill", percent + "%");
      input.setAttribute("aria-valuetext", input.value + "%");
      if (output) output.textContent = input.value + "%";
    }
    input.addEventListener("input", syncSlider);
    syncSlider();
  });

  document.querySelectorAll("dialog.wc-dialog, dialog[data-wc-modal]").forEach(function (dialog) {
    dialog.querySelectorAll("[data-close-dialog]").forEach(function (button) {
      button.addEventListener("click", function () { dialog.close(); });
    });
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });
  });
})();
